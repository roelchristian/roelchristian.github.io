// The point of disembarkation is on the boards. Cast off just beyond the
// piles, with room to swing the stern clear when turning on the spot.
import {clamp,shore,terrain} from './estate.js';
import {onLanding} from './follies.js';
import {shedFloor} from './boathouse.js';
import {islandDeck,islandPier} from './island.js';
import {skiffHome,boathouseHome} from './landing.js';

const landing={label:'Landing',x:-9,z:342.7,launchZ:347.5};
const shed={label:'Boathouse',x:-31,z:315,launchZ:324};
const pier={label:'Island',...islandPier,launchZ:islandPier.z-4.6};
const mainland=boat=>boat.inside?shed:landing;
const launchX=dock=>dock===shed?boathouseHome.x:dock.x;

export function createBoat(inside=false) {
  return {...(inside?boathouseHome:skiffHome),home:true,aboard:false,speed:0,stroke:0};
}

export function boardingDock(boat,x,z) {
  if(boat.aboard) return null;
  if(!boat.home) return islandDeck(x,z)!==null && z<pier.z+2 ? pier : null;
  if(!boat.inside) return z>=339.5 && onLanding(x,z) ? landing : null;
  const alongside=z>=308 && Math.abs(x-boathouseHome.x)<=2.6;
  return alongside && shedFloor(x,z)!==null ? shed : null;
}

export function returnBoat(boat) {
  Object.assign(boat,createBoat(boat.inside));
  return mainland(boat);
}

export function boardBoat(boat,frozen=false) {
  if(boat.aboard || frozen) return false;
  const from=boat.home?mainland(boat):pier, to=boat.home?pier:mainland(boat);
  const x=launchX(from), z=from.launchZ;
  const yaw=Math.atan2(launchX(to)-x,z-to.launchZ);
  Object.assign(boat,{x,z,yaw,aboard:true,home:false});
  return true;
}

// The bow may reach the head of the stage from either quarter. Measure
// from the face of the berth and allow the final few metres for tying up.
export function nearDock(boat) {
  if(!boat.aboard) return null;
  const face=boat.inside?320:343.8;
  const home=mainland(boat);
  if(boat.z>face-1 && Math.hypot(boat.x-launchX(home),boat.z-face)<7) return home;
  if(boat.z<pier.z && Math.hypot(boat.x-pier.x,boat.z-pier.z+1)<7) return pier;
  return null;
}

export function moorAtIsland(boat) {
  Object.assign(boat,createBoat(boat.inside),{home:false,x:pier.x,z:pier.z-2.3,yaw:Math.PI/2});
}

export function leaveBoat(boat) {
  const dock=nearDock(boat);
  if(!dock) return null;
  if(dock===pier) moorAtIsland(boat);
  else returnBoat(boat);
  return dock;
}

// Reserve a turning circle for the full 6.18 m skiff, including at rest.
// This lets the player back out or pivot after any collision.
const structures=[
  [-36.3,-25.7,299,319.6],        // boat wells
  [-10.8,-7.2,312,340],          // landing walk
  [-16,-2,340,343.85],           // crosshead and steps
  [1,9,315,325],                 // Seehalle apron
  [pier.x-3,pier.x+3,pier.z-1,pier.z+1],
  [pier.x-1,pier.x+1,pier.z+1,pier.z+11.5]
];
export function boatClear(boat,x,z) {
  // The wavy shoreline can change faster than a metre per metre. Keep
  // extra clearance there, and use bed elevation for the interior island.
  if(shore(x,z)>-5.8 || terrain(x,z)>-.85) return false;
  for(const [a,b,c,d] of structures)
    if((x-clamp(x,a,b))**2+(z-clamp(z,c,d))**2<3.3**2) return false;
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
