import assert from 'node:assert/strict';
import {lowerRoad} from '../src/valleyPlan.js';
import {regionGround,regionHeight,regionalRoad,stationRoad,regionalSites,
  roadX,riverX,riverLevel,regionClear,monasteryLevel} from '../src/regionPlan.js';
import {hillProfiles} from '../src/outerHills.js';

assert.deepEqual(regionalRoad[0],lowerRoad.at(-1));
assert.deepEqual(stationRoad.slice(0,regionalRoad.length),regionalRoad);
for(const [x,z] of Object.values(regionalSites)) assert.ok(stationRoad.some(([u,v])=>u===x && v===z));
for(let x=-140;x<=35;x+=5) for(let z=-4620;z<=-4380;z+=5)
  assert.equal(regionHeight(x,z,0),monasteryLevel);
assert.equal(regionHeight(12,-2244,123),123);
assert.equal(regionGround(55,-3800),-27.955);
assert.ok(!regionClear(59,-3800));
assert.ok(!regionClear(riverX(-4000),-4000));
for(let e=2340;e<=12900;e++) {
  const x=roadX(-e);
  assert.ok(riverLevel(e)<riverLevel(e-1) || e===2340);
  assert.ok(regionHeight(riverX(-e),-e,0)<riverLevel(e),'Channel bed at '+e);
  assert.ok(regionClear(x,-e),'Road clearance at '+e);
  for(const s of [-1,0,1]) assert.ok(regionClear(x+2.5*s,-e));
  if(e>2340) {
    const roadHeight=d=>regionGround(roadX(-d),-d)??regionHeight(roadX(-d),-d,0);
    assert.ok(Math.abs(roadHeight(e)-roadHeight(e-1))<.06,'Grade at '+e);
  }
}
for(const ridge of hillProfiles()) for(let i=0;i<ridge.length;i+=4)
  if(Math.abs(ridge[i])<500 && ridge[i+2]<0) assert.ok(ridge[i+2]<-5500);
