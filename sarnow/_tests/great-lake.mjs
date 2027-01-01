import assert from 'node:assert/strict';
import {shoreline} from '../src/mapWater.js';
import {allParkSeats} from "../src/parkSeats.js";
import {veteranTrees} from "../src/parkSpecimens.js";
import {views,canStand,ground,shore} from '../src/estate.js';
import {seePaths,seePoint,seePier,seeSite,seeArcadeRoof} from '../src/seeWalk.js';
import {woodlandPier} from '../src/landing.js';
import {planRoute} from '../src/mapRoutes.js';
import {position,resumePosition} from '../src/tourState.js';
import {createBoat,boardBoat,boatClear,nearDock,leaveBoat,moorAtWoodland,boardingDock} from '../src/rowing.js';
import {lakeSpan,carriagePoint} from '../src/carriage.js';
import {prospectHalt,erlenHalt,woodlandPromenades} from '../src/parkroads.js';

const ring=shoreline();
const area=Math.abs(ring.reduce((s,[x,z],i)=>s+x*ring.at(i-1)[1]-z*ring.at(i-1)[0],0))/2;
assert(Math.abs(area-160195)<1000,area);
for(const {x,z} of [...allParkSeats,...veteranTrees]) if(z>500) assert(shore(x,z)>1, [x,z].join());
const terrace=views.find(v=>v.slug==='western-terrace');
assert.equal(ground(terrace.x,terrace.z),3.5);
for(const line of woodlandPromenades) for(const [x,z] of line) {
  assert(shore(x,z)>3 && canStand(x,z),[x,z].join());
}
const [start,end]=lakeSpan(),halts=[prospectHalt,erlenHalt];
for(let s=start;s<end;s+=1.5) {
  const {x,z}=carriagePoint(s,1);
  if(z>440 && x>-300 && x<350)assert(shore(x,z)>10 && canStand(x,z),[x,z].join());
  const i=halts.findIndex(([u,v])=>Math.hypot(u-x,v-z)<2);
  if(i>=0)halts.splice(i,1);
}
assert.equal(halts.length,0);
for(const inside of [false,true]){
  const boat=createBoat(inside);
  assert(boardBoat(boat));
  const route=planRoute({boat},woodlandPier);
  assert.equal(route.via,'land');
  const [x,z]=route.points.at(-1);
  assert.equal(nearDock({...boat,x,z}).slug,woodlandPier.slug);
  assert(route.points.every(p=>boatClear(boat,...p)));
  moorAtWoodland(boat);
  const boats=[createBoat(),createBoat(true)];
  boats[Number(inside)]=boat;
  const save=position({...woodlandPier,boats},false,false);
  const restored=resumePosition(save);
  assert(restored && boardingDock(restored.boats[Number(inside)],190,612));
  assert(!boardBoat(boat,true));
}
assert.equal(planRoute(terrace,woodlandPier).via,null);
console.log('Gross lake area, square metres',area,'Carriage excursion, metres',end-start);

// Every footway has to clear the porch posts, wing seat and terrace wall.
// Include intermediate samples where a chord could clip a corner.
const paths=seePaths(seePoint);
for(const line of [...Object.values(paths),[paths.stage.at(-1),[seePier.x,seePier.z]]]){
  let y=ground(...line[0]);
  for(let i=1;i<line.length;i++) {
    const [a,b]=line[i-1],[c,d]=line[i],n=Math.ceil(Math.hypot(c-a,d-b)*10);
    for(let j=0;j<=n;j++){
      const x=a+(c-a)*j/n,z=b+(d-b)*j/n,h=ground(x,z);
      assert(canStand(x,z) && Math.abs(h-y)<.19,[x,z,h,y].join());
      y=h;
    }
  }
}
assert(seeArcadeRoof(...paths.arcade[3]));
assert(!canStand(...paths.arcade[3],true));
assert(!canStand(seePier.x,seePier.z,true));

const [sx,sz]=seePoint(.15,1.03);
const hall={label:'Lake house',x:sx,z:sz,inSee:true,seeLevel:0,seeRise:0,yaw:seeSite.angle,pitch:0};
for(const inside of [false,true]) {
  const boats=[createBoat(),createBoat(true)],i=Number(inside),boat=boats[i];
  assert(boardBoat(boat));
  const route=planRoute({boat},seePier);
  assert.equal(route.via,'land');
  assert(route.points.length>=2 && route.points.every(p=>boatClear(boat,...p)));
  [boat.x,boat.z]=route.points.at(-1);
  assert.equal(leaveBoat(boat)?.slug,seePier.slug);
  for(const view of [seePier,hall]){
    const saved=position({...view,boats},false,false),restored=resumePosition(saved);
    assert(restored && boardingDock(restored.boats[i],seePier.x,seePier.z)?.slug===seePier.slug);
  }
  assert(!boardBoat(boat,true));
  assert(boardBoat(boat) && boatClear(boat,boat.x,boat.z));
}
// Migrate an existing visit to exactly the same place in the cross hall.
const old=-Math.atan2(41,254.5),c=Math.cos(old),s=Math.sin(old);
const moved=resumePosition({...hall,riding:false,survey:false,yaw:old,
  x:-139+.15*c-1.03*s,z:176+.15*s+1.03*c});
assert(moved?.inSee && Math.hypot(moved.x-sx,moved.z-sz,moved.yaw-seeSite.angle)<1e-6);
