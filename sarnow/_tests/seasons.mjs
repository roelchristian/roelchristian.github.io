import assert from 'node:assert/strict';
import {daylight,estateClock} from '../src/daylight.js';
import {climate,dateLabel,presets,startDay,sunPath,openingDay} from '../src/seasons.js';
import {resumeClock} from '../src/tourState.js';

const from=q=>startDay(new URLSearchParams(q));
for(const [name,day] of Object.entries(presets)) {
  assert.equal(from('season='+name),day);
  assert.equal(climate(day).season,name);
}
assert.equal(from('season=winter&date=05-05'),presets.spring);
assert.equal(from('season=summer&date=02-29'),presets.summer);
for(const date of ['00-01','13-01','04-31','11-00','bad']) assert.equal(from('date='+date),openingDay);
assert.equal(dateLabel(60),'1 March');
assert.equal(dateLabel(365),'31 December');
assert.equal(climate(15).mean,-3.65);
assert.ok(Math.abs(climate(196).mean-18.55)<1e-8);
assert.equal(climate(196).rainfall,119.5);
assert.deepEqual(climate(15).cycle,[0,0,0,1]);
assert.deepEqual(climate(196).cycle,[1,0,0,0]);
assert.ok(climate(125).cycle[1]>.9 && climate(288).cycle[2]>.9);
assert.ok(climate(66).cycle[3]<climate(44).cycle[3]);
assert.ok(climate(310).cycle[0]<climate(298).cycle[0]);
assert.ok(sunPath(172).rise<245 && sunPath(355).rise>475);
assert.equal(sunPath(80).rise,360);
for(let day=1;day<=365;day++) {
  const {rise,set}=sunPath(day);
  assert.equal(rise+set,1440);
  assert.ok(daylight(rise-1,day).solar[1]<0 && daylight(rise+1,day).solar[1]>0);
  assert.ok(daylight(set-1,day).solar[1]>0 && daylight(set+1,day).solar[1]<0);
  assert.ok(climate(day).cycle.every(v=>v>=0 && v<=1));
  assert.ok(Math.abs(climate(day).mean-climate(day%365+1).mean)<.22);
}
let now=0;
const clock=estateClock(new URLSearchParams('date=12-31&time=23:59&lapse=60'),()=>now);
clock.configure({seasonDays:0});
now+=2000;
assert.equal(clock.tick(),1);
assert.equal(clock.day,1);
clock.setHidden(true);
now+=86400000;
clock.setHidden(false);
assert.equal(clock.day,1);
clock.setDay(59);
assert.equal(clock.running,true);
now+=1440000;
clock.tick();
assert.equal(clock.day,60);
clock.setMinutes(0);
clock.setDay(366);
assert.equal(clock.day,60);
resumeClock(clock,{day:288,minutes:750,speed:900,running:false});
assert.equal(clock.day,288);
assert.equal(clock.minutes,750);
console.log('Season shortcuts, climate, daylight, year boundary, hidden tabs and date recovery passed.');
