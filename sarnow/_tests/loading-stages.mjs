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

