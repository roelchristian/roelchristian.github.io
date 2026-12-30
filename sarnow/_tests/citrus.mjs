import assert from 'node:assert/strict';
import {localMesh,randomStream,surface} from '../src/mesh.js';
import {citrusCrown} from '../src/citrus.js';
import {citrus} from '../src/garden-detail.js';

for(const small of [true,false]) for(const winter of [true,false]) {
  const kind=winter?107:93;
  const {data:{count,bytes,xyz}}=localMesh(()=>{
    surface(kind);
    citrusCrown(0,0,0,small?.65:1,small,kind);
  });
  let masked=0,ripe=0;
  for(let i=0;i<count;i++) {
    const k=20*i;
    assert.equal(bytes[k+19],kind);
    assert.ok(bytes[k+12] || bytes[k+13] || bytes[k+14]);
    assert.ok(Math.hypot(xyz[5*i],xyz[5*i+1],xyz[5*i+2])<1.65);
    if(bytes[k+15]===255) masked++;
    if(bytes[k+16]>190 && bytes[k+18]<50) ripe++;
  }
  assert.equal(masked,(small?13:21)*3*6);
  assert.ok(ripe>0);
  assert.ok(count/3<(small?1400:2300));
}
for(const winter of [true,false]) {
  const {data:{count,bytes}}=localMesh(()=>citrus(-33,0,21,1,randomStream(27),winter));
  const tags=new Set();
  for(let i=0;i<count;i++) tags.add(bytes[i*20+19]);
  assert.deepEqual(tags,new Set(winter?[101,107]:[102,93]));
}
