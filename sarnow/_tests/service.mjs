import assert from 'node:assert/strict';
import {localMesh} from '../src/mesh.js';
import {canStand,views} from '../src/estate.js';
import {travel,eyeHeight} from '../src/travel.js';
import {indoorBounds} from '../src/indoorMap.js';
import {resumePosition,position} from '../src/tourState.js';
import {buildService,serviceLight} from '../src/serviceInterior.js';
import {kitchen,lower,upper,flight,serviceStep,serviceDoor,serviceDoors,crossService,servicePlan,serviceRoom,serviceFloor} from '../src/servicePlan.js';

for(const [p,beds] of [[lower,10],[upper,14]]) {
  assert.equal(p.items.filter(b=>b.kind==='bed').length,beds);
  assert.equal(p.items.filter(b=>b.kind==='chair').length,p.upper?0:16);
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
  for(const room of p===kitchen?p.rooms:[...lower.rooms,...upper.rooms])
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
  const x=59+s,z=-54-e;
  c.yaw=Math.atan2(x-c.x,c.z-z);
  travel(c,Math.hypot(x-c.x,z-c.z)/2.65,{f:1},{});
  near(c.x,x); near(c.z,z);
  near(c.y,serviceFloor+c.serviceRise+eyeHeight(false));
  const saved=position(c,false,false),restored=resumePosition(saved);
  assert.ok(restored);
  near(restored.y,c.y);
  assert.ok(!resumePosition({...saved,riding:true}));
}
walk(6.92,2.125);walk(6.92,3.5);walk(6.92,5.06);near(c.serviceRise,flight/2);
walk(8.47,5.06);walk(8.47,3.48);walk(8.47,1.65);near(c.serviceRise,flight);
assert.ok(indoorBounds(c).title.includes('Women'));
walk(8.47,1.55);walk(6.48,1.55);
walk(5,1.55);walk(5,10.92);walk(7,10.92);
assert.equal(serviceRoom(c),'Senior maid’s room');
walk(5,10.92);walk(5,1.55);walk(8.47,1.55);
walk(8.47,5.06);walk(6.92,5.06);walk(6.92,2.125);
walk(5,2.125);near(c.serviceRise,0);
walk(5,20.84);assert.equal(serviceDoor(c).side,'S');
console.log('Annexe stair, upper passage, room labels, save and return passed.');
