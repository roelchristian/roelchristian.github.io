import {westLandFloor} from './westLandPlan.js';
import {westPier} from './westVisits.js';
// The point of disembarkation is on the boards. Cast off just beyond the
// piles, with room to swing the stern clear when turning on the spot.
import {clamp,shore,terrain} from './estate.js';
import {onLanding} from './follies.js';
import {shedFloor} from './boathouse.js';
import {islandDeck,islandPier} from './island.js';
import {mooredCraft,skiffHome,boathouseHome,woodlandDeck,woodlandPier} from './landing.js';
import {seeDeck,seePier} from './seeWalk.js';

const landing={label:'Landing',x:0,z:342.7,launchZ:347.5};
export const shed={label:'Boathouse',x:-35,z:319.25,launchZ:328};
const pier={label:'Island',...islandPier,launchZ:islandPier.z-4.6};
const cove={...woodlandPier,launchZ:woodlandPier.z-4.8};
// A moored skiff is stored by position in existing tour saves.
const house={...seePier,launchZ:seePier.z-4.8};
const guests=[{dock:westPier,deck:westLandFloor},{dock:pier,deck:islandDeck},{dock:cove,deck:woodlandDeck},{dock:house,deck:seeDeck}];
const guestDock=boat=>guests.find(({dock})=>Math.abs(boat.x-dock.x)<4 && Math.abs(boat.z-dock.z)<4);
const mainland=boat=>boat.inside?shed:landing;
const launchX=dock=>dock===shed?boathouseHome.x:dock.x;

export function createBoat(inside=false) {
  return {...(inside?boathouseHome:skiffHome),home:true,aboard:false,speed:0,stroke:0};
}

export function boardingDock(boat,x,z) {
  if(boat.aboard) return null;
  if(!boat.home) {
    const berth=guestDock(boat);
    if(!berth) return null;
    const {dock,deck}=berth;
    return deck(x,z)!==null && z<dock.z+2 ? dock : null;
  }
  if(!boat.inside) return z>=339.5 && onLanding(x,z) ? landing : null;
  const alongside=z>=315 && Math.abs(x-boathouseHome.x)<=2.45;
  return alongside && shedFloor(x,z)!==null ? shed : null;
}

export function returnBoat(boat) {
  Object.assign(boat,createBoat(boat.inside));
  return mainland(boat);
}

export function boardBoat(boat,frozen=false) {
  if(boat.aboard || frozen) return false;
  const from=boat.home?mainland(boat):guestDock(boat)?.dock, to=boat.home?pier:mainland(boat);
  if(!from) return false;
  const x=launchX(from), z=from.launchZ;
  // From the cove, aim for the open water off the shed before the
  // final turn into the well. A direct line would hit the green skiff.
  const aimZ=from===cove && to===shed ? 354 : to.launchZ;
  // Pass the island’s southern tip before turning back towards the palace.
  const yaw=from===house?Math.atan2(14-x,z-500):Math.atan2(launchX(to)-x,z-aimZ);
  Object.assign(boat,{x,z,yaw,aboard:true,home:false});
  return true;
}

// The bow may reach the head of the stage from either quarter. Measure
// from the face of the berth and allow the final few metres for tying up.
export function nearDock(boat) {
  if(!boat.aboard) return null;
  const face=boat.inside?323.35:343.8;
  const home=mainland(boat);
  if(boat.z>face-1 && Math.hypot(boat.x-launchX(home),boat.z-face)<7) return home;
  for(const {dock} of guests)
    if(boat.z<dock.z && Math.hypot(boat.x-dock.x,boat.z-dock.z+1)<7) return dock;
  return null;
}

function moor(boat,dock) {
  Object.assign(boat,createBoat(boat.inside),{home:false,x:dock.x,z:dock.z-2.3,yaw:Math.PI/2});
}
export function moorAtWest(boat) { moor(boat,westPier); }
export function moorAtIsland(boat) { moor(boat,pier); }
export function moorAtWoodland(boat) { moor(boat,cove); }
export function moorAtSeehaus(boat) { moor(boat,house); }

export function leaveBoat(boat) {
  const dock=nearDock(boat);
  if(!dock) return null;
  if(dock!==mainland(boat)) moor(boat,dock);
  else returnBoat(boat);
  return dock;
}

// Reserve a turning circle for the full 6.18 m skiff, including at rest.
// This lets the player back out or pivot after any collision.
const structures=[
  [78.4,81.6,660,671],
  [-39.2,-30.8,309.8,323.4],        // boat wells
  [-1.8,1.8,312,340],          // landing walk
  [-7,7,340,343.85],           // crosshead and steps
  [-40.5,-39,314,327.1],       // mooring stage
  [-31,-27,314,322],           // service gallery
  [-28.6,-15.4,320,335.15],    // returning veranda
  [-26.25,-14,333,339.2],      // stone nose
  [house.x-3,house.x+3,house.z-1,house.z+1],
  [house.x-1,house.x+1,house.z+1,house.z+house.length],
  [cove.x-3,cove.x+3,cove.z-1,cove.z+1],
  [cove.x-1,cove.x+1,cove.z+1,cove.z+15.75],
  [pier.x-3,pier.x+3,pier.z-1,pier.z+1],
  [pier.x-1,pier.x+1,pier.z+1,pier.z+11.5]
];
// Capsule along each keel, including hull beam and clearance to pivot.
const moorings=mooredCraft.map(([x,z,len,beam,angle])=>({
  x,z,c:Math.cos(angle),s:Math.sin(angle),half:(len-beam)/2,limit:(3.3+beam/2)**2
}));
export function boatClear(boat,x,z) {
  // The wavy shoreline can change faster than a metre per metre. Keep
  // extra clearance there, and use bed elevation for the interior island.
  if(shore(x,z)>-5.8 || terrain(x,z)>-.85) return false;
  for(const [a,b,c,d] of structures)
    if((x-clamp(x,a,b))**2+(z-clamp(z,c,d))**2<3.3**2) return false;
  if(x< -36 && x> -65 && z>315 && z<341) for(const m of moorings) {
    const u=x-m.x,v=z-m.z,t=clamp(u*m.c+v*m.s,-m.half,m.half);
    if((u-t*m.c)**2+(v-t*m.s)**2<m.limit)return false;
  }
  // When the shed boat is out the green skiff is still tied alongside.
  return !boat.inside || Math.hypot(x-clamp(x,skiffHome.x-3.1,skiffHome.x+3.1),z-skiffHome.z)>4.4;
}

export function stepBoat(boat,dt,forward=0,turn=0) {
  if(!boat.aboard || dt<=0) return;
  const thrust=clamp(forward,-1,1), helm=clamp(turn,-1,1);
  const target=thrust*(thrust<0?1.65:3.8);
  // Glide briefly when the oars are lifted. Backing water brakes faster.
  const n=Math.ceil(dt/.05), h=dt/n;
  for(let i=0;i<n;i++) {
    const old=boat.speed;
    const change=h*(!thrust?1.3:old*thrust<0?3.5:1.85);
    boat.speed+=clamp(target-old,-change,change);
    const angle=helm*h*(1.1-.11*Math.abs(old));
    const yaw=boat.yaw+angle/2;
    boat.yaw+=angle;
    const advance=(boat.speed+old)*h/2;
    if(!advance) continue;
    const x=boat.x+Math.sin(yaw)*advance, z=boat.z-Math.cos(yaw)*advance;
    if(!boatClear(boat,x,z)) {
      boat.speed=0;
      continue;
    }
    boat.x=x;
    boat.z=z;
    boat.stroke=(boat.stroke+advance*.67)%(2*Math.PI);
  }
}
