import {holdingAt} from './holdingCover.js';
import {fieldTint} from './bereznicaPlan.js';
import {railNear} from './lembergLine.js';
import {pondClearing} from './pondFieldPlan.js';
import {inLozy,bankDistance} from './lozy.js';
import {inCzertyz,workingGlade} from './czertyz.js';
import {districtInside,districtEdge,districtClearance,villageNear} from './districtLand.js';
import {estateMargin, regionalCover, regionalPatch} from './landUse.js';
import {roadX as regionAxis} from './regionPlan.js';

import {fields,meadows,landLots} from './landPlan.js';
import {outCentres} from './outfarmPlan.js';

// Southings and westings in metres. Retain the former survey outlines
// for atlas framing, stable field placement and regression measurements.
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
function contour(points,pad=5) {
  const rows=new Map();
  points.forEach(([x,z],i)=>{
    const [u,v]=points[(i+1)%points.length],dx=u-x,dz=v-z;
    const s={x,z,v,dx,dz,len:dx*dx+dz*dz};
    for(let j=Math.floor((Math.min(z,v)-pad)/64);j<=Math.floor((Math.max(z,v)+pad)/64);j++) {
      if(!rows.has(j)) rows.set(j,[]);
      rows.get(j).push(s);
    }
  });
  function contains(x,z) {
    let inside=false;
    for(const s of rows.get(Math.floor(z/64))||[]){
      const a=x-s.x,b=z-s.z,t=Math.max(0,Math.min(1,(a*s.dx+b*s.dz)/(s.len||1)));
      if(pad && (a-t*s.dx)**2+(b-t*s.dz)**2<=pad*pad)return true;
      if((s.z>z)!==(s.v>z) && x<s.x+(z-s.z)*s.dx/s.dz) inside=!inside;
    }
    return inside;
  }
  return {contains};
}
// Beyond the old timber line the valley is open on both banks.
export const eastLimit=17340, northLimit=12450, southLimit=6800;
export const insideBoundary=(x,z)=>districtInside(x,z) || (z< -13050 && railNear(x,z)?.d<=95);
// One land-use query for the floor, map, collisions and streamed stands.
// The district parcel generator consumes a shared random stream. Its
// historic eligibility test must remain stable or distant orchards and
// homesteads move. No tree, map pixel or collision uses this outline.
const parcelLimit=contour(treeLine,0);
export const originalStand=(x,z)=>stand(x,z,true)===255;
function stand(x,z,parcel=false) {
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
  const remote=z< -2990?regionalCover(x,z):0;
  if(parcel)return !parcelLimit.contains(x,z)&&estateMargin(x,z)>=0?255:remote;
  return Math.max(remote,localCover(x,z));
}
export const inWoods=(x,z)=>fringeCover(x,z)===255;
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

// Interpretive compartments between the surveyed Czertyż sections and
// the Zbór valley. See Spezialkarte 8 XXVIII–XXIX (1880) and SGKP VI
// (1885), Nahujowice, pp. 880–882. The adjoining holdings had 1,725
// morgs of government forest and only two of peasant forest. Keep broad
// continuous blocks above the strips and leave whole valleys open.
// [south, west, half-width, half-length, southward drift per metre west]
const lots=[
  // Górny Las and a detached wood above the northern tenancies.
  [-1940,-105,183,395,-.31],[-2040,289,116,267,-.38],[-2500,574,218,302,.12],
  // The head of the Krasny Las extraction track and Hryniowiec.
  [-1195,-1845,138,217,.39],[-1470,-2150,264,462,.59],
  [-1740,-2510,323,572,.23],[-2070,-1640,252,488,-.34],
  // Keep coppice on the high shoulders above Wólka and Bereźnica.
  // The worked slopes interrupt these stands at each surveyed headland.
  [-1140,2700,472,786,.23],[72,2790,369,664,-.31],
  [1250,2530,408,910,.45],[1206,1450,264,610,-.21],
  [2320,-2430,395,891,-.39],[-1380,-2780,261,492,.38],
  [-1630,1470,330,642,.38],[-2310,1750,246,544,-.59],
  [2075,-879,402,890,.5],[-1360,-1420,279,622,-.46],
  // Western divide, the forest ride and its separate coppice cut.
  [-2400,2530,476,904,-.54],[-1810,2730,332,829,-.29],
  [-1510,2120,234,367,-.67],[-552,2650,328,956,-.13],
  [-694,2140,193,467,-.37],[584,2790,349,823,.18],
  [802,2010,242,447,-.51],[319,1860,136,295,.24],
  // Shoulder above the upper village. The Zbór meadows interrupt it.
  [1910,2020,536,1480,-.27],[2230,1510,282,608,.49],
  [1680,1045,278,686,.29],[2030,191,181,391,-.48],
  // Southern folds, with an open saddle before the east road.
  [2560,-1810,716,1490,-.46],[1910,-1620,328,639,-.39],
  [2990,-930,423,849,.15],[165,-2650,237,570,.12],
  [-751,-2890,265,549,.31],[-1038,-2410,144,230,.53],
  [1258,-2840,353,642,-.38],[1510,-2090,145,342,-.47]
];
const rows=new Map();
for(const lot of lots){
  const z=lot[1],r=lot[3]+104;
  for(let j=(z-r)>>7;j<=((z+r)>>7);j++){
    if(!rows.has(j))rows.set(j,[]);
    rows.get(j).push(lot);
  }
}
const empty=[];
const openGround=[...fields,...meadows]
  .filter(poly=>poly.some(([x,z])=>Math.max(Math.abs(x),Math.abs(z))>=clearCentre))
  .map(poly=>contour(poly));
function localCover(x,z){
  if(Math.max(Math.abs(x),Math.abs(z))<clearCentre)return 0;
  // Displace both axes before testing the tract, so regeneration follows
  // the same ragged boundaries as the high wood. No estate-wide setback.
  const u=x+44*Math.sin(z/104+x/175)+21*Math.cos(x/53-z/41)+8*Math.sin(z/13);
  const v=z+33*Math.sin(x/87-z/151)+16*Math.cos(x/38+z/29)+7*Math.sin(x/11);
  let depth=-Infinity;
  for(const [a,b,r,h,drift] of rows.get(z>>7)||empty){
    const dz=v-b,dx=u-a-drift*dz;
    if(Math.abs(dz)>h+48||Math.abs(dx)>r+48)continue;
    depth=Math.max(depth,(1-(dx/r)**2-(dz/h)**2)*Math.min(r,h)*.5);
  }
  if(depth<=-48)return 0;
  // Headlands behind Słoboda and the strip fields along the lower Zbór.
  if(x<3100&&x>2267&&x>2310+43*Math.sin(z/155)&&z> -1150+45*Math.cos(x/97)&&z<1040+80*Math.sin(x/183))return 0;
  // Preserve the cultivated bays and farmyards. The old estate margin
  // only bounds the northern strips, never the extent of the forest.
  if((x< -2220&&Math.abs(z)<1330&&estateMargin(x,z)<0)||
     openGround.some(p=>p.contains(x,z))||
     outCentres.some(([a,b])=>Math.abs(a-x)<62&&Math.abs(b-z)<82)||
     landLots.some(([a,b])=>(x-a)**2+(z-b)**2<28**2))return 0;
  // End the local spurs before the eastern sheet takes over.
  depth=Math.min(depth,z+3230+29*Math.sin(x/105));
  return depth>=0?255:Math.floor(178*(1+depth/48)**2);
}
import {courtClear} from './farmCourtsPlan.js';
export function fringeCover(x,z){
  if(courtClear(x,z))return 0;
  return pondClearing(x,z)||fieldTint(x,z)||holdingAt(x,z)?0:stand(x,z);
}

// Conservative bounds include displacement, saplings and the patch corners.
export function woodedPatch(x,z,radius) {
  if(Math.max(Math.abs(x),Math.abs(z))<clearCentre-radius)return false;
  if(z< -12400&&x>5100||x-radius< -2340||x+radius>3080&&z+radius> -5800||z< -4900&&Math.abs(x-regionAxis(z))>900)return true;
  if(z+radius<=-3314)return regionalPatch(x,z,radius);
  if(z-radius<=-2990||x-radius< -1700&&z-radius< -740)return true;
  return lots.some(([a,b,r,h,d])=>Math.abs(z-b)<=h+104+radius &&
    Math.abs(x-a)<=r+121+radius+Math.abs(d)*(h+48));
}

export function forestMask(size) {
  const step=2*valleyLimit/size,mask=new Uint8Array(size*size);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=(i+.5)*step-valleyLimit,z=(j+.5)*step-valleyLimit;
    if(Math.max(Math.abs(x),Math.abs(z))>=clearCentre)mask[j*size+i]=fringeCover(x,z);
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
