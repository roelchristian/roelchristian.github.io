import {buildEsplanade} from '../src/esplanade.js';
import {loggiaDoors} from '../src/loggiaPlan.js';
import {centralLift} from '../src/palaceRoofs.js';
import {palaceFloor} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {wallWeather,width,height} from '../src/palaceWeather.js';
import {carveShield} from '../src/sarnRelief.js';
import {buildPalace} from '../src/palace.js';
import {batches,tri,localMesh} from '../src/mesh.js';
import {palette} from '../src/palacePalette.js';
import {canStand,ground,views} from '../src/estate.js';

// Check the palace by itself, before other buildings share its cells.
buildPalace();
const painted=new Set(), colours=new Set(),materials=new Set(), axes=new Set();
let triangles=0;
const ridges=[0,0,0],upperBays=new Set();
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
    if(kind===11) {
      // Classify by triangle centre. The long pitches extend under
      // the pavilions at both ends of each connecting range.
      const start=(i-i%3)*5;
      const centre=Math.abs((data.xyz[start]+data.xyz[start+5]+data.xyz[start+10])/3);
      const range=centre<17?0:centre<52?1:2;
      ridges[range]=Math.max(ridges[range],y-palaceFloor);
      if(y>palaceFloor+17) assert.ok(Math.abs(x)<65.9,'No projecting roof edges beyond high pavilion hips');
    }
    if(kind===15 && y>palaceFloor+12.4 && y<palaceFloor+12.5 &&
       z>1.95 && bytes[k+14]===127 && i%3===0) {
      const right=data.xyz[(i+1)*5];
      if(right-x>1.39) upperBays.add(Math.round((x+right)*50));
    }
    if(kind===19) {
      assert.ok(z< -44.5 && Math.abs(x)<1.5 && y>palaceFloor+12+centralLift && y<palaceFloor+16.5+centralLift);
      painted.add((bytes[k+16]<<16)|(bytes[k+17]<<8)|bytes[k+18]);
    }
    // One rectangular sheet of glazing per upper opening, on the west
    // front. Exclude the curtains, fanlights, dormers and side elevations.
    if(i%3===0 && kind===15 && z>0 && y>palaceFloor+5 && y<palaceFloor+8 && bytes[k+14]===127) {
      const right=data.xyz[(i+1)*5];
      if(right-x>1.5) axes.add(Math.round((x+right)*50));
    }
  }
}
assert.equal(axes.size,31,'Two former window axes are now open French doors');
for(const [,x] of loggiaDoors) axes.add(Math.round(x*100));
assert.equal(axes.size,33);
assert.equal(upperBays.size,15,'nine raised central bays and two groups of three');
for(const [i,h] of [25.60,18.57,24.55].entries())
  assert.ok(Math.abs(ridges[i]-h)<.01,'VI central, gallery and lantern heights '+ridges);
assert.deepEqual([...materials].sort(),[11,12,13,14,15,16,17,18,19,238,239]);
const mask=wallWeather();
assert.equal(mask.length,width*height);
for(let i=0;i<6;i++) assert.ok(mask.subarray(i*width*224,(i+1)*width*224).some(v=>v>40));
for(const colour of [0x842e30,0xf3ead9,0xe8c789]) assert.ok(painted.has(colour),'Herb Sarn');
for(const colour of Object.values(palette)) assert.ok(colours.has(colour));
const terrace=localMesh(buildEsplanade).data.count/3;
assert.ok(terrace<20000,'Review the cost of the esplanade '+terrace);
// Two 16 m extensions and two extra raised bays add 4,306 triangles above the former ceiling.
assert.ok(triangles-terrace<115000,'Review the cost of the palace mesh '+(triangles-terrace));
batches.clear();
tri([0,0,0],[1,0,0],[0,1,0],0);
assert.equal(batches.values().next().value.data.bytes[19],0,'restore default surface');
batches.clear();
carveShield((x,y,z)=>[x*.001,y*.001,z*.001]);
for(const {data} of batches.values()) for(let i=0;i<data.count;i++) {
  const b=i*20;
  assert.ok(data.bytes[b+16]-data.bytes[b+17]<50,'gate remains limestone');
}
batches.clear();
const court=views.find(v=>v.label==='Court');
assert.ok(canStand(court.x,court.z));
let approachHeight=palaceFloor-.28;
for(let z=-47.4;z<=-44.91;z+=.04) {
  assert.ok(canStand(0,z));
  const h=ground(0,z);
  assert.ok(h>=approachHeight && h-approachHeight<.015 && h<=palaceFloor);
  if(z< -46.61) assert.equal(h,palaceFloor-.28);
  if(z> -45.73) assert.equal(h,palaceFloor);
  approachHeight=h;
}
for(const side of [-1,1]) {
  assert.ok(!canStand(side*3.54,-46.96),'stone newel');
  assert.ok(!canStand(side*2.03,-45.5),'paired columns');
}
console.log('Palace passed:', triangles, 'triangles, 33 garden axes, raised pavilions and mansards, stairs and portal.');
