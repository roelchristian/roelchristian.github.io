import assert from 'node:assert/strict';
import {daylight,estateClock,speeds} from '../src/daylight.js';

let now=0;
const clockFor=q=>estateClock(new URLSearchParams(q),()=>now);
const clock=clockFor('');
assert.equal(clock.minutes,900);
assert.equal(clock.speed,60);
assert.equal(clock.running,true);
const midnight=clockFor('time=00:00'),paused=clockFor('lapse=0');
assert.equal(midnight.minutes,0);
assert.equal(paused.speed,60);
now+=1000;
assert.equal(clock.tick(),901);
assert.equal(midnight.tick(),1);
assert.equal(paused.tick(),900);
assert.equal(clockFor('time=24:00&lapse=-3').minutes,900);
assert.equal(clockFor('time=15:60&lapse=0').running,false);
for(const speed of speeds) {
  const loop=clockFor('time=23:59&lapse='+speed);
  assert.equal(loop.running,true);
  assert.equal(loop.speed,speed);
  now+=86400000/speed;
  assert.equal(loop.tick(),1439);
}
clock.setMinutes(1438);
clock.setSpeed(300);
clock.setRunning(true);
now+=1000;
clock.setSpeed(60);
assert.equal(clock.minutes,3);
now+=500;
clock.setRunning(false);
now+=10000;
assert.equal(clock.tick(),3.5);
clock.setRunning(true);
now+=1000;
clock.setHidden(true);
now+=300000;
clock.setHidden(false);
assert.equal(clock.tick(),4.5);
clock.setMinutes(580);
now+=500;
assert.equal(clock.tick(),580);
assert.equal(clock.running,false);

assert.ok(daylight(360).solar[2]<0,'morning in the east');
assert.ok(daylight(720).solar[0]>0,'noon in the south');
assert.ok(daylight(1080).solar[2]>0,'evening in the west');
assert.equal(daylight(720).dusk,0);
assert.equal(daylight(0).dusk,1);
for(let i=0;i<=1440;i++) {
  const {sun,solar,ambient,beam,dusk}=daylight(i);
  assert.ok(Math.abs(Math.hypot(...solar)-1)<1e-12);
  assert.ok(sun[1]>=0);
  assert.ok(ambient.every(v=>v>=0 && v<=1.1)); // warm tint at low sun
  assert.ok([...beam,dusk].every(v=>v>=0 && v<=1));
  const prev=daylight(i?i-1:1439);
  assert.ok(Math.hypot(...solar.map((v,j)=>v-prev.solar[j]))<.005);
  if(Math.sign(prev.solar[1])!==Math.sign(solar[1])) {
    assert.ok([...beam,...prev.beam].every(v=>v===0));
  }
}
console.log('Time controls, pause, tab visibility, midnight, solar bearings and light levels passed.');
