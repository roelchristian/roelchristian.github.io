import assert from 'node:assert/strict';
import {ponds,pondOutline} from '../src/ponds.js';
import {longProfile,longIndex,spill,section} from '../src/longPond.js';
import {pondMesh,pondPass,longSurface} from '../src/pondRender.js';

// Area equality catches an ear that cuts across the concave shoreline.
for(const [i,p] of ponds.entries()) {
  for(let k=0;k<=100;k++) {
    const drop=p.depth*(k/100);
    const ring=pondOutline(i,drop,1.09),sheet=pondMesh(i,drop);
    if(k===100) {
      assert.equal(sheet,null);
      continue;
    }
    const {count,xyz,bytes}=sheet.data;
    assert.equal(count,3*(ring.length-2));
    let area=0;
    for(let j=0;j<count;j+=3) {
      const [x,y,z,,,u,,v,,,a,,b]=xyz.subarray(5*j,5*j+13);
      assert.ok(Math.abs(y-p.level+drop)<1e-4);
      assert.equal(bytes[20*j+19],253);
      assert.equal(bytes[20*j+13],127);
      area+=Math.abs((u-x)*(b-z)-(v-z)*(a-x))*.5;
    }
    const expected=Math.abs(ring.reduce((sum,[x,z],j)=>{
      const [a,b]=ring[(j+1)%ring.length];
      return sum+x*b-z*a;
    },0))*.5;
    assert.ok(Math.abs(area-expected)<Math.max(.001,expected*.0001),
      `Pond ${i} at ${k}% drawdown has area ${area}, expected ${expected}`);
  }
}
let uploads=0,draws=0;
const pass=pondPass(mesh=>{uploads++;return mesh;});
pass(()=>false,()=>{draws++;});
assert.equal(uploads,0);
for(let j=0;j<100;j++) pass(()=>true,()=>{draws++;});
assert.equal(uploads,ponds.length);
assert.equal(draws,100*ponds.length);
console.log('Pond meshes, 101 stages per pond, coverage and caching passed.');

// The near water pass replaces exactly one sheet. Reuse the cached
// distant mesh on departure and leave all seven other ponds intact.
assert.equal(longSurface(1860,56,-371,()=>true),spill);
assert.equal(longSurface(1860,56,-371,()=>false),0);
assert.equal(longSurface(1860,spill,-371,()=>true),0);
assert.equal(longSurface(0,56,430,()=>true),0);
const near=[];
const water=pondPass(mesh=>mesh);
water(()=>true,m=>near.push(m),spill);
assert.equal(near.length,ponds.length-1);
const all=[];
water(()=>true,m=>all.push(m));
assert.equal(all.length,ponds.length);
assert(!near.includes(all[longIndex]));

// Reconstruct the shader samples between texels, including the neck
// and the contracting ends. Both banks should agree to within 4 mm.
const profile=longProfile();
for(let x=1760;x<=2060;x+=.25) {
  const i=Math.min(299,Math.floor(x-1760)),f=x-1760-i;
  const sample=k=>profile[k]+profile[k+1]/256;
  const read=k=>sample(i*4+k)*(1-f)+sample(i*4+k+4)*f;
  const u=(x-1940)/150,s=2*u/(1+Math.sqrt(1-.8*u));
  for(const drop of [0,.42,.96,1.48]) {
    const level=1-drop/ponds[longIndex].depth,[z,width]=section(x,level);
    const half=read(2)*Math.sqrt(Math.max(0,level-s*s));
    assert(Math.abs(read(0)-480-z)+Math.abs(half-width)<.004);
  }
}
console.log('Long Pond mirror selection and seasonal shoreline passed.');
