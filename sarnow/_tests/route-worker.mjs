import assert from 'node:assert/strict';
import test from 'node:test';
import {routeQueue} from '../src/routeQueue.js';
import {routeLayout,routePoint,routeOptions,routeState} from '../src/routeSnapshot.js';
import {navigation,routeStep} from '../src/mapNav.js';
import {solveJourney,previewOuting,takePreview} from '../src/planner.js';
import {marketMask,setRouteMarket} from '../src/market.js';
import {trees} from '../src/estate.js';

const fake=()=>({
  messages:[],postMessage(m){this.messages.push(m);},
  terminate(){this.stopped=true;},
  send(i,result,layout=routeLayout()){
    this.onmessage({data:{id:this.messages[i].id,result,layout}});
  }
});

test('worker keeps one search in flight and coalesces or cancels later selections',t=>{
  const w=fake(),q=routeQueue(()=>assert.fail(),()=>w);
  t.after(q.dispose);
  const seen=[],show=value=>seen.push(value);
  q.request('destination','north',show);
  q.request('destination','south',show);
  q.request('destination','west',show);
  assert.equal(w.messages.length,1);
  w.send(0,'north');
  assert.equal(w.messages.length,2);
  assert.equal(w.messages[1].payload,'west');
  w.send(0,'old');
  w.send(1,'west');
  const cancel=q.request('outing','walk',show);
  cancel();
  w.send(2,'walk');
  assert.deepEqual(seen,['west']);
});

test('outdated survey, missing workers and timeouts fall back to the page solver',async()=>{
  for(const option of ['wrong layout','missing','timeout']){
    const w=fake(),q=routeQueue(x=>x+10,()=>{
      if(option==='missing')throw Error('Module workers unavailable');
      return w;
    },20);
    try {
      const request=new Promise(resolve=>q.request('destination',13,resolve));
      if(option==='wrong layout')w.send(0,1,'old');
      assert.equal(await request,23);
      if(option!=='missing')assert.ok(w.stopped);
    }finally{q.dispose();}
  }
});

test('changing market carts invalidate an in-flight result without re-sending every obstacle',t=>{
  const before=marketMask,w=fake(),q=routeQueue(()=>assert.fail(),()=>w);
  t.after(()=>{q.dispose();setRouteMarket(before);});
  let seen;
  q.request('destination',1,v=>seen=v);
  setRouteMarket(before^1);
  w.send(0,'old');
  assert.equal(seen,undefined);
  assert.equal(w.messages[1].state.marketMask,before^1);
  assert.equal(w.messages[1].state.added.length,0);
  w.send(1,'updated');
  assert.equal(seen,'updated');
  assert.equal(routeState(trees.length).added.byteLength,0);
});

test('preview keeps the landing and pace, and hands the leg over once without mutating the line',async()=>{
  const start={x:0,z:85,travelTouch:()=>true,travelPaces:()=>({footPace:1})};
  const target={x:0,z:93,label:'Steps'};
  const packet=structuredClone({start:routePoint(start),target:routePoint(target),options:routeOptions(start),mode:'foot'});
  const {paths,leg}=solveJourney(packet);
  assert.deepEqual(paths[0],[[0,85],[0,93]]);
  assert.equal(leg.minutes,8/4.4/60);
  const trip={mode:'foot',legs:[target]};
  const preview=await new Promise(done=>previewOuting(start,trip,done));
  assert.deepEqual(preview.paths,paths);
  const accepted=takePreview(start,target);
  assert.equal(accepted.target,target);
  accepted.points.shift();
  assert.deepEqual(preview.paths,paths);
  assert.equal(takePreview(start,target),undefined);
  await new Promise(done=>previewOuting(start,trip,done));
  assert.equal(takePreview({...start,z:84},target),undefined);
});

test('a paused arrival cannot trigger boarding before an explicit resume',()=>{
  const camera={x:0,z:85},target={x:0,z:93,carriageStop:true,label:'Transfer'};
  const events=new EventTarget(),status={},nav=navigation(camera,status,{},events);
  let boarded=false;
  events.addEventListener('sarnowcarriagearrival',()=>boarded=true);
  nav.start(target,true);
  camera.mapRoute.paused=true;
  nav.refresh();
  assert.equal(boarded,false);
  assert.equal(camera.mapRoute.target,target);
  assert.match(status.textContent,/Paused/);
  assert.equal(routeStep(camera,.016,false,false),0);
});
