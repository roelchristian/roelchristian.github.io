import assert from 'node:assert/strict';
import {canStand,ground,terrain} from '../src/estate.js';
import {privies,privyDatum} from '../src/privyPlan.js';
import {buildPrivies} from '../src/privies.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {batches,localMesh} from '../src/mesh.js';

assert.equal(privies.length,3);
for(const p of privies) {
  const {x,z,w,d,bays,rects}=p;
  const front=x+w/2, back=x-w/2;
  for(const [u,v] of rects) assert(!canStand(u,v),p.label+' solid');
  for(const m of bays) {
    assert(!canStand(x,m,true),p.label+' excludes horses');
    assert(!canStand(back,m),p.label+' rear closed');
    for(let u=front+.8;u>=back+1.06;u-=.075) {
      assert(canStand(u,m),p.label+' door '+m+' at '+u);
      if(u<=front) assert.equal(ground(u,m),privyDatum(p,terrain));
    }
    assert(Math.abs(ground(front,m)-ground(front+.15,m))<.18);
  }
  // Walk through the screened passage, around the end, and back along
  // the full row of maintenance hatches without using a portal.
  for(let v=z-d/2-1;v<=z+d/2+1;v+=.08) {
    assert(canStand(front+.8,v),p.label+' front '+v);
    assert(canStand(back-.75,v),p.label+' rear '+v);
  }
  for(let u=back-.75;u<front+2.25;u+=.08)
    assert(canStand(u,z-d/2-1),p.label+' return '+u);
}
function finite(data) {
  const {bytes,xyz,count}=data;
  assert(count>0 && count%3===0);
  for(let i=0;i<count;i++) {
    assert(Number.isFinite(xyz[i*5]+xyz[i*5+1]+xyz[i*5+2]));
    assert(bytes[i*20+12]||bytes[i*20+13]||bytes[i*20+14]);
  }
}
const cells=collectExteriors(()=>buildPrivies(terrain));
assert.equal(cells.length,3);
for(const {data} of batches.values()) finite(data);
for(const c of cells) for(const group of [c.parts,c.finish])
  finite(localMesh(()=>group.forEach(build=>build())).data);
