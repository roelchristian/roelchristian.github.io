import test from 'node:test';
import assert from 'node:assert/strict';
import {coachSpan,carriagePoint,carriageControls,roadLoad,roadSpeed} from '../src/carriage.js';
import {itinerary,stops} from '../src/planner.js';
import {districtRoutes} from '../src/districtPlan.js';

const flat=()=>0;
test('Niedźwiedza–Bronica uses the Czertyż lane in both directions and rejoins the highway',()=>{
  const [a,b]=coachSpan(7,11);
  assert.deepEqual(coachSpan(11,7),[b,a]);
  const line=districtRoutes[7][0];
  const lane=line.slice(1).reduce((sum,[x,z],i)=>sum+Math.hypot(x-line[i][0],z-line[i][1]),0);
  assert.ok(b-a>lane+500 && b-a<9000);
  for(const dir of [-1,1]){
    for(let s=a+15;s<b;s+=19){
      const load=roadLoad(s,dir,flat),p=carriagePoint(s,dir);
      if(Math.abs(s-a-lane)>12)assert.equal(load.woodland,s-a<lane);
      if(Math.abs(p.z+3800)<19)assert.equal(load.bridge,false);
    }
  }
  const [c,d]=coachSpan(1,11);
  for(let s=c;s<d;s+=53)assert.equal(roadLoad(s,1,flat).woodland,false);
});

test('The coach schedule allows for soft ruts and meltwater on the ridge',()=>{
  const wet={wet:1,temp:5};
  const lane=roadLoad(coachSpan(7,11)[0]+500,1,flat);
  const road={...lane,woodland:false};
  assert.ok(roadSpeed(lane,1,wet)<roadSpeed(lane,1));
  assert.ok(roadSpeed(lane,1,wet)<roadSpeed(road,1,wet));
  assert.ok(roadSpeed({...lane,grade:.08},1,wet)<roadSpeed({...road,grade:.08},1,wet));
  for(const [i,j] of [[7,11],[11,7]]){
    const plan=w=>itinerary({...stops[i],travelWeather:()=>w},stops[j],'coach');
    const dry=plan(),damp=plan(wet);
    const [a,b]=coachSpan(i,j);
    assert.equal(dry.drive,Math.abs(b-a));
    assert.equal(damp.drive,dry.drive);
    assert.ok(damp.minutes>dry.minutes);
  }
});

test('The village selectors expose the direct coach and apply the lane limits on departure',t=>{
  const previous=globalThis.document;
  const node=()=>({children:[],style:{},append(el){this.children.push(el)},setAttribute(k,v){this[k]=v}});
  t.after(()=>globalThis.document=previous);
  for(const [i,j] of [[7,11],[11,7]]){
    globalThis.document={body:node(),createElement:node};
    const camera={...stops[i]},coach=carriageControls(camera,flat,()=>'en',()=>{},true);
    assert.ok(coach.choose());
    const button=document.body.children[0].children.find(el=>
      !el.hidden&&el.className==='carriage-destination'&&el.textContent===stops[j].label);
    assert.ok(button);
    button.onclick();
    const [start,end]=coachSpan(i,j);
    assert.equal(camera.carriage.origin,start);
    assert.equal(camera.carriage.target,end);
    camera.carriage.s=(start+end)/2;
    coach.step(.1,false,false,false,{wet:.6,temp:5});
    assert.equal(camera.carriage.load.woodland,true);
  }
});
