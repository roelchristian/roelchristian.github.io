import assert from 'node:assert/strict';
import {createThunder} from '../src/thunder.js';

let now=0,buffers=0;
const sources=[],filters=[],gains=[],pans=[];
const node=()=>({connect(other){return other;},disconnect(){}});
const param=()=>({setTargetAtTime(x){this.value=x;}});
const audio={
  state:'running',destination:node(),
  get currentTime(){return now/1000;},
  createBuffer(_,length,rate) {
    buffers++;
    const data=new Float32Array(length);
    return {getChannelData:()=>data,duration:length/rate};
  },
  createBufferSource() {
    const source={...node(),playbackRate:{},start(t){this.when=t;},stop(){this.stopped=true;}};
    sources.push(source);
    return source;
  },
  createBiquadFilter() {
    const filter={...node(),frequency:param(),Q:{}};
    filters.push(filter);
    return filter;
  },
  createGain(){const gain=param();gains.push(gain);return {...node(),gain};},
  createStereoPanner(){const pan=param();pans.push(pan);return {...node(),pan};}
};
const ear={x:30,y:2,z:750,yaw:0};
const storm=createThunder(128);
const tick=(strength=1,still=false,seek=0)=>storm.update(now,ear,audio,seek,strength,still);
assert.equal(tick(0),null);
assert.equal(tick(),null);
let flash;
while(now<4000 && !flash) {now+=25;flash=tick();}
assert.ok(flash.power>0 && flash.power<=1);
const distance=Math.hypot(ear.x-flash.x,ear.y-flash.y,ear.z-flash.z);
assert.ok(Math.abs(sources[0].when-now/1000-distance/343)<1e-6);
const samples=sources[0].buffer.getChannelData(0);
assert.ok(samples.some(n=>Math.abs(n)>.1) && samples.every(n=>Math.abs(n)<1));
const level=gains[0].value,hz=filters[0].frequency.value,pan=pans[0].value;
ear.yaw=Math.PI;
ear.inPalace=true;
now+=200;
assert.equal(tick(1,true),null);
assert.ok(gains[0].value<level && filters[0].frequency.value<hz);
assert.ok(pans[0].value*pan<0);
now+=800;
assert.equal(tick(),null);
assert.equal(tick(1,false,1),null);
assert.ok(sources[0].stopped);
now+=4000;
assert.equal(tick(1,true,1),null);
assert.equal(sources.length,2);
assert.equal(buffers,1);
storm.resetTimer();
assert.ok(sources[1].stopped);
audio.state='suspended';
tick();
now+=4000;
assert.ok(tick().power>0);
audio.state='running';
now+=100;
tick();
assert.equal(sources.length,2);
tick(0);
now+=5000;
assert.equal(tick(),null);
now+=4000;
assert.ok(tick().power>0);
tick(0);
assert.ok(sources[2].stopped);
