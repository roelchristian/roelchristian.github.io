import assert from 'node:assert/strict';
import {lowerRenderer} from '../src/lowerValley.js';
import {lowerViews} from '../src/lowerPlan.js';
import {regionalRoad,roadX} from '../src/regionPlan.js';
import {ground,canStand,views} from '../src/estate.js';
import {toEdge} from '../src/forestPlan.js';
import {travel} from '../src/travel.js';
import {matches} from '../src/map.js';

for(const v of lowerViews) {
  assert.ok(matches(v.label).includes(views.indexOf(v)));
  assert.ok(canStand(v.x,v.z,true));
  assert.ok(toEdge(v.x,v.z)>450);
}
for(const dir of [-1,1]){
  const [x,z]=dir===1?regionalRoad[1]:regionalRoad.find(([,z])=>z===-4500);
  const cam={x,z,y:ground(x,z)+2.52,yaw:dir===1?.12:Math.PI,pitch:0};
  const motion={};
  for(let i=0;i<1000 && (dir===1?cam.z>-4490:cam.z<-3320);i++){
    travel(cam,.1,{mounted:true,f:1,galloping:true,followRoads:true,still:true},motion);
    assert.ok(Math.abs(cam.x-roadX(cam.z))<3.7);
    assert.ok(toEdge(cam.x,cam.z)>450);
  }
  assert.ok(dir===1?cam.z<=-4490:cam.z>=-3320);
}
let live=0,created=0,deleted=0,peak=0;
const gl={deleteVertexArray(){deleted++},deleteBuffer(){}};
function upload(block){
  created++;
  block.buffer=block.data.count*20;
  live+=block.buffer;
  peak=Math.max(peak,live);
  block.data=null;
}
upload.release=b=>live-=b;
const draw=lowerRenderer(gl,upload,()=>{});
for(const detailed of [false,true]) for(const dir of [1,-1]) {
  for(let i=0;i<155;i++) {
    const z=dir===1?-3100-10*i:-4650+10*i;
    const before=created;
    draw({x:roadX(z),z,detailed},()=>true);
    assert.ok(created-before<=1);
  }
}
draw({x:0,z:0},()=>true);
assert.equal(live,0);
assert.equal(created,deleted);
assert.ok(peak>0 && peak<4*1024*1024);
console.log('Lower valley peak streamed bytes',peak);
