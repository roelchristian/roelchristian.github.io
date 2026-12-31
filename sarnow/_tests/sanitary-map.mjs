import assert from 'node:assert/strict';
import {travelSpan} from '../src/map.js';
import {destinations,roomMatches} from '../src/mapNav.js';
import {privies} from '../src/privyPlan.js';
import {sanitaryFittings} from '../src/waterPlan.js';
import {indoorMap,palaceRoom} from '../src/indoorMap.js';
import {placeText} from '../src/placeText.js';

for(const [query,number] of [['Jozef wc','18a'],['hrabiego ustęp','16a'],['Grafen Abort','16a']]) {
  const room=roomMatches(query).map(i=>destinations[i]).find(r=>r.number===number);
  assert(room,query);
  assert.equal(palaceRoom(room.x,room.z,room.palaceRise),number+' · '+room.label);
}
for(const p of privies) {
  assert.equal(placeText[p.label].length,2);
  assert(!destinations.some(v=>v.label===p.label));
  assert.equal(travelSpan(p,false),14);
  assert(travelSpan({...p,mounted:true,pace:1},false)>190);
  assert.equal(travelSpan(p,true),1150);
}
for(const [floor,e,s,name] of sanitaryFittings) {
  const labels=[];
  const ctx=new Proxy({measureText:text=>({width:text.length*6}),fillText:text=>labels.push(text)},
    {get:(target,key)=>target[key]??(()=>{})});
  const camera={...destinations.find(v=>v.inPalace && v.level===floor),x:s,z:-11-e,isFloorPreview:true};
  indoorMap(ctx,camera,{},22);
  assert(labels.includes(name),name);
  assert.equal(placeText[name].length,2);
  labels.length=0;
  indoorMap(ctx,camera,{},6);
  assert(!labels.includes(name));
}
