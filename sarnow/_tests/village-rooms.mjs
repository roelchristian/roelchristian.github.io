import assert from 'node:assert/strict';
import {villageRooms,stair,upper} from '../src/villageRoomsPlan.js';
import {buildVillageRooms} from '../src/villageRooms.js';
import {localMesh} from '../src/mesh.js';
import {views,terrain,canStand} from '../src/estate.js';
import {crossService,serviceRoom,serviceStep,serviceDoor,servicePassage} from '../src/servicePlan.js';
import {mapFloors,indoorBounds} from '../src/indoorMap.js';
import {resumePosition,position} from '../src/tourState.js';

assert.equal(villageRooms.size,21);
assert.ok(villageRooms.has('village-fire') && villageRooms.has('gendarmerie'));
for(const p of villageRooms.values()) {
  const view=views.find(v=>p.id==='smith'?v.label==='Forge':v.slug===p.id);
  // A reachable door prompt alone does not guarantee a clear landing.
  // Walk both ways across the reveal, including the rotated village lots.
  for(const d of p.doors) {
    const inside=crossService({},d),outside=crossService(inside,d);
    assert.ok(serviceStep(inside,inside.x,inside.z),p.id);
    assert.ok(canStand(outside.x,outside.z),p.id);
    assert.equal(serviceDoor(inside),d);
    assert.equal(serviceDoor(outside),d);
    for(const offset of [0,-.25,.25]) {
      const c={...outside};
      for(const sign of [-1,1]) {
        for(let i=0;i<=69;i++) {
          const t=sign<0?2.08-i*.05:-1.37+i*.05;
          const x=d.x+t*d.dx-offset*d.dz,z=d.z+t*d.dz+offset*d.dx;
          assert.ok(servicePassage(c,x,z) || (c.service?serviceStep(c,x,z):canStand(x,z)),
            p.id+' at '+[d.u,d.v,offset,t]);
          c.x=x;c.z=z;
        }
        assert.equal(c.service,sign<0?p.id:null);
      }
    }
  }
  const first=crossService({},p.doors[0]);
  const [u,v]=p.local(first.x,first.z);
  // Walk in the building's own axes from the street. Include elevation
  // in the key so the dispensary and lodging can occupy the same site.
  const seen=new Set(),doors=new Set(),rooms=new Set(),queue=[{i:0,j:0,...first}];
  for(let k=0;k<queue.length;k++) {
    const c=queue[k],door=serviceDoor(c);
    if(door) doors.add(door);
    const name=serviceRoom(c);
    if(!rooms.has(name)) {
      rooms.add(name);
      const state={...view,...first,...c,boats:[]};
      assert.equal(indoorBounds(state).title,p.label);
      assert.ok(resumePosition(position(state,false,false)),name);
      if(p.levels.length===2)assert.equal(mapFloors(state).current,+upper(c));
    }
    for(const [i,j] of [[c.i-1,c.j],[c.i+1,c.j],[c.i,c.j-1],[c.i,c.j+1]]) {
      const [x,z]=p.world(u+i*.1,v+j*.1);
      const step={i,j,x,z,service:p.id,serviceRise:c.serviceRise};
      if(!serviceStep(step,x,z))continue;
      const key=[i,j,+upper(step)].join(',');
      if(!seen.has(key)) {seen.add(key);queue.push(step);}
    }
  }
  for(const level of p.levels) for(const r of level.rooms) assert.ok(rooms.has(r.name),r.name);
  for(const d of p.doors) {
    assert.ok(doors.has(d),JSON.stringify(d));
    const entry=crossService({},d);
    assert.ok(queue.some(q=>!upper(q)&&Math.hypot(q.x-entry.x,q.z-entry.z)<.08),p.id);
  }
  if(p.id==='village-fire') {
    assert.ok(!serviceStep({...first},...p.world(0,0)),'Hand pump remains solid');
    // Walk from one landing to the other past each side of the engine.
    for(const side of [-1,1]) {
      const clear=(u,v)=>assert.ok(serviceStep({...first},...p.world(side*u,v)),'Pump aisle '+[side*u,v]);
      for(let i=0;i<=31;i++) for(const end of [-2.13,2.13]) clear(i*.05,end);
      for(let i=-42;i<=42;i++) clear(1.55,i*.05);
    }
  }
  for(const look of p.id==='halpern'?[p.look,[-3.44,-2.21]]:[p.look]) {
    const [x,z]=p.world(...look);
    assert.ok(serviceStep({...first},x,z),p.id+look);
    assert.ok(queue.some(q=>!upper(q)&&Math.hypot(q.x-x,q.z-z)<.12),p.id);
  }
  if(p.id==='post-office'){
    const clear=(u,v)=>serviceStep({...first},...p.world(u,v));
    // The counter and the bedroom partition must not be shortcuts.
    assert.ok(!clear(-4,.22) && !clear(1.06,-2.31));
    assert.ok(clear(1.06,2.36) && clear(2.31,0) && clear(-1.06,-2.31));
    assert.ok(!canStand(...p.world(4.55,-4.69)));
    for(let u=0;u<=10;u+=.2)assert.ok(canStand(...p.world(u,-6.6)),'Rear wicket');
  }
  if(p.id==='school') assert.equal(p.levels[0].items.filter(x=>x.kind==='schooldesk').length,15);
  if(p.id==='apothecary') {
    const c={...first,serviceRise:stair.rise};
    for(let i=-23;i<=23;i++)assert.ok(serviceStep(c,...p.world(stair.x,i/10)));
    assert.equal(c.serviceRise,0);
  }
  const {data}=localMesh(()=>buildVillageRooms(p,terrain));
  assert.ok(data.count>3000&&data.count<180000,p.id);
  for(let i=0;i<data.count;i++)for(let j=0;j<3;j++)assert.ok(Number.isFinite(data.xyz[i*5+j]));
  console.log(p.id,doors.size,'doors',data.count/3,'triangles',[...rooms].join(', '));
}
