import {quad,tri,ring,surface,tint,randomStream,TAU} from './mesh.js';
import {candle,chandelier,cross,panel,rosette,shaft,gold,bronze,ebony,red,ivory,green,walnut} from './fittings.js';

export const logPens=[[-10,8,8,5.99],[0,12,12,7.78]];
function timber(f) {
  const {block,p}=f, rnd=randomStream(709);
  // A boarded pavement, then the inner faces of the two log pens.
  surface(61);
  for(const [u,w,d,h] of logPens) {
    for(let j=0;j<d*4;j++)
      block(u,.455,-d/2+.125+j*.25,w,.045,.245,tint(0xad7b50,.88+.22*rnd()));
    for(const s of [-1,1]) {
      block(u,.43,s*(d/2-.12),w,h,.24,ebony);
      for(let y=.5;y<h;y+=.265)
        block(u,y,s*(d/2-.24),w,.256,.08,tint(0xac7848,.87+.19*rnd()));
      for(const [y,t] of [[.5,.24],[3.21,.12],[h-.37,.23]])
        block(u,y,s*(d/2-.31),w,t,.18,0x71432c);
    }
  }
  block(-13.85,.48,0,.3,5.86,8,walnut);
  block(-10,5.88,0,8,.24,8,walnut);
  for(let u=-13;u< -6;u+=1.44) block(u,5.62,0,.18,.28,7.7,ebony);
  for(const s of [-1,1]) {
    block(-6,.45,s*4.26,.52,5.47,3.48,walnut);
    block(-6,.45,s*2.53,.72,4.47,.26,ebony);
    block(-6,.5,s*2.53,.8,.53,.42,walnut);
    block(-6,4.6,s*2.53,.82,.22,.55,bronze);
    tri(p(-5.72,4.28,s*2.47),p(-5.72,4.97,s*2.47),p(-5.72,4.97,s*1.65),ebony);
    tri(p(-6.28,4.28,s*2.47),p(-6.28,4.97,s*2.47),p(-6.28,4.97,s*1.65),ebony);
  }
  block(-6,4.82,0,.7,3.34,12,walnut);
  block(-6,4.82,0,.78,.23,5.9,ebony);
  block(-13.61,.5,0,.16,2.43,2.27,ebony);
  for(const s of [-1,1]) {
    block(-13.5,.5,s*.49,.1,2.28,.96,walnut);
    for(const y of [.78,2.39]) block(-13.43,y,s*.59,.04,.076,.78,0x372f27);
    block(-13.39,1.47,s*.135,.095,.16,.09,bronze);
  }
  surface(0);
  // Rising square vault with painted boarding, corner ribs and a star field.
  for(const s of [-1,1]) {
    block(0,7.49,s*5.62,11.45,.29,.32,ebony);
    block(s*5.62,7.49,0,.32,.29,11.45,ebony);
    for(const turn of [false,true]) {
      const pt=(k,t,dy=0)=>{
        const r=5.78-2.31*t, h=7.74+3*t+dy;
        return turn?p(s*r,h,k*r):p(k*r,h,s*r);
      };
      quad(pt(-1,0),pt(1,0),pt(1,1),pt(-1,1),0x52747a);
      for(const k of [-.97,-.5,0,.5,.97])
        quad(pt(k-.018,0,-.032),pt(k+.018,0,-.032),pt(k+.018,1,-.032),pt(k-.018,1,-.032),bronze);
    }
  }
  block(0,10.72,0,7,.15,7,0x355a68);
  for(let i=-4;i<=4;i++) for(let j=-4;j<=4;j++) {
    const point=(a,k)=>p(i*.75+Math.cos(a)*k,10.7,j*.75+Math.sin(a)*k);
    for(let t=0;t<6;t++) tri(point(t*TAU/6,.13),point((t+.5)*TAU/6,.035),point((t-.5)*TAU/6,.035),gold);
  }
}

function lights(f,u,v,s) {
  const {block}=f;
  block(u,3.53,v,1.41,1.86,.14,ebony);
  surface(41);
  block(u,3.64,v-s*.09,1.13,1.64,.045,ivory);
  surface(0);
  for(const k of [-1,0,1]) {
    block(u+k*.29,3.64,v-s*.13,.047,1.65,.044,walnut);
    block(u,4.45+k*.41,v-s*.13,1.14,.052,.047,walnut);
  }
  block(u,3.47,v-s*.12,1.65,.12,.33,walnut);
}

// Closed Royal Doors with a vine on each leaf and a pair of deacons' doors.
function gates(f,v,w,h,royal) {
  const {block,p}=f;
  block(4.58,.79,v,.19,h,w,red);
  surface(18);
  const leaves=royal?2:1;
  for(let j=0;j<leaves;j++) {
    const width=w/leaves, x=v-w/2+(j+.5)*width;
    for(const s of [-1,1]) block(4.46,.8,x+s*(width/2-.029),.09,h,.058,gold);
    for(const y of [.86,.8+h-.12]) block(4.46,y,x,.08,.077,width,gold);
    if(royal) {
      const vine=t=>x+Math.sin(t*5*Math.PI)*width*.24;
      for(let k=0;k<50;k++) {
        const a=k/50,b=a+.02,pt=(t,d)=>p(4.392,.97+t*(h-.32),vine(t)+d);
        quad(pt(a,-.04),pt(a,.04),pt(b,.04),pt(b,-.04),gold);
      }
      for(let k=0;k<5;k++) rosette(f,4.38,1.18+k*.46,x+(k%2?1:-1)*.115,.154,9);
    } else {
      rosette(f,4.39,1.25,x,.29);
      cross(f,4.39,1.74,x,.97);
    }
  }
  surface(0);
}

function iconostasis(f) {
  const {block}=f;
  // Raised solea, a continuous sill, then the principal icons.
  block(4.96,.5,0,2.34,.15,11.4,walnut);
  block(5.1,.65,0,2.05,.15,11.4,0xbd8c5a);
  block(5.48,.62,0,.98,7.03,11.6,0x89552e);
  block(4.87,.79,0,.33,3.18,10.92,green);
  for(const s of [-1,1]) {
    for(const [v,index] of [[1.84,s<0?1:2],[4.43,s<0?0:3]]) {
      panel(f,4.57,1.66,v*s,1.38,1.91,index);
      block(4.61,.93,v*s,.16,.52,1.42,red);
      rosette(f,4.512,1.19,v*s,.224);
    }
    for(const v of [.94,2.75,3.64,5.32]) shaft(f,4.48,.8,v*s,.112,3.07,red);
    gates(f,s*3.19,.74,2.34,false);
    rosette(f,4.55,3.46,s*3.19,.286);
  }
  gates(f,0,1.57,2.62,true);
  rosette(f,4.52,3.64,0,.245,16);
  for(const [y,w,c] of [[.77,11,bronze],[3.84,11.1,gold],[4.03,10.92,red],[5.55,10.95,bronze],[5.69,11.03,gold]])
    block(4.68,y,0,.62,.145,w,c);
  // The twelve feasts flank the Last Supper above the Royal Doors.
  block(4.83,4.13,0,.34,1.42,10.83,green);
  panel(f,4.53,4.27,0,1.26,1.2,6);
  for(const s of [-1,1]) {
    for(let i=0;i<6;i++) {
      const v=s*(1.13+.758*i);
      panel(f,4.56,4.46,v,.644,.72,s<0?17-i:18+i);
      rosette(f,4.58,5.39,v,.112,9);
    }
    for(let j=0;j<=6;j++) shaft(f,4.51,4.14,s*(.746+j*.758),.049,1.43);
    for(let i=0;i<3;i++) rosette(f,4.95,6.41-i*.12,s*(1.01+i*.98),.39-i*.07);
  }
  cross(f,4.71,5.83,0,1.59);
  for(const s of [-1,1]) {
    const v=s*2.63;
    shaft(f,2.7,.5,v,.157,.97,bronze);
    ring(...f.p(2.7,1.47,v),.16,.13,.38,gold,14);
    for(let j=0;j<7;j++) candle(f,2.7+.23*Math.cos(TAU*j/7),1.6,v+.23*Math.sin(TAU*j/7),.26+.043*(j%3),true);
  }
}

export function buildCerkiewInterior(f) {
  const {block}=f;
  timber(f);
  for(const s of [-1,1]) {
    lights(f,-10,s*3.71,s);
    for(const u of [-2.45,2.45]) lights(f,u,s*5.71,s);
    // Benches at the edges leave the body of the nave open.
    block(-.6,.93,s*5.38,7.93,.11,.51,walnut);
    block(-.6,1,s*5.59,7.93,.59,.092,ebony);
    for(let j=-4;j<=3;j++) block(j,.5,s*5.38,.12,.44,.46,walnut);
  }
  iconostasis(f);
  // Tetrapod with embroidered cloth and a Gospel book.
  for(const v of [-.47,.47]) for(const u of [.99,1.61]) block(u,.5,v,.11,.84,.11,ebony);
  block(1.3,1.34,0,.87,.1,1.24,walnut);
  block(1.3,1.44,0,.91,.035,1.28,ivory);
  block(.85,.93,0,.037,.54,1.28,ivory);
  for(const y of [.99,1.09]) block(.82,y,0,.03,.044,1.27,red);
  block(1.28,1.484,0,.42,.076,.32,red);
  block(1.28,1.563,0,.29,.014,.027,gold);
  block(1.34,1.565,0,.027,.014,.16,gold);
  chandelier(f,-1.49,10.72,5.2,1.08,12);
}
