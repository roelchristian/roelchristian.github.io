import assert from 'node:assert/strict';
import {terrain,ground,canStand,views} from '../src/estate.js';
import {lift} from '../src/gradeField.js';
import {yardPlans} from '../src/yardPlan.js';
import {lakeSpan,carriagePoint,roadLoad} from '../src/carriage.js';
import {planRoute} from '../src/mapRoutes.js';
import {areas,matches} from '../src/map.js';
import {buildAvenue} from '../src/avenue.js';
import {filterTriangles} from '../src/mesh.js';
import {placeText} from '../src/placeText.js';

// Test the actual tree trunks at the turn off the lime drive.
filterTriangles(()=>()=>{},()=>buildAvenue(()=>false));
for(const kind of ['stable-halt','household-halt','farm-court-halt']){
  const [a,b]=lakeSpan(kind);
  for(let t=a;t<b;t+=.5){
    const {x,z}=carriagePoint(t,1);
    assert(canStand(x,z,true),kind+' blocked at '+[x,z]);
    assert(Math.abs(roadLoad(t,1,ground).grade)<.115,kind+' grade at '+[x,z]);
  }
}
for(const id of ['stable-avenue','riding-school','home-farm-court','laundry-yard','hryniuk']){
  const i=views.findIndex(v=>v.slug===id),v=views[i];
  assert(areas.xxix.ids.includes(i) && matches(v.label).includes(i),id);
  assert(canStand(v.x,v.z) && placeText[v.label]?.length===2,id);
}
const point=label=>views.find(v=>v.label===label);
for(const [a,b] of [['Home farm court','Wash-house'],['Kitchen','Servants’ annexe'],
  ['Stable yard','Covered riding school'],['Hryniuks’ former cottage','Household court']]){
  const route=planRoute(point(a),point(b));
  assert(route.points.length>1 && route.via!=='bearing',a+' to '+b);
}
for(const p of yardPlans.values()) {
  if(p.x<0||p.id==='glass') continue;
  const at=(x,z)=>terrain(x,z)+lift(x,z);
  for(const i of [-.5,.5])for(const j of [-.5,.5]){
    const x=p.x+i*p.w,z=p.z+j*p.d;
    assert(Math.abs(at(x,z)-at(p.x,p.z))<.04,p.id+' ground at '+[x,z]);
  }
}
console.log('Grand court, service routes, working thresholds and map pins passed.');
