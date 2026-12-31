import assert from 'node:assert/strict';
import {estateClock} from '../src/daylight.js';
import {resumeClock} from '../src/tourState.js';

let now=0;
const clock=q=>estateClock(new URLSearchParams(q),()=>now);
const totals=c=>[c.weather.snowFall,c.weather.snowLoss];
function resume(c) {
  const copy=clock('');
  copy.configure(c.options);
  resumeClock(copy,JSON.parse(JSON.stringify(c.snapshot())));
  assert.deepEqual(copy.weather,c.weather);
  return copy;
}

// The amount of new snow matters even with no more bare ground to cover.
const c=clock('date=01-11&time=12:00&temp=-8&weather=blizzard&lapse=3600');
now+=11_000;
c.tick();
assert.equal(c.weather.cover,1);
const packed=totals(c);
now+=2_000;
c.tick();
assert.equal(c.weather.cover,1);
assert.ok(c.weather.snowFall>packed[0]+.3);
const midnight=totals(c);
c.setWeather('clear');
assert.deepEqual(totals(c),midnight);
now+=500;
c.tick();
assert.equal(c.weather.snowFall,midnight[0]);
assert.ok(c.weather.snowLoss>=midnight[1]);
const beforeThaw=totals(c);
c.setTemperature(6);
c.setWeather('heavy');
assert.deepEqual(totals(c),beforeThaw);
now+=1_000;
c.tick();
assert.ok(c.weather.snowLoss>beforeThaw[1]+.1);
const washed=totals(c);
c.setWeather('auto');
assert.deepEqual(totals(c),washed);
resume(c);

// Replaying a rolling climate history cannot reverse the cumulative
// counters when a storm leaves the far end of the reconstruction.
const natural=clock('date=12-27&time=23:45&lapse=3600');
natural.configure({seasonDays:3,variability:'High',severity:'Extreme'});
natural.restoreCycle({...natural.snapshot(),seed:233});
let last=totals(natural);
const initial=last;
for(let h=0;h<24*16;h++) {
  now+=1_000;
  natural.tick();
  const pair=totals(natural);
  assert.ok(pair[0]>=last[0] && pair[1]>=last[1]);
  last=pair;
}
assert.ok(last[0]>initial[0] && last[1]>initial[1]);
resume(natural);
