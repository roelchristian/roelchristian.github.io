import {e2Plan} from '../src/e2Plan.js';
import {palaceFloor} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {groundPlan} from '../src/palacePlan.js';
import {firstPlan} from '../src/palaceFirst.js';
import {atticPlan} from '../src/atticPlan.js';
import {storey} from '../src/palaceStairs.js';
import {palaceVisibility} from '../src/palaceRender.js';
import {buildPanes} from '../src/palaceInterior.js';
import {localMesh} from '../src/mesh.js';
import {shore,terrain} from '../src/estate.js';

// Each light has two triangles with four distinct UV corners. No reverse
// face, since the second layer would double the tint at the window.
const {data:{xyz,bytes,count}}=localMesh(buildPanes);
const lights=[groundPlan,firstPlan,atticPlan].flatMap(p=>[...p.windows,...p.outerDoors]);
lights.push(...e2Plan(false).windows,...e2Plan(true).windows);
assert.equal(count,lights.length*6);
let inserts=0;
const warmth=new Set();
for(let start=0;start<count;start+=6) {
  const uv=new Set();
  for(let j=start;j<start+6;j++) {
    assert.equal(bytes[j*20+19],66);
    const r=bytes[j*20+16], encoded=bytes[j*20+18]!==0;
    if(encoded) {
      assert.equal(r&127,bytes[start*20+16]&127);
      if(j===start && (r&64)) inserts++;
      warmth.add(r&63);
    }
    uv.add((encoded?(r>=128?255:0):r)+','+bytes[j*20+17]);
    assert(Number.isFinite(xyz[j*5+1]));
  }
  assert.deepEqual(uv,new Set(['0,0','255,0','255,255','0,255']));
}
assert.equal(inserts,48);
assert.ok(warmth.size>=6);
// Both floors remain visible across the library well.
for(const [eye,target] of [[1.69,7],[7,1.69]]) {
  const visible=palaceVisibility({x:-16,y:palaceFloor+eye,z:-5.4},()=>true);
  assert(visible({l:-16.2,r:-15.8,n:-5.6,f:-5.2,b:palaceFloor+target-.1,t:palaceFloor+target+.1}));
}
// From pillow height, follow a line between the two centre glazing bars
// over the brow of the lawn to open water beyond the spring.
const h=palaceFloor+storey+1.26,run=423;
for(let z=3;z<=run;z++) {
  const x=-59.19-(z+2.25)*.0043;
  assert(terrain(x,z)<h*(run-z)/(run+2.25),'Obstruction at '+[x,z]);
  if(z===run) assert(shore(x,z)<0);
}
console.log('Glazing, library sightlines and the lake prospect passed.');
