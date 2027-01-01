import assert from 'node:assert/strict';
import {parterreOutline,inParterreBed,orangeTubs} from '../src/garden-detail.js';
import {canStand,ground,terrain,views} from '../src/estate.js';
import {gardenAdditions,gardenNames} from '../src/gardenPlaces.js';
import {matches} from '../src/map.js';
import {house} from '../src/grounds.js';
import {palm} from '../src/glassPlan.js';
import {journeyFor} from '../src/excursions.js';
import {planRoute} from '../src/mapRoutes.js';

const corners=[-1,1].flatMap(s=>[-1,1].flatMap(t=>parterreOutline(s,t)));
for(const [axis,low,high] of [[0,-45,45],[1,21,88]]) {
  const values=corners.map(p=>p[axis]);
  assert.equal(Math.min(...values),low);
  assert.equal(Math.max(...values),high);
}
for(const [x,z] of corners)assert(inParterreBed(x,z));
assert(!canStand(0,60) && canStand(0,51));
for(const [x,z] of orangeTubs)assert(!inParterreBed(x,z));
assert.deepEqual([palm.x,palm.z,house.x,house.z],[-280,-24,-139,176]);
import {lift} from '../src/gradeField.js';
for(const [x,z,h] of [[0,92,26.3],[0,114,21.5],[0,152,21.5],[0,176,15.5],[0,204,15.5]])
  assert(Math.abs(ground(x,z)+lift(x,z)-h)<.001);
for(const v of gardenAdditions){
  assert(canStand(v.x,v.z),v.label);
  assert.equal(views.filter(site=>v.slug===site.slug).length,1);
  for(const word of [v.label,...gardenNames[v.label]])assert(matches(word).includes(views.indexOf(v)),word);
}
const {start,trip}=journeyFor('evening-gardens');
assert.equal(trip.legs.at(-1),start);
let previous=start;
for(const target of trip.legs) {
  const route=planRoute(previous,target);
  assert.equal(route.via,null,target.label);
  assert(route.points.length>1);
  previous=target;
}
console.log('Garden B dimensions, landings, translated map pins and evening circuit passed.');
