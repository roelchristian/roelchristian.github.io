import assert from 'node:assert/strict';
import {shoreline} from '../src/mapWater.js';
import {allParkSeats} from "../src/parkSeats.js";
import {veteranTrees} from "../src/parkSpecimens.js";
import {views,canStand,ground,shore} from '../src/estate.js';
import {woodlandPier} from '../src/landing.js';
import {planRoute} from '../src/mapRoutes.js';
import {position,resumePosition} from '../src/tourState.js';
import {createBoat,boardBoat,boatClear,nearDock,moorAtWoodland,boardingDock} from '../src/rowing.js';
import {lakeSpan,carriagePoint} from '../src/carriage.js';
import {prospectHalt,erlenHalt,woodlandPromenades} from '../src/parkroads.js';

const ring=shoreline();
const area=Math.abs(ring.reduce((s,[x,z],i)=>s+x*ring.at(i-1)[1]-z*ring.at(i-1)[0],0))/2;
assert(Math.abs(area-142000)<100,area);
for(const {x,z} of [...allParkSeats,...veteranTrees]) if(z>500) assert(shore(x,z)>1, [x,z].join());
const terrace=views.find(v=>v.slug==='western-terrace');
assert.equal(ground(terrace.x,terrace.z),3.5);
for(const line of woodlandPromenades) for(const [x,z] of line) {
  assert(shore(x,z)>3 && canStand(x,z),[x,z].join());
}
const [start,end]=lakeSpan(),halts=[prospectHalt,erlenHalt];
for(let s=start;s<end;s+=1.5) {
  const {x,z}=carriagePoint(s,1);
  if(z>440 && x>-300 && x<350)assert(shore(x,z)>10 && canStand(x,z),[x,z].join());
  const i=halts.findIndex(([u,v])=>Math.hypot(u-x,v-z)<2);
  if(i>=0)halts.splice(i,1);
}
assert.equal(halts.length,0);
for(const inside of [false,true]){
  const boat=createBoat(inside);
  assert(boardBoat(boat));
  const route=planRoute({boat},woodlandPier);
  assert.equal(route.via,'land');
  const [x,z]=route.points.at(-1);
  assert.equal(nearDock({...boat,x,z}).slug,woodlandPier.slug);
  assert(route.points.every(p=>boatClear(boat,...p)));
  moorAtWoodland(boat);
  const boats=[createBoat(),createBoat(true)];
  boats[Number(inside)]=boat;
  const save=position({...woodlandPier,boats},false,false);
  const restored=resumePosition(save);
  assert(restored && boardingDock(restored.boats[Number(inside)],190,612));
  assert(!boardBoat(boat,true));
}
assert.equal(planRoute(terrace,woodlandPier).via,null);
console.log('Gross lake area, square metres',area,'Carriage excursion, metres',end-start);
