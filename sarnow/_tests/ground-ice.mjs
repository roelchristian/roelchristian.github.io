import assert from 'node:assert/strict';
import {estateClock,speeds} from '../src/daylight.js';
import {resumeClock} from '../src/tourState.js';
import {snowPace} from '../src/snowPace.js';
import {roadSpeed} from '../src/carriage.js';
import {advanceSurface} from '../src/lakeIce.js';

const dry={at:0,cold:0,groundTemp:-4,wet:0,roof:0,cover:0};
const frost={sky:[0,0,0],temp:-4};
assert.equal(advanceSurface(dry,frost,60,10).glaze,0);
assert.ok(advanceSurface({...dry,wet:1},frost,60,10).glaze>.4);
let reference;
for(const speed of speeds) {
  let now=0;
  const make=()=>estateClock(new URLSearchParams('date=07-06&time=22:30&weather=heavy&temp=10&lapse='+speed),()=>now);
  const c=make();
  c.configure({variability:'Off'});
  function hours(n) {now+=n*3600000/speed;c.tick();return c.weather;}
  assert.equal(hours(1).wet,1);
  c.setRunning(false);
  c.setWeather('clear');
  c.setTemperature(-6);
  const icy=c.weather;
  assert.equal(icy.glaze,1);
  assert.equal(icy.snowDepth,0);
  assert.deepEqual(hours(2),icy);
  const camera={x:200,z:250,travelWeather:()=>icy};
  assert.ok(snowPace(camera,false,4)<snowPace(camera,false,0));
  assert.ok(snowPace(camera,true,2)<snowPace(camera,true,3));
  assert.equal(snowPace({...camera,inPalace:true},false,4),1);
  const ratio=p=>roadSpeed({grade:0,bend:0},p,icy)/roadSpeed({grade:0,bend:0},p,{});
  assert.ok(ratio(2)<ratio(0) && ratio(0)<1);
  c.setRunning(true);
  c.setTemperature(4);
  const thaw=hours(1);
  assert.ok(thaw.glaze>0 && thaw.glaze<1 && thaw.wet>0);
  reference??=thaw.glaze;
  assert.equal(thaw.glaze,reference);
  const copy=make();
  resumeClock(copy,JSON.parse(JSON.stringify(c.snapshot())));
  assert.equal(copy.weather.glaze,reference);
  assert.ok(hours(3).glaze<.01);
}
