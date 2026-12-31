import assert from 'node:assert/strict';
import {showDuration,fireworkFlash,fireworkShells,flashStrength} from '../src/fireworks.js';
import {reportPath,createFireworkSound} from '../src/fireworkSound.js';
import {estateEvents} from '../src/estateEvents.js';

const shells=fireworkShells(),first=shells[0],t=first.burst;
const near={x:first.x,y:first.h-100,z:first.z,yaw:0};
const far={...near,z:first.z-450};
const a=reportPath(first,near),b=reportPath(first,far);
assert.equal(a.delay,100/343);
assert.equal(b.delay,Math.hypot(450,100)/343);
assert.ok(a.volume>b.volume && a.cutoff>b.cutoff);
const indoors=reportPath(first,{...far,inPalace:true});
assert.ok(indoors.volume<b.volume && indoors.cutoff<b.cutoff);
assert.equal(indoors.delay,b.delay);
assert.ok(reportPath(first,{...far,yaw:Math.PI/2}).pan>0);
assert.ok(reportPath(first,{...far,yaw:-Math.PI/2}).pan<0);

assert.equal(fireworkFlash(t-.001),null);
assert.equal(fireworkFlash(t,true),null);
const flash=fireworkFlash(t);
assert.deepEqual([flash.x,flash.y,flash.z],[first.x,first.h,first.z]);
assert.ok(flash.r>flash.b && flash.r>fireworkFlash(t+.2).r);
assert.equal(fireworkFlash(t+1.5),null);
const lit=flashStrength(flash,near.x,near.y,near.z,0,1,0);
assert.ok(lit>flashStrength(flash,far.x,far.y,far.z,0,1,0));
assert.ok(lit>flashStrength(flash,near.x,near.y,near.z,0,-1,0));
for(let time=0;time<36;time+=.01) {
  const light=fireworkFlash(time);
  if(light) assert.ok(Math.max(light.r,light.g,light.b)<=1.181);
}

let starts=[],stops=0,buffers=0;
const node=()=>({connect(next){return next;},disconnect(){},frequency:{},gain:{},Q:{},playbackRate:{},
  start(at){starts.push(at);},stop(){stops++;}});
const audio={state:'running',currentTime:100,createGain:node,createBiquadFilter:node,createBufferSource:node,
  createBuffer(channels,size) {
    buffers++;
    assert.equal(channels,1);
    return {getChannelData:()=>new Float32Array(size)};
  }};
const reports=createFireworkSound();
reports.update(t-.01,far,audio);
assert.equal(starts.length,0);
reports.update(t+.05,far,audio);
reports.update(t+.06,far,audio);
assert.equal(starts.length,1);
assert.ok(Math.abs(starts[0]-100-b.delay+.05)<1e-8);
reports.stop();
assert.equal(stops,1);
reports.update(t+2,near,audio);
assert.equal(starts.length,1);
reports.stop(29.6);
reports.update(29.6,far,audio);
assert.equal(starts.length,1);

starts=[];
const clock={minutes:1260,day:240,seeks:0,running:true,speed:60};
const events=estateEvents(clock,{audio,update(){},stop(){},ring(){}});
for(let year=0;year<2;year++) {
  clock.minutes=1260;
  for(let n=0;n<=600;n++) {
    clock.minutes=1260+n/10;
    events.update(70000*year+100*n,far);
  }
  clock.minutes=0;
  clock.day=1;
  events.update(70000*year+68000,far);
  clock.day=240;
  assert.equal(starts.length,(year+1)*shells.filter(s=>s.burst>=showDuration-60).length);
}
assert.ok(buffers<=4);
console.log('Burst synchrony, light falloff, distance delay, occlusion, seeking and annual replay passed.');
