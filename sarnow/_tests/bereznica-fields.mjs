import assert from 'node:assert/strict';
import {ground,canStand,terrain} from '../src/estate.js';
import {bereznicaPlots,fieldHay,fieldTracks,fieldViews,fieldTint,nearField,southernGlade} from '../src/bereznicaPlan.js';
import {southRoad,brookRide,pondDrive} from '../src/valleyPlan.js';
import {roadAt} from '../src/roadFollow.js';
import {outCentres} from '../src/outfarmPlan.js';
import {roads,villageLots} from '../src/grounds.js';
import {fringeCover} from '../src/forestPlan.js';
import {boardingPoints,coachSpan,carriagePoint} from '../src/carriage.js';
import {travel,eyeHeight} from '../src/travel.js';
import {pathIndex} from '../src/groundcover.js';
import {cropAt,fieldTile} from '../src/cultivation.js';

const area=points=>Math.abs(points.reduce((n,[x,z],i)=>{
  const [u,v]=points[(i+1)%points.length];
  return n+x*v-z*u;
},0)/2);
assert.deepEqual([area(nearField),area(southernGlade)],[58112.5,53235]);
assert.deepEqual(bereznicaPlots.map(p=>p.crop),['hay','oats','pasture','rye','clover','oats']);
const road=pathIndex();
for(const [i,outline] of [nearField,southernGlade].entries()){
  const plots=bereznicaPlots.slice(3*i,3*i+3);
  assert(Math.abs(plots.reduce((n,p)=>n+area(p.points),0)-area(outline))<.01);
  for(const {points,colour,crop} of plots){
    const x=points.reduce((t,p)=>t+p[0],0)/points.length,z=points.reduce((t,p)=>t+p[1],0)/points.length;
    assert.equal(fieldTint(x,z),colour);
    assert.equal(fringeCover(x,z),0);
    if(crop!=='hay' && crop!=='pasture'){
      assert(cropAt(x,z,road)>=0);
      assert(fieldTile(Math.floor(x/8),Math.floor(z/8),terrain,road).roots.length>0);
    }
  }
}
for(const lot of fieldHay)assert(villageLots.includes(lot)&&!canStand(lot[0],lot[1],true));
for(const {x,z} of fieldViews)assert(canStand(x,z,true)&&road(x,z));
for(const track of fieldTracks){
  assert(roads.includes(track));
  const [line]=track;
  for(const path of [line,line.slice().reverse()]){
    const [x,z]=path[0],[a,b]=path[1],d=Math.hypot(a-x,b-z),[tx,tz]=path.at(-1);
    const rider={x:x+3*(a-x)/d,z:z+3*(b-z)/d,mounted:true,y:ground(x,z)+eyeHeight(true)},motion={speed:16};
    rider.yaw=Math.atan2(a-x,z-b);
    for(let i=0;i<1200 && Math.hypot(rider.x-tx,rider.z-tz)>4;i++){
      travel(rider,.1,{f:1,mounted:true,galloping:true,followRoads:true},motion);
      assert(motion.road && !motion.wading && canStand(rider.x,rider.z,true));
    }
    assert(Math.hypot(rider.x-tx,rider.z-tz)<=4);
  }
}
// Test both sides of the carriage and the leading pair at the yard corner.
const stop=([x,z])=>boardingPoints.findIndex(s=>{
  const p=carriagePoint(s,1);
  return Math.hypot(p.x-x,p.z-z)<.01;
});
const [a,b]=coachSpan(stop(outCentres[2]),stop([fieldViews[1].x,fieldViews[1].z]));
for(const [start,end] of [[a,b],[b,a]]){
  const dir=Math.sign(end-start);
  for(let s=start;dir*(end-s)>0;){
    const {x,z,heading}=carriagePoint(s,dir);
    const gate=x<980;
    for(const ahead of gate?[-2,0,2,4,5.2]:[0])for(const side of [-1,0,1]){
      const u=x+Math.sin(heading)*ahead+Math.cos(heading)*side;
      const v=z-Math.cos(heading)*ahead+Math.sin(heading)*side;
      assert(canStand(u,v,true),'Blocked carriage at '+[x,z,u,v]);
    }
    s+=dir*(gate?.25:2);
  }
}
// The post carriage takes the broad pass round the spur. The old bridge
// remains available to a rider from either end of the new field road.
const joins=(line,point)=>line.some(([a,b])=>a===point[0] && b===point[1]);
for(const point of [pondDrive[0],pondDrive.at(-1),brookRide[0],fieldTracks[0][0].at(-1)])
  assert(joins(southRoad,point));
assert(joins(fieldTracks[0][0],brookRide.at(-1)));
const [from,to]=coachSpan(0,stop(outCentres[2]));
assert.deepEqual(coachSpan(stop(outCentres[2]),0),[to,from]);
let crest=-Infinity;
for(let s=from;s<to;s++){
  const {x,z,heading}=carriagePoint(s,1);
  if(x<1400)continue;
  assert(roadAt(x,z));
  for(const side of [-1,1])assert(canStand(x+side*Math.cos(heading),z+side*Math.sin(heading),true));
  const h=ground(x,z),q=carriagePoint(s-1,1);
  assert(Math.abs(h-ground(q.x,q.z))<.09,'Pass grade at '+[x,z]);
  if(Math.hypot(x-1880,z-195)<10)crest=Math.max(crest,h+348);
}
assert(Math.abs(crest-440)<.5,'Coach missed the 440 m pass');
console.log('Bereźnica field boundaries, field crops, gallops and coach gate passed.');
