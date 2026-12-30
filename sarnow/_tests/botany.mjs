import assert from 'node:assert/strict';
import {buildPark} from '../src/park.js';
import {views,terrain} from '../src/estate.js';
import {woodView} from '../src/valleyPlan.js';
import {botanicalRender} from '../src/botany.js';
import {woodlandDetail} from '../src/forestRender.js';
import {limeDrive} from '../src/parkroads.js';

buildPark();
let calls=0,triangles=0,uploads=0;
const gl={
  createBuffer(){return {};}, bindBuffer(){}, bufferData(){}, enableVertexAttribArray(){},
  vertexAttribDivisor(){},vertexAttribPointer(){},bindVertexArray(){},
  bufferSubData(target,off,data,start,n) {
    assert.ok(data.subarray(0,n).every(Number.isFinite));
    uploads++;
  },
  drawArraysInstanced(mode,start,count,n) {
    calls++;
    triangles+=count*n/3;
  }
};
const draw=botanicalRender(gl,b=>{
  b.count=b.data.count;
  for(let i=0;i<b.count;i++) for(let k=0;k<3;k++) assert.ok(Number.isFinite(b.data.xyz[i*5+k]));
},gl,terrain,woodlandDetail);
function check(x,z) {
  calls=triangles=0;
  draw(x,z);
  assert.ok(triangles<85000 && calls<=24);
  return triangles;
}
for(const {label,x,z} of [...views,woodView]) {
  const count=check(x,z);
  if(['Court','Parterre','Lake house','Forest ride'].includes(label)) {
    assert.ok(count>0);
    console.log(label,count,'extra triangles in',calls,'calls');
  }
}
assert.ok(check(woodView.x,woodView.z)>0);
const before=uploads;
check(woodView.x,woodView.z);
assert.equal(uploads,before);
assert.ok(limeDrive.some(p=>check(...p)>0));
assert.equal(check(0,5000),0);
