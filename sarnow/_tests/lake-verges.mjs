import assert from 'node:assert/strict';
import {ground,canStand} from '../src/estate.js';
import {inside,pathIndex,cutEdge,sweptGarden} from '../src/groundcover.js';
import {allParkSeats,gardenBenches,benchBays,grottoSeat} from '../src/parkSeats.js';
import {roads} from '../src/grounds.js';
import {grottoWalk} from '../src/parkroads.js';
import {lift} from '../src/gradeField.js';
import {lawnEdge,lawnOpening} from '../src/parkPlanting.js';

function distance(x,z,line){
  let best=Infinity;
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],dx=line[i][0]-a,dz=line[i][1]-b;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
    best=Math.min(best,Math.hypot(x-a-t*dx,z-b-t*dz));
  }
  return best;
}

const kept=pathIndex();
assert.equal(allParkSeats.filter(p=>p.hasBay).length,3);
for(let z=204;z<=312;z+=.5)for(const side of [-1,1]){
  assert(kept(side*(cutEdge(z)-.01),z));
  assert(cutEdge(z)>=3.85 && cutEdge(z)<=5.93);
}
for(let n=0;n<100;n++){
  const a=n*Math.PI/50;
  assert(kept(4.8*Math.sin(a),308+3.83*Math.cos(a)),'Weeds through oval');
}
for(const [x,z] of [...gardenBenches,grottoSeat]){
  assert(benchBays.some(bay=>inside(bay,x,z)),'No gravel behind seat');
}
for(const bay of benchBays){
  const x=(bay[0][0]+bay.at(-1)[0])/2,z=(bay[0][1]+bay.at(-1)[1])/2;
  assert(Math.abs(x)<2.4 || roads.some(([line,w])=>distance(x,z,line)<w/2-.1),'Isolated seat');
  for(const [x,z] of bay)assert(sweptGarden(x,z));
}
const [x,z]=grottoSeat,seat=allParkSeats.find(p=>p.x===x&&p.z===z);
assert(seat && !canStand(x,z) && canStand(x-seat.s,z+seat.c));
assert(distance(x,z,grottoWalk)>2.55);
const y=ground(x,z)+lift(x,z);
for(const u of [-.81,.81])for(const v of [-.195,.195]){
  const X=x+seat.c*u-seat.s*v,Z=z+seat.s*u+seat.c*v;
  assert(Math.abs(y-ground(X,Z)-lift(X,Z))<.23,'Too steep for a seated visitor');
}
// Both sides of the newly opened lawn must be cut, and neither the
// island nor the return view to the stag should be lost beneath a crown.
for(let z=179;z<=312;z++){
  for(const side of [-1,1]){
    const x=side*(lawnEdge(z)-.2);
    assert(kept(x,z) && lawnOpening(x,z));
  }
  if(z<=236)assert(lawnOpening(140*(z-54)/182,z));
  if(z>=236)assert(lawnOpening(140*(490-z)/254,z));
}
