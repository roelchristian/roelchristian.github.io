import test from 'node:test';
import assert from 'node:assert/strict';
import {canStand,ground,views} from '../src/estate.js';
import {townViews,townRoads,churchWalks,townBlocked} from '../src/drohobyczPlan.js';
import {stationViews,stationTrees} from '../src/stationPlan.js';
import {roadX} from '../src/regionPlan.js';
import {toEdge} from '../src/forestPlan.js';
import {lowerRenderer} from '../src/lowerValley.js';
import {travel} from '../src/travel.js';
import {planRoute} from '../src/mapRoutes.js';
import {matches} from '../src/map.js';
import {buildStation} from '../src/station.js';
import {buildTown} from '../src/drohobycz.js';
import {localMesh} from '../src/mesh.js';
import {position,resumePosition} from '../src/tourState.js';

function clear(points,mounted){
  assert.ok(points.length>1);
  for(let j=1;j<points.length;j++){
    const [x,z]=points[j],[a,b]=points[j-1],n=Math.ceil(Math.hypot(a-x,b-z)*3);
    for(let i=0;i<n;i++){
      const u=x+(a-x)*i/n,v=z+(b-z)*i/n;
      assert.ok(canStand(u,v,mounted),'blocked at '+[u,v]);
    }
  }
}
test('The market and railway precinct are reachable, searchable and resumable',()=>{
  for(const v of [...townViews,...stationViews]){
    assert.ok(matches(v.label).includes(views.indexOf(v)));
    assert.ok(canStand(v.x,v.z)&&toEdge(v.x,v.z)>450);
    const saved=position({...v,boats:[],palaceRise:0},false,false);
    assert.equal(resumePosition(saved).z,v.z);
    clear(planRoute({x:roadX(-9600),z:-9600},v).points,false);
  }
  for(const [line] of townRoads)clear(line,true);
  for(const [x,z] of stationTrees)assert.ok(!canStand(x,z));
  const [stop,hall,platform]=stationViews;
  assert.ok(canStand(stop.x,stop.z,true));
  for(const v of [hall,platform]){
    assert.ok(!canStand(v.x,v.z,true));
    const ride=planRoute({...townViews[0],mounted:true},v);
    assert.equal(ride.via,'dismount');
    assert.deepEqual(ride.points.at(-1),[stop.x,stop.z]);
    clear(planRoute(stop,v).points,false);
  }
  clear([[4020,-12900],[4020,-12951]],false);
  assert.ok(!canStand(4020,-12955));
  assert.equal(ground(4020,-12900),-62);
  assert.equal(ground(4380,-10550),-57);
});

test('Follow the post road from the station back to the inn on horseback',()=>{
  const cam={...stationViews[0],yaw:Math.PI,y:-59.48},motion={};
  for(let i=0;i<3200&&cam.z<-9602;i++){
    travel(cam,.1,{mounted:true,f:1,galloping:true,followRoads:true,still:true},motion);
    assert.ok(Math.abs(cam.x-roadX(cam.z))<3.8);
  }
  assert.ok(cam.z>=-9602,String(cam.z));
});

test('Permanent town and station geometry, streamed detail in both directions',()=>{
  for(const build of [buildTown,buildStation]){
    const {data}=localMesh(build),xyz=data.xyz;
    assert.ok(data.count>0);
    for(let j=0;j<data.count*5;j+=5)assert.ok(Number.isFinite(xyz[j]+xyz[j+1]+xyz[j+2]));
  }
  let bytes=0,count=0,uploads=0;
  const upload=b=>{b.buffer=b.data.count*20;bytes+=b.buffer;count++;uploads++};
  upload.release=n=>{bytes-=n;count--};
  const render=lowerRenderer({deleteVertexArray(){},deleteBuffer(){}},upload,()=>{});
  for(const detailed of [true,false])for(let i=0;i<=70;i++){
    const z=-96*(detailed?103+i/2:138-i/2),before=uploads;
    render({x:roadX(z),z,detailed},()=>true);
    assert.ok(uploads-before<=1&&count<=5&&bytes<4*1024*1024);
  }
  render({x:0,z:0},()=>true);
  assert.equal(bytes,0);
});

test('Drohobycz parish church, subsidiary roofs and planted walks',()=>{
  for(const [line] of churchWalks)clear(line,false);
  clear([[4318,-10465],[4318,-10429]],true);
  for(const [x,z] of [[4275,-10423],[4283,-10441],[4291,-10452],[4303.5,-10418.7]])
    assert.ok(townBlocked(x,z,false));
  // The south recess alongside the choir and the north chapel return.
  for(const [x,z] of [[4300,-10444],[4276,-10431],[4291,-10409]])
    assert.ok(!townBlocked(x,z,false));
});
