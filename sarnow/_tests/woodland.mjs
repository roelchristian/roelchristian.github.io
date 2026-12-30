import assert from 'node:assert/strict';
import {beltWidth,valleyCore,valleyLimit,forestRoads,toEdge,returnDistance,warning,woodView} from '../src/valleyPlan.js';
import {hitsTrunk,sapling,spacing} from '../src/woodland.js';
import {canStand,views} from '../src/estate.js';
import {areaTitle,matches} from '../src/map.js';
import {travel} from '../src/travel.js';

assert.equal(beltWidth,1000);
assert.equal(returnDistance,100);
for(const s of [-1,1]) for(const t of [-1,1]) {
  for(const d of [0,100,101,200,450,1000]) {
    const corner=valleyCore+(beltWidth-d)/Math.SQRT2;
    assert.ok(Math.abs(toEdge(s*corner,t*corner)-d)<1e-9);
    assert.equal(toEdge(s*(valleyLimit-d),t*500),d);
    assert.equal(toEdge(s*500,t*(valleyLimit-d)),d);
  }
  assert.ok(!canStand(s*valleyLimit,t*valleyLimit,true));
  for(const [u,v] of [[s*2600,t*900],[s*900,t*2600],[s*2550,t*2550]]) {
    let count=0;
    for(let i=0;i<18;i++) for(let j=0;j<18;j++) {
      const a=Math.floor(u/spacing)+i,b=Math.floor(v/spacing)+j;
      const tree=sapling(a,b);
      if(!tree) continue;
      count++;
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
  const [x,z]=line[1],[u,v]=line[2];
  const cam={x,z,yaw:Math.atan2(u-x,z-v),y:0},motion={};
  for(let i=0;i<830 && toEdge(cam.x,cam.z)>returnDistance;i++)
    travel(cam,.1,{mounted:true,f:1,galloping:true,followRoads:true,still:true},motion);
  assert.ok(toEdge(cam.x,cam.z)<=returnDistance,'Could not ride to the boundary from '+[x,z]);
}
console.log('Woodland coverage, trunk collisions, six forest rides and warning distances passed.');
