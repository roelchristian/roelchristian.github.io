import assert from 'node:assert/strict';
import {park} from '../src/landPlan.js';
import {canStand,terrain,views} from '../src/estate.js';
import {lift} from '../src/gradeField.js';
import {outerWalks,outerVisits} from '../src/parkWalks.js';
import {stableHalt,householdLane} from '../src/parkroads.js';
import {lawnHalt} from '../src/grounds.js';
import {carriagePoint,lakeSpan} from '../src/carriage.js';
import {planRoute} from '../src/mapRoutes.js';
import {areas} from '../src/map.js';
import {journeyFor} from '../src/excursions.js';

const area=Math.abs(park.reduce((a,[x,z],i)=>{
  const [u,v]=park[(i+1)%park.length];
  return a+x*v-z*u;
},0))/2e4;
assert(Math.abs(area-181.9)<.1);
for(const v of outerVisits) {
  assert(areas.park.ids.includes(views.indexOf(v)),v.label);
  assert(canStand(v.x,v.z),v.label);
}
for(const [line] of outerWalks){
  let peak=0,previous;
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[u,v]=line[i];
    const d=Math.hypot(a-u,b-v),steps=Math.ceil(d/.5);
    for(let j=1;j<=steps;j++) {
      const x=a+(u-a)*j/steps,z=b+(v-b)*j/steps,h=terrain(x,z)+lift(x,z);
      assert(canStand(x,z),'Blocked walk at '+[x,z]);
      if(previous!==undefined)peak=Math.max(peak,Math.abs(h-previous)*steps/d);
      previous=h;
    }
  }
  assert(peak<.085,'Excess grade '+peak+' from '+line[0]);
}
for(const id of ['south-lawn','outer-beeches','upper-pasture']){
  const {start,trip}=journeyFor(id);
  let from=start;
  for(const target of trip.legs) {
    assert(target && canStand(target.x,target.z),id);
    assert.notEqual(planRoute(from,target).via,'bearing',from.label+' to '+target.label);
    from=target;
  }
}
for(const [kind,[a,b]] of [['lawn-halt',lawnHalt],['stable-halt',stableHalt],['household-halt',householdLane.at(-1)]]){
  const [start,end]=lakeSpan(kind);
  assert(end-start>(kind==='stable-halt'?375:450) && end-start<650);
  const stop=carriagePoint(end,1);
  assert(Math.hypot(stop.x-a,stop.z-b)<.15,kind);
  for(let s=start;s<=end;s+=.75){
    const {x,z,heading}=carriagePoint(s,1);
    assert(canStand(x,z,true),kind+' at '+[x,z]);
    assert(Number.isFinite(heading));
    const back=carriagePoint(s,-1);
    assert(Math.cos(heading-back.heading)<-.999);
  }
}
console.log('Park boundary, four graded walks, three walking itineraries and three carriage transfers passed.');
