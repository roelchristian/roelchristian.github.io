import assert from 'node:assert/strict';
import {estateClock,speeds} from '../src/daylight.js';
import {estateEvents} from '../src/estateEvents.js';
import {dateLabel,jozefBirthday} from '../src/seasons.js';
import {resumeClock} from '../src/tourState.js';
import {climateChoices} from '../src/weather.js';
import {showDuration} from '../src/fireworks.js';

let now=0;
const make=q=>estateClock(new URLSearchParams(q),()=>now);
const calls=[];
const bell={stop(){},update(){},ring(speed){calls.push(speed);}};
assert.equal(dateLabel(jozefBirthday),'28 August');
for(const seasonDays of climateChoices.seasonDays) {
  const clock=make('lapse=3600');
  clock.configure({seasonDays});
  let count=0;
  for(let i=0;i<(seasonDays*4||365);i++) {
    now+=24000;
    clock.tick();
    if(clock.day!==jozefBirthday) continue;
    count++;
    const copy=make('');
    copy.configure({seasonDays});
    resumeClock(copy,clock.snapshot());
    assert.deepEqual(copy.snapshot(),clock.snapshot());
  }
  assert.equal(count,1);
}

for(const rate of speeds) {
  calls.length=0;
  const clock=make('date=08-28&time=05:59&lapse='+rate);
  const events=estateEvents(clock,bell);
  function advance(minutes) {
    now+=minutes*60000/rate;
    clock.tick();
    return events.update(now);
  }
  advance(0);
  advance(2);
  advance(0);
  advance(360);
  advance(360);
  assert.deepEqual(calls,[rate,rate,rate]);
  assert.equal(advance(178),undefined);
  const launch=advance(1.25);
  assert.ok(launch>=0 && launch<showDuration);
  assert.ok(Number.isFinite(advance(29.5)));
  assert.equal(Number.isFinite(advance(.25)),rate>1);
  advance(150);
  assert.deepEqual(calls,[rate,rate,rate]);
  assert.equal(Number.isFinite(advance(0)),rate>60);
  clock.setMinutes(1260);
  assert.equal(advance(0),undefined);
  assert.deepEqual(calls,[rate,rate,rate]);
  clock.setMinutes(720);
  advance(0);
  advance(1);
  assert.equal(calls.length,4);
  clock.setDay(jozefBirthday);
  clock.setMinutes(1260);
  assert.equal(advance(0),showDuration-60);
  now+=1250;
  assert.equal(advance(0),showDuration-58.75);
  events.resetTimer();
  now+=65000;
  assert.equal(advance(0),showDuration-58.75);
  now+=58750;
  assert.equal(advance(0),undefined);
  clock.setMinutes(1275);
  assert.ok(Number.isFinite(advance(0)));
  clock.setMinutes(1290);
  assert.equal(advance(0),undefined);
}
console.log('Angelus crossings, birthday, compressed dates, pause, seeks and recovery passed.');

for(const rate of speeds) {
  const clock=make('date=08-28&time=21:00&lapse='+rate);
  const events=estateEvents(clock,bell);
  const duration=Math.max(60,1800/rate);
  assert.equal(events.update(now),showDuration-duration);
  now+=duration*1000-100;
  clock.tick();
  assert.ok(Math.abs(events.update(now)-(showDuration-.1))<.001);
  now+=101;
  clock.tick();
  assert.equal(events.update(now),undefined);
}
