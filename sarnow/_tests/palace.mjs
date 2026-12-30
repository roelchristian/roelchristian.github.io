import assert from 'node:assert/strict';
import {buildPalace} from '../src/palace.js';
import {batches,tri} from '../src/mesh.js';
import {palette} from '../src/palacePalette.js';
import {canStand,ground,views} from '../src/estate.js';

// Check the palace by itself, before other buildings share its cells.
buildPalace();
const colours=new Set(),materials=new Set(), axes=new Set();
let triangles=0;
for(const {data} of batches.values()) {
  triangles+=data.count/3;
  for(let i=0;i<data.count;i++) {
    const k=i*20, bytes=data.bytes;
    const [x,y,z]=data.xyz.subarray(i*5,i*5+3);
    assert.ok(Number.isFinite(x+y+z));
    assert.ok(bytes[k+12]||bytes[k+13]||bytes[k+14],'degenerate face');
    colours.add((bytes[k+16]<<16)|(bytes[k+17]<<8)|bytes[k+18]);
    const kind=bytes[k+19];
    materials.add(kind);
    // One rectangular sheet of glazing per upper opening, on the west
    // front. Exclude the curtains, fanlights, dormers and side elevations.
    if(i%3===0 && kind===15 && z>0 && y>27 && y<30 && bytes[k+14]===127) {
      const right=data.xyz[(i+1)*5];
      if(right-x>1.5) axes.add(Math.round((x+right)*50));
    }
  }
}
assert.equal(axes.size,21);
assert.deepEqual([...materials].sort(),[11,12,13,14,15,16]);
for(const colour of Object.values(palette)) assert.ok(colours.has(colour));
assert.ok(triangles<110000,'Review the cost of the palace mesh');
batches.clear();
tri([0,0,0],[1,0,0],[0,1,0],0);
assert.equal(batches.values().next().value.data.bytes[19],0,'restore default surface');
const court=views.find(v=>v.label==='Court');
assert.ok(canStand(court.x,court.z));
for(let z=-27.4;z<=-24.91;z+=.04) {
  assert.ok(canStand(0,z));
  assert.ok(ground(0,z)>=22 && ground(0,z)<23);
}
for(const side of [-1,1]) {
  assert.ok(!canStand(side*3.54,-26.96),'stone newel');
  assert.ok(!canStand(side*2.03,-25.5),'paired columns');
}
console.log('Palace passed:', triangles, 'triangles, 21 garden axes, scheme A, stairs and portal.');
