import assert from 'node:assert/strict';
import {yardPlans,yardDoors,yardViews} from '../src/yardPlan.js';
import {serviceDoor,serviceStep,crossService,serviceRoom} from '../src/servicePlan.js';
import {indoorBounds} from '../src/indoorMap.js';
import {position,resumePosition} from '../src/tourState.js';
import {roomGeometry,prepareRooms} from '../src/roomGeometry.js';
import {canStand} from '../src/estate.js';
import {buildings} from '../src/grounds.js';
import {folwarkPlans} from '../src/folwarkPlan.js';
import {studPlans} from '../src/studPlan.js';
import {stableLots} from '../src/stableDetails.js';

// Moving a shell without its interior would prevent the outside leaf
// cutter finding its door, even though the interior walk still passed.
for(const {id,x,z,w,d} of studPlans) {
  assert(buildings.some(([kind,a,b,u,v])=>kind===(id==='workhorses'?'stable':id) &&
    x===a && z===b && w===u && d===v),id+' exterior matches room plan');
}
for(const [x,z] of stableLots) assert(!canStand(x,z),'Yard fitting '+[x,z]);
for(let z=-253;z>=-257;z-=.5) for(let x=99;x<=128;x+=.25)
  assert(canStand(x,z,true),'Clear mounted passage through open gates '+[x,z]);

assert.equal(yardPlans.size,studPlans.length+folwarkPlans.length);
{
  const {x,z,loft}=yardPlans.get('granary');
  const c={service:'granary',serviceRise:0};
  for(let n=0;n<=50;n++)assert(serviceStep(c,x,z+10+.2*n));
  assert.equal(c.serviceRise,loft.rise);
  assert(!serviceStep(c,x,z+15),'No step over the stair rail');
  for(const [,u,v] of loft.items)assert(!serviceStep(c,x+u,z+v));
  for(let n=50;n>=0;n--)assert(serviceStep(c,x,z+10+.2*n));
  assert.equal(c.serviceRise,0);
}
// Keep both shoulders clear on entry, including off-centre barn doors.
for(const p of folwarkPlans){
  for(const door of yardDoors.filter(d=>d.service===p.id)){
    const {x,z,dx,dz,width}=door;
    for(const depth of [.75,1.2,1.8])for(const offset of [-.38,0,.38]){
      const t=width*offset;
      assert(serviceStep({service:p.id,serviceRise:0},x-dx*depth+dz*t,z-dz*depth-dx*t),
        p.id+' entrance '+[x,z,depth,t]);
    }
  }
  for(const items of [p.items,p.loft?.items||[]]) {
    items.forEach(([type,x,z,w,d],i)=>{
      for(const [other,a,b,c,e] of items.slice(i+1))
        assert(Math.abs(x-a)>=(w+c)/2-1e-6||Math.abs(z-b)>=(d+e)/2-1e-6,
          p.id+' overlap '+[type,x,z,other,a,b]);
    });
  }
}
let largest=0;
for(const p of yardPlans.values()) {
  const doors=yardDoors.filter(d=>d.service===p.id);
  assert(doors.length);
  const entry=crossService({},doors[0]);
  const camera={...entry,label:'Stable yard',boats:[]};
  assert.equal(resumePosition(position(camera,false,false))?.service,p.id);
  if(yardViews.has(p.id)) {
    const [a,b]=yardViews.get(p.id);
    assert(serviceStep(camera,p.x+a,p.z+b),p.id+' starting view');
  }
  const bounds=indoorBounds(camera,false);
  assert.deepEqual(bounds,{title:p.label,x:p.x,z:p.z,width:p.d,height:p.w});
  // Flood each building from a single door, using the walker's real
  // clearances. Include spaces on the far side of the cross passages.
  const seen=new Set(),rooms=new Set(),exits=new Set();
  const queue=[[0,0]];
  for(const [i,j] of queue) {
    const key=i*1000+j;
    if(seen.has(key)) continue;
    seen.add(key);
    const x=entry.x+i*.2,z=entry.z+j*.2;
    if(!serviceStep(camera,x,z)) continue;
    camera.x=x;camera.z=z;
    rooms.add(serviceRoom(camera));
    exits.add(serviceDoor(camera,false));
    queue.push([i+1,j],[i-1,j],[i,j+1],[i,j-1]);
  }
  for(const [label] of p.rooms) assert(rooms.has(label),p.id+' '+label);
  for(const d of doors) {
    const outside=crossService(entry,d);
    assert(exits.has(d),JSON.stringify(d));
    assert(canStand(outside.x,outside.z,true),JSON.stringify(d));
    assert.equal(serviceDoor(outside,false),d);
  }
  for(const [,a,b] of p.items) assert(!serviceStep(camera,p.x+a,p.z+b));
  const {mesh,lights}=roomGeometry(p.id,true);
  assert(!lights && mesh.wash.length===256*256*4);
  assert(mesh.data.count>0 && mesh.data.count%3===0);
  for(const run of mesh.runs) assert([run.l,run.r,run.n,run.f,run.b,run.t].every(Number.isFinite));
  {
    // Entering again must restore precisely the same repairs and scuffs.
    const repeat=roomGeometry(p.id,true).mesh;
    assert.deepEqual(repeat.data.bytes,mesh.data.bytes);
    assert.deepEqual(repeat.wash,mesh.wash);
  }
  largest=Math.max(largest,mesh.data.count);
}
let freed=0;
const gl={isContextLost:()=>false,bindVertexArray(){},deleteBuffer(){freed++;},deleteVertexArray(){}};
const cache=prepareRooms(gl,()=>{},false);
for(const name of ['stable','coach','granary','forge','stable']) cache.get(name);
assert.equal(freed,2);
console.log(yardPlans.size,'ranges,',yardDoors.length,'doors, all rooms reached. Largest mesh',largest,'vertices.');
