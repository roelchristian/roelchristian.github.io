import assert from 'node:assert/strict';
import {eastBoundary,eastDrive,eastService,eastHalt} from '../src/eastPark.js';
import {boundaryBlocked} from '../src/demesne.js';
import {ground,canStand,views} from '../src/estate.js';
import {lakeSpan,carriagePoint,roadLoad} from '../src/carriage.js';
import {stops,itinerary} from '../src/planner.js';
import {ranges} from '../src/farmPlan.js';
import {roadRoutes} from '../src/roadRoutes.js';
import {matches,areas} from '../src/map.js';

// Close the former farm entrances along the old fence to compare like areas.
const former=[[-437,-172],[-405,-212],[-362,-251],[-312,-278],[-257,-297],[-206,-303],
  [-148,-297],[-94,-291],[-41,-289],[-3,-287],[33,-270],[76,-238],[188,-238],
  [205,-229],[205,-202],[212,-142],[270,-142],[275,-138]];
const ring=eastBoundary.concat(former.reverse());
assert.equal(Math.abs(ring.reduce((sum,[x,z],i)=>{
  const [a,b]=ring.at(i-1);
  return sum+x*b-z*a;
},0))/2,130469.5);
assert.equal(ranges.filter(r=>r[4]==='cottage').length,4);
for(const road of [eastDrive,eastService]) assert(roadRoutes.some(r=>r.points===road));
assert(areas.xxix.ids.every(i=>views[i]));
for(const [kind,label] of [['east-halt','Eastern park'],['farm-halt','Home farm'],
  ['workers-halt','Farm labourers’ houses'],['office-halt','Estate administration'],
  ['east','Court'],['pond','Court']]) {
  const v=views.find(v=>v.label===label);
  if(label!=='Court'){
    assert(matches(label).includes(views.indexOf(v)),label);
    const leg=itinerary(stops[0],v,'coach');
    assert.equal(leg.lake,kind);
    assert(!leg.bearing);
  }
  const [first,last]=lakeSpan(kind);
  const {x,z}=carriagePoint(last,1);
  const goal=label==='Court'?stops[0]:v;
  assert(Math.hypot(x-goal.x,z-goal.z)<.1,kind);
  if(kind==='east-halt') assert.deepEqual([x,z],eastHalt);
  for(let s=first;s<=last;s+=1){
    const {x,z}=carriagePoint(s,1);
    assert(!boundaryBlocked(x,z,true)&&canStand(x,z),kind+' at '+[x,z]);
    const load=roadLoad(s,1,ground);
    assert(Number.isFinite(load.grade)&&Math.abs(load.grade)<.115,kind+' at '+[x,z]);
  }
}
