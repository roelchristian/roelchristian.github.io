import assert from 'node:assert/strict';
import test from 'node:test';
import {districtLoad} from '../src/districtLoad.js';
import {walkingStick,mobileLoad,bendView,approachPoint} from '../src/mobileTravel.js';
import {refreshMirror,holdLight} from '../src/frameBudget.js';

test('thumb response is precise, reaches full pace, and never drifts across a threshold',()=>{
  const pad=walkingStick();
  assert(pad.sample(.25,0,.016,false,false)[0]<.1);
  for(let i=0;i<60;i++)pad.sample(0,1,1/60,false,false);
  assert(pad.sample(0,1,1/60,false,false)[1]>.99);
  assert(pad.sample(0,1,.06,true,true)[1]<.7);
  assert.deepEqual(pad.sample(0,0,.016,true,true),[0,0]);
  assert(pad.sample(0,-1,.02,true,false)[1]<0);
});
test('anticipating bends leaves navigation unchanged and releases on look-around',()=>{
  const view=bendView(),c={x:0,z:0,yaw:0,mapRoute:{points:[[0,0],[0,-1],[3,-1]],following:true,heading:0}};
  const before=JSON.stringify(c);
  assert(view(c,.1,false)>0);
  assert.equal(JSON.stringify(c),before);
  assert.equal(view({...c,yaw:1},.02,false),0);
  assert.equal(view(c,.02,true),0);
  const predict=approachPoint();
  assert.equal(predict(c,0),undefined);
  c.z=-.2;
  const p=predict(c,50);
  assert(p.x>0 && p.z===-1);
  c.x=1000;
  assert.equal(predict(c,100),undefined);
});
test('sustained, reversible pressure controls blur and rapid motion respects hard reflections',()=>{
  const state=mobileLoad();
  let t=0;
  assert.equal(state(t,false),false);
  for(let i=0;i<20;i++)state(t+=34,false);
  assert(state(t+=17,false));
  for(let i=0;i<130;i++)state(t+=16,false);
  assert(!state(t+=16,false));
  const old={eye:[0,0,0],forward:[0,0,-1],time:0,fx:1,fy:1};
  assert(!refreshMirror(old,40,[.68,0,0],old.forward,1,1,false,true));
  assert(refreshMirror(old,40,[.68,0,0],old.forward,1,1,true,true));
  assert(holdLight(true,125,.01,true) && !holdLight(false,125,.01,true));
});
test('district preparation retains foreground, respects camera turns and drains on arrival',()=>{
  for(const software of [true,false]){
    const c={x:0,y:2,z:0,yaw:0,pitch:0,mobile:true};
    const pending=districtLoad(c,b=>{b.done=true;},software);
    const block=z=>({data:{count:45000},x:0,z,radius:144});
    assert(!pending.defer(block(199),1));
    assert(!pending.defer(block(-1100),1));
    const line=Array.from({length:8},(_,i)=>block(1200+i*200));
    for(const b of line)assert(pending.defer(b,1));
    c.yaw=Math.PI;
    assert(!pending.advance(c,1));
    for(let i=0;i<10;i++)pending.advance(c,1);
    assert(line.every(b=>b.done));
    assert.equal(pending.count+pending.bytes,0);
    const far=block(-25000);
    assert(pending.defer(far,1));
    c.z=-25000;
    assert(pending.advance(c,1) && far.done);
  }
});
test('distant approach prepares the nearest block without exposing a partial destination',()=>{
  for(const software of [true,false]){
    const eye={x:0,y:2,z:0,yaw:0,pitch:0,mobile:true};
    const loaded=[];
    const queue=districtLoad(eye,b=>loaded.push(b.x),software);
    const far=software?4100:6200*Math.hypot(1,Math.tan(57*Math.PI/360),Math.tan(57*Math.PI/360));
    for(const x of [far+300,far+100,far+200]) {
      assert(queue.defer({x,z:0,radius:0,data:{count:100}},1));
    }
    assert(queue.advance(eye,1,{x:150,z:0}));
    assert.deepEqual(loaded,[far+100]);
    assert(queue.advance({...eye,x:far},1));
    assert.deepEqual(loaded,[far+100,far+300,far+200]);
    assert.equal(queue.bytes,0);
  }
});
