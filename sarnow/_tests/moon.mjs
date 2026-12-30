import assert from 'node:assert/strict';
import {daylight,estateClock,lunarPosition} from '../src/daylight.js';
import {resumeClock} from '../src/tourState.js';

// Reference instants in UT from Fred Espenak's 1895 phase table.
// https://www.astropixels.com/ephemeris/phasescat/phases1801.html
for(const [d,h,m,phase] of [[4,7,52,.5],[11,6,50,1],[17,22,55,.5],[25,21,26,0],
  [173,21,51,0],[187,23,29,1],[350,6,30,0],[365,20,31,1]]) {
  const {fraction}=lunarPosition(60*h+m+88,d);
  assert.ok(Math.abs(phase-fraction)<.004,'lunar phase on day '+d);
}
const lit=daylight(0,11),dark=daylight(0,26),summer=daylight(0,174);
assert.ok(lit.moon[1]>.85 && dark.moon[1]<0);
assert.ok(lit.beam[2]>.13 && dark.beam.every(v=>v===0));
assert.ok(lit.ambient[1]>summer.ambient[1] && summer.ambient[1]>dark.ambient[1]);
assert.ok(lit.nightSky>summer.nightSky && summer.nightSky>dark.nightSky);
const overcast=daylight(0,11,{sky:[1,0,0,.17]});
assert.ok(overcast.beam.every(v=>v===0) && overcast.ambient[1]<.1);
assert.ok(daylight(0,11,{cycle:[0,0,0,1]}).ambient[1]>lit.ambient[1]);
assert.deepEqual(daylight(720,11).ambient,daylight(720,11,{lunarDay:26}).ambient);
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
  clock.setDay(26);
  assert.equal(sample().fraction,dark.fraction);
}
console.log('1895 lunar phases, altitude, cloud, snow, twilight, time-lapse and reload passed.');
