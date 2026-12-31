import {brookWalks,footGrade} from './erlenBrookPlan.js';
import {quad,tri,tint,surface,randomStream,TAU} from './mesh.js';
import {terrain} from './estate.js';
import {ribbon} from './current.js';
import {sward,flowers,bush} from './botany.js';
import {sedgeWind} from './herbs.js';

// Brown oak stringers with peeled branch rails pegged between stout posts.
export function buildFootBridge(beam,p){
  const oak=0x67472d,hazel=0xa78357,rng=randomStream(17863);
  const pt=(s,t,h=0)=>p(s,t,footGrade(s)+h);
  surface(52);
  for(let k=-20;k<20;k++){
    const a=k/4,b=a+.25;
    quad(pt(a,-.96),pt(b,-.96),pt(b,.96),pt(a,.96),tint(0x956f4d,.85+rng()*.25));
  }
  for(const i of [-1,1]){
    surface(51);
    beam(4.52*i,0,-.8,1.1,2.33,1.31,0x998c70);
    surface(52);
    const t=.868*i;
    for(let k=-3;k<=3;k++) {
      const s=k*1.55;
      beam(s,t,footGrade(s)-.34,.13,.13,1.43,oak);
      if(k===3)break;
      const b=s+1.55;
      const bar=(a,h,v,y,r,col)=>{
        for(const q of [-1,1])quad(pt(a,t+q*r,h-r),pt(a,t+q*r,h+r),pt(v,t+q*r,y+r),pt(v,t+q*r,y-r),col);
        quad(pt(a,t-r,h+r),pt(a,t+r,h+r),pt(v,t+r,y+r),pt(v,t-r,y+r),col);
      };
      bar(s,-.16,b,-.16,.145,oak);
      bar(s,.98,b,.98,.067,hazel);
      bar(s,.24,b,.24,.04,oak);
      const m=s+.58+.31*rng();
      bar(s,.25,m,.963,.039,oak);
      bar(m,.963,b,.25,.039,oak);
    }
  }
  surface(0);
}

function rock(x,z,r,h,rng){
  const c=tint(0x868166,.67+.48*rng()),top=[x-.13*r,h,z+.08*r];
  const foot=Array.from({length:7},(_,i)=>{
    const a=(i+rng()*.32)*TAU/7;
    return [x+r*Math.cos(a),-.09,z+.75*r*Math.sin(a)];
  });
  for(let k=0;k<7;k++)tri(foot[k],foot[(k+1)%7],top,c,c,tint(c,1.19));
}

function sill(rng){
  surface(16);
  for(let i=-4;i<=4;i++)rock(-103.6+.57*i,685.1+.14*i,.58,.12+rng()*.09,rng);
  for(const k of [-1,1]){
    for(let j=0;j<8;j++)rock(-103.6+2.27*k+.43*rng()-.15*j,683+.72*j,.61+rng()*.47,.3+.48*rng(),rng);
  }
  // Rejoin the original channel in the direction of the lake.
  for(const u of [-1.11,0,1.02]){
    const flow=ribbon(false,1.11);
    for(const [z,y] of [[2,.01],[.55,.16],[0,.18],[-.26,.13],[-.63,.042],[-1.6,.01]]){
      const x=-103.6+u-.31*z,v=685.1+z+.14*u;
      flow([x+.55,y,v+.077],[x-.55,y,v-.077],.11,1.11);
    }
  }
  surface(0);
}

function lilies(x,z,rng){
  surface(247);
  const r=.09+.105*rng(),a=rng()*TAU,h=.036+.008*rng();
  const c=tint(0x627333,.74+.51*rng());
  const rim=k=>[x+r*Math.cos(a+.8*k),h+.008,z+r*.87*Math.sin(a+.8*k)];
  for(let k=0;k<7;k++)tri([x,h,z],rim(k),rim(k+1),tint(c,.68),c,tint(c,1.12));
  if(rng()<.2)for(let k=0;k<6;k++){
    const b=k*TAU/6;
    tri([x,h+.019,z],[x+.083*Math.cos(b),h+.088,z+.083*Math.sin(b)],
      [x+.053*Math.cos(b+1),h+.054,z+.053*Math.sin(b+1)],0xe2b348,0xfffbef,0xfde9d4);
  }
  surface(0);
}

// The paths are also registered on the ground sheet. Lay a narrow gravel
// crown and flush sandstone margins along the water garden only.
function poolWalk(path){
  surface(16);
  let last;
  for(let i=0;i<path.length;i++){
    const [x,z]=path[i],[a,b]=path[Math.max(0,i-1)],[u,v]=path[Math.min(i+1,path.length-1)];
    const r=Math.hypot(u-a,v-b);
    const row=[-.736,-.581,.581,.736].map(k=>{
      const X=x+k*(v-b)/r,Z=z-k*(u-a)/r;
      return [X,terrain(X,Z)+(Math.abs(k)>.6?.075:.048),Z];
    });
    if(last) for(let j=0;j<3;j++)quad(last[j],row[j],row[j+1],last[j+1],j===1?0xbfae8e:i%3?0x9b8b70:0xa79980);
    last=row;
  }
  surface(0);
}
export function buildBrookGarden(){
  const rng=randomStream(188541);
  poolWalk(brookWalks[1]);
  sill(rng);
  // The shallow crescents leave a continuous reflection down the middle.
  const fringe=randomStream(188543);
  for(const [x,z] of [[-103,703],[-105,710],[-112,696],[-109,716],[-117,707]]){
    for(let i=0;i<9;i++){
      const a=x+.9*Math.sin(i*.39)+fringe()*.52,b=z+i*.32-1.2;
      if(terrain(a,b)<-.09)lilies(a,b,fringe);
    }
  }
  for(const [x,z] of [[-115,701],[-116,704],[-114,708],[-105,705],[-105,699],[-109,712]]){
    for(let j=0;j<11;j++){
      const a=x+rng()*2.55-1.28,b=z+rng()*2.36-1.18;
      if(terrain(a,b)<-.07)lilies(a,b,rng);
    }
  }
  for(const [x,z] of [[-116,698],[-119,706],[-116,711],[-109,690],[-102,708],[-106,715],[-131,763],[-121,770]]){
    for(let i=0;i<14;i++){
      const a=x+3.4*rng()-1.7,b=z+3.6*rng()-1.8,y=terrain(a,b);
      if(y<-.13||y>.58)continue;
      if(i%4===1 && y>.25)bush(a,y,b,.45+rng()*.38);
      if(y>.04)flowers(a,y,b,.45+rng()*.19,2);
      sward(a,y,b,.49);
      sedgeWind(74,y);
      for(let j=0;j<7;j++){
        const t=j*2.4,h=.31+.48*rng();
        tri([a-.024,y-.05,b],[a+.024,y-.05,b],[a+.21*Math.cos(t),y+h,b+.21*Math.sin(t)],0x495d2e,0x394829,0x869845);
      }
    }
  }
  surface(0);
}
