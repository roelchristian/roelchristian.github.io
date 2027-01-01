import assert from 'node:assert/strict';
import {journeyFor,fromHere} from '../src/excursions.js';
import {solveJourney} from '../src/planner.js';
import {canStand} from '../src/estate.js';
import {nearRide} from '../src/ridingRoutes.js';
import {eastDrive} from '../src/eastPark.js';
for(const id of ['school-ride','north-ride','south-ride','school-figures','paddock-round']){
  const plan=journeyFor(id),{start,trip}=plan;
  assert.equal(trip.mode,'horse');
  assert.equal(fromHere(plan,{x:0,z:0}).legs[1],trip.target);
  const preview=solveJourney({start,options:{},mode:'horse',outing:trip});
  assert(!preview.bearing && preview.paths.length===trip.legs.length);
  assert(preview.parts.every(p=>p.mode==='ride'));
  for(const path of preview.paths)for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],n=Math.ceil(Math.hypot(x-u,z-v)/.55);
    for(let k=0;k<=n;k++){
      const a=x+(u-x)*k/n,b=z+(v-z)*k/n;
      assert(nearRide(a,b)&&canStand(a,b,true),id+' at '+[a,b]);
    }
  }
  if(id!=='school-ride' && id!=='school-figures')assert.deepEqual(preview.paths.at(-1).at(-1),[start.x,start.z]);
  console.log(id,Math.round(preview.metres)+' m');
}
for(const [x,z] of eastDrive)assert(canStand(x,z,true),'Carriage drive at '+[x,z]);

// The passage, three portals and both sides of the drift must stay open.
import {views,ground} from '../src/estate.js';
import {areas,matches} from '../src/map.js';
import {parkSheltered} from '../src/parkAmenities.js';
for(const slug of ['riding-school','open-manege','north-paddock']){
  const pins=views.filter(v=>v.slug===slug);
  assert.equal(pins.length,1);
  const [v]=pins,id=views.indexOf(v);
  assert(canStand(v.x,v.z,true)&&areas.palace.ids.includes(id)&&matches(v.label).includes(id));
}
for(let z=-379;z<=-315;z+=.5)assert(canStand(141,z,true));
for(let x=1;x<=139;x+=.5)assert(canStand(x,-355,true));
assert(!canStand(75.5,-346,true));
assert(!canStand(145,-331,false));
assert(parkSheltered({x:141,z:-324})&&parkSheltered({x:141,z:-354}));
assert(!parkSheltered({x:93,z:-355}));
for(let z=-348;z<=-337;z+=.25){
  assert(canStand(151,z,false));
  if(z>=-347)assert(!canStand(151,z,true));
}
assert(Math.abs(ground(151,-338)-ground(141,-354)-3.84)<.01);
