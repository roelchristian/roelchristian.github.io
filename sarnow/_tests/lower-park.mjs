import assert from 'node:assert/strict';
import {buildPark} from '../src/park.js';
import {localMesh} from '../src/mesh.js';
import {canStand,terrain,views,trees} from '../src/estate.js';
import {lowerWalk} from '../src/parkroads.js';
import {areaTitle,matches,visibleViews} from '../src/map.js';
import {lowerView} from '../src/lowerPark.js';
import {parkSeats,buildParkSeats} from '../src/parkSeats.js';
import {buildParkFlora} from '../src/parkFlora.js';
import {northTrees,northReady} from '../src/northPlanting.js';

buildPark();
// Grove reservations outlive the initial planting pass. Check against
// the complete estate, including all earlier specimens and fixtures.
assert(northReady);
for(const [x,z,,,radius] of northTrees){
  const stems=trees.filter(([a,b])=>a===x && b===z);
  assert.equal(stems.length,1,'Missing or doubled northern tree at '+[x,z]);
  assert.equal(stems[0][4],radius);
}
const i=views.indexOf(lowerView);
assert.deepEqual(matches('lower park'),[i]);
assert.ok(visibleViews(lowerView,810,650).includes(i));
assert.equal(areaTitle(lowerView,215),lowerView.label);
assert.ok(canStand(lowerView.x,lowerView.z,true));
for(const {x,z,c,s} of parkSeats) {
  for(const mounted of [true,false]) {
    assert.ok(!canStand(x,z,mounted));
    assert.ok(canStand(x-s,z+c,mounted));
  }
  assert.ok(trees.some(([u,v,r])=>r>.85 && Math.hypot(x-u,z-v)<6),'Missing shade tree');
}
// Check the whole walk to the fork in the lime avenue at half-metre
// intervals, including both shoulders of the 2.4 metre gravel strip.
for(let j=1;j<lowerWalk.length;j++) {
  const [x,z]=lowerWalk[j-1],[a,b]=lowerWalk[j],d=Math.hypot(a-x,b-z);
  for(let t=0;t<d;t+=.5) for(const offset of [-1.2,0,1.2]) {
    const p=x+((a-x)*t-(b-z)*offset)/d,q=z+((b-z)*t+(a-x)*offset)/d;
    assert.ok(canStand(p,q,true) && canStand(p,q),'Blocked lower walk at '+[p,q]);
  }
}
const plants=localMesh(buildParkFlora).data;
const seats=localMesh(()=>buildParkSeats(terrain)).data;
assert.ok(plants.count>0 && seats.count>0 && (plants.count+seats.count)/3<14000);
const {bytes}=plants;
for(let j=19;j<bytes.length;j+=20) assert.ok(bytes[j]>=70 && bytes[j]<80,'Plants must die back in winter');
console.log('Lower park viewpoint, shaded seats, walking and riding clearances and seasonal planting passed.');
