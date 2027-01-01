import assert from 'node:assert/strict';
import {palaceDestinations} from '../src/mapRooms.js';
import {palaceLevel,palaceStep} from '../src/palaceAccess.js';
import {indoorMap,palaceRoom} from '../src/indoorMap.js';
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
