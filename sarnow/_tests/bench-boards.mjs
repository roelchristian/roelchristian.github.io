import assert from 'node:assert/strict';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {buildParkSeats,buildCircuitSeats,allParkSeats} from '../src/parkSeats.js';
import {buildNorthShelter,northShelter} from '../src/northShelter.js';
import {buildParkAmenities} from '../src/parkAmenities.js';

const ground=(x,z)=>.024*x-.017*z;
function check(draw){
  const {data}=localMesh(draw);
  for(let i=0;i<data.count;i++)for(let j=0;j<3;j++)
    assert(Number.isFinite(data.xyz[5*i+j]));
  return data;
}
let cells;
check(()=>{cells=collectExteriors(()=>{
  buildParkSeats(ground);
  buildCircuitSeats(ground);
  buildNorthShelter(ground);
  buildParkAmenities(ground);
});});
let count=0;
for(const cell of cells){
  check(()=>cell.parts.forEach(draw=>draw()));
  if(cell.l<=northShelter.x && northShelter.x<=cell.r && cell.n<=northShelter.z && northShelter.z<=cell.f)continue;
  for(const draw of cell.finish){
    const grain=check(draw);
    assert(grain.count>0 && grain.count<=9*18*3);
    assert.deepEqual(grain.bytes,check(draw).bytes);
    count++;
  }
}
assert(count>=allParkSeats.length+4);
console.log(count,'repeatable close-up bench finishes');
