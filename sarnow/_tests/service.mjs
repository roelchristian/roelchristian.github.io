import assert from 'node:assert/strict';
import {localMesh} from '../src/mesh.js';
import {canStand,views} from '../src/estate.js';
import {travel,eyeHeight} from '../src/travel.js';
import {kitchenWalks} from '../src/grounds.js';
import {indoorBounds,mapFloors} from '../src/indoorMap.js';
import {resumePosition,position} from '../src/tourState.js';
import {buildService,serviceLight} from '../src/serviceInterior.js';
import {kitchen,kitchenUpper,kitchenAttic,lower,upper,attic,flight,serviceStep,serviceDoor,serviceDoors,crossService,servicePlan,serviceRoom,serviceFloor} from '../src/servicePlan.js';

for(const [p,beds] of [[kitchenUpper,12],[lower,12],[upper,22],[attic,4]]) {
  assert.equal(p.items.filter(b=>b.kind==='bed').length,beds);
  if(p===lower) {
    const dining=p.rooms.find(r=>r.name==='Common dining room');
    assert.equal(p.items.filter(b=>b.kind==='chair'&&b.e<dining.r&&b.s>dining.n&&b.s<dining.s).length,24);
  }
}
for(const site of serviceDoors) {
  const inside=crossService({},site),outside=crossService(inside,site);
  assert.ok(canStand(outside.x,outside.z),JSON.stringify(site));
  assert.ok(serviceStep(inside,inside.x,inside.z),JSON.stringify(site));
  assert.equal(serviceDoor(inside),site);
  assert.equal(serviceDoor(outside),site);
  assert.ok(!serviceDoor(outside,true));
  assert.ok(!outside.service);
}
for(const p of [kitchen,lower]) {
  // Flood the actual collision plan in 10 cm steps, through the landing
  // and back out to every external door. Keep duplicate bedrooms distinct.
  const queue=[crossService({},serviceDoors.find(d=>d.service===p.id))];
  const rooms=new Set(),doors=new Set(),visited=new Set();
  for(let i=0;i<queue.length;i++) {
    const c=queue[i],plan=servicePlan(c);
    const e=plan.west-c.z,s=c.x-plan.north;
    const room=plan.rooms.find(r=>e>r.l+.29&&e<r.r-.29&&s>r.n+.29&&s<r.s-.29);
    if(room) rooms.add(room);
    const door=serviceDoor(c);
    if(door) doors.add(door);
    for(const [a,b] of [[.1,0],[-.1,0],[0,.1],[0,-.1]]) {
      const x=c.x+a,z=c.z+b,step={service:p.id,serviceRise:c.serviceRise,x,z};
      if(!serviceStep(step,x,z)) continue;
      const key=Math.round(x*10)+','+Math.round(z*10)+','+Math.round(step.serviceRise*10);
      if(!visited.has(key)) {queue.push(step); visited.add(key);}
    }
  }
  for(const room of p===kitchen?[...kitchen.rooms,...kitchenUpper.rooms,...kitchenAttic.rooms]:[...lower.rooms,...upper.rooms,...attic.rooms])
    assert.ok(rooms.has(room),JSON.stringify(room));
  for(const site of serviceDoors.filter(site=>site.service===p.id)) assert.ok(doors.has(site),site.side);
  const {data}=localMesh(()=>buildService(p.id));
  for(let i=0;i<data.count;i++) for(let j=0;j<3;j++) assert.ok(Number.isFinite(data.xyz[i*5+j]));
  console.log(p.id,rooms.size,'rooms,',doors.size,'outside doors,',data.count/3,'triangles');
}
assert.ok(serviceLight().some(x=>x));
const c={...views.find(v=>v.label==='Servants’ annexe'),boats:[]};
Object.assign(c,crossService(c,serviceDoor(c)));
const near=(a,b)=>assert.ok(Math.abs(a-b)<.001,[a,b].join(' ≠ '));
function walk(e,s) {
  const x=lower.north+s,z=lower.west-e;
  c.yaw=Math.atan2(x-c.x,c.z-z);
  travel(c,Math.hypot(x-c.x,z-c.z)/2.65,{f:1},{});
  near(c.x,x); near(c.z,z);
  near(c.y,serviceFloor+c.serviceRise+eyeHeight(false));
  const saved=position(c,false,false),restored=resumePosition(saved);
  assert.ok(restored);
  near(restored.y,c.y);
  assert.ok(!resumePosition({...saved,riding:true}));
}
walk(6,4.125);
function stair(e,s,up){
  const nearRun=up?e:e+1.55,farRun=up?e+1.55:e;
  const start=c.serviceRise,dist=up?flight:-flight;
  walk(6,s); walk(nearRun,s); walk(nearRun,s+3.51); near(c.serviceRise,start+dist/2);
  walk(farRun,s+3.51); walk(farRun,s); near(c.serviceRise,start+dist); walk(6,s);
}
stair(8.42,1.55,true);
assert.ok(indoorBounds(c).title.includes('Women'));
walk(6,12.28125);walk(8,12.28125);
assert.equal(serviceRoom(c),'Senior maid’s room');
walk(6,12.28125);
stair(7.82,20.33,true);
assert.equal(servicePlan(c),attic);
assert.ok(indoorBounds(c).title.includes('Attic'));
walk(6,5.5);walk(4,5.5);
assert.equal(serviceRoom(c),'Visiting servants');
walk(6,5.5);
stair(7.82,20.33,false);
stair(7.82,20.33,false);
stair(7.82,20.33,true);
stair(8.42,1.55,false);
walk(6,28.84);assert.equal(serviceDoor(c).side,'S');
console.log('Annexe stair, upper passage, room labels, save and return passed.');

// Check the whole width of each outside entrance, including both jambs.
// Testing only the middle missed a press protruding into the larder door.
for(const b of kitchen.doors.filter(b=>b.side)) {
  for(const item of kitchen.items) {
    const [across,depth,w,d]=b.vertical ?
      [item.s-b.s,Math.abs(item.e-b.e),item.d,item.w] :
      [item.e-b.e,Math.abs(item.s-b.s),item.w,item.d];
    assert.ok(depth-d/2>=1.2 || Math.abs(across)-w/2>=b.width/2,
      b.side+' entrance obstructed by '+item.kind);
  }
}
const oven=kitchen.items.find(b=>b.kind==='oven');
for(const b of kitchen.windows) {
  const along=b.vertical?'s':'e',depth=b.vertical?'e':'s';
  const span=b.vertical?'d':'w',thickness=b.vertical?'w':'d';
  assert.ok(Math.abs(oven[depth]-b[depth])-oven[thickness]/2>1 ||
    Math.abs(oven[along]-b[along])>(oven[span]+b.width)/2,'Oven covers a window');
  for(const wall of kitchen.walls) {
    if(wall[span]>.25 || Math.abs(wall[depth]-b[depth])-wall[thickness]/2>.46) continue;
    assert.ok(Math.abs(wall[along]-b[along])>(wall[span]+b.width)/2,
      'Partition crosses window at '+b.side+' '+b[along]);
  }
}
console.log('Kitchen thresholds, window reveals and bakehouse clearances passed.');

// Sample the complete handcart approach and gallery, including the folded
// gate leaves. A clear threshold alone does not guarantee a usable approach.
for(const path of kitchenWalks) {
  for(let i=1;i<path.length;i++) {
    const [a,b]=path[i-1],[u,v]=path[i],n=Math.ceil(Math.hypot(a-u,b-v)*4);
    for(let j=0;j<=n;j++) {
      const x=a+(u-a)*j/n,z=b+(v-b)*j/n;
      assert.ok(canStand(x,z),'Kitchen path blocked at '+x+', '+z);
    }
  }
}
for(const [i,p] of [kitchen,kitchenUpper,kitchenAttic].entries()){
  const camera={service:'kitchen',serviceRise:p.base,x:103.5,z:-45};
  const floors=mapFloors(camera,false);
  assert.equal(floors.current,i);
  assert.equal(floors.levels[i].state.serviceRise,p.base);
  assert.equal(indoorBounds(camera,false).height,i===0?31:15);
}
assert.ok(lower.rooms.some(r=>r.name==='Guest valet’s room'));
assert.ok(lower.items.some(b=>b.kind==='warmer'));
console.log('Kitchen court approaches, three map levels and annexe service fittings passed.');
