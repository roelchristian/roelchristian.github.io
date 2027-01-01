import test from 'node:test';
import assert from 'node:assert/strict';
import {riverSurvey,riverView,refreshRiver} from '../src/riverMirror.js';
import {currentSpeed,ribbon,currentMap} from '../src/current.js';
import {localMesh} from '../src/mesh.js';

const dot=(p,v)=>v.reduce((s,x,i)=>s+x*p[i],0);
const height=(p,v)=>dot(p,v)+p[3];
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6);
const seen=()=>true;
const eye=[3,-7,0],forward=[0,0,1],right=[-1,0,0],up=[0,1,0];
const line=[[0,-8,-9.6],[0,8,-10.4]];
const survey=riverSurvey([[line,6]],[],[],e=>[0,-e,-23-(e-2340)*.006,4],seen);
test('the reflected eye and basis project both banks onto the sloping waterline',()=>{
  const plane=survey(eye,seen);
  const view=riverView(plane,eye,forward,right,up,1,1,0);
  near(height(plane,eye),-height(plane,view.eye));
  for(const x of [-3,3]) for(const z of [1,6]) {
    const p=[x,-10+.015-.05*z,z];
    near(height(plane,p),0);
    for(const [dir,mirror] of [[forward,view.forward],[right,view.right],[up,view.up]]) {
      near(dot(dir,p)-dot(dir,eye),dot(mirror,p)-dot(mirror,view.eye));
    }
  }
});
test('reject dry, off-screen and distant reaches and select the regional datum',()=>{
  assert.equal(survey(eye,()=>false),undefined);
  assert.equal(survey([180,-5,0],seen),undefined);
  const dry=riverSurvey([],[[line,2]],[],null,()=>false);
  assert.equal(dry(eye,seen),undefined);
  const p=survey([0,-21,-2400],seen);
  near(height(p,[1,-23-.36+.018,-2400]),0);
});
test('mobile refresh is limited between ordinary steps and immediate on reversal',()=>{
  const v=riverView(survey(eye,seen),eye,forward,right,up,1,1,0);
  assert.equal(refreshRiver(v,30,[3.2,-7,0],forward,1,1,false,true),false);
  assert.equal(refreshRiver(v,85,[3.2,-7,0],forward,1,1,false,true),true);
  assert.equal(refreshRiver(v,15,eye,[0,0,-1],1,1,true,true),true);
});
test('pools slow the current, slopes and narrows accelerate it and bends add travel time',()=>{
  const run=currentSpeed(.006,.8,7,7);
  assert.ok(currentSpeed(.006,1.1,9,7)<run);
  assert.ok(currentSpeed(.006,.8,5,7)>run);
  assert.ok(currentSpeed(.022,.8,7,7)>run);
  function phase(turn,race) {
    const {data}=localMesh(()=>{
      const flow=ribbon(race);
      flow([-1,0,0],[1,0,0],.8,7);
      flow([-1,-.06,10],[1,-.06,10],.8,7);
      if(turn) flow([10,-.12,11],[10,-.12,9],.8,7);
      else flow([-1,-.12,20],[1,-.12,20],.8,7);
    });
    const i=data.count-3,m=currentMap(data.xyz,data.bytes,i);
    const j=(i+1)*5;
    return m.S+m.sx*(data.xyz[j]-m.x)+m.sz*(data.xyz[j+2]-m.z);
  }
  assert.ok(phase(true,false)>phase(false,false));
  near(phase(true,true),phase(false,true));
});
