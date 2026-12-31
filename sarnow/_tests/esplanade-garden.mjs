import assert from 'node:assert/strict';
import {gardenBedBlocked,gardenBeds,buildGardenBeds} from '../src/esplanadeGarden.js';
import {localMesh} from '../src/mesh.js';
import {terrain,canStand} from '../src/estate.js';
import {esplanadeWalk} from '../src/garden-detail.js';

assert.equal(gardenBeds.length,4);
for(const {x,z,outline} of gardenBeds) {
  assert(!canStand(x,z));
  for(const [u,v] of outline) {
    assert(gardenBedBlocked(u,v));
    assert(u< -39 && u> -49.4);
  }
}
for(const [x,z,w] of esplanadeWalk) {
  for(const s of [-1,0,1]) assert(!gardenBedBlocked(x,z+s*w));
}
for(let i=0;i<650;i++) assert(!gardenBedBlocked(-37.64,16+i/10));
const {data}=localMesh(()=>buildGardenBeds(terrain));
assert(data.count>0);
for(let i=0;i<data.count;i++) {
  const [x,y,z]=data.xyz.subarray(i*5,i*5+3);
  assert(Number.isFinite(x+y+z));
  assert(y-terrain(x,z)<1.12);
}
console.log('Four low garden beds,',data.count/3,'triangles');
