import assert from 'node:assert/strict';
import {doors,doorAngle,palaceDoors} from '../src/palaceDoors.js';
import {levels} from '../src/schemePlan.js';
import {insidePalace} from '../src/palaceAccess.js';
import {buildFamilyChapel,canWalkChapel,walkLoftStair,onLoft} from '../src/familyChapel.js';
import {family,chapelDoors,churchDoor,crossThreshold} from '../src/churchPlan.js';
import {canStand} from '../src/estate.js';
import {position,resumePosition} from '../src/tourState.js';
import {indoorBounds,indoorTitle} from '../src/indoorMap.js';
import {travel,eyeHeight} from '../src/travel.js';
import {localMesh,batches} from '../src/mesh.js';

assert.equal(doors.length,58);
for(const door of doors) {
  assert.equal(doorAngle(door,door.s,-11-door.e),Math.PI/2);
  assert.equal(doorAngle(door,100,100),0);
  assert.equal(doorAngle(door,100,100,true),Math.PI/2);
}
for(const [a,b,c,d] of levels[0].furniture) assert(!insidePalace((b+d)/2,-11-(a+c)/2));
function checkMesh({data}) {
  assert(data.count>0 && data.count%3===0);
  for(let i=0;i<data.count;i++) {
    for(let k=0;k<3;k++) assert(Number.isFinite(data.xyz[i*5+k]));
    const id=data.bytes[i*20+19];
    assert(id<70 || id>79);
  }
}
let leaves=0;
const render=palaceDoors(checkMesh,(_,matrix)=>{
  assert(matrix.every(Number.isFinite));
  leaves++;
});
render(0,-11,false);
assert.equal(leaves,doors.reduce((sum,d)=>sum+d.hinges.length,0));
checkMesh(localMesh(buildFamilyChapel));
assert.equal(batches.size,0);

const eye=eyeHeight(false);
const enter=door=>({...crossThreshold(true,door),label:'Chapel',boats:[],y:22+eye});
for(const door of chapelDoors) {
  const out=crossThreshold(false,door), inside=enter(door);
  // Retired garden doors must not open from the park. Preserve old indoor saves.
  assert.equal(churchDoor(out),null);
  assert.equal(churchDoor(out,true),null);
  assert(canWalkChapel(inside.x,inside.z));
  assert.equal(churchDoor(inside),null);
  assert.equal(indoorBounds(inside).width,16);
  const restored=resumePosition(position(inside,false,false));
  assert(restored.inPalace && insidePalace(restored.x,restored.z));
  travel(inside,1.8,{f:-1},{});
  assert.equal(churchDoor(inside),null);
}
const walker=enter(chapelDoors[0]);
for(const [x,z] of [[84,136.19],[78.25,136.19],[78.25,138.2]]) {
  const a=x-walker.x,b=z-walker.z;
  walker.yaw=Math.atan2(a,-b);
  travel(walker,Math.hypot(a,b)/2.65,{f:1},{});
  assert(Math.hypot(x-walker.x,z-walker.z)<.001);
}
assert.equal(indoorTitle(walker),'Sacristy');
assert(!canWalkChapel(84,133.5));
assert(!canWalkChapel(82.15,143.15));

for(const reduced of [true,false]) {
  const c=enter(chapelDoors[0]);
  for(const down of [false,true]) {
    c.yaw=-Math.PI/2;
    travel(c,1,{f:1},{});
    assert.equal(c.stair.down,down);
    assert.equal(churchDoor(c),null);
    walkLoftStair(c,1.6,eye,reduced);
    const resumed=resumePosition(position(c,false,false));
    assert(resumed.inPalace && !resumed.stair);
    if(!reduced) {
      assert.equal(c.stair.time,1.6);
      walkLoftStair(c,3.3,eye);
    }
    assert.equal(c.loft,!down);
    assert((down?canWalkChapel:onLoft)(c.x,c.z));
    assert.equal(indoorTitle(c),down?'Family chapel':'Organ loft');
    assert(resumePosition(position(c,false,false)).inPalace);
  }
}
console.log('Palace leaves and furniture, chapel portals, sacristy, organ stair and reload passed.');
