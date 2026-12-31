import assert from 'node:assert/strict';
import {sightPlanes,stemVisible,currentSight,woodlandCompute} from '../src/woodCompute.js';
import {forestRender} from '../src/forestRender.js';
import {terrain} from '../src/estate.js';
import {woodView} from '../src/valleyPlan.js';

const {x,z}=woodView;
const view={eye:[x,terrain(x,z)+2,z],forward:[0,0,-1],up:[0,1,0],right:[1,0,0],fx:1,fy:1};
const planes=sightPlanes(view);
assert.ok(stemVisible(planes,[x,0,z-1000,-1],0));
assert.ok(!stemVisible(planes,[x,0,z+1000,-1],0));
assert.ok(stemVisible(planes,[x,view.eye[1]-12,z+1,-1],0));
assert.ok(currentSight(planes,sightPlanes(view)));
assert.ok(!currentSight(planes,sightPlanes({...view,fx:6})));
assert.ok(!currentSight(planes,sightPlanes({...view,eye:[x+3,0,z]})));
assert.equal(woodlandCompute(()=>{},false).status,'off');

let buffer,stride,start,calls=0,uploads=0,vao,records=new Map(),tris=0;
const gl={
  enableVertexAttribArray(){},vertexAttribDivisor(){},
  createBuffer(){return {};},bindBuffer(t,b){buffer=b;},
  bufferData(t,d){buffer.data=typeof d==='number'?new Float32Array(d/4):d;},
  bufferSubData(t,o,data,first,count){buffer.data.set(data.subarray(first,first+count));uploads++;},
  bindVertexArray(value){vao=value;},
  vertexAttribPointer(i,w,t,n,s,o){stride=s/4;start=o/4;},
  drawArraysInstanced(kind,first,vertices,count){
    calls++;
    tris+=vertices*count/3;
    for(let i=0;i<count;i++) {
      const j=start+i*stride,d=buffer.data;
      assert.ok(Number.isFinite(d[j]) && d[j+3]<0);
      const key=d[j]+','+d[j+2];
      assert.ok(!records.has(key));
      records.set(key,vao);
    }
  }
};
let id=0;
const idle=globalThis.requestIdleCallback,tasks=[];
globalThis.requestIdleCallback=f=>tasks.push(f);
try {
  const draw=forestRender(gl,b=>{b.vao=id++;b.count=b.data.count;},terrain);
  const visible=p=>z-p.z> -105 && Math.abs(p.x-x)<(z-p.z)+105*Math.SQRT2 && Math.abs(p.y-view.eye[1])<(z-p.z)+105*Math.SQRT2;
  draw(x,z,visible);
  while(tasks.length) tasks.shift()();
  records.clear();calls=tris=0;
  draw(x,z,visible);
  const original=records,originalCalls=calls,old=tris;
  records=new Map();calls=tris=0;
  draw(x,z,visible,view);
  assert.ok(calls>0 && calls<=10 && originalCalls>calls);
  for(const [key,v] of records) assert.equal(v,original.get(key));
  for(const [key,v] of original) {
    const [a,b]=key.split(',').map(Number);
    if(Math.abs(a-x)<(z-b)*.85 && z-b>125) assert.equal(records.get(key),v);
  }
  assert.ok(old>tris);
  console.log('Forest calls',originalCalls,'to',calls,'triangles',old,'to',tris);
  const first=uploads;
  records.clear();
  draw(x,z,visible,view);
  assert.equal(uploads,first);
  records.clear();
  draw(x,z,visible,{...view,fx:3,fy:3});
  assert.ok(uploads>first);
} finally {globalThis.requestIdleCallback=idle;}
