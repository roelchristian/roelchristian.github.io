import test from 'node:test';
import assert from 'node:assert/strict';
import {softwareCoach,carriageView} from '../src/carriageView.js';

test('both renderers include the driver outside and omit him on the box',()=>{
  const draw=softwareCoach(),p=new Float64Array(9);
  const ambient=[1,1,1];
  const counts=[];
  let uploads=0;
  const gl=new Proxy({bufferData(){uploads++;}}, {get:(o,k)=>o[k]??(()=>{})});
  const detailed=carriageView(gl,()=>({p:1,u:{}}),{drawArrays:(_mode,_first,n)=>counts.push(n)});
  const c={x:0,y:0,z:0,heading:.4,slope:.025,phase:1,wheel:3,motion:.8,steer:.15,velocity:3,bob:.01};
  for(const seated of [false,true,false]){
    const camera={x:0,y:seated?2.35:1.7,z:seated?0:5,yaw:0,pitch:0,[seated?'carriage':'waitingCoach']:c};
    let visible=0;
    const meter={enabled:false};
    const buffer={draw(points){assert.ok(points.every(Number.isFinite));visible++;}};
    const n=draw(camera,p,buffer,Math.max,ambient,meter);
    detailed(camera,1,1,()=>{});
    assert.equal(n,counts.at(-1));
    assert.ok(visible>0);
  }
  assert.ok(counts[0]>counts[1]);
  assert.equal(counts[0],counts[2]);
  assert.equal(uploads,1);
});

import {carriageControls,carriagePoint,boardingPoints} from '../src/carriage.js';
import {ground} from '../src/estate.js';

test('the waiting carriage meets the inn bridge approach at both axles',t=>{
  const previous=globalThis.document;
  const node=()=>({children:[],append(b){this.children.push(b)},setAttribute(k,v){this[k]=v}});
  globalThis.document=Object.assign(new EventTarget(),{body:node(),createElement:node});
  t.after(()=>globalThis.document=previous);
  const camera=carriagePoint(boardingPoints[6],-1);
  const controls=carriageControls(camera,ground,()=>'en',()=>{},true);
  assert.ok(controls.departTo(0,true));
  for(let i=0;i<45;i++)controls.step(.1,false,false,false,{});
  controls.exit(true);
  controls.step(0,true,false,false,{});
  const c=camera.waitingCoach;
  for(const d of [-1.71,.47,2.7]){
    const y=c.y+c.slope*d+Math.max(0,d-.47)*(c.teamSlope-c.slope);
    assert.ok(Math.abs(y-ground(c.x+Math.sin(c.heading)*d,c.z-Math.cos(c.heading)*d))<.001);
  }
});
