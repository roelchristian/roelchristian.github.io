import assert from 'node:assert/strict';
import {sceneSteps,finishSteps,tri} from '../src/mesh.js';
import {packScenery,readScenery} from '../src/sceneryCodec.js';
function build(){
  for(let i=0;i<20111;i++)
    tri([1,i,1],[1,i,2],[2,i,1],0x11aa33+i);
}
const retained=finishSteps(sceneSteps(build,({bytes})=>bytes));
const buffers=new Set();
let avoided=0;
const seal=({bytes,count})=>{
  if(buffers.has(bytes.buffer)) avoided+=bytes.byteLength;
  buffers.add(bytes.buffer);
  return {encoded:packScenery(bytes),count};
};
seal.recycleSource=true;
const copied=finishSteps(sceneSteps(build,seal));
assert(copied.length>1);
assert.equal(copied.length,retained.length);
assert(avoided>800000);
for(let n=0;n<copied.length;n++) {
  const baseline=[...retained[n].data.pages()];
  assert.equal(new Set(baseline.map(a=>a.buffer)).size,baseline.length);
  const actual=[...copied[n].data.pages()];
  assert.equal(actual.length,baseline.length);
  for(let j=0;j<actual.length;j++){
    const {encoded,count}=actual[j],expected=baseline[j];
    assert.equal(count*20,expected.length);
    for(let start=0;start<count;start+=192){
      const end=Math.min(count,start+192);
      const {bytes}=readScenery(encoded,start,end);
      assert.deepEqual(bytes.subarray(20*start,20*end),expected.subarray(20*start,20*end));
    }
  }
}
console.log('Exterior page recycling preserved retained input and decoded bytes, scratch allocation avoided:',avoided);
