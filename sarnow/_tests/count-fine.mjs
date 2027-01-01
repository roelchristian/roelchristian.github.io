import assert from 'node:assert/strict';
import {office,study} from '../src/countFine.js';
import {localMesh} from '../src/mesh.js';
import {palaceFloor} from '../src/palaceThresholds.js';
import {roomCraft} from '../src/roomCraft.js';

for(const [room,x,z,limit] of [[office,15,-16,2600],[study,49.2,-3.4,1800]]) {
  const {data}=localMesh(room.build);
  assert(data.count>0 && data.count<=limit*3);
  assert.deepEqual(data.bytes,localMesh(room.build).data.bytes);
  const camera={x,y:palaceFloor+1.4,z,inPalace:true};
  let uploads=0,draws=0;
  const render=roomCraft({},part=>{
    if(part.data.count===data.count) {
      assert.deepEqual(part.data.bytes,data.bytes);
      uploads++;
    }
  },()=>draws++);
  const visible=box=>{
    if(Math.abs((box.l+box.r)/2-x)>.001 || Math.abs((box.n+box.f)/2-z)>.001) return false;
    const radius=(box.r-box.l)/2;
    for(let i=0;i<data.count;i++) {
      const [a,b,c]=data.xyz.subarray(i*5,i*5+3);
      assert(Math.hypot(a-x,b-camera.y,c-z)<radius);
      assert(data.bytes.subarray(i*20+12,i*20+15).some(Boolean));
    }
    return true;
  };
  for(const detailed of [false,true,true,false]) {
    draws=0;
    render({...camera,detailed},visible);
    assert.equal(draws,Number(detailed));
  }
  assert.equal(uploads,1);
}
