import assert from 'node:assert/strict';
import {parkVisits,highWalk,woodReturn,descent,fruitWalk,meadowWalk,ponyRide,alderLink,returnSweep,ponyTurf,grassPaths} from '../src/parkWalks.js';
import {ground,views,canStand} from '../src/estate.js';
import {buildPark} from '../src/park.js';
import {lakeSpan,carriagePoint,roadLoad} from '../src/carriage.js';
import {roadRoutes} from '../src/roadRoutes.js';
import {parkSurface,parkVehicle} from '../src/parkSurface.js';
import {areas,matches} from '../src/map.js';
import {placeText} from '../src/placeText.js';
import {planRoute} from '../src/mapRoutes.js';
import {eastHalt} from '../src/eastPark.js';
import {erlenHalt,prospectHalt} from '../src/parkroads.js';
const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v);
const len=a=>a.slice(1).reduce((s,p,i)=>s+distance(a[i],p),0);
const area=Math.abs(ponyTurf.reduce((s,[x,z],i)=>s+x*ponyTurf.at(i-1)[1]-z*ponyTurf.at(i-1)[0],0))/2;
assert(area>14800 && area<15500, area);
const lengths=[highWalk,woodReturn.concat(highWalk.slice(highWalk.indexOf(descent)+1)),fruitWalk,meadowWalk,alderLink,returnSweep].map(len);
console.log('Park paths, eastern grassland',lengths,area);
for(const [i,n] of [775,430,412,178,47,57].entries())assert(Math.abs(lengths[i]-n)<10, [i,n,lengths[i]]);
for(const p of grassPaths)assert.equal(parkSurface(p),'grass');
for(const p of [...grassPaths,highWalk,alderLink])assert.equal(parkVehicle(p),false);
assert(roadRoutes.some(r=>r.points===returnSweep));
buildPark();
for(const v of parkVisits){
  const i=views.indexOf(v);
  assert(areas.park.ids.includes(i) && matches(v.label).includes(i) && placeText[v.label].length===2,v.slug);
  assert(canStand(v.x,v.z),v.slug);
}
for(const line of [highWalk,woodReturn,fruitWalk,meadowWalk,alderLink,ponyRide]){
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i];
    for(let j=0;j<=10;j++)assert(canStand(x+(a-x)*j/10,z+(b-z)*j/10,line===ponyRide),'Blocked at '+[x,z]);
  }
}
for(const pair of [['high-walk','woodland-prospect'],['beech-shelter','willow-cove'],['fruit-walk','pony-meadow']]){
  const route=planRoute(...pair.map(slug=>parkVisits.find(v=>v.slug===slug)));
  assert.equal(route.via,null,pair.join());
}
for(const kind of ['east',true,'grand']){
  const [a,b]=lakeSpan(kind),start=carriagePoint(a,1),end=carriagePoint(b,1);
  assert.equal(start.x,end.x);assert.equal(start.z,end.z);
  const halts=kind===true?[erlenHalt,prospectHalt]:kind==='east'?[eastHalt]:[prospectHalt,erlenHalt,eastHalt];
  let previous=start,maxGrade=0,maxBend=0,at;
  for(let s=a+1;s<b;s++){
    const p=carriagePoint(s,1),{x,z,heading}=p;
    assert(canStand(x,z,true),kind+' centre '+[x,z]);
    for(const side of [-1,1])assert(canStand(x+side*1.08*Math.cos(heading),z+side*1.08*Math.sin(heading),true),kind+' wheel '+[x,z]);
    if(halts.length && distance(halts[0],[x,z])<1.8)halts.shift();
    maxGrade=Math.max(maxGrade,Math.abs(roadLoad(s,1,ground).grade));
    const bend=Math.abs(Math.sin((heading-previous.heading)/2));
    if(bend>maxBend){maxBend=bend;at=[x,z];}
    previous=p;
  }
  console.log('Court circuit',kind,b-a,maxGrade,maxBend,at);
  assert(!halts.length);assert(maxBend<.16);
  assert(maxGrade<.10);
}
