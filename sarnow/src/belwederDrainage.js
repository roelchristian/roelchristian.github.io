// Survey axes: metres south and west. Convert the design elevations to the
// lake datum once. Each table runs downstream, never by map longitude.
import {districtRivers,districtRoutes,nahujRoadStart} from './districtPlan.js';
import {streamLevel} from './districtLand.js';
import {valleyRoads,fieldLane} from './valleyPlan.js';

function zbor(z){
  const [x,w]=districtRivers[0][0].reduce((a,b)=>Math.abs(a[1]-z)<Math.abs(b[1]-z)?a:b);
  return [x,w,348+streamLevel(0,x,w)];
}
function channel(width,...knots){
  const line=[];
  // Round the bends in plan. Retain each control elevation without spline
  // overshoot where a riffle enters a quieter reach.
  for(let i=1;i<knots.length;i++){
    const a=knots[i-1],b=knots[i],c=knots[i-2]||a,d=knots[i+1]||b;
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/6);
    for(let j=0;j<n;j++){
      const t=j/n,s=t*t*(3-2*t);
      const at=k=>a[k]+(b[k]-a[k])*s+.5*t*(1-t)*((1-t)*(b[k]-c[k])-t*(d[k]-a[k]));
      line.push([at(0),at(1),a[2]+t*(b[2]-a[2])-348]);
    }
  }
  const [x,z,h]=knots.at(-1);
  line.push([x,z,h-348]);
  return [line,width];
}

export const hillStreams=[
  // Long Fields, through the low gap beneath the eastern shoulder. Join
  // the Sarnów outflow at a shared section before the regional sheet.
  channel(2.2,[1344,-670,392],[1336,-702,391.66],[1343,-747,391.24],
    [1334,-791,390.87],[1338,-833,390.56],[1322,-867,390.16],[1320,-916,389.24],
    [1310,-951,387.94],[1272,-968,386.97],[1249,-1000,385.41],[1240,-1043,382.53],
    [1211,-1093,378.08],[1167,-1140,376.46],[1141,-1187,375.58],[1139,-1237,375.09],
    [1157,-1282,374.49],[1154,-1326,373.88],[1191,-1373,372.9],[1222,-1450,370.3],
    [1215,-1494,369.36],[1265,-1572,365.52],[1279,-1620,364.32],[1265,-1685,363.8],
    [1273,-1724,363.24],[1243,-1788,361.81],[1207,-1821,360.59],[1150,-1834,359.74],
    [1090,-1882,359.15],[1025,-1891,358.72],[988,-1923,358.47],[935,-1946,358.29],
    [830,-1963,357.74],[797,-1988,357.24],[734,-1996,356.61],[680,-2042,355.26],
    [610,-2067,353.74],[536,-2134,351.32],[469,-2150,349.58],[420,-2204,347.65],
    [367,-2206,347.23],[313,-2235,346.74],[256,-2212,346.24],[194,-2220,345.84],
    [117,-2211,345.21],[56,-2234,344.51],[-15,-2230,343.66],[-63,-2230,341.92],
    [-124,-2207,338.96],[-169,-2222,336.65],[-213,-2211,334.24],[-251,-2229,332.06],
    [-301,-2226,328.13],[-336,-2232,326.55],[-376.45454545454544,-2236.3636363636365,325.54545454545456]),
  // Western ravine passes between the inhabited frontages.
  channel(2.1,[2270,1300,428.5],[2320,1314,422.3],[2378,1291,415.2],[2423,1305,409.2],
    [2488,1261,401.2],[2527,1268,396],[2602,1246,388.5],[2648,1256,384.74],
    [2682,1253,383.36],[2726,1241,378.69],[2770,1237,374.87],[2804,1240,372.78],
    [2848,1257,369.01],[2881,1296,367.54],[2920,1309,365.37],[2972,1313,364.19],
    [3015,1312,363.09],[3053,1299,362.78],[3090,1274,360.57],zbor(1240)),
  // A gentler head among the damp eastern meadows, falling more rapidly
  // on the final wooded terrace below the Bar road.
  channel(2.3,[2215,-939,393.12],[2262,-961,390.99],[2302,-1006,388.77],[2358,-991,387.38],
    [2396,-1017,386.88],[2445,-1011,386.51],[2487,-1058,386.24],[2524,-1066,385.93],
    [2572,-1103,385.48],[2625,-1092,385.11],[2660,-1122,384.62],[2710,-1124,384.03],
    [2766,-1092,378.16],[2810,-1093,371.77],[2870,-1054,362.04],[2918,-1086,353.75],
    [2982,-1071,344.21],[3016,-1045,340.54],[3052,-1069,338.03],[3114,-1054,335.64],
    [3151,-1070,334.55],zbor(-1040)),
  // Seasonal watercourse below the pass. Usually only its shingle bed
  // connects the woodland runnel to the hay meadows.
  channel(1.55,[2281,733,432.55],[2324,722,426.74],[2385,758,421.02],[2446,746,413.41],
    [2504,705,404.19],[2545,697,398.02],[2580,701,395.93],[2618,719,390.02],
    [2665,713,381.06],[2702,731,374.21],[2742,748,371.15],[2780,746,369.11],
    [2816,723,366.04],[2861,721,363.72],[2911,672,361.58],[2951,658,360.44],
    [2999,652,359.29],[3042,674,358.69],[3073,656,358.16],[3110,676,356.75],zbor(695))
];

export const hillBridges=[];
const roads=[valleyRoads[1],valleyRoads[4],[fieldLane,3.7],districtRoutes[2],
  districtRoutes[nahujRoadStart+2],districtRoutes[nahujRoadStart+3]];
// Cull both large districts and unrelated chords before computing
// intersections. The through roads extend many kilometres past the hill.
for(const [line] of hillStreams){
  let north=Infinity,south=-Infinity,east=Infinity,west=-Infinity;
  for(const [x,z] of line){
    north=Math.min(north,x);south=Math.max(south,x);
    east=Math.min(east,z);west=Math.max(west,z);
  }
  for(const [road,w] of roads)for(let i=1;i<road.length;i++){
    const [a,b]=road[i-1],[u,v]=road[i],dx=u-a,dz=v-b;
    const lo=Math.min(a,u),hi=Math.max(a,u),left=Math.min(b,v),right=Math.max(b,v);
    if(lo>south||hi<north||left>west||right<east)continue;
    for(let j=1;j<line.length;j++){
      const p=line[j-1],q=line[j];
      if((p[0]<lo&&q[0]<lo)||(p[0]>hi&&q[0]>hi)||
        (p[1]<left&&q[1]<left)||(p[1]>right&&q[1]>right))continue;
      const [x,z,y]=p,[r,s,h]=q,den=(r-x)*dz-(s-z)*dx;
      if(!den)continue;
      const t=((a-x)*dz-(b-z)*dx)/den,f=((a-x)*(s-z)-(b-z)*(r-x))/den;
      if(t>=0&&t<1&&f>=0&&f<1){
        const len=Math.hypot(dx,dz);
        hillBridges.push([a+f*dx,b+f*dz,dx/len,dz/len,w+.6,y+t*(h-y)]);
      }
    }
  }
}

// A common index for the banks, movement, and mesh refinement. The map
// and ribbons use the same six-metre stations as the wetted section.
const key=(x,z)=>Math.floor(x/32)*256+Math.floor(z/32),cells=new Map();
const fade=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
function insert(x,z,a,b,pad,entry,attr){
  for(let i=Math.floor((Math.min(x,a)-pad)/32);i<=Math.floor((Math.max(x,a)+pad)/32);i++)
    for(let j=Math.floor((Math.min(z,b)-pad)/32);j<=Math.floor((Math.max(z,b)+pad)/32);j++){
      const id=i*256+j;
      if(!cells.has(id))cells.set(id,{channels:[],roads:[]});
      cells.get(id)[attr].push(entry);
    }
}
for(const [index,[line,width]] of hillStreams.entries()){
  for(let i=1;i<line.length;i++){
    const [x,z,y]=line[i-1],[a,b,h]=line[i],dx=a-x,dz=b-z;
    insert(x,z,a,b,50,{x,z,y,dx,dz,dy:h-y,k:1/(dx*dx+dz*dz),r:width/2,index},'channels');
  }
}
for(const bridge of hillBridges){
  const [a,b,u,v]=bridge;
  insert(a-u*145,b-v*145,a+u*145,b+v*145,42,bridge,'roads');
}
function nearby(x,z){
  if(x< -480||x>3270||z< -2370||z>1430||
    (x<2080&&(z> -540||x>1530))||(x<780&&z> -1900))return;
  return cells.get(key(x,z));
}
function section(x,z,segments){
  let d=50*50,hit,t;
  for(const s of segments){
    const u=x-s.x,v=z-s.z,f=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)*s.k));
    const q=(u-f*s.dx)**2+(v-f*s.dz)**2;
    if(q<d){d=q;hit=s;t=f;}
  }
  if(!hit)return null;
  const {index,r}=hit,edge=Math.sqrt(d)-r,level=hit.y+t*hit.dy;
  const bed=edge<0?(index===3?.19:.28)*(d/(r*r)-1):.41*fade(edge/2.5)+.048*edge;
  return {edge,level,bed,index};
}
export function hillChannel(x,z){
  const cell=nearby(x,z);
  return cell?section(x,z,cell.channels):null;
}
export function hillBed(x,z,h){
  const cell=nearby(x,z);
  if(!cell)return h;
  const q=section(x,z,cell.channels);
  if(q){
    // Narrow the section between crofts. At a confluence, trim only
    // raised ground so that the bed of the larger stream is continuous.
    const {level,edge,bed,index}=q;
    const open=index===0?fade((x+330)/60):1-fade((x-2690)/58);
    const merge=index===0?1-fade((x+376)/16):fade((x-hillStreams[index][0].at(-1)[0]+20)/18);
    const cut=level+bed-h;
    h+=(cut>0?cut*(1-merge):cut)*(1-fade((edge-2)/(11+32*open)));
  }
  for(const [a,b,u,v,w,l] of cell.roads){
    const run=(x-a)*u+(z-b)*v,along=Math.abs(run);
    // The field lane and the village back lane turn immediately beyond
    // the abutment. Follow their bends with a shallow curved apron.
    const lane=a>1280&&a<1300,back=a>2770&&a<2780;
    const curve=lane?(run<0?.0011:.00065)*run*run:
      back&&run>0?.00255*run*run:0;
    const side=Math.abs((x-a)*v-(z-b)*u-curve);
    if(side>w/2+16||along>145)continue;
    // Limit the grade across the cuttings instead of blending a flat
    // landing directly into steep ground on either side.
    const slope=a<500?(run<0?.063:.056):
      a<1200&&run<0?.065:
      lane?(run<0?.078:-.055):
      back&&run>0?.071:0;
    const weight=slope?1-fade((along-(back?57:72))/(back?34:63)):1-fade((along-12)/78);
    const reach=fade((along-5)/4)*weight*(1-fade((side-w/2)/16));
    const grade=l+.62+slope*Math.max(0,along-10);
    h+=(grade-h)*reach;
  }
  // An oblique stream must remain open underneath both abutments.
  if(q&&q.edge<3)h+=Math.min(0,q.level+q.bed-h)*(1-fade((q.edge-.4)/2.6));
  return h;
}
