// XXV. Two boat wells open westwards, below a four-bay timber shed.
// The working end stands on the bank and the outer bays on tarred piles.
import {lantern} from './illumination.js';
import {box,ring,quad,tri,tint,randomStream,surface,unit,cross} from './mesh.js';

const oak=0x946b48, timber=0x684735, pitch=0x382f2a, moss=0x494336;
const green=0x365749, pine=0x254139, ivory=0xe3d2aa, iron=0x373535;
const brass=0xb48a4e, hemp=0xb6996d, shingle=0x556860;
const ends=[-1,1], frames=[310,314.5,317.8,320.2,323];
function block(x,y,z,w,h,d,c,glass=false) {
  surface(glass?15:c===iron||c===brass?0:h>w && h>d?25:w>d?23:24);
  box(x-35,y,z,w,h,d,c);
  surface(0);
}
const round=(x,y,z,r,h,t,c,n=8)=>ring(x-35,y,z,r,h,t,c,n);

// Square section braces and smaller round fittings, including the ironwork.
function bar(a,b,width,col,n=4) {
  const d=unit(b.map((v,i)=>v-a[i]));
  const e=unit(cross(d,Math.abs(d[1])>.98?[1,0,0]:[0,1,0])),f=cross(d,e);
  function point(p,k) {
    const t=(k+.5)*Math.PI*2/n,r=width/(2*Math.cos(Math.PI/n));
    return p.map((v,i)=>v+r*(Math.cos(t)*e[i]+Math.sin(t)*f[i])-(i===0?35:0));
  }
  for(let i=0;i<n;i++) quad(point(a,i),point(b,i),point(b,i+1),point(a,i+1),col);
}
function lamp(x,y,z) {
  round(x,y,z,.133,.065,.14,iron);
  surface(2,lantern([x-35,y+.217,z],.16));
  round(x,y+.065,z,.111,.304,.14,0xd3b880);
  surface(0);
  for(const a of ends) for(const b of ends)
    bar([x+a*.08,y+.06,z+b*.08],[x+a*.1,y+.38,z+b*.1],.019,iron);
  round(x,y+.372,z,.209,.15,.061,pine);
  round(x,y+.522,z,.059,.062,.044,brass);
}
// The dry end and the three fingers share one level. South finger leads
// directly to the covered gallery, with no projecting cleat at its door.
export function atShedDoor(x,z) {
  return Math.abs(x+35)<1.05 && z>=307.5 && z<309.2;
}
export function shedFloor(x,z) {
  const u=x+35;
  if(z<309.2 || z>322.48) return null;
  if(z<310.45) return Math.abs(u)<=1?.76:null;
  if(u>=3.61 && u<=4 && Math.abs(z-319)<=.69) return .76;
  if(u>3.61 || u< -2.7 || (u>2.95 && z<313.29)) return null;
  return z<=314.19 || Math.abs(u)<=.34 || u>=3.17 ? .76:null;
}
function decks(rnd) {
  for(const z of [316.3,321.85]) { round(2.95,.76,z,.061,.29,.061,iron); block(2.95,1.05,z,.08,.05,.29,iron); }
  block(0,-1,312.25,8,1.65,4.5,pitch);
  block(0,-.11,309.6,2.75,.87,.8,0xb6a385);
  for(let i=0;i<20;i++) block(0,.65,310.1125+i*.225,8,.11,.222,tint(oak,.89+.17*rnd()));
  for(const x of [-3.45,0,3.45]) {
    for(const s of ends) block(x+s*.42,.41,318.75,.14,.25,8.5,timber);
    for(let i=0;i<40;i++) block(x,.66,314.60625+i*.2125,1.1,.1,.209,tint(oak,.86+.22*rnd()));
    for(const z of [315,319,322.85]) {
      round(x,-3,z,.16,3.14,.16,pitch);
      round(x,.14,z,.16,.41,.16,moss);
      if(z===322.85 && x) {
        round(x,.76,z,.11,.43,.11,timber);
        for(let j=0;j<3;j++) round(x,.9+j*.046,z,.12,.044,.12,hemp);
        round(x,1.18,z,.13,.06,.13,iron);
      }
    }
  }
  // Slings hang clear of the water in the northern well.
  for(const z of [316.4,320.6]) {
    block(-2,3.62,z,4,.13,.13,oak);
    for(const x of [-2.82,-1.18]) {
      bar([x,3.62,z],[x,1.53,z],.034,hemp);
      block(x,1.33,z,.12,.21,.13,timber);
      bar([x,1.33,z],[-2,.74,z],.08,timber);
    }
  }
}
function workshop() {
  for(const z of [310.65,313.93]) for(const x of [-3.71,-3.18])
    block(x,.76,z,.09,.8,.09,timber);
  block(-3.45,1.56,312.28,.81,.09,3.64,oak);
  for(const z of [310.68,313.78]) block(-3.79,1.87,z,.24,1.03,.11,green);
  for(let j=0;j<3;j++) {
    const y=2.12+j*.29;
    bar([-3.61,y,310.48],[-3.61,y,313.62],.055,oak,6);
    block(-3.61,y-.08,313.93,.045,.16,.68,ivory);
    block(-3.61,y-.084,314,.05,.17,.09,green);
  }
  block(-3.1,1.46,311,.23,.32,.26,iron);
  bar([-2.96,1.63,310.77],[-2.96,1.63,311.23],.036,brass);
  block(-3.35,1.65,312,.05,.05,.48,timber);
  block(-3.35,1.65,312.23,.29,.12,.12,oak);
  block(-3.4,1.65,313.29,.45,.04,.56,ivory);
  block(-3.4,1.69,313.29,.45,.006,.017,pitch);
  round(-3.58,1.65,312.79,.078,.11,.058,iron);
  // Oil tins, folded canvas and brass-handled stores.
  for(const z of [310.49,312.84]) block(3.61,.76,z,.51,1.98,.095,timber);
  for(const y of [.85,1.42,2.02,2.62]) block(3.61,y,311.66,.52,.065,2.5,oak);
  for(let j=0;j<3;j++) {
    const z=310.94+j*.72;
    block(3.57,.915,z,.42,.42,.66,timber);
    block(3.35,1.08,z,.04,.07,.24,brass);
    block(3.53,2.085,z,.43,.28,.63,j%2?hemp:ivory);
    block(3.53,2.365,z,.45,.025,.09,green);
  }
  for(let i=0;i<5;i++) {
    const z=310.8+i*.42;
    round(3.58,1.485,z,.16,.31,.16,[pine,ivory,0x904734][i%3]);
    round(3.58,1.795,z,.17,.034,.17,iron);
  }
}
function shell(rnd) {
  for(const z of frames) {
    block(0,3.75,z,8.16,.19,.21,timber);
    for(const s of ends) {
      const x=4*s;
      round(x,-3,z,.18,3.71,.18,pitch);
      block(x,.68,z,.22,3.39,.22,green);
      block(x,3.57,z,.32,.14,.32,ivory);
      bar([x,3.09,z],[s*3.21,3.87,z],.115,timber);
    }
  }
  for(const s of ends) {
    const x=4*s;
    for(let i=1;i<frames.length;i++) {
      const a=frames[i-1],b=frames[i],z=(a+b)/2,w=b-a-.19;
      if(s>0 && i===3){
        block(x,3.08,z,.29,.22,2.4,green);
        block(x,3.3,z,.1,.52,2.35,ivory);
        continue;
      }
      for(let j=0;j<9;j++) block(x,.32+j*.2,z,.14,.197,w,tint(oak,.88+rnd()*.15));
      block(x,2.11,z,.05,1.45,w,0x203532,true);
      for(const y of [2.1,2.84,3.56]) block(x,y,z,.18,.068,w,ivory);
      for(let k=1;k<6;k++) block(x,2.11,a+.1+w*k/6,.12,1.48,.05,ivory);
      block(x,3.62,z,.17,.41,w,green);
    }
    block(s*2.64,.46,310,2.68,3.49,.14,oak);
    block(s*1.31,.74,310,.19,3.1,.23,green);
    block(s*2.68,2,309.91,1.86,1.31,.05,0x203532,true);
    for(let j=-2;j<=2;j++) block(s*2.68+j*.46,1.96,309.86,.06,1.4,.09,ivory);
    for(const y of [1.96,2.68,3.32]) block(s*2.68,y,309.86,1.95,.07,.1,ivory);
  }
  block(0,3.27,310,2.66,.53,.2,green);
  block(0,3.2,310,2.82,.12,.3,ivory);
  lamp(1.32,2.48,309.71);
  block(0,.76,323,.29,3.22,.28,green);
  for(const s of ends) {
    const arch=(i,r,z)=>[s*2+r*Math.cos(i*Math.PI/14),2.35+.65*r*Math.sin(i*Math.PI/14),z];
    for(let i=0;i<14;i++) {
      bar(arch(i,1.92,323),arch(i+1,1.92,323),.21,green);
      bar(arch(i,1.92,323.12),arch(i+1,1.92,323.12),.079,ivory);
      const p=arch(i+.5,1.92,323);
      block(p[0],p[1],323,.055,3.86-p[1],.065,timber);
    }
  }
  for(const x of [-4,0,4]) block(x,2.28,323,.38,.14,.38,ivory);
  lamp(0,2.49,323.27);
}
function roof(rnd) {
  for(const s of ends) {
    block(0,3.92,316.5+s*7.06,9.22,.18,.1,green);
    block(s*4.55,3.92,316.5,.1,.18,14.1,green);
    block(0,3.96,316.5+s*7.12,9.22,.046,.05,ivory);
    block(s*4.62,3.96,316.5,.05,.046,14.15,ivory);
    for(const end of [true,false]) {
      const point=(a,t,y=0)=>[-35+4.6*(1-t)*(end?a:s),4.1+1.76*t+y,316.5+(7.1-3.1*t)*(end?s:a)];
      if(end) tri(point(-1,0,-.04),point(1,0,-.04),point(0,1,-.04),timber);
      else quad(point(-1,0,-.04),point(1,0,-.04),point(1,1,-.04),point(-1,1,-.04),timber);
      const rows=end?12:16;
      for(let j=0;j<rows;j++){
        const t=j/rows,v=(j+1)/rows,n=Math.ceil((end?4.6*(1-t):7.1-3.1*t)*5);
        for(let i=0;i<n;i++){
          const a=2*i/n-1,b=2*(i+1)/n-1,c=tint(shingle,.9+rnd()*.17);
          if(end && j===rows-1) tri(point(a,t,.02),point(b,t,.02),point(0,v),c);
          else quad(point(a,t,.02),point(b,t,.02),point(b,v),point(a,v),c);
        }
        if(j) quad(point(-1,t),point(1,t),point(1,t,.02),point(-1,t,.02),pine);
      }
    }
    for(const t of ends) bar([s*4.6,4.1,316.5+t*7.1],[0,5.86,316.5+t*4],.105,pine);
  }
  block(0,5.8,316.5,.17,.1,8.12,pine);
}
export function buildBoathouse() {
  const rnd=randomStream(1885);
  decks(rnd);
  workshop();
  shell(rnd);
  roof(rnd);
  surface(0);
}
