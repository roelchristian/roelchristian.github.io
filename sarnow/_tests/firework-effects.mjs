import assert from 'node:assert/strict';
import {lakeRibbons,showDuration,shortProgramme,fireworkFlash,fireworkShells,flashStrength} from '../src/fireworks.js';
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

// The final crown lights both ends of the 224 m front in a single flash.
const crowns=shells.filter(s=>s.shape==='crown');
assert.equal(crowns.length,1);
const crown=crowns[0],peak=fireworkFlash(crown.burst);
assert.ok(crown.burst>showDuration-9 && crown.burst<showDuration-8);
assert.equal(fireworkFlash(crown.burst,true),null);
assert.ok(peak.b>4 && peak.r>fireworkFlash(crown.burst+.25).r*2);
for(const x of [-112,0,112]) assert.ok(peak.r*flashStrength(peak,x,33,6,0,0,1)>1);
const echoes=shells.filter(s=>s.parent===crown);
assert.equal(echoes.length,32);
assert.ok(echoes.at(-1).burst-echoes[0].burst>1.4);
for(const s of echoes) {
  assert.ok(s.burst>crown.burst);
  assert.ok(s.burst+reportPath(s,{x:0,y:24.6,z:7.2,yaw:Math.PI}).delay<showDuration);
}
assert.equal(fireworkFlash(showDuration),null);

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
const cycle=(shortProgramme+10)*1000;
for(let year=0;year<2;year++) {
  clock.minutes=1260;
  for(let n=0;n<=shortProgramme*10;n++) {
    clock.minutes=1260+n/10;
    events.update(cycle*year+100*n,far);
  }
  clock.minutes=0;
  clock.day=1;
  events.update(cycle*year+cycle-2000,far);
  clock.day=240;
  assert.equal(starts.length,(year+1)*shells.filter(s=>s.burst>=showDuration-shortProgramme).length);
}
assert.ok(buffers<=4);
console.log('Burst synchrony, light falloff, distance delay, occlusion, seeking and annual replay passed.');

// The pause separates the last chrysanthemums from the nine willows.
const at=showDuration-shortProgramme;
assert.equal(shells.filter(s=>s.burst>=at+66 && s.burst<at+68).length,0);
assert.equal(shells.filter(s=>s.rain && s.shape==='willow').length,9);
const lanes=new Float32Array(72);
const trace=(seconds,still=false)=>lakeRibbons(at+seconds,still,0,339.88,lanes);
assert.equal(trace(68.8),9);
assert.equal(trace(71.7),9);
for(let i=0;i<72;i+=8) {
  assert.ok(Math.abs(Math.hypot(lanes[i],lanes[i+1])-1)<1e-6);
  assert.ok(lanes[i+2]>0 && lanes[i+3]>0);
}
assert.ok(lanes[0]<0 && lanes[64]>0);
assert.ok(lanes[36]>1);
assert.equal(trace(71.7,true),0);
assert.equal(trace(78),1);
const afterglow=lanes[4];
assert.equal(trace(79.9),1);
assert.ok(lanes[4]<afterglow);
assert.equal(trace(80),0);
for(const s of shells.filter(s=>s.burst>=at+68)) {
  const delay=reportPath(s,{x:0,y:24.6,z:7.2,yaw:Math.PI}).delay;
  assert.ok(s.burst+delay+2/.75<showDuration);
}
