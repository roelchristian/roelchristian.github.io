import assert from 'node:assert/strict';
import {palaceDestinations,secondFloorViews} from '../src/mapRooms.js';
import {palaceLevel,palaceStep} from '../src/palaceAccess.js';
import {indoorMap,palaceRoom,mapFloors,indoorTitle} from '../src/indoorMap.js';
import {placeText} from '../src/placeText.js';

const seen=new Set();
for(const entry of palaceDestinations) {
  const {level,section,x,z,number,label,palaceRise,aliases}=entry;
  const id=[level,number,label,section].join('/');
  assert(!seen.has(id),id);
  seen.add(id);
  assert.equal(level,palaceLevel(palaceRise));
  const state={...entry};
  assert(palaceStep(state,x,z),id);
  assert.equal(state.palaceRise,palaceRise,id);
  assert.equal(palaceRoom(x,z,palaceRise),number+' · '+label,id);
  for(const translation of placeText[label]) assert(aliases.includes(translation),id);
}
const archive=palaceDestinations.find(r=>r.label==='Family archive');
assert.equal(archive.x,-50.93);
const colours={arrow:'#123',route:'#456',halo:'#abc',dot:'#678'};
const labels=[],washes=[];
const ctx=new Proxy({
  measureText(text){return {width:text.length*5.8};},
  fillText(text){labels.push(text);},
  fillRect(...rect){if(this.fillStyle===colours.arrow) washes.push(rect);}
},{get:(target,key)=>target[key]??(()=>{})});
indoorMap(ctx,archive,colours,6);
assert(labels.includes('Library') && labels.includes('Map room'));
assert(labels.includes('↑') && labels.includes('↓'));
assert(washes.length>0);
washes.length=0;
indoorMap(ctx,{...archive,isFloorPreview:true},colours,6);
assert.equal(washes.length,0);
console.log(seen.size,'palace destinations, room translations, floor highlights and landings passed.');
const lake=palaceDestinations.find(r=>r.label==='Upper lake drawing room');
assert.equal(indoorTitle(lake),'Second floor');
const {levels,current}=mapFloors(lake);
assert.equal(current,3);
assert.equal(levels[current].label,'Second');
assert.equal(levels[current].title,'Palace · Second floor');
assert.equal(secondFloorViews.attic,secondFloorViews['second-floor']);
assert.equal(secondFloorViews.attic,secondFloorViews['upper-lake-drawing-room']);
for(const [slug,[e,x,,,palaceRise]] of Object.entries(secondFloorViews)) {
  assert.equal(palaceLevel(palaceRise),2);
  assert(palaceStep({palaceRise},x,-11-e),slug);
}
const top=palaceDestinations.filter(r=>r.level===2);
assert.equal(top.filter(r=>r.label.endsWith(' guest apartment')).length,6);
for(const r of top) {
  assert(r.aliases.includes('mansard'));
  assert(r.aliases.includes('poddasze'));
  assert(r.aliases.includes('Mansarde'));
}
labels.length=0;
indoorMap(ctx,{...lake,isFloorPreview:true},colours,6);
assert(labels.includes('Lake salon'));
assert(labels.includes('↓') && !labels.includes('↑'));

import {inside} from '../src/groundcover.js';
for(const v of palaceDestinations.filter(v=>Math.abs(v.x)>62 || /loggia|balcony/.test(v.label))) {
  const rects=[],floors=[];
  let path=[];
  const map=new Proxy({
    fillRect(...rect){rects.push(rect)},
    beginPath(){path=[]},
    lineTo(...point){path.push(point)},
    fill(){if(path.length>2)floors.push(path)}
  },{get:(a,k)=>a[k]??(()=>{})});
  indoorMap(map,v,colours,1);
  assert(rects.some(([e,s,w,h])=>Math.abs(-11-v.z-e-w/2)<=Math.abs(w/2) &&
    Math.abs(v.x-s-h/2)<=Math.abs(h/2)) || floors.some(poly=>inside(poly,-11-v.z,v.x)),v.label+' missing floor');
}
