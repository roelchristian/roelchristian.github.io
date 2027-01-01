import assert from 'node:assert/strict';
import {gardenMask,gardenSurface} from '../src/gardenYear.js';
import {localMesh,tri} from '../src/mesh.js';
import {flowerVisible} from '../src/rose-detail.js';
import {citrusOutside} from '../src/glassPlan.js';
import {buildWorkGardens,buildFruitWall,frameGlass} from '../src/workGardens.js';
import {canStand,trees} from '../src/estate.js';

// Recover the actual signed vertex tag, including the byte conversion used
// by both renderers. Do not rely on the order of keys in gardenYear.
const bit=name=>{
  const {data}=localMesh(()=>{
    gardenSurface(61,name);
    tri([0,0,0],[0,1,0],[1,0,0],0);
  });
  const tag=new Int8Array(data.bytes.buffer,data.bytes.byteOffset)[15];
  assert(tag<=-64 && tag>=-94);
  return 1<<(-64-tag);
};
const names=['frameOpen','frameShut','frameWinter','summerShade','earlyCrop','lateCrop',
  'harvestTray','tubMove','reading','boughs','raking','frost','votive','iceWork','wet','summer','autumn'];
for(let i=0;i<3;i++)for(const phase of ['hay','swath','cock','second'])names.push(phase+i);
const ids=Object.fromEntries(names.map(name=>[name,bit(name)]));
assert.equal(new Set(Object.values(ids)).size,names.length);
const mask=(day,temp=23,hour=13,sky=[.2,0,0,0])=>gardenMask({day,temp,sky},hour);
const on=(m,...keys)=>keys.forEach(k=>assert(m&ids[k],k+' should be present'));
const off=(m,...keys)=>keys.forEach(k=>assert(!(m&ids[k]),k+' should be absent'));
on(mask(188),'frameOpen','summerShade','reading','hay2','second0');
off(mask(188),'frameShut','frameWinter','earlyCrop','lateCrop','wet');
for(const m of [mask(188,9),mask(188,23,21),mask(188,24,13,[.9,.6,0,0])]){
  on(m,'frameShut');
  off(m,'frameOpen','reading','summerShade');
}
on(mask(188,24,13,[.9,.6,0,0]),'wet');
on(mask(24,-7),'iceWork','frameWinter','frameShut','frost');
off(mask(24,-7,4),'iceWork');
on(mask(130),'tubMove','earlyCrop','votive');
on(mask(277),'tubMove','lateCrop','harvestTray','autumn');
for(let i=0;i<3;i++){
  const cut=166+13*i;
  on(mask(cut-1),'hay'+i);
  on(mask(cut),'swath'+i);
  on(mask(cut+2),'cock'+i);
  off(mask(cut+6),'hay'+i,'swath'+i,'cock'+i,'second'+i);
  on(mask(cut+11),'second'+i);
}

// Old damasks, autumn damasks and hybrid perpetuals share the first
// flush. A later flush is confined to particular heads of particular roses.
const rose=(tag,day)=>flowerVisible(33,tag,day);
for(const tag of [8,40,72]) assert(rose(tag,170));
assert(!rose(8,220) && !rose(40,220) && rose(72,220));
assert(!rose(8,250) && rose(40,250) && rose(72,250));
assert(rose(96,186) && !rose(96,205));
for(let d=1;d<=365;d++){
  const m=mask(d);
  assert.notEqual(Boolean(m&ids.frameOpen),Boolean(m&ids.frameShut));
  // The summer foliage and citrus calendar share the same window.
  assert.equal(Boolean(m&ids.summer),citrusOutside(d));
  for(const tag of [0,1,21,39,44,71,76,96]) if(rose(tag,d)) assert(citrusOutside(d));
  assert.equal(flowerVisible(92,-4,d),d>=138 && d<=274);
  assert.equal(flowerVisible(92,0,d),d>=110 && d<=287);
}

// The two frame sets share glazing with the transparent pass. Building
// that pass must never add a second set of collisions to the park.
function inspect(build,ceiling,glass,...expected) {
  const {data}=localMesh(build),{bytes,count,xyz}=data;
  assert(count>0 && count<=3*ceiling);
  let tagged=0;
  for(let i=0;i<count;i+=3){
    const k=i*20;
    assert.equal(bytes[k+19]===22,glass);
    assert(bytes[k+12]||bytes[k+13]||bytes[k+14]);
    for(let j=0;j<3;j++){
      assert.equal(bytes[k+15],bytes[k+j*20+15]);
      const v=(i+j)*5;
      assert(Number.isFinite(xyz[v]+xyz[v+1]+xyz[v+2]));
    }
    const n=192-bytes[k+15];
    if(n>=0 && n<31) tagged|=1<<n;
  }
  on(tagged,...expected);
}
inspect(buildWorkGardens,4200,false,'frameOpen','frameShut','frameWinter','harvestTray','tubMove','raking','summer','wet');
inspect(buildFruitWall,850,false,'summer');
assert(!canStand(-246,-14) && !canStand(-238,-66));
const n=trees.length;
inspect(frameGlass,28,true,'frameOpen','frameShut');
assert.equal(trees.length,n);
for(const [x,z] of [[-237.74,-54.89],[-238.51,-53.9],[-219.45,-37.52],[-228.55,-37.52]])assert(!canStand(x,z));
for(const [x,z] of [[-234.5,-53],[-237.8,-52.8],[-224.1,-37.52],[-233.7,-46.5]])assert(canStand(x,z));
console.log('Garden year, bloom and foliage intervals, weather, glass, yard access and budgets passed.');
