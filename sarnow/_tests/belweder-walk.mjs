import assert from 'node:assert/strict';
import {canStand,ground,terrain,retreatViews,trees} from '../src/estate.js';
import {southernPromenade,woodlandWalk,bridgePoint,bridleway,spurWalks,hillFootpath} from '../src/hillPlan.js';
import {southRoad} from '../src/valleyPlan.js';
import {hillRoads} from '../src/hillWalk.js';
import {surveyProspects,towerProspects,sightTargets} from '../src/belwederProspects.js';
import {buildPark} from '../src/park.js';
surveyProspects(terrain);
if(process.argv.includes('--scene'))buildPark();
console.log('Trees',trees.length);
for(const [name,p] of Object.entries(towerProspects)){
 const {x,z}=p,[a,b,h]=sightTargets[name],eye=ground(x,z)+1.68;
 let clearance=Infinity;
 for(let i=1;i<980;i++) {
   const t=i/1000;
   clearance=Math.min(clearance,eye+(h-eye)*t-terrain(x+(a-x)*t,z+(b-z)*t));
 }
 console.log(name,x,z,canStand(x,z),clearance);
 assert(clearance>0 && canStand(x,z),name);
}
let failures=0;
for(const line of [southernPromenade,woodlandWalk,...spurWalks]){
 assert(hillRoads.some(([path])=>path===line));
 let length=0,blocked=0,max=0;
 for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[a,b]=line[i],d=Math.hypot(a-x,b-z),n=Math.ceil(d*3);
   length+=d;
   for(let j=0;j<n;j++){
    const u=x+(a-x)*j/n,v=z+(b-z)*j/n;
    if(!canStand(u,v)&&blocked++<4)console.log('blocked',u,v);
    max=Math.max(max,Math.abs(ground(u,v)-ground(u+(a-x)/n,v+(b-z)/n))*n/d);
   }
 }
 assert(max<.28,`Excess grade ${max}`);
 console.log({length,blocked,max});failures+=blocked;
}
for(const v of retreatViews)assert(canStand(v.x,v.z),v.label);
assert(!canStand(...bridgePoint(2),true));
assert.deepEqual(woodlandWalk[0],southernPromenade.at(-1));
assert(bridleway.some(([x,z])=>x===woodlandWalk.at(-1)[0]&&z===woodlandWalk.at(-1)[1]));
assert.equal(failures,0);
const [saddle,eastern,western]=spurWalks;
assert.deepEqual(saddle.at(-1),eastern[0]);
assert(hillFootpath.some(([x,z])=>x===eastern[0][0]&&z===eastern[0][1]));
for(const [[a,b]] of [saddle,western])
  assert(bridleway.some(([x,z])=>a===x&&b===z));
assert(southRoad.some(([x,z])=>x===eastern.at(-1)[0]&&z===eastern.at(-1)[1]));
