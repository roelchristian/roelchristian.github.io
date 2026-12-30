import assert from 'node:assert/strict';
import {roads} from '../src/grounds.js';
import {rosePoint,approachLength,roseAxis,roseLevel,roseWidth,roseCorners} from '../src/roseWalk.js';
import {canStand,ground,terrain} from '../src/estate.js';
import {buildRoseGarden} from '../src/rose-detail.js';
import {localMesh} from '../src/mesh.js';
import {travel,eyeHeight} from '../src/travel.js';
import {palaceFloor} from '../src/palaceThresholds.js';

// Building the beds registers their real collisions, including the two
// nearest the new turning space. Inspect both edges of the garden path.
const garden=localMesh(buildRoseGarden);
assert.ok(garden.data.count/3<111000,'Rose walk and plantings exceed the garden budget');
const [line,width]=roads.find(([p])=>p[0][0]===42 && p[0][1]===4.8);
assert.equal(width,roseWidth);
assert.deepEqual(line.slice(-2),[[roseAxis,19],[roseAxis,65]]);
assert.equal(ground(...line[0]),palaceFloor);
for(const sign of [-1,0,1]) {
  let last=palaceFloor;
  for(let i=0;i<=440;i++) {
    const s=-1+(approachLength+1)*i/440;
    const [x,z]=rosePoint(s,.62*sign);
    const y=ground(x,z);
    assert.ok(y<=last+.0001 && last-y<.007,'Hump or step on approach '+s);
    assert.ok(Math.abs(y-terrain(...rosePoint(s)))<.005,'Crossfall at '+s);
    assert.ok(canStand(x,z,true) && canStand(x,z));
    last=y;
  }
  assert.ok(Math.abs(last-roseLevel)<.00001);
}
for(const arc of roseCorners) for(const [x,z] of arc)
  assert.ok(canStand(x,z) && canStand(x,z,true));
for(let i=0;i<890;i++) {
  const x=36.5+i*.05,d=ground(x+.05,42)-ground(x,42);
  assert.ok(d>=-1e-8 && d<=.00701,'Grade between parterre and chapel at '+x);
}
// From the end of the curve a straight walk must clear the seats and
// both wickets with the horse's full look-ahead, in either direction.
for(const mounted of [true,false]) for(const sign of [1,-1]) {
  const z=sign===1?16.5:68,motion={};
  const camera={x:roseAxis,z,y:ground(roseAxis,z)+eyeHeight(mounted),yaw:sign===1?Math.PI:0};
  for(let i=0;i<750 && sign*(camera.z-z)<50.5;i++)
    travel(camera,1/30,{mounted,still:true,f:1,followRoads:true},motion);
  assert.ok(sign*(camera.z-z)>=50.5 && Math.abs(camera.x-roseAxis)<.02);
}
console.log('Terrace curve, turning space, chapel grades and passage through the rose gates passed.');
