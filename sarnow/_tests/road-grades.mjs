import assert from 'node:assert/strict';
import {buildPark} from '../src/park.js';
import {ground} from '../src/estate.js';
import {approachRoads} from '../src/approach.js';
import {roads} from '../src/grounds.js';
import {lakeCircuit,millRoad,timberApproach,southLane} from '../src/parkroads.js';
import {fieldLane,timberRoad,southRoad} from '../src/valleyPlan.js';
import {highRoad} from '../src/villagePlan.js';
import {outRoads} from '../src/outfarmPlan.js';
import {travel,eyeHeight} from '../src/travel.js';

buildPark();
const cart=approachRoads[4][0];
assert.deepEqual(cart[0],highRoad.at(-2));
assert.deepEqual(southLane.at(-1),southRoad[0]);
assert.deepEqual(timberApproach[0],timberRoad[0]);
for(const i of [1,6]) assert.ok(southRoad.some(([x,z])=>x===outRoads[i][0][0][0] && z===outRoads[i][0][0][1]));
// One cart road across the eastern strip. Two nearly coincident traces
// used to give a separate turn into each of the farm gateways.
for(const x of [-420,-290,-80,112]) {
  let crossings=0;
  for(const [line,w] of roads) if(w>=3) for(let i=1;i<line.length;i++) {
    const [a,b]=line[i-1],[c,d]=line[i];
    if((a<=x)===(c<=x)) continue;
    const z=b+(d-b)*(x-a)/(c-a);
    if(z>-410 && z< -305) crossings++;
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
  [southLane,.115],[southRoad,.125],[fieldLane,.10],[cart,.12],
  ...[1,2,5,6].map(i=>[outRoads[i][0],.125])]) {
  const {at,length}=route(points);
  for(let d=0;d+12<length;d++) {
    const grade=Math.abs(ground(...at(d+12))-ground(...at(d)))/12;
    assert.ok(grade<limit,'Grade '+grade+' at '+at(d));
  }
}
// Gallop through both joins of XVI with II, across the brook and past
// both farm turnings. Commence just clear of the initial junction.
const south=[...southLane,...southRoad.slice(1,southRoad.findIndex(([x])=>x>1650))];
const timber=[...timberApproach.slice().reverse(),...timberRoad.slice(1,40)];
for(const points of [south,timber,cart,fieldLane,millRoad]) for(const dir of [1,-1]) {
  const {at,length}=route(dir===1?points:points.slice().reverse());
  const [x,z]=at(6),[u,v]=at(7);
  const camera={x,z,y:ground(x,z)+eyeHeight(true),yaw:Math.atan2(u-x,z-v)},motion={speed:16};
  for(let d=7.6;d<length-5;d+=1.6) {
    travel(camera,.1,{f:1,mounted:true,galloping:true,followRoads:true},motion);
    const [a,b]=at(d);
    assert.ok(motion.road && !motion.wading && Math.hypot(a-camera.x,b-camera.z)<3,
      'Left road at '+[a,b]+' for '+[camera.x,camera.z]);
  }
}
console.log('Cart road, grades, farm connections and two-way gallops passed.');
