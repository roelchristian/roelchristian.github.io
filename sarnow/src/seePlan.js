// Seehaus XXXVII. Atlas x runs inland from the west façade, y south from
// the centre-line. All rectangles are [west, north, east, south] in metres.
import {house,toHill} from './grounds.js';
import {box,quad,surface,tint,randomStream} from './mesh.js';

const wings=[-1,1], ivory=0xf1e6cf, plaster=0xeee1c6, ochre=0xdcc69b;
const duck=0xb9c9be, sage=0xcbd0af, oak=0x95603c, shadow=0x9f8668;
export const seeWalls=[], seeRooms=[];
const parts=[], doors=[];
const rect=(x,y,u,v)=>[Math.min(x,u),Math.min(y,v),Math.max(x,u),Math.max(y,v)];

// The same cuts determine clear passage, the footprint on the map and the
// ends of the plaster and joinery. The perimeter itself belongs to the shell.
function partition(vertical,at,start,end,cuts=[],depth=.30,height=3.85,colour=plaster,outer=false) {
  const r=depth/2;
  const run=(a,b)=>{
    if(b<=a) return;
    const bounds=vertical?[at-r,a,at+r,b]:[a,at-r,b,at+r];
    seeWalls.push(bounds);
    if(!outer) parts.push([vertical,at,a,b,depth,height,colour]);
  };
  let a=Math.min(start,end);
  for(const [centre,width] of cuts.sort(([p],[q])=>p-q)) {
    run(a,centre-width/2);
    if(!outer) doors.push([vertical,at,centre,width,depth,height,colour]);
    a=centre+width/2;
  }
  run(a,Math.max(start,end));
}
const perimeter=(vert,at,a,b,cuts)=>partition(vert,at,a,b,cuts,.4,0,0,true);
perimeter(true,3.8,-5.25,5.25,[-3.32,0,3.32].map(y=>[y,1.79]));
perimeter(true,16.2,-5.25,5.25,[[0,1.95]]);
partition(true,11.4,-5.25,5.25,[[0,1.98]],.30,5.5,ochre);
seeRooms.push([3.6,-5.25,11.4,5.25,'Sitting hall'],[11.4,-2.225,16.4,2.225,'Vestibule']);

for(const s of wings) {
  const H=(y,x,u,cuts,t,h,c)=>partition(false,s*y,x,u,cuts,t,h,c);
  const V=(x,y,v,cuts=[],t,h,c)=>partition(true,x,s*y,s*v,cuts.map(([p,w])=>[s*p,w]),t,h,c);
  const room=(x,y,u,v,name)=>seeRooms.push([...rect(x,s*y,u,s*v),name]);
  perimeter(false,25.3*s,0,20.8);
  perimeter(false,5.45*s,0,3.6);
  perimeter(false,5.45*s,16.4,20.8);
  perimeter(true,.2,5.25*s,25.5*s);
  perimeter(true,20.6,5.25*s,25.5*s,s<0?[[-7.42,1.13]]:[]);

  H(5.25,3.6,16.4,[[4.68,.96],[12.38,1.22]],.4,5.5,ochre);
  H(2.225,11.4,16.4,[[12.38,1.38]],.25,5.5);
  V(13.33,2.225,5.25,[[3.49,.94]],.24,5.5);
  V(5.4,5.25,9.15,[[7.15,1.12]],.3,3.85,duck);
  V(5.4,13.15,25.15,[[14.67,1.06],[17.60,1.05],[19.79,1.05],[22.22,.99]],.3,3.85,duck);
  V(10.6,5.25,9.15,[[7.15,1.2]]);
  V(10.6,13.15,25.15,[[14.67,1.02],[18.62,1.65],[22.22,.99]]);
  H(11.95,.4,5.4,[[2.41,1.38]],.30,3.85,sage);
  H(18.65,.4,5.40,[],.30,3.85,duck);
  H(16.70,5.4,10.6);
  H(20.90,5.4,10.6);
  V(13.33,5.25,20.35,[[7.14,1.06],[11.52,1.01],[17.3,1]]);
  V(16.98,5.25,14.72,[[7.14,1.06],[10.15,1]]);
  H(9.46,13.33,20.4,[[15.19,1.03]],.28);
  H(14.72,13.33,20.4,[[15.19,1.04]]);
  V(16.98,14.72,20.35,[[15.91,.90],[18.30,1]],.3,3.85,duck);
  H(16.92,16.98,20.4,[],.24);
  H(20.35,10.6,20.4,[[11.94,1.22]],.30,3.85,sage);
  V(15.45,20.35,25.15,[[22.41,1.08]],.26,3.85,sage);

  // Light courts and stair flights. Keep the full landing free at the head
  // of the passage so that both directions of travel can be selected.
  seeWalls.push(rect(5.2,s*8.95,10.8,s*13.35),rect(17.13,s*10.72,20.4,s*14.57));
  room(11.4,2.225,13.33,5.25,'Passage');
  room(13.33,2.225,16.4,5.25,'Cloakroom');
  room(0,5.25,5.4,11.95,'Sitting room');
  room(5.4,5.25,10.6,9.15,'Anteroom');
  room(0,11.95,5.4,18.65,'Bedchamber');
  room(0,18.65,5.4,25.5,'Corner room');
  room(5.4,13.15,10.6,16.7,'Dressing room');
  room(5.4,16.7,10.6,20.9,'Inner lobby');
  room(5.4,20.9,10.6,25.5,'Dressing room');
  room(10.6,5.25,13.33,20.35,'Passage');
  room(13.33,5.25,16.98,9.46,s<0?'Pantry':'Service room');
  room(16.98,5.25,20.8,9.46,s<0?'Delivery room':'Footman’s room');
  room(13.33,9.46,20.8,14.72,s<0?'North stair':'South stair');
  room(13.33,14.72,16.98,20.35,'Washroom');
  room(16.98,14.72,20.8,16.92,'Closet');
  room(16.98,16.92,20.8,20.35,'Bath');
  room(10.6,20.35,15.45,25.5,'Day nursery');
  room(15.45,20.35,20.8,25.5,'Children’s room');
}

function point(x,y,z) {
  const [a,b]=toHill(y,10.4-x);
  return [a,house.floor+z,b];
}
function block(x,y,z,w,d,h,c) {
  box(...point(x,y,z),d,h,w,c,house.angle);
}
function strip(vertical,at) {
  return (a,z,w,h,t,c)=>vertical?block(at,a,z,t,w,h,c):block(a,at,z,w,t,h,c);
}
function wall(vertical,at,a,b,t,h,c) {
  const paint=strip(vertical,at), u=(a+b)/2,w=b-a;
  paint(u,0,w,h,t,c);
  paint(u,0,w,.19,t+.056,ivory);
  paint(u,.19,w,.036,t+.072,shadow);
  paint(u,.92,w,.051,t+.043,ivory);
  paint(u,h-.18,w,.18,t+.15,ivory);
  paint(u,h-.206,w,.027,t+.092,shadow);
}
function opening(vertical,at,u,w,t,h,c) {
  const paint=strip(vertical,at), head=w>1.8?3.31:w>=1.2?2.8:2.48;
  paint(u,head,w,h-head,t,c);
  for(const s of wings) {
    paint(u+s*(w/2+.055),0,.125,head,t+.094,ivory);
    paint(u+s*(w/2+.113),0,.025,head,t+.111,shadow);
  }
  paint(u,head-.015,w+.27,.145,t+.108,ivory);
  paint(u,head+.13,w+.36,.052,t+.162,shadow);
  paint(u,head+.182,w+.38,.056,t+.175,ivory);
  paint(u,h-.18,w,.18,t+.15,ivory);
  paint(u,h-.206,w,.027,t+.092,shadow);
  paint(u,0,w,.012,t+.06,oak);
}

// Double-hung sashes on each side of the two narrow light wells.
function court(s) {
  const y=11.15*s;
  for(const sign of wings) {
    for(const vertical of [true,false]) {
      const at=vertical?8+sign*2.6:y+sign*2;
      const u=vertical?y:8,w=vertical?1.43:1.52,r=vertical?1.8:2.8;
      const paint=strip(vertical,at);
      surface(0);
      for(const side of wings) {
        const p=u+side*(r+w/2)/2;
        wall(vertical,at,p-(r-w/2)/2,p+(r-w/2)/2,.4,3.85,plaster);
      }
      paint(u,0,w,.79,.4,plaster);
      paint(u,3.07,w,.78,.4,plaster);
      paint(u,.7,w+.28,.09,.63,ivory);
      paint(u,3.07,w+.28,.12,.54,ivory);
      for(const x of [-.5,0,.5]) paint(u+x*w,.79,.065,2.28,.44,ivory);
      for(const z of [1.53,2.3]) paint(u,z,w,.055,.43,ivory);
      surface(41);
      paint(u,.79,w,2.28,.04,0xe5ecdf);
    }
  }
}

function stair(s) {
  surface(61);
  // A return flight climbs back over the cellar descent on the north side.
  for(let i=0;i<12;i++) {
    const y=s*(10.72+(i+.5)*2.86/12), z=(i+1)*.175;
    block(17.93,y,0,1.4,.24,z,oak);
    block(17.93,y,z-.038,1.4,.269,.038,0xc48c57);
    block(18.675,y,z,.05,.05,.84,0x72452e);
    block(18.675,y,z+.84,.085,.27,.08,oak);
    block(19.41,y,4.2-z-.23,1.46,.24,.23,oak);
  }
  block(18.72,s*14.08,1.92,3.13,1,.18,oak);
  block(18.675,s*10.77,0,.13,.13,1.22,oak);
  block(18.675,s*10.77,1.22,.17,.17,.07,ochre);
  if(s>0) {
    block(19.49,s*10.78,0,1.82,.13,3.85,plaster);
    block(19.48,s*10.697,0,1.12,.073,2.34,oak);
    for(const z of [.13,1.18]) {
      block(19.48,s*10.65,z,.9,.04,.96,shadow);
      block(19.48,s*10.62,z+.05,.8,.04,.86,oak);
    }
  } else {
    block(19.5,s*12.65,.009,1.71,3.86,.016,0x30231b);
    for(let i=0;i<6;i++) block(19.5,s*(10.75+i*.27),.026,1.71,.05,.01,tint(oak,1-i*.15));
  }
}

// Narrow boards laid parallel to the light, with staggered joints. Quads
// keep the floor to two triangles per plank including the darker seams.
function floor(x,y,u,v,h,rnd) {
  surface(0);
  block((x+u)/2,(y+v)/2,h,u-x,v-y,.04,ivory);
  block((x+u)/2,(y+v)/2,-.12,u-x,v-y,.117,0x6f4833);
  surface(61);
  const n=Math.ceil((v-y)/.212), w=(v-y)/n;
  for(let i=0;i<n;i++) {
    const a=y+i*w,b=a+w-.003;
    for(let start=x,end;start<u;start=end) {
      end=Math.min(u,start+(start===x?.9:2.7)+rnd()*2.4);
      quad(point(start,a,0),point(end-.003,a,0),point(end-.003,b,0),point(start,b,0),tint(0xae7850,.91+.18*rnd()));
    }
  }
}

export function buildSeePlan() {
  const rnd=randomStream(1895);
  floor(3.6,-5.25,16.4,5.25,5.5,rnd);
  for(const s of wings) {
    floor(...rect(.02,s*5.25,20.78,s*25.48),3.85,rnd);
    court(s);
    stair(s);
  }
  surface(0);
  for(const p of parts) wall(...p);
  for(const d of doors) opening(...d);
  // Gilt fillets around the recessed ceiling panel in the sitting hall.
  for(const s of wings) {
    block(7.62,s*4.73,5.42,6.5,.1,.08,ochre);
    block(7.62+s*3.2,0,5.42,.1,9.4,.08,ochre);
  }
}
