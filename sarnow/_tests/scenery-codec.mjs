import assert from 'node:assert/strict';
import {packScenery,readScenery} from '../src/sceneryCodec.js';
import {finishSteps,sceneSteps,sceneBlocks,tri,box,localMesh,batches,randomStream} from '../src/mesh.js';

const rng=randomStream(123);
function verify(bytes) {
  const packed=packScenery(bytes);
  assert(packed.data.byteLength<=bytes.byteLength+128);
  for(let i=Math.floor((bytes.length/20-1)/192)*192;i>=0;i-=192) {
    const end=Math.min(i+192,bytes.length/20);
    const unpacked=readScenery(packed,i,end);
    assert.deepEqual(unpacked.bytes.subarray(20*i,20*end),bytes.subarray(20*i,20*end));
  }
  return packed;
}
for(const n of [3,6,15,96,177,192,195,255,384,963,1536,3069,3072]) {
  for(const distinct of [1,2,11,180,255,256,257,512,2048,4294967296]) {
    const words=Uint32Array.from({length:n*5},()=>Math.imul(0x2bcd5901,Math.floor(distinct*rng())));
    verify(new Uint8Array(words.buffer));
  }
}
function* build(){
 for(let i=0;i<2000;i++)box(3+i*.001,1,1,1,2,3,0xffff00);
 yield 12;
 const additional=localMesh(()=>{for(let i=0;i<620;i++)box(200+i*.001,4,1,4,5,2,0xabcabc);});
 assert.equal(additional.data.xyz.length,additional.data.count*5);
 batches.set('regional',additional);
 tri([1,2,3],[4,5,6],[7,8,9],0xff8888,0xff8833,0x33aa44);
}
const blocks=sceneBlocks(build);
let stored=0,raw=0;
const packed=finishSteps(sceneSteps(build,({bytes,count})=>{
  const encoded=verify(bytes);
  stored+=encoded.data.byteLength;
  raw+=bytes.length;
  return {encoded,count};
}));
assert.equal(blocks.length,packed.length);
for(let i=0;i<blocks.length;i++){
 const expected=blocks[i].data.bytes;
 let pos=0;
 for(const {encoded,count} of packed[i].data.pages()) {
   for(let j=0;j<count;j+=192) {
     const end=Math.min(j+192,count),size=(end-j)*20;
     const {bytes}=readScenery(encoded,j,end);
     assert.deepEqual(bytes.subarray(j*20,end*20),expected.subarray(pos,pos+size));
     pos+=size;
   }
 }
 assert.equal(pos,blocks[i].data.count*20);
}
assert.throws(()=>finishSteps(sceneSteps(build,()=>{throw Error('forced');})));
assert.equal(batches.size,0);
assert.deepEqual(sceneBlocks(build).map(b=>b.data.count),blocks.map(b=>b.data.count));
assert(stored<raw);
console.log('Exterior page round trips and recovery passed',{stored,raw,ratio:stored/raw});

import {sealUploadPage,uploadStaging} from '../src/sceneryCodec.js';
const staged=finishSteps(sceneSteps(build,sealUploadPage)),stage=uploadStaging();
const baseline=sceneBlocks(build);
assert.equal(staged.length,baseline.length);
for(const [i,block] of staged.entries()) {
  const actual=stage(block.data),expected=baseline[i].data;
  assert.equal(actual.count,expected.count);
  assert.deepEqual(actual.bytes,expected.bytes.subarray(0,expected.count*20));
}
