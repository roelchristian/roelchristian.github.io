import {localMesh,quad,tri,tint} from './mesh.js';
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
      if(j===1) tri(a[0],a[i],a[k],col);
      if(j===rows.length-1) tri(b[0],b[k],b[i],col);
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
const wool=0x303c45,edge=0x202a31,linen=0xf4ebd8,skin=0xdba37e,hair=0xb38345,
  trousers=0x565454,leather=0x30221e;
function coat() {
  cut(wool,[[.79,.201,.144,.016],[.935,.183,.135,.01],[1.095,.155,.113],[1.32,.196,.128,-.009],[1.43,.214,.118],[1.49,.102,.088]],16);
  cut(linen,[[1.463,.087,.085],[1.542,.073,.073]]);
  cut(edge,[[1.428,.12,.10],[1.514,.088,.09]]);
  tri([-.112,1.46,-.101],[0,1.08,-.119],[.112,1.46,-.101],0x7c6550);
  tri([-.079,1.49,-.107],[0,1.23,-.164],[.079,1.49,-.107],linen);
  oval(0x702c2c,0,1.426,-.14,.033,.059,.025);
  for(const side of [-1,1]) {
    tri([side*.15,1.417,-.094],[0,1.135,-.145],[side*.057,1.482,-.134],edge);
    quad([side*.078,.98,-.119],[side*.16,1,-.074],[side*.16,1.027,-.074],[side*.078,1.007,-.119],edge);
    oval(0x251f1b,side*.05,1.066,.111,.011,.011,.006);
  }
  for(let i=0;i<4;i++) oval(0xb8995f,0,1.105+.058*i,-.146,.008,.008,.006);
  tri([-.011,.789,.162],[.011,.789,.162],[0,1.07,.127],edge);
}
function head() {
  cut(skin,[[1.512,.058,.058],[1.576,.061,.061],[1.594,.058,.082,-.025],[1.656,.084,.105,-.008],[1.735,.087,.098],[1.791,.053,.062]]);
  for(const s of [-1,1]) {
    oval(skin,.084*s,1.666,.006,.016,.034,.019);
    oval(0x44372b,.034*s,1.693,-.105,.014,.004,.004);
    oval(0x886035,.035*s,1.705,-.102,.023,.004,.005);
  }
  oval(0xcd936f,0,1.669,-.113,.013,.027,.018);
  oval(0x975951,0,1.628,-.108,.023,.003,.004);
  oval(hair,0,1.705,.046,.092,.114,.082,12);
  oval(0xc69755,0,1.764,-.009,.098,.062,.117,12);
  for(let i=-4;i<=4;i++) {
    const x=i*.019;
    oval(tint(hair,1.06+.09*Math.cos(i*4)),x,1.711+.008*Math.sin(i*3),.084-i*i*.0029,.024,.098-Math.abs(i)*.006,.045);
  }
  oval(0xd3a665,-.03,1.758,-.085,.068,.038,.045);
}
function shapes() {
  return [
    coat,head,
    ()=>cut(trousers,[[-.46,.068,.071],[-.397,.076,.081],[-.16,.086,.095],[.04,.09,.104]]),
    ()=>cut(trousers,[[-.414,.073,.081],[-.375,.08,.084],[-.342,.069,.074],[-.17,.076,.083],[.024,.066,.073]]),
    ()=>{
      cut(0x201917,[[-.085,.071,.146,-.064],[-.063,.072,.147,-.064]]);
      cut(leather,[[-.066,.072,.147,-.064],[-.026,.067,.137,-.058],[.028,.062,.076],[.089,.058,.064]]);
    },
    ()=>cut(wool,[[-.321,.056,.062],[-.232,.062,.068],[-.03,.077,.089],[.037,.066,.072],[.064,.04,.041]]),
    ()=>{
      cut(wool,[[-.258,.053,.054],[-.21,.05,.056],[-.084,.06,.066],[.026,.055,.06]]);
      cut(linen,[[-.277,.047,.05],[-.252,.045,.047]]);
      oval(skin,0,-.343,-.006,.038,.087,.05);
      oval(skin,0,-.329,-.046,.024,.044,.026);
    },
    ()=>{
      for(let i=0;i<18;i++) {
        const a=i*Math.PI/9;
        oval(tint(hair,1.18+.13*Math.sin(i*7)),.091*Math.cos(a),1.749+.016*Math.sin(a+1),.105*Math.sin(a),.013,.044,.014);
      }
      for(let i=0;i<3;i++) oval(edge,0,1.045+i*.033,-.12,.011,.011,.007);
    },
    ()=>{
      // Nested translucent ellipses give a soft contact edge without
      // invalidating the estate shadow map as the feet move.
      for(let j=0;j<5;j++) {
        const r=.36-.046*j;
        const pt=a=>[r*Math.cos(a),.024,r*.8*Math.sin(a)-.035];
        for(let i=0;i<20;i++) tri([0,.024,-.035],pt((i+1)*Math.PI/10),pt(i*Math.PI/10),0x090705);
      }
    }
  ];
}

export function jozefModel(upload,draw) {
  const builders=shapes(),parts=[],m=new Float32Array(16);
  return ({x,z,floor,heading,phase,amount,still},detail,set,shadow)=>{
    const c=Math.cos(heading),s=Math.sin(heading);
    function put(index,u,v,w,a=0) {
      if(!parts[index]) {
        parts[index]=localMesh(builders[index]);
        upload(parts[index]);
      }
      const ca=Math.cos(a),sa=Math.sin(a);
      m.set([c,0,s,0,-s*sa,ca,c*sa,0,-s*ca,-sa,c*ca,0,x+c*u-s*w,floor+v,z+s*u+c*w,1]);
      set(m);
      (index===8?shadow:draw)(parts[index]);
    }
    const step=amount*Math.sin(phase),bob=still?0:-.027*step*step;
    put(8,0,0,0);
    put(0,0,bob,0);
    put(1,0,bob,0);
    if(detail) put(7,0,bob,0);
    for(const sign of [-1,1]) {
      const hip=sign*.091,swing=sign*step,flight=Math.max(0,sign*Math.cos(phase))*amount;
      const thigh=.49*swing+.31*flight,shin=thigh-.89*flight;
      const knee=.94+bob-.435*Math.cos(thigh),back=-.435*Math.sin(thigh);
      put(2,hip,.94+bob,0,thigh);
      put(3,hip,knee,back,shin);
      put(4,hip,Math.max(.085,knee-.42*Math.cos(shin)),back-.42*Math.sin(shin),-.28*flight);
      const arm=-.33*swing-.08;
      put(5,sign*.217,1.39+bob,0,arm);
      put(6,sign*.217,1.39+bob-.30*Math.cos(arm),-.30*Math.sin(arm),arm+.24+.31*amount);
    }
  };
}
