import assert from 'node:assert/strict';
import {houseStandard,fliesStandard} from '../src/houseStandard.js';
import {jozefBirthday} from '../src/seasons.js';
for(const day of [78,95,jozefBirthday,249,359]){
  assert(!fliesStandard(day,479));
  assert(fliesStandard(day,480));
  assert.equal(fliesStandard(day,18*60),day===jozefBirthday);
  assert(!fliesStandard(day,22*60));
}
assert(!fliesStandard(219,720));
const w={day:219,windSpeed:18,windFrom:0};
let calls=0;
const seen=()=>true,mast=b=>b.r<10;
const frame=houseStandard((mesh,previous)=>{
  calls++;
  assert.equal(Boolean(previous),calls>1);
  return mesh.data;
});
assert.equal(frame(mast,w,720,1,false),undefined);
const first=frame(seen,w,720,1,false);
assert.equal(first,frame(seen,w,720,5,false));
w.windFrom=90;
const turned=frame(seen,w,720,5,false);
assert.notDeepEqual(first.xyz,turned.xyz);
w.day=jozefBirthday;
const cloth=frame(mast,w,720,5,false);
assert(cloth.count>first.count);
assert.equal(cloth,frame(seen,w,720,5,false));
assert.notDeepEqual(cloth.xyz,frame(mast,w,720,6,false).xyz);
assert.equal(frame(mast,w,720,7,true),frame(mast,w,720,8,true));
assert.equal(frame(seen,w,1320,8,false).count,first.count);
