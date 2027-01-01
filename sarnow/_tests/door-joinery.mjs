import assert from 'node:assert/strict';
import {doorsByLevel,palaceDoors} from '../src/palaceDoors.js';
import {palaceFloor} from '../src/palaceThresholds.js';

const meshes=new Set(),seen=[];
const draw=palaceDoors(mesh=>{
  meshes.add(mesh);
  const {bytes}=mesh.data;
  for(let i=0;i<bytes.length;i+=60) {
    assert(bytes[i+12] || bytes[i+13] || bytes[i+14],'Collapsed door face');
  }
},(mesh,matrix)=>{
  assert(meshes.has(mesh));
  seen.push({mesh,pose:Array.from(matrix)});
});
// Check each opening in isolation at both detail levels. A change in
// viewing distance must never change the pivot or the number of leaves.
for(const d of doorsByLevel.flat()) {
  const sample=distance=>{
    draw.reset();
    seen.length=0;
    // The gallery entrance is directly above the reading-room door.
    draw(d.s+distance,-11-d.e,d.level!==2,d.rise,
      box=>Math.abs(box.b-palaceFloor-d.rise)<.001 &&
        Math.abs((box.l+box.r)/2-d.s)<.001 && Math.abs((box.n+box.f)/2+11+d.e)<.001);
    assert.equal(seen.length,d.hinges.length);
    return seen.slice();
  };
  const near=sample(1),far=sample(12);
  for(let i=0;i<near.length;i++) {
    assert.deepEqual(near[i].pose,far[i].pose);
    assert(near[i].mesh.data.count>far[i].mesh.data.count);
  }
}
console.log('Door joinery, mesh normals and hinge transforms passed.');
