import assert from 'node:assert/strict';
import {buildBurialGround} from '../src/burialGround.js';
import {graves,rails,crossing,boundaryTrees,gate,calvary} from '../src/burialPlan.js';
import {canStand,views,terrain} from '../src/estate.js';
import {matches} from '../src/map.js';
import {localMesh} from '../src/mesh.js';
import {churchRoads} from '../src/villagePlan.js';
import {edgeRoads} from '../src/villageEdgesPlan.js';

const plots=graves.filter(g=>g.source!=='churchyard');
assert.equal(plots.filter(g=>g.source==='atlas').length,10);
assert.equal(plots.filter(g=>g.kind!=='turf').length,180);
assert.equal(graves.length-plots.length,13);
const index=views.findIndex(v=>v.label==='Burial ground');
assert.deepEqual(matches('churchyard'),[index]);
for(const word of ['cemetery','cmentarz']) assert.deepEqual(matches(word),[index,views.findIndex(v=>v.slug==='lisznia-parish')]);
const mesh=localMesh(()=>buildBurialGround(()=>{}));
assert.ok(mesh.data.count>0 && mesh.data.count/3<50000);
for(let i=0;i<mesh.data.count;i++)
  for(let k=0;k<3;k++) assert.ok(Number.isFinite(mesh.data.xyz[i*5+k]));
// From the gate, the 1 in 1864 is left (+z) of the 4. Its short
// leading stroke also starts left of the upright, not on its right.
const [cx,cz]=calvary,top=terrain(cx,cz)+1.17;
const date=[];
for(let i=0;i<mesh.data.count;i+=6) {
  const [x,y,z]=mesh.data.xyz.subarray(5*i,5*i+3);
  if(Math.abs(x-cx-.426)<.0002 && y<top+.01 && y>top-.16) date.push(z-cz);
}
// Rounded counters in the 8 and 6 must occupy their own stations.
assert(date.filter(z=>z>0 && z<.12).length>=24);
assert(date.filter(z=>z<0 && z>-.12).length>=12);
assert(date[0]>date[1] && date[1]>.17 && date.at(-1)<-.14);
for(const [i,g] of graves.entries()) {
  const {x,z,length,width}=g;
  assert.ok(!canStand(x,z) && !canStand(x,z-length+.28,true));
  for(const b of graves.slice(i+1)) {
    assert.ok(Math.abs(x-b.x)>(width+b.width)/2+.24 ||
      z<b.z-b.length-.2 || b.z<z-length-.2,'Room between plots '+i);
  }
  for(const [a,b] of boundaryTrees)
    assert.ok(Math.abs(x-a)>width/2+.6 || Math.abs(z-length/2+.18-b)>length/2+.6);
}
assert.ok(!canStand(...calvary));
for(const [x,z,u,v] of rails) assert.ok(!canStand((x+u)/2,(z+v)/2));
const main=edgeRoads.find(([p])=>p.at(-1)[0]===-838 && p.at(-1)[1]===-74)[0];
function clear(points) {
  for(let i=1;i<points.length;i++) {
    const [x,z]=points[i-1],[u,v]=points[i],n=Math.ceil(10*Math.hypot(x-u,z-v));
    for(let j=0;j<=n;j++) {
      const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
      assert.ok(canStand(a,b),'Blocked path at '+a+', '+b);
    }
  }
}
const {x,z,yaw}=views[index];
clear([[x,z],gate,...main.slice(1)]);
clear([[x,z],[x+12*Math.sin(yaw),z-12*Math.cos(yaw)]]);
clear(crossing);
for(const [path] of churchRoads) {
  // The west steps and door thresholds have their own access rules.
  for(const g of graves.filter(g=>g.source==='churchyard')) for(let j=1;j<path.length;j++){
    const [x,z]=path[j-1],[u,v]=path[j];
    for(let i=0;i<=100;i++)
      assert.ok(Math.hypot(x+(u-x)*i/100-g.x,z+(v-z)*i/100-g.z+g.length/2-.18)>1.7);
  }
}
console.log('Burial ground, historic positions, two churchyards, gate, paths and marked plots passed.');
