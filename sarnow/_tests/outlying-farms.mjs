import assert from 'node:assert/strict';
import {canStand,ground} from '../src/estate.js';
import {roads,villageLots,fences} from '../src/grounds.js';
import {countryLots,countryTracks,countryRails,outRoads} from '../src/outfarmPlan.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {buildFarmCountry} from '../src/farmCountry.js';
import {planRoute} from '../src/mapRoutes.js';
import {travel,eyeHeight} from '../src/travel.js';

let cells;
const {data}=localMesh(()=>{cells=collectExteriors(buildFarmCountry);});
console.log(data.count/3,'static triangles');
assert(data.count/3<23000);
for(const cell of cells) localMesh(()=>{for(const part of [...cell.parts,...cell.finish]) part();});
for(const rail of countryRails) assert(fences.includes(rail));
for(const lot of countryLots) assert(villageLots.includes(lot) && !canStand(lot[0],lot[1],true),lot);
for(const [x,z,side] of [[-820,783,-1],[945,-1504,-1],[-435,1571,1],[-1319,-822,-1]]) {
  for(let i=-1;i<=5;i+=.15) for(const u of [-.7,0,.7])
    assert(canStand(x+u,z+i*side),[x+u,z+i*side]);
  assert(cells.some(c=>c.l<x && c.r>x && c.n<z && c.f>z));
}
const routes=[0,3,4,5].map(i=>outRoads[i]);
for(const track of [...routes,...countryTracks]) {
  assert(roads.includes(track));
  const [line,width]=track;
  let peak=0,loc;
  for(let j=1;j<line.length;j++) {
    const [x,z]=line[j-1],[u,v]=line[j],d=Math.hypot(u-x,v-z),n=Math.ceil(d*5);
    let last=ground(x,z);
    for(let i=1;i<=n;i++) {
      const X=x+(u-x)*i/n,Z=z+(v-z)*i/n,h=ground(X,Z);
      if(Math.abs(h-last)*n/d>peak) {peak=Math.abs(h-last)*n/d;loc=[X,Z];}
      last=h;
      for(const t of [-.64,0,.64]) assert(canStand(X+t*(v-z)/d,Z-t*(u-x)/d,true),[X,Z,t]);
    }
  }
  assert(peak<.15,loc);
}
for(const [route] of routes) {
  const camera=([x,z],mounted)=>({x,z,mounted,y:ground(x,z)+eyeHeight(mounted)});
  for(const path of [route,route.slice().reverse()]) {
    const [x,z]=path[0],[a,b]=path[1],d=Math.hypot(a-x,b-z),[tx,tz]=path.at(-1);
    for(const ride of [false,true]) {
      const plan=planRoute(camera(path[0],ride),camera(path.at(-1),ride));
      assert(!plan.via && plan.points.length>2);
    }
    const rider=camera([x+5*(a-x)/d,z+5*(b-z)/d],true),motion={speed:16};
    rider.yaw=Math.atan2(a-x,z-b);
    for(let i=0;i<1200 && Math.hypot(rider.x-tx,rider.z-tz)>4;i++) {
      travel(rider,.1,{f:1,mounted:true,galloping:true,followRoads:true},motion);
      assert(motion.road && !motion.wading && canStand(rider.x,rider.z,true));
    }
    assert(Math.hypot(rider.x-tx,rider.z-tz)<=4);
  }
}
