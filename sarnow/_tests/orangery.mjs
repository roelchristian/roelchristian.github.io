import assert from 'node:assert/strict';
import {canStand,ground,terrain,views} from '../src/estate.js';
import {buildOrangery,buildGlass} from '../src/orangery-detail.js';
import {doors,yardKinds,fittings,gardenViews,gardenMap,houses,walls,glassRoom,atGardenDoor} from '../src/glassPlan.js';
import {indoorTitle,indoorBounds} from '../src/indoorMap.js';
import {matches} from '../src/map.js';
import {gardenFlags} from '../src/grounds.js';
import {esplanadeBeds} from '../src/garden-detail.js';
import {localMesh} from '../src/mesh.js';
import {resumePosition} from '../src/tourState.js';

assert.equal(houses.length,10);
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
// The vineries are walkable without a destination pin or plan label.
assert.deepEqual(matches('vinery'),[]);
assert.deepEqual(matches('grapes'),[]);
assert.equal(glassRoom(-80.8,43).key,'vine');
const labels=[];
gardenMap({translate(){},fillRect(){},beginPath(){},arc(){},fill(){},fillText(t){labels.push(t);}},
  {},{x:-80.8,z:43},12,false);
assert(!labels.some(t=>t.startsWith('Vinery')));
assert(labels.some(t=>t.startsWith('Peach house')));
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
assert.ok(canStand(-61,15.65));
assert.deepEqual(gardenFlags[0],[-86.1,18.66]);
assert.deepEqual(gardenFlags.at(-1),[-65,16.46]);
for(let i=1;i<gardenFlags.length;i++) {
  const [x,z]=gardenFlags[i-1],[u,v]=gardenFlags[i];
  for(let j=0;j<=10;j++) assert(canStand(x+(u-x)*j/10,z+(v-z)*j/10));
}
// Walk the entire length of the collection and each forcing-house aisle.
for(let i=0;i<=660;i++) assert.ok(canStand(-65,16.5+i/10));
for(let i=0;i<=200;i++) assert.ok(canStand(-74.5+i/10,49.5));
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
  }
  if(build===buildGlass) assert.deepEqual([...materials],[22]);
  else {
    assert.ok(!materials.has(22));
    // Check the visible joinery as well as collision clearance at each threshold.
    const entrances=doors.filter(d=>yardKinds.includes(d.site.key));
    assert.equal(entrances.length,8);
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
const palm=houses.find(s=>s.key==='palm');
assert.equal(palm.x+palm.w/2,-56.5);
for(const x of [-39.21,-35.05]) for(let z=0;z<=86;z++)
  assert(!glassRoom(x,z));
for(const site of houses) for(const u of [-.5,.5]) for(const v of [-.5,.5])
  assert(Math.abs(terrain(site.x+site.w*u,site.z+site.d*v)-terrain(site.x,site.z))<.01,site.name);
assert(matches('esplanada').includes(views.findIndex(v=>v.label==='Orangery')));
for(let j=0;j<=275;j++) {
  const x=-29-j/10,t=Math.min(1,Math.max(0,(j-75)/130)),z=51-1.5*t*t*(3-2*t);
  for(const offset of [-1,0,1]) assert(canStand(x,z+offset));
  if(j) assert(Math.abs(ground(x,z)-ground(x+.1,z))<.13);
}
for(const s of [-1,1]) {
  for(const [x,d] of [[-53,8.05],[-50.75,5.4],[-53.73,9.47]])
    assert(!canStand(x,49.5+s*d));
  for(let j=0;j<40;j++) assert(canStand(-55.3,49.5+s*(7+.1*j)));
}

// A continuous gravel walk and two clear transverse passages.
for(let i=0;i<=205;i++) {
  const x=-29-i/10;
  for(const d of [-2.2,0,2.2]) assert(canStand(x,51+d));
  for(const z of [20.5,32,51,67,83]) assert(Math.abs(terrain(x,z)-terrain(x,51))<.001);
}
for(const outline of esplanadeBeds) for(const [x,z] of outline) assert(!canStand(x,z));
for(const x of [-30,-37.64]) for(let i=0;i<=260;i++) assert(canStand(x,38+i/10));
console.log('Orangery, esplanade, two winter galleries, four forcing houses and garden yard passed.');
