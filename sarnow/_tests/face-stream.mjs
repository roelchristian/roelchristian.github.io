import assert from 'node:assert/strict';
import {cross,unit,localMesh,randomStream,surface,tri} from '../src/mesh.js';

// Compare packed faces with the original vector calculation, including
// repeated vertices, degenerate faces and the first page transition.
const random=randomStream(1885);
const point=()=>Array.from({length:3},()=>random()*500-250);
const a=[3,6,8],b=[4,7,3];
const faces=[[a,a,b],[a,b,b],[a,b,a],[a,a,a],[[0,0,0],[0,1,0],[1,0,0]]];
for(let i=0;i<2048;i++) faces.push([point(),point(),point()]);
const colours=[0xb72803,0x101923,0x94ab05];
const {data}=localMesh(()=>{
  surface(16,23);
  for(const face of faces) tri(...face,...colours);
});
const {bytes,xyz}=data;
assert.equal(data.count,faces.length*3);
let offset=0;
for(const face of faces) {
  const [origin,p,q]=face;
  const edge=v=>v.map((x,i)=>x-origin[i]);
  const normal=unit(cross(edge(p),edge(q))).map(v=>Math.round(v*127)&255);
  for(const vertex of face) {
    const colour=colours[face.indexOf(vertex)];
    assert.deepEqual(Array.from(xyz.subarray(offset/4,offset/4+3)),vertex.map(Math.fround));
    assert.deepEqual(Array.from(bytes.subarray(offset+12,offset+20)),
      [...normal,23,colour>>16,colour>>8&255,colour&255,16]);
    offset+=20;
  }
}
