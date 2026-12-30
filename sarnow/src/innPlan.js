// Plate VIII. The long axis follows the street, with the covered gateway
// to the right and a kitchen opening onto the yard behind the public room.
import {village} from './villagePlan.js';

export const inn=[...village(596,521),27,10.5,.591-Math.PI/2];
export const wing=[...village(598,502),8.7,7.5,inn[4]];
const [x,z,,,angle]=inn,c=Math.cos(angle),s=Math.sin(angle);
export const world=(u,v)=>[x+c*u-s*v,z+s*u+c*v];
export const local=(X,Z)=>[c*(X-x)+s*(Z-z),c*(Z-z)-s*(X-x)];
export const innFloor=terrain=>terrain(x,z)+.33;
const [ku,kv]=local(wing[0],wing[1]);
export const left=ku-wing[2]/2,right=ku+wing[2]/2,back=kv-wing[3]/2;
const end=13.5,face=5.25;
export const walls=[],openings=[],items=[],windows=[],doors=[];
const door=(u,v,du,dv,width,label)=>{
  const [x,z]=world(u,v);
  doors.push({service:'inn',label,x,z,u,v,dx:c*du-s*dv,dz:s*du+c*dv,width,du,dv});
};
door(0,face,0,1,1.74,'Inn');
door(3,-face,0,-1,1.44,'Inn');
door(right,-9.8,1,0,1.35,'Inn kitchen');
for(const u of [-12,-9,-6,-3,3,6,9,12]) windows.push([u,face,0,1]);
for(const u of [-12,-10.1,1,6,9,12]) windows.push([u,-face,0,-1]);
for(const k of [-1,1]) for(const v of [-2.4,2.4]) windows.push([k*end,v,k,0]);
for(const u of [-6.86,-3.1]) windows.push([u,back,0,-1]);
windows.push([right,-6.97,1,0],[left,-7.13,-1,0]);

// Keep the jambs and lintels of the two internal passages in the same
// coordinates as the visitor, furniture and map, including the wing.
function wall(vertical,at,a,b,holes=[],t=.17) {
  const rect=(mid,len)=>vertical?{u:at,v:mid,w:t,d:len}:{u:mid,v:at,w:len,d:t};
  for(const [mid,len] of holes) {
    const r=mid-len/2;
    walls.push(rect((r+a)/2,r-a));
    openings.push({...rect(mid,len),vertical});
    a=mid+len/2;
  }
  walls.push(rect((a+b)/2,b-a));
}
for(const k of [-1,1]) wall(true,k*13.34,-face,face,[],.32);
wall(false,5.09,-13.2,13.2,[],.32);
wall(false,-5.09,-13.2,left,[],.32);
wall(false,-5.09,right,13.2,[],.32);
wall(false,-5.09,left,right,[[-2.07,1.53]],.32);
wall(false,back+.16,left,right,[],.32);
for(const u of [left+.16,right-.16]) wall(true,u,back+.31,-5.22,[],.32);
wall(true,4.45,-4.93,4.93,[[0,1.76]],.23);
for(const k of [-1,1]) wall(false,k*.96,4.55,13.18,[[6.47,1.18],[10.83,1.18]]);
wall(true,8.85,-4.93,-1.04);
wall(true,8.85,1.04,4.93);
export function innRoom({x,z}) {
  const [u,v]=local(x,z);
  if(v< -5.09) return 'Inn kitchen';
  if(u<4.45) return 'Public room';
  if(Math.abs(v)<.96) return 'Inn passage';
  return v>0?(u<8.85?'Private dining room':'Guest room'):(u<8.85?'Pantry':'Innkeeper’s room');
}

function item(kind,u,v,w,d,variant=0) { items.push({kind,u,v,w,d,variant}); }
for(const [i,[u,v,len]] of [[-10.68,2.97,3.3],[-5.48,2.97,3.66],[-10.64,-2.14,3.24],
  [-4.82,-.97,2.82],[2.63,2.8,2.11],[6.65,2.94,2.14]].entries()) {
  item('table',u,v,len,.92,i);
  for(const k of [-1,1]) item('bench',u+k*.06,v+k*.78,len-.13,.36,k);
}
item('stove',-7.63,-.35,1.44,1.58);
item('logs',-7.62,.76,1.25,.59);
item('counter',-5.58,-2.96,4.66,.72);
item('shelf',-5.63,-4.65,4.4,.54);
item('keg',-8.46,-4.37,.8,.8);
item('keg',-9.35,-4.37,.8,.8);
item('clock',-12.81,0,.57,.58);
item('pegs',-1.61,4.64,1.26,.44);
item('pegs',1.65,4.64,1.22,.44);
item('settle',1.19,-4.54,1.68,.64);
item('desk',3.91,-2.6,.77,1.68);
item('stool',3.1,-2.72,.43,.43);
item('range',-7.32,-10.27,1.87,2.31);
item('logs',-7.49,-8.56,1.28,.77);
item('work',-4.23,-8.43,2.63,1.22);
item('shelf',-5.38,-5.55,3.78,.52,1);
item('sink',-3.19,-11.21,2.43,.77);
item('keg',-1.1,-11.13,.75,.75);
item('dresser',6.74,-4.59,3.32,.62);
item('sacks',5.18,-2.38,.96,1.68);
item('keg',8.23,-3.24,.83,.83);
item('keg',6.91,-3.32,.83,.83);
item('stove',7.83,-1.57,1,.82,1);
item('clock',5.07,4.5,.58,.6);
for(const k of [-1,1]) {
  item('bed',9.63,k*3.42,1.12,2.27,k);
  item('chest',12.12,k*1.45,1.49,.67);
  item('wash',12.32,k*4.51,1.29,.73);
  item('stool',11.31,k*3.68,.45,.45);
  item('rug',10.99,k*2.9,1.21,1.76,k);
}

export function walkInn(x,z) {
  const [u,v]=local(x,z);
  if(!(Math.abs(u)<13.5 && Math.abs(v)<face || u>left && u<right && v>back && v<=-face)) return false;
  const hit=r=>Math.abs(u-r.u)<r.w/2+.21 && Math.abs(v-r.v)<r.d/2+.21;
  return !walls.some(hit) && !items.some(r=>r.kind!=='rug' && hit(r));
}

const [mx,mz]=world(0,(face+back)/2);
export const innBounds={x:mx,z:mz,width:27*Math.abs(s)+(face-back)*c,height:27*c+(face-back)*Math.abs(s)};
export function innMap(ctx,col,camera) {
  ctx.translate(camera.z-z,x-camera.x);
  ctx.rotate(angle+Math.PI/2);
  ctx.fillStyle=col.halo;
  ctx.fillRect(-end,-face,27,2*face);
  ctx.fillRect(left,back,right-left,-face-back);
  for(const [parts,ink] of [[items,col.stone],[walls,col.wall]]) {
    ctx.fillStyle=ink;
    for(const {u,v,w,d,kind} of parts) if(kind!=='rug') ctx.fillRect(u-w/2,v-d/2,w,d);
  }
  ctx.fillStyle=col.route;
  for(const {u,v,width,du,dv} of doors) {
    const w=du?.34:width,d=dv?.34:width;
    ctx.fillRect(u-.16*du-w/2,v-.16*dv-d/2,w,d);
  }
}
