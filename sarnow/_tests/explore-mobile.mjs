import test from 'node:test';
import assert from 'node:assert/strict';
import {fromHere,journeyFor,outings} from '../src/excursions.js';
import {approachCue,remainingOuting} from '../src/journey.js';
import {carriageControls,carriagePoint} from '../src/carriage.js';
import {stops,solveJourney} from '../src/planner.js';

test('outing approaches preserve the actual stops and bypass a redundant first leg',()=>{
  for(const [id] of [...outings,['belweder-walk'],['nahuj-drive'],['station-drive']]){
    const selection=journeyFor(id);
    assert(selection?.start,id);
    const {start,trip}=selection;
    const approach=fromHere(selection,{x:start.x+100,z:start.z});
    if(trip?.mode==='coach'){
      assert.equal(approach,trip);
      assert.equal(trip.target,stops[trip.to]);
    }else{
      assert.equal(approach.legs[0],start);
      assert.equal(approach.legs.length,1+(trip?.legs.length??0));
      if(trip){
        assert.equal(fromHere(selection,start),trip);
        assert.equal(approach.legs[1],trip.target);
      }
    }
  }
});

test('the mapped lake circuit resumes at its current reach, with no chord across the water',()=>{
  const {start,trip}=journeyFor('promenade');
  const data=solveJourney({start,mode:'foot',options:{},outing:trip});
  assert.equal(data.paths.length,trip.legs.length);
  assert.ok(data.metres>2900&&Math.abs(data.metres-trip.legs.reduce((total,{promenade:p})=>
    total+p.slice(1).reduce((sum,[x,z],i)=>sum+Math.hypot(x-p[i][0],z-p[i][1]),0),0))<.01);
  const p=trip.legs[1].promenade,k=Math.floor(p.length/2);
  const [x,z]=p[k];
  const save={index:2,id:'promenade',label:'Brook footbridge',approach:true};
  const result=remainingOuting(save,{x,z});
  assert.equal(result.index,2);assert.equal(result.legs.length,trip.legs.length+1);
  const tail=result.legs[result.index].promenade;
  assert.deepEqual(tail[0],[x,z]);
  assert.deepEqual(tail.at(-1),p.at(-1));
  assert(tail.length<p.length);
  assert.equal(remainingOuting({...save,index:55},{x,z}),undefined);
  assert.equal(remainingOuting({...save,label:'Obsolete'},{x,z}),undefined);
});

test('approach cues ignore head turns and disappear while paused',t=>{
  const prev=globalThis.document;
  globalThis.document={documentElement:{lang:'en'}};
  t.after(()=>globalThis.document=prev);
  const r={points:[[0,0],[0,-5],[10,-5]]};
  assert.match(approachCue({x:0,z:0,yaw:2.6},r,15),/right/);
  assert.equal(approachCue({x:0,z:0},{...r,paused:true},15),'');
  assert.equal(approachCue({x:0,z:80},r,95),'');
});

test('a coach reload resumes paused at the saved chainage and rejects a shifted road',t=>{
  const prev=globalThis.document;
  const node=()=>({children:[],append(b){this.children.push(b)},setAttribute(k,v){this[k]=v}});
  globalThis.document=Object.assign(new EventTarget(),{body:node(),createElement:node});
  t.after(()=>globalThis.document=prev);
  const make=c=>carriageControls(c,()=>0,()=>'en',()=>{},true);
  for(const [i,lake] of [[5,false],[0,true],[0,'guest']]){
    const c={...carriagePoint(0,1),pitch:0,yaw:0};
    const coach=make(c);
    assert(coach.departTo(i,true,false,lake));
    for(let j=0;j<30;j++)coach.step(.2,false,false,false,{});
    const saved=JSON.parse(JSON.stringify(coach.snapshot()));
    const fresh={x:c.x,z:c.z,yaw:c.yaw,pitch:c.pitch};
    const loaded=make(fresh);
    assert.equal(loaded.restore({...saved,x:saved.x+7}),false);
    assert(loaded.restore(saved));
    assert.equal(fresh.carriage.paused,true);
    loaded.step(.2,false,false,false,{});
    assert.equal(fresh.carriage.s,saved.s);
    loaded.pause();
    loaded.step(.2,false,false,false,{});
    assert.notEqual(fresh.carriage.s,saved.s);
    loaded.exit();
    const parked=loaded.snapshot();
    const waiting=make(fresh);
    assert(waiting.restore(parked));
    assert.equal(waiting.parked().s,parked.s);
    assert(waiting.resume());
  }
});
