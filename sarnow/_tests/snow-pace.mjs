import test from 'node:test';
import assert from 'node:assert/strict';
import {snowResistance} from '../src/lakeIce.js';
import {snowPace} from '../src/snowPace.js';
import {roadSpeed} from '../src/carriage.js';

test('settled depth continues to matter after turf turns white',()=>{
  assert.equal(snowResistance({snowDepth:0,sky:[1,0,1],rime:1}),0);
  assert.equal(snowResistance({cover:1}),snowResistance({snowDepth:.06}));
  const load={grade:0,bend:0};
  const camera={x:200,z:250};
  for(const mode of ['foot','horse','coach']) {
    const speeds=[0,.02,.06,.15,.30].map(snowDepth=>{
      const weather={snowDepth};
      camera.travelWeather=()=>weather;
      return mode==='coach'?roadSpeed(load,2,weather):snowPace(camera,mode==='horse',2);
    });
    assert.ok(speeds.every((v,i)=>v>0 && (!i || v<speeds[i-1])),mode);
  }
  assert.ok(snowPace(camera,false,4)<snowPace(camera,false,0));
  assert.ok(snowPace(camera,true,2)<snowPace(camera,true,3));
  assert.equal(snowPace({...camera,inPalace:true},false,4),1);
  const w=camera.travelWeather();
  assert.ok(roadSpeed({...load,woodland:true},0,w)<roadSpeed(load,0,w));
});
