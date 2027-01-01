// The rampart overlooks the upper fork. The detached tower wall
// lies below the outside of the final turn, clear of the new ascent.
import {hillDistance} from './hillPlan.js';
import {terrain,treeWithin,trees} from './estate.js';
import {estateTree} from './estateTrees.js';
import {register} from './exteriorDetail.js';
import {box,quad,tri,randomStream,surface,tint} from './mesh.js';

export const courtSite=[794,-164],towerSite=[854,-248];
export const upperBlocks=[];
const stone=0xa89980;

// Two eroded lips flank the old drainage hollow, leaving its floor
// at the existing walking level and both road grades undisturbed.
function bank(a,b,len,angle,height,rng) {
  const dx=Math.cos(angle),dz=Math.sin(angle);
  let previous;
  for(let i=0;i<=8;i++) {
    const f=i/8,u=len*f,h=height*Math.sin(Math.PI*f)*(.8+.3*rng());
    const row=[[-1,-.13],[-.18,h],[.25,h*.89],[1,-.13]].map(([v,k])=>{
      const x=a+dx*u-dz*v,z=b+dz*u+dx*v;
      return [x,terrain(x,z)+k,z];
    });
    if(previous)for(let j=0;j<3;j++)
      quad(previous[j],previous[j+1],row[j+1],row[j],tint([0x7a793e,0x848848,0x5d6238][j],.9+rng()*.16));
    previous=row;
  }
}

function sill(x,z,yaw,heights,rng) {
  const c=Math.cos(yaw),s=Math.sin(yaw);
  for(let i=0;i<heights.length;i++){
    const a=x+i*.84*c,b=z+i*.84*s,y=terrain(a,b),h=heights[i];
    box(a,y-.58,b,.85,.58+h,.71,tint(0x857864,.88+rng()*.23),yaw);
    if(h>.28)upperBlocks.push([a,b,.85,.75,yaw]);
    box(a,y+h-.034,b,.54+rng()*.25,.079+rng()*.07,.67,tint(stone,.85+rng()*.28),yaw+.13*rng()-.065);
    if(h<.18)continue;
    register([a,y,b],2,()=>{
      const r=randomStream(730+i*23);
      surface(16);
      for(const k of [-1,1])for(let v=h-.225;v>-.26;v-=.235){
        const cut=.26+.31*r();
        for(const [t,w] of [[(cut-.84)/2,cut],[cut/2,.84-cut]]) {
          const d=k*(.36+.022*r());
          const p=(i,j,l=d)=>[a+c*(t+i)-s*l,y+v+j,b+s*(t+i)+c*l];
          const u=w*.5-.011,col=tint(stone,.72+r()*.36);
          quad(p(-u,0),p(u,0),p(u,.213),p(-u,.213),col);
          quad(p(-u,.213),p(u,.213),p(u,.213,k*.35),p(-u,.213,k*.35),tint(col,1.12));
        }
      }
      surface(0);
    });
  }
}

// Both fragments have the same radius. The detached section pitches
// downhill across its courses, its outer skin still bonded to the core.
function arc(fallen) {
  const x=towerSite[0]-(fallen?2.2:8.6),z=towerSite[1],y=terrain(x+3.55,z);
  const top=fallen?[.2,1.4,2.21,2.5,2.38,2.89,2.24,1.96,1.12]:[.16,.33,.48,.72,.41,.2,.28,.38,.1];
  const p=(t,r,h)=>{
    const a=(t-4)*.223;
    const u=r*Math.cos(a),v=r*Math.sin(a);
    return [x+u+(fallen?.37*h:0),y+h-(fallen?.29:0)*(u-3.55)-.13*v,z+v];
  };
  const rng=randomStream(112809);
  for(let i=0;i<8;i++){
    const cap=t=>p(t,3.94,top[t]),back=t=>p(t,2.64,top[t]-.06);
    for(const r of [2.64,3.94]) {
      const f=r===2.64?back:cap;
      quad(p(i,r,-1.65),p(i+1,r,-1.65),f(i+1),f(i),tint(0x92846d,.82+rng()*.24));
    }
    quad(cap(i),cap(i+1),back(i+1),back(i),tint(stone,.89+rng()*.23));
    if(i===0||i===7){
      const t=i?8:0;
      quad(p(t,2.64,-1.65),p(t,3.94,-1.65),cap(t),back(t),0x92826b);
    }
    const [a,,b]=p(i+.5,3.29,0);
    if(fallen||top[i]>.32)upperBlocks.push([a,b,1.34,.86,(i-3.5)*.223]);
    if(fallen) {
      for(let j=0;j<10;j++){
        const t=i+(j%2?.5:0),end=Math.min(8,t+1),h=j*.33-.51;
        if(h+.315>Math.min(top[i],top[i+1],top[Math.ceil(end)]))continue;
        const face=(k,v)=>p(k,3.99,v);
        quad(face(t+.013,h),face(end-.013,h),face(end-.013,h+.309),face(t+.013,h+.309),tint(stone,.76+rng()*.38));
      }
    }
  }
}

function scatter(a,b,radius,count,seed) {
  const rng=randomStream(seed);
  surface(16);
  for(let i=0;i<count;i++) {
    const t=6.28*rng(),r=radius*Math.sqrt(rng()),x=a+r*Math.cos(t),z=b+r*Math.sin(t),y=terrain(x,z);
    const w=.08+rng()*.23,h=w*(.39+.53*rng()),col=tint(stone,.7+.46*rng());
    const p=k=>[x+w*Math.cos(t+k*1.571),y-w*.59,z+.78*w*Math.sin(t+k*1.571)];
    for(let j=0;j<4;j++)tri(p(j),p(j+1),[x+.08*w,y+h,z],col);
  }
  surface(0);
}

export function buildUpper(){
  upperBlocks.length=0;
  const rng=randomStream(6507);
  surface(0);
  bank(786,-162,8,.49,.31,rng);
  bank(787.4,-164.1,7,.49,.17,rng);
  bank(796,-157.9,7.8,.28,.28,rng);
  surface(16);
  sill(786,-163,.48,[.19,.39,.55,.33,.21],rng);
  sill(795,-159,.31,[.11,.26,.41,.58,.31,.22,.19,.08],rng);
  // A return, a doorway and a single high corner of the range.
  const angle=.32;
  sill(793,-167,angle,[.17,.38,.22,.12],rng);
  sill(797,-165.67,angle,[.49,.72,1.07,1.33],rng);
  sill(799.14,-164.11,angle+Math.PI/2,[1.12,.74,.44,.23,.11],rng);
  sill(792.74,-166.2,angle+Math.PI/2,[.26,.13,.14],rng);
  sill(796.5,-161,angle,[.08,.21,.28],rng);
  arc(false);
  arc(true);
  const [a,b]=towerSite;
  scatter(a+4,b+1,2.41,15,132);
  scatter(a-2,b,2.34,11,453);
  scatter(797,-163,3,14,63);
  register([a+1,terrain(a+1,b),b],8,()=>scatter(a+2,b,4.7,42,94));
  register([794,terrain(794,-164),-164],9,()=>scatter(795,-163,5,35,76));
  surface(0);
  for(const [x,z,h,kind] of [[788,-167,5,'apple'],[803,-161,5.7,'pear'],[784,-169,9,'maple']]){
    if(hillDistance(x,z)<3.3||treeWithin(x,z,3))continue;
    estateTree(x,terrain(x,z),z,h,.022*h,kind,false);
    trees.push([x,z,.43]);
  }
}

