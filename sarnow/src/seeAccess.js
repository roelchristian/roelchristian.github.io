import {house,fromHill,toHill} from './grounds.js';
import {seeWalls,seeRooms} from './seePlan.js';
import {seeFurniture} from './seeFurniture.js';
import {upperHouse,northCellar} from './seeLevels.js';

const principal={walls:seeWalls,rooms:seeRooms,furniture:seeFurniture};
const plan=level=>level===1?upperHouse:level===-1?northCellar:principal;
export const seeDoors=[[16.4,0,1],[3.6,0,-1],[3.6,-3.32,-1],[3.6,3.32,-1],[20.8,-7.42,1]]
  .map(([east,south,side])=>({see:true,east,south,side}));
function atlas(x,z) {
  const [u,v]=fromHill(x,z);
  return [10.4-v,u];
}
export function seeClear(x,z,level=0) {
  const [a,b]=atlas(x,z), t=Math.abs(b);
  if(t>25.27 || (t<5.25?(level!==0||a<3.83||a>16.17):a<(level===-1?10.83:.23)||a>20.57)) return false;
  if(level===-1 && b>0) return false;
  const {walls,furniture}=plan(level);
  const hit=([l,n,r,s])=>a>l-.21&&a<r+.21&&b>n-.21&&b<s+.21;
  return !walls.some(hit)&&!furniture.some(hit);
}
export function seeDoor(camera,survey) {
  if(survey||camera.boat||Math.abs(camera.x-house.x)>32||Math.abs(camera.z-house.z)>32) return null;
  const [a,b]=atlas(camera.x,camera.z), inside=camera.inSee, level=camera.seeLevel;
  if(inside && a>17.15 && Math.abs(Math.abs(b)-10.16)<.55) {
    const down=b<0 && a>18.68;
    const target=level?0:down?-1:1;
    return {see:true,target,south:Math.sign(b)*10.16,east:(target===1||level===-1)?19.41:17.93,
      label:level?'Principal floor':down?'North cellar':'Upper rooms',key:level?'X':'E'};
  }
  if(level) return null;
  for(const d of seeDoors) {
    const dist=(a-d.east)*d.side*(inside?-1:1);
    if(dist>0 && dist<(inside?2.05:d.east===16.4?5.8:3.2) &&
       Math.abs(b-d.south)<(d.east===20.8?.84:1.33)) return d;
  }
  return null;
}
export function crossSee(camera,site) {
  const {east,south,side,target}=site, stair=target!==undefined;
  const inSee=stair||!camera.inSee;
  const offset=stair?0:side*(inSee?-1.22:east===20.8?1.85:1.64);
  const [x,z]=toHill(south,10.4-east-offset);
  const yaw=house.angle+(stair?Math.PI:(inSee?-side:side)>0?0:Math.PI);
  return {x,z,yaw,pitch:-.06,inSee,seeLevel:target??0};
}
export function seeRoom(camera) {
  const [a,b]=atlas(camera.x,camera.z);
  const room=plan(camera.seeLevel).rooms.find(([l,n,r,s])=>a>=l&&a<=r&&b>=n&&b<=s);
  return room?.[4]??'Passage';
}
export function seeMap(ctx,c,camera) {
  const {walls,furniture}=plan(camera.seeLevel);
  ctx.translate(camera.z-house.z,house.x-camera.x);
  ctx.rotate(house.angle);
  ctx.translate(-10.4,0);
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
