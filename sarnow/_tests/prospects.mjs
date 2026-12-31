import assert from 'node:assert/strict';
import {views,canStand,terrain} from '../src/estate.js';
import {overPoint} from '../src/prospects.js';
import {airLanding} from '../src/airLanding.js';
import {insideBoundary} from '../src/forestPlan.js';
import {position,resumePosition} from '../src/tourState.js';

const flights=views.filter(v=>v.aerial);
assert.equal(flights.length,15);
assert.equal(new Set(flights.map(v=>v.slug)).size,flights.length);
for(const v of flights) {
  assert(insideBoundary(v.x,v.z));
  assert(v.pitch<0&&v.pitch>=-1.48);
  assert(v.agl>=75&&v.agl<=1000);
  assert.equal(v.y,terrain(v.x,v.z)+v.agl);
  const saved=position({...v,boats:[]},false,true);
  assert.equal(resumePosition(saved).y,v.y);
}
const target=(x,z)=>overPoint({x,z},{yaw:.45},terrain,insideBoundary);
assert.equal(target(4020,-13599),null);
assert.equal(target(NaN,0),null);
for(const [x,z] of [[4335,-10570],[4020,-12900],[1810,-6320],[-5000,-5600],[0,-10]]) {
  const v=target(x,z);
  const restored=resumePosition(position({...v,boats:[]},false,true));
  assert.equal(restored.y,v.y);
  const land=airLanding(v);
  assert(land && canStand(land.x,land.z));
  assert(Math.hypot(land.x-x,land.z-z)<=45.01);
  assert(resumePosition(position({...land,boats:[]},false,false)));
}
