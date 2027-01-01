import assert from 'node:assert/strict';
import {localMesh,leafTile} from '../src/mesh.js';
import {trees,shore} from '../src/estate.js';
import {groveGroups,plantBelts} from '../src/parkGroves.js';
import {parkBelts,parkOpening} from '../src/parkPlanting.js';
import {highSeat,woodSeat,ponyTurf} from '../src/parkWalks.js';
import {parkFixtures} from '../src/parkAmenities.js';
import {clearVista} from '../src/parkroads.js';
import {inside,pathIndex} from '../src/groundcover.js';
import {park} from '../src/landPlan.js';
import {bank} from '../src/waterways.js';

for(const [a,b] of [highSeat,woodSeat]){
  for(let z=95;z<=b;z+=2)assert(clearVista(a*z/b,z),[a,b,z].join(','));
  assert(parkOpening(a,b));
}
for(let z=185;z<=426;z++)assert(parkOpening(-139+(z-176)*41/254.5,z));
for(let z=-126;z<-75;z++)assert(parkOpening(0,z));
assert(parkOpening(70,781) && !parkOpening(203,792));
assert(parkBelts.every(([x,z])=>groveGroups.some(g=>g.x===x&&g.z===z)));
const onPath=pathIndex(),start=trees.length;
const {data,radius}=localMesh(()=>plantBelts());
const stems=trees.slice(start);
// The expanded park has several planting districts. Budget per stem
// as well as for the complete belt, including its understorey.
const planned=parkBelts.reduce((n,p)=>n+p[5],0);
assert(Number.isFinite(radius)&&data.count/3<Math.min(50000,60*stems.length));
assert(stems.length>planned*.75&&stems.length<=planned);
for(const [x,z] of stems){
  assert(inside(park,x,z) && !inside(ponyTurf,x,z));
  assert(!onPath(x,z) && !clearVista(x,z));
  assert((z<280||shore(x,z)>3.5)&&bank(x,z)>2.6);
  assert(parkFixtures.every(f=>Math.hypot(x-f.x,z-f.z)>=4.5));
}
const tiles=new Set();
for(let i=0;i<data.count;i++){
  const k=data.bytes[20*i+19];
  if(k===39||k===69)continue; // bark and evergreen needles
  assert(k>=70&&k<=79,'Deciduous foliage must respond to the calendar');
  tiles.add(leafTile(data.bytes[20*i+15]<<24>>24));
}
assert(tiles.has(4)&&tiles.has(0)&&tiles.has(3),'Fruit blossom, woodland, understorey');
console.log('Additional planting alone',stems.length,'trees,',data.count/3,'triangles');
