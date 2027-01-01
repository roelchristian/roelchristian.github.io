import assert from 'node:assert/strict';
import {views,canStand} from '../src/estate.js';
import {seeSite,seePier} from '../src/seeWalk.js';
import {guestHalt,erlenHalt} from '../src/parkroads.js';
import {areas,areaTitle,visibleViews,suggestPlaces,travelSpan} from '../src/map.js';
import {placeText} from '../src/placeText.js';
import {planRoute} from '../src/mapRoutes.js';
import {boardBoat,boatClear,createBoat,leaveBoat} from '../src/rowing.js';

const house=views[5],walk=views.find(v=>v.slug==='seehaus-walk'),loggia=views.find(v=>v.slug==='erlenloggia');
const point=p=>[p.x,p.z];
assert.deepEqual(point(house),guestHalt);
assert(!areas.palace.ids.includes(5));
assert(!visibleViews({x:-139,z:176},200,200).includes(5));
assert.notEqual(areaTitle({x:-139,z:176},215),'Lake house');
assert.equal(areaTitle(seeSite,215),'Lake house');
const westBank=visibleViews(seeSite,130,130);
for(const view of [house,walk,loggia,seePier]) {
  const id=views.indexOf(view);
  assert(id>=0 && westBank.includes(id) && areas.park.ids.includes(id),view.label);
  assert.equal(areaTitle(view,travelSpan(view,false)),view.label);
  assert(canStand(...point(view)),view.label);
  for(const term of [view.label,...placeText[view.label]])assert.equal(suggestPlaces(term)[0],id,term);
}
assert(travelSpan(house,false)<travelSpan({...house,mounted:true,pace:2},false));

function check(points,free,step) {
  assert(points.length>1);
  for(let i=1;i<points.length;i++) {
    const [x,z]=points[i-1],[a,b]=points[i],n=Math.ceil(Math.hypot(a-x,b-z)/step);
    for(let j=1;j<=n;j++) {
      const u=x+(a-x)*j/n,v=z+(b-z)*j/n;
      assert(free(u,v),'Route blocked at '+[u,v]);
    }
  }
}
for(const [a,b] of [[house,walk],[house,loggia],[house,seePier],[seePier,loggia],[walk,seePier]]) {
  const route=planRoute(a,b);
  assert.equal(route.via,null);
  assert.deepEqual(route.points.at(-1),point(b));
  check(route.points,canStand,.15);
  if(a===house && b===loggia)assert(route.points.some(([x,z])=>Math.hypot(x-walk.x,z-walk.z)<.1));
}
for(const [view,halt] of [[walk,guestHalt],[seePier,guestHalt],[loggia,erlenHalt]]) {
  const route=planRoute({...views[1],mounted:true},view);
  assert.equal(route.via,'dismount');
  const [x,z]=route.points.at(-1);
  assert(Math.hypot(x-halt[0],z-halt[1])<.1);
}
for(const inside of [false,true]) {
  const boat=createBoat(inside);
  for(const target of [inside?house:seePier,views[3]]) {
    boardBoat(boat);
    const route=planRoute({boat},target);
    assert.equal(route.via,'land');
    check(route.points,(x,z)=>boatClear(boat,x,z),.5);
    const [x,z]=route.points.at(-1);
    assert.equal(leaveBoat(Object.assign(boat,{x,z}))?.label,
      target===views[3]?(inside?'Boathouse':'Landing'):seePier.label);
  }
}
console.log('West-bank map, multilingual pins, covered walk, riding halts and skiff routes passed.');
