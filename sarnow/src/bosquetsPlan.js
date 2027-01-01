// The great lime walk runs south (+x) along the head of the terraces.
// All dimensions refer to finished ground. This module has no dependency
// on the estate or on a renderer: the plan is also used before first paint.
export const bosquetPaths=[],bosquetHedges=[],bosquetTrees=[],bosquetRooms=[],bosquetBenches=[];
export const bosquetViews=[],bosquetNames={};
const {cos,sin,PI,hypot,abs}=Math, half=PI/2, axis=49.5, walk=85.5;
export const labyrinthX=-296.5,theatreX=296.5;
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
function compartment(x,w,kind){
  const a=w/2,b=24.5;
  const outer=[x-a,25,w,49],room={x,z:axis,kind,outer};
  bosquetRooms.push(room);
  const p=(u,v)=>[x+u,axis+v];
  for(const i of [-1,1])for(const j of [-1,1]){
    hedge(p(i*2.4,j*b),p(i*(a-3.8),j*b),2.65);
    hedge(p(i*a,j*2.4),p(i*a,j*(b-3.8)),2.65);
  }
  if(kind==='labyrinth')return;
  if(kind==='theatre')return;
  const r=kind==='fountain'?11.3:9;
  const at=t=>p(r*cos(t),r*sin(t));
  path(3.8,Array.from({length:33},(_,t)=>at(t*PI/16)));
  for(let i=0;i<8;i++){
    const u=Math.round(cos(i*PI/4)*1.1),v=Math.round(sin(i*PI/4)*1.1);
    const f=hypot(u*a,v*b),start=at(i*PI/4),end=p(u*(a+2.5),v*(b+(v>0?4:3)));
    path(3.2,[start,end]);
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
  path(3.2,[p(-30,0),p(30,0)]);
  path(2.6,[p(0,-27.5),p(0,-16)]);
  for(const i of [-1,1]){
    path(3,[p(30*i,28.5),p(19*i,18),p(19*i,0),p(19*i,-17),p(30*i,-27.5)]);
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
    path(2.3,[p(0,22.25),p(i*23.8,22.25),p(i*23.8,-22.25),p(0,-22.25)]);
    path(2.3,[p(i*23.8,0),p(i*30,0)]);
    for(const j of [-1,1])plant(...p(i*25.4,j*12),6.7,1.83);
  }
  path(2.3,[p(0,-27.5),p(0,-22.25)]);
}
for(const s of [-1,1]){
  const p=(x,z)=>[s*x,z];
  const stations=[152,157,182.5,204,208.5,237.5,264,266.5,296.5,327.5];
  path(8,[84,88,101,140,149,...stations,330].map(x=>p(x,walk)));
  path(3.6,stations.map(x=>p(x,22)));
  path(3.4,stations.slice(1).map(x=>p(x,77.5)));
  for(const x of [156,208.5,266.5,327.5])path(3.35,[22,axis,77.5,walk].map(z=>p(x,z)));
  path(3.6,[p(101,64),p(101,walk)]);
  path(2.6,[p(140,73.3),p(140,walk)]);
  path(2.7,[p(88,walk),p(88,116),p(149,116),p(149,walk)]);
  path(2.6,[p(88,96.65),p(149,96.65)]);
  for(const z of [80,91])row(s*92,z,s*323,z,34,7.6,2.17,
    x=>[88,101,140,149,152,155,182.5,208.5,237.5,266.5,296.5,327.5].some(u=>abs(u-x)<2.25));
  for(const u of [101,108,115,122,129,136])plant(...p(u,106),2.35,1.1);
  compartment(s*182.5,47,s<0?'fountain':'grove');
  compartment(s*237.5,53,s<0?'grove':'fountain');
  compartment(s*296.5,55,s<0?'labyrinth':'theatre');
}
labyrinth();
theatre();
view('Great lime walk','Wielka aleja lipowa','Große Lindenallee',-150,walk,half,-.03,'lime avenue garden promenade');
view('North fountain garden','Północny ogród fontann','Nördlicher Brunnengarten',-182.5,60.8,0,-.13,'bosquet fountain garden');
view('North lime grove','Północny boskiet lipowy','Nördlicher Lindenhain',-237.5,58.5,0,.05,'bosquet');
view('Hornbeam labyrinth','Labirynt grabowy','Hainbuchenlabyrinth',labyrinthX,72.3,0,-.11,'maze bosquet');
view('South lime grove','Południowy boskiet lipowy','Südlicher Lindenhain',182.5,58.5,0,.05,'bosquet');
view('South fountain garden','Południowy ogród fontann','Südlicher Brunnengarten',237.5,60.8,0,-.13,'bosquet fountain garden');
view('Green theatre','Zielony teatr','Heckentheater',theatreX,63.75,0,-.035,'hedge theatre theater bosquet');

// Index each short obstacle into a few four-metre cells. The same clearance
// is available to route planning before and after 3D planting is assembled.
const cells=new Map(),key=(i,j)=>i*64+j;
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
for(const {line,w} of bosquetHedges)capsule(...line,w/2);
for(const {line} of theatreRows)for(let i=1;i<line.length;i++)capsule(line[i-1],line[i],.45);
for(const {x,z,kind} of bosquetRooms)if(kind==='fountain')capsule([x,z],[x,z],7);
for(const {x,z,h} of bosquetTrees)capsule([x,z],[x,z],h<3?1.1:.24);
for(const {x,z,angle} of bosquetBenches){
  const at=s=>[x+s*cos(angle)*1.2,z+s*sin(angle)*1.2];
  capsule(at(-1),at(1),.34);
}
export function bosquetClear(x,z,r=0){
  const a=abs(x);
  return !(a>=84-r && a<=332+r && z>=75-r && z<=96+r ||
    a>=150-r && a<=333+r && z>=18-r && z<=78+r ||
    a>=87-r && a<=150+r && z>=96-r && z<=117+r);
}
export function bosquetBlocked(x,z,mounted=false){
  const a=abs(x);
  if(a<86||a>332||z<20||z>116)return false;
  if(a<147 && z>98 && hypot(Math.max(0,abs(a-118.5)-19.5),z-106)<7.28)return true;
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
  for(let k=0;k<=16;k++)borderStations.push([j?99:138,(j-.5+k/16)*PI]);
  for(let k=1;k<20;k++)borderStations.push([j?99+k*1.95:138-k*1.95,(j+.5)*PI]);
}
const ovalPlans=[-1,1].map(s=>[7,3.98].map(r=>
  borderStations.map(([u,a])=>[s*(u+r*cos(a)),106+r*sin(a)])));
export function drawBosquets({ellipse,rect,line,hedge,stone,gravel,water,lawn,rose,here=()=>true},scale){
  if(scale<.12)return;
  for(const {outer:[l,n,w,d],x,z,kind} of bosquetRooms) {
    if(!here(x,z,40))continue;
    rect(l,n,w,d,scale<.6?hedge:lawn,hedge);
    if(kind==='fountain')ellipse(x,z,7,7,water,stone,.8);
    if(kind==='theatre')rect(x-10,37.9,20,4.7,stone,stone);
  }
  for(const s of [-1,1]){
    if(!here(s*205,83,130))continue;
    const [outer,inner]=ovalPlans[s<0?0:1];
    line(outer,hedge,.72,rose||lawn);
    line(inner,hedge,.52,lawn);
    if(scale<.6)line([[s*84,walk],[s*330,walk]],gravel,Math.max(.8,scale*6));
  }
  if(scale<.6)return;
  for(const [points,width] of bosquetPaths)line(points,gravel,Math.max(.8,width*scale));
  for(const {line:p,w} of bosquetHedges)line(p,hedge,Math.max(.63,w*scale));
  for(const {line:p} of theatreRows)line(p,hedge,Math.max(.63,.9*scale));
  if(scale>1.25)for(const {x,z,r} of bosquetTrees)ellipse(x,z,r*.72,r*.72,hedge,hedge,.3);
}
