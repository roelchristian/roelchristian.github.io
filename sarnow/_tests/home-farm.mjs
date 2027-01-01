import assert from 'node:assert/strict';
import {terrain,canStand,views} from '../src/estate.js';
import {serviceGrade} from '../src/servicePlan.js';
import {yardDoors,yardPlans} from '../src/yardPlan.js';
import {farmRoads,workLots,stage} from '../src/farmPlan.js';
import {buildFarm} from '../src/farm.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {localMesh} from '../src/mesh.js';

const ranges=[...yardPlans.values()].filter(p=>p.z< -450&&p.kind!=='cottage');
assert.equal(ranges.length,11);
for(const p of ranges){
  const floor=serviceGrade(p.id,terrain);
  for(const {x,z,dx,dz,width} of yardDoors.filter(d=>d.service===p.id)){
    // Check both edges of the usable passage and the two metres beyond.
    for(const s of [-.38,0,.38])for(const k of [.6,1,2]){
      const u=x+dx*k+dz*s*width,v=z+dz*k-dx*s*width;
      assert(canStand(u,v,true),p.id+' obstructed at '+[u,v]);
      if(k===1)assert(Math.abs(floor-terrain(u,v))<.16,p.id+' sill');
    }
  }
}
for(const [line,width] of farmRoads){
  if(line[0][1]>-450||width<3)continue;
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z,len=Math.hypot(dx,dz);
    for(let t=0;t<len;t+=.5) {
      if(i===line.length-1&&len-t<2)continue;
      assert(canStand(x+t*dx/len,z+t*dz/len,true),'Cart lane blocked at '+[x,z,t]);
    }
  }
}
for(const [type,x,z] of workLots)assert(!canStand(x,z),type);
for(const v of views.filter(v=>['Home farm','Granary','Farm smithy','Threshing barn'].includes(v.label)))
  assert(canStand(v.x,v.z),v.label);
const {x,z,w}=yardPlans.get('granary'),wall=x-w/2;
for(const side of [-1,1]){
  const u=z+side*stage.offset;
  assert(!canStand(wall-stage.depth/2,u));
  assert(canStand(wall-stage.depth-1.45,u,true));
  assert(canStand(x+w/2+stage.depth/2,u),'Rear gate clear of the old stage');
}
let cells;
const {count,xyz}=localMesh(()=>{cells=collectExteriors(()=>buildFarm(()=>{}));}).data;
// Locate the actual timber, independently of its collision rectangle.
const decks=[0,0],height=terrain(x,z)+1;
for(let i=0;i<count;i++){
  const a=xyz[i*5],b=xyz[i*5+1],c=xyz[i*5+2];
  if(Math.abs(b-height)<.01 && Math.abs(a-wall+stage.depth)<.01 && Math.abs(c-z)<8)
    decks[Number(c>z)]++;
}
assert(decks.every(n=>n>=3));
for(const {parts,finish} of cells)for(const build of [...parts,...finish])localMesh(build);
console.log('Home farm courts, loading platforms, service doors and cart access passed.');
