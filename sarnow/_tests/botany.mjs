import {viewTest} from '../src/visibility.js';
import assert from 'node:assert/strict';
import {registerPark} from './park-register.js';
import {views,terrain} from '../src/estate.js';
import {woodView} from '../src/valleyPlan.js';
import {botanicalRender} from '../src/botany.js';
import {woodlandDetail} from '../src/forestRender.js';
import {limeDrive,lakeCircuit} from '../src/parkroads.js';

registerPark();
const materials=new Set();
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
  const {xyz,bytes}=b.data;
  for(let i=19;i<b.count*20;i+=20) materials.add(bytes[i]);
  for(let i=0;i<b.count;i++) for(let k=0;k<3;k++) assert.ok(Number.isFinite(xyz[i*5+k]));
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
let peak=0;
for(const line of [limeDrive,lakeCircuit]) for(const [x,z] of line) peak=Math.max(peak,check(x,z));
for(let z=99;z<311;z+=2) peak=Math.max(peak,check(0,z));
assert.ok(peak>0 && peak<=84000);
console.log('Peak additional triangles on the drive and lake walks',peak);
for(const id of [34,39,72,92,93]) assert.ok(materials.has(id),'missing plant material '+id);
assert.equal(check(0,5000),0);

// Identical rider positions and sight lines, changing only the allowance.
let raised=0,total=0,high=0;
for(const path of [limeDrive,lakeCircuit]) for(let i=1;i<path.length;i++) {
  const [x,z]=path[i-1],[nx,nz]=path[i];
  const yaw=Math.atan2(nx-x,z-nz),s=Math.sin(yaw),c=Math.cos(yaw);
  const seen=viewTest([x,terrain(x,z)+2.5,z],[s,0,-c],[c,0,s],[0,1,0],.92,1.84);
  function measure(limit) {
    triangles=calls=0;
    draw(x,z,seen,yaw,0,.92,limit);
    assert.ok(triangles<=limit && calls<=24);
    return triangles;
  }
  const base=measure(84000),boost=measure(126000);
  assert.equal(measure(84000),base);
  if(boost>base) raised++;
  high=Math.max(high,boost);
  total++;
}
console.log('Additional geometry in',raised,'of',total,'rider views, peak',high);
assert.ok(raised>0 && high>84000);

// The nearest woodland tier should gain connected shoots, litter and
// terminal branches at higher budgets without leaking across downgrades.
const stand=[];
for(const limit of [84000,126000,250000,500000,84000]) {
  calls=triangles=0;
  draw(woodView.x,woodView.z,()=>true,0,0,.92,limit,limit===500000);
  assert.ok(triangles<=limit && calls<=24);
  stand.push(triangles);
}
assert.equal(stand[0],stand.at(-1));
assert.ok(stand[0]<stand[1] && stand[1]<=stand[2] && stand[2]<stand[3]);
console.log('Detailed and Max forest budgets then reset',stand);
