import {box,hip,ring,quad,tri,surface,TAU,tint} from './mesh.js';

const plaster=0xe7cf9f, ivory=0xffedc9, stone=0xcaba9e, slate=0x465763;
const recess=0x584b3e, glass=0x344957, oak=0x69432b, brass=0xd5ab60;
const Y=22;

// A façade has its own horizontal coordinate and an outward normal.
// Each bay uses the same joinery on the court, returns and garden front.
export function face(x,z,angle,base=Y) {
  const c=Math.cos(angle), s=Math.sin(angle);
  const p=(u,v,t)=>[x+u*c-t*s,base+v,z+u*s+t*c];
  const block=(u,v,t,w,h,d,col)=>box(...p(u,v,t),w,h,d,col,angle);
  const panel=(u,v,t,w,h,col)=>quad(p(u-w/2,v,t),p(u+w/2,v,t),
    p(u+w/2,v+h,t),p(u-w/2,v+h,t),col);
  function fan(u,y,t,r,h,col,spokes=false) {
    const end=(a,scale=1)=>p(u+Math.cos(a)*r*scale,y+Math.sin(a)*h*scale,t);
    for(let i=0;i<12;i++) {
      const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
      tri(p(u,y,t),end(a),end(b),col);
      if(spokes && i%2===0) tri(p(u,y,t+.014),end(a+.036),end(a-.036),ivory);
    }
  }
  function window(u,v,h,w,arch,door=false,ornate=false) {
    const r=w/2, rise=arch?w*.33:0;
    const y=v+h-rise;
    block(u,v-.09,.075,w+.47,h-rise+.15,.18,stone);
    panel(u,v,.174,w+.18,h-rise+.04,recess);
    if(arch) {
      fan(u,y,.11,r+.24,rise+.25,ivory);
      fan(u,y,.17,r+.09,rise+.09,recess);
      fan(u,y,.185,r,rise,glass,true);
      block(u,v+h+.025,.20,.23,.29,.18,ivory);
    }
    surface(door?0:2);
    panel(u,v,.19,w,h-rise,door?oak:glass);
    surface(0);
    if(!door) {
      for(const f of [-.25,.25]) panel(u+f*w,v,.205,.032,h-rise,ivory);
      for(let i=1;i<4;i++) panel(u,v+(h-rise)*i/4,.203,w,.045,ivory);
    }else{
      for(const a of [-1,1]) {
        for(const b of [.21,1.03]) {
          panel(u+a*r/2,v+b,.215,r-.22,b<1?.64:1.19,stone);
          panel(u+a*r/2,v+b+.051,.22,r-.32,b<1?.54:1.09,oak);
        }
        block(u+a*.15,v+1.1,.28,.095,.22,.15,brass);
      }
    }
    panel(u,v,.23,.066,h-rise,door?recess:ivory);
    panel(u,y-.04,.22,w,.09,ivory);
    for(const sign of [-1,1]) block(u+sign*(r+.121),v,.17,.14,y-v,.17,ivory);
    block(u,v-.14,.19,w+.54,.15,.44,stone);
    if(!arch) {
      block(u,y+.01,.18,w+.52,.145,.35,ivory);
      if(ornate) tri(p(u-r-.26,y+.16,.29),p(u+r+.26,y+.16,.29),p(u,y+.49,.29),ivory);
    }
  }
  function pilaster(u) {
    block(u,.93,.15,.54,10.39,.34,ivory);
    for(const [v,w,h] of [[.8,.86,.28],[1,.72,.77],[1.8,.79,.18],[10.6,.69,.21],[10.81,.9,.26]])
      block(u,v,.22,w,h,.45,stone);
  }
  function decorate(width,count,special='') {
    const centre=['east','west'].includes(special);
    const pavilion=special==='end';
    const pitch=width/count;
    for(let i=0;i<count;i++) {
      const u=(i-(count-1)/2)*pitch, middle=Math.abs(u)<.01;
      if(special==='east' && middle) window(u,.96,3.89,3.05,true,true);
      else window(u,centre && Math.abs(u)<4.5?.98:1.77,centre && Math.abs(u)<4.5?3.83:2.94,centre?1.99:1.61,centre||pavilion);
      window(u,6.42,3.82,centre?2.02:1.67,special==='west'||(special==='east'&&middle),false,centre||pavilion);
      if(!(centre && Math.abs(u)<4.5)) {
        panel(u,.21,.1,1.19,.53,recess);
        for(let j=-2;j<=2;j++) panel(u+j*.21,.22,.12,.04,.51,stone);
      }
      if((centre||pavilion)&&i>0 && (!centre||i===1||i===count-1)) pilaster(u-pitch/2);
    }
    if(centre || pavilion) {
      for(const sign of [-1,1]) {
        pilaster(sign*(width*.5-.34));
        for(let i=0;i<20;i++) block(sign*(width/2-.27),1.14+i*.49,.204,.68-i%2*.21,.45,.22,ivory);
      }
    }
    for(let j=0;j<9;j++) panel(0,1.38+j*.46,.02,width,.022,stone);
  }
  function dormer(u) {
    block(u,12.09,-1.05,1.95,2,2.25,plaster);
    window(u,12.24,1.65,1.15,true);
    tri(p(u-1.24,14.08,.28),p(u+1.24,14.08,.28),p(u,14.78,.28),ivory);
    for(const a of [-1,1]) quad(p(u+a*1.25,14.08,.29),p(u,14.8,.29),p(u,14.8,-4),p(u+a*1.25,14.08,-4),slate);
  }
  function pediment(east) {
    const peak=east?16.86:15.68;
    const edge=u=>east?12+4.86*Math.exp(-.036*u*u):peak-Math.abs(u)*.369;
    for(let i=-20;i<20;i++) {
      const a=i*.5,b=a+.5;
      quad(p(a,11.7,.16),p(b,11.7,.16),p(b,edge(b),.16),p(a,edge(a),.16),plaster);
      quad(p(a,edge(a),.3),p(b,edge(b),.3),p(b,edge(b)+.24,.3),p(a,edge(a)+.24,.3),ivory);
      quad(p(a,edge(a)+.24,.3),p(b,edge(b)+.24,.3),p(b,edge(b)+.24,-8),p(a,edge(a)+.24,-8),slate);
    }
    for(const r of [1.14,.94,.75]) for(let i=0;i<24;i++) {
      const a=i*TAU/24,b=a+TAU/24,t=.5-r*.2,y=east?14.03:13.38;
      tri(p(0,y,t),p(r*Math.cos(a),y+r*Math.sin(a),t),p(r*Math.cos(b),y+r*Math.sin(b),t),r>1?stone:r>.8?ivory:east?brass:glass);
    }
    for(const u of [-9.55,0,9.55]) finial(...p(u,edge(u)+.18,0));
  }
  return {decorate,dormer,pediment,window};
}
function finial(x,y,z) {
  ring(x,y,z,.32,.49,.18,stone,8);
  ring(x,y+.49,z,.19,.38,.42,ivory,8);
  ring(x,y+.87,z,.42,.39,.04,ivory,8);
}

function range(x,z,w,d) {
  box(x,Y,z,w,11.58,d,plaster);
  for(const [v,h,over,col] of [[0,1,.1,stone],[1,.16,.27,ivory],[5.37,.17,.31,stone],[5.54,.29,.39,ivory],
    [5.83,.13,.57,stone],[5.96,.19,.5,ivory],[11.06,.19,.39,stone],[11.25,.27,.58,ivory],[11.52,.17,.84,stone],[11.69,.11,1,ivory]])
    box(x,Y+v,z,w+over,h,d+over,col);
}

export function buildPalace() {
  range(0,-11,56,22);
  range(0,-11,20,27);
  surface(4);
  hip(0,Y+11.8,-11,76,23.15,9,64,.12,slate);
  surface(0);
  box(0,Y+20.74,-11,64,.21,.35,slate);
  for(const sign of [-1,1]) {
    const x=sign*35;
    range(x,-22,14,48);
    surface(4);
    hip(x,Y+11.8,-22,15.12,49,6.52,2.41,36,slate);
    surface(0);
    const side=face(sign*42,-22,-sign*Math.PI/2);
    side.decorate(48,11);
    face(sign*28,-34,sign*Math.PI/2).decorate(24,6);
    for(let i=-2;i<=2;i++) side.dormer(i*8);
    for(const front of [-1,1]) {
      const a=front===1?0:Math.PI;
      face(x,-22+front*24,a).decorate(14,3,'end');
      face(x,-22+front*23.5,a).dormer(0);
      face(sign*19,-11+front*11,a).decorate(18,5);
      const row=face(0,-11+front*10.45,a);
      for(const u of [14,20,26]) row.dormer(sign*u);
    }
    for(const u of [12,24]) {
      box(sign*u,Y+19.58,-11,1.39,3.13,1.29,stone);
      box(sign*u,Y+22.56,-11,1.74,.32,1.65,recess);
      for(const offset of [-.42,0,.42]) ring(sign*u+offset,Y+22.88,-11,.14,.57,.16,recess,7);
    }
  }
  const east=face(0,-24.5,Math.PI),west=face(0,2.5,0);
  east.decorate(20,5,'east'); west.decorate(20,5,'west');
  east.pediment(true); west.pediment(false);
  for(const sign of [-1,1]) {
    for(const a of [2.09,2.66]) {
      ring(sign*a,Y+.89,-25.47,.25,4.26,.21,ivory,10);
      ring(sign*a,Y+5.15,-25.47,.41,.28,.41,stone,8);
    }
  }
  box(0,Y+5.42,-25.35,6.5,.46,2.44,stone);
  box(0,Y+6.89,-26.51,6.49,.10,.12,recess);
  for(let i=-15;i<=15;i++) box(i*.208,Y+5.85,-26.51,.055,1.1,.055,recess);
  for(let i=0;i<6;i++) box(0,Y,-27.1+i*.42,6.29,(i+1)*.16,.44,stone);
  // Raised garden terrace and balustrade.
  box(0,Y-1.49,5.52,84,1.49,9.14,stone);
  // Broad west stair on XXIX. The remaining fall is in the gravel apron.
  for(let i=0;i<8;i++) {
    const y=Y-(i+1)*.16,z=10.1+(i+.5)*.425;
    box(0,20.46,z,12.9,y-20.51,.426,stone);
    for(let j=0;j<8;j++)
      box((j-3.5)*1.6125,y-.055,z+.022,1.607,.055,.464,(i+j)%3?ivory:0xf6e6c8);
  }
  for(const sign of [-1,1]) {
    for(const [dy,h,w,col] of [[0,.14,.58,stone],[.14,.07,.51,ivory],
        [.94,.08,.42,stone],[1.02,.11,.55,ivory],[1.13,.05,.57,stone]])
      box(sign*24.3,Y+dy,9.8,35.46,h,w,col);
    for(let i=0;i<=68;i++) {
      const x=sign*(6.91+i*.51);
      if(i%17===0) {
        box(x,Y,9.8,.84,1.32,.8,stone);
        for(const h of [.16,1.18,1.31]) box(x,Y+h,9.8,.94,.1,.92,ivory);
        finial(x,Y+1.41,9.8);
      }else{
        for(const [h,r,r2,d] of [[.21,.165,.14,.09],[.3,.14,.077,.1],
            [.4,.077,.148,.28],[.68,.148,.104,.11],[.79,.104,.094,.09],[.88,.094,.15,.06]])
          ring(x,Y+h,9.8,r,d,r2,ivory,7);
      }
    }
  }
}
