// The new promenade cuts across the old sunken bend.
import {terrain,treeWithin,trees} from './estate.js';
import {woodlandWalk} from './hillPlan.js';
import {along} from './hillWalk.js';
import {estateTree} from './estateTrees.js';
import {register} from './exteriorDetail.js';
import {box,quad,tri,surface,tint,randomStream} from './mesh.js';
import {fern} from './parkFlora.js';
import {bush} from './botany.js';

export const lowerBlocks=[];
function track(t,r,h=0){
  const u=.718+.011*t,v=-.93+.022*t,k=r/Math.hypot(u,v);
  const x=395.5+.718*t+.0055*t*t-v*k,z=-2.8-.93*t+.011*t*t+u*k;
  return [x,terrain(x,z)+h,z];
}
function causeway(){
  const rng=randomStream(7834);
  // Lips of the wheel tracks still rise above the leaf mould.
  surface(16);
  for(const side of [-1,1]){
    for(let i=7;i<41;i++){
      if(i>17&&rng()<.025*(i-16))continue;
      const r=side*(.72+.037*Math.sin(i)),d=side*(.38+rng()*.24);
      const p=(t,b,h)=>track(t,r+b*d,h);
      quad(p(i,0,.023),p(i+1,0,.023),p(i+1,-.31,.028),p(i,-.31,.028),0x60523d);
      quad(p(i,0,.023),p(i+1,0,.023),p(i+1,.52,.101),p(i,.52,.101),0x817154);
      quad(p(i,.52,.101),p(i+1,.52,.101),p(i+1,1,-.026),p(i,1,-.026),0x707043);
      if(side<0&&i>9&&i<26&&i!==16){
        const [x,y,z]=track(i+.39,-1.32);
        box(x,y-.18,z,.72+.24*rng(),.31+rng()*.08,.26,tint(0xa4977f,.74+.3*rng()),Math.atan2(-.93+.022*i,.718+.011*i));
      }
    }
  }
  surface(0);
  for(const t of [32,28,36,23,39]){
    const [x,y,z]=track(t,-.95);
    if(treeWithin(x,z,3.4))continue;
    estateTree(x,y,z,18,.43,'beech',false);
    trees.push([x,z,.5]);
    for(const dir of [-1,1]){
      const root=(i,k)=>track(t+dir*(.54*i+.22*Math.sin(i))+k*(.24-.05*i),-.95+.59*i,.29-.067*i-.18*Math.abs(k));
      for(let i=0;i<4;i++)for(const k of [-1,1])
        quad(root(i,k),root(i,0),root(i+1,0),root(i+1,k),0x65594b);
    }
    break;
  }
  for(const a of [7,19,31])register(track(a+6,0),7,()=>{
    const rand=randomStream(397+a);
    surface(16);
    for(let i=0;i<40;i++)for(const side of [-1,1]){
      const t=a+i*.3;
      if(rand()<.17+.014*t)continue;
      const r=side*(.42+rand()*.10);
      const p=(u,v)=>track(t+u,r+side*v,.054+rand()*.025);
      const col=tint(0xa59a83,.67+.31*rand());
      const b=p(.27,-.09),c=p(.24,.14),d=p(.025,.13);
      quad(p(.05,-.13),b,c,d,col);
      tri(b,c,track(t+.36,r,-.04),tint(col,.7));
      tri(c,d,track(t+.15,r+side*.21,-.03),tint(col,.78));
    }
    surface(0);
  });
}

function revetment(){
  // Lay the footing between existing trunks on the downhill side.
  const station=[139,126,112,96,84].find(t=>{
    for(let i=-6;i<=6;i++){
      const [x,z,u,v]=along(woodlandWalk,t+i);
      if(treeWithin(x+2.45*v,z-2.45*u,1.03))return false;
    }
    return true;
  })??139;
  const at=(t,r=0)=>{
    const [x,z,u,v]=along(woodlandWalk,station+t);
    return [x+(2.45+r)*v,z-(2.45+r)*u,Math.atan2(v,u)];
  };
  const rng=randomStream(1639);
  const courses=[1,1,2,2,3,3,4,4,5,6,6,5,6,4,3,2,1];
  surface(16);
  courses.forEach((n,i)=>{
    const t=(i-8)*.71,[x,z,yaw]=at(t),y=terrain(x,z),h=n*.272-.06;
    box(x,y-.39,z,.75,h+.34,.69,0x786f5b,yaw);
    box(x,y+h-.08,z,.69,.11+rng()*.072,.74,tint(0x989179,.76+.26*rng()),yaw+rng()*.08);
    if(n>=2)lowerBlocks.push([x,z,.73,.76,yaw]);
  });
  for(let i=0;i<23;i++){
    const r=.08+.24*rng(),[x,z]=at(3.6+3.2*rng(),-.93+2.6*rng());
    box(x,terrain(x,z)-.16,z,r*1.48,.15+r*.69,r,tint(0xa59477,.69+.35*rng()),rng()*3);
  }
  surface(0);
  const [x,z]=at(0);
  register([x,terrain(x,z),z],7,()=>{
    const rand=randomStream(8320);
    surface(16);
    for(let j=0;j<6;j++){
      for(let t=-6;t<5.9;){
        const w=.34+.4*rand(),m=t+w/2;
        if(courses[Math.round(m/.71)+8]>j){
          const [a,b]=at(m),y=terrain(a,b)+j*.272-.12;
          for(const side of [-1,1]){
            const [u,v,yaw]=at(m,side*.344);
            box(u,y,v,w-.018,.245,.068+.054*rand(),tint(0xb09e82,.73+.36*rand()),yaw);
          }
        }
        t+=w;
      }
    }
    surface(0);
    for(const t of [-4,-3.6,-1.7,2.7,5.6]){
      const [a,b]=at(t,-.52);
      fern(a,terrain(a,b),b,rand);
    }
  });
  for(const t of [-5.3,2.4,5.8]){
    const [a,b]=at(t,.98);
    bush(a,terrain(a,b),b,.86+rng()*.6);
  }
}
export function buildLower(){
  lowerBlocks.length=0;
  causeway();
  revetment();
}

