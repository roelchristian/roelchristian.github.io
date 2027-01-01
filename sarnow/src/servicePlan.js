import {lodgingLot} from './farmPlan.js';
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
// Ordinates start at the north-west angle of the main block. Negative
// southings belong to the two low service ranges, never to the open court.
export const kitchenStairs=[0,4.48].flatMap(base=>[1.75,27.85].map(e=>({
  e,s:5.25,base,rise:base?3.92:4.48
})));
function kitchenFloor(base,height) {
  const p=floor('kitchen',96,-29,32,15,base>0);
  p.base=base;p.height=height;
  // An interior return or dormer can be offset from its principal face.
  p.bay=(side,e,s,width,door=false)=>{
    p.face(side,side==='W'||side==='E'?s:e,width,door);
    Object.assign((door?p.doors:p.windows).at(-1),{e,s,x:p.north+s,z:p.west-e});
  };
  if(base!==8.4)for(const side of ['W','E']) for(const s of [2,5,12.5])p.face(side,s,1.32);
  return p;
}
function cookhouse() {
  const p=kitchenFloor(0,4.18);
  const {room,wall,item,face,bay}=p;
  // Open the main north wall internally where the ranges join it.
  p.walls.splice(2,1);
  wall(false,.225,.45,31.55,[[2.5,1.65],[29.5,1.65]],.45);
  face('N',16,1.75,true);face('E',9.125,1.55,true);face('S',16,1.55,true);
  for(const e of [6.86,11.95,20.05,25])face('N',e,1.46);
  for(const e of [2.28,6.86,11.95,20.05,25,29.72])face('S',e,1.46);
  for(const a of [0,27]) {
    const west=a===0,inner=west?'E':'W',outer=west?'W':'E';
    const out=west?0:32,inside=west?5:27;
    for(const e of [a+.225,a+4.775])wall(true,e,-16,0,[],.45);
    wall(false,-15.775,a+.45,a+4.55,[],.45);
    bay('N',a+2.5,-16,2.45,true);
    bay(outer,out,west?-4:-8.5,west?1.75:1.45,true);
    bay(inner,inside,-2.5,1.6,true);
    for(const s of [-13.4,-8.55,-6.95])bay(inner,inside,s,1.22);
    for(const s of west?[-13.4,-8,-1.6]:[-13.4,-5,-2])bay(outer,out,s,1.23);
    for(const s of west?[-10,-5]:[-11,-6])wall(false,s,a+.45,a+4.55,[[a+2.5,1.34]],.2);
    for(const s of [-13,-7.8,-2.25])p.lamps.push([a+2.5,s]);
  }
  room('Gallery lobby',0,-5,5,0);room('China wash',0,-10,5,-5);room('Pastry room',0,-16,5,-10);
  room('Scullery',27,-6,32,0);room('Copper room',27,-11,32,-6);room('Fuel store',27,-16,32,-11);
  for(const e of [5,11,21,27]) {
    wall(true,e,.45,5.9,[[(e===5||e===27)?1.06:3,1.18]],.2);
    wall(true,e,8.1,14.55,e===5?[]:[[e===27?9.125:11.6,1.36]],.2);
  }
  for(const s of [6,8]) wall(false,s,.45,31.55,[2.5,8,16,24,29.5].map(e=>[e,1.38]),.2);
  const bays=[0,5,11,21,27,32];
  for(const [n,s,names] of [[0,6,['West stair','Serving pantry','Great kitchen','Cold larder','East stair']],
      [8,15,['Coffee room','Cold kitchen','Roasting room','Bakehouse','Receiving room']]]) {
    names.forEach((name,i)=>{
      room(name,bays[i],n,bays[i+1],s);
      p.lamps.push([(bays[i]+bays[i+1])/2,(n+s)/2]);
    });
  }
  room('Kitchen passage',0,6,32,8);
  for(const e of [5,16,27])p.lamps.push([e,7]);
  for(const b of p.windows) {
    b.guarded=b.e>21&&b.e<27&&b.side==='N';
    b.vent=b.guarded||(b.e===32&&b.s<0);
  }
  // Keep both cross passages, the landing strips and the cart threshold clear.
  item('pegs',1.17,-.37,1.21,.34);
  item('shelf',.86,-7.45,.66,3.61);
  item('drain',3.76,-7.51,1.04,2.46);
  item('dough',2.05,-12.94,2.88,.99);
  item('rack',.86,-11.27,.64,1.94);
  item('sink',30.91,-3.11,1.03,4.1);
  item('copper',28.27,-9.84,1.3,1.3);
  item('copper',28.27,-7.07,1.3,1.3);
  item('wood',30.42,-13.10,2,.7);
  item('wood',30.42,-11.58,2,.7);
  item('pass',7.7,3.61,1.34,2.45);
  item('dresser',9.63,5.39,2.03,.78,-1);
  item('range',18.32,3.19,1.65,5.30);
  item('work',13.65,3.16,2.28,3.52);
  item('rack',20.44,4.79,.59,1.86,-1);
  item('shelf',26.49,3.58,.66,3.84,-1);
  item('chop',23.8,2.15,3.2,1.3);
  item('coffee',2.5,13.96,2.4,.9);
  item('dresser',.99,8.58,1.03,.78);
  item('chop',7.7,11,3.2,1.3);
  item('dresser',7.95,14.09,4.72,.78,-1);
  item('roast',13.64,13.77,3,1.3);
  item('rack',20.48,9.36,.59,2.13,-1);
  item('chop',18.25,12.75,2.63,1.19);
  item('oven',22.49,13.28,2.28,2.25);
  item('dough',25.08,11.5,2.88,.99);
  item('crate',28.18,13.45,1.4,1);
  item('ledger',30.51,13.63,1.6,.8);
  return p;
}
function kitchenLodging() {
  const p=kitchenFloor(4.48,3.62),{wall,room,item,face}=p;
  const w=32/7,centre=i=>(i+.5)*w;
  const north=['West stair','Cook’s room','Cook’s sitting room','Accounts office','Confectioner’s room','Assistant cook’s room','East stair'];
  const south=['Kitchen maids’ room','Kitchen maids’ room','Women’s washroom','Kitchen mess','Men’s washroom','Kitchen boys’ room','Kitchen boys’ room'];
  for(const s of [6.5,8.5])wall(false,s,.45,31.55,north.map((_,i)=>[centre(i),1.22]),.2);
  room('Kitchen passage',0,6.5,32,8.5);
  for(let i=0;i<7;i++) {
    const x=centre(i),a=i*w,b=a+w;
    face('N',x,1.42);face('S',x,1.42);
    if(i) {
      wall(true,a,.45,6.4,i===2?[[3.2,1.15]]:[]);
      wall(true,a,8.6,14.55);
    }
    room(north[i],a,0,b,6.5);
    p.lamps.push([x,3.6],[x,11.5]);
    if(i===1||i===4||i===5) {
      item('bed',a+1.25,1.35,1.94,.82);
      item('chest',b-.97,5.74,1.45,.68);
      item('desk',x+.81,3.2,1.32,.76);
    }else if(i===2) {
      item('settee',a+.63,4.59,.83,2.4);
      item('tea',a+1.94,4.38,.88,1.25);
      item('linen',x,1,2.1,.56);
    }else if(i===3){
      item('ledger',x,2.7,1.6,.8);
      item('chair',x,3.45,.43,.43);
      item('chest',a+1.08,5.53,1.56,.71);
    }
    if(i===2||i===4) {
      wall(true,x,12.25,14.55);
      wall(false,12.25,a+.075,x,[[a+1.24,.91]]);
      room('Closet',a,12.25,x,15);
      item('closet',a+.77,13.91,.79,.68);
      item('double',x+1.16,13.9,1.9,.66);
    } else if(i===3){
      item('table',x,11.74,1.12,4.31);
      for(const sign of [-1,1])for(let j=0;j<6;j++)
        item('chair',x+sign*.88,11.74+(j-2.5)*.696,.43,.43,sign);
    } else {
      const left=i<2;
      for(const s of i===5?[10.04,11.79,13.84]:[10.42,13.84])
        item('bed',left?a+1.52:b-1.52,s,1.94,.82,left?1:-1);
      item('chest',left?b-1.14:a+1.14,12.95,1.23,.7);
    }
    room(south[i],a,8.5,b,15);
  }
  for(const e of [5,16,27])p.lamps.push([e,7.5]);
  return p;
}
function kitchenRoof() {
  const p=kitchenFloor(8.4,2.7),{wall,room,item,bay}=p;
  p.attic=true;p.walls.length=0;
  for(const e of [1.45,30.55])wall(true,e,1,13.4);
  for(const s of [1,13.4]) {
    wall(false,s,1.45,30.55);
    for(const e of [8,16,24])bay(s===1?'N':'S',e,s,1.1);
  }
  const edges=[1.45,6.6,11.6,20.4,25.4,30.55];
  const doors=[];
  ['West stair','Crockery store','Lantern inspection','Basket store','East stair'].forEach((name,i)=>{
    const a=edges[i],b=edges[i+1],x=(a+b)/2;
    if(i)wall(true,a,1,6.5);
    room(name,a,1,b,6.5);
    doors.push([x,1.25]);p.lamps.push([x,3.7]);
    if(i===1||i===3) for(const s of [2,4.95])item('crate',x-1.27,s,1.4,1);
  });
  wall(false,6.5,1.45,30.55,doors);
  wall(false,8.5,1.45,30.55,[[16,1.55]]);
  room('Kitchen passage',1.45,6.5,30.55,8.5);
  room('Drying room',1.45,8.5,30.55,13.4);
  for(const e of [4,9,16,23,28]) {
    p.lamps.push([e,11]);item('chest',e,12.66,1.6,.71);
  }
  p.lamps.push([8,7.5],[24,7.5]);
  return p;
}
// Offsets from the original paired flights, in local east/south metres.
// The secondary stair continues through the women's floor to the roof.
const [ax,az,aw,ad]=lodgingLot;
const lodgingOrigin=[ax-aw/2,az+ad/2,ad,aw];
export const annexeStairs=[{e:1.5,s:0,base:0},{e:.9,s:18.78,base:0},{e:.9,s:18.78,base:flight}];
function lodging(upper) {
  const p=floor('annexe',...lodgingOrigin,upper);
  const {room,wall,item,face}=p;
  const axis=i=>15+(i-5)*2.71875;
  const west=upper?[[2,'wash'],[1,'linen'],[1,'Laundress’s room'],[1,2],[1,2],[1,2],[1,2],[1,2],[1,2],[1,2]]:
    [[2,'entry'],[4,'table'],[1,'Houseman’s room'],[1,2],[1,2],[1,2],[1,2]];
  const east=[[2,'stair'],[2,'wash'],[1,upper?'Senior maid’s room':'Guest valet’s room'],
    [1,upper?'mending':'hall'],[1,2],[2,'south'],...(upper?[[1,2],[1,2]]:[[2,'sitting']])];
  // Both elevations follow the same eleven axes. The west entrance
  // occupies the second bay, opposite the foot of the principal stair.
  for(let i=0;i<11;i++) for(const side of ['W','E']) {
    const door=!upper&&(side==='W'?i===1:i===5);
    face(side,axis(i),door?(side==='W'?1.36:1.55):1.2,door);
  }
  for(const bays of [west,east]) {
    const left=bays===west,l=left?.45:6.95,r=l+4.6,jamb=left?5.125:6.875;
    const openings=[];
    let i=0,n=.45;
    for(const [span,use] of bays) {
      i+=span;
      const end=i===11?29.55:axis(i-.5)-.075, mid=(n+end)/2;
      if(n>.45) wall(false,n-.075,l,r);
      const at=use==='entry'?4.125:use==='stair'?1.55:use==='south'?20.33:use==='sitting'?28.3:mid;
      openings.push([at,['entry','hall','table','south','stair'].includes(use)?1.4:1.02]);
      if(use==='entry') {
        wall(false,2.32,l,r,[[3.74,1.4]]);
        item('warmer',1.78,.92,2.32,.74);
        room('Serving recess',l,n,r,2.32);
        room('Vestibule',l,2.32,r,end);
        item('pegs',1.95,2.68,2.28,.34);
      } else if(use==='table') {
        room('Common dining room',l,n,r,end);
        for(const s of [8.21,13.68]) {
          item('table',2.72,s,1.12,4.31);
          for(const sign of [-1,1]) for(let j=0;j<6;j++)
            item('chair',2.72+sign*.88,s+(j-2.5)*.696,.43,.43,sign);
          p.lamps.push([2.72,s]);
        }
      } else if(use==='wash'&&!left) {
        wall(false,8.06,9.35,r,[],.13);
        wall(true,9.35,n,8.06,[[6.85,.9]],.13);
        room('Closet',9.35,n,r,8.06);
        room('Washroom',l,n,r,end);
        item('double',9.83,10.36,2.71,.66);
        item('closet',10.96,6.94,.79,.68);
      } else if(use==='stair'||use==='south') {
        room(use==='stair'?'Annexe stair':'South stair',l,n,r,end);
      } else if(use==='hall') {
        room('Entrance hall',l,n,r,end);
        item('pegs',9.14,14,2.5,.34);
      } else if(use==='wash') {
        room('Women’s washroom',l,n,r,end);
        for(const s of [1.1,4.82])item('double',2.65,s,2.71,.66);
      } else if(use==='linen') {
        room('Linen room',l,n,r,end);
        for(const s of [6.08,7.68])item('linen',2.63,s,3.2,.55);
      } else if(use==='mending') {
        room('Mending room',l,n,r,end);
        item('desk',9.82,14.31,2.5,.8);
        item('chair',9.82,15.13,.43,.43);
      } else if(use==='sitting') {
        room('Servants’ sitting room',l,n,r,end);
        item('settee',7.53,26.1,.83,2.4);
        item('tea',8.88,26.1,.75,1.36);
        for(const s of [25.45,26.75])item('chair',9.84,s,.43,.43,1);
        item('linen',9.7,28.98,2.1,.56);
      } else {
        const twin=use===2;
        room(twin?(upper?'Women’s twin room':'Men’s twin room'):use,l,n,r,end);
        for(const s of twin?[n+.55,end-.55]:[n+.55])
          item('bed',left?l+1.17:r-1.17,s,1.94,.82,left?-1:1);
        item('chest',left?r-.67:l+.67,n+.41,.75,.48);
        if(!twin)item('desk',(l+r)/2,end-.55,1.32,.76);
      }
      if(!['stair','south','table'].includes(use))p.lamps.push([(l+r)/2,mid]);
      n=end+.15;
    }
    wall(true,jamb,.45,29.55,openings);
  }
  face('N',6,1.15); face('S',6,upper?1.15:1.3,!upper);
  for(const s of [1.55,4.125,9.56,15,20.33,25.88,28.5]) p.lamps.push([6,s]);
  return p;
}

function roofRooms() {
  const p=floor('annexe',...lodgingOrigin,true);
  p.attic=true;p.height=2.7;
  p.walls.length=0;
  const {wall,item,room,face}=p;
  for(const e of [2,10.5]) {
    wall(true,e,3,27);
    for(const s of [4.125,9.5625,15]) {
      face(e===2?'W':'E',s,1);
      Object.assign(p.windows.at(-1),{e,z:p.west-e});
    }
  }
  for(const s of [3,27]) wall(false,s,2,10.5);
  for(const [a,b] of [[2,5.125],[6.875,10.5]]) {
    const left=a===2;
    const doors=[];
    for(const [n,s] of [[3,8],[8,13],[13,19.08]]) {
      doors.push([(n+s)/2,1.02]);
      wall(false,s,a,b);
      room(n===3?'Visiting servants':'Attic store',a,n,b,s);
      if(n===3)for(const v of [3.73,7.26])item('bed',left?3.23:9.14,v,1.94,.82,left?-1:1);
      else for(const v of [n+.68,s-.68])item('chest',(a+b)/2,v,1.6,.71);
    }
    if(left){
      room('Attic store',a,19.08,b,27);
      doors.push([23,1.16]);
      for(const s of [20,22,24,26])item('chest',3.08,s,1.55,.76);
    }else{
      room('South stair',a,19.08,b,24.51);
      doors.push([20.33,1.4],[25.77,1.1]);
      wall(false,24.51,a,b);
      room('Attic store',a,24.51,b,27);
      item('chest',9.36,25.77,1.45,.82);
    }
    wall(true,left?b:a,3,27,doors);
  }
  for(const s of [5.5,10.5,16,20.33,25.7])p.lamps.push([6,s]);
  return p;
}
export const kitchen=cookhouse(), kitchenUpper=kitchenLodging(), kitchenAttic=kitchenRoof();
export const lower=lodging(false), upper=lodging(true), attic=roofRooms();
export const serviceDoors=[...kitchen.doors,...lower.doors].filter(d=>d.side).concat(yardDoors,innDoors,millDoors,villageDoors);

// Use the same exterior level as buildings.js (stud) and the highest
// surveyed footing in farm.js. Yard room meshes keep their local datum.
const grades=new WeakMap();
export function serviceGrade(id,terrain) {
  // Detached interior meshes retain their original room datum. Seat the
  // outside leaves and the two stone steps on the new household bench.
  if(id==='annexe') return terrain(ax,az)+.29;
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
  const r=d.width/2+3;
  for(let i=Math.floor((d.x-r)/8);i<=Math.floor((d.x+r)/8);i++)
    for(let j=Math.floor((d.z-r)/8);j<=Math.floor((d.z+r)/8);j++) {
      const k=key(i,j);
      if(!byCell.has(k)) byCell.set(k,[]);
      byCell.get(k).push(d);
    }
}
// Keep scripted exits within the glazed gallery and narrow service lanes.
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
export const servicePlan=c=>c.service==='kitchen'?
  c.serviceRise>=6.44?kitchenAttic:c.serviceRise>=2.24?kitchenUpper:kitchen:c.serviceRise>=1.5*flight?attic:c.serviceRise>=flight/2?upper:lower;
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
  const nearby=byCell.get(key(Math.floor(c.x/8),Math.floor(c.z/8)));
  if(!nearby)return;
  let best,nearest=Infinity;
  for(const site of nearby) {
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
// Both stairs stack over the same opening. Only the run connected to the
// walker's current height is accessible, including on the return landing.
function kitchenStep(c,p,e,s) {
  const previous=c.serviceRise||0;
  if(p.attic&&(e<1.69||e>30.31||s<1.26||s>13.15))return false;
  if(s>=1.2&&s<=5.25) {
    for(const stair of kitchenStairs) {
      const u=e-stair.e;
      if(u<0||u>2.4)continue;
      if(s>2.15&&Math.abs(u-1.2)<.12)return false;
      const fraction=Math.min(1,(stair.s-s)/3.1);
      for(const run of kitchenStairs) {
        if(run.e!==stair.e)continue;
        const next=run.base+run.rise*(u<1.2?fraction:2-fraction)/2;
        if(Math.abs(previous-next)>.19)continue;
        c.serviceRise=next;return true;
      }
      return false;
    }
  }
  if(Math.abs(previous-p.base)>.19)return false;
  c.serviceRise=p.base;
  return true;
}
export function serviceStep(c,x,z) {
  // A saved visit may be part-way through the wall reveal.
  if(c.serviceRise===0 && opening(x,z,-.66,0)?.service===c.service) return true;
  if(villageRooms.has(c.service))return villageStep(c,x,z);
  if(c.service==='mill') return millStep(c,x,z);
  if(c.service==='inn') return c.serviceRise===0 && walkInn(x,z);
  if(yardPlans.has(c.service)) return c.serviceRise===0 && yardStep(yardPlans.get(c.service),x,z);
  const p=servicePlan(c),e=p.west-z,s=x-p.north;
  if(e<.65||e>p.w-.65||s>p.d-.65)return false;
  if(s<.65&&(p!==kitchen||s< -15.35||(e>4.35&&e<27.65)))return false;
  const hit=b=>Math.abs(e-b.e)<b.w/2+.2&&Math.abs(s-b.s)<b.d/2+.2;
  if(p.walls.some(hit)||p.items.some(hit)) return false;
  if(p.id==='kitchen')return kitchenStep(c,p,e,s);
  if(p===attic&&(e<2.275||e>10.225||s<3.275||s>26.725))return false;
  const level=p===attic?2*flight:p.upper?flight:0;
  let rise=level;
  for(const stair of annexeStairs) {
    const u=e-stair.e,v=s-stair.s;
    if(e<=6.95||v<.45||v>5.65||level<stair.base||level>stair.base+flight)continue;
    const prev=c.serviceRise??0;
    if(v>1.77&&Math.abs(u-7.695)<.25&&v<4.8)return false;
    if(v>=2.01) {
      if(u<6.34||u>9.16)return false;
      // At the intermediate landing, the inner run climbs and the
      // outer run descends. Follow the same pair through the half turn.
      const fraction=Math.min(1,(v-2.01)/2.57);
      const next=stair.base+flight*(u<7.695?fraction:2-fraction)/2;
      rise=NaN;
      if(Math.abs(next-prev)>.18)continue;
      rise=next;
      break;
    }
  }
  if(!Number.isFinite(rise)||Math.abs(rise-(c.serviceRise??0))>.18) return false;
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
  ctx.fillStyle=c.halo;
  if(p===kitchen){
    ctx.fillRect(0,0,32,15);
    for(const e of [0,27])ctx.fillRect(e,-16,5,16);
  }else if(p===kitchenAttic)ctx.fillRect(1.45,1,29.1,12.4);
  else if(p.attic)ctx.fillRect(2,3,8.5,24);
  else ctx.fillRect(0,0,p.w,p.d);
  for(const [list,col] of [[p.items,c.stone],[p.walls,c.wall]]) {
    ctx.fillStyle=col;
    for(const b of list) ctx.fillRect(b.e-b.w/2,b.s-b.d/2,b.w,b.d);
  }
  ctx.fillStyle=c.route;
  for(const b of p.doors) if(b.side) {
    const w=b.vertical?.36:b.width,d=b.vertical?b.width:.36;
    ctx.fillRect(b.e+b.dz*.225-w/2,b.s-b.dx*.225-d/2,w,d);
  }
  if(p.id==='kitchen') {
    for(const {e,s,base} of kitchenStairs) if(!base) {
      for(const a of [e,e+1.24])for(let j=1;j<=13;j++)
        ctx.fillRect(a,s-j*3.1/13,1.16,.09);
      ctx.fillRect(e,s-4.05,2.4,.95);
    }
    return;
  }
  for(const stair of annexeStairs) {
    const level=p===attic?2*flight:p.upper?flight:0;
    if(level<stair.base||level>stair.base+flight)continue;
    for(const a of [6.2,7.75]) for(let j=0;j<10;j++)
      ctx.fillRect(a+stair.e,2.01+stair.s+j*.257,1.44,.11);
  }
}
