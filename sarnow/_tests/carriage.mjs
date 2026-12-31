import test from 'node:test';
import assert from 'node:assert/strict';
import {carriageLength,carriagePoint,carriageControls} from '../src/carriage.js';
import {canStand,ground} from '../src/estate.js';
import {buildCoach} from '../src/carriageView.js';
import {buildCart,cartPose} from '../src/roadCart.js';
import {localMesh} from '../src/mesh.js';

test('carriage follows the continuous ride in either direction, with safe stops',()=>{
  assert.ok(carriageLength>5000 && carriageLength<6000);
  const end=carriagePoint(carriageLength,1);
  assert.deepEqual([end.x,end.z],[25,-4500]);
  for(let s=0;s<=carriageLength;s+=2){
    const {x,z}=carriagePoint(s,1);
    assert.ok(canStand(x,z),'obstacle at '+[s,x,z]);
    assert.ok(Number.isFinite(ground(x,z)));
    for(const dir of [-1,1]) {
      const p=cartPose(s,dir,2.16);
      assert.ok(Math.abs(Math.hypot(p.x-x,p.z-z)-2.16)<1e-8);
    }
  }
});
test('coach and farm cart build local, finite packed meshes',()=>{
  for(const build of [buildCoach,buildCart]){
    const {data}=localMesh(build);
    assert.ok(data.count>1200);
    const xyz=data.xyz;
    for(let i=0;i<data.count;i++) for(let j=0;j<3;j++) assert.ok(Math.abs(xyz[i*5+j])<6);
  }
});
test('pause, resume, free look, speed controls, return and alight',t=>{
  const node=()=>({style:{},children:[],append(el){this.children.push(el);},prepend(el){this.children.unshift(el);},setAttribute(){}});
  const body=node();
  const previous=globalThis.document;
  globalThis.document={body,createElement:node};
  t.after(()=>globalThis.document=previous);
  const cam={x:0,z:-62},c=carriageControls(cam,ground,()=>'pl',()=>{});
  c.step(.1,false,false,false);
  const [,start,pause,speed,leave]=body.children[0].children;
  assert.match(start.textContent,/klasztoru/);
  start.onclick();
  pause.onclick();
  c.step(.1,false,false,false);
  assert.equal(cam.carriage.s,0);
  pause.onclick();
  speed.onclick();speed.onclick();speed.onclick();
  cam.yaw+=.5;
  c.step(.1,false,false,false);
  assert.ok(Math.abs(cam.yaw-cam.carriage.heading-.5)<1e-6);
  for(let i=0;i<2000 && cam.carriage;i++) c.step(.1,false,false,false);
  assert.equal(cam.z,-4500);
  c.step(.1,false,false,false);
  assert.match(start.textContent,/pałacu/);
  start.onclick();
  for(let i=0;i<2000 && cam.carriage;i++) c.step(.1,false,false,false);
  assert.ok(Math.abs(cam.z+62)<1);
  c.step(.1,false,false,false);
  start.onclick();
  c.step(.1,false,false,false);
  leave.onclick();
  assert.equal(cam.carriage,null);
  assert.equal(cam.y,ground(cam.x,cam.z)+1.69);
});
