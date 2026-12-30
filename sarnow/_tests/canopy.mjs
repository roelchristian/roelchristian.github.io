import assert from 'node:assert/strict';
import {spray,sheetSize} from '../src/canopy.js';
import {raster} from '../src/raster.js';
import {localMesh,surface,tri} from '../src/mesh.js';

const {bytes,xyz}=localMesh(()=>{
  surface(39,17);
  spray(0,0,0,6,4,0x617954,0,0,2,77);
  tri([0,0,0],[0,1,0],[0,0,1],0x654321);
}).data;
for(let i=0;i<6;i++) {
  assert.equal(bytes[20*i+15],253);
  assert.equal(bytes[20*i+19],77);
  assert.equal(bytes[20*i+18]&3,[0,1,3,0,3,2][i]);
  assert.equal(Math.abs(xyz[5*i]),3);
  assert.equal(Math.abs(xyz[5*i+1]),2);
}
assert.equal(bytes[135],17);
assert.equal(bytes[139],39);

// Perspective-correct masks must also leave the depth buffer untouched
// where the sky or a more distant branch is seen between two sprays.
const pixels=new Uint32Array(81),sheet=new Uint8Array(sheetSize*sheetSize*4);
for(let y=512;y<1024;y++) for(let x=256;x<512;x++) sheet[4*(y*1024+x)+3]=255;
const r=raster(9,9,pixels);
r.begin(4);
const a=[-1,-1,1],b=[1,-1,1],c=[1,1,1],d=[-1,1,1];
r.spray([...a,...b,...c],9,sheet,2,0,1,3);
r.spray([...a,...c,...d],9,sheet,2,0,3,2);
for(let y=0;y<8;y++) {
  assert.equal(pixels[y*9+1],0);
  assert.equal(r.depth[y*9+1],0);
  assert.equal(pixels[y*9+6],9);
  assert.equal(r.depth[y*9+6],1);
}
console.log('Spray corners, tile selection, material restoration and software cut-outs passed.');
