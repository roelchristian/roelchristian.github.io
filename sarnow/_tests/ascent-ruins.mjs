import assert from 'node:assert/strict';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {buildHill} from '../src/hillLandscape.js';
import {hillRoads,blockedByRock,ascentSites} from '../src/hillWalk.js';
import {BELWEDER} from '../src/hillPlan.js';
import {canStand} from '../src/estate.js';

const cells=collectExteriors(()=>{
  const {count,bytes,xyz}=localMesh(()=>buildHill(()=>{})).data;
  // Check loose stones as well as the solid ledges tested by belweder.mjs.
  for(let i=0;i<count;i++)if(bytes[20*i+19]===248)
    assert(Math.hypot(xyz[5*i]-BELWEDER.x,xyz[5*i+2]-BELWEDER.z)>25);
});
assert.equal(ascentSites.length,5);
assert.deepEqual(ascentSites.filter(s=>s.names).map(s=>s.names[1]),['Brama Dolna','Źródło Zamkowe','Przedzamcze']);
for(const {rects} of ascentSites)for(const {x,z} of rects){
  assert(blockedByRock(x,z,false));
  assert(!canStand(x,z,true));
}
for(const cell of cells) for(const build of [...cell.parts,...cell.finish])localMesh(build);
for(const [path,width] of hillRoads){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z;
    const n=Math.ceil(Math.hypot(dx,dz)*4);
    for(let k=0;k<n;k++) {
      const a=x+dx*k/n,b=z+dz*k/n;
      for(const {rects,x0,z0,x1,z1} of ascentSites) {
        if(a<x0||a>x1||b<z0||b>z1)continue;
        for(const r of rects){
          const u=a-r.x,v=b-r.z;
          const gap=Math.hypot(Math.max(0,Math.abs(u*r.c+v*r.s)-r.w),Math.max(0,Math.abs(v*r.c-u*r.s)-r.d));
          assert(gap>width/2+.19,`Stone on the path at ${a}, ${b}`);
        }
      }
    }
  }
}
