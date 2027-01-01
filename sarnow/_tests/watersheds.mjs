// Run with node _tests/watersheds.mjs
import assert from 'node:assert/strict';
import {terrain,ground,canStand} from '../src/estate.js';
import {burns,burnBridges,reedBridge,deckLevel,flowing} from '../src/foothillWater.js';
import {channels} from '../src/waterways.js';
import {millRace} from '../src/mill.js';
import {raceLevel} from '../src/millPlan.js';
import {districtRivers} from '../src/districtPlan.js';
import {streamLevel} from '../src/districtLand.js';
import {regionStream,riverLevel,riverX} from '../src/regionPlan.js';
import {boardingPoints,coachSpan,lakeSpan,roadLoad,carriagePoint} from '../src/carriage.js';
import {updatePonds} from '../src/pondClimate.js';

const close=(a,b,t=.01)=>assert.ok(Math.abs(a-b)<t,`${a} differs from ${b}`);
for(const [x,z,h] of [[1030,-30,534],[770,-285,481.716],[850,-530,438.592],
  [1250,80,489.149],[1260,-459,395.042]]) close(terrain(x,z)+348,h);

let samples=0;
function check(line,step,level,project){
  const first=line[0],last=line.at(-1);
  const sign=Math.sign(last[2]-first[2])||-1;
  for(let i=1;i<line.length;i++){
    const [a,b,h]=line[i-1],[u,v,g]=line[i];
    assert.ok((g-h)*sign>=-1e-6,`reversed fall near ${a}, ${b}`);
    const n=Math.ceil(Math.hypot(a-u,b-v)/step);
    for(let k=0;k<=n;k++){
      const t=k/n,z=b+t*(v-b),x=project?project(z):a+t*(u-a);
      const y=level?level(x,z):h+t*(g-h);
      assert.ok(terrain(x,z)<y+.001,`dry bed at ${x}, ${z} level ${y}`);
      samples++;
    }
  }
}
for(const [line] of burns)check(line,.5);
for(const [line] of channels)check(line,2);
check(millRace.map(([x,z])=>[x,z,raceLevel(x)]),.5);
for(const [i,[line]] of districtRivers.entries()){
  const level=(x,z)=>streamLevel(i,x,z);
  check(line.map(([x,z])=>[x,z,level(x,z)]),2,level);
}
check(regionStream.map(([x,z])=>[x,z,riverLevel(-z)]),2,(_,z)=>riverLevel(-z),riverX);

assert.equal(burnBridges.length,11);
for(const b of burnBridges){
  const [x,z,u,v,,,half=10]=b;
  assert.equal(canStand(x,z),true);
  assert.equal(canStand(x,z,true),true);
  if(b===reedBridge)for(const sign of [-1,1]){
    // A mount can pass off centre. The two rails still block pedestrians.
    assert.ok(canStand(x-sign*v*.65,z+sign*u*.65,true));
    assert.ok(!canStand(x-sign*v*(b[4]/2-.08),z+sign*u*(b[4]/2-.08)));
  }
  close(ground(x,z),deckLevel(b,0));
  for(const s of [-1,1])close(terrain(x+s*u*(half+.01),z+s*v*(half+.01)),deckLevel(b,half),.05);
}
const weather={lunarDay:0,sky:[0,0],temp:15,wet:0,snowLoss:0,ice:0};
for(const [day,balance,expected] of [[232,0,false],[93,.5,true]]){
  updatePonds({day,weather,minutes:0,dateEdits:day},{at:0,balance:Array(8).fill(balance)});
  assert.deepEqual(burns.map((_,i)=>flowing(i)),[true,true,true,expected,expected,expected]);
}
const trips=boardingPoints.slice(1).map((_,i)=>coachSpan(0,i+1));
trips.push(lakeSpan('pond'));
let decks=0;
for(const [a,b] of trips){
  assert.ok(Number.isFinite(b-a)&&a!==b);
  const dir=Math.sign(b-a);
  for(let s=a;dir*(b-s)>0;s+=dir*12){
    const {x,z,heading}=carriagePoint(s,dir);
    assert.ok(Number.isFinite(x+z+heading));
    if(burnBridges.some(([u,v])=>Math.hypot(x-u,z-v)<10)){
      const load=roadLoad(s,dir,ground);
      assert.ok(load.bridge&&Number.isFinite(load.grade));
      decks++;
    }
  }
}
assert.ok(decks>0);
console.log('Passed:',samples,'channel samples,',burnBridges.length,'crossings,',trips.length,'carriage journeys and both seasonal states.');
