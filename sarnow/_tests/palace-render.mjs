import {palaceFloor} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {palaceGeometry,palaceLayout} from '../src/palaceGeometry.js';
import {palaceVisibility} from '../src/palaceRender.js';
import {palaceDoors} from '../src/palaceDoors.js';
import {stairWells,storey} from '../src/palaceStairs.js';

const box=(x,y,z)=>({l:x-.1,r:x+.1,b:y-.1,t:y+.1,n:z-.1,f:z+.1});
const see=(x,y,z)=>palaceVisibility({x,y,z},()=>true);
const lower=palaceFloor+1.69,upper=lower+storey;
for(const y of [lower,upper]) {
  // Through the central arches into the entrance hall, and then behind
  // the partition beside them. A partly visible object must survive.
  assert(see(0,y,-8)(box(0,y,-14)));
  assert(!see(2,y,-8)(box(2,y,-14)));
  assert(see(2,y,-8)({...box(2,y,-14),l:-2}));
}
assert(!see(0,lower,-8)(box(0,upper,-8)));
assert(!see(0,upper,-8)(box(0,lower,-8)));
for(const [a,b,c,d] of stairWells) {
  const x=(b+d)/2,z=-11-(a+c)/2;
  assert(see(x,lower,z)(box(x,upper,z)));
  assert(see(x,upper,z)(box(x,lower,z)));
}
let count=0;
const draw=palaceDoors(()=>{},()=>count++);
draw(0,-8,false,0,()=>false);
assert.equal(count,0);
draw(0,-8,true,storey,()=>true);
assert(count>0);
assert.equal(palaceLayout(),palaceLayout());
const {parts,lights}=palaceGeometry();
assert.equal(lights.length,1024*1792*4);
assert(parts.length>1);
for(const {data,runs} of parts) {
  assert(data.bytes.byteLength<1.5*1024**2);
  const xyz=new Float32Array(data.bytes.buffer);
  let next=0;
  for(const run of runs) {
    assert.equal(run.start,next);
    assert.equal(run.end%3,0);
    next=run.end;
    for(let j=5*run.start;j<5*run.end;j+=5) {
      assert(run.l<=xyz[j] && xyz[j]<=run.r);
      assert(run.b<=xyz[j+1] && xyz[j+1]<=run.t);
      assert(run.n<=xyz[j+2] && xyz[j+2]<=run.f);
    }
  }
  assert.equal(next,data.count);
}
console.log('Palace sightlines, entrances, stairs, doors and staged geometry passed.');
