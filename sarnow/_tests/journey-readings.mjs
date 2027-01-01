import assert from 'node:assert/strict';
import test from 'node:test';
import {journeyReadings} from '../src/timeControls.js';

test('temperature, elevation and true travel speeds follow mode and language changes',t=>{
  const nodes={},previous=globalThis.document;
  globalThis.document={documentElement:{lang:'en'},getElementById:id=>
    nodes[id]??={hidden:true,parentElement:{hidden:true}}};
  t.after(()=>{globalThis.document=previous;});
  const show=journeyReadings(()=>22);
  const speed=nodes['road-speed'];
  show(0,-4.5,{});
  assert.equal(nodes['air-temp'].textContent,'−4.5 °C');
  assert.equal(nodes.altitude.textContent,'370 m');
  assert.ok(speed.parentElement.hidden);
  show(10,6,{mounted:true},5.5);
  assert.equal(speed.textContent,'19.8 km/h');
  assert.ok(!speed.parentElement.hidden);
  document.documentElement.lang='pl';
  show(20,6,{carriage:{velocity:4,rate:16}});
  assert.equal(speed.textContent,'14,4 km/h');
  show(30,6,{carriage:{velocity:4,rate:0}});
  assert.equal(speed.textContent,'0,0 km/h');
  show(40,6,{boat:{}});
  assert.equal(nodes.altitude.textContent,'348 m');
  assert.ok(speed.parentElement.hidden);
  show(300,6,{y:30.69},0,true);
  assert.equal(nodes.altitude.textContent,'377 m');
  show(600,6,{x:0,z:-60});
  assert.equal(nodes.altitude.textContent,'376 m');
});
