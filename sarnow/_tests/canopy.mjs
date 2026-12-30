import assert from 'node:assert/strict';
import {spray,sheetSize,tileSize} from '../src/canopy.js';
import {raster} from '../src/raster.js';
import {localMesh,surface,tri,treeWind} from '../src/mesh.js';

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
for(let y=0;y<tileSize;y++) for(let x=2.5*tileSize;x<3*tileSize;x++)
  sheet[4*(y*sheetSize+x)+3]=255;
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

// A species can share wind response and leaf-fall dates without sharing
// a foliage pattern. Check both triangles, including nested understorey.
const names=['beech','fir','willow','hazel','oak','hornbeam','lime','chestnut',
  'alder','pollard','walnut','apple','pear','spruce','birch','fern'];
const plant=()=>spray(1,4,1,2,2,0x6a724f,.4,.2,0,76);
const sample=localMesh(()=>{
  for(const name of names)treeWind(name,0,8,plant);
  treeWind('oak',0,8,()=>{treeWind('fern',0,1,plant);plant();});
  plant();
}).data;
for(const [j,id] of [...names.keys(),15,4,0].entries()) {
  for(let i=6*j;i<6*j+6;i++) {
    const b=sample.bytes;
    assert.equal((b[i*20+16]&3)+4*(b[i*20+17]&3),id);
  }
}
// A marker in the last row of the atlas should affect only its season.
sheet.fill(0);
for(let y=3*tileSize;y<sheetSize;y++) for(let x=0;x<tileSize;x++) {
  const offset=4*(y*sheetSize+x);
  sheet[offset+2]=210;sheet[offset+3]=255;
}
for(const channel of [0,1,2]) {
  r.begin(4);
  r.spray([...a,...b,...c],9,sheet,12,0,1,3,channel,27);
  assert.equal(pixels[6*9+6],channel===2?27:9);
}
