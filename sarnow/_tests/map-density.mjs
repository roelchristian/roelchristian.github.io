import test from 'node:test';
import assert from 'node:assert/strict';
import {mapDensity,labelBox,mapFrames,stationPriority,labelBudget,gestureTransform,coastDistance,zoomAt,roadArrival,visibleViews,matches} from '../src/map.js';

test('regional sheets thin pins and type progressively, including narrow windows',()=>{
  const levels=[[220,2],[820,.63],[3100,.14],[24000,.019]].map(args=>mapDensity(...args));
  for(let i=1;i<levels.length;i++){
    const prev=levels[i-1],next=levels[i];
    assert(next.limit<prev.limit && next.spacing>prev.spacing);
    assert(next.pad>prev.pad && next.area>prev.area);
  }
  assert(mapDensity(980,.24).spacing>mapDensity(980,.75).spacing);
  assert(mapDensity(2000,.04).spacing>mapDensity(2000,.24).spacing);
});
test('long settlement names avoid the rider, controls and adjacent type',()=>{
  const occupied=[[330,0,390,115],[155,190,180,215]];
  const box=labelBox(280,105,136,26,390,650,occupied,9,true);
  assert(box && box[2]<330);
  assert.equal(labelBox(110,96,155,26,220,180,[[0,0,220,180]],9,true),undefined);
});
test('estate palace caption clears the lake to its west',()=>{
  const box=labelBox(188,340,48,26,390,650,[[185,330,205,350]],16,true,true);
  assert(box[1]>350 && box[0]>155);
});

test('wheel and pinch events share a frame and presets cancel pending work',()=>{
  let id=0,position=0;
  const tasks=new Map(),drawn=[];
  const frames=mapFrames(()=>drawn.push(position),cb=>{
    tasks.set(id,cb);
    return id++;
  },key=>tasks.delete(key));
  for(let i=0;i<12;i++){
    position+=2;
    frames.schedule();
  }
  assert.equal(tasks.size,1);
  const draw=tasks.get(0);
  tasks.delete(0);
  draw();
  assert.deepEqual(drawn,[24]);
  frames.schedule();
  assert.equal(tasks.size,1);
  frames.clear();
  frames.clear();
  assert.equal(tasks.size,0);
  frames.schedule();
  assert.equal(tasks.size,1);
});

test('rail labels spread along the line without reordering the directory',()=>{
  const ids=[0,1,2,3,4,5,6];
  const order=stationPriority(ids,ids.map(i=>[i,0]),[0,2,6]);
  assert.deepEqual(order.slice(0,4),[0,2,6,4]);
  assert.deepEqual(ids,[0,1,2,3,4,5,6]);
  assert.deepEqual(order.slice().sort(),ids);
});

test('phone maps shed secondary names in stages at intermediate scales',()=>{
  const budget=(w,h,span)=>labelBudget(w,h,span,mapDensity(span,Math.min(w,h)/span));
  for(const [w,h] of [[390,650],[650,390],[320,540]]){
    const limits=[220,390,665,950,1500].map(span=>budget(w,h,span));
    assert(limits[0]>limits[1] && limits[1]>=limits[2] && limits[2]>=limits[3]);
    assert(limits[2]<=8 && limits[3]<=7 && limits[4]<=7);
  }
  assert(budget(760,620,665)>budget(390,650,665));
});
test('short drags and pinches preserve the projected point and reject exposed edges',()=>{
  const base={x:20,z:40,scale:2};
  const project=(v,x,z)=>[(v.z-z)*v.scale,(x-v.x)*v.scale];
  for(const v of [{x:16,z:59,scale:2},{x:28,z:55,scale:2.6},{x:19,z:39,scale:1.75}]){
    const {x,y,k}=gestureTransform(base,v,390,650,102);
    const [a,b]=project(base,44,13);
    const [u,w]=project(v,44,13);
    assert(Math.abs(a*k+x-u)<1e-6 && Math.abs(b*k+y-w)<1e-6);
  }
  for(const v of [{...base,x:80},{...base,z:-30},{...base,scale:1.5},{...base,scale:3}])
    assert.equal(gestureTransform(base,v,390,650,102),null);
});

import {roadViews,views,canStand,wadeDepth} from '../src/estate.js';

test('inertia decays with elapsed time and caps the longest fling',()=>{
  assert.equal(coastDistance(1,0),0);
  const a=coastDistance(1,80),b=coastDistance(1,160);
  assert(a>0 && a<b && b-a<a);
  assert(coastDistance(15,10000)<=391);
});

test('double zoom leaves the touched point fixed, including during animation',()=>{
  const v={x:33,z:-51,scale:.6},dx=125,dy=-210;
  const world=()=>[v.x+dy/v.scale,v.z-dx/v.scale];
  const [x,z]=world();
  for(const k of [.7,.91,1.12,1.2]){
    zoomAt(v,k,dx,dy);
    assert(Math.hypot(world()[0]-x,world()[1]-z)<1e-6);
  }
});

test('country waypoints are spaced, searchable, dry and clear on foot and horseback',()=>{
  assert(roadViews.length>=15);
  for(const v of roadViews){
    assert(visibleViews(v,800,800).includes(views.indexOf(v)),v.label);
    assert.equal(matches(v.label)[0],views.indexOf(v),v.label);
    assert(canStand(v.x,v.z) && canStand(v.x,v.z,true),v.label);
    assert.equal(wadeDepth(v.x,v.z),null);
    assert(views.every(p=>p===v || p.y || Math.hypot(p.x-v.x,p.z-v.z)>500),v.label);
    const q=roadArrival(v,1);
    assert(q && Math.hypot(q.x-v.x,q.z-v.z)<.1,v.label);
  }
  assert.equal(roadArrival({x:0,z:400},1),null);
});

test('a double tap near the sheet edge can zoom without an intermediate redraw',()=>{
  const base={x:25,z:36,scale:1},v={...base};
  zoomAt(v,2,190,328);
  assert.deepEqual(gestureTransform(base,v,390,672,102,2.01),{x:-190,y:-328,k:2});
});
