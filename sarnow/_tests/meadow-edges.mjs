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
assert.equal(hayDepth(-19,128),0); // Mown upper lawn
for(const z of [158,176,189,202,212])
  for(let x=-84;x<=84;x++)assert.equal(hayDepth(x,z),0,'High grass on a terrace');
for(const [x,z] of [[74,233],[37,261],[-69,236]])assert.equal(hayDepth(x,z),1);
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
  assert(z>214,'Stubble on the terrace bank');
  if(i%13===0)assert(Math.abs(y-terrain(x,z))<.78,'Detached seed heads');
  blades++;
}
assert(blades>900 && blades<=21*32*13*3);
console.log('Meadow banks, seed heads and open turf passed.',blades/3,'grass triangles');

// Read only seasonal material tags. Tree branch heights use the same
// signed byte on other materials, so discard those before counting.
const phases=Array(12).fill(0);
for(let i=0;i<data.count;i+=3){
  const material=bytes[i*20+19],tag=192-bytes[i*20+15];
  if((material!==3 && material!==24)||tag<0||tag>=12)continue;
  phases[tag]++;
  for(let j=i;j<i+3;j++){
    const x=xyz[j*5],y=xyz[j*5+1],z=xyz[j*5+2];
    assert(Number.isFinite(x+y+z));
    assert(Math.abs(x+9*fall(174,307,z))>3.3);
    assert(z>214,'Hay on the terrace bank');
    if(j%23===0)assert(Math.abs(y-terrain(x,z))<.88,'Floating hay or grass');
  }
}
assert(phases.every(n=>n>0),JSON.stringify(phases));
const total=phases.reduce((a,b)=>a+b)+blades/3;
assert(total<9000,'Static budget for all phases');
console.log('Staggered cuts, swaths, cocks and regrowth',phases,'triangles',total);
