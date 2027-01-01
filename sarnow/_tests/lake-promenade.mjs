import assert from 'node:assert/strict';
import {northernCross,southernCross,northLawnWalk,southLawnWalk,shoreJunction} from '../src/lakeLawn.js';
import {ground,canStand,views} from '../src/estate.js';
import {southFork,southWalk,lakeAxis,lakeCrossing,southCrossing,pleasureCircuit,lakeHalt} from '../src/parkroads.js';
import {roads,lowerCrossWalk} from '../src/grounds.js';
import {roadRoutes} from '../src/roadRoutes.js';
import {itinerary,stops} from '../src/planner.js';
import {lakeSpan,roadSpeed,roadLoad,carriagePoint} from '../src/carriage.js';
import {placeText} from '../src/placeText.js';
import {gardenTransfers} from '../src/gardenPlaces.js';

const near=([a,b],[x,z])=>Math.hypot(a-x,b-z)<.001;
assert(roads.filter(([l])=>l.some(p=>near(p,southFork))).length===3);
assert.equal(lowerCrossWalk,southLawnWalk);
assert(near(lowerCrossWalk[0],southFork));
assert(!roads.some(([l])=>l.some(p=>near(p,[32.73,216.36]))));
assert(!lakeAxis.includes(lakeCrossing));
assert(near(lakeAxis[0],shoreJunction));
for(const [line,crossing] of [[northLawnWalk,northernCross],[southLawnWalk,southernCross]]){
  assert(line.includes(crossing));
  assert(pleasureCircuit.includes(crossing));
  assert(near(line.at(-1),shoreJunction));
  assert(roads.filter(([points])=>points===line).length===1);
  assert(!roadRoutes.some(r=>r.points===line));
}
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
const crossings=[southernCross,lakeCrossing,northernCross];
const hits=new Map(crossings.map(p=>[p,0]));
const [,finish]=lakeSpan('north-terrace');
for(let s=start;s<finish;s+=.75){
  const {x,z}=carriagePoint(s,1);
  assert(canStand(x,z),[x,z].join(' '));
  if(z<190||Math.abs(x)>100)continue;
  for(const station of crossings){
    const [a,b]=station;
    if(Math.hypot(x-a,z-b)>8)continue;
    hits.set(station,hits.get(station)+1);
    for(const dir of [-1,1])assert(roadSpeed(roadLoad(s,dir,ground),2,{})<=1.62);
  }
}
for(const [station,count] of hits)assert(count>=18,String(station));

// Follow the entire shore circuit in each language, without using the
// old axial shortcut or the carriage circuit between the crossings.
import {journeyFor} from '../src/excursions.js';
import {planRoute} from '../src/mapRoutes.js';
import {lakeLawnViews} from '../src/gardenPlaces.js';
import {matches,visibleViews} from '../src/map.js';
for(const site of lakeLawnViews){
  const i=views.indexOf(site);
  assert(i>=0 && visibleViews(site,210,210).includes(i),site.label);
  for(const name of [site.label,...placeText[site.label]])assert(matches(name).includes(i),name);
  assert(canStand(site.x,site.z),site.label);
}
const loop=journeyFor('lake-lawn-walk');
let here=loop.start;
const track=[[here.x,here.z]];
for(const target of loop.trip.legs){
  const route=planRoute(here,target);
  assert.equal(route.via,null);
  track.push(...route.points.slice(1));
  here=target;
}
assert.deepEqual(track,[[0,177],...southLawnWalk,...northLawnWalk.slice(0,-1).reverse(),[0,177]]);
for(let i=1;i<track.length;i++){
  const [x,z]=track[i-1],[u,v]=track[i],n=Math.ceil(Math.hypot(x-u,z-v)/.5);
  for(let j=1;j<=n;j++)assert(canStand(x+(u-x)*j/n,z+(v-z)*j/n),'walk near '+[u,v]);
}
