import test from 'node:test';
import assert from 'node:assert/strict';
import {districtRoutes,districtBridges,districtRivers,luzekRoadStart} from '../src/districtPlan.js';
import {districtWet,crossingAt,streamLevel,bridgeLevel} from '../src/districtLand.js';
import {ground,terrain,canStand} from '../src/estate.js';

test('The two Łużek streams drain eastwards to a common water level',()=>{
  const mouth=districtRivers[6][0].at(-1);
  assert.ok(districtRivers[4][0].some(([x,z])=>x===mouth[0]&&z===mouth[1]));
  assert.equal(streamLevel(4,...mouth),streamLevel(6,...mouth));
  for(const reach of [4,6]){
    let level=Infinity;
    for(const [x,z] of districtRivers[reach][0]){
      if(z<mouth[1])break;
      const y=streamLevel(reach,x,z);
      assert.ok(y<level && y-terrain(x,z)>.4 && districtWet(x,z));
      level=y;
    }
  }
});

test('The spur and parish road each have one clear, elevated timber crossing',()=>{
  const decks=districtBridges.filter(b=>b.x< -4000&&b.z> -4000&&!b.rail);
  assert.deepEqual(decks.map(b=>b.streamIndex).sort(),[4,6]);
  for(const b of decks)for(let u=-b.length/2+.1;u<b.length/2;u+=.75){
    const x=b.x+b.dx*u,z=b.z+b.dz*u;
    assert.equal(crossingAt(x,z),b);
    assert.equal(ground(x,z),bridgeLevel(b));
    assert.ok(canStand(x,z,true));
  }
  for(const [line] of districtRoutes.slice(luzekRoadStart)){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[a,b]=line[i];
      assert.ok(Math.abs(ground(a,b)-ground(x,z))<.12*Math.hypot(a-x,b-z));
    }
  }
});
