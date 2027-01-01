import assert from 'node:assert/strict';
import {ground,terrain,canStand,trees} from '../src/estate.js';
import {fromHill,roads} from '../src/grounds.js';
import {grottoWalk,southWalk,limeDrive,millRoad} from '../src/parkroads.js';
import {allParkSeats} from '../src/parkSeats.js';
import {buildPark} from '../src/park.js';
import {setGardenDay} from '../src/glassPlan.js';
import {openProspect} from '../src/pleasureGround.js';

// Use distance travelled, not the arbitrary interval of survey stations.
function gradient(line) {
  let run=0;
  const samples=[];
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[p,q]=line[i],d=Math.hypot(p-x,q-z);
    for(let j=0;j<d;j+=.5)samples.push([run+j,ground(x+(p-x)*j/d,z+(q-z)*j/d)]);
    run+=d;
  }
  let worst=0;
  for(let i=0,j=0;i<samples.length;i++) {
    while(j<samples.length && samples[j][0]-samples[i][0]<10)j++;
    if(j===samples.length)break;
    worst=Math.max(worst,Math.abs(samples[j][1]-samples[i][1])/(samples[j][0]-samples[i][0]));
  }
  return worst;
}
assert(gradient(grottoWalk)<.105);
assert(gradient(southWalk)<.1);
const [forkX,forkZ]=millRoad.at(-1);
assert(Math.abs(terrain(forkX,forkZ)-terrain(forkX,forkZ-.001))<.001,'Continuous grade at the mill road fork');
assert(gradient(limeDrive.filter(([x])=>x>=-467 && x< -360))<.085);
for(const [line] of roads) for(const [x,z] of line) {
  if(x> -90 || x< -190 || z<180 || z>236)continue;
  const [u,v]=fromHill(x,z);
  assert(!(v>21 && v<45 && Math.abs(u)<19),'Preserve the lawn beyond the loggia');
}
for(let z=90;z<308;z++) {
  assert(openProspect(0,z));
  assert(openProspect(-39-.052*z,z));
  if(z>187)assert(openProspect(-139+41*(z-176)/254.5,z));
}
buildPark();
for(const z of [-54.33,-49.37])assert(!canStand(-239.315,z),"Solid potting bay wall");
assert(allParkSeats.length>=12);
for(const {x,z,c,s} of allParkSeats){
  assert(!canStand(x,z));
  assert([0,-.84,.84].some(u=>canStand(x-s+c*u,z+c+s*u)),'Inaccessible seat at '+[x,z]);
}
for(const side of [-1,1]){
  setGardenDay(180);
  assert(!canStand(35.65*side,7.62));
  setGardenDay(10);
  assert(canStand(35.65*side,7.62));
}
assert(trees.filter(([x,z])=>z>480 && z<710 && x<330 && x> -300).length>175);
