import test from 'node:test';
import assert from 'node:assert/strict';
import {facialPose} from '../src/walkerSkin.js';

test('eyes follow turns and pupils enlarge in lower light',()=>{
  const face=(turn,dusk=0,inside=0)=>facialPose({time:1,turn},{dusk},inside);
  assert.ok(face(-.6).look<face(0).look && face(0).look<face(.6).look);
  assert.ok(face(.6).attention>face(0).attention);
  assert.ok(face(0).pupil<face(0,0,1).pupil);
  assert.ok(face(0,0,1).pupil<face(0,1).pupil);
});

test('expressions settle at rest and freeze with reduced motion',()=>{
  const pose={time:4.3,amount:1,pace:5,turn:.7};
  const day={dusk:0};
  const run=facialPose(pose,day,0);
  const rest=facialPose({...pose,amount:0},day,0);
  assert.ok(run.effort>rest.effort && rest.soften>run.soften);
  const still=facialPose({...pose,still:true},day,0);
  assert.deepEqual(still,{look:0,lift:0,effort:0,attention:0,soften:0,pupil:run.pupil});
  for(let i=0;i<1000;i++){
    const f=facialPose({...pose,time:i/30,turn:.74*Math.sin(i*.21)},day,0);
    assert.ok(Math.abs(f.look)<.6 && Math.abs(f.lift)<.2);
    for(const k of ['effort','attention','soften','pupil']) assert.ok(f[k]>=0 && f[k]<=1);
  }
});
