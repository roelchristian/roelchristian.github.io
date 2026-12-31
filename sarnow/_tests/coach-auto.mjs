import test from 'node:test';
import assert from 'node:assert/strict';
import {carriageControls,carriagePoint,stages} from '../src/carriage.js';
import {ground} from '../src/estate.js';

// Exercise the passenger controls used by main.js. The unassisted control
// fixture deliberately bypasses automatic limits on accelerated journeys.
function drive(from,to,rates) {
  const node=()=>({children:[],append(b){this.children.push(b)},setAttribute(k,v){this[k]=v}});
  globalThis.document=Object.assign(new EventTarget(),{body:node(),createElement:node});
  const camera=carriagePoint(stages[from],1);
  const coach=carriageControls(camera,ground,()=>'en',()=>{},true);
  assert.ok(coach.departTo(to,true));
  const controls=document.body.children[0].children;
  controls.find(b=>b.className==='coach-more').onclick();
  const speed=controls.find(b=>b.className==='coach-speed');
  for(let i=0;i<3;i++) speed.onclick();
  assert.equal(speed.textContent,'16×');
  coach.changePace(1);
  const c=camera.carriage;
  camera.yaw+=.42;
  let seconds=0,peakRate=0,peakChange=0,peakYaw=0,peakPitch=0;
  for(let i=0;camera.carriage && seconds<400;i++) {
    const dt=1/rates[i%rates.length],{s,rate}=c,{pitch,yaw}=camera;
    coach.step(dt,false,false,false,{});
    seconds+=dt;
    if(!camera.carriage) break; // Alighting restores the destination view.
    assert.ok(c.auto && (c.s-s)*c.dir>0,'Interrupted stride at '+s);
    assert.ok(Number.isFinite(camera.y));
    const look=camera.yaw-c.heading-.42;
    assert.ok(Math.abs(Math.atan2(Math.sin(look),Math.cos(look)))<1e-8);
    peakRate=Math.max(peakRate,c.rate);
    if(i>0) peakChange=Math.max(peakChange,Math.abs(c.rate-rate)/dt);
    peakYaw=Math.max(peakYaw,Math.abs(camera.yaw-yaw)/dt);
    peakPitch=Math.max(peakPitch,Math.abs(camera.pitch-pitch)/dt);
  }
  assert.equal(camera.carriage,null);
  assert.equal(c.s,stages[to]);
  assert.equal(c.velocity,0);
  assert.equal(peakRate,16);
  // At 60 Hz a sudden 16× to 3× change used to give 780 per second.
  assert.ok(peakChange<32,'Abrupt time multiplier change '+peakChange);
  assert.ok(peakYaw<2.8,'Abrupt turn '+peakYaw);
  assert.ok(peakPitch<1.2,'Abrupt pitch '+peakPitch);
  return seconds;
}

for(const [a,b,name] of [[0,1,'park bridge, well fork and valley'],[4,5,'Rynek and station']]) {
  test('Accelerated automatic carriage in both directions through '+name,t=>{
    const previous=globalThis.document;
    t.after(()=>globalThis.document=previous);
    for(const [from,to] of [[a,b],[b,a]]) {
      const times=[[10],[60],[15,60,24,120]].map(rates=>drive(from,to,rates));
      assert.ok(Math.max(...times)-Math.min(...times)<.04*times[1],'Frame-dependent trip times '+times);
    }
  });
}
