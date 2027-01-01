import test from 'node:test';
import assert from 'node:assert/strict';
import {roadLoad,roadSpeed,carriageLength,carriagePoint,carriageControls,journeyLength,stages,boardingPoints} from '../src/carriage.js';
import {courtOval} from '../src/palaceThresholds.js';
import {canStand,ground} from '../src/estate.js';
import {buildCoach} from '../src/carriageView.js';
import {buildCart,cartPose,forecourtPose,forecourtSpeed} from '../src/roadCart.js';
import {localMesh} from '../src/mesh.js';

// Measure the approach adjustment at the fixed village inn stop.
// Preserve checks at the same physical points on the original survey.
const shift=894-boardingPoints[6];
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
  for(const build of [buildCoach,buildCart,()=>buildCart(true)]){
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
  const porch=courtOval.z+courtOval.rz;
  const cam={x:0,z:porch},c=carriageControls(cam,ground,()=>'pl',()=>{});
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
  assert.ok(Math.abs(cam.z-porch)<1);
  c.step(.1,false,false,false);
  start.onclick();
  c.step(.1,false,false,false);
  leave.onclick();
  assert.equal(cam.carriage,null);
  assert.equal(cam.y,ground(cam.x,cam.z)+1.69);
});

test('Clear road from the posting inn through the Rynek and around the station forecourt',()=>{
  assert.deepEqual(stages.slice(4).map(s=>Math.round(s+shift)),[13158,15617]);
  assert.equal(journeyLength,stages[5]);
  for(let s=stages[3];s<journeyLength;s+=.8)for(const offset of [-2.16,0,2.16]){
    const {x,z}=cartPose(s,1,offset);
    assert.ok(canStand(x,z,true),String([x,z]));
  }
  for(const inn of [false,true])for(let i=0;i<=40;i++){
    const {x,z,heading}=forecourtPose(i*Math.PI*4.5/40,inn);
    for(const d of [-1.7,0,4.6])assert.ok(canStand(x+d*Math.sin(heading),z-d*Math.cos(heading),true));
    if(i===0||i===40){
      const p=cartPose(inn?stages[3]-35:journeyLength-8,(i===0?1:-1)*(inn?-1:1),4.5);
      assert.ok(Math.hypot(x-p.x,z-p.z)<.01);
    }
  }
});
test('Rynek and station carriage stops, languages and return to the inn',t=>{
  const node=()=>({style:{},children:[],append(el){this.children.push(el)},setAttribute(){}});
  const previous=globalThis.document;
  globalThis.document={body:node(),createElement:node};
  t.after(()=>globalThis.document=previous);
  const cam=carriagePoint(stages[3],1);
  let lang='en';
  const c=carriageControls(cam,ground,()=>lang,()=>{});
  const panel=document.body.children[0], [,back,,speed,,onward]=panel.children;
  for(const [i,button] of [[4,onward],[5,onward],[4,back],[3,back]]){
    c.step(0,false,false,false);
    assert.ok(!panel.hidden&&!button.hidden);
    if(i===5){
      for(const [code,label] of [['en',/station/],['de',/Bahnhof/],['pl',/dworzec/]]){
        lang=code;
        c.step(0,false,false,false);
        assert.match(onward.textContent,label);
      }
    }
    if(cam.z===-12900){
      assert.ok(onward.hidden);
      assert.equal(cam.yaw,0);
      assert.match(back.textContent,/Rynek/);
      onward.onclick();
      assert.ok(!cam.carriage);
    }
    button.onclick();
    if(cam.carriage.rate===1)for(let j=0;j<3;j++)speed.onclick();
    assert.equal(cam.carriage.target,stages[i]);
    for(let j=0;j<500&&cam.carriage;j++)c.step(.1,false,false,false);
    assert.equal(cam.carriage,null);
    const p=carriagePoint(stages[i],1);
    assert.deepEqual([cam.x,cam.z],[p.x,p.z]);
    assert.equal(cam.y,ground(p.x,p.z)+1.69);
  }
});

test('the same hill reverses, the bridge checks the team and slippery roads slow it',()=>{
  const up=roadLoad(1160-shift,1,ground),down=roadLoad(1160-shift,-1,ground);
  assert.ok(up.grade>.03 && down.grade<-.03);
  // At a trot both directions already reach the town speed limit.
  assert.ok(roadSpeed(up,0)<roadSpeed(down,0));
  assert.equal(roadSpeed(up,1),2.67);
  assert.equal(roadSpeed(down,1),2.67);
  const flat={grade:0,bend:0};
  assert.ok(roadSpeed({...flat,grade:-.09},2)<roadSpeed(flat,2));
  assert.ok(roadSpeed({...flat,bend:1},2)<roadSpeed(flat,2));
  for(const dir of [-1,1]){
    const bridge=roadLoad(4838-shift,dir,ground);
    assert.ok(bridge.bridge && roadSpeed(bridge,2)<1.7);
  }
  const wet=roadSpeed(flat,1,{wet:1,temp:7});
  assert.ok(wet<roadSpeed(flat,1) && wet>roadSpeed(flat,1,{wet:1,temp:-3,cycle:[0,0,0,.9]}));
});

test('pace and time are independent, with gradual starts, steady holds and a checked arrival',t=>{
  const old=globalThis.document;
  const node=()=>({children:[],append(b){this.children.push(b)},style:{},setAttribute(k,v){this[k]=v}});
  globalThis.document={body:node(),createElement:node};
  t.after(()=>globalThis.document=old);
  const cam=carriagePoint(stages[1],1);
  const trip=carriageControls(cam,ground,()=>'en',()=>{});
  const tick=(held=false)=>trip.step(.1,false,false,held);
  tick();
  const [distance,,pause,time,,go,walk,trot,brisk]=document.body.children[0].children;
  go.onclick();
  const c=cam.carriage;
  assert.equal(c.velocity,0);
  tick();
  assert.ok(c.velocity>0 && c.velocity<.1);
  for(let i=0;i<100;i++)tick();
  assert.ok(c.velocity>3.5);
  walk.onclick();
  assert.equal(walk['aria-pressed'],'true');
  assert.equal(trot['aria-pressed'],'false');
  for(let i=0;i<55;i++)tick();
  assert.ok(c.velocity<1.8);
  const at=c.s;
  tick(true);
  assert.equal(c.s,at);
  pause.onclick();
  brisk.onclick();
  time.onclick();time.onclick();time.onclick();
  tick();
  assert.equal(c.s,at);
  pause.onclick();
  assert.equal(c.rate,16);
  assert.equal(c.pace,2);
  assert.match(distance.textContent,/km\/h/);
  for(let i=0;cam.carriage && i<700;i++)tick();
  assert.equal(c.s,stages[2]);
  assert.equal(c.velocity,0);
});

test('both teams clear the park bridge and turn without reversing by the well',()=>{
  for(const dir of [-1,1]) {
    let peak=0,total=0;
    for(let s=862-shift;s<910-shift;s+=.25) {
      const {x,z,heading}=carriagePoint(s,dir);
      const delta=carriagePoint(s+.25,dir).heading-heading;
      const turn=Math.atan2(Math.sin(delta),Math.cos(delta));
      assert.ok(turn> -1e-8);
      peak=Math.max(peak,Math.abs(turn)*4);
      total+=turn;
      for(const side of [-1,1]) for(const forward of [-1.5,0,2.35,4.5]) {
        assert.ok(canStand(x+forward*Math.sin(heading)+side*Math.cos(heading),
          z-forward*Math.cos(heading)+side*Math.sin(heading),true));
      }
      if(s<905-shift) assert.ok(roadSpeed(roadLoad(s,dir,ground),2)<=1.62);
    }
    assert.ok(peak<.2 && total>1.95);
  }
});

test('local carts walk through the station and posting inn turns',()=>{
  const leg=journeyLength-8-(stages[3]-35),arc=Math.PI*4.5;
  for(const start of [leg,2*leg+arc]) {
    assert.ok(Math.abs(forecourtSpeed(start-20)-3.4)<1e-8);
    assert.ok(forecourtSpeed(start-10)<3);
    assert.equal(forecourtSpeed(start+arc/2),1.55);
    assert.ok(forecourtSpeed(start+arc+10)<3);
    assert.ok(Math.abs(forecourtSpeed(start+arc+20)-3.4)<1e-8);
  }
});
