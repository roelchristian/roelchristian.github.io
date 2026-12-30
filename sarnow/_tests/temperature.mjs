import assert from 'node:assert/strict';
import {estateClock} from '../src/daylight.js';
import {fixedTemperature,temperatureLimits,forecast} from '../src/weather.js';
import {resumeClock} from '../src/tourState.js';

assert.deepEqual(temperatureLimits,{min:-31.4,max:35.5});
for(const [input,expected] of [[-45,-31.4],['+43.8',35.5],['-5,7',-5.7],
  ['0',0],[12.34,12.3],['',null],[null,null],[Infinity,null],['12x',null]])
  assert.equal(fixedTemperature(input),expected);

let now=0;
function clock(query='date=07-06&time=12:00&weather=heavy&lapse=3600') {
  const c=estateClock(new URLSearchParams(query),()=>now);
  c.configure({variability:'Off'});
  return c;
}
const c=clock();
const summer=c.weather;
c.setTemperature(-18);
assert.equal(c.weather.temp,-18);
assert.equal(c.weatherMode,'heavy');
assert.equal(c.weather.condition,'Snowfall');
assert.equal(c.weather.sky[1],0);
assert.ok(c.weather.sky[2]>0);
for(const k of ['ice','frozen','groundTemp','roof','wet']) assert.equal(c.weather[k],summer[k]);
c.setHidden(true);
now+=120000;
c.setHidden(false);
assert.equal(c.minutes,720);
assert.equal(c.weather.ice,0);
now+=48000;
c.tick();
assert.ok(c.weather.groundTemp<0 && c.weather.cycle[3]>.9 && c.weather.roof>.9);
assert.ok(c.weather.ice>0 && c.weather.ice<1 && c.weather.frozen);
now+=1250;
c.tick();
const copy=clock();
resumeClock(copy,JSON.parse(JSON.stringify(c.snapshot())));
assert.deepEqual(copy.weather,c.weather);
assert.equal(copy.temperature,-18);
const ice=c.weather.ice;
c.setTemperature(80);
assert.equal(c.temperature,35.5);
assert.equal(c.weather.ice,ice);
assert.equal(c.weather.condition,'Heavy rain');
assert.equal(c.weather.heat,1);
assert.ok(c.weather.frozen);
now+=10000;
c.tick();
assert.equal(c.weather.frozen,false);
assert.equal(c.weather.ice,0);
assert.ok(c.weather.wet>0 && c.weather.roof===0 && c.weather.cycle[3]===0);

const zero=clock('weather=storm&temp=0&lapse=0');
assert.equal(zero.temperature,0);
assert.equal(zero.weather.condition,'Sleet');
assert.ok(zero.weather.sky[1]>0 && zero.weather.sky[2]>0);
assert.equal(zero.weather.storm,0);
zero.setTemperature(21);
assert.equal(zero.weather.condition,'Thunderstorm');
assert.equal(zero.weather.storm,1);
for(const mode of ['clear','mist','overcast'])
  assert.equal(forecast(zero.weather,{},mode,null,0,21).storm,0);
zero.setWeather('snow');
assert.equal(zero.weather.condition,'Heavy rain');
zero.setTemperature(null);
assert.equal(zero.weather.condition,'Snowfall');
zero.setWeather('auto');
assert.equal(zero.temperature,null);
const original=zero.weather.temp;
zero.setMinutes(180);
assert.notEqual(zero.weather.temp,original);

const dry=clock('date=07-06&weather=clear&temp=-32&lapse=3600');
assert.equal(dry.temperature,-31.4);
now+=96000;
dry.tick();
assert.equal(dry.weather.ice,1);
assert.equal(dry.weather.cycle[3],0);
assert.equal(dry.weather.roof,0);
dry.setTemperature(null);
assert.equal(dry.weather.ice,1);
assert.ok(dry.weather.temp>0);
