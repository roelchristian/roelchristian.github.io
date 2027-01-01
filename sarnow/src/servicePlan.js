import {palaceFloor} from './palaceThresholds.js';
import {villageRooms,villageDoors,villageStep,roomName,villageMap} from './villageRoomsPlan.js';
import {doors as millDoors,base as millFloor,millRoom,millMap,millStep} from './millPlan.js';
import {doors as innDoors,innFloor,innMap,innRoom,walkInn} from './innPlan.js';
import {yardDoors,yardPlans,yardStep,yardRoom,yardMap} from './yardPlan.js';

// XLII–XLIII. Local metres east and south of the north-west corner.
// Walls, thresholds and furniture are shared by the walk, mesh and maps.
export const serviceFloor=palaceFloor+.29, flight=3.32;
// Detached farm and stable interiors have their own local floor level.
export const yardFloor=22.29;
export const serviceBase=(id,terrain)=>villageRooms.has(id)?villageRooms.get(id).base(terrain):id==='mill'?millFloor:id==='inn'?innFloor(terrain):
  yardPlans.has(id)?yardFloor:serviceFloor;
function floor(id,north,west,w,d,upper=false) {
  const walls=[],doors=[],windows=[],rooms=[],items=[],lamps=[];
  const p={id,north,west,w,d,upper,walls,doors,windows,rooms,items,lamps,
    height:id==='kitchen'?3.94:3.03};
  p.room=(name,l,n,r,s)=>rooms.push({name,l,n,r,s});
  p.item=(kind,e,s,w,d,side=1)=>items.push({kind,e,s,w,d,side});
  p.wall=(vertical,at,start,end,openings=[],thickness=.15)=>{
    let last=start;
    const solid=to=>{
      if(to>last) walls.push({e:vertical?at:(last+to)/2,s:vertical?(last+to)/2:at,
        w:vertical?thickness:to-last,d:vertical?to-last:thickness});
    };
    for(const [mid,width] of openings) {
      solid(mid-width/2);
      last=mid+width/2;
      doors.push({vertical,e:vertical?at:mid,s:vertical?mid:at,width,thickness});
    }
    solid(end);
  };
  for(const e of [.225,w-.225]) p.wall(true,e,0,d,[],.45);
  for(const s of [.225,d-.225]) p.wall(false,s,.45,w-.45,[],.45);
  p.face=(side,at,width,door=false)=>{
    const vertical=side==='W'||side==='E';
    const e=vertical?(side==='W'?0:w):at,s=vertical?at:(side==='N'?0:d);
    const dx=side==='S'?1:side==='N'?-1:0,dz=side==='W'?1:side==='E'?-1:0;
    const bay={service:id,side,vertical,e,s,dx,dz,width,x:north+s,z:west-e};
    (door?doors:windows).push(bay);
  };
  return p;
}
function cookhouse() {
  const p=floor('kitchen',82,-19,28,13);
  const {room,wall,item,face}=p;
  // The atlas fixes the two covered ways. The workrooms are inferred.
  face('N',18.5,1.65,true); face('E',9.125,1.46,true);
  face('N',7.7,1.48,true); face('S',14,1.52,true); face('W',5.26,1.36,true);
  for(const e of [2.95,10.95,14.6,22.95,25.65]) face('N',e,1.46);
  for(const e of [4.15,7.35,10.5,17.5,20.74,25]) face('S',e,1.48);
  for(const s of [2.8,8.35]) face('W',s,1.38);
  for(const s of [2.35,5.08,11.18]) face('E',s,1.32);
  wall(true,6.15,.45,12.55,[[2.1,1.35],[10.65,1.36]],.24);
  wall(false,6.5,.45,6.03,[[3.7,1.25]],.2);
  wall(true,21.75,.45,12.55,[[3.2,1.42],[9.125,1.62]],.24);
  wall(false,6.4,21.87,27.55,[[25.1,1.24]],.2);
  room('Cold larder',0,0,6.15,6.5); room('Bakehouse',0,6.5,6.15,13);
  room('Scullery',21.75,0,28,6.4); room('Serving pantry',21.75,6.4,28,13);
  room('Great kitchen',6.15,0,21.75,13);
  for(const b of p.windows) {
    b.guarded=b.e<6.15 && b.s<6.5;
    b.vent=b.guarded || (b.side==='E' && b.s<3);
  }
  item('range',7.12,6.25,1.65,5.76);
  item('work',13.3,6.3,2.28,4.85);
  item('dresser',12,.9,5.7,.78);
  item('pass',18.65,4.7,1.34,4.4);
  item('rack',21.31,6.08,.59,3.25,-1);
  item('chop',10,11.45,3.2,1.3);
  item('dresser',18.4,12.12,4.65,.77,-1);
  item('rack',.83,2.51,.68,3.78);
  item('shelf',5.62,4.61,.66,2.94,-1);
  item('chop',3.25,3.62,1.6,1);
  item('oven',1.66,11.35,2.28,2.25);
  item('dough',3.37,8.55,2.88,.99);
  item('shelf',5.66,8.18,.62,2.7,-1);
  item('sink',25,1.01,4.1,1.03);
  item('drain',23.49,4.77,2.46,1.04);
  item('shelf',27.14,4.66,.7,2.81,-1);
  item('dresser',24.89,12.13,4.78,.74,-1);
  item('pass',23.25,10.98,1.8,.98);
  item('dresser',23.18,6.96,2.34,.76);
  p.lamps.push([3,3],[3,9.3],[10.55,5.5],[16.6,5.5],[14,10.5],[25,3.65],[25,9.5]);
  return p;
}
function lodging(upper) {
  const p=floor('annexe',85,-54,10,22,upper);
  const {room,wall,item,face}=p;
  const west=upper?[[3.6,'wash'],[4.1,2],[4.1,2],[4.1,2],[4.6,3]]:
    [[3.1,'entry'],[8.4,'table'],[4.3,2],[4.85,3]];
  const east=[[5.2,'stair'],[3.5,'wash'],[3.5,1],[4.15,2],[4.15,2]];
  for(const bays of [west,east]) {
    const left=bays===west, l=left?.45:5.95, side=left?'W':'E',jamb=left?4.125:5.875;
    const openings=[];
    let n=.45;
    for(const [depth,use] of bays) {
      const mid=n+depth/2;
      if(n>.45) wall(false,n-.075,l,l+3.6);
      const at=use==='stair'&&upper?1.55:use==='stair'||use==='entry'?2.125:use==='table'?n+.91:
        use==='wash'&&!left?8.32:mid;
      openings.push([at,use==='entry'?1.29:1.02]);
      if(use==='entry') {
        face('W',at,1.36,true);
        item('pegs',2.22,.7,2.72,.42);
        room('Entrance from the kitchen',l,n,l+3.6,n+depth);
      } else if(use==='table') {
        for(const v of [1.65,4.2,6.75]) face(side,n+v,1.19);
        room('Common dining room',l,n,l+3.6,n+depth);
        item('table',2.22,7.9,1.15,5.94);
        for(const sign of [-1,1]) for(let i=0;i<8;i++)
          item('chair',2.22+sign*.88,5.315+i*.74,.43,.43,sign);
        p.lamps.push([2.22,6],[2.22,9.7]);
      } else if(use==='wash'&&!left) {
        for(const v of [6.57,8.43]) face('E',v,.76);
        wall(false,7.36,7.58,9.55,[],.13);
        wall(true,7.58,5.8,7.36,[[6.58,.83]],.13);
        room('Closet',7.58,5.8,9.55,7.36);
        room('Washroom',l,n,l+3.6,n+depth);
        item('basin',9.05,8.33,.55,1.26);
        item('closet',9,6.59,.79,.68);
      } else {
        face(side,mid,1.2);
        if(use==='stair') room('Annexe stair',l,n,l+3.6,n+depth);
        else if(use==='wash') {
          room('Women’s washroom',l,n,l+3.6,n+depth);
          item('double',2.24,1.12,2.71,.66);
          item('linen',1.69,3.61,2.14,.41);
        } else {
          const title=use===1?(upper?'Senior maid’s room':'Cook’s room'):
            (upper?'Women’s':'Men’s')+(use===2?' twin room':' three-bed room');
          room(title,l,n,l+3.6,n+depth);
          for(let j=0;j<use;j++) {
            const s=n+.63+(depth-1.26)*j/Math.max(1,use-1);
            item('bed',l+(left?1.12:2.48),s,1.94,.82,left?-1:1);
          }
          item('chest',l+(left?3.035:.535),n+depth-.445,.57,.43);
          if(use===1) item('desk',8.635,n+depth-.78,1.23,.6);
        }
      }
      n+=depth+.15;
    }
    wall(true,jamb,.45,21.55,openings);
  }
  face('N',5,1); face('S',5,1.15,!upper);
  for(const s of [2.125,8.3,14,19.7]) p.lamps.push([5,s]);
  return p;
}
export const kitchen=cookhouse(), lower=lodging(false), upper=lodging(true);
export const serviceDoors=[...kitchen.doors,...lower.doors].filter(d=>d.side).concat(yardDoors,innDoors,millDoors,villageDoors);

// Use the same exterior level as buildings.js (stud) and the highest
// surveyed footing in farm.js. Yard room meshes keep their local datum.
const grades=new WeakMap();
export function serviceGrade(id,terrain) {
  const p=yardPlans.get(id);
  if(!p) return serviceBase(id,terrain);
  let byPlan=grades.get(terrain);
  if(!byPlan) grades.set(terrain,byPlan=new Map());
  if(byPlan.has(p)) return byPlan.get(p);
  let y=terrain(p.x,p.z);
  if(p.kind) for(let i=-2;i<=2;i++) for(let j=-2;j<=2;j++)
    y=Math.max(y,terrain(p.x+p.w*i/4,p.z+p.d*j/4));
  y+=p.kind==='cottage'||p.kind==='laundry'?.15:.04;
  byPlan.set(p,y);
  return y;
}

// Store only cells within reach of an opening. Walking and ground probes
// elsewhere should not have to scan the whole estate's door register.
const byCell=new Map(), key=(i,j)=>i*16384+j;
for(const d of serviceDoors) {
  const r=d.width/2+2.4;
  for(let i=Math.floor((d.x-r)/8);i<=Math.floor((d.x+r)/8);i++)
    for(let j=Math.floor((d.z-r)/8);j<=Math.floor((d.z+r)/8);j++) {
      const k=key(i,j);
      if(!byCell.has(k)) byCell.set(k,[]);
      byCell.get(k).push(d);
    }
}
// The west kitchen door faces the garden pavilion across a two-metre lane.
const rearLane=d=>(d.dx===-1 && (d.service==='stable'||d.service==='carriage')) ||
  (d.service==='kitchen' && d.side==='W');
const distance=(d,x,z)=>(x-d.x)*d.dx+(z-d.z)*d.dz;
function opening(x,z,from,to,margin=.24) {
  const sites=byCell.get(key(Math.floor(x/8),Math.floor(z/8)));
  if(!sites) return null;
  for(const d of sites) {
    const pos=distance(d,x,z);
    if(pos>=from && pos<=to && Math.abs((x-d.x)*d.dz-(z-d.z)*d.dx)<d.width/2-margin)
      return d;
  }
  return null;
}
export function serviceOnFoot(x,z) {
  const d=opening(x,z,-.05,1.99,.05);
  return !!d && (!rearLane(d)||distance(d,x,z)<1.31);
}
export function serviceLanding(x,z,terrain) {
  const d=opening(x,z,-.05,.85,-.11);
  if(!d) return null;
  const t=Math.max(0,(distance(d,x,z)-.11)/.74);
  const floor=serviceGrade(d.service,terrain);
  return floor+(terrain(x,z)-floor)*t*t*(3-2*t);
}
export function serviceExteriorStep(x,z) {
  const d=opening(x,z,0,.42);
  return !!d && distance(d,x,z)>0;
}
// The outward normal works for the rotated village houses as well as
// the axial ranges. Only the ground floor can cross the wall plane.
export function servicePassage(c,x,z) {
  if(c.serviceRise || c.boat || c.inPalace || c.inChurch || c.inSee || c.inCastle) return null;
  const d=opening(x,z,-.66,.42);
  if(!d || (c.service && c.service!==d.service)) return null;
  c.service=distance(d,x,z)<=0?d.service:null;
  c.serviceRise=0;
  return true;
}
const streetDoors=[...innDoors,...villageDoors];
export const servicePlan=c=>c.service==='kitchen'?kitchen:c.serviceRise>=flight/2?upper:lower;
export function serviceRoom(c) {
  if(villageRooms.has(c.service)) return roomName(c);
  if(c.service==='mill') return millRoom(c);
  if(c.service==='inn') return innRoom(c);
  if(yardPlans.has(c.service)) return yardRoom(yardPlans.get(c.service),c);
  const p=servicePlan(c),e=p.west-c.z,s=c.x-p.north;
  return p.rooms.find(r=>e>=r.l&&e<=r.r&&s>=r.n&&s<=r.s)?.name??'Annexe passage';
}
export function serviceDoor(c,survey) {
  if(survey||c.boat||c.inSee||c.inPalace||c.inChurch||c.serviceRise>0) return;
  const village=c.x< -593 && c.x> -805 && c.z> -282 && c.z<63;
  const atMill=c.x> -466 && c.x< -441 && c.z>203 && c.z<217;
  if(!village && !atMill && (c.x<3||c.x>275||c.z< -365||c.z> -14)) return;
  let best,nearest=Infinity;
  for(const site of atMill?millDoors:village?streetDoors:serviceDoors) {
    if(c.service&&c.service!==site.service) continue;
    const {x,z,dx,dz,width}=site;
    const a=c.x-x,b=c.z-z,forward=(c.service?-1:1)*(a*dx+b*dz);
    // A boundary wall runs two metres behind the two northern ranges.
    const lane=rearLane(site);
    if(forward>0 && forward<(c.service?1.92:lane?1.5:site.label?2.85:2.32) &&
       Math.abs(a*dz-b*dx)<width/2+.32 && a*a+b*b<nearest) {
      best=site; nearest=a*a+b*b;
    }
  }
  return best;
}
export function crossService(c,site) {
  const {x,z,dx,dz,service}=site;
  const sign=c.service?1:-1;
  // Direct view links and scripted exits start clear of the dismount zone.
  const offset=c.service && !rearLane(site)?2.08:1.37;
  return {x:x+sign*offset*dx,z:z+sign*offset*dz,yaw:Math.atan2(sign*dx,-sign*dz),
    pitch:-.09,service:c.service?null:service,serviceRise:0};
}
// A continuous walking surface runs over the two ten-tread flights.
// The height check closes the drop at the upper landing and the underside.
export function serviceStep(c,x,z) {
  // A saved visit may be part-way through the wall reveal.
  if(c.serviceRise===0 && opening(x,z,-.66,0)?.service===c.service) return true;
  if(villageRooms.has(c.service))return villageStep(c,x,z);
  if(c.service==='mill') return millStep(c,x,z);
  if(c.service==='inn') return c.serviceRise===0 && walkInn(x,z);
  if(yardPlans.has(c.service)) return c.serviceRise===0 && yardStep(yardPlans.get(c.service),x,z);
  const p=servicePlan(c),e=p.west-z,s=x-p.north;
  if(e<.65||e>p.w-.65||s<.65||s>p.d-.65) return false;
  const hit=b=>Math.abs(e-b.e)<b.w/2+.2&&Math.abs(s-b.s)<b.d/2+.2;
  if(p.walls.some(hit)||p.items.some(hit)) return false;
  let rise=p.upper?flight:0;
  if(p!==kitchen&&e>5.95&&s<5.65) {
    if(s>=2.01 && !(e<6.34 && s<2.24 && !p.upper)) {
      if(e<6.34||e>9.16||(s<4.8&&Math.abs(e-7.695)<.25)) return false;
      const fraction=Math.min(1,(s-2.01)/2.57);
      rise=flight*(e<7.695?fraction:2-fraction)/2;
    } else if(p.upper&&e<7.88&&s>1.79) return false;
  }
  if(Math.abs(rise-(c.serviceRise??0))>.18) return false;
  c.serviceRise=rise;
  return true;
}
export function serviceMap(ctx,c,camera) {
  if(villageRooms.has(camera.service))return villageMap(ctx,c,camera);
  if(camera.service==='mill') return millMap(ctx,c,camera);
  if(camera.service==='inn') return innMap(ctx,c,camera);
  if(yardPlans.has(camera.service)) return yardMap(yardPlans.get(camera.service),ctx,c,camera);
  const p=servicePlan(camera);
  ctx.translate(camera.z-p.west,p.north-camera.x);
  ctx.fillStyle=c.halo; ctx.fillRect(0,0,p.w,p.d);
  for(const [list,col] of [[p.items,c.stone],[p.walls,c.wall]]) {
    ctx.fillStyle=col;
    for(const b of list) ctx.fillRect(b.e-b.w/2,b.s-b.d/2,b.w,b.d);
  }
  ctx.fillStyle=c.route;
  for(const b of p.doors) if(b.side) {
    const w=b.vertical?.36:b.width,d=b.vertical?b.width:.36;
    ctx.fillRect(b.e+b.dz*.225-w/2,b.s-b.dx*.225-d/2,w,d);
  }
  if(p!==kitchen) for(const a of [6.2,7.75]) for(let j=0;j<10;j++)
    ctx.fillRect(a,2.01+j*.257,1.44,.11);
}
