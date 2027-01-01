import {fieldTint} from './bereznicaPlan.js';
import {railNear} from './lembergLine.js';
import {pondClearing} from './pondFieldPlan.js';
import {inLozy,bankDistance} from './lozy.js';
import {inCzertyz,workingGlade} from './czertyz.js';
import {districtInside,districtEdge,districtClearance,villageNear} from './districtLand.js';
import {estateMargin, regionalCover, regionalPatch} from './landUse.js';
import {roadX as regionAxis} from './regionPlan.js';
import {randomStream} from './mesh.js';
import {fields,meadows,landLots} from './landPlan.js';
import {outCentres} from './outfarmPlan.js';

// Southings and westings, in metres. The inner line follows the ends of
// the strips, rising into the older woods above the farms. The outer line
// takes a separate course along the ridges beyond the valley survey.
export const valleyLimit=4900;
// Conservative central clearance for skipping distant tree queries.
export const clearCentre=1220;
const inner=[
  [-1780,-100],[-1900,-460],[-2140,-720],[-2100,-1130],[-1960,-1410],
  [-1700,-1530],[-1260,-1820],[-1090,-2110],[-740,-2240],[-400,-2160],
  [-95,-2300],[280,-2200],[540,-2050],[820,-2120],[1080,-1970],
  [1310,-2030],[1490,-1810],[1470,-1570],[1690,-1310],[1750,-1050],
  [2130,-720],[2260,-240],[2110,130],[1850,350],[1940,670],
  [1810,920],[1870,1290],[1760,1610],[1830,1930],[1690,2210],
  [1210,2300],[930,2220],[570,1850],[220,1660],[-40,1750],
  [-320,1790],[-630,1960],[-860,2230],[-1200,2180],[-1480,2060],
  [-1810,2250],[-2110,2040],[-2090,1690],[-2210,1350],[-2060,950],
  [-1950,630],[-1910,420]
];
const outer=[
  [-2740,-120],[-2790,-350],[-3130,-605],[-3040,-970],[-3160,-1240],
  [-2890,-1690],[-2590,-1900],[-2330,-2240],[-2040,-2250],[-1800,-2520],
  [-1520,-2850],[-1160,-3050],[-850,-3170],[-510,-3090],[-160,-3240],
  [190,-3200],[485,-2990],[1130,-2790],[1350,-2970],[1660,-2850],
  [1900,-2550],[2360,-2310],[2420,-2030],[2700,-1830],[2620,-1500],
  [2660,-1130],[3110,-920],[3230,-640],[3150,-390],[3250,-110],
  [3030,330],[2760,470],[2610,750],[2760,1050],[2630,1420],
  [2650,1660],[2620,1950],[2750,2370],[2450,2590],[2140,2850],
  [1740,3060],[1490,2980],[1170,3220],[790,3080],[460,2810],
  [190,2640],[-110,2780],[-440,3050],[-690,2960],[-1030,3150],
  [-1400,3190],[-1620,3070],[-2070,3170],[-2410,2950],[-2630,2640],
  [-2890,2510],[-3030,2130],[-2960,1790],[-3160,1380],[-3000,1040],
  [-3070,690],[-2860,510],[-2680,255]
];
// Interpolate the long folds, then break up the verge at two smaller
// scales. Reuse these very vertices for the maps, the turf and the walk.
function trace(stations) {
  const points=[];
  for(let i=0;i<stations.length;i++) {
    const at=k=>stations[(i+k+stations.length)%stations.length];
    const a=at(-1),b=at(0),c=at(1),d=at(2);
    const n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/16);
    for(let j=0;j<n;j++) {
      const t=j/n;
      const [x,z]=[0,1].map(k=>{
        const u=(c[k]-a[k])/2,v=(d[k]-b[k])/2;
        return b[k]+(c[k]-b[k])*t*t*(3-2*t)+t*(1-t)*(u*(1-t)-v*t);
      });
      points.push([x+27*Math.sin(z/53+x/110)+8*Math.cos(z/14-x/26),
        z+31*Math.sin(x/61-z/104)+9*Math.sin(x/16+z/25)]);
    }
  }
  return points;
}
export const treeLine=trace(inner),boundary=trace(outer.map(([x,z])=>[x*1.054,z*1.054]));

// Bucket the segments by westing so a trunk collision needs only a
// handful of ray crossings, even where the wood turns back on itself.
function contour(points) {
  const rows=new Map();
  const segments=points.map(([x,z],i)=>{
    const [u,v]=points[(i+1)%points.length],dx=u-x,dz=v-z;
    const s={x,z,v,dx,dz,len:dx*dx+dz*dz};
    for(let j=Math.floor(Math.min(z,v)/64);j<=Math.floor(Math.max(z,v)/64);j++) {
      if(!rows.has(j)) rows.set(j,[]);
      rows.get(j).push(s);
    }
    return s;
  });
  function contains(x,z) {
    let inside=false;
    for(const s of rows.get(Math.floor(z/64))||[])
      if((s.z>z)!==(s.v>z) && x<s.x+(z-s.z)*s.dx/s.dz) inside=!inside;
    return inside;
  }
  function distance(x,z) {
    let best=Infinity;
    for(const s of segments) {
      const u=x-s.x,v=z-s.z;
      const t=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)/s.len));
      best=Math.min(best,(u-t*s.dx)**2+(v-t*s.dz)**2);
    }
    return Math.sqrt(best);
  }
  return {contains,distance};
}
const verge=contour(treeLine);
// Beyond the old timber line the valley is open on both banks.
export const eastLimit=17340, northLimit=12450, southLimit=6800;
export const insideBoundary=(x,z)=>districtInside(x,z) || (z< -13050 && railNear(x,z)?.d<=95);
// One land-use query for the floor, map, collisions and streamed stands.
// Preserve the surveyed district field sequence when opening the glade.
export const originalStand=(x,z)=>stand(x,z)===255;
function stand(x,z) {
  // Old open fields reach back from the Zbór and taper towards the
  // woods. The gap between the two village groups remains pasture.
  if(x>2370&&z> -160){
    const centre=3080+Math.max(0,z-2490)*.78;
    const flank=72*Math.sin(z/249)+41*Math.cos(z/119);
    if(x>Math.max(2390,centre-655+flank)&&x<centre+900+flank&&
       z<4620+61*Math.sin(x/138))return 0;
  }
  if(villageNear(x,z,205)||districtClearance(x,z,4))return 0;
  if(inCzertyz(x,z))return workingGlade(x,z)?0:255;
  if(x< -3100 && x> -6700 && z> -5540 && z<950){
    if(villageNear(x,z,225))return 0;
    if(inLozy(x,z))return 255;
    const d=bankDistance(x,z);
    // Groups of alders alternate with open hay grounds on the alluvium.
    if(d<56)return d<15+5*Math.sin(z/49)&&Math.sin(x/44+z/109)>.03?177:0;
  }
  const fringe=220*Math.sin(z/430+x/280)+97*Math.sin(x/102-z/131);
  if(x< -2660+fringe||x>3400+fringe&&z> -5400+fringe ||
      z< -5150+fringe && x<Math.min(4050,(-z-5200)*.76)-1380+fringe ||
      z< -5300+fringe && x>Math.min(5750,(-z-5200)*.76+2420)+fringe){
    const forest=Math.sin(x/365+z/430)+.66*Math.cos(x/198-z/302)+.29*Math.cos(x/68+z/143);
    const ridge=x>4500&&z> -7400 || x< -3350&&z< -7200;
    const density=forest+(ridge?.73:0)+.35*Math.sin(z/1220-x/815);
    return density>.95?255:0;
  }
  if(z<=-3314)return regionalCover(x,z);
  const beyond=z< -2990?regionalCover(x,z):0;
  if(verge.contains(x,z))return beyond;
  const depth=estateMargin(x,z);
  return depth>=0?255:Math.max(beyond,depth<=-64?0:Math.floor(155*(1+depth/64)**2));
}
export const inWoods=(x,z)=>!pondClearing(x,z) && originalStand(x,z);
// All calls for one frame (including both map captions) share the measurement.
let lastX,lastZ,remaining;
export function toEdge(x,z) {
  if(x!==lastX || z!==lastZ) {
    remaining=districtEdge(x,z);
    const line=railNear(x,z);
    if(line)remaining=Math.max(remaining,95-line.d);
    lastX=x; lastZ=z;
  }
  return remaining;
}

// The survey line still defines the dense wood. Project irregular tongues
// of undergrowth into open country, with separate little stands beyond.
// Cache the probabilities so a moving horse never scans the whole contour.
const step=7,half=384,stride=2*half;
const cover=new Uint8Array(stride*stride);
function thicket(x,z,r,strength) {
  const a=x/step+half-.5,b=z/step+half-.5,d=r/step;
  for(let j=Math.max(0,Math.ceil(b-d));j<=b+d && j<stride;j++)
    for(let i=Math.max(0,Math.ceil(a-d));i<=a+d && i<stride;i++) {
      const w=1-((i-a)**2+(j-b)**2)/(d*d);
      if(w<=0) continue;
      const k=j*stride+i;
      cover[k]=Math.max(cover[k],Math.round(255*strength*w*w));
    }
}
const rand=randomStream(189512);
for(let i=0;i<treeLine.length;i++) {
  const [x,z]=treeLine[i];
  const width=54+24*Math.sin(x/129-z/91)+12*Math.sin(z/36+x/72);
  thicket(x,z,Math.max(29,width),.94);
  // The trace winds clockwise in map coordinates. Its right normal
  // points into the valley, including on the long concave stretches.
  const [a,b]=treeLine[(i+1)%treeLine.length],len=Math.hypot(a-x,b-z);
  if(!len) continue;
  const u=(z-b)/len,v=(a-x)/len;
  if(rand()<.32) {
    const reach=25+rand()*108;
    for(let j=0;j<3;j++) {
      const d=reach*(.43+j*.3),drift=(rand()-.5)*46;
      thicket(x+d*u-drift*v,z+d*v+drift*u,23+rand()*46,.25+rand()*.53);
    }
  }
  // Thin scatter between the clumps and an occasional detached copse.
  thicket(x+68*u,z+68*v,64+rand()*64,.024);
  if(rand()<.16) {
    const d=104+rand()*94;
    thicket(x+d*u,z+d*v,16+rand()*27,.14+rand()*.4);
  }
}
// Two irregular lobes of Krasny Las above the extraction track.
// The same sparse edge mask feeds streamed trees, ground and maps.
for(const [a,b,r] of [[-1180,-1790,102],[-1126,-1838,96],[-1234,-1788,77],
                         [-1288,-1840,78],[-1140,-1902,119],[-1100,-1950,96]])
  thicket(a,b,r,1.62);
// Only parcels whose bounds reach this far out can interrupt a stand.
const openGround=[...fields,...meadows]
  .filter(poly=>poly.some(([x,z])=>Math.max(Math.abs(x),Math.abs(z))>=clearCentre))
  .map(contour);
export function fringeCover(x,z) {
  if(pondClearing(x,z)||fieldTint(x,z))return 0;
  if(x< -1700&&inCzertyz(x,z))return stand(x,z);
  if(z<=-3314 || !verge.contains(x,z)) return stand(x,z);
  const i=Math.floor(x/step)+half,j=Math.floor(z/step)+half;
  if(i<0 || j<0 || i>=stride || j>=stride) return 0;
  const value=cover[j*stride+i];
  if(!value || estateMargin(x,z)<-12 || openGround.some(p=>p.contains(x,z)) ||
     outCentres.some(([a,b])=>Math.abs(a-x)<62 && Math.abs(b-z)<82) ||
     landLots.some(([a,b])=>(a-x)**2+(b-z)**2<28**2)) return 0;
  return value;
}

// A 112 m patch can straddle a bend even when its centre is in a field.
export function woodedPatch(x,z,radius) {
  if(Math.max(Math.abs(x),Math.abs(z))<clearCentre-radius) return false;
  if(z< -12400&&x>5100||x< -2280||x>3100&&z> -5800||z< -4900&&Math.abs(x-regionAxis(z))>900)return true;
  if(z+radius<=-3314)return regionalPatch(x,z,radius);
  if(z-radius<=-3314)return true;
  if(!verge.contains(x,z)) return true;
  const left=Math.max(0,Math.floor((x-radius)/step)+half);
  const right=Math.min(stride-1,Math.floor((x+radius)/step)+half);
  const start=Math.max(0,Math.floor((z-radius)/step)+half);
  const end=Math.min(stride-1,Math.floor((z+radius)/step)+half);
  for(let j=start;j<=end;j++) for(let i=left;i<=right;i++)
    if(cover[j*stride+i]) return true;
  return verge.distance(x,z)<=radius;
}

export function forestMask(size) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const g=canvas.getContext('2d',{willReadFrequently:true}),k=size/(2*valleyLimit);
  g.setTransform(k,0,0,k,size/2,size/2);
  g.beginPath();
  g.rect(-valleyLimit,-valleyLimit,2*valleyLimit,2*valleyLimit);
  g.moveTo(...treeLine[0]);
  for(const [x,z] of treeLine) g.lineTo(x,z);
  g.closePath();
  g.fill('evenodd');
  const rgba=g.getImageData(0,0,size,size).data;
  canvas.width=0;
  // Leaf litter fades into grass with the same clumps as the canopy.
  const mask=new Uint8Array(size*size);
  for(let j=0;j<size;j++) for(let i=0;i<size;i++) {
    const p=j*size+i,alpha=rgba[4*p+3];
    const x=(i+.5)/k-valleyLimit,z=(j+.5)/k-valleyLimit;
    if(pondClearing(x,z))continue;
    if(alpha===255)mask[p]=stand(x,z);
    else if(Math.max(Math.abs(x),Math.abs(z))>=clearCentre)
      mask[p]=Math.max(alpha,fringeCover(x,z));
  }
  return mask;
}

// The railway strip is narrower than the district's 450 m warning zone.
// Keep real metre readings near its edge without shading every platform.
export function warningEdge(x,z){
  const d=toEdge(x,z);
  if(d>40 && d<=640 && railNear(x,z))return Infinity;
  return d;
}
