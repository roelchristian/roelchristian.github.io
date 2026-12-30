import assert from 'node:assert/strict';
import {estateClock} from '../src/daylight.js';
import {resumeClock} from '../src/tourState.js';
import {windFrame,windOffset} from '../src/wind.js';
import {mountainDrift} from '../src/carpathians.js';
import {pondLight} from '../src/current.js';
import {softwareSmoke} from '../src/hearths.js';
import {windValue} from '../src/weather.js';

let now=0;
const clock=query=>estateClock(new URLSearchParams(query),()=>now);
const c=clock('wind=0&from=270&weather=mist&time=23:59&lapse=60');
assert.equal(c.weather.windSpeed,0);
assert.equal(c.weather.mist,1);
const still=windFrame(c.weather,5);
assert.deepEqual(windOffset([],1,1,2,0,0,6,1,still),[0,0,0]);
const drift=mountainDrift();
drift(0,still);
assert.deepEqual([...drift(.25,still)],[0,0]);
assert.equal(pondLight(-55,380,5,still,[0,0]),0);
c.setWind('speed',60);
assert.ok(c.weather.mist<.1);
assert.equal(c.weather.fx[0],c.weather.mist);
assert.equal(c.weather.windFrom,270);
for(const [angle,dx,dz] of [[0,1,0],[90,0,1],[180,-1,0],[270,0,-1],[360,1,0]]) {
  c.setWind('from',angle);
  const frame=windFrame(c.weather,2);
  assert.ok(Math.abs(frame[0]-dx)<1e-6 && Math.abs(frame[1]-dz)<1e-6);
  const move=mountainDrift();
  move(0,frame);
  const shift=move(.5,frame);
  assert.ok(shift[0]*dx+shift[1]*dz>3);
  assert.notEqual(pondLight(-55,380,0,frame,shift),pondLight(-55,380,0,frame,[0,0]));
  let projection=0;
  const project=(_,x,y,z)=>{projection+=dx*x+dz*z;};
  softwareSmoke({data:[0,0,0,1]},1,0,project,[0,0,0],[],[],1,1,1,1,frame);
  assert.ok(projection>15);
  for(const id of [1,6,8,9]) {
    let lean=0;
    for(let i=0;i<200;i++) {
      const [x,,z]=windOffset([],2,1,2,0,0,id,1,windFrame(c.weather,i*.1));
      lean+=dx*x+dz*z;
    }
    assert.ok(lean>2);
  }
}
for(const [arg,v] of [[-1,0],['',null],[Infinity,null],['120',108],['12.7',13]])
  assert.equal(windValue('speed',arg),v);
assert.equal(windValue('from',999),360);
c.setWind('speed',25);
c.setWind('from',225);
now+=5000;
c.tick();
c.setWeather('fog');
c.setTemperature(-4);
const copy=clock('');
resumeClock(copy,JSON.parse(JSON.stringify(c.snapshot())));
assert.deepEqual(copy.wind,{speed:25,from:225});
assert.deepEqual(copy.weather,c.weather);
copy.setWind('speed',null);
assert.equal(copy.weather.windFrom,225);
assert.ok(copy.weather.windSpeed<10 && copy.weather.fog>.9);
copy.setWind('from',null);
assert.deepEqual(copy.wind,{speed:null,from:null});
copy.setWeather('storm');
assert.equal(copy.weather.temp,-4);
assert.equal(copy.weather.storm,0);
copy.setTemperature(19);
assert.ok(copy.weather.windSpeed>35 && copy.weather.storm>0);
for(const mode of ['flurries','showers']) {
  const q=clock('weather='+mode+'&time=12:00&lapse=0');
  const amounts=[];
  for(let m=720;m<840;m++) {
    q.setMinutes(m);
    amounts.push(q.weather.sky[1]+q.weather.sky[2]);
  }
  assert.ok(Math.max(...amounts)>.1 && Math.min(...amounts)===0);
}
const sleet=clock('weather=sleet&temp=0');
assert.equal(sleet.weather.condition,'Sleet');
sleet.setTemperature(12);
assert.equal(sleet.weather.sky[2],0);
sleet.setTemperature(-5);
assert.equal(sleet.weather.sky[1],0);
console.log('Wind direction, calm, vegetation, drift, smoke, ripples, saved overrides and passing weather passed.');
