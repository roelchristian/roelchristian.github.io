import test from 'node:test';
import assert from 'node:assert/strict';
import {stages,carriagePoint,carriageControls} from '../src/carriage.js';

test('palace to station without rebooking, with a break and a return under manual control',t=>{
  const previous=globalThis.document;
  const node=()=>({children:[],append(b){this.children.push(b)},setAttribute(k,v){this[k]=v}});
  globalThis.document=Object.assign(new EventTarget(),{body:node(),createElement:node});
  t.after(()=>globalThis.document=previous);
  const camera=carriagePoint(0,1);
  const coach=carriageControls(camera,()=>0,()=>'en',()=>{},true);
  const tick=(count,f=0)=>{
    for(let i=0;i<count;i++) coach.step(.25,false,false,false,{},f);
  };
  const stops=[];
  document.addEventListener('coachend',e=>stops.push(e.detail));
  tick(1);
  assert(camera.waitingCoach);
  assert(coach.request());
  tick(300);
  assert(coach.interact());
  assert(coach.departTo(5,true));
  tick(100);
  coach.pause();
  const at=camera.carriage.s;
  tick(20);
  assert.equal(at,camera.carriage.s);
  coach.pause();
  coach.exit();
  assert(coach.parked());
  assert(coach.resume());
  assert.equal(camera.carriage.s,at);
  tick(19000);
  assert.deepEqual(stops.map(s=>s.arrived),[false,true]);
  assert.equal(camera.z,carriagePoint(stages.at(-1),1).z);
  assert(coach.departTo(0,false));
  tick(20);
  assert.equal(camera.carriage.s,stages.at(-1));
  tick(100,1);
  assert(camera.carriage.s<stages.at(-1)-20);
  tick(24);
  assert.equal(camera.carriage.velocity,0);
  tick(19000,1);
  assert.equal(camera.carriage,null);
  assert.equal(camera.z,carriagePoint(0,1).z);
  assert.equal(stops.length,3);
});

test('inn can be used in either direction without changing the permanent stage numbers',async()=>{
  const {stops,itinerary}=await import('../src/planner.js');
  assert.equal(stops[6].label,'Inn');
  assert.equal(stops[5].label,'Drohobycz station');
  for(const [from,to] of [[6,0],[0,6],[5,6],[6,5]]){
    const leg=itinerary(stops[from],stops[to],'coach');
    assert.equal(leg.from,from);
    assert.equal(leg.to,to);
    assert.ok(leg.drive>0 && leg.minutes>0 && Number.isFinite(leg.minutes));
  }
});
