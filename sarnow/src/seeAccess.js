import {house,fromHill,toHill,seeDoors,seeSill,seeTerrace,seeTerraceSeats} from './grounds.js';
import {seeWalls,seeRooms} from './seePlan.js';
import {seeFurniture} from './seeFurniture.js';
import {upperHouse,northCellar} from './seeLevels.js';

const principal={walls:seeWalls,rooms:seeRooms,furniture:seeFurniture};
const plan=level=>level===1?upperHouse:level===-1?northCellar:principal;
export {seeDoors};

export function seeOnFoot(x,z) {
  return Math.abs(x-house.x)<15 && Math.abs(z-house.z)<16 && !!seeSill(...fromHill(x,z),1.85);
}

// The two sides share a plane. Walk backwards or stop on it without
// turning the camera, moving it to a spawn point or retriggering entry.
export function seePassage(camera,x,z) {
  if(camera.seeLevel || Math.abs(x-house.x)>15 || Math.abs(z-house.z)>16) return null;
  const [u,v]=fromHill(x,z), door=seeSill(u,v);
  if(!door) return null;
  camera.inSee=(v-door.v)*door.side>=0;
  camera.seeLevel=camera.seeRise=0;
  return true;
}
function atlas(x,z) {
  const [u,v]=fromHill(x,z);
  return [10.4-v,u];
}
export function seeClear(x,z,level=0) {
  const [a,b]=atlas(x,z), t=Math.abs(b);
  const door=!level && seeSill(b,10.4-a);
  if(door) return (10.4-a-door.v)*door.side>=-1e-9;
  if(t>25.27 || (t<5.25?(level!==0||a<3.83||a>16.17):a<(level===-1?10.83:.23)||a>20.57)) return false;
  if(level===-1 && b>0) return false;
  const {walls,furniture}=plan(level);
  const hit=([l,n,r,s])=>a>l-.21&&a<r+.21&&b>n-.21&&b<s+.21;
  return !walls.some(hit)&&!furniture.some(hit);
}
// Plate XXXVIII. Both staircases return over the same footprint.
// Select the flight by its proximity to the previous foot height. This
// also permits stopping, backing up and changing direction at any tread.
export function seeStep(camera,x,z) {
  const [a,b]=atlas(x,z), t=Math.abs(b);
  const previous=camera.seeRise??0;
  let rise;
  if(a>17.1 && a<20.68 && t>=10.50 && t<14.58) {
    if(a<17.36 || a>20.15 || t>14.34) return false;
    const left=a<18.675;
    if(t<13.78 && Math.abs(a-18.675)<.25) return false;
    const f=Math.min(1,Math.max(0,(t-10.72)/2.86));
    const progress=left?f/2:1-f/2;
    const upper=4.2*progress, lower=-2.95*(1-progress);
    rise=b<0 && Math.abs(lower-previous)<Math.abs(upper-previous)?lower:upper;
  } else {
    if(!seeClear(x,z,camera.seeLevel)) return false;
    rise=camera.seeLevel===1?4.2:camera.seeLevel===-1?-2.95:0;
  }
  if(Math.abs(rise-previous)>.19) return false;
  camera.seeRise=rise;
  camera.seeLevel=rise>=2.1?1:rise<=-1.475?-1:0;
  return true;
}
export function seeDoor(camera,survey) {
  if(survey||camera.boat||Math.abs(camera.x-house.x)>32||Math.abs(camera.z-house.z)>32) return null;
  const [a,b]=atlas(camera.x,camera.z), inside=camera.inSee, level=camera.seeLevel;
  if(level) return null;
  for(const d of seeDoors) {
    const dist=(a-d.east)*d.side*(inside?-1:1);
    if(dist>0 && dist<(inside?2.05:d.east===16.4?5.8:3.2) &&
       Math.abs(b-d.south)<(d.east===20.8?.84:1.33)) return d;
  }
  return null;
}
export function crossSee(camera,site) {
  const {east,south,side}=site;
  const inSee=!camera.inSee;
  const offset=side*(inSee?-1.22:2.4);
  const [x,z]=toHill(south,10.4-east-offset);
  const yaw=house.angle+((inSee?-side:side)>0?0:Math.PI);
  return {x,z,yaw,pitch:-.06,inSee,seeLevel:0,seeRise:0};
}
export function seeRoom(camera) {
  const [a,b]=atlas(camera.x,camera.z);
  if(a>17.1 && Math.abs(b)>=10.5 && Math.abs(b)<14.58) return b<0?'North stair':'South stair';
  const room=plan(camera.seeLevel).rooms.find(([l,n,r,s])=>a>=l&&a<=r&&b>=n&&b<=s);
  return room?.[4]??'Passage';
}
export function seeMap(ctx,c,camera) {
  const {walls,furniture}=plan(camera.seeLevel);
  ctx.translate(camera.z-house.z,house.x-camera.x);
  ctx.rotate(house.angle);
  ctx.translate(-10.4,0);
  if(!camera.seeLevel) {
    ctx.fillStyle=c.stone;
    ctx.beginPath();
    for(const [u,v] of seeTerrace) ctx.lineTo(10.4-v,u);
    ctx.fill();
    ctx.fillStyle=c.wall;
    for(let i=0;i<6;i++) ctx.fillRect(-8-(i+1)*2.15/6,-5.225,.085,10.45);
    for(let i=0;i<5;i++) ctx.fillRect(-4.775,25.5+i*.43,4.75,.085);
    for(const [l,n,r,s] of seeTerraceSeats) ctx.fillRect(10.4-s,l,s-n,r-l);
  }
  ctx.fillStyle=c.halo;
  if(camera.seeLevel===-1) ctx.fillRect(10.6,-25.5,10.2,20.25);
  else {
    for(const n of [-25.5,5.25]) ctx.fillRect(0,n,20.8,20.25);
    if(!camera.seeLevel) ctx.fillRect(3.6,-5.25,12.8,10.5);
  }
  for(const [list,col] of [[furniture,c.stone],[walls,c.wall]]) {
    ctx.fillStyle=col;
    for(const [a,b,x,y] of list) ctx.fillRect(a,b,x-a,y-b);
  }
  ctx.fillStyle=c.route;
  if(!camera.seeLevel) for(const {east,south,side} of seeDoors)
    ctx.fillRect(east-side*.19-.16,south-.58,.32,1.16);
  for(const s of camera.seeLevel===-1?[-1]:[-1,1])
    for(let j=0;j<9;j++) ctx.fillRect(17.28,s*(10.89+j*.31),3,s*.15);
}


// Walking destinations use the plan's own axes, independent of the rotation
// of the lake house. The route back out always runs through the real stairs.
export const seeViews={
  'seehaus-hall':[9.37,.15,0,Math.PI+.36,-.13],
  'seehaus-bedroom':[2.31,-12.92,0,-.93,-.21],
  'seehaus-stair':[18.02,-10.05,0,-Math.PI/2,.23],
  'seehaus-basement':[12,-17.3,-1,-1.45,-.14],
  'seehaus-stores':[14.1,-17.52,-1,1.04,-.24],
  'seehaus-cellar':[12.3,-22.92,-1,0,-.13],
  'seehaus-breakfast':[4.44,-6.34,0,Math.PI+.81,-.20],
  'seehaus-upper':[3.2,-7.2,1,Math.PI,-.08]
};