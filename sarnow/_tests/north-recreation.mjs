import assert from 'node:assert/strict';
import {northRounds,northernTrails} from '../src/parkroads.js';
import {northShelter,northShelterView} from '../src/northShelter.js';
import {parkSheltered} from '../src/parkAmenities.js';
import {canStand,terrain,ground,views} from '../src/estate.js';
import {matches,areas} from '../src/map.js';
import {journeyFor} from '../src/excursions.js';
import {itinerary,stops} from '../src/planner.js';
import {lakeSpan,carriagePoint,roadLoad} from '../src/carriage.js';
const {x,z}=northShelter;
assert(parkSheltered({x,z})&&!parkSheltered({x,z,aerial:true}));
assert(canStand(x,z)&&!canStand(x,z,true)&&!canStand(x,z-.91));
assert(Math.abs(ground(x,z)-terrain(x,z+2.25)-.125)<1e-6);
const pin=views.indexOf(northShelterView);
assert(matches('Leśna altana').includes(pin)&&areas.park.ids.includes(pin));
const leg=itinerary(stops[0],northShelterView,'coach');
assert(!leg.bearing&&leg.lake==='wood-halt'&&leg.onward>35&&leg.onward<65);
const [start,end]=lakeSpan('north');
assert.equal(journeyFor('north-drive').trip.lake,'north');
assert(end-start>5000&&end-start<7000);
for(let s=start;s<end;s++){
  const {x,z}=carriagePoint(s,1);
  assert(canStand(x,z)&&Math.abs(roadLoad(s,1,ground).grade)<.12,'Coach at '+[x,z]);
}
const [a,b]=lakeSpan('meadow-halt');
assert(b-a<1600);
const p=carriagePoint(b,1);
assert(Math.hypot(p.x+438,p.z+289)<.01);
assert.equal(Object.keys(northRounds).length,6);
for(const [id,line] of Object.entries(northRounds)){
  const {start,trip}=journeyFor(id);
  assert.deepEqual(line[0],line.at(-1));
  assert.deepEqual([start.x,start.z],line[0]);
  assert.deepEqual(trip.legs.flatMap(({promenade},i)=>promenade.slice(i?1:0)),line);
}
for(const [line] of northernTrails)for(const [x,z] of line)assert(canStand(x,z),[x,z].join(','));
console.log('Northern walks, routes, carriage grades, shelter and map passed');
