import test from 'node:test';
import assert from 'node:assert/strict';
import {curtainRows,curtainId,facadeCurtain,curtainRound,curtainState,hangCurtains} from '../src/curtains.js';
import {daylight} from '../src/daylight.js';
import {localMesh} from '../src/mesh.js';
import {principalFloors} from '../src/residenceOpenings.js';
import {sunPath} from '../src/seasons.js';

const round=curtainRound();
function at(t,options={}) {
  const w={day:196,temp:27,sky:[.035,0,0,.012],storm:0,...options};
  return round(daylight(t,w.day,w),w).slice();
}
const bays=name=>curtainRows.filter(q=>q.name===name).flatMap(q=>q.bays);
const states=(name,m)=>bays(name).map(q=>curtainState(m,q.id));
const covered=(name,m)=>states(name,m).filter(Boolean).length;

test('Only surveyed windows are assigned, with one ID per opening and room to spare',()=>{
  const ids=curtainRows.flatMap(row=>row.bays.map(b=>b.id));
  assert.equal(ids.length,new Set(ids).size);
  assert.ok(ids.length>100 && Math.max(...ids)<=255);
  for(const [level,plan] of principalFloors.entries()) {
    for(const door of plan.outerDoors) assert.equal(curtainId(door),0);
    for(const w of plan.windows) if(curtainId(w)) {
      const [e,s,side]=w;
      assert.equal(facadeCurtain(s,-11-e,level,side),curtainId(w));
    }
  }
  assert.equal(facadeCurtain(0,2.5,false,'W'),0);
  assert.equal(facadeCurtain(0,-44.5,true,'E'),0);
  assert.equal(facadeCurtain(23,0,false,'W'),bays('Family parlour')[1].id);
});

test('The same three bays can be clear, singly shaded, paired or all shaded',()=>{
  const seen=new Set();
  for(let t=720;t<1140;t+=5) seen.add(covered('Family parlour',at(t)));
  assert.deepEqual([...seen].sort(),[0,1,2,3]);
  assert.ok(covered('Breakfast room',at(540))>0);
  assert.equal(covered('Family parlour',at(540)),0);
  assert.equal(covered('Breakfast room',at(960)),0);
  assert.ok(covered('Library',at(900))>0);
  for(const sky of [[.96,0,0,.17],[.78,.23,0,.26],[.98,.91,0,.69]]) {
    assert.equal(covered('Library',at(900,{sky})),0);
  }
});

test('A winter gale closes the exposed side while preserving light on the lee side',()=>{
  for(const [windFrom,exposed,sheltered] of [[270,'Library','Music room'],[90,'Music room','Library']]) {
    const m=at(720,{day:15,temp:-17,windFrom,windSpeed:62,sky:[1,0,1,.9]});
    assert.ok(states(exposed,m).includes(2));
    assert.equal(covered(sheltered,m),0);
  }
});

test('A warm evening delays the bedroom round while dark wet weather brings it forward',()=>{
  const {set}=sunPath(196);
  const name='Józef’s bedroom';
  let warm=0,cool=0,wet=0;
  for(let t=set-60;t<=set+120;t+=3) {
    warm+=covered(name,at(t,{temp:30}));
    cool+=covered(name,at(t,{temp:18}));
    wet+=covered(name,at(t,{temp:8,sky:[.98,.91,0,.69]}));
  }
  assert.ok(warm<cool && cool<wet);
});

test('Bedchambers close at night. The round varies by day and survives a seek and midnight',()=>{
  const night=at(1439);
  assert.deepEqual(night,at(0,{day:197}));
  const bedroom='Józef’s bedroom';
  assert.ok(states(bedroom,night).every(state=>state===2));
  const noon=at(720,{sky:[.96,0,0,.17]});
  assert.equal(covered(bedroom,noon),0);
  const times=new Set();
  for(let day=190;day<=200;day++) {
    const {set}=sunPath(day);
    for(let delta=-30;delta<120;delta++) if(states(bedroom,at(set+delta,{day})).includes(2)){
      times.add(delta);break;
    }
  }
  assert.ok(times.size>3);
  assert.deepEqual(night,at(1439));
});

test('Blinds end above the stool and the paired curtains meet below the fanlight',()=>{
  const {data}=localMesh(()=>hangCurtains(31,(u,y,d)=>[u,y,d],.75,1.5,4,18,true));
  const {xyz,bytes,count}=data,mask=new Uint32Array(16);
  for(const mode of [0,1,2]) {
    mask[1]=mode<<30;
    const heights=[];
    for(let i=0;i<count;i++) {
      assert.equal(bytes[i*20+19],244);
      assert.equal(bytes[i*20+15],78);
      if(curtainState(mask,bytes[i*20+18])===bytes[i*20+16]) heights.push(xyz[i*5+1]);
    }
    if(!mode) assert.equal(heights.length,0);
    else {
      assert.equal(Math.max(...heights),4);
      assert.ok(mode===1?Math.min(...heights)>2.4:Math.min(...heights)===1.5);
    }
  }
});
