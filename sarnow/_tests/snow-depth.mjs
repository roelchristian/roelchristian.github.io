import assert from 'node:assert/strict';
import {advanceSurface,settledDepth,fullCover,maxSnow} from '../src/lakeIce.js';
import {bankHeight} from '../src/software.js';
import {estateClock} from '../src/daylight.js';
import {resumeClock} from '../src/tourState.js';

const storm={temp:-8,sky:[1,0,1]}, thaw={temp:6,sky:[1,1,0]};
const bare={at:0,cover:0,cold:0,roof:0,wet:0,groundTemp:-8};
const morning=advanceSurface(bare,storm,240);
const evening=advanceSurface(morning,storm,600);
assert.equal(morning.cover,1);
assert.equal(evening.cover,1);
assert.ok(evening.snowDepth>.2 && evening.snowDepth>morning.snowDepth);
assert.equal(advanceSurface(evening,storm,1440).snowDepth,maxSnow);
const softened=advanceSurface(evening,thaw,120);
assert.ok(softened.snowDepth<evening.snowDepth && softened.cover===1);
assert.equal(advanceSurface(softened,thaw,1440).snowDepth,0);
assert.equal(settledDepth({cover:.5}),fullCover/2);
assert.equal(settledDepth({cover:.5,snowDepth:99}),fullCover/2);
for(let x=-50;x<=50;x++) {
  const height=path=>bankHeight(x,13,path,.18);
  assert.ok(height(.5)>height(0) && height(0)>height(1));
  assert.ok(bankHeight(x,13,.5,maxSnow)<=.52);
  assert.equal(bankHeight(x,13,.5,0),0);
}
assert.notEqual(bankHeight(0,0,0,.15),bankHeight(4,0,0,.15));
let now=0;
const clock=()=>estateClock(new URLSearchParams('date=01-11&time=18:00&temp=-8&weather=blizzard&lapse=3600'),()=>now);
const c=clock();
now+=14000;
c.tick();
assert.ok(c.weather.snowDepth>.12);
const depth=c.weather.snowDepth;
c.setWeather('clear');
assert.equal(c.weather.snowDepth,depth);
const copy=clock();
resumeClock(copy,JSON.parse(JSON.stringify(c.snapshot())));
assert.equal(copy.weather.snowDepth,depth);
