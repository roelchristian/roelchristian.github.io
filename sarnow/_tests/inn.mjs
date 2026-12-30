import assert from 'node:assert/strict';
import {canStand,terrain,views} from '../src/estate.js';
import {inn,world,innFloor,items,doors} from '../src/innPlan.js';
import {buildInn} from '../src/inn.js';
import {localMesh} from '../src/mesh.js';
import {serviceDoor,serviceRoom,crossService,serviceStep} from '../src/servicePlan.js';
import {position,resumePosition} from '../src/tourState.js';
import {indoorBounds} from '../src/indoorMap.js';
import {travel,eyeHeight} from '../src/travel.js';
import {matches} from '../src/map.js';

const view=views.find(v=>v.label==='Inn');
assert(matches('karczma').includes(views.indexOf(view)));
assert(!canStand(inn[0],inn[1]));
const mesh=localMesh(()=>buildInn(terrain)).data;
assert(mesh.count>0 && mesh.count/3<55000);
for(let i=0;i<mesh.count;i++) for(let k=0;k<3;k++) assert(Number.isFinite(mesh.xyz[5*i+k]));
const c={...crossService({},doors[0]),label:'Inn',boats:[]};
travel(c,.02,{f:1},{});
assert.equal(c.y,innFloor(terrain)+eyeHeight(false));
const bound=indoorBounds(c),places=new Set(),exits=new Set();
const queue=[[0,38]],seen=new Set();
for(let n=0;n<queue.length;n++) {
  const [i,j]=queue[n],id=i*1000+j;
  if(seen.has(id)) continue;
  seen.add(id);
  const [x,z]=world(i*.1,j*.1);
  if(!serviceStep(c,x,z)) continue;
  assert(Math.abs(x-bound.x)<bound.height/2 && Math.abs(z-bound.z)<bound.width/2);
  const at={...c,x,z},room=serviceRoom(at),exit=serviceDoor(at);
  if(exit) exits.add(exit);
  if(!places.has(room)) {
    const saved=resumePosition(position(at,false,false));
    assert.equal(saved.y,c.y);
    assert.equal(serviceRoom(saved),room);
    places.add(room);
  }
  queue.push([i-1,j],[i+1,j],[i,j-1],[i,j+1]);
}
assert.deepEqual(places,new Set(['Public room','Inn kitchen','Inn passage','Private dining room','Guest room','Pantry','Innkeeper’s room']));
assert.deepEqual(exits,new Set(doors));
for(const {u,v,kind} of items) if(kind!=='rug') assert(!serviceStep(c,...world(u,v)),kind);
for(const site of doors) {
  const inside=crossService({},site),outside=crossService(inside,site);
  assert.equal(serviceDoor(inside),site);
  assert.equal(serviceDoor(outside),site);
  assert(canStand(outside.x,outside.z,true));
  assert(serviceStep(inside,inside.x,inside.z));
}
for(const [u,v] of [[19.8,10],[19.8,0],[19.8,-8],[11,-8],[3,-8],[1.38,-9.8]])
  assert(canStand(...world(u,v)));
console.log('Inn, three doors, seven spaces, saves and furnishings passed.',mesh.count/3,'triangles');
