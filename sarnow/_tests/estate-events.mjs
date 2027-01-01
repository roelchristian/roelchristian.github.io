import assert from 'node:assert/strict';
import {estateClock,speeds} from '../src/daylight.js';
import {estateEvents,birthdayWindow} from '../src/estateEvents.js';
import {dateLabel,jozefBirthday} from '../src/seasons.js';
import {resumeClock} from '../src/tourState.js';
import {climateChoices} from '../src/weather.js';
import {showDuration,shortProgramme} from '../src/fireworks.js';

assert.equal(shortProgramme,80);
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
  assert.equal(advance(0),showDuration-shortProgramme);
  now+=1250;
  assert.equal(advance(0),showDuration-shortProgramme+1.25);
  events.resetTimer();
  now+=65000;
  assert.equal(advance(0),showDuration-shortProgramme+1.25);
  now+=(shortProgramme-1.25)*1000;
  assert.equal(advance(0),undefined);
  clock.setMinutes(1275);
  assert.ok(Number.isFinite(advance(0)));
  clock.setMinutes(1305);
  assert.equal(advance(0),showDuration-35);
  clock.setMinutes(1320);
  assert.equal(advance(0),showDuration-20);
  now+=20000;
  assert.equal(advance(0),undefined);
  assert.equal(advance(0),undefined);
  clock.setMinutes(1340);
  assert.equal(advance(0),undefined);
}
console.log('Angelus crossings, birthday, compressed dates, pause, seeks and recovery passed.');

for(const rate of speeds) {
  const clock=make('date=08-28&time=21:00&lapse='+rate);
  const events=estateEvents(clock,bell);
  const duration=Math.max(shortProgramme,showDuration/rate);
  assert.equal(events.update(now),showDuration-duration);
  now+=duration*1000-100;
  clock.tick();
  assert.ok(Math.abs(events.update(now)-(showDuration-.1))<.001);
  now+=101;
  clock.tick();
  assert.equal(events.update(now),undefined);
}

// A direct link and an uninterrupted visit must agree at the same
// clock minute, including the portion sustained by the real-time minimum.
for(const rate of [0,...speeds]) {
  const at=time=>make('date=08-28&time='+time+'&lapse='+rate);
  const clock=at('21:00'), events=estateEvents(clock,bell);
  const span=Math.max(30,shortProgramme*(rate || 60)/60);
  assert.equal(birthdayWindow(at('20:59')),false);
  events.update(now);
  let previous=0;
  for(const offset of [15,29,30,45,59,60,74,75,79,80,90,179]) {
    const direct=at((21+Math.floor(offset/60))+':'+String(offset%60).padStart(2,'0'));
    const expected=offset<span?showDuration-(span-offset)*60/(rate||60):undefined;
    assert.equal(birthdayWindow(direct),offset<span);
    assert.equal(estateEvents(direct,bell).update(now),expected);
    now+=(offset-previous)*60000/(rate||60);
    previous=offset;
    clock.tick();
    const phase=events.update(now);
    if(expected===undefined) assert.equal(phase,undefined);
    else assert.ok(Math.abs(phase-expected)<1e-6);
  }
}
const late=make('date=08-28&time=22:00&lapse=60');
const lateEvents=estateEvents(late,bell);
assert.equal(lateEvents.update(now),showDuration-20);
late.setRunning(false);
now+=1000;
assert.equal(lateEvents.update(now),showDuration-19);
late.setRunning(true);
now+=19000;
late.tick();
assert.equal(lateEvents.update(now),undefined);
late.setSpeed(300);
assert.equal(lateEvents.update(now),undefined);
late.setMinutes(1260);
assert.equal(lateEvents.update(now),showDuration-shortProgramme);
late.setDay(jozefBirthday+1);
assert.equal(lateEvents.update(now),undefined);
const full=make('date=08-28&time=21:10&lapse=1');
const fullEvents=estateEvents(full,bell);
assert.equal(fullEvents.update(now),600);
full.setRunning(false);
now+=2000;
assert.equal(fullEvents.update(now),602);
full.setRunning(true);
now+=3000;
full.tick();
assert.equal(fullEvents.update(now),605);
now+=1000;
full.tick(0);
assert.equal(fullEvents.update(now,undefined,0),606);
console.log('Late entry, paused previews, crossing, replay and speed changes passed.');

for(const date of ['03-19','08-28']) {
  const clock=make('date='+date+'&time=21:00&lapse=60');
  const events=estateEvents(clock,bell);
  assert.equal(events.update(now),showDuration-80);
  now+=79000;
  clock.tick();
  assert.equal(events.update(now),showDuration-1);
  now+=1000;
  clock.tick();
  assert.equal(events.update(now),undefined);
}
