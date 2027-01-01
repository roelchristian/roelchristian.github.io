import assert from 'node:assert/strict';
import {ground,canStand,views} from '../src/estate.js';
import {southFork,southWalk,lakeAxis,lakeCrossing,southCrossing,pleasureCircuit,lakeHalt} from '../src/parkroads.js';
import {roads,lowerCrossWalk} from '../src/grounds.js';
import {roadRoutes} from '../src/roadRoutes.js';
import {itinerary,stops} from '../src/planner.js';
import {lakeSpan,roadSpeed,roadLoad,carriagePoint} from '../src/carriage.js';
import {placeText} from '../src/placeText.js';
import {gardenTransfers} from '../src/gardenPlaces.js';

const near=([a,b],[x,z])=>Math.hypot(a-x,b-z)<.001;
assert(roads.filter(([l])=>l.some(p=>near(p,southFork))).length===2);
assert(near(lowerCrossWalk.at(-1),southFork));
assert(!roads.some(([l])=>l.some(p=>near(p,[32.73,216.36]))));
assert(lakeAxis.includes(lakeCrossing));
assert(southWalk.some(p=>near(p,southCrossing)));
for(const p of [southCrossing,lakeCrossing,lakeHalt])assert(pleasureCircuit.includes(p));
assert(roadRoutes.some(r=>r.points===pleasureCircuit));
assert(!roadRoutes.some(r=>r.points===southWalk||r.points===lakeAxis));
assert.equal(placeText[gardenTransfers['lake-halt']].length,2);
const [start,end]=lakeSpan('lake-halt');
const stop=carriagePoint(end,1);
assert(near([stop.x,stop.z],lakeHalt));
assert(stop.x< -10 && stop.x> -20);
for(const label of ['Lake promenade','Landing','Seehalle','Marian grotto','Boathouse']){
  const leg=itinerary(stops[0],views.find(v=>v.label===label),'coach');
  assert.equal(leg.lake,label==='Marian grotto'?'lake-halt':'hall-halt');
  assert(!leg.bearing && leg.onward>0 && leg.onward<245,label);
}
let crossed=0;
for(let s=start;s<end;s+=.75){
  const {x,z}=carriagePoint(s,1);
  assert(canStand(x,z),[x,z].join(' '));
  if(z<190||x>80)continue;
  for(const [a,b] of [southCrossing,lakeCrossing]) {
    if(Math.hypot(x-a,z-b)>8)continue;
    crossed++;
    for(const dir of [-1,1])assert(roadSpeed(roadLoad(s,dir,ground),2,{})<=1.62);
  }
}
assert(crossed>35);
