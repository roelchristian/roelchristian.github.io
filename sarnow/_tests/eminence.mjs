import test from 'node:test';
import assert from 'node:assert/strict';
import {gradePixels,lift} from '../src/gradeField.js';
import {palaceFloor,courtGrade,courtGateZ} from '../src/palaceThresholds.js';
import {terrain,lake} from '../src/estate.js';
import {carriagePoint,roadLoad} from '../src/carriage.js';

test('Ground floor, B5 sweep and formal gravel share one rise',()=>{
  assert.equal(palaceFloor+lift(0,-24.5),28.96);
  assert.equal(courtGrade+lift(0,courtGateZ),28.68);
  assert.equal(terrain(0,55)+lift(0,55),26.3);
  for(let z=-104;z<=102;z+=2)for(let x=-48;x<=48;x+=2)
    assert.equal(lift(x,z),6);
  assert.equal(gradePixels().byteLength,458752);
});
test('Village, gate, Great Lake, landing and hills retain the survey',()=>{
  for(const [x,z] of [...lake,[-535,-10],[-467,-35.5],[0,284],[0,321],[0,600],[590,-290]])
    assert.equal(lift(x,z),0);
  for(let z=102;z<284;z++){
    const fall=lift(0,z)-lift(0,z+1);
    assert.ok(fall>=0&&fall<.039);
  }
});
test('Carriage climbs and descends the same continuous ground',()=>{
  let previous=6;
  for(let s=0;s<=900;s++){
    const {x,z}=carriagePoint(s,1),h=lift(x,z);
    assert.ok(Math.abs(h-previous)<.04);
    previous=h;
  }
  assert.equal(previous,0);
  assert.ok(roadLoad(200,1,()=>0).grade<0);
  assert.ok(roadLoad(200,-1,()=>0).grade>0);
});
