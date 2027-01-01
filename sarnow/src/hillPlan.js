import {limeWalkZ} from './towerWalkPlan.js';
import {ridgeRise} from './hillRelief.js';
// Southings and westings from the garden front, metres above Great Lake.
export const BELWEDER={x:1030,z:-30,y:186,yaw:Math.atan2(-1030,-30)};

// Round each corner in plan. Interpolate levels on the surveyed
// approach. The upper traverses take their grades by distance.
function bends(line) {
  for(let i=0;i<3;i++) {
    const next=[line[0]];
    for(let j=1;j<line.length;j++) {
      const a=line[j-1],b=line[j];
      for(const t of [.25,.75]) {
        const p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
        if(a.length===3 && b.length===3)p.push(a[2]+(b[2]-a[2])*t);
        next.push(p);
      }
    }
    next.push(line.at(-1));
    line=next;
  }
  return line;
}
const ride=bends([
  [304.54545,-157.27273,27.3],[355,-123],[395,-99],[433,-44],[481,37],
  [522,72],[551,44],[529,-42],[569,-171],[574,-239],
  [610,-230],[614,-201],[632,-114],[660,23],[698,95],
  [760,134],[798,131],[821,106],[774,84],[722,-19],
  [750,-128],[775,-225],[798,-271],[841,-272],[860,-247],
  [828,-181],[840,-27],[893,66],[971,99],[1055,76],
  [1141,22],[1151,-6],[1116,-19],[1048,54],[1004,42],
  [995,13],[1033,32],[1075,21],[1085,-22],[1078,-48],
  [1046,-36],[1036,-30.175]
]);
// Chainages follow the rounded centreline. Let the ride rest where it
// rounds each shoulder, then resume the climb on the next traverse.
const top=ride.length-9;
function setGrade(line,start,end,levels) {
  let run=0;
  for(let i=start+1;i<=end;i++) {
    const [x,z]=line[i-1],p=line[i];
    run+=Math.hypot(p[0]-x,p[1]-z);
    p[2]=run;
  }
  let j=1;
  for(let i=start+1;i<=end;i++) {
    const d=line[i][2]/run*levels.at(-1)[0];
    while(d>levels[j][0])j++;
    const [a,y]=levels[j-1],[b,h]=levels[j];
    line[i][2]=y+(h-y)*(d-a)/(b-a);
  }
}
setGrade(ride,0,top,[[0,ride[0][2]],[22,28.5],[51,31.4],[184,48.3],[259,51.3],[363,65],
  [448,68.6],[567,79.4],[679,93.8],[895,94.3],[1010,97.6],[1054,104.1],
  [1154,118.4],[1280,117],[1400,118],[1519,132.8],[1700,134.3],[1842,144.6],
  [1945,145],[2119,158.7],[2230,159.5],[2284,166.9],[2394,168.4],
  [2450,176],[2527,176.5],[2593,BELWEDER.y]]);
for(let i=top+1;i<ride.length;i++)ride[i][2]=BELWEDER.y;

// Shorter flights gain the north-east crown and pass the saddle before
// climbing the eastern side of the keep to the common turning place.
const walk=bends([
  [394.73684,-251.62679,39],[443,-256],[461,-285],[479,-323],[512,-339],
  [556,-282],[581,-262],[621,-337],[653,-346],[675,-274],
  [688,-250],[712,-274],[722,-315],[762,-290],[805,-292],
  [849,-300],[900,-247],[954,-219],[996,-180],[963,-139],
  [986,-94],[1033,-69],ride[top]
]);
setGrade(walk,0,walk.length-1,[[0,walk[0][2]],[50,46.8],[126,52],[155,58],
  [254,85.2],[322,91.2],[355,100],[430,117],[482,127.3],[556,134],[646,129.4],
  [774,144],[824,153.6],[872,164.4],[963,180.3],[1003,BELWEDER.y]]);
export const bridleway=ride.map(([x,z])=>[x,z]);
export const hillFootpath=walk.map(([x,z])=>[x,z]);

// Perpendicular crossing of the wall between (360,64) and (351,13).
const cs=51/Math.hypot(51,9),sn=-9/Math.hypot(51,9);
export const bridgePoint=(t,w=0)=>[355.5+cs*t-sn*w,38.5+sn*t+cs*w];
export const bridgeFrame=(x,z)=>[(x-355.5)*cs+(z-38.5)*sn,(z-38.5)*cs-(x-355.5)*sn];
export const retreatCentres=[[376.8,18.4],[689,-42],[810,-181]];

// The deer walk meets the southern end of the great lime walk. Straight gravel verges
// hold the path square to the coping on both sides of the iron footbridge.
const approach=bends([
  [330,limeWalkZ,23.8],[335,70,25.2],[337,54,26.5],
  [...bridgePoint(-10),29.24],[...bridgePoint(10),31.0],
  [372,24,32.9],[375,16,34.2],[387,7,37.3],
  [401,-10,41.3],[415,-18,44.1],ride[28]
]);

// Walkers can change to the ride at each fork. Set the grade from
// the two shared stones after rounding each traverse in plan.
const woodland=[ride[28]];
function traverse(at,stations,profile=[]) {
  const a=woodland.at(-1),b=ride[at];
  const line=bends([a,...stations,b].map(([x,z])=>[x,z]));
  setGrade(line,0,line.length-1,[[0,a[2]],...profile,[100,b[2]]]);
  woodland.push(...line.slice(1));
}
traverse(69,[[459,-88],[492,-144],[532,-161],[550,-177]],[[32,53.6],[64,62.4]]);
traverse(98,[[586,-170],[603,-131]]);
traverse(120,[[672,-102],[681,-21],[708,23],[714,77]],[[23,101.6],[47,104],[66,108],[88,103]]);
traverse(162,[[745,60],[715,15],[707,-48],[721,-119]],[[23,112.3],[46,109.7],[66,108.6],[86,112]]);
traverse(207,[[769,-146],[794,-198],[810,-196],[808,-122]],[[45,128.8],[81,129.4]]);
traverse(229,[[872,-91],[893,-50],[900,18],[961,48]],[[42,156.6],[68,155.8]]);
traverse(281,[[1024,68],[991,59],[971,20]]);
// Follow the north-east crest down the smaller eastern shoulder to
// the valley road. A separate path follows the long south-west ridge.
const spurs=[
  bends([ride[177],walk[108]]),
  bends([walk[108],[766,-335],[791,-370],[862,-390],[887,-429],
    [847,-514],[848,-540],[829,-618],[795,-650],[787,-700],[784,-782]]),
  bends([ride[244],[1167,29],[1217,65],[1275,70],[1318,97],[1354,133]])
];
setGrade(spurs[0],0,spurs[0].length-1,[[0,ride[177][2]],[1,walk[108][2]]]);
setGrade(spurs[1],0,spurs[1].length-1,[[0,walk[108][2]],[39,131],[155,103.8],
  [249,95.4],[415,80.5],[443,75.5],[498,60.8],[534,56.4],[570,54.3]]);
setGrade(spurs[2],0,spurs[2].length-1,[[0,ride[244][2]],[72,147],[154,139.6],[208,132],[251,122]]);
export const spurWalks=spurs.map(line=>line.map(([x,z])=>[x,z]));
export const southernPromenade=approach.map(([x,z])=>[x,z]);
export const woodlandWalk=woodland.map(([x,z])=>[x,z]);

// Keep cut and fill local. The same index supplies distances to both
// roads for the terrain mesh and the planting clearances.
const cells=new Map();
for(const line of [walk,ride,approach,woodland,...spurs]) {
  for(let i=1;i<line.length;i++) {
    const [x,z,y]=line[i-1],[a,b,h]=line[i],dx=a-x,dz=b-z;
    if(dx*dx+dz*dz<1e-8)continue;
    const segment={x,z,y,dx,dz,dy:h-y,k:1/(dx*dx+dz*dz),kind:line===ride?1:line===walk?0:2};
    segment.mass=Math.min(9,Math.sqrt(dx*dx+dz*dz))*(line===ride?2:line===walk?.55:1.2);
    for(let u=Math.floor(Math.min(x,a)/32)-1;u<=Math.floor(Math.max(x,a)/32)+1;u++)
      for(let v=Math.floor(Math.min(z,b)/32)-1;v<=Math.floor(Math.max(z,b)/32)+1;v++) {
        const id=u*128+v;
        if(!cells.has(id)) cells.set(id,[]);
        cells.get(id).push(segment);
      }
  }
}
function nearby(x,z) {
  if(x<260 || x>1470 || z< -850 || z>240) return;
  return cells.get(Math.floor(x/32)*128+Math.floor(z/32));
}
function nearest(cell,x,z,kind) {
  let segment,t,d=32*32;
  for(const s of cell) {
    if(kind!==undefined && kind!==s.kind) continue;
    const u=x-s.x,v=z-s.z,f=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)*s.k));
    const r=(u-s.dx*f)**2+(v-s.dz*f)**2;
    if(r<d) { d=r; t=f; segment=s; }
  }
  return segment && {d:Math.sqrt(d),y:segment.y+segment.dy*t,kind:segment.kind};
}
export function hillPathKind(x,z) {
  const cell=nearby(x,z),hit=cell && nearest(cell,x,z);
  return hit && hit.d<=3?hit.kind:-1;
}
// Minimum distance to paths and occupied ground within a 32 m planting buffer.
export function hillDistance(x,z) {
  const cell=nearby(x,z);
  if(!cell) return Infinity;
  let d=nearest(cell,x,z)?.d ?? Infinity;
  for(let i=0;i<retreatCentres.length;i++) {
    const [a,b]=retreatCentres[i];
    if(Math.abs(x-a)<12 && Math.abs(z-b)<12)
      d=Math.min(d,Math.max(0,Math.hypot(x-a,z-b)-(i===1?3:0)));
  }
  return d;
}
function ease(x) {
  return x<=0 ? 0 : x>=1 ? 1 : x*x*(3-2*x);
}
const retreatLevels=[34.5,...retreatCentres.slice(1).map(([x,z])=>nearest(nearby(x,z),x,z,2).y)];
const forwardX=Math.sin(BELWEDER.yaw),forwardZ=-Math.cos(BELWEDER.yaw);
export function hillHeight(x,z,base) {
  if(x<=260 || x>=2510 || z<=-1410 || z>=1690) return base;
  let h=hillFlanks(x,z,base+ridgeRise(x,z));
  if(x>1470 || z< -850 || z>240)return h;
  const dx=x-BELWEDER.x,dz=z-BELWEDER.z;
  const radius=Math.sqrt(dx*dx+dz*dz),front=forwardX*dx+forwardZ*dz;
  const cell=nearby(x,z);
  if(cell) {
    // Adjacent traverses may be only a few metres apart. Give each tread
    // its surveyed level, then blend all nearby banks continuously. A
    // nearest-path switch here would cut a cliff between the hairpins.
    let sum=h,total=1,hard=Infinity,pathD=Infinity,level=h;
    for(const s of cell) {
      const u=x-s.x,v=z-s.z,t=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)*s.k));
      const d2=(u-s.dx*t)**2+(v-s.dz*t)**2;
      if(d2>=324)continue;
      const d=Math.sqrt(d2),kind=s.kind;
      if(kind===2 && d<pathD)pathD=d;
      const r=kind===1?1.78:kind===2?1.04:.8;
      const edge=d-r;
      if(edge<=0) {
        if(d<hard) {
          hard=d;
          // Wear a shallow hollow down the walk, with a slight camber on the ride.
          level=s.y+s.dy*t+(kind===0?-.039*(1-(d/r)**2)*ease((radius-20)/12):kind===1?-.024*(d/r)**2*ease((radius-20)/12):0);
        }
        continue;
      }
      if(hard<Infinity)continue;
      // The cut tapers faster on the narrow stair path. Weight by
      // segment length so extra survey stations do not widen a bend.
      const fade=1-d/18;
      // Carry the shoulder out across the slope. Favour nearby stations
      // over the opposite arm of a bend, then feather into the raw survey.
      const reach=kind===0?6:kind===1?4.6:0;
      const w=fade*fade*s.mass/(edge*edge)*(1+reach*reach/(edge*edge));
      sum+=w*(s.y+s.dy*t-(kind===1?.024*ease((radius-20)/12):0));
      total+=w;
    }
    h=hard<Infinity?level:sum/total;
    // Keep the ride continuous where a narrower traverse meets it at
    // an acute angle. Ease the branch into the outer verge of the ride.
    if(pathD<9) {
      const rideBed=nearest(cell,x,z,1);
      if(rideBed && rideBed.d<5.8) {
        const camber=.024*Math.min(1,rideBed.d/1.78)**2*ease((radius-20)/12);
        h+=(rideBed.y-camber-h)*(1-ease((rideBed.d-1.78)/4.02))*(1-ease((pathD-4)/5));
      }
    }
    if(pathD<18) {
      if(x>351 && x<365 && z>34 && z<43) {
        // Shallow gravel ramps meet the slightly raised deck.
        const [t,w]=bridgeFrame(x,z);
        const edge=Math.max(-1-t,t-5.5);
        h+=.072*ease(1+edge/.57)*(1-ease(edge/2.3))*(1-ease((Math.abs(w)-1.3)/.85));
      }
      for(let i=0;i<retreatCentres.length;i++) {
        const [a,b]=retreatCentres[i];
        if(Math.abs(x-a)>16 || Math.abs(z-b)>16) continue;
        const landing=i===1?3.84:2.2;
        h+=(retreatLevels[i]-h)*(1-ease((Math.hypot(x-a,z-b)-landing)/10))*ease(pathD/1.38);
      }
    }
  }
  if(radius<21) {
    const apron=BELWEDER.y-1.2*ease((radius-3)/1.6)*ease((front-.2)/2.8);
    // Preserve the surveyed pitch as the ride crosses the edge of the apron.
    const road=cell?1-ease((nearest(cell,x,z,1)?.d??32)-2):0;
    h=apron+(h-apron)*Math.max(road,ease((radius-7)/14));
  }
  // Dish the turf beyond the parapet so the palace and water remain
  // visible from three metres behind the centre of the terrace.
  if(front>5 && radius<30) {
    const side=forwardZ*dx-forwardX*dz;
    h-=1.55*ease((front-5)/9)*ease((30-radius)/13)*ease((12-Math.abs(side))/7);
  }
  return h;
}

// Long Fields sits on a dry terrace at 395 m. Open the closed basin
// below the yard across the low eastern spur. These knots are easting,
// southing and altitude, in metres. The stream bed itself is cut after
// the roads. Neither that cut nor the gently tilted meadow enters the yard.
const eastValley=[
  [480,1370,395.3],[670,1344,392],[750,1340,391.3],[860,1334,390.4],
  [925,1318,389.4],[980,1270,387],[1050,1240,382.3],[1100,1220,378]
];
function hillFlanks(x,z,h){
  const e=-z;
  if(e>495&&e<1100&&x>1040&&x<1640){
    let i=1;
    while(e>eastValley[i][0])i++;
    const [l,a,b]=eastValley[i-1],[r,c,d]=eastValley[i],t=(e-l)/(r-l);
    const v=x-(a+t*(c-a)),y=b+t*(d-b)-348;
    const margin=ease((x-1040)/115)*ease((1640-x)/100);
    const floor=y+.156*(Math.sqrt(v*v+676)-26);
    const meadow=Math.min(45.4,y+.007*Math.abs(v));
    h+=margin*ease((e-495)/90)*ease((840-e)/95)*Math.max(0,meadow-h);
    h-=margin*ease((e-510)/142)*ease((1100-e)/55)*Math.max(0,h-floor);
  }
  // Two overlapping ribs on the steep face, separated by an oblique
  // combe. Die away before the crown, the observation walks and the yard.
  if(x>960&&x<1450&&e>105&&e<550){
    const offset=x-1040-.52*e;
    const shape=(u,r)=>ease(1-Math.abs(offset-u)/r);
    h+=ease((e-105)/160)*ease((550-e)/175)*ease((x-960)/95)*ease((1450-x)/100)*
      (5.6*shape(-93,105)-3.5*shape(-2,72)+3.8*shape(92,109));
  }
  // Spread the west shoulder and hollow out its two lower folds above
  // the bridleway. Preserve both the pass and the crest beyond it.
  if(x>1090&&x<1870&&z>125&&z<400){
    const shoulder=ease((x-1090)/210)*ease((1870-x)/230)*ease((z-125)/92)*ease((400-z)/135)*ease((Math.hypot(x-1532,z-357)-70)/80);
    h+=shoulder*(3.1-4.8*ease(1-Math.abs(x-1254-.48*z)/92)-3.9*ease(1-Math.abs(x-1534-.32*z)/81));
  }
  return h;
}
