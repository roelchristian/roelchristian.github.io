import assert from 'node:assert/strict';
import {daylight,estateClock,lunarPosition} from '../src/daylight.js';
import {resumeClock} from '../src/tourState.js';

// Reference instants in UT from Fred Espenak's 1885 phase table.
// https://www.astropixels.com/ephemeris/phasescat/phases1801.html
for(const [d,h,m,phase] of [[1,5,26,1],[8,3,37,.5],[16,8,37,0],[24,1,26,.5],
  [163,22,42,0],[178,11,18,1],[340,13,17,0],[355,20,59,1]]) {
  const {fraction}=lunarPosition(60*h+m+88,d);
  assert.ok(Math.abs(phase-fraction)<.004,'lunar phase on day '+d);
}
const lit=daylight(0,356),dark=daylight(0,16),summer=daylight(0,163);
assert.ok(lit.moon[1]>.85 && dark.moon[1]<0);
assert.ok(lit.beam[2]>.13 && dark.beam.every(v=>v===0));
assert.ok(lit.ambient[1]>summer.ambient[1] && summer.ambient[1]>dark.ambient[1]);
assert.ok(lit.nightSky>summer.nightSky && summer.nightSky>dark.nightSky);
const overcast=daylight(0,356,{sky:[1,0,0,.17]});
assert.ok(overcast.beam.every(v=>v===0) && overcast.ambient[1]<.1);
assert.ok(daylight(0,356,{cycle:[0,0,0,1]}).ambient[1]>lit.ambient[1]);
assert.deepEqual(daylight(720,356).ambient,daylight(720,356,{lunarDay:16}).ambient);
for(let day=1;day<=365;day++) for(let m=0;m<1440;m+=30) {
  const {moon,sun,solar,ambient,beam,nightSky,radius}=daylight(m,day);
  assert.ok(Math.abs(Math.hypot(...moon)-1)<1e-10 && radius>.004 && radius<.0053);
  assert.ok(sun[1]>=0 && [...ambient,...beam,nightSky].every(v=>v>=0 && v<=1.1));
  if(solar[1]<=0 && moon[1]<=0) assert.ok(beam.every(v=>v===0));
}
for(const seasonDays of [0,1,10,20]) {
  let now=0;
  const clock=estateClock(new URLSearchParams('date=12-31&time=23:59&lapse=60'),()=>now);
  clock.configure({seasonDays});
  const sample=()=>daylight(clock.minutes,clock.day,clock.weather);
  const a=sample();
  now=1000;
  clock.tick();
  const b=sample();
  assert.ok(Math.abs(b.fraction-a.fraction)<.001);
  assert.ok(Math.hypot(...a.moon.map((v,i)=>v-b.moon[i]))<.014);
  const copy=estateClock(new URLSearchParams(),()=>now);
  copy.configure({seasonDays});
  resumeClock(copy,JSON.parse(JSON.stringify(clock.snapshot())));
  assert.deepEqual(daylight(copy.minutes,copy.day,copy.weather),b);
  clock.setDay(16);
  assert.equal(sample().fraction,dark.fraction);
}
console.log('1885 lunar phases, altitude, cloud, snow, twilight, time-lapse and reload passed.');
