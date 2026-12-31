import assert from 'node:assert/strict';
import {sceneSteps,sceneBlocks,loadSteps,tri,batches} from '../src/mesh.js';
import {collectExteriors,exteriorSteps,register} from '../src/exteriorDetail.js';
function* build(){
 for(let i=0;i<10;i++){
   register([i,0,0],1,()=>{});
   tri([i,0,0],[i,1,0],[i,0,1],0xffffff);
   yield i+0.5;
 }
}
let before,after,marks=[];
const x=collectExteriors(()=>{before=sceneBlocks(build)});
const y=await loadSteps(exteriorSteps(function*(){after=yield* sceneSteps(build)}),v=>marks.push(v));
assert.deepEqual(before,after);
assert.equal(x[0].parts.length,y[0].parts.length);
assert.equal(marks.length,10);
await assert.rejects(loadSteps(exteriorSteps(function*(){yield* sceneSteps(build)}),()=>{throw Error('abort')}),/abort/);
assert.equal(batches.size,0);
assert.deepEqual(sceneBlocks(build),before);
console.log('OK: same geometry, registration, progress and cleanup');

// Force the elapsed-time threshold without relying on a particular CPU.
const original=performance.now;
const descriptor=Object.getOwnPropertyDescriptor(globalThis,'scheduler');
try {
  let elapsed=0;
  performance.now=()=>elapsed+=40;
  let turns=0;
  Object.defineProperty(globalThis,'scheduler',{configurable:true,value:{yield:async()=>{turns++}}});
  let timerTurn=-1;
  setTimeout(()=>{timerTurn=turns;},0);
  await loadSteps(sceneSteps(build),()=>{});
  assert.equal(turns,10);
  assert.ok(timerTurn>=0 && timerTurn<turns,'priority continuations must give ordinary tasks a turn');
  Object.defineProperty(globalThis,'scheduler',{configurable:true,value:undefined});
  let painted=false;
  setTimeout(()=>{painted=true},0);
  await loadSteps(sceneSteps(build),()=>{});
  assert.ok(painted);
} finally {
  performance.now=original;
  if(descriptor) Object.defineProperty(globalThis,'scheduler',descriptor);
  else delete globalThis.scheduler;
}
console.log('OK: scheduling and timer fallback');

// Full cells may upload before construction finishes. Draw order, overflow
// tails and cancellation must match a subsequent fresh build.
function* dense(){
 for(let j=0;j<2;j++){
   for(let i=0;i<18434;i++){
     const x=80*j;
     tri([x,0,1],[x,0,2],[x+1,0,1],0x336699);
   }
   yield 30+j;
 }
}
const expected=sceneBlocks(dense);
const closed=[];
const streamed=await loadSteps(sceneSteps(dense,undefined,block=>{
  closed.push(block);
  block.count=block.data.count;
  block.data=null;
  return true;
}),()=>{});
assert.equal(closed.length,12);
assert.deepEqual(streamed.map(b=>[b.x,b.z,b.radius,b.count??b.data.count]),
 expected.flatMap(b=>Array.from({length:Math.ceil(b.data.count/9216)},()=>[b.x,b.z,b.radius,Math.min(9216,b.data.count)])));
assert.equal(streamed[0],closed[0]);
assert.equal(streamed[7],closed[6]);
await assert.rejects(loadSteps(sceneSteps(dense,undefined,()=>{throw Error('upload failed')}),()=>{}),/upload failed/);
assert.equal(batches.size,0);
assert.deepEqual(sceneBlocks(dense).map(b=>b.data.count),expected.map(b=>b.data.count));

// A cell may be decoded again after its WebGL buffers have been evicted.
import {sealUploadPage,uploadStaging} from '../src/sceneryCodec.js';
const stage=uploadStaging();
const sealed=await loadSteps(sceneSteps(dense,sealUploadPage,b=>{
  b.source=b.data;
  b.data=null;
  return true;
}),()=>{});
for(const b of sealed){
  const source=b.source??b.data;
  const first=stage(source);
  const expected=first.bytes.slice();
  first.bytes.fill(0);
  assert.deepEqual(stage(source).bytes,expected);
  assert.equal(first.xyz[0],b.x===32?0:80);
}
