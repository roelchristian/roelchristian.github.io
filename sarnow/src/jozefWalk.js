import {localMesh,quad,tri,tint,unit,cross} from './mesh.js';
import {canStand,ground,clamp} from './estate.js';
import {eyeHeight} from './travel.js';
import {doors,upperDoors} from './palaceDoors.js';
import {storey} from './palaceStairs.js';
import {palaceStep,palacePassage} from './palaceAccess.js';
import {serviceStep} from './servicePlan.js';
import {seeStep} from './seeAccess.js';
import {inNave} from './churchPlan.js';
import {onDeck} from './belfry.js';
import {onLoft} from './familyChapel.js';
import {clearFloor} from './belvedere.js';

// A disposable probe may climb stairs, but must never change the player's
// room, cross to another rendering pass or move the minimap marker.
function clear(p,x,z) {
  if(p.service) return serviceStep(p,x,z);
  if(p.belfry) return onDeck(x,z);
  if(p.loft) return onLoft(x,z);
  if(p.inSee) return seeStep(p,x,z);
  if(p.gallery) return clearFloor(x,z,true);
  if(p.inChurch) return inNave(x,z,p.parish);
  const inside=!!p.inPalace;
  if(palacePassage(p,x,z)!==null) return !!p.inPalace===inside;
  return inside?palaceStep(p,x,z):canStand(x,z);
}

export function walkingCamera() {
  let last,phase=0,amount=0,heading,reach;
  return (c,dt,enabled,still)=>{
    if(!enabled || c.mounted || c.boat || c.carriage || c.stair || c.scope) {
      last=null;
      return c;
    }
    const {x,y,z,yaw}=c,dx=x-last?.x,dz=z-last?.z;
    const distance=Math.hypot(dx,dz),reset=!last || distance>Math.max(1,dt*10);
    last={x,z};
    const moving=!reset && distance>.0001;
    const speed=moving?distance/Math.max(.001,dt):0;
    if(reset) {heading=yaw; amount=phase=0;}
    const target=moving?Math.atan2(dx,-dz):heading;
    heading+=Math.atan2(Math.sin(target-heading),Math.cos(target-heading))*(still?1:1-Math.exp(-dt*18));
    amount+=((moving?Math.min(1,.52+speed*.105):0)-amount)*(still?1:1-Math.exp(-dt*16));
    if(amount<.002) amount=0;
    if(moving) phase=(phase+distance*2*Math.PI/clamp(1.13+.25*speed,1.25,3.65))%(2*Math.PI);
    const indoor=c.inPalace||c.inChurch||c.inSee||c.service;
    const floor=indoor||c.gallery||c.belfry||c.loft?y-eyeHeight(false):ground(x,z);
    const s=Math.sin(yaw),b=Math.cos(yaw);
    const max=clamp(2.14/Math.tan((c.fov??57)*Math.PI/360),2.85,4.9);
    const pitch=clamp(c.pitch*.78-.27,-1.14,.64);
    const p={...c};
    let limit=max;
    // Navigation assumes that a leaf will open on approach. A camera
    // backing through the same opening has no such assurance.
    if(c.inPalace && !still) {
      const rise=c.palaceRise??0;
      const leaves=Math.abs(rise)<.65?doors:Math.abs(rise-storey)<.65?upperDoors:[];
      for(const door of leaves) {
        const de=-11-z-door.e,ds=x-door.s;
        const along=(door.east?ds:de)-door.offset;
        const d=along/(door.east?s:b);
        if(!(d>0 && d<limit+.2)) continue;
        const across=door.east?de-b*d:ds-s*d;
        if(Math.abs(across)<door.w/2+.17) limit=Math.max(0,d-.21);
      }
    }
    for(let d=.12;d<limit+.16;d+=.16) {
      const px=x-s*d,pz=z+b*d;
      if(!clear(p,px,pz) || (!indoor && ground(px,pz)>floor+1.05-d*Math.tan(pitch))) {
        limit=Math.min(limit,Math.max(0,d-.20));
        break;
      }
      p.x=px;p.z=pz;
    }
    // Retract immediately, ease out once the obstacle is past.
    reach=reset||still||limit<reach?limit:reach+(limit-reach)*(1-Math.exp(-dt*9));
    if(limit-reach<.002) reach=limit;
    if(reach<.68) return c;
    const focus=y-eyeHeight(false)+.85+.68*(1-reach/max);
    const height=clamp(focus-reach*Math.tan(pitch),floor+.36,floor+(indoor?2.06:5.8));
    return {...c,x:x-s*reach,z:z+b*reach,y:height,pitch:Math.atan2(focus-height,reach),
      walker:{x,z,floor,heading,phase,amount,still}};
  };
}

// Horizontal elliptical sections, listed from hem to collar. Local -Z
// faces forwards. Reuse the limb buffers on both sides of the body.
function cut(col,rows,n=12) {
  const loop=([y,w,d,z=0,x=0])=>Array.from({length:n},(_,i)=>{
    const a=i*2*Math.PI/n;
    return [x+w*Math.cos(a),y,z+d*Math.sin(a)];
  });
  let a=loop(rows[0]);
  for(let j=1;j<rows.length;j++) {
    const b=loop(rows[j]);
    for(let i=0;i<n;i++) {
      const k=(i+1)%n;
      quad(a[i],b[i],b[k],a[k],col);
      if(j===1 && i>0 && i<n-1) tri(a[0],a[i],a[k],col);
      if(j===rows.length-1 && i>0 && i<n-1) tri(b[0],b[k],b[i],col);
    }
    a=b;
  }
}
function oval(c,x,y,z,w,h,d,n=8) {
  cut(c,[-1,-.68,0,.68,1].map(t=>{
    const k=Math.sqrt(1-t*t);
    return [y+h*t,w*k,d*k,z,x];
  }),n);
}
const wool=0x3f5263,edge=0x202c38,fold=0x243442,linen=0xfff5df,skin=0xefbb97,
  trousers=0x605e5d,leather=0x382822,gilt=0xbf9c64;

// Quadratic sweeps with a raised central ridge. Each lock has its own
// direction, root shadow and narrow highlight along the combed edge.
function sweep(col,a,b,c,width,depth,normal,steps=5) {
  let last;
  for(let i=0;i<=steps;i++) {
    const t=i/steps,r=1-t;
    const p=a.map((x,j)=>x*r*r+2*b[j]*t*r+c[j]*t*t);
    const tangent=unit(a.map((x,j)=>(b[j]-x)*r+(c[j]-b[j])*t));
    const side=unit(cross(tangent,normal)),out=cross(side,tangent);
    const k=(.55+.75*Math.sin(t*Math.PI))*(1-t*t);
    const row=[-1,-.22,.48,1].map(h=>p.map((v,j)=>
      v+k*(h*side[j]*width+(1-h*h)*out[j]*depth)));
    if(last) for(let h=0;h<3;h++) {
      const colour=tint(col,[.79,1.12,.95][h]*(.82+.18*Math.sin(2.6*t)));
      quad(last[h],last[h+1],row[h+1],row[h],colour);
    }
    last=row;
  }
}
const front=[0,0,-1],rear=[0,0,1];
function stud(col,x,y,z,r) {
  oval(col,x,y,z,r,r,r*.54,6);
}
function coat() {
  cut(wool,[[.926,.18,.133,.009],[1.00,.17,.12],[1.084,.144,.109],
    [1.16,.155,.116],[1.295,.196,.134,-.007],[1.37,.219,.136,-.003],
    [1.432,.23,.113],[1.467,.175,.096],[1.505,.086,.078]],20);
  cut(linen,[[1.47,.083,.08],[1.546,.074,.077]]);
  cut(edge,[[1.439,.123,.111],[1.483,.102,.096],[1.517,.085,.092]]);
  // Silk waistcoat and linen opening, cut proud of the breast.
  tri([-.075,1.387,-.147],[0,1.046,-.14],[.075,1.387,-.147],0x87684d);
  tri([-.069,1.496,-.104],[0,1.246,-.189],[.069,1.496,-.104],linen);
  cut(0x722e39,[[1.246,.018,.01,-.179],[1.383,.031,.017,-.157],[1.451,.018,.018,-.14],[1.475,.034,.024,-.125]],8);
  stud(gilt,0,1.406,-.177,.008);
  for(const s of [-1,1]) {
    const P=(x,y,z)=>[s*x,y,z];
    quad(P(.068,1.453,-.122),P(.142,1.403,-.117),P(.008,1.107,-.147),P(.036,1.313,-.16),edge);
    tri(P(.061,1.505,-.081),P(.144,1.434,-.115),P(.06,1.398,-.149),0x243240);
    tri(P(.014,1.487,-.143),P(.065,1.535,-.065),P(.043,1.411,-.157),linen);
    sweep(0x607485,P(.134,1.4,-.119),P(.085,1.32,-.15),P(.008,1.112,-.14),.004,.003,front);
    // Curved side-body seams run into the two horn buttons at the vent.
    sweep(edge,P(.176,1.426,.069),P(.068,1.279,.129),P(.063,1.04,.115),.005,.004,rear);
    sweep(0x556979,P(.195,1.423,.051),P(.107,1.324,.122),P(.072,1.15,.106),.014,.006,rear);
    sweep(fold,P(.133,1.043,.079),P(.104,1.107,.094),P(.145,1.214,.077),.013,.005,rear);
    stud(0x191c21,s*.062,1.036,.111,.012);
    stud(0x897965,s*.062,1.04,.118,.004);
    quad(P(.074,1.015,-.112),P(.157,1.04,-.055),P(.16,1.01,-.056),P(.074,.988,-.115),fold);
  }
  sweep(fold,[0,1.465,.104],[0,1.345,.154],[0,1.062,.111],.004,.003,rear);
  for(let i=0;i<3;i++) stud(0x211e1b,-.009,1.01+i*.058,-.131,.01);
}
function skirt(sign) {
  // Half of a flared skirt. The front is cut back over the thighs.
  let prev;
  for(const t of [0,.22,.61,.965,1]) {
    const row=[];
    for(let i=0;i<=16;i++) {
      const a=Math.PI*i/16;
      const pleat=Math.cos(8*a+.3)*.008*t;
      const x=sign*((.168+t*.036+pleat)*Math.sin(a)+.004*t*t);
      const y=1.029-t*(.243+.085*Math.cos(a));
      const z=(.122+.038*t+pleat)*Math.cos(a)+.027*t*t-.046*t*t*Math.max(0,-Math.cos(a));
      row.push([x,y,z]);
      if(prev && i) {
        const shade=t===1?fold:tint(wool,1+.085*Math.sin(8*a));
        const q=[prev[i-1],row[i-1],row[i],prev[i]];
        if(sign<0) q.reverse();
        quad(...q,shade);
      }
    }
    prev=row;
  }
}
function head() {
  // The flattened front of each section carries the cheekbones, jaw
  // and eye sockets. The neck sits behind the point of the chin.
  cut(0xd59c79,[[1.502,.057,.059,.008],[1.605,.058,.059,.014]]);
  cut(skin,[[1.582,.025,.031,-.067],[1.594,.043,.057,-.047],
    [1.619,.065,.078,-.023],[1.66,.081,.098,-.011],[1.682,.083,.098,-.006],
    [1.706,.086,.103,-.006],[1.744,.084,.1],[1.79,.055,.071]],20);
  for(const s of [-1,1]) {
    const P=(x,y,z)=>[s*x,y,z];
    oval(0xda9e7e,.082*s,1.658,.005,.014,.031,.019);
    oval(0xb7755f,.093*s,1.659,-.001,.005,.017,.011,6);
    const inner=P(.014,1.673,-.108),outer=P(.058,1.68,-.086);
    quad(inner,P(.034,1.684,-.107),outer,P(.034,1.669,-.108),0xf5e8d4);
    stud(0x355362,s*.034,1.677,-.11,.0076);
    stud(0x242630,s*.034,1.677,-.114,.0043);
    sweep(0x433129,inner,P(.034,1.69,-.116),outer,.003,.002,front,4);
    sweep(0x88603e,P(.013,1.692,-.109),P(.042,1.705,-.104),P(.065,1.693,-.077),.005,.003,front,4);
    stud(0xffeace,s*.034-.002,1.68,-.117,.0018);
    const bridge=[[0,1.692,-.109],P(.013,1.646,-.11),[0,1.649,-.132]];
    if(s>0) bridge.reverse();
    tri(...bridge,s>0?0xf4bd95:0xe3a381);
    tri([0,1.649,-.132],P(.013,1.646,-.11),[0,1.641,-.111],0xbd8269);
  }
  sweep(0xa25e53,[-.024,1.623,-.1],[0,1.621,-.115],[.024,1.623,-.1],.003,.003,front);
  // Darker undercut and a swept side part with loose ends at the nape.
  cut(0xa87a46,[[1.604,.045,.033,.048],[1.63,.076,.053,.048],
    [1.69,.089,.074,.041],[1.73,.095,.103,.006],[1.78,.081,.088],[1.81,.039,.042]],16);
  for(let i=-5;i<=5;i++) {
    const t=i/5,x=.083*t,z=.114-.055*t*t;
    sweep(i%2?0xdcb477:0xc99b5c,[x*.68,1.768,z*.84],[x+.039,1.691,z+.032],
      [x*.92-.027,1.579+.065*t*t+.019*Math.cos(i*4),z-.018],.021,.009,rear);
  }
  for(let i=0;i<13;i++) {
    const a=i*Math.PI/12,x=Math.cos(a),z=Math.sin(a);
    sweep(i%2?0xeac484:0xd6a563,[.036,1.801,-.03],
      [.132*x-.031*z,1.846+.017*Math.cos(i*3),.165*z],[.1*x+.02*z,1.677+.043*Math.cos(i*5),.119*z+.014],
      .032,.013,[x,.38,z],7);
  }
  for(const s of [-1,1]) for(let i=0;i<5;i++) {
    const z=.024*i-.075;
    sweep(i%2?0xd2a061:0xe3b572,[.05*s,1.78,z-.021],[s*.12,1.753,z-.019],
      [s*(.087+.009*Math.sin(i)),1.659+.029*Math.cos(i*2),z+.015],.023,.012,[s,0,-.24]);
  }
  for(let j=0;j<6;j++) {
    const x=.021*j-.062;
    sweep(j%2?0xd3a46c:0xe7bf84,[x+.049,1.812-.008*j,.047],
      [x-.069,1.799-.014*j,.154],[x-.02,1.706-.017*j,.119-.002*j],
      .023,.012,[-.25,.15,1],6);
  }
  for(let i=0;i<7;i++) {
    const t=i/6;
    sweep(i%2?0xf1cf91:0xe5b977,[.048,1.78+.024*t,-.061],
      [-.037,1.838-.109*t,-.143],[-.103+.083*t,1.716+.02*Math.sin(i*3)-.03*t,-.067-.057*t],
      .022,.013,[0,.45,-1],7);
  }
  sweep(0xe7bd7e,[.043,1.794,-.055],[.1,1.802,-.122],[.091,1.695,-.052],.03,.018,[.65,.45,-1]);
}
function shapes() {
  return [
    coat,head,
    ()=>cut(trousers,[[-.46,.062,.07],[-.39,.071,.081],[-.16,.085,.102],[.04,.087,.102]]),
    ()=>cut(trousers,[[-.414,.067,.076],[-.38,.076,.084],[-.35,.066,.072],[-.18,.073,.081,.009],[-.071,.065,.07],[-.044,.07,.079],[.029,.063,.07]]),
    ()=>{
      cut(0x201917,[[-.085,.071,.146,-.064],[-.063,.072,.147,-.064]]);
      cut(leather,[[-.066,.072,.147,-.064],[-.026,.067,.137,-.058],[.028,.062,.076],[.089,.058,.064]]);
    },
    ()=>cut(wool,[[-.321,.051,.061],[-.29,.057,.065],[-.25,.054,.06],[-.092,.066,.078],[-.018,.076,.089],[.038,.064,.075],[.065,.029,.041]]),
    ()=>{
      cut(wool,[[-.257,.046,.05],[-.215,.045,.052],[-.084,.058,.065],[.026,.052,.061]]);
      cut(edge,[[-.256,.047,.052],[-.248,.047,.053]]);
      cut(linen,[[-.272,.042,.045],[-.251,.042,.046]]);
      cut(skin,[[-.366,.023,.039],[-.32,.031,.049],[-.265,.028,.033]],8);
      for(let i=0;i<4;i++) {
        const z=.029-.02*i;
        cut(skin,[[-.408+.004*(i-2)**2,.009,.008,z-.008],[-.388,.014,.011,z-.005],[-.351,.018,.012,z]],6);
      }
      oval(skin,0,-.334,-.046,.018,.037,.017,6);
    },
    ()=>{
      // Fine flyaways, watch chain and shirt studs.
      for(let i=-4;i<=4;i++) {
        const x=i*.02,z=.126-.003*i*i;
        sweep(0xf3d299,[x*.6,1.772,z-.018],[x-.027,1.724,z+.019],
          [x-.009,1.64+.022*Math.sin(i),z-.018],.005,.004,rear,6);
      }
      sweep(gilt,[0,1.14,-.14],[.065,1.054,-.134],[.115,1.163,-.091],.003,.003,front,9);
    },
    ()=>{
      // Nested translucent ellipses give a soft contact edge without
      // invalidating the estate shadow map as the feet move.
      for(let j=0;j<5;j++) {
        const r=.36-.046*j;
        const pt=a=>[r*Math.cos(a),.024,r*.8*Math.sin(a)-.035];
        for(let i=0;i<20;i++) tri([0,.024,-.035],pt((i+1)*Math.PI/10),pt(i*Math.PI/10),0x090705);
      }
    },
    ()=>skirt(-1),()=>skirt(1)
  ];
}

// Weld the light across neighbouring panels of a round surface once,
// before upload. Keep crisp creases at the jaw, soles and cuffs.
function soften(data) {
  const {bytes,xyz}=data.pack(),normals=new Int8Array(bytes.buffer);
  const buckets=new Map(),groups=[];
  for(let i=0;i<data.count;i++) {
    const j=i*5,k=i*20+12;
    const key=Math.round(xyz[j]*10000)+Math.round(xyz[j+2]*10000)*8192+Math.round(xyz[j+1]*10000)*67108864;
    const nx=normals[k],ny=normals[k+1],nz=normals[k+2];
    if(!(nx||ny||nz)) continue;
    let g=buckets.get(key);
    while(g && g.x*nx+g.y*ny+g.z*nz<10500) g=g.next;
    if(!g) {
      g={x:nx,y:ny,z:nz,a:0,b:0,c:0,indices:[],next:buckets.get(key)};
      groups.push(g);
      buckets.set(key,g);
    }
    g.indices.push(k);
    g.a+=nx;g.b+=ny;g.c+=nz;
  }
  for(const g of groups) {
    if(g.indices.length<2) continue;
    const scale=127/Math.hypot(g.a,g.b,g.c);
    for(const k of g.indices) {
      normals[k]=Math.round(g.a*scale);
      normals[k+1]=Math.round(g.b*scale);
      normals[k+2]=Math.round(g.c*scale);
    }
  }
}

export function jozefModel(upload,draw) {
  const builders=shapes(),parts=[],m=new Float32Array(16);
  return ({x,z,floor,heading,phase,amount,still},detail,set,shadow)=>{
    const c=Math.cos(heading),s=Math.sin(heading);
    function put(index,u,v,w,a=0,turn=0,pivot=0) {
      if(!parts[index]) {
        parts[index]=localMesh(builders[index],index<7?soften:null);
        upload(parts[index]);
      }
      const ca=Math.cos(a),sa=Math.sin(a);
      const C=Math.cos(heading+turn),S=Math.sin(heading+turn);
      // Pitch the cloth about the waist seam, not about the feet.
      v+=pivot*(1-ca);
      w-=pivot*sa;
      m.set([C,0,S,0,-S*sa,ca,C*sa,0,-S*ca,-sa,C*ca,0,x+c*u-s*w,floor+v,z+s*u+c*w,1]);
      set(m);
      (index===8?shadow:draw)(parts[index]);
    }
    const step=amount*Math.sin(phase),bob=still?0:-.027*step*step;
    put(8,0,0,0);
    const twist=still?0:.091*step;
    put(0,0,bob,0,0,twist);
    put(1,0,bob,0);
    if(detail) put(7,0,bob,0,0,twist);
    for(const sign of [-1,1]) {
      const hip=sign*.091,swing=sign*step,flight=Math.max(0,sign*Math.cos(phase))*amount;
      const tail=still?0:.39*swing-.075*amount+.042*amount*Math.sin(phase*2-.8);
      put(sign<0?9:10,0,bob,0,tail,0,1.029);
      const thigh=.49*swing+.31*flight,shin=thigh-.89*flight;
      const knee=.94+bob-.435*Math.cos(thigh),back=-.435*Math.sin(thigh);
      put(2,hip,.94+bob,0,thigh);
      put(3,hip,knee,back,shin);
      put(4,hip,Math.max(.085,knee-.42*Math.cos(shin)),back-.42*Math.sin(shin),-.28*flight);
      const arm=-.36*swing-.08,shoulder=sign*.219*Math.sin(twist);
      put(5,sign*.219,1.395+bob,shoulder,arm);
      put(6,sign*.219,1.395+bob-.30*Math.cos(arm),shoulder-.30*Math.sin(arm),arm+.24+.31*amount);
    }
  };
}
