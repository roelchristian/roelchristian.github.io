import assert from 'node:assert/strict';
import test from 'node:test';
import {eastViews,premises} from '../src/liszniaPlan.js';
import {buildLisznia,liszniaDetail} from '../src/lisznia.js';
import {localMesh} from '../src/mesh.js';
import {buildRider,cartPose} from '../src/roadCart.js';
import {stages,carriageControls,carriagePoint} from '../src/carriage.js';
import {ground,canStand} from '../src/estate.js';
import {travel} from '../src/travel.js';
import {roadX} from '../src/regionPlan.js';
import {planRoute} from '../src/mapRoutes.js';
import {toEdge} from '../src/forestPlan.js';
import {lowerRenderer} from '../src/lowerValley.js';

test('Road, traffic lanes, doorways and wayfinding',()=>{
  assert.deepEqual(stages.slice(0,4).map(Math.round),[0,5540,8137,12076]);
  for(const dir of [-1,1]){
    for(let s=stages[1];s<=stages[3];s+=.9)for(const offset of [0,2.16]){
      const {x,z}=cartPose(s,dir,offset);
      assert.ok(canStand(x,z,true)&&toEdge(x,z)>100,JSON.stringify({s,x,z}));
    }
    const cam=carriagePoint(stages[dir===1?1:3],dir),motion={};
    Object.assign(cam,{yaw:cam.heading,pitch:0,y:ground(cam.x,cam.z)+2.52});
    const arrived=()=>dir===1?cam.z<=-9598:cam.z>=-4502;
    for(let i=0;i<5300&&!arrived();i++){
      travel(cam,.1,{mounted:true,f:1,galloping:true,followRoads:true,still:true},motion);
      assert.ok(Math.abs(cam.x-roadX(cam.z))<3.8,JSON.stringify([cam.x,cam.z]));
    }
    assert.ok(arrived(),String(cam.z));
  }
  for(const v of eastViews){
    assert.ok(canStand(v.x,v.z,true));
    assert.ok(planRoute({x:25,z:-4500,mounted:true},v).points.length>2);
  }
  for(const b of premises.filter(p=>p.face)){
    for(let u=-b.depth/2-4;u<.5;u+=.25)assert.ok(canStand(...b.at(u,0)),b.kind);
    assert.ok(!canStand(...b.at(0,0),true));
    assert.ok(!canStand(...b.at(0,b.span/2)));
  }
});
test('Onward and return carriages at both intermediate stops',t=>{
  const old=globalThis.document;
  const node=()=>({children:[],append(b){this.children.push(b)},style:{},setAttribute(){}});
  globalThis.document={body:node(),createElement:node};
  t.after(()=>globalThis.document=old);
  const camera={x:25,z:-4500},trip=carriageControls(camera,ground,()=>'de',()=>{});
  const panel=document.body.children[0], [,back,,, ,onward]=panel.children;
  for(const [i,b] of [[2,onward],[3,onward],[2,back],[1,back]]){
    trip.step(.1,false,false,false);
    assert.equal(panel.hidden,false);
    assert.equal(onward.hidden,false);
    b.onclick();
    assert.equal(camera.carriage.target,stages[i]);
    for(let n=0;camera.carriage&&n<12000;n++)trip.step(.1,false,false,false);
    assert.equal(camera.carriage,null);
    assert.equal(camera.z,carriagePoint(stages[i],1).z);
  }
});
test('Village geometry and both tiers of streamed roadside detail',()=>{
  for(const build of [buildRider,buildLisznia]){
    const {data}=localMesh(build),xyz=data.xyz;
    assert.ok(data.count>1000);
    for(let j=0;j<data.count*5;j+=5)assert.ok(Number.isFinite(xyz[j]+xyz[j+1]+xyz[j+2]));
  }
  let bytes=0,count=0,uploads=0;
  const upload=b=>{b.buffer=b.data.count*20; bytes+=b.buffer;count++;uploads++};
  upload.release=n=>{bytes-=n;count--};
  const render=lowerRenderer({deleteVertexArray(){},deleteBuffer(){}},upload,()=>{});
  for(const detailed of [true,false])for(let i=51;i<=105;i++){
    const z=-96*i;
    const before=uploads;
    render({x:roadX(z),z,detailed},()=>true);
    assert.ok(uploads-before<=1&&count<=5&&bytes<4*1024*1024);
    if(detailed)localMesh(()=>liszniaDetail(i));
  }
  render({x:0,z:0},()=>true);
  assert.equal(bytes,0);
});
