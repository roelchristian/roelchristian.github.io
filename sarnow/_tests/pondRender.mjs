import assert from 'node:assert/strict';
import {ponds,pondOutline} from '../src/ponds.js';
import {pondMesh,pondPass} from '../src/pondRender.js';
import {burns,flowing} from '../src/foothillWater.js';
import {updatePonds,pondDrop} from '../src/pondClimate.js';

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
// Three temporary channels share the draw pass, with one cached mesh
// each while flowing. The permanent rills are part of the fixed terrain.
assert.equal(burns.length,6);
assert.ok([3,4,5].every(flowing));
assert.equal(uploads,ponds.length+3);
assert.equal(draws,100*(ponds.length+3));
updatePonds({dateEdits:1,day:232,minutes:0,weather:{lunarDay:232,wet:0,snowLoss:0,ice:0,temp:20,sky:[0,0]}});
assert.ok([3,4,5].every(i=>!flowing(i)));
draws=0;
for(let j=0;j<100;j++) pass(()=>true,()=>{draws++;});
const wet=ponds.filter(({i,depth})=>pondDrop(i)<depth).length;
assert.equal(uploads,ponds.length+3+wet);
assert.equal(draws,100*wet);
// Spring refills the ponds. The three channel meshes must be reused.
updatePonds({dateEdits:2,day:93,minutes:0,weather:{lunarDay:93,wet:1,snowLoss:0,ice:0,temp:9,sky:[1,1]}});
assert.ok(ponds.every(({i})=>pondDrop(i)===0));
draws=0;
pass(()=>true,()=>{draws++;});
assert.equal(uploads,2*ponds.length+3+wet);
assert.equal(draws,ponds.length+3);
console.log('Pond meshes, 101 stages per pond, coverage and caching passed.');
