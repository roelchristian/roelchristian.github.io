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
  // Independent of the palace boarding point. Check the two actual legs.
  assert.deepEqual([stages[2]-stages[1],stages[3]-stages[2]].map(Math.round),[2597,3939]);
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

import {firstLane,firstLaneLot,sideRoads} from '../src/liszniaPlan.js';

test('Lisznia school and orchard circuits admit a horse across the bends',()=>{
  const lots=premises.slice(firstLaneLot);
  assert.ok(lots.some(b=>b.kind==='school'));
  assert.ok(lots.filter(b=>b.kind==='cottage').length>=24);
  for(const [line,width] of sideRoads.slice(firstLane)){
    assert.ok(width>2);
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z,l=Math.hypot(dx,dz);
      const n=Math.ceil(l*4);
      for(let j=0;j<=n;j++)for(const offset of [-1,0,1]){
        const u=x+dx*j/n+dz*offset/l,v=z+dz*j/n-dx*offset/l;
        assert.ok(canStand(u,v,true),JSON.stringify([u,v]));
      }
    }
  }
});

import {villageWell,villagePlots} from '../src/liszniaPlan.js';

test('Classroom aisles, village well and working yards match their footprints',()=>{
  const room=premises.find(p=>p.kind==='school');
  assert.equal(room.face,-1);
  const level=ground(room.x,room.z);
  for(let v=-7;v<=7;v+=.25){
    assert.ok(canStand(...room.at(0,v)));
    for(const u of [-4,0,4])assert.ok(Math.abs(ground(...room.at(u,v))-level)<.01);
  }
  for(const u of [-2.15,2.15])for(const v of [-4,-2.35,2.1,3.75,5.4])
    assert.ok(!canStand(...room.at(u,v)));
  for(const [u,v] of [[-2.2,-6.3],[3.91,-6.68],[2.3,7.42]])assert.ok(!canStand(...room.at(u,v)));
  const [x,z]=villageWell;
  for(const a of [x,x+2.5]){
    assert.ok(!canStand(a,z));
    for(const s of [-1,1])assert.ok(canStand(a,z+s*2,true));
  }
  for(const {kind,x,z} of villagePlots)if(kind!=='bed')assert.ok(!canStand(x,z));
});

import {barDrives,cordwood} from '../src/lowerPlan.js';
test('Bar farm drives admit a rider and the timber stacks leave the ride clear',()=>{
  for(const [line,width] of barDrives)for(let j=1;j<line.length;j++){
    const [x,z]=line[j-1],dx=line[j][0]-x,dz=line[j][1]-z;
    const n=Math.ceil(2*Math.hypot(dx,dz));
    for(let k=0;k<=n;k++){
      const u=x+k*dx/n,v=z+k*dz/n;
      assert.ok(canStand(u,v,true),JSON.stringify([u,v,width]));
    }
  }
  for(const [x,z] of cordwood){
    assert.ok(!canStand(x,z,true));
    for(const d of [-2,0,2])assert.ok(canStand(roadX(z)+d,z,true));
  }
});

import {postFields} from '../src/lowerPlan.js';
import {postDrives,postPlotStart} from '../src/liszniaPlan.js';
import {riverX} from '../src/regionPlan.js';
test('Lisznia suburb approaches clear both wheel tracks and the field ends',()=>{
  assert.ok(postDrives.length>40 && postFields.length>40);
  for(const [line,width] of postDrives)for(let j=1;j<line.length;j++){
    const [x,z]=line[j-1],dx=line[j][0]-x,dz=line[j][1]-z,len=Math.hypot(dx,dz);
    const steps=Math.ceil(len*2);
    for(let k=0;k<=steps;k++)for(const d of [-width/2,0,width/2]){
      const u=x+dx*k/steps+dz*d/len,v=z+dz*k/steps-dx*d/len;
      assert.ok(canStand(u,v,true),JSON.stringify([u,v]));
    }
  }
  for(const [a,b,l,r] of postFields){
    for(let e=a;e<=b;e++)for(const x of [roadX(-e),riverX(-e)])
      assert.ok(x<l-20||x>r+20);
    for(const {x,z,w,d} of [...premises,...villagePlots.slice(postPlotStart)])
      assert.ok(x+w/2<l||x-w/2>r||-z+d/2<a||-z-d/2>b,JSON.stringify([a,b,x,z]));
  }
});
