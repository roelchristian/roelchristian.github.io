import test from 'node:test';
import assert from 'node:assert/strict';
import {carriagePoint,carriageControls,stages,boardingPoints} from '../src/carriage.js';
import {ground} from '../src/estate.js';

function board(t,dir) {
  const previous=globalThis.document;
  const node=()=>({children:[],append(b){this.children.push(b)},setAttribute(){}});
  globalThis.document=Object.assign(new EventTarget(),{body:node(),createElement:node});
  t.after(()=>globalThis.document=previous);
  const camera=carriagePoint(dir===1?0:stages[1],dir);
  const trip=carriageControls(camera,ground,()=>'en',()=>{});
  assert.ok(trip.departTo(dir===1?1:0,true));
  return {camera,trip,c:camera.carriage};
}

for(const dir of [-1,1]) test('Both axles absorb the park and valley deck joints, direction '+dir,t=>{
  const {camera,trip,c}=board(t,dir);
  camera.pitch+=.23;
  const look=camera.pitch;
  for(const [a,b] of [[958,989],[4805,4845]]) {
    let y,pitch;
    for(let i=0;i<=(b-a)*10;i++) {
      // Replay identical 10 cm intervals, isolating terrain from rut vibration.
      c.s=boardingPoints[6]-894+(dir===1?a:b)+dir*i/10;
      trip.step(0,false,false,false);
      if(i) {
        assert.ok(Math.abs(camera.y-y)<.012,'vertical jolt at '+c.s);
        assert.ok(Math.abs(camera.pitch-pitch)<.005,'pitch jolt at '+c.s);
      }
      assert.ok(Math.abs(camera.pitch-c.lastTilt-look)<1e-10);
      assert.ok(Math.abs(camera.y-2.34-ground(camera.x,camera.z))<.08);
      y=camera.y;
      pitch=camera.pitch;
    }
  }
  c.s=boardingPoints[6]-894+1200;
  trip.step(0,false,false,false);
  assert.ok(c.slope*dir>.025);
  const pose=[camera.y,camera.pitch];
  trip.step(.1,false,false,true);
  assert.deepEqual([camera.y,camera.pitch],pose);
  trip.step(.1,true,false,false);
  assert.ok(Math.abs(camera.pitch-look)<1e-10);
  assert.equal(Math.abs(c.bob),0);
});
