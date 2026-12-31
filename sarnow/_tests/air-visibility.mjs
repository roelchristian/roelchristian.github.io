import assert from 'node:assert/strict';
import {surveyHeight,softwareHorizon} from '../src/airVisibility.js';
import {frame} from '../src/shaders.js';

for(const agl of [undefined,NaN,Infinity,-10,0])assert.equal(surveyHeight({agl}),0);
assert.equal(surveyHeight({agl:1400}),1000);
// The camera over the station has the same clearance as the one over
// the lake. A low absolute altitude must no longer hide the town.
for(const agl of [75,115,250,675,1000]){
  const heights=[-62,0,135].map(ground=>softwareHorizon(ground+agl,surveyHeight({agl}),1));
  assert.equal(new Set(heights).size,1);
  assert.ok(heights[0]>Math.hypot(4020-4380,12935-10550));
  assert.ok(heights[0]<=4000);
}
assert.equal(softwareHorizon(-60,0,0),800);
assert.equal(softwareHorizon(135,0,1),2220);
assert.match(frame,/cameraDepth\(z,scopeView\)/);
assert.match(frame,/surveyHeight>0\.\?surveyHeight:eye.y/);
