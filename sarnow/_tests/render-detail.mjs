import assert from 'node:assert/strict';
import {prepareDetail,trimCount} from '../src/detail.js';
import {viewTest,sunTest} from '../src/visibility.js';
import {holdLight,refreshMirror,resolutionBudget,pixelRatio,viewDensity} from '../src/frameBudget.js';
import {tri,localMesh,surface} from '../src/mesh.js';

const {data}=localMesh(()=>{
  for(let i=0;i<23000;i++) {
    surface(i%8===0?1:18);
    tri([0,0,0],[.066,0,0],[0,.04,0],0xeddb61);
  }
});
const {runs,indices}=prepareDetail(data);
assert(indices instanceof Uint32Array);
assert.equal(new Set(indices).size,data.count);
for(const run of runs) {
  // No detail lost within 30 m, even in the lower resolution mirror pass.
  assert.equal(trimCount(run,[0,0,30],1/305),0);
  assert.equal(trimCount(run,null),0);
  const count=run.end-run.start;
  for(let j=0;j<count;j+=3) {
    const i=indices[run.offset+j];
    assert(i>=run.start && i+2<run.end);
    assert.equal(i%3,0);
    assert.equal(indices[run.offset+j+2],i+2);
  }
  // Cross a repeated ornament at full gallop, then retrace the same way.
  const sample=d=>trimCount(run,[0,0,d],1/820);
  let last=0;
  for(let frame=0;frame<=450;frame++) {
    const d=frame*16/60,trim=sample(d);
    assert(trim>=last && trim-last<count*.05);
    assert.equal(sample(-d),trim);
    last=trim;
  }
  assert.equal(count-last,3*Math.ceil(count/24));
}

const box={l:-1,r:1,n:-8,f:-6,b:-1,t:1};
const eye=[0,0,0],forward=[0,0,-1];
const seen=viewTest(eye,forward,[1,0,0],[0,1,0],1,1);
assert(seen(box));
assert(!seen({...box,n:1,f:3}));
assert(seen({...box,l:7,r:11}));
assert(!seen({...box,l:9,r:11}));
const lit=sunTest(eye,[.6,.8,0]);
assert(lit(box));
assert(!lit({...box,n:-155,f:-150}));
assert(holdLight(true,50,.1));
assert(!holdLight(true,100,.1));
assert(!holdLight(false,1,.00003));
assert(holdLight(false,150,0));
const prior={eye,forward,fx:1,fy:1,time:0};
assert(!refreshMirror(prior,17,[.27,0,0],forward,1,1,false));
assert(refreshMirror(prior,33,[.54,0,0],forward,1,1,false));
assert(refreshMirror(prior,12,eye,[1,0,0],1,1,false));
assert(refreshMirror(prior,12,[20,0,0],forward,1,1,false));
assert(refreshMirror(prior,12,eye,forward,1,1,true));

const budget=resolutionBudget();
let time=0;
function simulate(ms,count) {
  for(let i=0;i<count;i++) {
    budget.submit(time);
    budget.ready(time+=ms);
  }
}
simulate(1000,30);
simulate(16.67,100);
assert.equal(budget.scale,1);
simulate(33,240);
assert.equal(budget.scale,.68);
simulate(16.67,1000);
assert.equal(budget.scale,1);
console.log('Near detail, gallop, reverse route, visibility, lighting, reflections and resolution passed.');

const density=viewDensity(),view={x:0,y:22,z:0,yaw:1,pitch:0};
assert.equal(density(view,.68,0),1);
view.yaw=2;
assert.equal(density(view,.68,100),.68);
assert.equal(density(view,.68,700),1);
view.x=12;
view.lockResolution=true;
assert.equal(density(view,.68,750),1);
for(const scale of [1,.84,.68]) {
  assert.equal(pixelRatio(1440,900,2,scale,false,false,true),Math.sqrt(2550000/(1440*900)));
  assert.equal(pixelRatio(1280,720,1,scale,false,false,true),1);
}
assert.equal(pixelRatio(1440,900,2,1,false,false),2);
assert.equal(pixelRatio(1440,900,2,.68,false,false),1.36);
assert.equal(pixelRatio(1440,900,1,.68,false,false),1);
assert(pixelRatio(1440,900,2,1,true,false)>1.4);
assert(pixelRatio(1440,900,2,1,false,true)>1.25);
assert(pixelRatio(3840,2160,2,1,false,false)**2*3840*2160<=5250001);
