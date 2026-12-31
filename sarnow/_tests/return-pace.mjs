import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {canStand,ground,views} from '../src/estate.js';
import {eyeHeight} from '../src/travel.js';
import {thresholds} from '../src/palaceAccess.js';
import {serviceDoors} from '../src/servicePlan.js';
import {seeDoors} from '../src/seeAccess.js';
import {latin,greek,funeral,chapelDoors} from '../src/churchPlan.js';
import {doors} from '../src/glassPlan.js';

// Exercise the actual door handlers, pace controls and session storage without WebGL.
const nodes=new Map(),events={},store=new Map();
function element() {
  return {style:{},dataset:{},firstChild:{style:{}},classList:{toggle(){},contains(){return false;}},
    // The flight toolbar inserts a flat row of buttons and a height readout.
    children:[],
    get innerHTML(){return this.markup??"";},
    set innerHTML(markup) {
      this.markup=String(markup);
      this.children=Array.from(this.markup.matchAll(/<(button|span)\b/g),()=>element());
    },
    prepend(...items){this.children.unshift(...items);},
    append(...items){this.children.push(...items);},remove(){},focus(){},removeEventListener(){},addEventListener(){},setAttribute(){},removeAttribute(){},
    querySelector:element,querySelectorAll:()=>[],getContext:()=>null,click(){if(!this.disabled) this.onclick();}};
}
function node(key) {
  if(!nodes.has(key)) nodes.set(key,element());
  return nodes.get(key);
}
node('#render-stats').children=Array.from({length:4},element);
globalThis.document={dispatchEvent(){},body:element(),documentElement:element(),addEventListener(){},
  querySelector:node,createElement:element,getElementById:id=>node('#'+id)};
globalThis.window={addEventListener(name,cb){events[name]=cb;}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.location={href:'https://example.org/sarnow/?view=court&retry=1',pathname:'/sarnow/',search:'?view=court&retry=1'};
Object.defineProperty(globalThis,'sessionStorage',{value:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}});
globalThis.setInterval=globalThis.setTimeout=()=>{};
const stubs={
  'journey.js':'export const setupJourney=()=>({})',
  'map.js':'export const estateMap=()=>({setMinimap(){},browse(){},restore(){},snapshot(){}})',
  'journal.js':'export const openJournal=()=>({snapshot(){}})',
  'settings.js':'export const createSettings=()=>()=>{}'
};
registerHooks({load(url,context,next) {
  const source=stubs[url.split('/').pop()];
  if(source) return {format:'module',shortCircuit:true,source};
  const mod=next(url,context);
  if(url.includes('/src/main.js?')) mod.source+='\nexport {camera,passDoor,go,pads,updateDoor,useBoat,step,keys};';
  return mod;
}});
let serial=0;
async function load() {
  const app=await import('../src/main.js?test='+serial++);
  await app.start();
  return app;
}
const app=await load(),ride=node('#ride-toggle'),hub=node('#move .hub');
const court=views.findIndex(v=>v.label==='Court');
const sites=[...thresholds,...serviceDoors,...seeDoors,latin,greek,funeral,...chapelDoors];
for(const site of sites) for(const mounted of [false,true]) {
  for(let speed=0;speed<(mounted?4:5);speed++) {
    app.go(court);
    const c=app.camera;
    if(c.mounted!==mounted) ride.click();
    app.pads.restorePaces({footPace:mounted?3:speed,horsePace:mounted?speed:0});
    const before=app.pads.paces(),label=node('#gait').textContent;
    app.passDoor(site);
    assert.ok(!c.mounted && ride.disabled);
    hub.click();
    app.updateDoor();
    app.passDoor(site);
    assert.equal(c.mounted,mounted);
    assert.ok(!ride.disabled && canStand(c.x,c.z,mounted),JSON.stringify(site));
    assert.deepEqual(app.pads.paces(),before);
    assert.equal(node('#gait').textContent,label);
    assert.equal(c.y,ground(c.x,c.z)+eyeHeight(mounted));
  }
}
app.go(court);
if(!app.camera.mounted) ride.click();
app.pads.restorePaces({footPace:3,horsePace:2});
for(const d of [...doors.filter(d=>!d.inside),{x:-31,z:298.59,axis:'z',side:-1}]) {
  const approach=offset=>{
    Object.assign(app.camera,{x:d.x,z:d.z,[d.axis]:d[d.axis]+d.side*offset});
    app.updateDoor();
  };
  approach(1.5);
  assert.ok(!app.camera.mounted && ride.disabled);
  approach(-.6);
  hub.click();
  approach(1.5);
  assert.equal(app.camera.mounted,false);
  approach(2);
  assert.ok(app.camera.mounted && !ride.disabled);
  assert.deepEqual(app.pads.paces(),{footPace:3,horsePace:2});
}
// The horse must remain outside if the visitor boards a skiff.
app.go(views.findIndex(v=>v.label==='Boathouse'));
app.useBoat();
assert.ok(app.camera.boat && !app.camera.mounted && ride.disabled);
app.useBoat();
assert.ok(!app.camera.boat && !app.camera.mounted && ride.disabled);
app.go(court);
assert.ok(app.camera.mounted && app.pads.read(0).galloping);
// Ride to the steps and keep W held across both halls. No keypress,
// pointer reset or mounting prompt should interrupt the crossing.
app.go(court);
Object.assign(app.camera,{x:0,z:-31,yaw:Math.PI,pitch:-.12});
app.keys.add('KeyW');
let dismounted=false,entered=false,terrace=false;
for(let i=0;i<600 && app.camera.z<5;i++) {
  app.step(1/60,false);
  const {z,inPalace,mounted,pitch}=app.camera;
  assert.equal(pitch,-.12);
  assert.ok(node('#church-door').hidden);
  if(z> -28 && z<4.6) assert(!mounted && ride.disabled);
  if(z> -26 && z< -24.5) dismounted=!mounted && !inPalace;
  if(z> -24 && z<2) entered=inPalace;
  if(z>2.5 && z<4) terrace=!inPalace && !mounted;
}
app.keys.clear();
assert(dismounted && entered && terrace && app.camera.z>=5);
assert(app.camera.mounted && app.pads.read(0).galloping);
assert.equal(app.pads.paces().footPace,3);
// A reload inside must preserve both the indoor selection and the outdoor gallop.
app.go(court);
app.passDoor(thresholds.find(s=>s.court));
hub.click();
events.pagehide();
const restored=await load();
assert.ok(restored.camera.inPalace && !restored.camera.mounted);
assert.equal(restored.pads.paces().footPace,4);
restored.passDoor(thresholds.find(s=>s.terrace));
assert.ok(restored.camera.mounted && restored.pads.read(0).galloping);
assert.equal(restored.pads.paces().footPace,3);
ride.click();
assert.equal(node('#gait').textContent,'Jog');
restored.passDoor(latin);
hub.click();
events.pagehide();
const walking=await load();
assert.ok(walking.camera.inChurch && !walking.camera.mounted);
walking.passDoor(latin);
assert.ok(!walking.camera.mounted && !ride.disabled);
assert.equal(node('#gait').textContent,'Jog');
console.log('Outdoor pace retained across doors, walk-through interiors and reload.');

// Independently captured thumbs must keep moving and looking even when a
// third contact is cancelled, or one thumb slides off its original target.
const world=node('#world'), move=node('#move'), camera=walking.camera;
move.getBoundingClientRect=()=>({left:0,top:0,width:150,height:150});
move.setPointerCapture=world.setPointerCapture=()=>{};
document.body.classList.contains=name=>name==='mobile-nav';
const finger=(pointerId,clientX,clientY,pointerType='touch')=>({
  pointerId,clientX,clientY,pointerType,button:0,target:{closest:()=>null},preventDefault(){}
});
Object.assign(camera,{yaw:0,pitch:0});
move.onpointerdown(finger(1,90,20));
world.onpointerdown(finger(2,200,200));
world.onlostpointercapture(finger(3));
move.onpointercancel(finger(3));
world.onpointermove(finger(2,250,150));
assert.ok(camera.yaw>0 && camera.pitch>0);
const forward=walking.pads.read(.1);
assert.ok(forward.y>.95 && forward.x>0);
assert.ok(Math.abs(forward.x/forward.y-15/55)<1e-6);
move.onpointermove(finger(1,200,-50));
const diagonal=walking.pads.read(.1);
assert.ok(diagonal.x===diagonal.y && diagonal.x>0);
assert.ok(Math.abs(Math.hypot(diagonal.x,diagonal.y)-1)<1e-6);
world.onpointercancel(finger(2));
const angle=camera.yaw;
world.onpointermove(finger(2,300,150));
assert.equal(camera.yaw,angle);
assert.ok(walking.pads.read(.1).y>0);
move.onpointerup(finger(1));
assert.equal(walking.pads.read(.1).y,0);
move.onpointerdown(finger(4,75,20));
move.onpointercancel(finger(4));
assert.equal(walking.pads.read(.1).y,0);
// A mouse on a hybrid device keeps grab-and-drag semantics.
world.onpointerdown(finger(5,200,200,'mouse'));
world.onpointermove(finger(5,250,200,'mouse'));
assert.ok(camera.yaw<angle);
world.onpointerup(finger(5));
console.log('Simultaneous touch movement, swipe look, cancellation and mouse drag passed.');

const knob=node('#move .hub');
const oldPace=walking.pads.paces().footPace;
move.onpointerdown(finger(6,75,75));
move.onpointermove(finger(6,79,73));
assert.equal(walking.pads.read(.01).x,0);
move.onpointermove(finger(6,94,61));
const gentle=walking.pads.read(.01);
assert.ok(Math.abs(gentle.x/gentle.y-19/14)<1e-6);
assert.ok(Math.hypot(gentle.x,gentle.y)<.5);
assert.match(knob.style.transform,/translate/);
move.onpointermove(finger(6,75,75));
move.onpointerup(finger(6));
assert.equal(knob.style.transform,'');
assert.equal(walking.pads.paces().footPace,oldPace);
move.onpointerdown(finger(7,75,75));
move.onpointerup(finger(7));
assert.equal(walking.pads.paces().footPace,(oldPace+1)%5);
walking.pads.setMounted(false,false,true);
move.onpointerdown(finger(8,75,75));
move.onpointermove(finger(8,75,20));
assert.equal(walking.pads.read(.01).y,1);
move.onlostpointercapture(finger(8));
assert.equal(walking.pads.read(.01).y,0);
assert.equal(knob.style.transform,'');

// Swipe while following a journey, recentre and take over with the left thumb.
walking.go(court);
camera.yaw=0;
const route=camera.mapRoute={mode:'walk',auto:true,points:[[0,-62],[0,-90]]};
walking.step(.05,false);
world.onpointerdown(finger(9,200,200));
world.onpointermove(finger(9,360,200));
world.onpointerup(finger(9));
const gaze=camera.yaw;
assert.ok(gaze>.1);
walking.step(.05,false);
assert.ok(route.auto && camera.z< -62);
assert.equal(camera.x,0);
assert.equal(camera.yaw,gaze);
walking.pads.recentre();
assert.equal(camera.yaw,0);
route.paused=true;
const halted=camera.z;
walking.step(.05,false);
assert.equal(camera.z,halted);
route.paused=false;
move.onpointerdown(finger(10,75,20));
walking.step(.05,false);
assert.equal(route.auto,false);
assert.ok(camera.z<halted);
move.onpointerup(finger(10));
const released=camera.z;
walking.step(.05,false);
assert.equal(camera.z,released);

// The same movement controls must release their aerial state on landing.
camera.mapRoute=null;
walking.go(views.findIndex(v=>v.slug==='air-rynek'));
walking.step(.05,false);
const toolbar=node('footer').children[0];
assert.equal(toolbar.id,'flight-controls');
assert.equal(toolbar.hidden,false);
const [down,height,up,speed,land]=toolbar.children;
assert.equal(height.textContent,'220 m');
speed.click();
assert.equal(camera.flightSpeed,180);
up.onclick({detail:0});
walking.step(.05,false);
assert.ok(camera.agl>220);
land.click();
walking.step(.05,false);
assert.equal(camera.agl,undefined);
assert.equal(toolbar.hidden,true);
assert.ok(canStand(camera.x,camera.z));

// A saved keyboard preference must not strand a visitor on a touch screen.
assert.equal(node('#restore-pads').hidden,true);
globalThis.matchMedia=query=>({matches:query==='(any-pointer:coarse)',addEventListener(){}});
let saved=JSON.stringify({pads:false,swipeLook:false});
Object.defineProperty(globalThis,'localStorage',{value:{
  getItem:key=>key==='sarnow-settings'?saved:null,
  setItem(key,value){if(key==='sarnow-settings') saved=value;}
}});
await load();
assert.equal(node('#pads').hidden,true);
assert.equal(node('#restore-pads').hidden,false);
node('#restore-pads').click();
assert.equal(node('#pads').hidden,false);
assert.equal(node('#restore-pads').hidden,true);
assert.deepEqual(JSON.parse(saved),{pads:true,swipeLook:false});
await load();
assert.equal(node('#pads').hidden,false);
assert.equal(node('#restore-pads').hidden,true);
