import assert from 'node:assert/strict';
import {canStand,ground} from '../src/estate.js';
import {buildPark} from '../src/park.js';
import {carriageControls,carriagePoint,lakeSpan} from '../src/carriage.js';
import {pleasureCircuit,guestSweep} from '../src/parkroads.js';
import {roadRoutes} from '../src/roadRoutes.js';
import {guestHalt,toHill,fromHill,glasshouseHalt,northGardenHalt} from '../src/grounds.js';
if(process.env.FULL_PARK)buildPark();
const node=()=>({style:{},children:[],append(el){this.children.push(el);},prepend(el){this.children.unshift(el);},setAttribute(){}});
const body=node();
globalThis.document={body,createElement:node};
const camera={...carriagePoint(0,1)},coach=carriageControls(camera,ground,()=>'en',()=>{},true);
assert(coach.departTo(0,true,false,'guest'));
const [start,end]=lakeSpan('guest'),{target}=camera.carriage;
assert(target>start && target<end);
const stop=carriagePoint(target,1);
assert(Math.hypot(stop.x-guestHalt[0],stop.z-guestHalt[1])<.1);
assert(roadRoutes.some(({points})=>points===guestSweep));
assert(pleasureCircuit.every(([x,z])=>Math.hypot(x-stop.x,z-stop.z)>8));
for(const [kind,[x,z]] of [['glasshouse-halt',glasshouseHalt],['north-garden',northGardenHalt]]){
 const [origin,halt]=lakeSpan(kind),p=carriagePoint(halt,1);
 assert.equal(origin,start);
 assert(Math.hypot(p.x-x,p.z-z)<.2 && halt<target);
}
let y,heading,levels=[];
for(let d=start;d<end;d+=.5) {
 const p=carriagePoint(d,1),h=ground(p.x,p.z);
 if(y!==undefined)assert(Math.abs(y-h)<.16,'step '+[p.x,p.z,h,y]);
 if(levels.length>=24)assert(Math.abs(h-levels.at(-24))<1.32,'grade '+[p.x,p.z,h,levels.at(-24)]);
 if(heading!==undefined)assert(Math.abs(Math.sin((heading-p.heading)*.5))<.13,'bend '+[p.x,p.z]);
 for(const k of [-1.08,0,1.08]){
  const x=p.x+k*Math.cos(p.heading),z=p.z+k*Math.sin(p.heading);
  assert(canStand(x,z,true),'blocked '+[x,z]);
 }
 levels.push(h);y=h;heading=p.heading;
}
for(let v=-fromHill(stop.x,stop.z)[1];v>=7;v-=.1)assert(canStand(...toHill(0,-v)));
camera.carriage.s=target;
coach.step(.1,false,false,false);
assert(!camera.carriage && coach.parked());
coach.step(.1,false,false,false);
assert(coach.resume() && camera.carriage.target===end);
camera.carriage.s=end;
coach.step(.1,false,false,false);
assert(!camera.carriage && coach.available());
console.log('Seehaus coach, arrival, walk-in, resumption and return passed.');
