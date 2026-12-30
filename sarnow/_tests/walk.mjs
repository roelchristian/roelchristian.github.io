import assert from 'node:assert/strict';
import {buildPark} from '../src/park.js';
import {buildPalace} from '../src/palace.js';
import {batches} from '../src/mesh.js';
import {ground,canStand,views,fall} from '../src/estate.js';

buildPark();
buildPalace();
assert.ok(batches.size>0);
for(const block of batches.values()) {
  assert.ok(Number.isFinite(block.radius));
  assert.equal(block.data.count%3,0);
}
for(const v of views.filter(v=>!v.y)) assert.ok(canStand(v.x,v.z),v.label);
assert.equal(ground(0,7),22);
assert.equal(ground(-9,335),.94);
assert.ok(!canStand(0,-10));       // centre range
assert.ok(!canStand(34,-40));      // old wing
assert.ok(!canStand(12,9.8));      // balustrade
assert.ok(!canStand(0,51));        // fountain
assert.ok(!canStand(-9,355));      // beyond pier
assert.ok(!canStand(-5,336));      // off pier

// Leave the terrace, skirt the fountain, then follow the bend to the lake.
let previous=22;
for(let z=7;z<=341;z+=.125) {
  const x=7*(fall(35,45,z)-fall(57,67,z))-9*fall(174,307,z);
  assert.ok(canStand(x,z),'Blocked at '+x+', '+z);
  const height=ground(x,z);
  assert.ok(Math.abs(previous-height)<.36,'Step at '+z);
  previous=height;
}
console.log('Estate geometry, viewpoints, boundaries and terrace-to-pier route passed.');
