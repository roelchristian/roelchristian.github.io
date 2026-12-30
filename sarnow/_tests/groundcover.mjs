import assert from 'node:assert/strict';
import {buildGroundcover} from '../src/groundcover.js';
import {terrain,shore} from '../src/estate.js';
import {localMesh} from '../src/mesh.js';

const build=()=>localMesh(()=>buildGroundcover(terrain)).data;
const {xyz,bytes,count}=build();
assert.ok(count/3<60000,'Ground cover must stay within the static terrain budget');
assert.deepEqual(bytes,build().bytes,'Returning to the same bank should keep the planting');
const colours=new Set();
let heights=0,reeds=0,sedges=0;
for(let i=0;i<count;i+=3) {
  const x=xyz[i*5],z=xyz[i*5+2],kind=bytes[i*20+19];
  for(let j=i;j<i+3;j++) {
    assert.ok(Number.isFinite(xyz[j*5]+xyz[j*5+1]+xyz[j*5+2]));
    assert.equal(bytes[j*20+19],kind);
  }
  assert.ok(kind===3 || (kind>=70 && kind<80));
  if(kind===3) assert.ok(Math.abs(shore(x,z))<3,'Overwintered reed straw must be at the waterline');
  if(Math.hypot(x+611,z+754)<14) {
    assert.ok(kind>=70,'Meadow plants should die back in winter');
    if(kind>=78) colours.add(bytes[i*20+36]*65536+bytes[i*20+37]*256+bytes[i*20+38]);
    else heights=Math.max(heights,xyz[i*5+11]-xyz[i*5+1]);
  }
  if(Math.hypot(x+3,z-314)<11) {
    assert.ok(x< -4.35 || x> -1.85,'The ride into the shallows must remain open');
    if(kind===3) reeds++;
    if(kind===72) sedges++;
  }
}
assert.ok(heights>.5 && colours.size>=5,'Tall grass and mixed clover and flowers by the hay');
assert.ok(reeds>0 && sedges>0,'Both tiers of littoral planting beside the landing');
console.log('Seasonal meadows and shoreline, planting stability and landing clearance passed.');
