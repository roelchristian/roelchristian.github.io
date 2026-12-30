import assert from 'node:assert/strict';
import {weatherAt,defaults} from '../src/weather.js';
import {windFrame,windOffset,windMargin} from '../src/wind.js';

const calm=weatherAt(196,720,196,8,{...defaults,variability:'Off'});
const storm=weatherAt(196,720,196,8);
assert.equal(calm.condition,'Fair');
assert.equal(storm.condition,'Downpour');
const frame=new Float32Array(4),out=new Float64Array(3);
const rest=[0,0,0];
assert.equal(windFrame(storm,3,true,frame),frame);
assert.equal(windOffset(out,4,5,-6,0,0,6,1,frame),out);
assert.deepEqual([...out],rest);
windFrame(calm,3,false,frame);
assert.deepEqual(frame,windFrame(calm,3+200*Math.PI));
assert.ok(Math.abs(Math.hypot(frame[0],frame[1])-1)<1e-6);
const snow=windFrame({sky:[1,0,.6,.4]},3);
assert.ok(snow[2]>frame[2] && snow[2]<windFrame({sky:[1,.6,0,.4]},3)[2]);

// The camera moves through a field fixed to the landscape. Close views
// share the same absolute phase, with a continuous falloff during a gallop.
function at(species,d=0,bend=1,y=12) {
  return windOffset([],12,y,46,12+d,46,species,bend,frame);
}
assert.deepEqual(at(0),rest);
const ranges=[];
for(let id=1;id<=11;id++) {
  const stop=id<8?128:46;
  assert.deepEqual(at(id,0,0),rest);
  assert.deepEqual(at(id),at(id,16));
  assert.deepEqual(at(id,stop),rest);
  assert.deepEqual(at(id,900),rest);
  if(id>=8) assert.deepEqual(at(id,0,.5,.4),at(id,0,1,.8).map(v=>v*.5));
  let previous=Infinity;
  for(let d=0;d<=stop;d+=.5) {
    const size=Math.hypot(...at(id,d));
    assert.ok(size<=previous && (!Number.isFinite(previous) || previous-size<.018));
    previous=size;
  }
  // Sample many real-time gusts in constant weather, including the
  // cadence typical of a stationary view, with no time-lapse advance.
  const span=report=>{
    let lo=Infinity,hi=-Infinity;
    for(let i=0;i<1000;i++) {
      windFrame(report,i/20,false,frame);
      const [x,y,z]=at(id);
      assert.ok(Number.isFinite(x+y+z) && y<=0 && Math.hypot(x,y,z)<windMargin(id<8?39:3,id<8?241:31));
      lo=Math.min(lo,x);hi=Math.max(hi,x);
    }
    return hi-lo;
  };
  const quiet=span(calm),wet=span(storm);
  assert.ok(quiet>.025 && wet>quiet*1.5);
  ranges[id]=wet;
}
assert.ok(ranges[6]>ranges[1]*1.6 && ranges[3]>ranges[4]);
assert.ok(ranges[9]>ranges[8] && ranges[8]>ranges[11]);
console.log('Real-time gusts, weather, species, grounded stems, reduced motion and riding falloff passed.');
