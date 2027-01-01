// Seehaus, Study V. Atlas x runs inland from the lake façade, y north from
// the centre-line. All rectangles are [lakeward, south, inland, north] in metres.
import {house,toHill} from './grounds.js';
import {box,quad,surface,tint,randomStream} from './mesh.js';

const salonWall=10.15, salonCeiling=4.75;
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
// The 30 cm partition leaves 6 m clear from the French windows. The
// cross hall joins the two wings independently of the reception room.
partition(true,salonWall,-5.25,5.25,[[0,1.98]],.30,5.5,duck);
seeRooms.push([3.6,-5.25,salonWall,5.25,'Lake salon'],
  [salonWall,-5.25,13.33,5.25,'Cross hall'],[13.33,-2.225,16.4,2.225,'Vestibule']);

for(const s of wings) {
  const H=(y,x,u,cuts,t,h,c)=>partition(false,s*y,x,u,cuts,t,h,c);
  const V=(x,y,v,cuts=[],t,h,c)=>partition(true,x,s*y,s*v,cuts.map(([p,w])=>[s*p,w]),t,h,c);
  const room=(x,y,u,v,name)=>seeRooms.push([...rect(x,s*y,u,s*v),name]);
  perimeter(false,25.3*s,0,20.8);
  perimeter(false,5.45*s,0,3.6);
  perimeter(false,5.45*s,16.4,20.8);
  perimeter(true,.2,5.25*s,25.5*s,[[7.47*s,1.4]]);
  perimeter(true,20.6,5.25*s,25.5*s,s<0?[[-7.42,1.13]]:[]);

  H(5.25,3.6,salonWall,[[4.68,.96]],.4,5.5,duck);
  H(5.25,salonWall,16.4,[[12.38,1.22]],.4,5.5,ochre);
  H(2.225,13.33,16.4,[],.25,5.5);
  V(13.33,2.225,5.25,[[3.49,.94]],.24,5.5);
  const suite=s<0?0xb9cdd6:0xe3c2b3;
  V(5.4,5.25,9.15,[[7.15,1.12]],.3,3.85,s<0?0xecd6a1:suite);
  V(5.4,13.15,25.15,[[14.67,1.06],[17.60,1.05],[19.79,1.05],[22.22,.99]],.3,3.85,suite);
  V(10.6,5.25,9.15,[[7.15,1.2]]);
  V(10.6,13.15,25.15,[[14.67,1.02],[18.62,1.65],[22.22,.99]]);
  // Breakfast and bedroom are separate. The connecting door moves to the
  // private corner salon in the south apartment alone.
  H(11.95,.4,5.4,s<0?[]:[[2.41,1.38]],.30,3.85,s<0?0xecd6a1:suite);
  H(18.65,.4,5.40,s<0?[[2.41,1.38]]:[],.30,3.85,suite);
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
  room(13.33,2.225,16.4,5.25,s<0?'Porter’s room':'Cloakroom');
  room(0,5.25,5.4,11.95,s<0?'Breakfast room':'Private salon');
  room(5.4,5.25,10.6,9.15,s<0?'Serving room':'Anteroom');
  room(0,11.95,5.4,18.65,'Bedchamber');
  room(0,18.65,5.4,25.5,s<0?'Private salon':'Corner room');
  room(5.4,13.15,10.6,16.7,'Dressing room');
  room(5.4,16.7,10.6,20.9,'Inner lobby');
  room(5.4,20.9,10.6,25.5,s<0?'Study':'Dressing room');
  room(10.6,5.25,13.33,20.35,'Passage');
  room(13.33,5.25,16.98,9.46,s<0?'Pantry':'Service room');
  room(16.98,5.25,20.8,9.46,s<0?'Delivery room':'Footman’s room');
  room(13.33,9.46,20.8,14.72,s<0?'South stair':'North stair');
  room(13.33,14.72,16.98,20.35,'Washroom');
  room(16.98,14.72,20.8,16.92,'Closet');
  room(16.98,16.92,20.8,20.35,'Bath');
  room(10.6,20.35,15.45,25.5,s<0?'Companion’s sitting room':'Day nursery');
  room(15.45,20.35,20.8,25.5,s<0?'Spare bedroom':'Children’s room');
}

// The perimeter, light wells and door gaps are deliberately excluded.
export const seePartitions=parts.map(([vertical,at,a,b,,height])=>({
  across:!vertical,plane:vertical?10.4-at:at,
  low:(vertical?a:10.4-b)+.04,high:(vertical?b:10.4-a)-.04,
  b:house.floor+.04,t:house.floor+height-.04
}));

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
// Flush moulding shadows only need the two exposed faces, even on the
// shortest wall runs. The adjacent cornice and plinth retain their relief.
function fillet(vertical,at,u,z,w,h,t) {
  for(const side of wings) {
    const edge=at+side*t/2;
    const pt=(a,b)=>vertical?point(edge,u+a,z+b):point(u+a,edge,z+b);
    quad(pt(-w/2,0),pt(w/2,0),pt(w/2,h),pt(-w/2,h),shadow);
  }
}
function wall(vertical,at,a,b,t,h,c) {
  const paint=strip(vertical,at), u=(a+b)/2,w=b-a;
  paint(u,0,w,h,t,c);
  paint(u,0,w,.19,t+.056,ivory);
  fillet(vertical,at,u,.19,w,.036,t+.034);
  paint(u,.92,w,.051,t+.043,ivory);
  paint(u,h-.18,w,.18,t+.15,ivory);
  fillet(vertical,at,u,h-.206,w,.027,t+.042);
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
  fillet(vertical,at,u,h-.206,w,.027,t+.042);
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

// Narrow boards laid parallel to the light, with staggered joints. Quads
// keep the floor to two triangles per plank including the darker seams.
function floor(x,y,u,v,h,rnd) {
  surface(0);
  // The roof and upper storey admit daylight through both light courts.
  block((x+u)/2,(y+v)/2,h,u-x,v-y,.04,ivory);
  block((x+u)/2,(y+v)/2,-.12,u-x,v-y,.105,0x6f4833);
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

function salon(rnd) {
  // Oak parquet squares and a walnut perimeter. The wide border also
  // carries the floor through the recessed window thresholds.
  block(6.875,0,salonCeiling,6.55,10.5,.04,ivory);
  block(6.875,0,-.12,6.55,10.5,.105,0x6f4833);
  surface(61);
  const board=(x,y,w,d,h,c)=>quad(point(x,y,h),point(x+w,y,h),point(x+w,y+d,h),point(x,y+d,h),c);
  board(3.6,-5.25,6.55,10.5,0,0x67442f);
  const pitch=.94;
  for(let i=0;i<6;i++) for(let j=0;j<10;j++) {
    const x=7+(i-3)*pitch,y=(j-5)*pitch;
    for(let k=0;k<4;k++) {
      const a=k*pitch/4, b=pitch/4-.004, c=tint(0xb58255,.88+.2*rnd());
      if((i+j)%2) board(x+a,y,b,pitch-.006,.004,c);
      else board(x,y+a,pitch-.006,b,.004,c);
    }
  }
  // Each mitred course is just four faces, including the gilt sight line.
  surface(0);
  const corners=(d,h)=>[[4+d,-5.05+d],[10-d,-5.05+d],[10-d,5.05-d],[4+d,5.05-d]].map(([x,y])=>point(x,y,h));
  let rim=corners(-.01,4.16);
  for(const [d,h,c] of [[.10,4.16,ivory],[.10,4.22,ochre],[.13,4.39,ivory],
      [.23,4.56,0xe7dcbb],[.42,4.69,ivory],[.59,4.72,ivory],[.65,4.72,0xba9357],[.72,salonCeiling,ivory]]) {
    const next=corners(d,h);
    for(let i=0;i<4;i++) quad(rim[i],rim[(i+1)%4],next[(i+1)%4],next[i],c);
    rim=next;
  }
}

export function buildSeePlan() {
  const rnd=randomStream(1895);
  salon(rnd);
  floor(salonWall,-5.25,16.4,5.25,5.5,rnd);
  for(const s of wings) {
    // Leave the full width of the return stair open through the slab.
    for(const [a,b,c,d] of [[.02,5.25,5.6,25.48],[5.6,5.25,10.4,9.35],[5.6,12.95,10.4,25.48],
      [10.4,5.25,17.1,25.48],[17.1,5.25,20.78,10.72],[17.1,14.58,20.78,25.48]])
      floor(...rect(a,s*b,c,s*d),3.85,rnd);
    surface(0);
    block(8,s*11.15,-.12,4.8,3.6,.119,shadow);
    for(let i=0;i<8;i++) for(let j=0;j<6;j++) {
      const x=5.6+i*.6, y=s*11.15-1.8+j*.6;
      quad(point(x,y,0),point(x+.593,y,0),point(x+.593,y+.593,0),point(x,y+.593,0),tint(0xc3bba6,.91+.13*rnd()));
    }
    court(s);
  }
  surface(0);
  for(const p of parts) wall(...p);
  for(const d of doors) opening(...d);
}
