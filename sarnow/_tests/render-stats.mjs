import assert from 'node:assert/strict';
import {drawCommands,renderStats} from '../src/renderStats.js';

const panel={hidden:true,children:[{},{},{},{}]};
const meter=renderStats(panel),values=()=>panel.children.map(el=>el.textContent);
let draws=0;
const draw=()=>draws++;
const commands=drawCommands({drawArrays:draw,drawArraysInstanced:draw,drawElements:draw},
  {multiDrawElementsWEBGL:draw},meter);
assert(!meter.enabled && !meter.needsFrame && panel.hidden);
commands.drawArrays(4,0,15000);
meter.toggle(true);
assert(meter.enabled && meter.needsFrame && !panel.hidden);
function submit(now) {
  commands.drawArrays(4,0,6);
  commands.drawArraysInstanced(4,0,9,5);
  commands.drawElements(4,12,0,0);
  commands.indexed(4,[9,12,200],0,[0,36,84],2);
  meter.submitted(now,1600,900,.84);
}
for(let t=0;t<1000;t+=50) {
  submit(t);
  meter.poll(t+16,true);
  meter.poll(t+32,true);
  meter.poll(t+50,false);
}
assert.equal(draws,81);
assert.deepEqual(values(),['20 FPS','Peak 50.0 ms','4 calls · 28 triangles','1600 × 900 · 84%']);
submit(1000);
meter.poll(1300,true);
assert.equal(values()[1],'Peak 300 ms');
meter.poll(1320,false);
meter.poll(2100,false);
assert.equal(values()[0],'Idle');
assert(!meter.needsFrame);
submit(2400);
meter.poll(2425,false);
assert.equal(values()[0],'40 FPS');
assert.equal(values()[1],'Peak 25.0 ms');
meter.reset();
assert(meter.needsFrame);
for(let i=0;i<100;i++) {
  submit(i*1000/60);
  meter.poll((i+1)*1000/60,false);
}
assert.equal(values()[0],'60 FPS');
meter.toggle(false);
assert(panel.hidden && !meter.enabled && !meter.needsFrame);
console.log('Completed frame rate, peak time, idle recovery and draw counts passed.');
