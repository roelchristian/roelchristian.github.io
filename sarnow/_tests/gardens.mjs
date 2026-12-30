import assert from 'node:assert/strict';
import {buildChapel} from '../src/chapel-detail.js';
import {buildRoseGarden} from '../src/rose-detail.js';
import {buildPalaceLandscape} from '../src/palace-landscape.js';
import {canStand,ground} from '../src/estate.js';
import {roses} from '../src/grounds.js';
import {eyeHeight,travel} from '../src/travel.js';
import {batches,TAU} from '../src/mesh.js';

function check(build,expected) {
  build();
  let count=0;
  const materials=new Set();
  for(const {data} of batches.values()) {
    assert.equal(data.count%3,0);
    count+=data.count/3;
    for(let i=0;i<data.count;i++) {
      const k=i*20;
      assert.ok(Number.isFinite(data.xyz[i*5]+data.xyz[i*5+1]+data.xyz[i*5+2]));
      assert.ok(data.bytes[k+12]||data.bytes[k+13]||data.bytes[k+14],build.name+' has a degenerate face');
      materials.add(data.bytes[k+19]);
    }
  }
  for(const value of expected) assert.ok(materials.has(value),build.name+' lacks material '+value);
  batches.clear();
  console.log(build.name,count,'triangles');
}
check(buildChapel,[11,16,17,18,30,31,32]);
check(buildRoseGarden,[16,17,33,34,35,36]);
check(buildPalaceLandscape,[16,33,34,35,36,38]);

for(const [x,z] of roses) assert.ok(!canStand(x,z));
for(const z of [26.4,52.4]) assert.ok(!canStand(54.5,z));
for(const s of [-1,1]) for(const z of [-48.4,-52.7,-57,-61.3]) assert.ok(!canStand(s*25,z));
for(let i=0;i<360;i++) {
  const a=i*TAU/360;
  assert.ok(canStand(14.55*Math.sin(a),-45.2+16.6*Math.cos(a)));
}
// Ride and walk through both wickets, including the 1.28 m look-ahead
// used by the horse. Test the exact heading at the Rose garden viewpoint.
for(const mounted of [false,true]) {
  const camera={x:42.5,y:ground(42.5,42)+eyeHeight(mounted),z:42,yaw:1.58};
  const motion={};
  for(let i=0;i<600 && camera.x<81;i++)
    travel(camera,1/30,{f:1,still:true,mounted},motion);
  assert.ok(camera.x>=81 && Math.abs(camera.z-42)<.4,'Failed to reach the chapel square');
  assert.ok(Number.isFinite(camera.y));
}
console.log('Court, rose walk and chapel passed on foot and horseback.');
