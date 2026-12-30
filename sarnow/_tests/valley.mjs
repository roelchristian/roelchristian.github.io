import assert from 'node:assert/strict';
import {ground,terrain,canStand,views} from '../src/estate.js';
import {valleyRoads,valleyLimit} from '../src/valleyPlan.js';
import {edgeViews,crofts} from '../src/villageEdgesPlan.js';
import {landViews,landRoads} from '../src/landPlan.js';
import {outRoads,outViews,outCentres,outLots} from '../src/outfarmPlan.js';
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
assert.deepEqual(matches('wolka'),[views.indexOf(outViews[4])]);
assert.deepEqual(matches('bereznica'),[views.indexOf(outViews[2])]);
for(const [x,z] of outLots) assert.ok(!canStand(x,z));
for(const [x,z] of outCentres) for(const a of [-52,52]) for(const b of [-74,74])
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
for(const d of [-1,1]) {
  assert.ok(!canStand((valleyLimit+1)*d,0) && !canStand(0,(valleyLimit+1)*d, true));
}
console.log('Upper valley destinations, yards, bridle routes and bridges passed.');
