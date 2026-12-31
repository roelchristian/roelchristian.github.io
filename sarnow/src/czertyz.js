// The wooded belt above Niedźwiedza on the 1880 Spezialkarte (8, XXIX).
// The small clearings and working rides are interpretative. They are blind
// extraction tracks, deliberately outside the district carriage graph.
import {districtRoutes} from './districtPlan.js';
import {box,hip,quad,ring,surface,tri,tint,randomStream} from './mesh.js';
import {register as nearby} from './exteriorDetail.js';

// Cross-sections from west to east. Keep the crest open north of the
// traverse near Hołoka, tapering the stand on the Sambor highway.
const sections=[
  [-760,-2820,-2820],[-920,-3400,-2410],[-1270,-3700,-2100],
  [-1830,-3540,-2230],[-2300,-3830,-1900],[-2910,-4000,-2100],
  [-3410,-3730,-2600],[-3970,-3630,-2800],[-4660,-3810,-2920],
  [-5170,-3460,-2730],[-5620,-3540,-2680],[-5890,-3010,-2580],
  [-6020,-2830,-2830]
];
const left=[],right=[];
for(let i=1;i<sections.length;i++){
  const [z,a,b]=sections[i-1],[v,c,d]=sections[i],n=Math.ceil((z-v)/60);
  for(let k=0;k<n;k++){
    const t=k/n,w=z+t*(v-z),edge=38*Math.sin(w/93)+26*Math.sin(w/32);
    left.push([a+(c-a)*t+edge,w]);
    right.push([b+(d-b)*t-edge,w]);
  }
}
export const czertyzBoundary=[...left,[-2830,-6020],...right.reverse(),left[0]];
const lane=districtRoutes[7][0];
function station(t){
  const i=Math.round(t*(lane.length-1)),[x,z]=lane[i],[a,b]=lane[i-1],[c,d]=lane[i+1];
  const len=Math.hypot(c-a,d-b),u=(c-a)/len,v=(d-b)/len;
  return (s,r)=>[x+s*u-r*v,z+s*v+r*u];
}
const work=[
  [.19,1,68],[.34,-1,96],[.58,1,128],[.76,-1,84]
].map(([t,side,len],i)=>{
  const p=station(t);
  const path=[[0,0],[3,6],[7,15],[5,24],[1,33],[4,44],[12,58],[16,71],[16,84],[11,96],[4,107],[2,119],[4,128]]
    .filter(([,r])=>r<=len).map(([s,r])=>p(s,r*side));
  const [x,z]=p(-1,(i===0?13:10)*side);
  return {path,x,z,r:i===0?12:8};
});
export const skidTrails=work.map(w=>w.path);
export const forester=[work[0].x,work[0].z];
export function workingGlade(x,z){
  for(const lot of work){
    if(Math.abs(x-lot.x)>150||Math.abs(z-lot.z)>150)continue;
    if((x-lot.x)**2+(z-lot.z)**2<lot.r**2)return true;
    for(let j=1;j<lot.path.length;j++){
      const [a,b]=lot.path[j-1],[c,d]=lot.path[j],u=c-a,v=d-b;
      const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
      if((x-a-t*u)**2+(z-b-t*v)**2<7.84)return true;
    }
  }
  return false;
}
export function forestWorkBlocked(x,z,mounted){
  const m=mounted?.6:.28;
  for(const [i,w] of work.entries()){
    const a=Math.abs(x-w.x),b=Math.abs(z-w.z);
    if(i===0?a<3.5+m&&b<2.6+m:i===2?a*a+b*b<(2.65+m)**2:a<2+m&&b<.86+m)return true;
  }
  return false;
}

// A small row index avoids scanning the outline for each streamed tree.
const rows=new Map();
for(let i=1;i<czertyzBoundary.length;i++){
  const [a,b]=czertyzBoundary[i-1],[c,d]=czertyzBoundary[i];
  if(b===d)continue;
  for(let k=Math.floor(Math.min(b,d)/128);k<=Math.floor(Math.max(b,d)/128);k++){
    if(!rows.has(k))rows.set(k,[]);
    rows.get(k).push([a,b,d,(c-a)/(d-b)]);
  }
}
export function inCzertyz(x,z){
  if(x> -1700||x< -4100||z< -6020||z> -760)return false;
  let inside=false;
  for(const [a,b,d,m] of rows.get(Math.floor(z/128))||[]){
    if((b>z)!==(d>z)&&x<a+(z-b)*m)inside=!inside;
  }
  return inside;
}

function lodge(x,y,z){
  surface(16);
  box(x,y-.97,z,7,1.28,5.2,0x807560);
  surface(39);
  box(x,y+.31,z,7,2.52,5.2,0x876346);
  for(const s of [-1,1]){
    box(x,y+.31,z+s*2.62,6.99,.17,.18,0x533b2d);
    for(const u of [-2.21,2.21]){
      box(x+u,y+1.09,z+s*2.61,1.09,1.27,.12,0xd2ba8d);
      box(x+u,y+1.19,z+s*2.63,.91,1.07,.12,0x304041);
      for(const [h,w,d] of [[1.19,.065,1.07],[1.88,.91,.072]]){
        const p=(k,j)=>[x+u+k*w,y+h+j*d,z+s*2.68];
        quad(p(-.5,0),p(.5,0),p(.5,1),p(-.5,1),0xc8b391);
      }
    }
  }
  box(x,y+.3,z+2.65,1.18,2.12,.14,0x493020);
  box(x,y-.42,z+2.9,1.63,.71,.52,0x88755b);
  surface(4);
  hip(x,y+2.83,z,8.22,6.47,2.36,5.5,.11,0x544538);
  surface(16);
  box(x+1.8,y+4.03,z+.25,.57,1.64,.57,0xae9479);
  box(x+1.8,y+5.67,z+.25,.68,.12,.68,0x8d7360);
  nearby([x,y+2,z],5,()=>{
    surface(39);
    for(const s of [-1,1])for(let i=0;i<12;i++){
      box(x,y+.47+i*.2,z+s*2.598,7.24,.028,.036,0x62422c);
      box(x+s*3.498,y+.47+i*.2,z,.038,.028,5.37,0x64442f);
    }
    for(let i=-2;i<=2;i++)box(x+i*.205,y+.33,z+2.73,.19,1.94,.03,0x755138);
  });
}
function timber(x,y,z){
  surface(39);
  box(x,y-.35,z,3.72,1.1,1.26,0x59402e);
  for(let i=0;i<3;i++)for(let k=0;k<5-i;k++){
    const b=y+i*.29+.12,c=z+.34*(k-2+i*.5);
    const end=(s,j)=>[x+s*(1.92+.08*Math.sin(k*3+i)),b+.175*Math.sin(Math.PI*j/3),c+.175*Math.cos(Math.PI*j/3)];
    for(let j=0;j<6;j++){
      // The core box hides inner bark. Only the two exposed flanks
      // and the crown of each pile need individual log surfaces.
      if(i===2&&j<3||!k&&j>=2&&j<=3||k===4-i&&(j===0||j===5))
        quad(end(-1,j),end(-1,j+1),end(1,j+1),end(1,j),i===1?0x593d29:0x6a4a31);
      if(j===0||j===3)for(const s of [-1,1])quad(end(s,j),end(s,j+1),end(s,j+2),end(s,j+3),0xc29760);
    }
  }
}
function ride(path,terrain){
  let prev;
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[x,z]=path[i],len=Math.hypot(x-a,z-b),n=Math.ceil(len/5);
    for(let j=i===1?0:1;j<=n;j++){
      const t=j/n;
      const row=[-.87,-.58,.58,.87].map(r=>{
        const u=a+(x-a)*t-(z-b)*r/len,v=b+(z-b)*t+(x-a)*r/len;
        return [u,terrain(u,v)+.068,v];
      });
      if(prev)for(const k of [0,2])quad(prev[k],prev[k+1],row[k+1],row[k],0x816842);
      prev=row;
    }
  }
}
export function buildForestWork(terrain){
  for(const [i,{x,z,path}] of work.entries()){
    surface(5);
    ride(path,terrain);
    const y=terrain(x,z);
    if(i===0)lodge(x,y,z);
    else if(i===2){
      // Covered charcoal clamp with a central vent and a spent hearth.
      surface(16);
      ring(x,y-.54,z,3.2,.62,2.6,0x43392f,12,1,false);
      ring(x,y+.08,z,2.6,1.38,1.38,0x534738,12,1,false);
      ring(x,y+1.46,z,1.38,.29,.32,0x473a2b,12,1,false);
      ring(x,y+1.71,z,.32,.04,.32,0x211d19,7);
    }else timber(x,y,z);
  }
  surface(0);
}

// Short dark runs of open drain on the uphill shoulder. Where the road
// bottoms out in a fold, box the drain in timber on both sides. Keep the
// carriage surface continuous over each buried crossing.
export function woodlandVerge(a,b,path,i,ground){
  const [x,z,u,v]=b,y=ground(x,z);
  const hollow=y<ground(a[0],a[1])&&y<ground(...path[i+1]);
  const side=ground(x+u*3,z+v*3)>ground(x-u*3,z-v*3)?1:-1;
  if(hollow||i%17<3){
    const lip=([p,q,m,n],r,h)=>{
      const x=p+side*m*r,z=q+side*n*r;
      return [x,ground(x,z)+h,z];
    };
    surface(16);
    quad(lip(a,1.86,.08),lip(a,2.33,.03),lip(b,2.33,.03),lip(b,1.86,.08),0x5d5238);
    if(hollow)quad(lip(a,2.33,.03),lip(a,2.56,.12),lip(b,2.56,.12),lip(b,2.33,.03),0x82734f);
  }
  if(hollow){
    const angle=Math.atan2(-u,v);
    for(const s of [-1,1]){
      const p=x+u*1.91*s,q=z+v*1.91*s,h=ground(p,q);
      surface(39);
      for(const k of [-1,1])box(p+v*k*.49,h-.24,q-u*k*.49,.17,.53,.39,0x715139,angle);
      box(p,h+.22,q,1.29,.16,.47,0x856346,angle);
      surface(16);
      box(p,h-.11,q,.83,.34,.24,0x393227,angle);
    }
  }
  if(i%6!==3)return;
  nearby([x,y,z],6,()=>{
    const rng=randomStream(188054+i);
    surface(39);
    for(let j=0;j<4;j++){
      const s=(j%2?1:-1)*side,t=rng()*7-3.5,r=s*(1.34+.43*rng());
      const p=x+u*r+v*t,q=z+v*r-u*t,h=ground(p,q)+.08;
      const branch=(l,w,k)=>[p+u*l*s+v*w,h+k,q+v*l*s-u*w];
      const tone=tint(0x685038,.77+rng()*.38);
      const root=branch(.23,.09,.069);
      tri(branch(-.21,0,-.01),root,branch(.62,.21,-.07),tone);
      tri(branch(-.21,0,-.01),branch(.62,.31,-.07),root,tone);
    }
  });
}
