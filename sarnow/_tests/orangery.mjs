import assert from 'node:assert/strict';
import {lift} from '../src/gradeField.js';
import {canStand,ground,terrain,views,trees} from '../src/estate.js';
import {buildOrangery,buildGlass} from '../src/orangery-detail.js';
import {palm,perron,setGardenDay,doors,yardKinds,fittings,gardenViews,gardenMap,houses,walls,glassRoom,atGardenDoor} from '../src/glassPlan.js';
import {indoorTitle,indoorBounds} from '../src/indoorMap.js';
import {matches} from '../src/map.js';
import {gardenFlags,roads,privateWalks,palmWalkX} from '../src/grounds.js';
import {frontageBeds,esplanadeWalk,esplanadeSeats,esplanadeUrns,esplanadeYews,orangeTubs} from '../src/garden-detail.js';
import {localMesh} from '../src/mesh.js';
import {resumePosition} from '../src/tourState.js';

assert.equal(houses.length,19);
assert.equal(fittings.filter(b=>b.kind==='tub').length,24);
for(const b of [...walls,...fittings]) assert.ok(!canStand(b.x,b.z),JSON.stringify(b));
for(const door of doors) {
  const {x,z,axis,side}=door;
  const dx=axis==='x'?side:0,dz=axis==='z'?side:0;
  if(!door.inside) assert.ok(atGardenDoor(x+dx*1.37,z+dz*1.37));
  let h;
  for(let j=-9;j<=13;j++) {
    const a=x+dx*j/10,b=z+dz*j/10;
    assert.ok(canStand(a,b),'Door '+door.site.name+' '+a+', '+b);
    if(h!==undefined) assert.ok(Math.abs(ground(a,b)-h)<.17,'Threshold '+door.site.name);
    h=ground(a,b);
  }
}
// Both forcing runs are now named destinations, with separate plans.
assert.equal(matches('vinery').length,2);
assert.equal(glassRoom(-241.5,-99).key,'vine');
const labels=[];
gardenMap({translate(){},fillRect(){},beginPath(){},arc(){},fill(){},fillText(t){labels.push(t);}},
  {},{x:-241.5,z:-99},12,false);
assert(labels.includes('Vinery · North') && labels.includes('Peach house'));
for(const v of gardenViews) {
  assert.ok(matches(v.label).includes(views.indexOf(v)));
  const s=glassRoom(v.x,v.z);
  assert.equal(indoorTitle(v,false),s.name);
  assert.equal(indoorTitle(v,true),null);
  assert.ok(indoorBounds(v,false).garden);
  assert.ok(canStand(v.x,v.z) && !canStand(v.x,v.z,true));
  assert.ok(resumePosition({...v,riding:false,survey:false}));
  assert.ok(Math.abs(ground(v.x,v.z)-terrain(s.x,s.z)-s.lift)<.001);
}
// The exterior view and the curved flagstone path to the winter gallery.
assert.ok(canStand(-265,-24));
assert.deepEqual(gardenFlags[0],[-290.3,-63]);
assert.deepEqual(gardenFlags.at(-1),[-260,-63]);
for(let i=1;i<gardenFlags.length;i++) {
  const [x,z]=gardenFlags[i-1],[u,v]=gardenFlags[i];
  for(let j=0;j<=10;j++) assert(canStand(x+(u-x)*j/10,z+(v-z)*j/10));
}
// Walk the entire length of the collection and each forcing-house aisle.
for(let i=0;i<=680;i++) assert.ok(canStand(-280,-57.5+i/10));
for(let i=0;i<=214;i++) for(const z of [-25.2,-24,-22.8])
  assert.ok(canStand(-290.3+i/10,z),'Clear passage through both palm-house doors');
assert.deepEqual(doors.filter(d=>d.site.key==='wing').map(d=>d.z),[-60,12]);
assert.deepEqual(doors.filter(d=>d.site===palm && !d.inside).map(d=>d.z),[-24,-24]);
// The west door leads to a level apron beside the northern lime walk.
for(let z=8;z<12;z+=.125)
  assert(Math.abs(terrain(-280.5,z+.125)-terrain(-280.5,z))<.01);
for(const s of houses.filter(s=>s.h<2)) {
  for(let j=-100;j<=100;j++) assert.ok(canStand(s.x,s.z+j/10));
}
for(const build of [buildOrangery,buildGlass]) {
  const {data}=localMesh(build),materials=new Set();
  for(let i=0;i<data.count;i++) {
    const k=i*20;
    assert.ok(Number.isFinite(data.xyz[i*5]+data.xyz[i*5+1]+data.xyz[i*5+2]));
    assert.ok(data.bytes[k+12]||data.bytes[k+13]||data.bytes[k+14]);
    materials.add(data.bytes[k+19]);
    const x=data.xyz[i*5],y=data.xyz[i*5+1],z=data.xyz[i*5+2];
    if(x> -290.3 && x< -269 && Math.abs(z+24)<1.2)
      assert(y<=terrain(palm.x,palm.z)+.5 || y>=terrain(palm.x,palm.z)+2.55,'Glazing or joinery in the palm-house passage');
  }
  if(build===buildGlass) assert.deepEqual([...materials],[22]);
  else {
    assert.ok(!materials.has(22));
    // Check the visible joinery as well as collision clearance at each threshold.
    const entrances=doors.filter(d=>yardKinds.includes(d.site.key));
    assert.equal(entrances.length,12);
    for(const {site,axis,x,z,opening} of entrances) {
      const y=terrain(x,z);
      for(let i=0;i<data.count*5;i+=5) {
        const u=data.xyz[i]-x,v=data.xyz[i+2]-z,h=data.xyz[i+1]-y;
        if(h<=.23 || h>=2.45 || Math.abs(axis==='x'?u:v)>=.72) continue;
        assert.ok(Math.abs(axis==='x'?v:u)>=opening/2-.2,site.name+' doorway obstructed');
      }
    }
    for(const id of [15,16,17,30,37,93,101,103,104,105,106,107]) assert.ok(materials.has(id));
  }
}

// The two bedroom vistas and the graded walk from the parterre.

assert.equal(palm.x+palm.w/2,-273.5);
for(const x of [-39.21,-35.05]) for(let z=0;z<=86;z++)
  assert(!glassRoom(x,z));
const level=(x,z)=>terrain(x,z)+lift(x,z);
for(const site of houses) for(const u of [-.5,.5]) for(const v of [-.5,.5])
  assert(Math.abs(level(site.x+site.w*u,site.z+site.d*v)-level(site.x,site.z))<.01,site.name);
assert(matches('esplanada').includes(views.findIndex(v=>v.label==='Orangery')));
const view=views.find(v=>v.label==='Orangery');
assert.equal(view.yaw,-Math.PI/2);
assert.equal(view.z,-24);
assert.equal(palm.z,-24);
for(const [,z] of esplanadeWalk) assert.equal(z,palm.z);
for(const {z} of doors.filter(d=>d.site===palm && d.axis==='x')) assert.equal(z,palm.z);
// The new upper arcade crosses the old allée. Keep the separate
// approach on its own, lower bench in front of the glasshouse.
for(let j=0;j<=300;j++) {
  const x=-260-j/10;
  for(const offset of [-1,0,1]) assert(canStand(x,palm.z+offset),'central arch at '+x);
  if(j) assert(Math.abs(ground(x,palm.z)-ground(x+.1,palm.z))<.13);
}
assert.equal(orangeTubs.length,24);
assert.equal(houses.filter(s=>s.h<2).length,8);
assert(!canStand(-230.5,-24));
for(const x of [-249,-275])for(let z=22;z<77;z+=.2)assert(canStand(x,z),[x,z]);

for(let i=0;i<8;i+=2) {
  const [x,z]=orangeTubs[i];
  assert.deepEqual(orangeTubs[i+1],[x,2*palm.z-z]);
  if(i) assert(orangeTubs[i-2][0]-x>=2);
}
for(const [x,z] of [...esplanadeUrns,...esplanadeSeats,...esplanadeYews]) assert(!canStand(x,z));
for(const outline of frontageBeds) for(const [x,z] of outline) assert(!canStand(x,z));
// Both entrances lead directly onto the transverse walk of the north bosquets.
for(const x of [-249,-280]) for(let i=0;i<100;i++) {
  const z=12+i/10;
  assert(canStand(x,z));
  assert(Math.abs(level(x,z+.1)-level(x,z))<.012);
}
console.log('Orangery axis, paired gardens, service yard and both glasshouse doors passed.');

// Walk the full flight and the short returns beside the urns.
assert.equal(perron.z,palm.z);
assert.equal(perron.width,10.8);
for(const offset of [-3,0,3]) {
  const h=[-268.4+1e-6,-268.6,-269,-269.4].map(x=>ground(x,palm.z+offset));
  for(let i=1;i<h.length;i++) assert(Math.abs(h[i]-h[i-1]-.12)<1e-5);
}
for(const side of [-1,1]) for(let j=0;j<60;j++) {
  const z=palm.z+side*(5.8-j*.025);
  assert(canStand(-271,z));
  assert(Math.abs(ground(-271,z)-ground(-271,z-side*.025))<=.121);
}
const [promenade,width]=roads.find(([path])=>path.some(([x,z])=>x===palmWalkX(palm.z) && z===palm.z));
assert.equal(width,2.6);
assert(privateWalks.has(promenade));
assert(Math.abs(palmWalkX(palm.z)-width/2-(perron.x+perron.depth))<1e-5);
for(let i=1;i<promenade.length;i++){
  const [x,z]=promenade[i-1],[u,v]=promenade[i],length=Math.hypot(x-u,z-v);
  for(let j=0;j<=100;j++) for(const k of [-width/2,0,width/2])
    assert(canStand(x+(u-x)*j/100+k*(v-z)/length,z+(v-z)*j/100-k*(u-x)/length));
}
const [tx,tz]=orangeTubs[0],inside=fittings.find(f=>f.kind==='tub');
trees.push([tx,tz,.77,true]);
for(const day of [134,135,278,279]) {
  setGardenDay(day);
  const summer=day===135 || day===278;
  assert.equal(canStand(tx,tz),!summer);
  assert.equal(canStand(inside.x,inside.z),summer);
}
