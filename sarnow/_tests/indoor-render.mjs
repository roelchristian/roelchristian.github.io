import assert from 'node:assert/strict';
import {drawCommands} from '../src/renderStats.js';
import {indoorDrawer,indoorRanges,wallVisibility,servicePartitions} from '../src/indoorMesh.js';
import {interiorView} from '../src/interiorView.js';
import {roomGeometry,prepareRooms} from '../src/roomGeometry.js';
import {kitchen,serviceFloor} from '../src/servicePlan.js';
import {house,toHill} from '../src/grounds.js';
import {latin,greek} from '../src/churchPlan.js';
import {terrain} from '../src/estate.js';
import {upperHouse,northCellar} from '../src/seeLevels.js';
import {localMesh} from '../src/mesh.js';

const all=()=>true;
const box=(x,y,z,r=.1)=>({l:x-r,r:x+r,n:z-r,f:z+r,b:y-r,t:y+r});
for(const parish of [latin,greek]) {
  const {x,z}=parish,y=terrain(x,z)+parish.floor+1.69;
  const seen=interiorView({x,y,z,parish},all);
  assert(!seen(box(x+20,y,z)));
  assert(seen(box(x,y,z+10)));
  assert(seen(box(x+3,y,z)));
}
const room=(u,v)=>{const [x,z]=toHill(u,v);return {x,z,y:house.floor+1.69,inSee:true};};
const see=interiorView(room(2,-4),all);
const local=(u,v)=>{const {x,y,z}=room(u,v);return box(x,y,z);};
assert(!see(local(2,2)));
assert(interiorView(room(0,-4),all)(local(0,2)));
const walls=servicePartitions(kitchen,serviceFloor);
const visible=s=>wallVisibility({x:kitchen.north+s,y:24,z:kitchen.west-4},all,walls);
assert(!visible(4)(box(kitchen.north+4,24,kitchen.west-9)));
assert(visible(1.06)(box(kitchen.north+1.06,24,kitchen.west-9)));
assert(visible(4)(box(kitchen.north+4,24,kitchen.west-9,4)));

let bound=0,submitted=0,calls=0;
const gl={TRIANGLES:4,bindVertexArray(){bound++;},isContextLost:()=>false,
  drawArrays(mode,first,count){submitted+=count;}};
const multi={multiDrawArraysWEBGL(mode,first,a,counts,b,n) {
  calls++;
  for(let i=0;i<n;i++) {
    assert(first[i]>=0 && !(first[i]%3) && counts[i]>0 && !(counts[i]%3));
    if(i) assert(first[i]>first[i-1]+counts[i-1]);
    submitted+=counts[i];
  }
}};
let measured=0;
const draw=indoorDrawer(gl,drawCommands(gl,multi,{enabled:true,count(n){measured+=n;}}));
const fallback=indoorDrawer(gl);
for(const mesh of [roomGeometry('kitchen').mesh,roomGeometry('annexe').mesh,
  roomGeometry('chapel').mesh,...[upperHouse,northCellar].map(p=>{
    const {data}=localMesh(p.build);
    return {data,...indoorRanges(data)};
  })]) {
  const {runs,groups,data}=mesh;
  let next=0;
  for(const g of groups) {
    assert.equal(g.start,next);
    for(const v of runs.slice(g.start,g.end)) {
      assert(g.l<=v.l && g.r>=v.r && g.n<=v.n && g.f>=v.f && g.b<=v.b && g.t>=v.t);
    }
    next=g.end;
  }
  assert.equal(next,runs.length);
  bound=submitted=measured=0;
  draw(mesh,()=>false);
  assert.equal(bound,0);
  draw(mesh,all);
  assert.equal(submitted,data.count);
  submitted=measured=0;
  const middle=runs[Math.floor(runs.length/2)].l;
  const slice=v=>v.r>=middle;
  draw(mesh,slice);
  const count=runs.reduce((total,v)=>total+(slice(v)?v.end-v.start:0),0);
  assert.equal(submitted,count);
  assert.equal(measured,count);
  submitted=0;
  fallback(mesh,slice);
  assert(submitted>=count && submitted<=data.count);
}
assert(calls>0);
let uploads=0;
const direct=prepareRooms(gl,()=>uploads++,false);
direct.approach('annexe');
assert.equal(uploads,0);
assert.equal(direct.get('annexe'),direct.get('annexe'));
assert.equal(uploads,1);
assert.equal(direct.lights.length,480*384*4);
console.log('Indoor wall openings, Seehaus rotation, service rooms, grouped drawing, fallback and caching passed.');
