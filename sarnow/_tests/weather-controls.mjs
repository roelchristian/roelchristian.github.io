import assert from 'node:assert/strict';
import {estateClock} from '../src/daylight.js';
import {weatherAt,weatherModes} from '../src/weather.js';
import {sunPath} from '../src/seasons.js';
import {resumeClock} from '../src/tourState.js';

let now=0;
const create=q=>estateClock(new URLSearchParams(q),()=>now);
const c=create('season=summer&time=12:00&lapse=0');
c.configure({variability:'Off'});
const baseline=c.weather;
for(const [mode,label] of Object.entries(weatherModes)) {
  c.setWeather(mode);
  assert.equal(c.day,196);
  assert.equal(c.minutes,720);
  assert.equal(c.running,false);
  if(mode!=='auto') assert.equal(c.weather.condition,label);
  assert.equal(c.weather.ice,baseline.ice);
  assert.equal(c.weather.frozen,baseline.frozen);
  assert.ok([...c.weather.sky,...c.weather.fx].every(x=>x>=0 && x<=1));
}
c.setWeather('auto');
assert.deepEqual(c.weather,baseline);
c.setWeather('light');
const rain=c.weather.sky[1];
c.setWeather('heavy');
assert.ok(c.weather.sky[1]>rain && c.weather.wet>0);
const damp=c.weather.wet;
c.setMinutes(780);
assert.ok(c.weather.wet>damp);
const wet=c.weather.wet;
c.setWeather('clear');
assert.equal(c.weather.wet,wet);
assert.equal(c.weather.sky[1],0);
c.setMinutes(870);
assert.ok(c.weather.wet<wet && c.weather.wet>0);
c.setMinutes(1435);
c.setWeather('snow');
assert.ok(c.weather.temp<0 && c.weather.sky[2]>0);
const dusting=c.weather.roof;
c.setRunning(true);
now+=90_000;
c.tick();
assert.equal(c.minutes,85);
assert.ok(c.weather.roof>dusting);
const saved=JSON.parse(JSON.stringify(c.snapshot()));
const copy=create('');
copy.configure(c.options);
resumeClock(copy,saved);
assert.deepEqual(copy.weather,c.weather);
const roof=c.weather.roof;
c.setWeather('overcast');
assert.equal(c.weather.roof,roof);
c.setMinutes(240);
assert.ok(c.weather.roof<roof);
assert.equal(create('weather=constructor').weatherMode,'auto');
const lake=create('weather=mist&date=09-15&time=06:00&lapse=0');
assert.equal(lake.weather.mist,1);
lake.setMinutes(900);
assert.equal(lake.weather.mist,1);
const direct=create('weather=snow&lapse=60');
const initial=direct.weather.roof;
now+=18000;
direct.tick();
assert.ok(direct.weather.roof>=initial);
let mornings=0,storms=0;
for(let day=1;day<=365;day++) {
  const dawn=sunPath(day).rise;
  if(weatherAt(day,dawn,day,731).mist>.3) mornings++;
  for(const hour of [0,12,15,17,19]) {
    const {storm,mist,temp,sky}=weatherAt(day,hour*60,day,731);
    assert.equal(mist,0);
    if(storm>.16) {
      storms++;
      assert.ok(temp>14 && sky[1]>.42 && sky[2]===0);
    }
  }
}
assert.ok(mornings && storms);
console.log('Weather choices, seasonal independence, runoff, snow, dawn, convection and recovery passed.');
