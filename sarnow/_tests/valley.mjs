import assert from 'node:assert/strict';
import {ground,terrain,canStand,views} from '../src/estate.js';
import {insideBoundary} from '../src/forestPlan.js';
import {valleyRoads,valleyLimit} from '../src/valleyPlan.js';
import {edgeViews,crofts} from '../src/villageEdgesPlan.js';
import {landViews,landRoads} from '../src/landPlan.js';
import {outRoads,outViews,outCentres,outLots,ranges,loads} from '../src/outfarmPlan.js';
import {bridges} from '../src/waterways.js';
import {buildPark} from '../src/park.js';
import {matches} from '../src/map.js';

buildPark();
assert.equal(crofts.filter(c=>!c.shed).length,95);
assert.equal(outCentres.length,7);
for(const v of [...edgeViews,...outViews,...landViews]) {
  assert.ok(canStand(v.x,v.z) && canStand(v.x,v.z,true),v.label);
  assert.ok(views.includes(v));
}
assert.deepEqual(matches('wolka'),[views.indexOf(outViews[4]),
  views.findIndex(v=>v.label==='Wólka butter room'),views.findIndex(v=>v.label==='Wólka dairy pasture')]);
assert.deepEqual(matches('bereznica'),[views.indexOf(outViews[2])]);
for(const [x,z] of outLots) assert.ok(!canStand(x,z,true));
for(const [x,z] of loads) assert.ok(!canStand(x,z));
for(const [x,z,w,d,k] of ranges) {
  const dx=[1,0,0,-1][k],dz=[0,1,-1,0][k],face=Math.min(w,d)/2;
  const at=(u,v)=>[x+dx*v+dz*u,z+dz*v-dx*u];
  for(let v=face+2;v>=0;v-=.2) assert.ok(canStand(...at(0,v)),[x,z,v].join(','));
  for(const [u,v] of [[0,-face],[3,face],[Math.max(w,d)/2,0],[-Math.max(w,d)/2,0]])
    assert.ok(!canStand(...at(u,v)));
  if(k===2) for(const s of [-1,1]) {
    for(let u=0;u<15;u+=.2) assert.ok(canStand(...at(s*u,2.23)));
    assert.ok(!canStand(...at(11*s,0))); // masonry stove
  }
}
// The north-west farm has a graded yard with a fall towards the east.
const [fx,fz]=outCentres[0];
assert(terrain(fx,fz-11)<terrain(fx,fz+11));
for(const [x,z] of outCentres.slice(1)) for(const a of [-52,52]) for(const b of [-74,74])
  assert.equal(terrain(x,z),terrain(x+a,z+b));
for(const [points] of [...valleyRoads,...landRoads,...outRoads]) {
  for(let j=1;j<points.length;j++) {
    const [x,z]=points[j-1],[a,b]=points[j],n=Math.ceil(Math.hypot(x-a,z-b));
    for(let k=0;k<=n;k++) {
      const u=x+(a-x)*k/n,v=z+(b-z)*k/n;
      assert.ok(canStand(u,v,true),'Blocked riding route at '+u+', '+v);
    }
  }
}
for(const [x,z,u,v,,level] of bridges.slice(8)) {
  assert.ok(terrain(x,z)<level);
  assert.equal(ground(x,z),level+.85);
  for(const s of [-1,1]) assert.ok(Math.abs(terrain(x+10*s*u,z+10*s*v)-level-.62)<.01);
}
// The northern district and the eastward extension now include both old edges.
assert.ok(canStand(-6001,0) && canStand(0,-13601,true));
// Check the surveyed edge to within a metre on each axis.
for(const [x,z] of [[-12409,0],[0,-17330]]) assert.ok(insideBoundary(x,z));
for(const [x,z] of [[-12410,0],[0,-17331]]) {
  assert.ok(!insideBoundary(x,z));
  assert.ok(!canStand(x,z) && !canStand(x,z,true));
}
for(const [x,z] of [[-12451,0],[6801,0],[0,-17341],[0,valleyLimit+1]]) {
  assert.ok(!canStand(x,z) && !canStand(x,z,true));
}
console.log('Upper valley destinations, yards, bridle routes and bridges passed.');
