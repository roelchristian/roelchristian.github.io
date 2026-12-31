import assert from 'node:assert/strict';
import {profiles,targetSizes} from '../src/quality.js';
import {pixelRatio,vegetationBudget} from '../src/frameBudget.js';
import {graphicsRecovery} from '../src/graphics.js';
for(const [i,p] of profiles.entries()){
  assert.equal(pixelRatio(874,402,3,1,false,false,false,i),p.dpr);
  assert.equal(pixelRatio(874,402,3,1,false,false,true,i),2);
  const b=vegetationBudget();
  b.configure(i);
  for(let j=0;j<1500;j++){b.submit(j*16,true);b.ready(j*16+16);}
  assert.equal(b.limit,p.peak);
  for(let j=0;j<2;j++){b.submit(24000+j*40,true);b.ready(24040+j*40);}
  assert.equal(b.limit,p.plants);
  assert.equal(targetSizes(i,1,false,false,8192).width,p.mirror);
  assert(targetSizes(i,.68,false,false,2048).shadow<=2048);
}
let next;
const test=graphicsRecovery('https://example.com/',u=>next=u,'Apple Computer, Inc.');
const gl={getParameter:()=>8192,fenceSync(){},drawElements(){}};
test.calibrate(gl,{maxTouchPoints:0,hardwareConcurrency:8},3);
assert(test.classic);
test.calibrate(gl,{maxTouchPoints:5,hardwareConcurrency:6},3);
assert(!test.classic);
test.recover();
assert.equal(next.searchParams.get('graphics'),'classic');
