import assert from 'node:assert/strict';
import {boundary,treeLine,inWoods,clearCentre,woodedPatch} from '../src/forestPlan.js';
import {fields,meadows} from '../src/landPlan.js';
import {valleyLimit,forestRoads,toEdge,returnDistance,warning,woodView} from '../src/valleyPlan.js';
import {hitsTrunk,sapling,spacing} from '../src/woodland.js';
import {canStand,views} from '../src/estate.js';
import {areaTitle,matches} from '../src/map.js';
import {travel} from '../src/travel.js';

assert.equal(returnDistance,100);
// Check the rendered contours directly, including the indentation between
// the two western headlands. Neither the old square nor a circle will pass.
const widths=treeLine.map(([x,z])=>toEdge(x,z));
assert.ok(Math.min(...widths)>745 && Math.max(...widths)<1280);
assert.ok(Math.abs(widths.reduce((a,b)=>a+b)/widths.length-1000)<65);
for(const [x,z] of treeLine) assert.ok(Math.max(Math.abs(x),Math.abs(z))>clearCentre+20);
for(const [x,z] of boundary) {
  assert.ok(Math.max(Math.abs(x),Math.abs(z))<valleyLimit);
  assert.ok(Math.abs(toEdge(x,z))<1e-7);
}
assert.ok(toEdge(1600,-2950)>0 && toEdge(2350,-2950)<0);
assert.ok(inWoods(-1900,0) && !inWoods(0,-1900));
for(const poly of [...fields,...meadows]) for(const p of poly) assert.ok(!inWoods(...p));
for(const s of [-1,1]) for(const t of [-1,1]) {
  assert.ok(!canStand(s*valleyLimit,t*valleyLimit,true));
  for(const [u,v] of [[s*2600,t*900],[s*900,t*2600],[s*2190,t*2240]]) {
    let count=0;
    for(let i=0;i<18;i++) for(let j=0;j<18;j++) {
      const a=Math.floor(u/spacing)+i,b=Math.floor(v/spacing)+j;
      const tree=sapling(a,b);
      if(!tree) continue;
      count++;
      assert.ok(inWoods(tree.x,tree.z));
      assert.ok(woodedPatch(tree.x,tree.z,80));
      assert.deepEqual(tree,sapling(a,b));
      assert.ok(hitsTrunk(tree.x,tree.z,false) && !canStand(tree.x,tree.z,true));
    }
    assert.ok(count>260);
  }
}
assert.equal(warning(451),0);
assert.equal(warning(450),0);
assert.equal(warning(275),.5);
assert.equal(warning(100),1);
assert.equal(warning(0),1);
for(let i=101;i<=450;i++) assert.ok(warning(i)<warning(i-1));
assert.deepEqual(matches('forest ride'),[views.indexOf(woodView)]);
assert.equal(areaTitle(woodView,215),'Outer woods');
assert.equal(forestRoads.length,6);
for(const [line] of forestRoads) {
  assert.ok(toEdge(...line.at(-1))>0 && toEdge(...line.at(-1))<5);
  const [x,z]=line[1],[u,v]=line[2];
  const cam={x,z,yaw:Math.atan2(u-x,z-v),y:0},motion={};
  for(let i=0;i<830 && toEdge(cam.x,cam.z)>returnDistance;i++)
    travel(cam,.1,{mounted:true,f:1,galloping:true,followRoads:true,still:true},motion);
  assert.ok(toEdge(cam.x,cam.z)<=returnDistance,'Could not ride to the boundary from '+[x,z]);
}
console.log('Woodland coverage, trunk collisions, six forest rides and warning distances passed.');
