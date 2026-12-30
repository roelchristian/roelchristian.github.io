import assert from 'node:assert/strict';
import {project,heading} from '../src/map.js';
import {buildPark} from '../src/park.js';
import {buildPalace} from '../src/palace.js';
import {batches} from '../src/mesh.js';
import {ground,canStand,views,fall} from '../src/estate.js';

// Positive X is south and positive Z is west. Map headings must agree
// with forward motion in both ground and aerial views.
for(const view of views) {
  assert.deepEqual(project(view.x,view.z,view,1),[0,0]);
  const [u,v]=project(view.x+Math.sin(view.yaw),view.z-Math.cos(view.yaw),view,1);
  const [dx,dy]=heading(view.yaw);
  assert.ok(Math.hypot(dx-u,dy-v)<1e-10);
}
assert.deepEqual(project(1,2,{x:0,z:0},3),[-6,3]);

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
console.log('Estate geometry, map bearings, viewpoints, boundaries and terrace-to-pier route passed.');

// Plate XVIII roads and terrace steps. Test their centrelines at 20 cm
// intervals, including both passages through the kitchen court.
import {roads,toHill,fromHill,buildings} from '../src/grounds.js';
for(const [i,[path]] of roads.entries()) {
  let last=ground(...path[0]);
  for(let j=1;j<path.length;j++) {
    const [a,b]=path[j-1],[u,v]=path[j];
    const n=Math.max(1,Math.ceil(Math.hypot(a-u,b-v)*5));
    for(let k=0;k<=n;k++) {
      const x=a+(u-a)*k/n,z=b+(v-b)*k/n;
      assert.ok(canStand(x,z),'Blocked road '+i+' at '+x+', '+z);
      const height=ground(x,z);
      assert.ok(Math.abs(last-height)<.21,'Abrupt step on road '+i+' at '+x+', '+z);
      last=height;
    }
  }
}
for(const [name,x,z] of buildings) assert.ok(!canStand(x,z),name);
for(const side of [-1,1]) {
  const p=toHill(0,side*8);
  assert.ok(canStand(...p));
  assert.ok(Math.abs(fromHill(...p)[1]-side*8)<1e-9);
  assert.ok(!canStand(...toHill(15*side,0)));
}
assert.ok(canStand(47,-37.5));
assert.ok(canStand(61,-48.6));
console.log(roads.length+' road traces, covered ways, house walls and loggias passed.');
