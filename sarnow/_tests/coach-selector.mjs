import test from 'node:test';
import assert from 'node:assert/strict';
import {boardingRadius,carriageControls,carriagePoint,stages} from '../src/carriage.js';
import {northDrive,southDrive} from '../src/parkroads.js';

test('a carriage stop requires a choice and offers connections on arrival',t=>{
  const previous=globalThis.document;
  const node=()=>({children:[],style:{},append(el){this.children.push(el)},setAttribute(k,v){this[k]=v}});
  globalThis.document={body:node(),createElement:node};
  t.after(()=>globalThis.document=previous);
  const palace=carriagePoint(stages[0],1),camera={...palace};
  let lang='en';
  const coach=carriageControls(camera,()=>0,()=>lang,()=>{},true);
  const step=(blocked=false)=>coach.step(.1,false,blocked,false);
  const [panel]=document.body.children;
  const [back,next]=panel.children.filter(el=>el.className==='carriage-destination');
  const close=panel.children.find(el=>el.className==='carriage-close');
  step();
  assert.ok(coach.available() && !coach.choosing() && panel.hidden);
  step(true);
  assert.ok(!coach.available() && !coach.choose());
  step();
  assert.ok(coach.choose() && coach.choosing() && next.hidden && !close.hidden);
  close.onclick();
  step();
  assert.ok(!coach.choosing());
  coach.choose();
  camera.x+=boardingRadius+1;
  back.onclick();
  assert.ok(!camera.carriage && !coach.available());
  step();
  Object.assign(camera,palace);
  step();
  assert.ok(!coach.choosing());
  coach.choose();
  back.onclick();
  coach.cancel();
  assert.ok(camera.carriage && !coach.available() && !coach.choosing() && !panel.hidden);
  assert.equal(camera.carriage.target,stages[1]);
  camera.carriage.s=stages[1];
  step();
  assert.ok(!camera.carriage && coach.choosing() && !back.hidden && !next.hidden);
  for(const [language,name] of [['en','Palace'],['pl','Pałac'],['de','Schloss']]) {
    lang=language;
    step();
    assert.equal(back.textContent,name);
    assert.equal(next.textContent,'Lisznia');
  }
  next.onclick();
  assert.equal(camera.carriage.target,stages[2]);
  coach.exit();
  step();
  assert.ok(!coach.choosing() && !camera.carriage);
});

test('Great Lake circuit leaves and regains the court, with a break en route',t=>{
  const previous=globalThis.document;
  const node=()=>({children:[],append(el){this.children.push(el)},setAttribute(k,v){this[k]=v}});
  globalThis.document={body:node(),createElement:node};
  t.after(()=>globalThis.document=previous);
  const court=carriagePoint(0,1),camera={...court};
  const coach=carriageControls(camera,()=>0,()=>'en',()=>{},true);
  assert.ok(coach.choose());
  const panel=document.body.children[0];
  const lake=panel.children.find(el=>el.textContent==='Great Lake circuit');
  assert.ok(lake && !lake.hidden);
  lake.onclick();
  const {origin,terminus}=camera.carriage;
  assert.ok(terminus-origin>3000 && camera.carriage.lake);
  for(const s of [origin,terminus]){
    const {x,z}=carriagePoint(s,1);
    assert.equal(Math.hypot(x-court.x,z-court.z),0);
  }
  let west=0,north=0,south=0,prev=court;
  const forks=[northDrive,southDrive].map(line=>({point:line.at(-1),gap:Infinity}));
  for(let s=origin+1;s<terminus;s++){
    const p=carriagePoint(s,1);
    for(const fork of forks) fork.gap=Math.min(fork.gap,Math.hypot(p.x-fork.point[0],p.z-fork.point[1]));
    assert.ok(Math.hypot(p.x-prev.x,p.z-prev.z)<=1.001);
    assert.ok(Math.abs(Math.sin((p.heading-prev.heading)/2))<.16,'Sharp bend at '+s);
    west=Math.max(west,p.z);north=Math.min(north,p.x);south=Math.max(south,p.x);
    prev=p;
  }
  assert.ok(west>680 && north< -300 && south>300);
  // The turn may be rounded, but the other pass follows the surveyed arc.
  for(const fork of forks) assert.ok(fork.gap<.75,'Missed through junction at '+fork.point+' by '+fork.gap+' m');
  camera.carriage.s=origin+1200;
  coach.step(.1,false,false,false);
  coach.exit();
  assert.ok(coach.resume());
  assert.equal(camera.carriage.terminus,terminus);
  assert.ok(camera.carriage.lake);
  camera.carriage.s=terminus;
  coach.step(.1,false,false,false);
  assert.equal(camera.carriage,null);
  assert.ok(coach.available());
});

test('explicit carriage mode controls retain the current leg and pause state',t=>{
  const previous=globalThis.document;
  const node=()=>({children:[],append(el){this.children.push(el)},setAttribute(k,v){this[k]=v}});
  globalThis.document=Object.assign(new EventTarget(),{body:node(),createElement:node});
  t.after(()=>globalThis.document=previous);
  const camera=carriagePoint(stages[0],1);
  const coach=carriageControls(camera,()=>0,()=>'en',()=>{},true);
  assert.ok(coach.departTo(1,true));
  coach.pause();
  const leg=camera.carriage;
  const [follow,auto]=document.body.children[0].children.find(el=>el.className==='coach-mode route-modes').children;
  follow.onclick();
  follow.onclick();
  assert.equal(leg.auto,false);
  assert.equal(follow['aria-pressed'],'true');
  auto.onclick();
  assert.equal(auto['aria-pressed'],'true');
  assert.equal(leg.auto,true);
  assert.equal(camera.carriage,leg);
  assert.equal(leg.paused,true);
});
