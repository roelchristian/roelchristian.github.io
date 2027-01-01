import assert from 'node:assert/strict';
import {trees,terrain,treeWithin} from '../src/estate.js';
import {localMesh} from '../src/mesh.js';
import {eastLawn} from '../src/parkPlanting.js';
import {clearParkTree} from '../src/northClearance.js';
import {clearVista} from '../src/parkroads.js';
import {lakeGarden} from '../src/lakeGarden.js';
import {crossingGardens} from '../src/crossingGardens.js';
import {buildErlenGrove} from '../src/erlenGrove.js';

const old=[eastLawn(18,71),eastLawn(-51,108),[-124,719]];
const next=[eastLawn(21,62),eastLawn(-57.5,110),[-120,719]];
for(const [x,z] of old)assert(!clearParkTree(x,z),`Gravel clearance at ${x},${z}`);
for(const [x,z] of next)assert(clearParkTree(x,z,2.6,2),`Verge at ${x},${z}`);
if(process.env.FULL_PARK){
  const {buildPark}=await import('../src/park.js');
  buildPark();
  // The entrance wood, north-western wood, mill lane and approach.
  for(const [x,z] of [[-271,666],[-166,667],[-173,709],[-254,629],[-219,768],[-241,783],
    [-299,277],[-295,288],[-342,15],[-387,24],[-359,52],[-349,-54],[-322,19],[-146,-118]]){
    const retained=trees.filter(([a,b])=>Math.hypot(a-x,b-z)<1.65);
    assert.equal(retained.length,1,`Doubled trunk near ${x},${z}`);
  }
}else localMesh(()=>{lakeGarden(terrain,trees);crossingGardens();buildErlenGrove();});
for(const [x,z] of old)assert(!treeWithin(x,z,.5));
for(const [x,z] of next){
  assert(treeWithin(x,z,.01),`Missing replacement at ${x},${z}`);
  assert(!clearParkTree(x,z),'A second trunk must not occupy this site');
}
for(const [a,b,c,d] of [[-152,682,-102,680],[-153,709,-110,701]]){
  for(let i=1;i<40;i++){
    const x=a+(c-a)*i/40,z=b+(d-b)*i/40;
    assert(clearVista(x,z));
    assert(!treeWithin(x,z,2),`Brook view blocked at ${x},${z}`);
  }
}
assert(!clearVista(-146,693),'Retain the wooded interval');
console.log('Northern park road verges, tree spacing and both brook openings clear.');
