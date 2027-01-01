import assert from 'node:assert/strict';
import {createFlights} from '../src/birdFlight.js';
import {perches} from '../src/birdPerches.js';
import {terrain,views} from '../src/estate.js';
import {registerPark} from './park-register.js';

const fly=createFlights(1895),court=views[1],landing=views[3];
const sample=(t,camera=court,day=219,minutes=720,still=false,run=fly)=>{
  const frame=[];
  run(t,camera,minutes,{day},still,b=>{
    for(const k of ['x','y','z','yaw','pitch','bank','flight','flap','turn','stand','scale','id'])
      assert.ok(Number.isFinite(b[k]),b.kind+' '+k);
    assert.ok(b.stand>=0 && b.stand<=1 && b.flight>=0 && b.flight<=1 && b.scale>0);
    frame.push({...b});
  });
  return frame;
};

// Geometry can arrive after the renderer. Check the actual park plantings.
registerPark();
const pairs=[...perches.values()].filter(([a,c])=>a && c);
assert.ok(pairs.length>=12);
assert.ok(perches.get('chapel')?.[0] && perches.get('chapel')?.[1], 'Both chapel approach trees have perches');
for(const [a,c] of pairs) {
  for(const p of [a,c]) assert.ok(p.y>terrain(p.x,p.z)+2.5);
  const frame=sample(0,a);
  assert.ok(frame.some(b=>[a,c].some(p=>b.x===p.x && b.y===p.y && b.z===p.z) && b.stand===1 && !b.flight));
}

const pair=perches.get('court');
const start=sample(0).find(b=>b.z===pair[0].z);
const id=start.id,a=pair.find(p=>p.x===start.x),c=pair.find(p=>p!==a);
let prev,first,land,depart;
for(let i=0;i<=1050;i++) {
  const t=i/10,b=sample(t).find(b=>b.id===id);
  assert.equal(b.kind,'crow');
  if(prev) assert.ok(Math.hypot(b.x-prev.x,b.y-prev.y,b.z-prev.z)<1.3,'No teleport at a branch');
  if(!first && b.stand===0) first=t;
  if(first && !land && b.flight===0) land=t;
  if(land && !depart) {
    if(b.flight>0) depart=t;
    else {
      assert.ok(Math.hypot(b.x-c.x,b.y-c.y,b.z-c.z)<1e-6);
      assert.equal(b.stand,1);
    }
  }
  prev=b;
}
assert.ok(first>=8 && first<23 && Math.abs(land-first-(.61+Math.hypot(a.x-c.x,a.z-c.z)/8.1))<.2);
assert.ok(depart-land>47 && depart-land<75);
assert.ok(prev.x===a.x && prev.z===a.z);

assert.deepEqual(sample(12,court,219,720,true),sample(400,court,219,720,true));
assert.ok(sample(12,court,219,720,true).every(b=>!b.flight));
assert.deepEqual(sample(12,court,219,20),[]);
assert.deepEqual(sample(15,{x:3000,z:3000}),[]);
assert.deepEqual(sample(70),sample(70,court,219,720,false,createFlights(1895)));
assert.notDeepEqual(sample(70),sample(70,court,219,720,false,createFlights(23)));

for(const camera of [court,views[0],landing]) {
  const summer=sample(14,camera);
  assert.ok(summer.some(b=>b.kind==='swallow' && b.flight===1));
  assert.ok(!summer.some(b=>b.kind==='wild'));
  assert.ok(!sample(14,camera,15).some(b=>b.kind==='swallow' || b.kind==='wild'));
  for(let t=0;t<90;t+=1.5) for(const b of sample(t,camera))
    assert.ok(b.y>terrain(b.x,b.z)+2);
}

for(const day of [125,288]) {
  const flock=t=>sample(t,landing,day).filter(b=>b.kind==='wild');
  const [head,...followers]=flock(17),dir=day<180?-1:1;
  assert.ok(followers.length>=6 && followers.length<=10);
  assert.ok((flock(18)[0].x-head.x)*dir>15);
  assert.ok(followers.every(b=>(head.x-b.x)*dir>0));
  for(const side of [-1,1]) assert.ok(followers.some(b=>(head.z-b.z)*side>4));
}
console.log('Perches, flight continuity, one-minute rests, reduced motion and seasonal passages passed.');
