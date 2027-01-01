import assert from 'node:assert/strict';
import {drawNorthCanopy,northernCanopy} from '../src/map.js';
import {trees} from '../src/estate.js';
import {buildNorthPlanting,northReady,northTrees} from '../src/northPlanting.js';
import {localMesh} from '../src/mesh.js';

// Both views use the same projected points. The miniature suppresses
// the smallest marks earlier, and neither draws a tree beyond its crown.
const first=northTrees[0],second=northTrees[1];
function draw(mini,scale,x=first[0],z=first[1],size=160){
  const arcs=[];
  let fills=0;
  const ctx={globalAlpha:1,beginPath(){},save(){},restore(){},moveTo(){},
    arc(a,b,r){arcs.push([a,b,r]);},fill(){fills++;}};
  const live=drawNorthCanopy(ctx,{x,z,scale},size,size,mini,'#cee7d0');
  assert.equal(fills,arcs.length?1:0);
  return {arcs,live};
}
assert(!northReady);
for(const mini of [false,true]){
  const {arcs,live}=draw(mini,2);
  assert.equal(live,false);
  assert(arcs.some(([a,b,r])=>a===0 && b===0 && r===first[4]*2));
  assert(arcs.some(([a,b])=>a===(first[1]-second[1])*2 && b===(second[0]-first[0])*2));
  assert.equal(draw(mini,.03).arcs.length,0);
  assert.equal(draw(mini,1,1900,1000).arcs.length,0);
}
// Reject one tree in a simulated later road revision. Even on the estate
// overview its mark must disappear once the live survey is complete.
trees.push([-240,162,.8,'fixture'],[-236,162,.64,true],[-238,164,.4,undefined,3.84]);
localMesh(()=>buildNorthPlanting({put(){},clear:(x,z)=>x!==first[0]||z!==first[1]}));
assert(northReady);
for(const mini of [false,true]){
  const {arcs,live}=draw(mini,2);
  assert(live);
  assert(!arcs.some(([a,b])=>!a && !b));
  assert(!arcs.some(([a,b])=>!a && Math.abs(b)===4));
  assert(arcs.some(([a,b,r])=>a===-4 && b===0 && r===7.68));
  assert(arcs.some(([a,b,r])=>a===10 && b===-14 && r===second[4]*2));
  assert(!draw(mini,.1).arcs.some(([a,b])=>!a && !b));
  assert(draw(mini,2,-238,164+6,10).arcs.some(([a,b,r])=>a===12 && b===0 && r===7.68));
}
assert(!draw(true,.13).live && draw(false,.13).live);
const table=northernCanopy(trees),near=[];
table(-238,162,12,12,row=>near.push(row));
assert(near.length>0&&near.length<trees.length);
assert(near.every(row=>!row[3] && row[0]<-190));
assert.equal(northernCanopy(Array(4097).fill([-238,162,.8])),null);
console.log('Northern crowns aligned in both maps, including recovery, clearance changes and clipping.');
