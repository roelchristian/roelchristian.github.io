import assert from 'node:assert/strict';
import {estateClock} from '../src/daylight.js';
import {resumeClock} from '../src/tourState.js';
function visit(mode) {
  const c=estateClock(new URLSearchParams('date=01-15&time=06:00&lapse=0'));
  c.configure({variability:'Off'});
  assert.equal(c.weather.cycle[3],0);
  c.setWeather(mode);
  return c;
}
const c=visit('snow');
assert.equal(c.weather.roof,0);
const first=c.weather.sky[2];
c.setMinutes(390);
assert.notEqual(c.weather.sky[2],first);
const dust=c.weather.cycle[3];
assert.ok(dust>0 && dust<c.weather.roof);
c.setMinutes(600);
const cover=c.weather.cycle[3];
assert.ok(cover>dust);
for(const mode of ['flurries','snow','blizzard']){
  const test=visit(mode);
  for(let i=361;i<=600;i++) test.setMinutes(i),void test.weather;
  const load=test.weather.cycle[3];
  if(mode==='snow') assert.equal(load,cover);
  else assert.ok(mode==='flurries'?load<cover:load>cover);
}
c.setWeather('clear');
assert.equal(c.weather.cycle[3],cover);
c.setMinutes(645);
assert.ok(c.weather.cycle[3]>.9*cover);
c.setWeather('auto');
const copy=visit('clear');
resumeClock(copy,JSON.parse(JSON.stringify(c.snapshot())));
assert.deepEqual(copy.weather,c.weather);
const before=c.weather.cycle[3];
c.setTemperature(7);
assert.equal(c.weather.cycle[3],before);
c.setWeather('heavy');
c.setMinutes(720);
assert.ok(c.weather.cycle[3]<before && c.weather.wet>0);
c.setMinutes(1200);
assert.equal(c.weather.cycle[3],0);
assert.equal(c.weather.roof,0);
