import assert from 'node:assert/strict';
import {face} from '../src/palace.js';
import {buildRoofs} from '../src/palaceRoofs.js';
import {palaceFloor} from '../src/palaceThresholds.js';
import {atticRise} from '../src/backStairPlan.js';
import {storey} from '../src/palaceStairs.js';
import {libraryRoofLayer,visibleFromPalace} from '../src/courtPlan.js';
import {sceneBlocks,localMesh} from '../src/mesh.js';

const roofs=()=>buildRoofs(face);
const blocks=sceneBlocks(roofs);
const apron=blocks.filter(block=>block.layer===libraryRoofLayer);
assert.equal(apron.length,1);
assert.equal(blocks.reduce((n,b)=>n+b.data.count,0),localMesh(roofs).data.count);
// Include triangles spanning the well whose vertices are all outside it.
const inside=[[-47.9,-20.9],[palaceFloor+atticRise,palaceFloor+atticRise+2.85],[-11.4,-.10]];
const cuts=blocks.filter(({data:{xyz,count}})=>{
  for(let i=0;i<count*5;i+=15) {
    if(inside.every(([lo,hi],k)=>Math.min(xyz[i+k],xyz[i+k+5],xyz[i+k+10])<hi &&
      Math.max(xyz[i+k],xyz[i+k+5],xyz[i+k+10])>lo))return true;
  }
  return false;
});
assert.deepEqual(cuts,apron);
for(const [x,z,palaceRise] of [[-24.38,-4.9,storey],[-44.4,-3,(atticRise+storey)/2],
  [-34.4,-10,atticRise],[-46.9,-8,atticRise]]) {
  const visible=blocks.filter(b=>visibleFromPalace(b,{x,z,palaceRise}));
  assert.equal(visible.length,blocks.length-1);
  assert.ok(!visible.includes(apron[0]));
}
for(const [x,z,palaceRise] of [[-34,-4,0],[-34,-12,storey],[-55,-6,storey],[34,-4,storey]])
  assert.ok(visibleFromPalace(apron[0],{x,z,palaceRise}));
assert.ok(visibleFromPalace(apron[0]));
