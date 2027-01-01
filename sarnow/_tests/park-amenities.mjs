import assert from 'node:assert/strict';
import {parkFixtures,parkAmenityBlocked,parkSheltered,coveSteps,buildParkAmenities} from '../src/parkAmenities.js';
import {highWalk,woodReturn,meadowWalk,fruitWalk,ponyRide,alderLink} from '../src/parkWalks.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {localMesh} from '../src/mesh.js';

for(const f of parkFixtures) {
  const {x,z,c,s,kind}=f;
  if(kind==='shelter'){
    assert(!parkAmenityBlocked(x,z));
    assert(parkAmenityBlocked(x,z,true));
    assert(parkSheltered({x,z}));
    assert(!parkSheltered({x,z,aerial:true}));
    assert(parkAmenityBlocked(x-s*.82,z+c*.82));
    assert(!parkAmenityBlocked(x+s,z-c));
  }else assert(parkAmenityBlocked(x,z),kind);
}
for(const path of [highWalk,woodReturn,meadowWalk,fruitWalk,ponyRide,alderLink])
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i];
    for(let j=0;j<10;j++)assert(!parkAmenityBlocked(x+(u-x)*j/10,z+(v-z)*j/10,path===ponyRide));
  }
const g=(x,z)=>z>620&&z<635?.62+.16*(z-627.75):18+.036*x;
let y=.62;
for(let i=0;i<6;i++){
  const step=coveSteps(190,627.75+(i+.5)*.82,g);
  assert(step>y&&step-y<.18);
  y=step;
}
assert.equal(coveSteps(190,627.75,g),null);
assert.equal(coveSteps(190,633,g),null);
assert.equal(coveSteps(188.6,630,g),null);
assert(Math.abs(y-g(190,632.67)-.052)<1e-6);
function validate({data:{count,xyz}}){
  for(let i=0;i<count;i++)for(let j=0;j<3;j++)assert(Number.isFinite(xyz[i*5+j]));
  return count/3;
}
let cells;
const base=localMesh(()=>{cells=collectExteriors(()=>{buildParkAmenities(g);});});
assert(validate(base)<4500);
assert(cells.length>3);
for(const cell of cells){
  const block=localMesh(()=>cell.parts.forEach(draw=>draw()));
  assert(validate(block)>0);
}
