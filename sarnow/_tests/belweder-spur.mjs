import assert from 'node:assert/strict';
import {terrain,canStand} from '../src/estate.js';
import {watercourse,valleyChannels} from '../src/valleyWater.js';
import {hillStops} from '../src/hillWalk.js';

const height=(x,z)=>348+terrain(x,z);
assert.equal(height(1030,-30),534);
// The old summit is now the NE shoulder. Follow the additional ENE nose,
// the SW shoulder, the road cut in the pass and both outer branches.
for(const [x,z,target,tolerance] of [
  [770,-287,482,1],[848,-540,438,1],[1275,70,488,1],
  [1879,191,440,1],[2020,380,448,1],[1700,1370,437,1]
]) {
  const h=height(x,z);
  assert.ok(Math.abs(h-target)<tolerance,'Ridge at '+[x,z,h]);
}
// Both sides of the NE shoulder fall away from the summit. Check broad
// intervals so a local cut or rock beside the stair does not set the grade.
for(const line of [
  [[1030,-30],[900,-30],[800,-30],[700,-30],[600,-30],[500,-30],[400,-30]],
  [[1030,-30],[770,-287],[848,-540],[848,-700]],
  [[1030,-30],[1275,70],[1500,70],[1700,70],[1880,195]]
]) for(let i=1;i<line.length;i++) {
  const [x,z]=line[i-1],[a,b]=line[i],drop=height(x,z)-height(a,b);
  assert.ok(drop>0 && drop<.32*Math.hypot(a-x,b-z),'Broad slope at '+[a,b,drop]);
}
const brook=valleyChannels[2][0];
for(let i=2;i<brook.length;i++){
  const [a,b]=brook[i-1],[c,d]=brook[i];
  for(let j=0;j<100;j++){
    const x=a+(c-a)*j/100,z=b+(d-b)*j/100;
    assert.ok(terrain(x,z)<watercourse(x,z).level,'Brook at '+[x,z]);
  }
}
const {x,z}=hillStops['south-west-spur'];
assert.ok(canStand(x,z));

// Both renderers sample the same fixed-size path texture. No part of a
// walk may be clipped or project into the reserved castle inset.
import {hillSheet,hillRoads,inset} from '../src/hillWalk.js';
for(const [path,width] of hillRoads) for(const [u,v] of path) {
  const a=(u-hillSheet.x)/hillSheet.span+.5,b=(v-hillSheet.z)/hillSheet.span+.5;
  const pad=(width/2+2)/hillSheet.span;
  assert(Math.min(a,b,1-a,1-b)>pad,'Path outside texture at '+[u,v]);
  assert(a>inset.side+pad || b<1-inset.side-pad,'Inset overlap at '+[u,v]);
}
