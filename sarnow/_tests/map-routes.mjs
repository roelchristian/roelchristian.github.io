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
  [hall,bed],[bed,hall],[room('Reserve wines'),hall],[room('Upper lake drawing room'),bed],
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
const yardWalk={x:-98.3,z:60};
for(const [a,b] of [[orangery,palmHouse],[yardWalk,palmHouse],[orangery,yardWalk],[yardWalk,orangery]]) {
  const path=planRoute(a,b);
  assert.deepEqual(path.points,[[a.x,60],[b.x,60]]);
  check(path.points,(x,z)=>canStand(x,z));
}
const roundGlass=planRoute({...orangery,mounted:true},yardWalk);
check(roundGlass.points,(x,z)=>canStand(x,z,true));
for(const z of [42.2,77.8]) {
  const path=planRoute({x:-63,z},{x:-78.9,z});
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
  assert(passes(points,-88.5,28) && passes(points,-88.5,24));
}

// Ensure the routing grid includes the full depth of each return wing.
// Check the actual collision path through the furnished upper floor.
const lake=room('Upper lake drawing room');
for(const dest of palaceDestinations.filter(r=>r.level===2 && r!==lake)) {
  const walker={...lake};
  const {points}=planRoute(lake,dest);
  assert(points.length>=2,dest.label);
  assert.deepEqual(points.at(-1),[dest.x,dest.z],dest.label);
  check(points,(x,z)=>palaceStep(walker,x,z));
}
// The lake window of the first-floor saloon is directly below the
// second-floor range. The two views must be linked by a back stair.
const windowView={...room('Great saloon'),x:0,z:-.06};
assert(palaceStep(windowView,windowView.x,windowView.z));
for(const [start,end] of [[windowView,lake],[lake,windowView]]) {
  const walker={...start};
  for(let i=0;i<2;i++) {
    const {points,via}=planRoute(walker,end);
    assert.equal(via,i===1?null:start.level===1?'stairs-up':'stairs-down');
    check(points,(x,z)=>palaceStep(walker,x,z));
    [walker.x,walker.z]=points.at(-1);
  }
  assert.equal(walker.palaceRise,end.palaceRise);
  assert.deepEqual([walker.x,walker.z],[end.x,end.z]);
}
