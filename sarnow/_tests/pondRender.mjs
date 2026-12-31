import assert from 'node:assert/strict';
import {ponds,pondOutline} from '../src/ponds.js';
import {pondMesh,pondPass} from '../src/pondRender.js';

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
