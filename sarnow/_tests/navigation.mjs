import assert from 'node:assert/strict';
import {areas,matches,nearest,project,labelBox,visibleViews,areaTitle} from '../src/map.js';
import {views} from '../src/estate.js';

const all=views.map((_,i)=>i);
const ids=Object.values(areas).flatMap(a=>a.ids);
assert.deepEqual([...new Set(ids)].sort((a,b)=>a-b),all);
for(const [i,v] of views.entries()) {
  assert.equal(nearest(v),i);
  assert.ok(matches(v.label).includes(i));
}
const postal=views.findIndex(v=>v.slug==="post-office");
for(const term of ["poczta","postamt","postmaster"])assert.ok(matches(term).includes(postal));
assert.ok(areas.village.ids.includes(postal));
const outside=q=>matches(q).filter(i=>i<views.length).map(i=>views[i].label);
assert.deepEqual(outside('  cHaPeL '),['Chapel','South lawn','Sarnowski chapel','South loggia steps','South promenade']);
assert.deepEqual(outside('mill'),['Lower mill','Upper mill site','Mill yard','Timber yard','Mill road workshops','Linseed press','Mill cascade','Mill lane','Mill hamlet']);
assert.deepEqual(matches('Greek Catholic'),[23]);
for(const name of ['Roman Catholic','Latin Catholic church','parish church'])
  assert.deepEqual(matches(name),matches('Latin church'));
for(const name of ['Kościół','kosciol']) assert.deepEqual(matches(name),[22,views.findIndex(v=>v.slug==='drohobycz-church')]);
assert.deepEqual(matches('no such place'),[]);
// Leave space for the arrow beside the current destination.
assert.ok(labelBox(120,110,80,30,320,270,[[110,100,130,120]],16));
for(const area of Object.values(areas)) {
  for(const [w,h] of [[764,608],[320,270],[390,377],[370,240]]) {
    const scale=Math.min(w/area.width,h/area.height);
    const occupied=[[0,0,43,57],[w-63,h-145,w,h]];
    for(const id of area.ids) {
      const v=views[id];
      const [x,y]=project(v.x,v.z,area,scale);
      assert.ok(Math.abs(x)<w/2 && Math.abs(y)<h/2,v.label);
      const box=labelBox(w/2+x,h/2+y,24+v.label.length*7,30,w,h,occupied);
      if(!box) continue;
      const [l,t,r,b]=box;
      assert.ok(l>=0&&t>=0&&r<=w&&b<=h);
      for(const [a,f,c,d] of occupied) assert.ok(l>=c||r<=a||b<=f||t>=d);
      occupied.push(box);
    }
  }
}
console.log('Viewpoints, search, map extents and label spacing passed.');

for(const q of ['XXIX','Plate 29','cart road']) assert.deepEqual(matches(q),areas.xxix.ids);
assert.deepEqual(matches('stables'),[29,views.findIndex(v=>v.slug==='stable-avenue')]);
assert.deepEqual(matches('granary'),[30]);
assert.deepEqual(matches('orchard'),[31,views.findIndex(v=>v.slug==='family-orchard'),views.findIndex(v=>v.slug==='lisznia-orchards'),views.findIndex(v=>v.label==='Fruit drying shed'), ...['upper-sarnow','farm-cottages','orchard-home','orchard-shrine'].map(slug=>views.findIndex(v=>v.slug===slug))]);
assert.deepEqual(matches('Bootshaus'),[33]);
assert.deepEqual(matches('Seehaus'),[5,views.findIndex(v=>v.slug==='seehaus-landing'),views.findIndex(v=>v.slug==='seehaus-walk'),views.findIndex(v=>v.slug==='seehaus-garden')]);
assert.deepEqual(matches('altana nad jeziorem'),[32]);
assert.deepEqual(matches('rowing boat'),[3]);

// Different extents reveal landmarks, then local viewpoints. No region
// boundary can suppress a pin on the other side of the current centre.
const around=(centre,span)=>visibleViews(centre,span,span);
assert.deepEqual(around(areas.estate,1510).filter(i=>areas.estate.ids.includes(i)),areas.estate.ids);
// The valley is wider than it is tall. A square of its width also reaches
// Bolechowce beyond the southern edge of the district sheet.
assert.deepEqual(visibleViews(areas.valley,areas.valley.width,areas.valley.height),areas.valley.ids);
assert.ok(around(areas.valley,areas.valley.width).includes(views.findIndex(v=>v.slug==='rail-2')));
assert.equal(areaTitle(areas.estate,1510),'Sarnów estate');
for(const [i,v] of views.entries()) assert.ok(around(v,215).includes(i),v.label);
// Keep both the relocated court at z=-112.5 and the landing in this 520 m sheet.
const crossing={x:0,z:140};
for(const id of [0,1,3,32,33]) assert.ok(around(crossing,520).includes(id));
assert.ok(!around(crossing,750).includes(33));
assert.ok(!around(areas.palace,280).includes(3));
assert.ok(!around(areas.village,500).includes(0));
for(const [i,title] of [[0,'Palace grounds'],[3,'Great Lake'],[14,'Lower mill'],
  [16,'Home farm'],[21,'Village'],[29,'Stable yard']]) {
  assert.equal(areaTitle(views[i],215),title);
}
console.log('Continuous map extents, zoom levels and area titles passed.');

// Opening the navigator fits the floor regardless of which wing is occupied.
import {indoorBounds,mapFloors,rooms} from '../src/indoorMap.js';
import {firstRooms} from '../src/palaceFirst.js';
import {storey} from '../src/palaceStairs.js';
import {toHill} from '../src/grounds.js';
import {latin,greek,family} from '../src/churchPlan.js';
function covers(bounds,x,z) {
  const [u,v]=project(x,z,bounds,1);
  assert.ok(Math.abs(u)<=bounds.width/2+1e-6 && Math.abs(v)<=bounds.height/2+1e-6,bounds.title);
}
for(const [palaceRise,keys,title] of [[0,rooms,'Ground floor'],[storey,firstRooms,'First floor']]) {
  const bounds=indoorBounds({inPalace:true,palaceRise,x:58,z:-40});
  assert.equal(bounds.title,'Palace · '+title);
  for(const [e,s] of keys) covers(bounds,s,-11-e);
}
for(const seeLevel of [-1,0,1]) {
  const bounds=indoorBounds({inSee:true,seeLevel,x:-130,z:111});
  for(const u of [-25.5,25.5]) for(const v of [-10.4,10.4]) covers(bounds,...toHill(u,v));
}
for(const parish of [latin,greek]) {
  const bounds=indoorBounds({...parish,inChurch:true,parish});
  covers(bounds,parish.x,parish.z-parish.door);
  covers(bounds,parish.x,parish.z-(parish===greek?6:13.4));
}
assert.equal(indoorBounds({x:-98,z:450,gallery:true}).title,'Upper gallery');
assert.equal(indoorBounds({x:-35,z:316}).title,'Boathouse');
assert.equal(indoorBounds({x:-35,z:316,boat:{}}),null);
assert.equal(indoorBounds({x:-98,z:450},true),null);
assert.equal(indoorBounds({x:0,z:-62}),null);
console.log('Indoor map bounds, floor selection and outdoor exclusions passed.');

// Each preview must resolve to a distinct real plan, even if the visitor
// opens the map while on the stairs. Never change the visitor's landing.
for(const [camera,current,count] of [
  [{inPalace:true,x:6,z:-15,palaceRise:storey/2},2,4],
  [{inSee:true,x:-130,z:111,seeLevel:-1},0,3],
  [{service:'kitchen',serviceRise:0,x:99,z:-36},0,3],
  [{service:'annexe',serviceRise:2,x:99,z:-60},1,3],
  [{service:'annexe',serviceRise:6.64,x:118,z:-60},2,3],
  [{inChurch:true,parish:family,x:81,z:36,loft:true},2,3],
  [{inChurch:true,parish:latin,x:latin.x,z:latin.z+14,stair:{tower:true}},1,2],
  [{x:-98,z:450,gallery:false},0,2]
]) {
  const floors=mapFloors(Object.freeze(camera));
  assert.equal(floors.current,current);
  assert.equal(floors.levels.length,count);
  const titles=floors.levels.map(({state,title},i)=>{
    const view={...camera,stair:null,...state};
    assert.equal(mapFloors(view).current,i);
    const bounds=indoorBounds(view);
    assert.ok(bounds);
    return title??bounds.title;
  });
  assert.equal(new Set(titles).size,count);
  assert.equal(mapFloors(camera,true),null);
}
for(const camera of [{x:0,z:-62},{x:-35,z:316},{x:-98,z:450,boat:{}},
  {...greek,parish:greek,inChurch:true}])
  assert.equal(mapFloors(camera),null);
