import assert from 'node:assert/strict';
import {batches} from '../src/mesh.js';
import {buildValleyLand} from '../src/valleyLand.js';
import {cropStrips,landViews} from '../src/landPlan.js';
import {drying,sheaves,stubble,harvestVisible} from '../src/harvestSeason.js';

const stages=day=>[drying,sheaves,stubble].filter(kind=>harvestVisible(kind,day));
assert.deepEqual(stages(15),[]);
assert.deepEqual(stages(125),[]);
assert.deepEqual(stages(166),[drying]);
assert.deepEqual(stages(205),[sheaves,stubble]);
assert.deepEqual(stages(219),[drying,sheaves,stubble]);
assert.deepEqual(stages(261),[stubble]);
assert.deepEqual(stages(300),[]);
assert.ok(harvestVisible(69,15)); // permanent ricks
assert.deepEqual(cropStrips(),cropStrips());

buildValleyLand();
const views=landViews.slice(2),found=new Set();
let total=0;
for(const {data} of batches.values()) {
  const {bytes,xyz,count}=data;
  for(let i=0;i<count;i+=3) {
    const kind=bytes[i*20+19];
    if(kind<drying||kind>stubble) continue;
    total++;
    const x=xyz[i*5],z=xyz[i*5+2];
    const v=views[kind===drying?0:1];
    const forward=(x-v.x)*Math.sin(v.yaw)-(z-v.z)*Math.cos(v.yaw);
    const across=(x-v.x)*Math.cos(v.yaw)+(z-v.z)*Math.sin(v.yaw);
    if(forward<85&&Math.abs(across)<.48*forward) found.add(kind);
  }
}
assert.deepEqual(found,new Set([drying,sheaves,stubble]));
assert.ok(total<20000);
console.log('Hay cuts, sheaves, stubble, viewpoints and valley harvest geometry passed.');

import {cropAt,fieldTile} from '../src/cultivation.js';
import {pathIndex} from '../src/groundcover.js';
import {terrain} from '../src/estate.js';
const road=pathIndex();
const tile=fieldTile(109,-78,terrain,road);
assert.deepEqual(tile,fieldTile(109,-78,terrain,road));
assert.ok(tile.roots.length>200 && tile.roots.length<2400);
for(let i=0;i<tile.roots.length;i+=4) {
  const [x,y,z,kind]=tile.roots.subarray(i,i+4);
  assert.equal(cropAt(x,z,road),Math.floor(kind)-10);
  assert.ok(Math.abs(terrain(x,z)-y)<.12);
  assert.ok(!road(x,z));
}
assert.equal(cropAt(880,-627,()=>true),-1);
assert.equal(cropAt(0,0,road),-1);
assert.equal(fieldTile(0,0,terrain,road),null);
