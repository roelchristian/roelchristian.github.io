import assert from 'node:assert/strict';
import {court,courtGateZ,courtGrade,courtOval,courtLawn} from '../src/palaceThresholds.js';
import {views,canStand,terrain} from '../src/estate.js';
import {matches,areas} from '../src/map.js';
import {localMesh} from '../src/mesh.js';
import {buildCourtLawn} from '../src/courtLawn.js';
assert.equal(court.z-courtGateZ,74);
assert.deepEqual([courtOval.rx,courtOval.rz,courtOval.z],[40,26,-78.5]);
const mesh=localMesh(buildCourtLawn).data;
assert(mesh.count>0 && mesh.count<6000,'Keep the lawn below 2,000 triangles');
for(let i=0;i<128;i++){
  const a=i*Math.PI/64;
  for(const r of [0,.5,1,1.05]) {
    const x=r*courtLawn.rx*Math.sin(a),z=courtOval.z+r*courtLawn.rz*Math.cos(a);
    assert(canStand(x,z));
    assert(Math.abs(terrain(x,z)-courtGrade)<1e-6,[x,z]);
  }
}
for(const x of [-16,0,16])for(let z=-227.5;z<-92;z+=.25) assert(canStand(x,z),[x,z].join(','));
for(const x of [-30,-10,10,30])assert(!canStand(x,courtGateZ));
for(const name of ['Lime avenue','Oval lawn','Court grille','Carriage porch']){
  const id=views.findIndex(v=>v.label===name);
  assert(matches(name).includes(id) && areas.palace.ids.includes(id),name);
  const {x,z}=views[id];
  assert(canStand(x,z),name);
}
