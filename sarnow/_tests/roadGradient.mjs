import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldLane} from '../src/valleyPlan.js';
import {setGrades,roadGrade} from '../src/roadGrade.js';

test('adding a survey station on the same chord leaves the filtered grade unchanged',()=>{
  const plane=(x,z)=>.05*z;
  const a=fieldLane[8],b=fieldLane[9];
  const sample=()=>{
    setGrades(plane,()=>100);
    return roadGrade(...a,plane(...a));
  };
  const initial=sample();
  assert.ok(Math.abs(initial-plane(...a))<.003);
  fieldLane.splice(9,0,a.map((v,i)=>v+.35*(b[i]-v)));
  try {
    assert.ok(Math.abs(initial-sample())<1e-9);
  } finally {
    fieldLane.splice(9,1);
    sample();
  }
});
