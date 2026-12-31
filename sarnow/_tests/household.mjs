import test from 'node:test';
import assert from 'node:assert/strict';
import {onDuty,duties,household} from '../src/household.js';
import {roomAt,windowLights,palaceLight} from '../src/illumination.js';
import {canStand} from '../src/estate.js';
const weather={sky:[0,0,0],storm:0,day:185,temp:19,windSpeed:3};
test('Staff remain clear of gates and doors and work with a bounded, reusable mesh',()=>{
  let builds=0,n=0;
  const actors=household(mesh=>{builds++;n+=mesh.data.count;assert.ok(Number.isFinite(mesh.radius));return mesh;});
  for(const d of duties){
    assert.ok(canStand(d.x,d.z),d.name);
    assert.ok(!onDuty(d,1,weather));
    const view={x:d.x+2,z:d.z};
    for(let i=0;i<2;i++){
      actors.update(view,1+i,d.start*60+15,weather,false,()=>true);
      let parts=0;
      actors.draw(1+i,false,(mesh,m)=>{parts++;assert.ok(m.every(Number.isFinite));});
      assert.ok(parts>=3,d.name);
    }
  }
  assert.equal(builds,duties.length*3);
  assert.ok(n<24000,n);
  assert.ok(!onDuty(duties.find(d=>d.task==='rope'),13,{...weather,frozen:true}));
  assert.ok(!onDuty(duties.find(d=>d.task==='rake'),15,{...weather,sky:[1,1,0]}));
  actors.update({x:0,z:0,aerial:true},3,10*60,weather,false,()=>true);
  actors.draw(3,false,()=>assert.fail('survey should draw no staff'));
});
test('Occupied windows follow the evening rooms, watch, villa and early stable routine',()=>{
  const at=(hour,id,day=185)=>windowLights({hour,dusk:1},undefined,false,day)[id*3];
  const dining=palaceLight(15,-21,true),library=palaceLight(-15,-2,false);
  assert.ok(at(19,dining)>at(19,library));
  assert.ok(at(23,library)>0 && !at(23,dining));
  assert.ok(at(2,58)>0&&at(2,55)>0&&!at(2,library));
  assert.ok(at(5,60)>0);
  assert.equal(roomAt([-464,0,-29]),55);
  assert.ok(at(20,59)>0&&!at(20,59,12));
  assert.ok(windowLights({hour:13,dusk:0}).every(c=>!c));
});
