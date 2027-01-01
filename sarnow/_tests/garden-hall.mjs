import assert from 'node:assert/strict';
import {palacePortals} from '../src/palacePortals.js';
import {palaceFloor,thresholds} from '../src/palaceThresholds.js';
import {insidePalace} from '../src/palaceAccess.js';
import {residenceHallFurniture} from '../src/halls.js';
import {travel} from '../src/travel.js';
import {buildEsplanade} from '../src/esplanade.js';
import {localMesh} from '../src/mesh.js';
import {survey} from '../src/residenceSurvey.js';

const terrace=thresholds.find(p=>p.terrace);
const seen=b=>b.l<0&&b.r>0&&b.n<terrace.z&&b.f>terrace.z;
const poses=[];
const doors=palacePortals(()=>{},(_,m)=>poses.push([...m]));
for(const x of [-.94,0,.94]) for(const still of [false,true]) {
  const walker={x,z:6,y:palaceFloor+1.69,yaw:0,pitch:0,inPalace:false,palaceRise:0};
  for(const f of [1,-1]) {
    for(let i=0;i<55;i++) {
      travel(walker,.05,{f,still},{});
      assert.equal(walker.inPalace,walker.z<=terrace.z);
      assert.equal(walker.palaceRise,0);
      const camera={x,z:walker.z+4,walker};
      poses.length=0;
      doors.atCamera(camera,still,seen);
      doors.atCamera(camera,still,seen,false,true);
      assert.equal(poses.length,4);
      assert.deepEqual(poses.slice(0,2),poses.slice(2));
      if(Math.abs(walker.z-terrace.z)<.95) {
        for(const m of poses)assert.equal(m[2],-1);
      }
    }
    assert(f>0?walker.z<0:walker.z>5.9);
  }
}
// Pause in the reveal and back up without letting the pair swing shut.
for(const dz of [0,0,.85,-.85,0,.75,1.5,0]) {
  poses.length=0;
  doors.atCamera({x:0,z:terrace.z+dz},false,seen);
  assert.equal(poses.length,2);
  for(const m of poses)assert.equal(m[2],-1);
}
for(let x=-16;x<=16;x+=.2) assert(insidePalace(x,-9.2));
for(let z=-12;z<2.2;z+=.2) for(const x of [-.65,0,.65])assert(insidePalace(x,z));
const fittings=residenceHallFurniture.filter(([e])=>e<2);
for(const [i,[a,b,c,d]] of fittings.entries()) {
  assert(!insidePalace((b+d)/2,-11-(a+c)/2));
  for(const [l,t,r,f] of fittings.slice(i+1))assert(c<=l||r<=a||d<=t||f<=b);
}

// Check all three paving runs against the surveyed garden front. Include
// the bevels when measuring coverage right up to the door and both returns.
const [north,front,south]=survey[0].rooms.find(r=>r[5]==='Garden hall');
assert.equal(-front,terrace.z);
const deck=localMesh(buildEsplanade).data;
let area=0;
for(let i=0;i<deck.count;i+=3){
  if(deck.bytes[20*i+19]!==14)continue;
  const [[x,z],[u,v],[a,b]]=[0,1,2].map(j=>[deck.xyz[5*(i+j)],deck.xyz[5*(i+j)+2]]);
  const end=Math.max(Math.abs(x),Math.abs(u),Math.abs(a))<6.451?6.9:6;
  if(Math.max(x,u,a)<=north||Math.min(x,u,a)>=south||Math.min(z,v,b)>=end-1e-5)continue;
  assert.ok(Math.min(z,v,b)>=terrace.z,'terrace flags overlap the garden hall floor');
  assert.ok(Math.min(x,u,a)>=north&&Math.max(x,u,a)<=south&&Math.max(z,v,b)<=end+1e-5);
  area+=Math.abs((u-x)*(b-z)-(a-x)*(v-z))/2;
}
assert.ok(Math.abs(area-(south-north)*(6-terrace.z)-12.9*.9)<.001,'incomplete paving at the garden front');
console.log('Garden Hall circulation, furniture and terrace crossings passed.');
