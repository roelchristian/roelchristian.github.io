import {terrain} from './estate.js';
import {frame} from './buildings.js';
import {register} from './exteriorDetail.js';
import {ring,quad,tri,surface,TAU,tint,randomStream} from './mesh.js';
import {pathIndex} from './groundcover.js';
import {bush,sward,flowers} from './botany.js';
import {outRoads} from './outfarmPlan.js';
import {cooper,rack,billetStacks,stools,lots} from './oakPlan.js';

const oak=0x745039,heart=0xaa7949,iron=0x44403b,bark=0x54412e;
const point=(x,z)=>frame(x,terrain(x,z),z);

// The working hoop rounds up the feet of the loose staves. The last
// cask remains open at the top, its loose ends still splayed outwards.
function cask({p},x,z,r,h,open=false) {
  const n=16;
  const pt=(j,H,R)=>p(x+r*R*Math.cos(j*TAU/n),.01+h*H,z+r*R*Math.sin(j*TAU/n));
  surface(52);
  for(let i=0;i<n;i++) {
    const c=tint(heart,.8+.22*Math.cos(7*i));
    const top=open?1.21:.84,k=open?.9:1,high=open?1+.05*Math.cos(i*7):1;
    quad(pt(i,0,.84),pt(i+1,0,.84),pt(i+1,.5,1),pt(i,.5,1),c);
    quad(pt(i,.5,1),pt(i+k,.5,1),pt(i+k,high,top),pt(i,high,top),c);
    if(!open) tri(pt(i,1,.84),pt(i+1,1,.84),p(x,h+.01,z),heart);
  }
  surface(0);
  for(const t of open?[.095,.39]:[.08,.31,.69,.92]) {
    const R=r*(1.025-.32*Math.abs(.5-t));
    ring(...p(x,t*h-.014,z),R,.052,R,iron,n,1,false);
  }
}

function cooperage() {
  const [x,z]=cooper,f=point(x,z),{block,p,roof}=f;
  surface(52);
  block(0,-.24,4,14.6,3.9,.18,0x876240);
  block(0,.24,3.84,14.35,.18,.18,bark);
  for(const s of [-1,1]) {
    block(7.2*s,-.22,0,.18,3.85,8,0x97724c);
    block(0,3.33,s*3.95,14.93,.26,.23,oak);
    block(s*7.08,1.61,0,.17,.13,7.98,bark);
  }
  for(let j=-3;j<=3;j+=2) {
    const u=j*2.4;
    surface(51);
    block(u,-.22,-3.93,.39,.54,.38,0xb2a083);
    surface(52);
    block(u,.29,-3.93,.23,3.11,.23,oak);
    block(u,-.09,3.79,.21,3.56,.24,oak);
    block(u,3.46,0,.21,.17,8.86,bark);
    for(const s of [-1,1]) if(Math.abs(j+s)<4) {
      const q=(t,h)=>p(u+s*t,h,-4);
      quad(q(.095,2.41),q(.095,2.67),q(.85,3.35),q(1.13,3.35),heart);
    }
  }
  roof(0,3.74,0,16,9.5,3.06,12.8,.14,0x66503d,false,42);
  surface(52);
  block(0,6.76,0,13.12,.18,.23,bark);
  for(let j=-7;j<=7;j++) block(j,3.47,-4.31,.125,.165,.86,heart);

  // Kobylica, a long low bench with a treadle-operated shaving clamp.
  for(const s of [-1,1]) for(const t of [-1,1])
    block(-5+s*.93,-.07,-.6+t*.16,.096,.59,.092,oak);
  block(-5,.5,-.6,2.46,.132,.44,heart);
  block(-4.62,.63,-.6,.64,.17,.39,oak);
  block(-4.83,.1,-.6,.092,1.055,.09,bark);
  block(-4.83,.13,-.6,.12,.074,.72,heart);
  block(-4.65,1.025,-.6,.46,.12,.14,oak);
  block(-4.25,.8,-.6,1.21,.126,.172,0xd0ad77);
  for(const s of [-1,1]) for(const t of [-1,1])
    block(-4.1+s*1.85,-.07,3.09+t*.4,.14,.93,.15,oak);
  block(-4.1,.86,3.09,4.26,.153,1.04,heart);
  block(-4.1,1.66,3.71,3.92,.124,.097,bark);
  for(const [u,v,r,h] of [[3.78,2,.495,1.21],[5.08,1.99,.46,1.2],[6.1,2.5,.369,.88]])
    cask(f,u,v,r,h);
  cask(f,4.73,-2,.41,1.14,true);

  register(p(-4.4,1,1.1),4.5,()=>{
    surface(52);
    // Drawknife, wooden mallet and iron hoop drivers.
    block(-4.01,1.022,2.87,.59,.039,.081,iron);
    for(const s of [-1,1]) block(-4.01+s*.31,1.02,2.78,.052,.071,.23,oak);
    block(-5.44,1.044,3,.58,.056,.055,heart);
    block(-5.69,1.016,3,.15,.139,.31,oak);
    for(let j=0;j<5;j++) {
      const u=-5.48+j*.39;
      block(u,1.35,3.63,.06,.34,.068,iron);
      block(u,1.69,3.63,.088,.23,.083,heart);
    }
    for(let j=0;j<46;j++) {
      const u=-4.52+.86*Math.sin(j*6.81),v=-.6+.83*Math.cos(j*8.3);
      tri(p(u,.014,v),p(u+.12,.016,v+.031),p(u+.057,.038,v+.044),0xd4b780);
    }
    surface(0);
  });
  register(p(0,1.85,0),8.9,()=>{
    surface(52);
    for(let j=-24;j<=24;j++) {
      const u=j*.283;
      for(const v of [3.904,4.096]) quad(p(u,0,v),p(u+.019,0,v),p(u+.019,3.56,v),p(u,3.56,v),bark);
    }
    for(const s of [-1,1]) for(let j=-13;j<=13;j++) {
      const v=j*.283,u=s*7.297;
      quad(p(u,0,v),p(u,0,v+.023),p(u,3.56,v+.023),p(u,3.56,v),bark);
    }
    surface(0);
  });
  surface(0);
}

// Under a narrow shingle roof, seasoning staves lie crosswise in
// stickered courses, well off the ground, open to the wind on both sides.
function staveRack() {
  const f=point(...rack),{block,roof,p}=f;
  surface(52);
  for(const s of [-1,1]) {
    block(0,2.37,s*1.11,7.48,.19,.145,bark);
    for(const t of [-1,1,0]) block(t*3.49,-.41,s*1.11,.152,2.82,.149,oak);
    block(0,.22,s*.69,7.21,.19,.18,oak);
  }
  for(let j=-2;j<=2;j++) for(let k=0;k<7-Math.abs(j);k++) {
    const h=.41+k*.243;
    block(j*1.29,h,0,1.16,.162,1.85+.11*Math.sin(k+j),tint(heart,.95+.14*Math.cos(3*j+k)));
    for(const t of [-1,1]) block(j*1.29,h-.083,t*.65,1.15,.082,.075,bark);
  }
  roof(0,2.68,0,8.23,3.42,1.21,7.4,.108,0x68503a,false,42);
  register(p(0,1,0),4.5,()=>{
    surface(52);
    for(let j=-2;j<=2;j++) for(let k=0;k<7-Math.abs(j);k++) {
      const h=.41+k*.243;
      for(const s of [-1,1]) for(let i=1;i<7;i++) {
        const u=j*1.29-.58+i*1.16/7,v=s*(.93+.055*Math.sin(k+j));
        quad(p(u,h,v),p(u+.013,h,v),p(u+.013,h+.162,v),p(u,h+.162,v),bark);
      }
    }
    surface(0);
  });
}

function cordwood(x,z) {
  const {block,p}=point(x,z);
  surface(52);
  for(const s of [-1,1]) {
    block(0,-.28,s*.41,3.75,.46,.17,bark);
    block(s*1.78,-.32,0,.135,1.84,.14,oak);
  }
  for(let j=0;j<4;j++) for(let k=0;k<9-j%2;k++) {
    const u=.373*(k-4+.5*(j%2)),v=.612+.093*Math.cos(j*2+k);
    const q=(t,s)=>p(u+.19*Math.cos(t*TAU/5),.36+.31*j+.18*Math.sin(t*TAU/5),s*v);
    for(let m=0;m<5;m++) {
      quad(q(m,-1),q(m+1,-1),q(m+1,1),q(m,1),j%2?oak:bark);
      if(m>0 && m<4) for(const s of [-1,1]) tri(q(0,s),q(m,s),q(m+1,s),heart);
    }
  }
}

export function build() {
  cooperage();
  staveRack();
  for(const lot of billetStacks) cordwood(...lot);
  surface(0);
  const rand=randomStream(188532);
  for(const [x,z] of stools) {
    const y=terrain(x,z),r=.24+rand()*.12;
    ring(x,y-.19,z,r*1.41,.52,r,bark,9);
    ring(x,y+.33,z,r*.93,.027,r*.91,heart,9);
    sward(x+.36,y,z,.29);
  }
  const onPath=pathIndex(),[road]=outRoads[3];
  for(let j=1;j<7;j++) {
    const [x,z]=road[j-1],[a,b]=road[j],L=Math.hypot(a-x,b-z);
    for(let t=5;t<L;t+=6+11*rand()) {
      const side=rand()<.5?-1:1;
      for(let k=0;k<8;k++) {
        const u=t+5*rand(),v=side*(3+5*rand()),X=x+((a-x)*u-(b-z)*v)/L,Z=z+((b-z)*u+(a-x)*v)/L;
        if(onPath(X,Z)||lots.some(([c,d,w,h])=>Math.abs(c-X)<w/2+1 && Math.abs(d-Z)<h/2+1)) continue;
        const h=terrain(X,Z);
        if(k===0 && rand()<.6) bush(X,h,Z,.78+rand()*.62);
        else if(k%3===0) flowers(X,h,Z,.19+rand()*.15,j%3);
        else sward(X,h,Z,.18+rand()*.28);
      }
    }
  }
}
