import assert from 'node:assert/strict';
import {hillFootpath,bridleway,BELWEDER} from '../src/hillPlan.js';
import {milestones,blockedByRock,hillRoads,along} from '../src/hillWalk.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {buildMilestones} from '../src/hillMilestones.js';
import {terrain} from '../src/estate.js';

// The footpath and ride meet above the hitching rail. Each uphill face
// gives the remaining distance on its own route to the terrace entrance.
const end=[BELWEDER.x-2.34*Math.sin(BELWEDER.yaw),BELWEDER.z+2.34*Math.cos(BELWEDER.yaw)];
const join=bridleway.findIndex(([x,z])=>x===hillFootpath.at(-1)[0] && z===hillFootpath.at(-1)[1]);
assert(join>0);
for(const line of [hillFootpath,bridleway]){
  const ride=line===bridleway,stones=milestones.filter(m=>m.ride===ride);
  const path=[...line,...(ride?[]:bridleway.slice(join+1)),end];
  let run=0;
  for(let i=1;i<path.length;i++)run+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);
  assert(stones[0].at<20 && stones[0].style==='fork');
  assert(stones.some(m=>m.style==='old'));
  assert(stones.at(-1).metres<=60);
  let previous=0;
  for(const {x,z,c,s,at,metres} of stones) {
    assert(at>previous && at-previous<180);
    previous=at;
    assert(Math.abs(run-at-metres)<=5);
    const [a,b]=along(line,at-4);
    assert((x-a)*c+(z-b)*s>3);
    assert(blockedByRock(x,z,false) && blockedByRock(x,z,true));
    assert(Math.hypot(x-BELWEDER.x,z-BELWEDER.z)>25);
    for(const [road,width] of hillRoads)for(let i=1;i<road.length;i++){
      const [u,v]=road[i-1],dx=road[i][0]-u,dz=road[i][1]-v;
      const k=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)));
      assert(Math.hypot(x-u-k*dx,z-v-k*dz)>width/2+(road===bridleway?.78:.53),at);
    }
  }
}
let count=0;
const cells=collectExteriors(()=>{count=localMesh(()=>buildMilestones(terrain)).data.count;});
assert(count>0 && count<24000);
for(const cell of cells)for(const build of cell.parts)localMesh(build);
console.log(milestones.length,'Belweder stones,',count/3,'base triangles');
