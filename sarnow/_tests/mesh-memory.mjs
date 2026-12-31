import assert from 'node:assert/strict';
import {batches,localMesh,surface,tri,sceneBlocks} from '../src/mesh.js';

// Distinct positions, per-corner colours and normal metadata expose any
// byte misalignment at a page boundary or after a partial read.
function paint(start,end) {
  surface(15,77);
  for(let i=start;i<end;i++)
    tri([0,i,0],[0,i,1],[1,i,0],0x123456,0xabcdef,0xfedcba);
}
const read=()=>batches.values().next().value.data;
paint(0,101);
const first=read().bytes;
const snapshot=first.slice();
assert.equal(first.length,101*60);
assert.equal(read().bytes,first);
paint(101,3501);
const data=read();
assert.equal(data.count,3501*3);
assert.equal(data.xyz.buffer,data.bytes.buffer);
assert.equal(data.bytes.length,3501*60);
assert.deepEqual(first,snapshot);
assert.deepEqual(data.bytes.subarray(0,first.length),snapshot);
for(let i=0;i<3501;i++) {
  assert.equal(data.xyz[15*i+1],i);
  assert.equal(data.xyz[15*i+7],1);
  assert.equal(data.xyz[15*i+10],1);
  assert.equal(data.bytes[60*i+15],77);
  assert.equal(data.bytes[60*i+16],0x12);
  assert.equal(data.bytes[60*i+36],0xab);
  assert.equal(data.bytes[60*i+56],0xfe);
  assert.equal(data.bytes[60*i+59],15);
}
const beforeRead=localMesh(()=>paint(0,3501)).data;
const clone=structuredClone(beforeRead);
assert.deepEqual(clone.bytes,data.bytes);
assert.equal(clone.bytes.buffer,clone.xyz.buffer);
const moved=structuredClone(beforeRead,{transfer:[beforeRead.bytes.buffer]});
assert.equal(beforeRead.bytes.byteLength,0);
assert.equal(moved.bytes.buffer,moved.xyz.buffer);
assert.deepEqual(moved.bytes,data.bytes);
console.log('Mesh packing, snapshot, append, clone and transfer passed.');

batches.clear();
assert.throws(()=>sceneBlocks(()=>{paint(0,20000);throw Error('lost context');}),/lost context/);
assert.equal(batches.size,0);
const cells=sceneBlocks(()=>{
  paint(0,100);
  tri([300,0,0],[300,1,0],[301,0,0],0);
  paint(100,40000);
});
assert.deepEqual(cells.map(b=>b.data.count),[55296,55296,9408,3]);
assert.equal(batches.size,0);
let y=0;
for(const {data} of cells.slice(0,-1)) {
  const {xyz}=data;
  for(let i=0;i<data.count*5;i+=15) assert.equal(xyz[i+1],y++);
}
assert.equal(y,40000);

const paged=localMesh(()=>paint(0,19327)).data;
const pages=[...paged.pages()];
assert.ok(pages.length>1);
assert.ok(pages.every(p=>p.count%3===0 && p.bytes.length===p.count*20));
assert.equal([...paged.pages()][0].bytes.buffer,pages[0].bytes.buffer);
assert.deepEqual(new Uint8Array(Buffer.concat(pages.map(p=>p.bytes))),paged.bytes);
assert.equal([...paged.pages()].length,1);
