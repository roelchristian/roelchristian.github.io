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
  [hall,bed],[bed,hall],[room('Reserve wines'),hall],[room('Library gallery'),bed],
  [{...thresholds[0],inPalace:true,palaceRise:0},room('Library')]]) {
  const route=planRoute(a,b),walker={...a};
  check(route.points,(x,z)=>palaceStep(walker,x,z));
  assert.equal(palaceLevel(walker.palaceRise),b.level);
  if(!route.via) assert.deepEqual(route.points.at(-1),[b.x,b.z]);
}
// Reach the cellar stair and both galleries on the ground floor.
for(const name of ['South back stair','Flower gallery','Sculpture gallery','Small music salon','Summer drawing room']) {
  const route=planRoute(hall,palaceDestinations.find(v=>v.level===0 && v.label===name));
  assert.equal(route.via,null,name);
  check(route.points,(x,z)=>palaceStep({...hall},x,z));
}
for(const name of ['Cabinet of antiquities','Porcelain cabinet']) {
  const destination=palaceDestinations.find(v=>v.label===name && Math.abs(v.x)>76);
  for(const [a,b,via] of [[hall,destination,'stairs-up'],[destination,hall,'stairs-down']]) {
    const route=planRoute(a,b),walker={...a};
    assert.equal(route.via,via);
    check(route.points,(x,z)=>palaceStep(walker,x,z));
    assert.equal(palaceLevel(walker.palaceRise),b.level);
  }
}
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

// The saloon doors share the esplanade's short axis, including the
// service-side exit. A mounted route must still go round the glass.
const orangery=views.find(v=>v.label==='Orangery');
const saloon=views.find(v=>v.slug==='garden-saloon');
const palmHouse=views.find(v=>v.slug==='palm-house');
const yardWalk={x:-290.3,z:-24};
for(const [a,b] of [[orangery,saloon],[yardWalk,saloon],[orangery,yardWalk],[yardWalk,orangery]]) {
  const path=planRoute(a,b);
  assert.deepEqual(path.points,[[a.x,-24],[b.x,-24]]);
  check(path.points,(x,z)=>canStand(x,z));
}
const roundGlass=planRoute({...orangery,mounted:true},yardWalk);
check(roundGlass.points,(x,z)=>canStand(x,z,true));
for(const z of [-41.8,-6.2]) {
  const path=planRoute({x:-264,z},{x:-270.9,z});
  check(path.points,(x,z)=>canStand(x,z));
}

// Use the court wicket from the carriage drive and the private stair
// from the garden door. Reach the stokehouse via the west garden gate.
import {pavilionEnd,gardenAxis} from '../src/palaceThresholds.js';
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
  // Turn beyond the north pavilion onto the lime walk, then cross
  // the fountain garden to the palm-house doors.
  assert(passes(points,-pavilionEnd-3,0));
  assert(passes(points,-152,24));
}
const northLanding={x:-gardenAxis,z:-1},foot={x:northStair.x,z:northStair.foot+1};
for(const [a,b] of [[northLanding,foot],[foot,northLanding]]) {
  const {points}=planRoute(a,b);
  check(points,canStand);
  for(const z of [northStair.top,northStair.foot]) assert(passes(points,northStair.x,z));
}
// The return wing and esplanade now enclose the private garden.
for(const [a,b] of [[foot,palmHouse],[palmHouse,foot]]) {
  const {points,via}=planRoute(a,b);
  assert.equal(via,'entrance');
  assert(thresholds.some(t=>t.x===points.at(-1)[0] && t.z===points.at(-1)[1]));
}
for(const [a,b] of [[gallery,stove],[stove,gallery]]) {
  const {points}=planRoute(a,b);
  check(points,canStand);
  assert(passes(points,-280,-60) && passes(points,-249,-72));
}

// Ensure the routing grid includes the full depth of each return wing.
// Check the actual collision path through the furnished upper floor.
const galleryLanding=room('Library gallery');
for(const dest of palaceDestinations.filter(r=>r.level===2 && r!==galleryLanding)) {
  const walker={...galleryLanding};
  const {points}=planRoute(galleryLanding,dest);
  assert(points.length>=2,dest.label);
  assert.deepEqual(points.at(-1),[dest.x,dest.z],dest.label);
  check(points,(x,z)=>palaceStep(walker,x,z));
}
// Link the first-floor saloon to the library gallery by a real staircase.
const windowView={...room('Great saloon'),x:0,z:-.06};
assert(palaceStep(windowView,windowView.x,windowView.z));
for(const [start,end] of [[windowView,galleryLanding],[galleryLanding,windowView]]) {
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

// The open upper terrace is reached via a French casement on the first floor.
for(const label of ['North loggia','South loggia','North arcade terrace','South arcade terrace','North balcony','South balcony']) {
  const start=room('Great saloon'),goal=room(label),walker={...start};
  const route=planRoute(start,goal);
  assert.equal(route.via,null);
  check(route.points,(x,z)=>palaceStep(walker,x,z));
  assert.deepEqual(route.points.at(-1),[goal.x,goal.z]);
}

// Check real guided strides as well as the line on the plan. The two
// flights of a return stair share an endpoint in horizontal projection.
import {navigation,routeStep} from '../src/mapNav.js';
import {travel} from '../src/travel.js';
const clock=globalThis.performance;
let now=1000;
try {
  globalThis.performance={now:()=>now};
  for(const [a,b] of [[bed,hall],[room('Reserve wines'),room('Library')],[galleryLanding,hall],[room('Library'),courtView]]){
    const c={...a,boats:[],mounted:false},motion={},nav=navigation(c,{}, {},new EventTarget());
    nav.start(b,true);
    for(let frame=0;frame<5000 && c.mapRoute;frame++){
      now+=40;
      const d=routeStep(c,.04,false,false);
      travel(c,.04,{f:d?1:0,maxStep:d,footPace:1,touch:true,still:true},motion);
      nav.refresh();
    }
    assert.equal(c.mapRoute,null,a.label+' to '+b.label);
    assert.equal(!!c.inPalace,!!b.inPalace);
    if(b.inPalace)assert.equal(palaceLevel(c.palaceRise),b.level);
    assert.ok(Math.hypot(c.x-b.x,c.z-b.z)<.17);
  }
} finally {globalThis.performance=clock;}
