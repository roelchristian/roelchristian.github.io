import assert from 'node:assert/strict';
import {trees,canStand} from '../src/estate.js';
import {localMesh} from '../src/mesh.js';
import {lowerWalk,clearVista} from '../src/parkroads.js';
import {park} from '../src/landPlan.js';
import {inside} from '../src/groundcover.js';
import {parkSeats} from '../src/parkSeats.js';
import {mill} from '../src/millPlan.js';
import {northTrees,northReady,buildNorthPlanting} from '../src/northPlanting.js';

const start=trees.length;
assert(!northReady);
const {data}=localMesh(buildNorthPlanting);
assert(northReady);
const stems=trees.slice(start);
assert.equal(stems.length,northTrees.length,'All surveyed trees fit the road and water margins');
assert(stems.length>=45 && stems.length<=60);
assert(data.count/3>0 && data.count/3<4200,'Keep the new stands within the mobile triangle allowance');
const {x:a,z:b}=parkSeats[0],dx=mill[0]-a,dz=mill[1]-b;
const shade=northTrees.filter(([x,z])=>x>=-350 && z<180 && z>-170);
assert.equal(shade.length,14);
for(const [i,[x,z,r,kind,crown]] of stems.entries()){
  assert.deepEqual([x,z,crown],[northTrees[i][0],northTrees[i][1],northTrees[i][4]]);
  assert(!kind && r>=.49 && crown>r,'Crown and stem registered for the walking map');
  assert(inside(park,x,z) && !clearVista(x,z));
  assert(!canStand(x,z) && !canStand(x,z,true));
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
  assert(Math.hypot(x-a-t*dx,z-b-t*dz)>crown+4,'Keep the mill meadow clear');
  for(const [u,v] of stems.slice(0,i))assert(Math.hypot(x-u,z-v)>=5.5);
}

// Measure coverage in plan at half-metre intervals, independent of sun angle.
let metres=0;
for(let i=1;i<lowerWalk.length;i++){
  const [x,z]=lowerWalk[i-1],u=lowerWalk[i][0]-x,v=lowerWalk[i][1]-z;
  const len=Math.hypot(u,v),n=Math.ceil(len*2);
  for(let j=0;j<n;j++){
    const p=x+u*(j+.5)/n,q=z+v*(j+.5)/n;
    if(shade.some(([a,b,,,radius])=>Math.hypot(p-a,q-b)<=radius))metres+=len/n;
  }
}
assert(metres>80 && metres<90,'Three separated stretches of new shade');
console.log('Northern planting:',stems.length,'trees,',data.count/3,'triangles,',metres.toFixed(1),'m of new cover');
