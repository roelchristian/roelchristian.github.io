import assert from 'node:assert/strict';
import {buildPalace} from '../src/palace.js';
import {localMesh,sceneBlocks} from '../src/mesh.js';
import {travel,eyeHeight} from '../src/travel.js';
import {position,resumePosition} from '../src/tourState.js';
import {courtStairPath,courtHeight,lakeWalk,courtLayer,visibleFromPalace} from '../src/courtPlan.js';
import {canStand,ground} from '../src/estate.js';
import {courtOval,palaceFloor} from '../src/palaceThresholds.js';
for(const x of [-34.2,-31,-27.8,33]){
  assert(!canStand(x,-15.8,false));
  assert(canStand(x,-17,false));
}
for(const sign of [-1,1]) {
  const c={x:sign*31,z:-46,label:'Court',boats:[],pitch:0,y:ground(sign*31,-46)+eyeHeight(false)};
  assert(!canStand(sign*31,-32,true));
  assert(!canStand(sign*25,-32,false));
  for(const [u,v] of [[31,-23],[18,-23],[44,-23],[31,-17]]){
    assert(canStand(sign*u,v,false));
    assert(!canStand(sign*u,v,true));
  }
  const path=[[31,-29.5,0],...courtStairPath,[0,-2.86,16.5]];
  const reverse=path.slice(0,-1).reverse().map(([x,z,h])=>[-x,z,h]);
  for(const [u,z,h] of [...path,...reverse,[-31,-46,0]]){
    const x=u*sign;
    const d=Math.hypot(x-c.x,z-c.z);
    const n=Math.ceil(d/.1);
    c.yaw=Math.atan2(x-c.x,c.z-z);
    for(let i=0;i<n;i++){
      const before=c.y;
      travel(c,d/n/2.65,{f:1,footPace:1},{});
      assert(Math.abs(before-c.y)<.2,'jump at '+[c.x,c.z]);
    }
    assert(Math.hypot(c.x-x,c.z-z)<.025,'blocked approaching '+[x,z,h]+' at '+[c.x,c.z,c.courtRise]);
    assert.equal(c.courtRise||0,h);
    const saved=resumePosition(position(c,false,false));
    assert(saved,'restore '+[x,z,h]);
    assert.equal(saved.courtRise,h);
    if(h>0)assert(Math.abs(saved.y-palaceFloor-.055-h-eyeHeight(false))<.01);
  }
  assert.equal(courtHeight(25,-1.6,lakeWalk.height),null);
  assert.equal(courtHeight(25,-4.25,lakeWalk.height),null);
}
for(let i=0;i<120;i++){
 const a=i*Math.PI/60;
 assert(canStand(courtOval.rx*Math.sin(a),courtOval.z+courtOval.rz*Math.cos(a),true));
}
// The mesh and the collision layer have separate sources. A roof pitch
// or the back of a pediment must never pass through the promenade.
const {data:{xyz,count}}=localMesh(buildPalace);
for(let i=0;i<count*5;i+=15) {
  const range=k=>[Math.min(xyz[i+k],xyz[i+k+5],xyz[i+k+10]),Math.max(xyz[i+k],xyz[i+k+5],xyz[i+k+10])];
  const [l,r]=range(0),[b,t]=range(1),[back,front]=range(2);
  if(b>palaceFloor+lakeWalk.height+2.23 || t<palaceFloor+lakeWalk.height+.12)continue;
  assert(l>=51.45 || r<=-51.45 || front<=lakeWalk.back+.34 || back>=lakeWalk.front-.34,
    'Blocked roof walk at '+[l,r,b,t,back,front]);
}
// Both exterior staircases must survive spatial batching, without
// obscuring the retained room survey indoors.
const blocks=sceneBlocks(buildPalace);
const courts=blocks.filter(b=>b.layer===courtLayer);
assert.deepEqual(courts.map(b=>b.x),[-34,34]);
assert.equal(blocks.reduce((n,b)=>n+b.data.count,0),count);
assert.equal(blocks.filter(visibleFromPalace).length,blocks.length-2);
for(const block of courts){
  assert(!visibleFromPalace(block));
  const {bytes,count}=block.data;
  assert(count>0 && block.radius>0);
  // Five landing lamps and one arch lamp. Scheduled light belongs only on glass.
  const windows=new Map();
  let panes=0;
  for(let i=0;i<count;i+=3){
    const id=bytes[i*20+15];
    if(id===121){
      assert.equal(bytes[i*20+19],0);
      panes++;
    }else if(id){
      assert.equal(bytes[i*20+19],15);
      windows.set(id,(windows.get(id)||0)+1);
    }
  }
  assert.deepEqual(windows,new Map([[16,22],[18,26],block.x<0?[29,24]:[26,12]]));
  assert.equal(panes,6*6*2);
}
console.log('Inner court entrances, three flights, roof crossing, opposite descent, visit restoration and carriage oval passed.');
