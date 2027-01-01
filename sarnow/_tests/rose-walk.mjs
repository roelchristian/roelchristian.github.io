import assert from 'node:assert/strict';
import {roads,roses,wickets} from '../src/grounds.js';
import {rosePoint,approachLength,roseAxis,readingFork,roseGate,roseEnd,roseLeft,roseRight,roseCross,roseLevel,roseWidth,roseCorners} from '../src/roseWalk.js';
import {canStand,ground,terrain} from '../src/estate.js';
import {buildRoseGarden,rosePlantings} from '../src/rose-detail.js';
import {localMesh} from '../src/mesh.js';
import {travel,eyeHeight} from '../src/travel.js';
import {loggiaStair,loggiaBounds} from '../src/loggiaPlan.js';
import {palaceFloor} from '../src/palaceThresholds.js';

// Building the beds registers their real collisions, including the two
// nearest the new turning space. Inspect both edges of the garden path.
const garden=localMesh(buildRoseGarden);
let triangles=garden.data.count/3;
const renderPlants=rosePlantings(build=>{
  const {data:{count,bytes,xyz}}=localMesh(build);
  triangles+=count/3;
  for(let i=0;i<count;i++) {
    assert.ok(Number.isFinite(xyz[5*i]+xyz[5*i+1]+xyz[5*i+2]));
    const j=i*20;
    assert.ok(bytes[j+12] || bytes[j+13] || bytes[j+14]);
  }
  return count;
});
assert.ok(triangles<111000,'Rose walk and plantings exceed the garden budget');
let near=0,far=0,plants=0;
renderPlants(roseAxis,roseCross,()=>true,(count,matrix)=>{
  near+=count;
  assert.ok(matrix[12]>=roseLeft && matrix[12]<=roseRight && matrix[14]>=roseGate && matrix[14]<=roseEnd);
  plants++;
});
renderPlants(roseAxis,roseCross,()=>true,count=>far+=count,true);
assert.equal(plants,8*7+24);
assert.ok(far<near);
renderPlants(roseAxis,roseCross,()=>false,()=>assert.fail('Hidden rose'));
console.log(triangles,'triangles including shared rose models.');
for(const side of [-1,1]) {
  const {axis,foot,lower}=loggiaStair;
  for(let dx=-2;dx<=2;dx+=.5) {
    assert.equal(ground(side*axis+dx,foot+.05),lower);
    assert.ok(canStand(side*axis+dx,foot+.05));
  }
  const [walk]=roads.find(([p,w])=>
    w===1.9 && p.at(-1)[0]===49*side && p.at(-1)[1]===25);
  for(let i=1;i<walk.length;i++) for(let j=0;j<50;j++) {
    const [a,b]=walk[i-1],[c,d]=walk[i],x=a+(c-a)*j/50,z=b+(d-b)*j/50;
    assert(canStand(x,z),'Loggia approach '+[x,z]);
  }
}
const [line,width]=roads.find(([p])=>p[0][0]===loggiaBounds.outer && p[0][1]===4.8);
assert.equal(width,roseWidth);
assert.deepEqual([roseAxis,roseCross,roseRight-roseLeft,roseEnd-roseGate],[84,57,24,46]);
assert.deepEqual(wickets.map(w=>[w.x,w.z]),[[72,57],[96,57],[84,34],[84,80]]);
for(let i=0;i<4;i++){
  const [a,z]=roses[i],[b,v]=roses[i+4];
  assert.equal((a+b)/2,roseAxis);
  assert.equal(z,v);
  assert.equal(b-a,13);
}
assert.deepEqual(line.slice(-2),[[roseAxis,roseGate],[roseAxis,roseEnd]]);
assert.equal(ground(...line[0]),palaceFloor);
for(const sign of [-1,0,1]) {
  let last=palaceFloor;
  for(let i=0;i<=640;i++) {
    const s=-1+(approachLength+1)*i/640;
    const [x,z]=rosePoint(s,.62*sign);
    const y=ground(x,z);
    assert.ok(y<=last+.0001 && last-y<.007,'Hump or step on approach '+s);
    assert.ok(Math.abs(y-terrain(...rosePoint(s)))<.005,'Crossfall at '+s);
    assert.ok(canStand(x,z,true) && canStand(x,z));
    last=y;
  }
  assert.ok(Math.abs(last-roseLevel)<.00001);
}
// Check the reading walk at the fork, where the curved approach
// meets the higher lawn at an oblique angle.
const [forkX,forkZ]=rosePoint(readingFork);
const [branch]=roads.find(([[[x,z]]])=>x===forkX && z===forkZ);
let steepest=0;
for(let i=1;i<branch.length && branch[i][0]<=108;i++){
  const [x,z]=branch[i-1],[a,b]=branch[i],length=Math.hypot(a-x,b-z);
  let previous=terrain(x,z);
  for(let j=1;j<=160;j++){
    const u=x+(a-x)*j/160,v=z+(b-z)*j/160,y=terrain(u,v);
    assert(canStand(u,v),'Obstruction at reading walk fork '+[u,v]);
    steepest=Math.max(steepest,Math.abs(y-previous)*160/length);
    previous=y;
  }
}
assert(steepest<.10,'Steep bank at reading walk fork '+steepest);
console.log('Maximum grade at reading walk fork',steepest);
for(const arc of roseCorners) for(const [x,z] of arc)
  assert.ok(canStand(x,z) && canStand(x,z,true));
for(let i=0;i<(roseRight-49)*20;i++) {
  const x=49+i*.05,d=ground(x+.05,roseCross)-ground(x,roseCross);
  assert.ok(canStand(x,roseCross) && canStand(x,roseCross,true),'Cross walk at '+x);
  assert.ok(d>=-1e-8 && d<=.00701,'Grade between parterre and southern wicket at '+x);
}
// From the end of the curve a straight walk must clear the seats and
// both wickets with the horse's full look-ahead, in either direction.
for(const mounted of [true,false]) for(const sign of [1,-1]) {
  const z=sign===1?roseGate-3:roseEnd+3, distance=roseEnd-roseGate+6, motion={};
  const camera={x:roseAxis,z,y:ground(roseAxis,z)+eyeHeight(mounted),yaw:sign===1?Math.PI:0};
  for(let i=0;i<1200 && sign*(camera.z-z)<distance;i++)
    travel(camera,1/30,{mounted,still:true,f:1,followRoads:true},motion);
  assert.ok(sign*(camera.z-z)>=distance && Math.abs(camera.x-roseAxis)<.02);
}
console.log('Terrace curve, turning space, chapel grades and passage through the rose gates passed.');
