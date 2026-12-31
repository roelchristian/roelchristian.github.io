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
  let last,phase=0,amount=0,heading,reach,pace=0,turn=0;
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
    if(reset) {heading=yaw; amount=phase=turn=0; pace=speed;}
    const target=moving?Math.atan2(dx,-dz):heading;
    const delta=Math.atan2(Math.sin(target-heading),Math.cos(target-heading));
    heading+=delta*(still?1:1-Math.exp(-dt*14));
    turn=still?0:turn+(clamp(delta,-.74,.74)-turn)*(1-Math.exp(-dt*10));
    if(Math.abs(turn)<.001) turn=0;
    // Blend into the first step, but retain the length of the last
    // stride during deceleration so that the trailing foot settles.
    if(moving) pace+= (speed-pace)*(amount===0?1:1-Math.exp(-dt*9));
    amount+=((moving?1:0)-amount)*(still?1:1-Math.exp(-dt*(moving?15:10)));
    if(amount<.002) amount=0;
    if(amount>.999) amount=1;
    if(moving) phase=(phase+distance*tau/strideLength(pace))%tau;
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
      walker:{x,z,floor,heading,phase,amount,pace,turn,still}};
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
  tri([-.075,1.387,-.147],[0,1.046,-.119],[.075,1.387,-.147],0x87684d);
  tri([-.069,1.496,-.104],[0,1.246,-.157],[.069,1.496,-.104],linen);
  cut(0x722e39,[[1.246,.018,.01,-.149],[1.383,.031,.017,-.152],[1.451,.018,.018,-.14],[1.475,.034,.024,-.125]],8);
  stud(gilt,0,1.406,-.177,.008);
  for(const s of [-1,1]) {
    const P=(x,y,z)=>[s*x,y,z];
    quad(P(.068,1.453,-.122),P(.142,1.403,-.117),P(.008,1.107,-.127),P(.036,1.313,-.16),edge);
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
  for(let i=0;i<3;i++) stud(0x211e1b,-.009,1.01+i*.058,-.118,.01);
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
    // Rounded ends overlap inside the trouser folds even at full flexion.
    ()=>cut(trousers,[[-.49,.034,.039],[-.463,.058,.065],[-.422,.065,.073,-.005],
      [-.363,.066,.074],[-.23,.079,.088,-.009],[-.105,.087,.103],[.049,.082,.102]]),
    ()=>cut(trousers,[[-.433,.063,.071],[-.394,.068,.077,-.004],[-.366,.062,.07],
      [-.259,.063,.073,.008],[-.156,.072,.082,.013],[-.092,.065,.072,.005],
      [-.058,.063,.07],[-.018,.067,.076],[.027,.055,.059],[.054,.032,.034]]),
    ()=>{
      cut(0x201917,[[-.085,.061,.142,-.064],[-.067,.065,.144,-.064]]);
      cut(leather,[[-.068,.064,.143,-.064],[-.041,.063,.14,-.063],
        [-.021,.057,.13,-.057],[.008,.055,.09,-.017],[.058,.051,.064],[.099,.056,.069]]);
    },
    ()=>cut(wool,[[-.339,.032,.037],[-.315,.049,.059],[-.291,.053,.061],
      [-.248,.052,.06],[-.143,.061,.072],[-.061,.067,.078],[-.016,.071,.081],
      [.016,.068,.074],[.042,.051,.056],[.056,.029,.032]]),
    ()=>{
      cut(wool,[[-.255,.043,.047],[-.201,.046,.052],[-.095,.054,.061],
        [-.047,.055,.062],[.012,.049,.059],[.044,.031,.032]]);
      cut(edge,[[-.255,.044,.048],[-.247,.045,.05]]);
      cut(linen,[[-.272,.039,.043],[-.251,.039,.044]]);
    },
    ()=>{
      // Fine flyaways, watch chain and shirt studs.
      for(let i=-4;i<=4;i++) {
        const x=i*.02,z=.126-.003*i*i;
        sweep(0xf3d299,[x*.6,1.772,z-.018],[x-.027,1.724,z+.019],
          [x-.009,1.64+.022*Math.sin(i),z-.018],.005,.004,rear,6);
      }
      sweep(gilt,[0,1.14,-.126],[.065,1.054,-.126],[.115,1.163,-.091],.003,.003,front,9);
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
    ()=>skirt(-1),()=>skirt(1),
    ()=>{
      cut(skin,[[-.103,.021,.035,.003],[-.075,.027,.044],[-.039,.029,.041],[.015,.027,.031]],8);
      for(let i=0;i<4;i++) {
        const z=.029-.02*i;
        cut(skin,[[-.154+.005*(i-2)**2,.008,.008,z+.009],[-.129,.012,.011,z+.003],[-.092,.014,.012,z]],6);
      }
      oval(skin,0,-.071,-.042,.016,.034,.016,6);
    }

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

const tau=Math.PI*2,upper=.437,lower=.425;
function ease(t) {
  t=clamp(t,0,1);
  return t*t*(3-2*t);
}
function strideLength(speed) {
  return clamp(.91+.38*speed,1.06,4.12);
}

// Advance a shoe backwards exactly as far as the body travels during
// contact. Roll about the heel on landing and about the toe on release.
// The free leg recovers heel first, with a longer flight at a run.
function foot(t,length,contact,run,weight) {
  const u=clamp((t-contact)/(1-contact),0,1);
  const support=t/contact;
  const roll=(.41+.30*run)*ease((support-.68)/.32);
  const heel=-.17*(1-.73*run);
  const angle=weight*(roll*(1-ease((u-.17)/.61))+
    heel*(1-ease(support/.2)+ease((u-.59)/.32))+
    (.095+.3*run)*Math.sin(Math.PI*ease(u/.76)));
  const pivot=angle<0?-.078:.206;
  const swing=Math.sin(Math.PI*u);
  const lift=weight*(.051+.167*run)*swing*swing*(1+.45*Math.cos(Math.PI*u));
  // Blend the rear and front contact paths with matching end velocities.
  // Keep the fast recovery inside leg reach. Ease away from the
  // ground speed in a short interval at either end of flight.
  const brake=8+length*6;
  const recovery=u*(1-u)*(Math.exp(-brake*(1-u))-Math.exp(-brake*u));
  const progress=length*(.43*contact-Math.min(t,contact)+contact*ease(u)+(1-contact)*recovery);
  return {
    back:-weight*progress-pivot*(1-Math.cos(angle))+.085*Math.sin(angle),
    height:.085*Math.cos(angle)+pivot*Math.sin(angle)+lift,angle
  };
}

// Solve both legs against the same pelvis. The shorter reach determines
// the maximum hip height. A small bend remains in the supporting knee.
export function walkingPose({phase,amount,pace=1.35,turn=0,still}) {
  const length=strideLength(pace),run=ease((pace-1.8)/2.55);
  const weight=amount*(still?.52:1);
  const contact=Math.min(.6,(.712+.048*run)/length);
  const t=phase/tau;
  const wave=Math.cos(phase-.13),shift=Math.sin(phase+.25);
  const motion=still?0:amount;
  const sway=motion*(.039-.023*run)*shift;
  const pelvis=-motion*(.096+.047*run)*wave;
  const lean=-motion*(.045+.235*run);
  const roll=motion*(.036*shift-.09*turn);
  const twist=motion*(.102+.065*run)*Math.cos(phase-.28);
  const walkRise=-.027-.021*Math.cos(2*phase-.25);
  const runRise=-.056-.032*Math.cos(2*phase-tau*contact);
  let height=.938+weight*(walkRise+(runRise-walkRise)*run);
  const legs=[];
  for(const side of [-1,1]) {
    const f=foot((t+(side<0?.5:0))%1,length,contact,run,weight);
    f.back+=side*.036*(1-amount);
    const hipX=sway+.086*side,hipZ=side*.086*Math.sin(pelvis);
    const drop=side*.011*motion*shift;
    const deltaX=side*(.087-.026*weight)-hipX;
    const back=f.back-hipZ;
    const limit=f.height-drop+Math.sqrt(Math.max(.01,(upper+lower-.002)**2-back*back-deltaX*deltaX));
    // Round the change of support to avoid a snap into a straight leg.
    const blend=Math.max(0,.018-Math.abs(limit-height));
    height=Math.min(height,limit)-blend*blend/.072;
    legs.push({side,f,hipX,hipZ,drop,deltaX,back});
  }
  for(const leg of legs) {
    const {f,drop,deltaX,back}=leg;
    const down=height+drop-f.height,vertical=Math.hypot(down,deltaX);
    const d=Math.hypot(vertical,back);
    const bend=Math.acos(clamp((d*d-upper*upper-lower*lower)/(2*upper*lower),-1,1));
    leg.thigh=Math.atan2(-back,vertical)+Math.atan2(lower*Math.sin(bend),upper+lower*Math.cos(bend));
    leg.shin=leg.thigh-bend;
    leg.bank=Math.atan2(deltaX,down);
  }
  return {legs,height,lean,roll,twist,sway,run,motion};
}

export function jozefModel(upload,draw) {
  const builders=shapes(),parts=[],m=new Float32Array(16);
  return (person,detail,set,shadow)=>{
    const {x,z,floor,heading,phase,turn=0,still}=person;
    const c=Math.cos(heading),s=Math.sin(heading);
    // Rotate in the joint's own frame, then bank and turn. Pivots are
    // measured from the same joint centres as the limb sections.
    function put(index,u,v,w,a=0,yaw=0,pivot=0,bank=0) {
      if(!parts[index]) {
        parts[index]=localMesh(builders[index],index<7||index===11?soften:null);
        upload(parts[index]);
      }
      const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(bank),sb=Math.sin(bank);
      const C=Math.cos(heading+yaw),S=Math.sin(heading+yaw);
      const bx=-C*sb*ca-S*sa,by=cb*ca,bz=-S*sb*ca+C*sa;
      m.set([C*cb,sb,S*cb,0,bx,by,bz,0,C*sb*sa-S*ca,-cb*sa,S*sb*sa+C*ca,0,
        x+c*u-s*w-bx*pivot,floor+v+(1-by)*pivot,z+s*u+c*w-bz*pivot,1]);
      set(m);
      (index===8?shadow:draw)(parts[index]);
    }
    const {legs,height,lean,roll,twist,sway,run,motion}=walkingPose(person);
    const rise=height-.938,waist=1.029;
    put(8,0,0,0);
    put(0,sway,rise,0,lean,twist,waist,roll);
    const neck=.49;
    put(1,sway-neck*Math.sin(roll),rise+neck*(Math.cos(lean)-1),neck*Math.sin(lean),
      .24*lean,turn*.57+.14*twist,waist+neck,roll*.22);
    if(detail) put(7,sway,rise,0,lean,twist,waist,roll);
    for(const {side,hipX,hipZ,drop,deltaX,thigh,shin,bank,f} of legs) {
      const beat=side*Math.cos(phase-.34);
      const tail=motion*(.14*beat-.044-.06*run+.038*Math.sin(phase*2-1.1));
      put(side<0?9:10,sway,rise,0,tail,twist,waist,roll);
      const knee=upper*Math.cos(thigh);
      put(2,hipX,height+drop,hipZ,thigh,0,0,bank);
      put(3,hipX+knee*Math.sin(bank),height+drop-knee*Math.cos(bank),hipZ-upper*Math.sin(thigh),shin,0,0,bank);
      put(4,hipX+deltaX,f.height,f.back,f.angle,side*.064);

      // The elbow trails the shoulder. Forearms fold on the forward
      // stroke, with a separate, smaller rotation at the loose wrist.
      const arm=-.115-motion*((.25+.43*run)*beat+.29*run);
      const elbow=arm+.195+motion*(.10+.92*run-.10*side*Math.cos(phase-.69));
      const spread=side*(.046+motion*(.041+.033*beat));
      const foreBank=-side*(.012+motion*(.021+.12*run)*(1-beat));
      const u=sway+side*.21*Math.cos(twist)-.365*Math.sin(roll);
      const v=waist+rise+.365*Math.cos(lean)+side*.21*Math.sin(roll);
      const w=.365*Math.sin(lean)+side*.21*Math.sin(twist);
      put(5,u,v,w,arm,0,0,spread);
      const ex=u+.30*Math.cos(arm)*Math.sin(spread);
      const ey=v-.30*Math.cos(arm)*Math.cos(spread);
      const ez=w-.30*Math.sin(arm);
      put(6,ex,ey,ez,elbow,0,0,foreBank);
      put(11,ex+.265*Math.cos(elbow)*Math.sin(foreBank),
        ey-.265*Math.cos(elbow)*Math.cos(foreBank),ez-.265*Math.sin(elbow),
        elbow-.09+.10*motion*side*Math.sin(phase-.43),side*.15,0,foreBank);
    }
  };
}
