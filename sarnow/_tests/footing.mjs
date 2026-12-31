import assert from 'node:assert/strict';
import {footing,registerStone,stoneRise,crossing} from '../src/footing.js';
import {travel} from '../src/travel.js';
import {ground,canStand} from '../src/estate.js';
import {allParkSeats} from '../src/parkSeats.js';
import {hillFootpath,bridleway} from '../src/hillPlan.js';
import {walkingPose} from '../src/jozefWalk.js';

const rate=(g,u=1,v=0)=>footing(x=>x*g,0,0,u,v);
assert.equal(rate(0),1);
assert.ok(rate(.5)<rate(.2) && rate(.2)<rate(-.2) && rate(-.55)<rate(-.2));
assert.ok(rate(.69)>0);
for(const [u,v] of [[1,0],[-1,0],[.6,.8],[0,1]])assert.equal(rate(.71,u,v),0);
const item={};
const allowed=(x,z,m,skip)=>x<.1 || x>1.3 || skip===item;
assert.ok(crossing(0,0,1,0,item,allowed,()=>0));
assert.ok(!crossing(0,0,1,0,item,(...p)=>allowed(...p)&&p[0]<1.45,()=>0));
assert.ok(!crossing(0,0,1,0,item,allowed,x=>x>1.3?-.5:0));
registerStone(0,0,.4,.3,1,0,.27);
assert.equal(stoneRise(0,0),.27);
assert.equal(stoneRise(.7,0),0);
for(const leg of walkingPose({phase:1,amount:1,tuck:.61}).legs)
  assert.ok(Number.isFinite(leg.thigh) && leg.f.height>.60);

function walk(x,z,u,v,hz=30,pace=1,start=2.5) {
  const c={x:x-u*start,z:z-v*start,yaw:Math.atan2(u,-v),y:ground(x,z)+1.69},m={};
  let lift=0;
  for(let i=0;i<hz*3;i++){
    travel(c,1/hz,{f:lift?0:1,footPace:pace},m);
    lift=Math.max(lift,c.footLift);
  }
  assert.ok(!m.crossing && canStand(c.x,c.z));
  assert.equal(c.footLift,0);
  return {lift,end:(c.x-x)*u+(c.z-z)*v};
}
for(const hz of [20,60]) {
  assert.ok(walk(121,-238,0,1,hz).end>.69);
  assert.ok(walk(77.2,52,1,0,hz,0,1.3).lift>.5);
}
assert.ok(walk(121,-238,0,1,30,0).end<0);
const seat=allParkSeats[1];
assert.ok(walk(seat.x,seat.z,-seat.s,seat.c).lift>.54);
assert.ok(walk(147,-85,1,0).end<0);
let samples=0;
for(const line of [hillFootpath,bridleway])for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[x,z]=line[i],d=Math.hypot(x-a,z-b),u=(x-a)/d,v=(z-b)/d;
  for(let j=0;j<d;j+=.65){
    assert.ok(footing(ground,a+u*j,b+v*j,u,v)>0);
    samples++;
  }
}
console.log('Passed walking checks and',samples,'Belweder grade samples');

// The island portico has two close risers under one stride. Their combined
// rise would fail the natural bank limit, but each tread is a safe step.
const visitor={x:-98,z:440,yaw:Math.PI,y:ground(-98,440)+1.69};
const motion={};
for(let i=0;i<24;i++)travel(visitor,.1,{f:1},motion);
assert.ok(visitor.z>445 && !motion.crossing);
for(let i=0;i<24;i++)travel(visitor,.1,{f:-1},motion);
assert.ok(visitor.z<441 && !motion.crossing);
