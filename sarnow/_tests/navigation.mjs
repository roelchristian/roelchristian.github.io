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
assert.deepEqual(matches('  cHaPeL '),[9]);
assert.deepEqual(matches('mill'),[14,18,19]);
assert.deepEqual(matches('Greek Catholic'),[23]);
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
assert.deepEqual(matches('stables'),[29]);
assert.deepEqual(matches('granary'),[30]);
assert.deepEqual(matches('orchard'),[31]);
assert.deepEqual(matches('Bootshaus'),[33]);
assert.deepEqual(matches('Seehaus'),[5]);
assert.deepEqual(matches('altana nad jeziorem'),[32]);
assert.deepEqual(matches('rowing boat'),[3]);

// Different extents reveal landmarks, then local viewpoints. No region
// boundary can suppress a pin on the other side of the current centre.
const around=(centre,span)=>visibleViews(centre,span,span);
assert.deepEqual(around(areas.estate,1510).filter(i=>areas.estate.ids.includes(i)),areas.estate.ids);
assert.deepEqual(around(areas.valley,areas.valley.width),areas.valley.ids);
assert.equal(areaTitle(areas.estate,1510),'Sarnów estate');
for(const [i,v] of views.entries()) assert.ok(around(v,215).includes(i),v.label);
const crossing={x:0,z:180};
for(const id of [0,1,3,32,33]) assert.ok(around(crossing,520).includes(id));
assert.ok(!around(crossing,750).includes(33));
assert.ok(!around(areas.palace,280).includes(3));
assert.ok(!around(areas.village,500).includes(0));
for(const [i,title] of [[0,'Palace grounds'],[3,'Great Lake'],[14,'Lower mill'],
  [16,'Home farm'],[21,'Village'],[29,'Stable yard']]) {
  assert.equal(areaTitle(views[i],215),title);
}
console.log('Continuous map extents, zoom levels and area titles passed.');
