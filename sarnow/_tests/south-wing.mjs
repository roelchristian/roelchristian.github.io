import {palaceFloor} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {groundPlan,groundFurniture,canWalkPalace} from '../src/palacePlan.js';
import {firstPlan} from '../src/palaceFirst.js';
import {southGround,southFirst} from '../src/southWing.js';
import {palaceStep} from '../src/palaceAccess.js';
import {doors,southDoors,upperDoors,palaceDoors} from '../src/palaceDoors.js';
import {storey,stairWells} from '../src/palaceStairs.js';
import {lightMap} from '../src/palaceInterior.js';
import {palaceRoom} from '../src/indoorMap.js';

const overlaps=([a,b,c,d],[e,f,g,h])=>a<g && b<h && c>e && d>f;
for(const [plan,items,leaves] of [[groundPlan,southGround,doors],[firstPlan,southFirst,southDoors]]) {
  const shadows=lightMap(plan);
  for(const [i,rect] of items.entries()) {
    const [a,b,c,d]=rect, e=(a+c)/2,s=(b+d)/2;
    assert(!canWalkPalace(s,-11-e,plan));
    assert(![...plan.walls,...stairWells,...items.slice(0,i)].some(r=>overlaps(rect,r)),String(rect));
    if(!plan.upper) assert(groundFurniture.includes(rect));
    const k=Math.floor((e+15)*10)+512*Math.floor((s+44.8)*10);
    assert(shadows[4*k+3]>0);
    for(const door of leaves) {
      if(Math.abs(door.e-e)>(c-a)/2+2 || Math.abs(door.s-s)>(d-b)/2+2) continue;
      for(const sign of door.hinges) for(let step=0;step<=16;step++) {
        const angle=step*Math.PI/32;
        for(let r=0;r<door.span;r+=.05) {
          const u=sign*(door.w/2-.032-r*Math.cos(angle)),v=door.offset+door.swing*r*Math.sin(angle);
          const x=door.e+(door.east?u:v),y=door.s+(door.east?v:u);
          assert(!overlaps(rect,[x-.04,y-.04,x+.04,y+.04]),'Door swing at '+[door.e,door.s]);
        }
      }
    }
  }
}
let drawn=0;
const draw=palaceDoors(()=>{},(_,m)=>{
  assert(Math.abs(m[13]-palaceFloor-storey)<.0001);
  drawn++;
});
draw(30,-11,false,storey);
assert.equal(southDoors.length,37);
assert.equal(drawn,upperDoors.reduce((n,d)=>n+d.hinges.length,0));

// The routes traced in green on Plates XXXI and XXXII.
for(const [rise,route] of [
  [0,[[25.5,40.42],[25.5,35.14],[3.51,35.14],[3.43,26.91]]],
  [storey,[[11.73,36.97],[11.73,35.14],[3.52,35.14],[3.52,27.91],[4.13,26.82],[4.13,20.23]]]
]) {
  const walker={palaceRise:rise};
  for(let i=1;i<route.length;i++) for(let k=0;k<=250;k++) {
    const [e,s]=route[i].map((v,j)=>v+(route[i-1][j]-v)*(1-k/250));
    assert(palaceStep(walker,s,-11-e),'Service route blocked at '+[e,s]);
    assert.equal(walker.palaceRise,rise);
  }
}
assert.match(palaceRoom(31.1,-36.83,storey),/former room/);
assert.match(palaceRoom(31.1,-36.83,0),/Housekeeper/);
console.log('South wing furniture, door swings, floor lighting, room names and serving routes passed.');
