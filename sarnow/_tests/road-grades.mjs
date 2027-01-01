import {entryZ,lowerZ} from '../src/towerWalkPlan.js';
import assert from 'node:assert/strict';
import {buildPark} from '../src/park.js';
import {ground,terrain,canStand} from '../src/estate.js';
import {approachRoads} from '../src/approach.js';
import {roads,stableApproach,cartRoad,seeBranch,coalLane} from '../src/grounds.js';
import {lakeCircuit,millRoad,timberApproach,southLane,farmLane,orchardRoad,southWalk,millWalk,leatWalk,seeTurn,serviceTurn,limeDrive} from '../src/parkroads.js';
import {fieldLane,timberRoad,southRoad,brookRide} from '../src/valleyPlan.js';
import {highRoad} from '../src/villagePlan.js';
import {outRoads} from '../src/outfarmPlan.js';
import {travel,eyeHeight} from '../src/travel.js';

buildPark();
// Tree and fixture collisions are registered only when the park is built.
// Sample three lines across the gravel between the stair cheeks and both arbours.
for(const side of [-1,1]){
  for(let z=entryZ;z<232;z+=.25)for(const d of [-1.8,0,1.8])
    assert(canStand(140*side+d,z),'Tower walk blocked at '+[140*side+d,z]);
  for(let x=84;x<=140;x+=.25)
    assert(canStand(side*x,lowerZ),'Arbour link blocked at '+[side*x,lowerZ]);
}
const cart=approachRoads[4][0];
assert.deepEqual(cart[0],highRoad.at(-2));
assert.deepEqual(southLane.at(-1),southRoad[0]);
assert.deepEqual(timberApproach[0],timberRoad[0]);
for(const i of [1,6]) assert.ok(southRoad.some(([x,z])=>x===outRoads[i][0][0][0] && z===outRoads[i][0][0][1]));
// One cart road across the eastern strip. Two nearly coincident traces
// used to give a separate turn into each of the farm gateways.
// Follow the public road outside the new park, excluding its separate
// interior carriage circuit and the farm tracks beyond the road.
for(const [x,centre] of [[-420,-366],[-290,-457],[-80,-497],[112,-481]]) {
  let crossings=0;
  for(const [line,w] of roads) if(w>=3) for(let i=1;i<line.length;i++) {
    const [a,b]=line[i-1],[c,d]=line[i];
    if((a<=x)===(c<=x)) continue;
    const z=b+(d-b)*(x-a)/(c-a);
    if(Math.abs(z-centre)<40) crossings++;
  }
  assert.equal(crossings,1);
}

function route(points) {
  const stations=[0];
  for(let i=1;i<points.length;i++) {
    const [x,z]=points[i],[u,v]=points[i-1];
    stations.push(stations.at(-1)+Math.hypot(x-u,z-v));
  }
  function at(d) {
    const i=stations.findIndex(s=>s>d);
    const t=(d-stations[i-1])/(stations[i]-stations[i-1]);
    const [a,b]=points[i-1],[x,z]=points[i];
    return [a+(x-a)*t,b+(z-b)*t];
  }
  return {at,length:stations.at(-1)};
}
// A carriage length plus a team. This includes the actual bridge decks.
for(const [points,limit] of [[lakeCircuit,.12],[millRoad,.125],[timberApproach,.10],
  [southWalk,.145],[leatWalk,.13],[millWalk,.105],[timberRoad,.105],
  [southLane,.115],[southRoad,.125],[brookRide,.125],[fieldLane,.10],[cart,.12],
  ...[1,2,5,6].map(i=>[outRoads[i][0],.125])]) {
  const {at,length}=route(points);
  for(let d=0;d+12<length;d++) {
    const grade=Math.abs(ground(...at(d+12))-ground(...at(d)))/12;
    assert.ok(grade<limit,'Grade '+grade+' at '+at(d));
  }
}
// The Seehaus turns off once before the stable road, with coal deliveries off the side drive.
assert.deepEqual(seeBranch[0],seeTurn);
assert.ok(seeBranch.includes(coalLane[0]));
assert.deepEqual(limeDrive.at(-1),serviceTurn);
assert.ok(!roads.some(([line])=>line.some(([x,z])=>Math.hypot(x+138,z+182)<6)));

// The stable approach meets the cart road by the orchard. Test the
// turn through the paddock gate after the park's trees have been placed.
assert.deepEqual(stableApproach.at(-1),orchardRoad.at(-1));
const lead=roads.find(([[[x,z]],w])=>x===94 && z===-75 && w===2);
assert.ok(lead);
for(const points of [stableApproach,cartRoad,farmLane,lead[0]]) {
  const {at,length}=route(points);
  for(let d=0;d<length;d+=.5) {
    assert.ok(canStand(...at(d),true),'Blocked stable access at '+at(d));
    if(d+12<length) assert.ok(Math.abs(ground(...at(d+12))-ground(...at(d)))<1.32,'Stable grade at '+at(d));
  }
}
// Check both bridge axes and the descent on the ground used by riders.
for(const points of [southWalk,millWalk,leatWalk,seeBranch,coalLane]) {
  const {at,length}=route(points);
  for(let d=0;d<length;d+=.5) assert.ok(canStand(...at(d),true),'Blocked at '+at(d));
}
assert.ok(Math.abs(ground(0,286)-ground(0,290))<.1);
for(let z=284;z<=300;z++) {
  assert.ok(Math.abs(ground(0,z+12)-ground(0,z))<1.35);
  assert.ok(Math.abs(terrain(-2,z)-terrain(2,z))<.24);
}
// Compare the two sides as well as the centreline of the 5.4 m ride.
{
  const {at,length}=route(timberRoad);
  for(let d=1;d<length-1;d++) {
    const [x,z]=at(d),[a,b]=at(d+1);
    const u=(b-z)*2.16,v=(a-x)*2.16;
    const drop=Math.abs(terrain(x+u,z-v)-terrain(x-u,z+v));
    assert.ok(drop<.26,'Timber road crossfall at '+[x,z]);
  }
}
// Gallop through both joins of XVI with II, across the brook and past
// both farm turnings. Commence just clear of the initial junction.
const south=[...southLane,...southRoad.slice(1,southRoad.findIndex(([x,z])=>x===2030 && z===1178))];
const timber=[...timberApproach.slice().reverse(),...timberRoad.slice(1,40)];
for(const points of [south,brookRide,timber,cart,fieldLane,millRoad]) for(const dir of [1,-1]) {
  const {at,length}=route(dir===1?points:points.slice().reverse());
  const [x,z]=at(6),[u,v]=at(7);
  const camera={x,z,y:ground(x,z)+eyeHeight(true),yaw:Math.atan2(u-x,z-v)},motion={speed:16};
  // The rider collects before a sharp bend. Integrate the commanded
  // stride, keeping the same lateral tolerance and requiring arrival.
  let d=6;
  for(let tick=0;tick<length && d<length-5;tick++) {
    const start=motion.speed;
    travel(camera,.1,{f:1,mounted:true,galloping:true,followRoads:true},motion);
    d+=.05*(start+motion.speed);
    const [a,b]=at(d);
    assert.ok(motion.road && !motion.wading && Math.hypot(a-camera.x,b-camera.z)<3,
      'Left road at '+[a,b]+' for '+[camera.x,camera.z]);
  }
  assert.ok(d>=length-5,'Stopped short of the junction');
}
console.log('Cart road, grades, farm connections and two-way gallops passed.');
