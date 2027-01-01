import assert from 'node:assert/strict';
import {court,courtGateZ,courtGrade,courtOval,courtFountains} from '../src/palaceThresholds.js';
import {views,canStand,terrain} from '../src/estate.js';
import {matches,areas} from '../src/map.js';
import {localMesh} from '../src/mesh.js';
import {buildRiverFountains} from '../src/riverFountains.js';
assert.equal(court.z-courtGateZ,55);
assert.deepEqual([courtOval.rx,courtOval.rz,courtOval.z],[38,19,-71]);
const mesh=localMesh(buildRiverFountains).data;
assert(mesh.count>0 && mesh.count<24000,'Keep the two fountains below 8,000 triangles');
for(const x of courtFountains) {
  for(let i=0;i<64;i++) {
    const a=Math.PI*i/32;
    const at=r=>[x+Math.cos(a)*r,courtOval.z+Math.sin(a)*r];
    for(const mounted of [false,true]) {
      assert(!canStand(...at(6.4),mounted));
      assert(canStand(...at(7.2),mounted));
    }
    assert(Math.abs(terrain(...at(6.5))-courtGrade)<1e-6);
  }
}
for(const x of [-16,0,16])for(let z=-227.5;z<-92;z+=.25) assert(canStand(x,z),[x,z].join(','));
for(const x of [-30,-10,10,30])assert(!canStand(x,courtGateZ));
for(const name of ['Lime avenue','Dniester fountain','Stryj fountain','Carriage porch']){
  const id=views.findIndex(v=>v.label===name);
  assert(matches(name).includes(id) && areas.palace.ids.includes(id),name);
  const {x,z}=views[id];
  assert(canStand(x,z),name);
}
