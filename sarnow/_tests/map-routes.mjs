import assert from 'node:assert/strict';
import {planRoute} from '../src/mapRoutes.js';
import {views,canStand} from '../src/estate.js';
import {palaceDestinations} from '../src/mapRooms.js';
import {palaceStep,palaceLevel,thresholds} from '../src/palaceAccess.js';
import {boardBoat,boatClear,createBoat,nearDock} from '../src/rowing.js';

const room=label=>palaceDestinations.find(r=>r.label===label);
function check(points,free,step=.10) {
  assert(points.length>=2);
  for(let i=1;i<points.length;i++) {
    const [x,z]=points[i-1],[u,v]=points[i];
    const n=Math.ceil(Math.hypot(u-x,v-z)/step);
    for(let j=1;j<=n;j++) {
      const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
      assert(free(a,b),'Blocked route at '+[a,b]);
    }
  }
}
const hall=room('Entrance hall'),bed=room('Józef’s bedroom');
for(const [a,b] of [[room('Map room'),room('Family archive')],[bed,room('Great saloon')],
  [hall,bed],[bed,hall],[room('Reserve wines'),hall],[room('Over the great saloon'),bed],
  [{...thresholds[0],inPalace:true,palaceRise:0},room('Library')]]) {
  const route=planRoute(a,b),walker={...a};
  check(route.points,(x,z)=>palaceStep(walker,x,z));
  assert.equal(palaceLevel(walker.palaceRise),b.level);
  if(!route.via) assert.deepEqual(route.points.at(-1),[b.x,b.z]);
}
// A separate entrance serves the south cellar entry.
assert.equal(planRoute(hall,room('Cellar entry')).via,'exit');
assert.equal(planRoute(views[1],bed).via,'entrance');
for(const mounted of [false,true]) {
  const start={...views[1],mounted};
  const path=planRoute(start,views[17]);
  check(path.points,(x,z)=>canStand(x,z,mounted),.65);
  assert.equal(path.mode,mounted?'ride':'walk');
}
const island=views.find(v=>v.label==='Island Belvedere');
assert.equal(planRoute(views[0],island).via,'board');
for(const inside of [false,true]) {
  const boat=createBoat(inside);
  boardBoat(boat);
  const route=planRoute({boat},island);
  assert.equal(route.via,'land');
  check(route.points,(x,z)=>boatClear(boat,x,z),.5);
  const [x,z]=route.points.at(-1);
  assert.equal(nearDock({...boat,x,z}).label,'Island');
}
console.log('Doorways, stair turns, separate entrances, carriage drive and both lake crossings passed.');

// The palm-house doors share the north allée's axis, including the
// service-side exit. A mounted route must still go round the glass.
const orangery=views.find(v=>v.label==='Orangery');
const palmHouse=views.find(v=>v.slug==='palm-house');
const yardWalk={x:-74.8,z:51};
for(const [a,b] of [[orangery,palmHouse],[yardWalk,palmHouse],[orangery,yardWalk],[yardWalk,orangery]]) {
  const path=planRoute(a,b);
  assert.deepEqual(path.points,[[a.x,51],[b.x,51]]);
  check(path.points,(x,z)=>canStand(x,z));
}
const roundGlass=planRoute({...orangery,mounted:true},yardWalk);
check(roundGlass.points,(x,z)=>canStand(x,z,true));
for(const z of [33.2,68.8]) {
  const path=planRoute({x:-40.4,z},{x:-55.4,z});
  check(path.points,(x,z)=>canStand(x,z));
}

// Stay in the court wicket and on the private garden stair instead of
// circling the stable lane. The garden-side stokehouse door faces the flags.
import {northStair,northWicket} from '../src/northWalk.js';
const courtView=views.find(v=>v.label==='Court');
const gallery=views.find(v=>v.slug==='winter-gallery');
const stove=views.find(v=>v.slug==='stokehouse');
const passes=(path,x,z)=>path.some(([a,b],i)=>{
  if(!i)return false;
  const [u,v]=path[i-1];
  return Math.abs(Math.hypot(a-x,b-z)+Math.hypot(u-x,v-z)-Math.hypot(a-u,b-v))<1e-6;
});
for(const [a,b] of [[courtView,palmHouse],[palmHouse,courtView]]) {
  const {points}=planRoute(a,b);
  check(points,canStand);
  assert(passes(points,northWicket.x,northWicket.z));
  for(const z of [northStair.top,northStair.foot]) assert(passes(points,northStair.x,z));
}
for(const [a,b] of [[gallery,stove],[stove,gallery]]) {
  const {points}=planRoute(a,b);
  check(points,canStand);
  assert(passes(points,-60,12) && passes(points,-65,19));
}
