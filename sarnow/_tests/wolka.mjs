import assert from 'node:assert/strict';
import {landRoads,landViews,woodSeats,woodStacks,crossSite,postSite} from '../src/landPlan.js';
import {terrain,canStand,views} from '../src/estate.js';
import {roads} from '../src/grounds.js';
import {buildValleyLand} from '../src/valleyLand.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {matches} from '../src/map.js';
const cells=collectExteriors(()=>localMesh(buildValleyLand));
assert(cells.some(c=>c.l< -225 && c.r> -225 && c.n<1098 && c.f>1098));
assert.equal(matches('drwali').length,1);
assert.deepEqual(matches('wolka').map(i=>views[i].label),['Wólka Sarnowska','Wólka butter room','Wólka dairy pasture']);
for(const p of [...woodSeats,...woodStacks,crossSite,postSite]) assert(!canStand(...p));
for(let v=1089;v<1097.7;v+=.15) assert(canStand(-225,v));
const {x,z}=landViews.find(v=>v.label==='Woodcutters’ shelter');
assert(canStand(x,z,true));
for(const route of landRoads.slice(1)) {
  const [line,w]=route;
  assert(roads.includes(route));
  for(const end of [line[0],line.at(-1)]) {
    if(end[1]===1094) continue;
    assert(roads.some(([p])=>p!==line&&p.some(([x,z])=>Math.hypot(x-end[0],z-end[1])<.01)));
  }
  for(let i=1;i<line.length;i++) {
    const [x,z]=line[i-1],[a,b]=line[i],d=Math.hypot(a-x,b-z),n=Math.ceil(d*3);
    let y=terrain(x,z);
    for(let j=1;j<=n;j++) {
      const u=x+(a-x)*j/n,v=z+(b-z)*j/n,h=terrain(u,v);
      assert(Math.abs(h-y)*n/d<(w>3?.12:.17));
      y=h;
      for(const r of [-.7,0,.7]) assert(canStand(u-r*(b-z)/d,v+r*(a-x)/d,true));
    }
  }
}
