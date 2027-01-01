// Survey the sightlines before the first tree batch. The hill folds across
// the middle reach of the walk, so leave the canopy intact there.
import {retreatCentres,southernPromenade,woodlandWalk} from './hillPlan.js';
import {along} from './hillWalk.js';
import {rawLift as lift} from './eminence.js';
import {CASTLE,observingFloor} from './castlePlan.js';

const lantern=[CASTLE.x,CASTLE.z,CASTLE.y+observingFloor+1];
const stations=[
  [66,92,'garden-tower'],[114,175,'summer-tower'],
  [-240,576/1.1,'shore-tower'],[293.636,55.455,'deer-tower']
];
const village=[-759,-57,33],lake=[-91,436,5];
const [sx,sz]=retreatCentres[1];
const openings=[
  ['meadow-tower',southernPromenade,40,lantern,1.1],
  ['village-bend',woodlandWalk,157,village,2.4],
  ['shelter-approach',woodlandWalk,367,[sx,sz,0],2.5],
  ['upper-lake',woodlandWalk,522,lake,4.6],
  ['lantern-bend',woodlandWalk,1410,lantern,2.2]
];
export const towerProspects={},sightTargets={};
const cuts=[];
function sight(x,z,target,key,width,limit=Infinity) {
  const [a,b,height]=target,dx=a-x,dz=b-z,len=Math.hypot(dx,dz);
  const view={x,z,yaw:Math.atan2(dx,-dz),pitch:0};
  if(key) { towerProspects[key]=view; sightTargets[key]=target; }
  cuts.push({x,z,height,u:dx/len,v:dz/len,len,reach:Math.min(limit,len-1),width,view});
}
for(const [x,z,key] of stations)
  sight(x,z,lantern,key,1.3);
for(const [key,path,metres,target,width] of openings) {
  const [x,z]=along(path,metres);
  sight(x,z,target,key,width);
}
const returns=[[0,0,32+lift(0,0)],lake,village];
retreatCentres.forEach(([x,z],i)=>sight(x,z,returns[i],null,i===1?5:2,245));

// Most trees are nowhere near a view. Index strips once, including space
// for a mature oak crown. Only the trees near a window need a height test.
const cells=new Map(),cell=(i,j)=>i*4096+j;
export function surveyProspects(terrain) {
  if(cells.size)return;
  for(const r of cuts) {
    if(r.view===towerProspects['shelter-approach']) {
      r.height=terrain(sx,sz)+lift(sx,sz)+1.79;
      sightTargets['shelter-approach'][2]=r.height;
    }
    r.eye=terrain(r.x,r.z)+lift(r.x,r.z)+1.68;
    r.slope=(r.height-r.eye)/r.len;
    r.view.pitch=Math.atan(r.slope)-.022;
    const visited=new Set();
    for(let t=0;t<r.reach+16;t+=16) {
      const a=Math.floor((r.x+t*r.u)/48),b=Math.floor((r.z+t*r.v)/48);
      for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
        const id=cell(i,j);
        if(visited.has(id))continue;
        visited.add(id);
        if(!cells.has(id))cells.set(id,[]);
        cells.get(id).push(r);
      }
    }
  }
}
export function crownHeight(x,y,z,h) {
  if(x< -780||x>1090||z>550||z< -365||h<2)return h;
  const local=cells.get(cell(Math.floor(x/48),Math.floor(z/48)));
  if(!local)return h;
  for(const r of local) {
    const a=x-r.x,b=z-r.z,t=a*r.u+b*r.v;
    if(t<0||t>r.reach)continue;
    const side=Math.abs(a*r.v-b*r.u);
    const width=Math.min(r.width,.8+t*.095);
    if(side>h*.52+width)continue;
    const top=r.eye+t*r.slope-y-lift(x,z)-1.6;
    h=Math.min(h,Math.max(.85,top,(side-width)/.51));
  }
  return h;
}
