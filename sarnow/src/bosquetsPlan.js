import {towerWalks,limeWalkZ as walk,lowerEndZ} from './towerWalkPlan.js';
// The great lime walk runs south (+x) along the head of the terraces.
// All dimensions refer to finished ground. This module has no dependency
// on the estate or on a renderer: the plan is also used before first paint.
export const bosquetPaths=[],bosquetHedges=[],bosquetTrees=[],bosquetRooms=[],bosquetBenches=[];
export const bosquetViews=[],bosquetNames={};
const {cos,sin,PI,hypot,abs}=Math, half=PI/2, axis=49.5;
export {walk as limeWalkZ};
export const labyrinthX=-301,theatreX=284;
function view(label,pl,de,x,z,yaw,pitch,aliases) {
  bosquetViews.push({label,slug:label.toLowerCase().replaceAll(' ','-'),x,z,yaw,pitch,aliases});
  bosquetNames[label]=[pl,de];
}
function path(width,points){bosquetPaths.push([points,width]);}
function plant(x,z,h,r){bosquetTrees.push({x,z,h,r});}
function hedge(a,b,h,w=1){bosquetHedges.push({line:[a,b],h,w});}
function row(x,z,u,v,n,height,r,skip=()=>false){
  for(let j=0;j<n;j++) {
    const f=j/(n-1),a=x+(u-x)*f,b=z+(v-z)*f;
    if(!skip(abs(a),b))plant(a,b,height,r);
  }
}
// The clipped edge doubles back beside each avenue, leaving gates at
// its midpoint and corners. Use the same lines as the collision capsules.
export const roses=[];
export const roseSite={x:197,z:axis};
function compartment(x,w,kind){
  const a=w/2,b=24.5;
  const outer=[x-a,25,w,49],room={x,z:axis,kind,outer};
  bosquetRooms.push(room);
  const p=(u,v)=>[x+u,axis+v];
  for(const i of [-1,1])for(const j of [-1,1]){
    hedge(p(i*2.4,j*b),p(i*(a-6.5),j*b),2.65);
    hedge(p(i*a,j*2.4),p(i*a,j*(b-5)),2.65);
  }
  if(kind==='labyrinth')return;
  if(kind==='theatre')return;
  const r=kind==='fountain'?11.3:9;
  const at=t=>p(r*cos(t),r*sin(t));
  path(3.8,Array.from({length:33},(_,t)=>at(t*PI/16)));
  for(let i=0;i<8;i++){
    const u=Math.round(cos(i*PI/4)*1.1),v=Math.round(sin(i*PI/4)*1.1);
    const f=hypot(u*a,v*b),start=p(r*u*a/f,r*v*b/f),end=p(u*(a+2.5),v*(b+(v>0?4:3)));
    path(3.2,[start,end]);
    if(x===roseSite.x && kind==='fountain'){
      // Bisect the actual sightlines of the rectangular compartment.
      // Leave the radial paths open to the beds and shade only the ends.
      const diagonal=Math.atan2(b+3.5,a+2.5);
      const end=i%4===0 || i%4===3;
      const t=end?diagonal/2:(half+diagonal)/2;
      const sx=i===0||i===1||i>=6?1:-1,sz=i<4?1:-1;
      const d=end?21:18;
      roses.push(p(sx*d*cos(t),sz*d*sin(t)));
      if(end)plant(...p(sx*30,sz*8),8,2.55);
      continue;
    }
    for(const k of [-1,1]){
      const q=t=>p(t*u*a/f-k*v*b/f*2.35,t*v*b/f+k*u*a/f*2.35);
      hedge(q(r+2.5),q(f-(u*v?5:1)),1.85,.84);
    }
    const theta=(i+.5)*PI/4;
    for(const d of [16.9,21.3])plant(...p(cos(theta)*d,sin(theta)*d),d<19?7:9,2.55);
  }
  if(kind==='grove')for(const u of [-5.4,0,5.4])plant(x+u,axis,9.8,3.05);
  else {
    for(const i of [-1,1])for(const j of [-1,1]){
      const t=i*PI/8+(j>0?half:-half);
      const [a,b]=at(t);
      bosquetBenches.push({x:x+(a-x)*1.19,z:axis+(b-axis)*1.19,angle:t+half});
    }
  }
}
// At the theatre the rows of turf seats have three aisles, with a
// continuous cross aisle in front of the raised boards.
export const theatreRows=[];
function theatre(){
  const p=(u,v)=>[theatreX+u,axis+v];
  path(3.8,[p(0,36),p(0,0),p(0,-6)]);
  path(3.2,[p(-40.5,0),p(40.5,0)]);
  path(2.6,[p(0,-27.5),p(0,-16)]);
  for(const i of [-1,1]){
    path(3,[p(40.5*i,28.5),p(36*i,22.5),p(19*i,18),p(19*i,0),p(19*i,-17),p(36*i,-22.5),p(40.5*i,-27.5)]);
    path(2.8,[p(19*i,-16),p(0,-16)]);
    hedge(p(12*i,-11),p(12*i,-4),3.8,1.65);
    if(i===1)hedge(p(12*i,-12),p(-12*i,-12),4.45,1.65);
    hedge(p(21.8*i,-16),p(21.8*i,-3),2.2);
    for(const u of [6,12,18])plant(...p(i*u,-20.5),8.3,2.75);
    for(const v of [-10,-5,5,11])plant(...p(i*24.3,v),7.5,2.25);
    for(const u of [6,12,17])plant(...p(i*u,21.1),7.9,2.35);
    for(const r of [9.3,12.7,16.1]) {
      const pts=Array.from({length:11},(_,j)=>{
        const a=.245+j*.103;
        return p(i*r*sin(a),r*cos(a));
      });
      theatreRows.push({line:pts,r});
    }
  }
}
// A continuous hornbeam maze, with blind returns on alternate sides.
// A single centreline follows the solution: nearby parallel corridors
// must not turn into spurious shortcuts in the route graph.
function labyrinth() {
  const p=(u,v)=>[labyrinthX+u,axis+v];
  const walk=[p(0,36)];
  for(let k=0;k<5;k++){
    const r=20-k*3.6,s=k%2?-1:1,d=r-1.8;
    for(const i of [-1,1]){
      hedge(p(i*1.6,s*r),p(i*r,s*r),2.24,1.04);
      hedge(p(i*r,r),p(i*r,-r),2.24,1.04);
    }
    hedge(p(-r,-s*r),p(r,-s*r),2.24,1.04);
    if(k<4){
      hedge(p(-s*r,0),p(-s*(r-3.6),0),2.24,1.04);
      walk.push(p(0,s*d),p(s*d,s*d),p(s*d,-s*d),p(0,-s*d));
    }
  }
  walk.push(p(0,0));
  path(1.87,walk);
  for(const i of [-1,1]) {
    path(2.3,[p(0,22.25),p(i*22.3,22.25),p(i*22.3,-22.25),p(0,-22.25)]);
    path(2.3,[p(i*22.3,0),p(i*25.5,0)]);
    for(const j of [-1,1])plant(...p(i*23.4,j*12),6.7,1.83);
  }
  path(2.3,[p(0,-27.5),p(0,-22.25)]);
}
for(const s of [-1,1]){
  const p=(x,z)=>[s*x,z];
  const stations=s<0?[152,156,197,220,249,275,301,326,330]:[152,156,197,240.5,284,326,330];
  path(8,[84,101,140,149,...stations].map(x=>p(x,walk)));
  for(const z of [22,77.5])path(3.4,stations.map(x=>p(x,z)));
  for(const x of s<0?[156,220,275,326]:[156,240.5,326])path(3.35,[22,axis,77.5,walk].map(z=>p(x,z)));
  path(3.6,[p(101,50),p(101,walk)]);
  path(5.5,towerWalks[s<0?0:1].line);
  for(const z of [walk-5.5,walk+5.5])row(s*92,z,s*323,z,34,7.6,2.17,
    x=>(s<0&&z>walk&&x>310)||abs(x-140)<4.9||(s>0&&z>walk&&abs(x-192)<14)||[88,101,140,149,152,156,197,240.5,284,326].some(u=>abs(u-x)<2.25));
  if(s<0){
    // Keep the fountain axis and maze solution. Leave the transept open
    // for the new glass range between the two transverse promenades.
    compartment(-197,40,'fountain');
    compartment(labyrinthX,48,'labyrinth');
    continue;
  }
  compartment(s*197,76,'fountain');
  compartment(s*284,76,s<0?'labyrinth':'theatre');
}
labyrinth();
theatre();
view('Great lime walk','Wielka aleja lipowa','Große Lindenallee',-150,walk,half,-.03,'lime avenue garden promenade');
view('North fountain garden','Północny ogród fontann','Nördlicher Brunnengarten',-197,60.8,0,-.13,'bosquet fountain garden');
view('North stair','Schody północne','Nordtreppe',-140,98,PI,-.24,'garden terrace');
view('Hornbeam labyrinth','Labirynt grabowy','Hainbuchenlabyrinth',labyrinthX,72.3,0,-.11,'maze bosquet');
view('South stair','Schody południowe','Südtreppe',140,98,PI,-.24,'garden terrace');
view('South fountain','Fontanna południowa','Südlicher Brunnen',197,60.8,0,-.13,'bosquet fountain garden');
bosquetViews.at(-1).slug='south-fountain-garden';
view('Green theatre','Zielony teatr','Heckentheater',theatreX,63.75,0,-.035,'hedge theatre theater bosquet');

// Index each short obstacle into a few four-metre cells. The same clearance
// is available to route planning before and after 3D planting is assembled.
const cells=new Map(),key=(i,j)=>i*128+j;
function capsule([x,z],[a,b],r) {
  const dx=a-x,dz=b-z;
  const q={x,z,dx,dz,m:1/(dx*dx+dz*dz||1),r:r+.29};
  const pad=r+.65;
  for(let i=Math.floor((Math.min(x,a)-pad)/4);i<=Math.floor((Math.max(x,a)+pad)/4);i++){
    for(let j=Math.floor((Math.min(z,b)-pad)/4);j<=Math.floor((Math.max(z,b)+pad)/4);j++){
      const id=key(i,j);
      if(!cells.has(id))cells.set(id,[]);
      cells.get(id).push(q);
    }
  }
}
for(const {s,outerTrees,bend} of towerWalks){
  for(const p of outerTrees)capsule(p,p,.24);
  for(let i=1;i<bend.length;i++)for(const j of [0,1])
    capsule(bend[i-1][j],bend[i][j],.28);
  capsule([158.75*s,248],[158.75*s,252],.43);
}
for(const {line,w} of bosquetHedges)capsule(...line,w/2);
for(const {line} of theatreRows)for(let i=1;i<line.length;i++)capsule(line[i-1],line[i],.45);
for(const {x,z,kind} of bosquetRooms)if(kind==='fountain')capsule([x,z],[x,z],7);
for(const p of roses)capsule(p,p,3.87);
for(const {x,z,h} of bosquetTrees)capsule([x,z],[x,z],h<3?1.1:.24);
for(const {x,z,angle} of bosquetBenches){
  const at=s=>[x+s*cos(angle)*1.2,z+s*sin(angle)*1.2];
  capsule(at(-1),at(1),.34);
}
export function bosquetClear(x,z,r=0){
  const a=abs(x);
  return !(a>=131-r&&a<=(z<222?154:166)+r&&z>=72-r&&z<=261+r || a<=145+r && z>=73-r && z<=lowerEndZ+r || a>=84-r && a<=332+r && z>=75-r && z<=110+r ||
    a>=150-r && a<=333+r && z>=18-r && z<=78+r ||
    a>=87-r && a<=150+r && z>=110-r && z<=131+r);
}
export function bosquetBlocked(x,z,mounted=false){
  const a=abs(x);
  if(a<86||a>332||z<20||z>255)return false;
  if(x>theatreX-10.4 && x<theatreX+10.4 && z>37.6 && z<42.92)return true;
  const list=cells.get(key(Math.floor(x/4),Math.floor(z/4)));
  if(!list)return false;
  for(const q of list){
    const u=x-q.x,v=z-q.z,t=Math.min(1,Math.max(0,(u*q.dx+v*q.dz)*q.m));
    if((u-t*q.dx)**2+(v-t*q.dz)**2<(q.r+(mounted?.27:0))**2)return true;
  }
  return false;
}
// Use one pair of semicircular ends for the flowers, the clipped
// borders and their survey on the map. Long edges follow the grade.
export const borderStations=[];
for(let j=0;j<2;j++){
  for(let k=0;k<=16;k++)borderStations.push([j?99:128,(j-.5+k/16)*PI]);
  for(let k=1;k<20;k++)borderStations.push([j?99+k*1.45:128-k*1.45,(j+.5)*PI]);
}
const ovalPlans=[-1,1].map(s=>[7,3.98].map(r=>
  borderStations.map(([u,a])=>[s*(u+r*cos(a)),120+r*sin(a)])));
export function drawBosquets({ellipse,rect,line,hedge,stone,gravel,water,lawn,rose,here=()=>true},scale){
  if(scale<.12)return;
  for(const {outer:[l,n,w,d],x,z,kind} of bosquetRooms) {
    if(!here(x,z,48))continue;
    rect(l,n,w,d,scale<.6?hedge:lawn,hedge);
    if(kind==='fountain')ellipse(x,z,7,7,water,stone,.8);
    if(kind==='theatre')rect(x-10,37.9,20,4.7,stone,stone);
  }
  for(const s of [-1,1]){
    if(!here(s*205,83,130))continue;
    if(scale<.6)line([[s*84,walk],[s*330,walk]],gravel,Math.max(.8,scale*6));
  }
  if(scale>=.6)for(const [points,width] of bosquetPaths)line(points,gravel,Math.max(.8,width*scale));
  for(const {s,line:axis,bend,flights,outerTrees} of towerWalks){
    if(!here(140*s,164,101))continue;
    if(scale<.6)line(axis,gravel,Math.max(.85,5.5*scale));
    const outline=[...bend.map(p=>p[0]),...bend.map(p=>p[1]).reverse()];
    line(outline,stone,.6,gravel);
    if(scale<.6)continue;
    for(const {x,w,top,foot,n,going} of flights){
      rect(x-w/2,top,w,foot-top,gravel,stone);
      if(scale>2)for(let j=1;j<n;j+=scale>6?1:3)
        line([[x-w/2,top+j*going],[x+w/2,top+j*going]],stone,.62);
    }
    if(scale>1.25)for(const [x,z] of outerTrees)ellipse(x,z,1.8,1.8,hedge,hedge,.3);
  }
  if(scale<.6)return;

  for(const {line:p,w} of bosquetHedges)line(p,hedge,Math.max(.63,w*scale));
  for(const {line:p} of theatreRows)line(p,hedge,Math.max(.63,.9*scale));
  if(scale>1.25)for(const {x,z,r} of bosquetTrees)ellipse(x,z,r*.72,r*.72,hedge,hedge,.3);
}
