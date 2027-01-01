// Routes share the carriage survey at bridges and road crossings. Elsewhere
// a grass ride stays out of the coach graph, including across the manège.
import {northBridle} from './northTrails.js';
import {eastDrive,eastHalt,northEastHalt,northEastDrive,northWoodDrive,eastService} from './eastPark.js';
import {lakeRide,lakeCircuit,millRoad,limeDrive,southDrive,rearGate,millWalk,parkRoads,southLane} from './parkroads.js';
import {pastureWalk,bridleCrossing} from './parkWalks.js';

const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v);
function section(path,a=path[0],b=path.at(-1)){
  const nearest=p=>path.reduce((i,q,j)=>distance(p,q)<distance(p,path[i])?j:i,0);
  const i=nearest(a),j=nearest(b);
  return i<=j?path.slice(i,j+1):path.slice(j,i+1).reverse();
}
function join(...parts){
  const line=[];
  for(const part of parts)for(const q of part){
    const p=line.at(-1);
    if(p){
      const d=distance(p,q);
      if(d<.01)continue;
      const n=Math.ceil(d/5);
      for(let i=1;i<n;i++)line.push(p.map((x,k)=>x+(q[k]-x)*i/n));
    }
    line.push(q);
  }
  return line;
}
const yard=[138,-249];
const forecourt=[yard,[128,-255],[95,-255],[86,-264],[86,-306],[94,-315],[135,-315],[141,-315]];
const school=join(forecourt,
  [[141,-355],[141,-365],[138,-368],[134,-366],[134,-358],[132,-355],[120,-355]]);
// From the northern gates follow the meadow loop to the village fork.
// Cross the mill leat by its cart bridge, then take the entire wood ride.
const millLink=parkRoads.find(([line,width])=>width>3&&distance(line[0],millWalk.at(-1))<.01)?.[0]??[millWalk.at(-1),[-423.63636,121.81818]];
const north=join([[120,-355],bridleCrossing,[-17,-355],[-34,-361],eastHalt],
  [...northBridle].reverse(),section(northEastDrive,northEastHalt,northEastDrive[0]),
  section(eastDrive,northEastDrive[0],eastDrive[0]),[...limeDrive].reverse().filter(([x])=>x<=-280),
  [[-515,-46]],section(millRoad,millRoad.at(-1),millLink.at(-1)),[...millLink].reverse(),
  [[-451,296],[-465,303]],section(lakeCircuit,[-476,312],northWoodDrive[0]),northWoodDrive,
  section(lakeCircuit,northWoodDrive.at(-1),[-476,312]),[[-465,303],[-451,296]],millLink,
  section(millRoad,millLink.at(-1),millRoad.at(-1)),section(limeDrive,limeDrive[0],eastDrive[0]),
  section(eastDrive,eastDrive[0],eastHalt),[[-34,-361],[-17,-355],bridleCrossing,[120,-355]]);
const southernGate=join([yard],rearGate,section(eastService,rearGate.at(-1),eastService[0]));
const south=join(southernGate,
  section(southLane,southLane[0],[293,-158]),
  [[298,-150],[301,-141],[318,-131],[340,-106],[351,-78],[358,-24]],pastureWalk,
  [[302,270],[287,208],[285,156]],section(southDrive,[275,141],southDrive[0]),
  [...southernGate].reverse());
// Ride out through the manège and the open paddock gates, and return
// by the southern stable gate without ever doubling back at the yard.
const greatLake=join(school,section(north,north[0],eastHalt),
  section(eastDrive,eastHalt,eastDrive[0]),lakeRide,[...southernGate].reverse());
// Two tangent circles with opposite flexion and a straight entry and exit.
const figures=[[120,-355],[93,-355]];
for(const side of [-1,1])for(let i=1;i<=32;i++){
  const a=i*Math.PI/16;
  figures.push([93-12*Math.sin(a),-355+side*12*(1-Math.cos(a))]);
}
figures.push([60,-355]);
// The outer grass exercise track leaves both turnout gates clear.
export const paddockRound=join([[60,-355],[62,-359],[64,-365],[64,-414],
  [62,-420],[58,-424],[52,-426],[14,-426],[9,-424],[5,-420],[4,-415],
  [4,-391],[6,-385],[10,-382],[22,-377],[33,-367],[42,-352],
  [48,-337],[48,-292],[49,-286],[54,-282],[62,-282],[67,-285],
  [69,-291],[69,-344],[68,-349],[65,-353],[60,-355]]);
export const ridingPaths=[school,north,south,join(figures),paddockRound,greatLake];

// Only test short segments in the relevant 32 m cell when planting trees.
const cells=new Map();
for(const path of ridingPaths)for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],a=u-x,b=v-z;
  const segment={x,z,a,b,inv:1/(a*a+b*b)};
  for(let j=Math.floor((Math.min(x,u)-5)/32);j<=Math.floor((Math.max(x,u)+5)/32);j++)
    for(let k=Math.floor((Math.min(z,v)-5)/32);k<=Math.floor((Math.max(z,v)+5)/32);k++){
      const key=j*4096+k;
      if(!cells.has(key))cells.set(key,[]);
      cells.get(key).push(segment);
    }
}
export function nearRide(x,z,r=3){
  const bucket=cells.get(Math.floor(x/32)*4096+Math.floor(z/32));
  if(!bucket)return false;
  for(const s of bucket){
    const a=x-s.x,b=z-s.z,t=Math.max(0,Math.min(1,(a*s.a+b*s.b)*s.inv));
    if((a-s.a*t)**2+(b-s.b*t)**2<r*r)return true;
  }
  return false;
}

// Skip distant road sections without projecting their vertices on each pan.
export const rideSections=[];
ridingPaths.forEach((line,index)=>{
  for(let i=0;i<line.length-1;i+=24){
    const points=line.slice(i,i+25),[x,z]=points[points.length>>1];
    let r=0;
    for(const [u,v] of points)r=Math.max(r,Math.abs(x-u),Math.abs(z-v));
    rideSections.push({points,x,z,r:r+6,index});
  }
});
