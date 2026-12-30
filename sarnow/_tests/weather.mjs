import assert from 'node:assert/strict';
import {weatherAt,climateChoices,defaults} from '../src/weather.js';
import {estateClock} from '../src/daylight.js';
import {phaseOf,dayAt,climate,jozefBirthday} from '../src/seasons.js';
import {resumeClock} from '../src/tourState.js';
import {parsePreferences} from '../src/preferences.js';

let now=0;
const clock=()=>estateClock(new URLSearchParams('lapse=3600&time=12:00'),()=>now);
const advance=(c,n)=>{now+=24000*n;c.tick();};
const seasons=['spring','summer','autumn','winter'];
assert.equal(clock().options.seasonDays,10);
for(const seasonDays of climateChoices.seasonDays) {
  if(!seasonDays) continue;
  const c=clock();
  c.configure({seasonDays});
  c.setDay(64);
  for(let i=0;i<seasonDays*4;i++){
    assert.equal(c.weather.season,seasons[Math.floor(i/seasonDays)]);
    advance(c,1);
  }
  assert.equal(c.day,64);
  for(let d=1;d<=365;d++) {
    assert.equal(dayAt(phaseOf(d)),d);
    c.setDay(d);
    advance(c,seasonDays);
    assert.equal(c.weather.season,seasons[(seasons.indexOf(climate(d).season)+1)%4]);
    advance(c,3*seasonDays);
    // The birthday may stand for a whole summer interval, but the
    // fractional cycle must still come back to the chosen date.
    assert.equal(dayAt(c.snapshot().phase),d);
    const sameInterval=Math.floor(phaseOf(d)*seasonDays+1e-8)===
      Math.floor(phaseOf(jozefBirthday)*seasonDays);
    assert.equal(c.day,sameInterval?jozefBirthday:d);
  }
}
const a=clock();
advance(a,3.25);
const b=clock();
resumeClock(b,JSON.parse(JSON.stringify(a.snapshot())));
assert.deepEqual(a.weather,b.weather);
for(let i=0;i<44;i++) {
  now+=24000;
  a.tick(); b.tick();
  assert.deepEqual(a.weather,b.weather);
}
const held=a.weather;
a.setHidden(true);
advance(a,17);
assert.deepEqual(a.weather,held);
a.setHidden(false);
a.setRunning(false);
advance(a,1);
assert.deepEqual(a.weather,held);
a.configure({severity:'Harsh',variability:'Off',seasonDays:5});
const constant=a.weather;
a.shuffle();
assert.deepEqual(a.weather,constant);
assert.equal(a.day,held.day);
assert.equal(a.minutes,1080);
assert.deepEqual(parsePreferences(JSON.stringify(a.options)),a.options);
assert.deepEqual(parsePreferences('{"severity":0,"variability":"None","seasonDays":-1}'),{});
assert.equal(parsePreferences('{"seasonDays":0}').seasonDays,0);
assert.equal(weatherAt(196,720,196,8).condition,'Downpour');
const events=new Set();
const ranges=[];
for(const severity of climateChoices.severity) {
  let min=100,max=-100;
  for(let seed=1;seed<=12;seed++) for(let d=1;d<=365;d++) for(const minute of [180,900]) {
    const w=weatherAt(d,minute,d,seed,{...defaults,severity,variability:'High'});
    assert.ok([...w.sky,...w.cycle,w.heat].every(v=>v>=0 && v<=1));
    assert.ok(w.temp>=-31.4 && w.temp<=35.5);
    if(w.temp>=2) assert.equal(w.sky[2],0);
    if(w.temp<=-1) assert.equal(w.sky[1],0);
    events.add(w.condition);
    min=Math.min(min,w.temp);max=Math.max(max,w.temp);
  }
  ranges.push([min,max]);
}
for(const condition of ['Heavy snow','Downpour','Mist','Fair','Extreme heat','Severe frost'])
  assert.ok(events.has(condition),condition);
assert.ok(ranges.at(-1)[0]<ranges[0][0] && ranges.at(-1)[1]>ranges[0][1]);
console.log('Season lengths, midnight, seeded weather, preference validation, extremes and recovery passed.');
