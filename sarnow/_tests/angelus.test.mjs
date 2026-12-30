import assert from 'node:assert/strict';
import {createAngelus} from '../src/angelus.js';
import {bellU,bellV,clapperPose,toll} from '../src/belfry.js';
import {latin} from '../src/churchPlan.js';

let now=0,contexts=0,filter,pan,volume;
const strokes=[];
const parameter=()=>({
  setTargetAtTime(v){this.value=v;},
  setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}
});
class Audio {
  state='suspended';
  constructor(){contexts++;this.destination=this.node();}
  get currentTime(){return now/1000;}
  async resume(){this.state='running';}
  node(){return {context:this,connect(next){return next;},disconnect(){this.disconnected=true;}};}
  createGain(){return {...this.node(),gain:parameter()};}
  createBiquadFilter(){
    filter={...this.node(),frequency:parameter(),Q:parameter(),connect(next){volume=next.gain;return next;}};
    return filter;
  }
  createStereoPanner(){pan=parameter();return {...this.node(),pan};}
  createOscillator(){return {...this.node(),frequency:parameter(),start(t){if(this.frequency.value===103) strokes.push(t);},stop(){}};}
}
globalThis.window=new EventTarget();
globalThis.document=new EventTarget();
globalThis.performance={now:()=>now};
window.webkitAudioContext=Audio;
const camera={x:latin.x+bellV-5,z:latin.z-bellU,yaw:0};
const angelus=createAngelus(camera);
angelus.ring(60);
assert.equal(contexts,0);
assert.notEqual(clapperPose(0,.29,false)[1],0);
assert.equal(clapperPose(0,.29,true)[1],0);
window.dispatchEvent(new Event('touchend'));
assert.equal(contexts,1);
assert.equal(strokes.length,0);
now=10000;
angelus.ring(60);
assert.equal(strokes.length,1);
assert.ok(pan.value>0 && volume.value>.95);
toll();
assert.equal(strokes.length,1); // the rope cannot duplicate a scheduled stroke
Object.assign(camera,{x:0,z:0});
now+=200;
angelus.update();
assert.ok(pan.value<0 && volume.value<.4);
const outside=volume.value,cutoff=filter.frequency.value;
camera.inPalace=true;
now+=200;
angelus.update();
assert.ok(volume.value<outside && filter.frequency.value<cutoff);
for(;now<70000;now+=50) angelus.update();
assert.deepEqual(strokes.slice(0,9).map(t=>Math.round((t-10.29)*10)),[0,26,52,120,146,172,240,266,292]);
assert.equal(strokes.length,18);
assert.ok(filter.disconnected);
for(const [speed,count] of [[900,12],[3600,3]]) {
  strokes.length=0;
  angelus.ring(speed);
  const until=now+21600000/speed;
  for(;now<until;now+=50) angelus.update();
  assert.equal(strokes.length,count);
}
angelus.ring(60);
document.hidden=true;
document.dispatchEvent(new Event('visibilitychange'));
assert.ok(filter.disconnected);
const before=strokes.length;
now+=5000;
angelus.update();
angelus.ring(60);
assert.equal(strokes.length,before);
document.hidden=false;
toll();
assert.equal(strokes.length,before+1);
assert.equal(contexts,1);
