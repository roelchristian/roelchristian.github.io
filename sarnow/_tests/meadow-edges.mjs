import assert from 'node:assert/strict';
import {terrain,fall} from '../src/estate.js';
import {localMesh} from '../src/mesh.js';
import {buildPleasureGround,hayDepth,hayColour} from '../src/pleasureGround.js';
import {lowerTurf} from '../src/lowerPark.js';

// Allow for the bend just above the landing. The central view and the
// cut turf on either side of the gravel stay clear of high summer grass.
for(let z=90;z<=303;z++) {
  const x=-9*fall(174,307,z);
  for(const dx of [-3,0,3])assert.equal(hayDepth(x+dx,z),0);
}
assert.equal(hayDepth(-19,128),1);
for(const [x,z] of [[-107,120],[-459,24],[-338,-313],[-230,200]]) {
  const c=hayColour(x,z,0x849452);
  assert.equal(lowerTurf(x,z,c),c);
}
const {data}=localMesh(buildPleasureGround);
const xyz=data.xyz,bytes=data.bytes;
let blades=0;
for(let i=0;i<data.count;i++) {
  if(bytes[i*20+19]!==71 || bytes[i*20+15]<1 || bytes[i*20+15]>31)continue;
  const x=xyz[5*i],y=xyz[5*i+1],z=xyz[5*i+2];
  assert(Math.abs(x+9*fall(174,307,z))>3.3);
  if(i%13===0)assert(Math.abs(y-terrain(x,z))<.78,'Detached seed heads');
  blades++;
}
assert(blades>900 && blades<=21*32*13*3);
console.log('Meadow banks, seed heads and open turf passed.',blades/3,'grass triangles');
