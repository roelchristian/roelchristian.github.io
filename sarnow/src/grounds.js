import {growthHomes,growthLots,growthRoads} from './villageGrowthPlan.js';
import {worksBuildings,worksLots,worksRoads} from './economyWorksPlan.js';
import {medRoads} from './medPlan.js';
import {courtOval} from './palaceThresholds.js';
import {spur} from './waterPlan.js';
import {roseApproach,rosePoint,roseAxis,roseWidth,roseGate} from './roseWalk.js';
import {allParkSeats as parkSeats} from './parkSeats.js';
import {rails,crossing} from './burialPlan.js';
import {keeper,skiff} from './longPond.js';
import {valleyRoads} from './valleyPlan.js';
import {edgeLots,edgeFences,edgeRoads,yards} from './villageEdgesPlan.js';
import {landLots,landFences,landRoads} from './landPlan.js';
import {outLots,outFences,outRoads,outCourts} from './outfarmPlan.js';
import {islandWalk} from './island.js';
// Plate XVIII, 1895. East is -z, south is +x. The plate's 50 m scale
// is 178 units long on the 1345 × 1740 reference sheet.
const fromPlate=([u,v])=>[(v-840)/3.56,(761-u)/3.56];
const paths=[];
function road(width,points,round=true) {
  walk(width,points.map(fromPlate),round);
}
function walk(width,path,round=false) {
  if(round) for(let k=0;k<3;k++) {
    const next=[path[0]];
    for(let i=1;i<path.length;i++) {
      const [x,z]=path[i-1],[a,b]=path[i];
      next.push([.75*x+.25*a,.75*z+.25*b],[.25*x+.75*a,.25*z+.75*b]);
    }
    next.push(path.at(-1));path=next;
  }
  paths.push([path,width]);
  return path;
}
function oval(x,z,rx,rz,width) {
  paths.push([Array.from({length:65},(_,i)=>[x+rx*Math.cos(i*Math.PI/32),z+rz*Math.sin(i*Math.PI/32)]),width]);
}
// Carriage approach, turning circles and the branch across the north lawn.
// Ease the turn into the court over the whole sweep. The upper fork,
// now clear of the coal lane, leaves the gate piers and oval in place.
const approachSweep=walk(6,[serviceTurn,...[[1354,596],[1336,685],[1286,760],
  [1235,809],[1174,840],[1068,840],[999.52,840]].map(fromPlate)],true);
export const stableApproach=stableLane(approachSweep.find(([x])=>x>=-72));
oval(0,courtOval.z,courtOval.rx,courtOval.rz,courtOval.width);
road(3.6,[[870,840],[858,840]]);

import {seeSite as house,seePoint as toHill} from './parkroads.js';
export {house,toHill};
const c=Math.cos(house.angle),s=Math.sin(house.angle);

export const fromHill=(x,z)=>[(x-house.x)*c+(z-house.z)*s,(z-house.z)*c-(x-house.x)*s];

// Clear half-widths allow for the walker and the folded leaves. The
// portico wall is at v=-6.4, 40 cm beyond the vestibule plan line.
export const seeDoors=[[16.4,0,1,.72],[3.6,0,-1,.64],[3.6,-3.32,-1,.64],
  [3.6,3.32,-1,.64],[20.8,-7.42,1,.31]]
  .map(([east,south,side,clear])=>({see:true,east,south,side,clear,v:east===16.4?-6.4:10.4-east}));
export function seeSill(u,v,reach=1.05) {
  for(const door of seeDoors)
    if(Math.abs(u-door.south)<door.clear && Math.abs(v-door.v)<reach) return door;
  return null;
}

// Seehaus, XVIII and XLI. Local u follows the front towards the south.
// Measure d outwards from the house centre through the east loggia.
const east=(u,d)=>toHill(u,-d);
const centre=29.6, radius=9.75, straight=3, width=4.5;
const north=-straight-radius;
const arc=(u,d,r,start,end,n)=>Array.from({length:n+1},(_,i)=>{
  const a=start+(end-start)*i/n;
  return east(u+r*Math.cos(a),d+r*Math.sin(a));
});
function sweep(r) {
  const half=Math.PI/2;
  return [...arc(straight,centre,r,-half,half,40),
          ...arc(-straight,centre,r,half,3*half,40),east(straight,centre-r)];
}
// Ease the branch into the northern tangent. The short return eases
// the opposite turn for a carriage leaving the house.
// One fork north of the stable turning, clear of the carriage sweep.
const branch=[seeTurn,[-138,-164],[-153,-146],...[[1240,245],[981,162]].map(fromPlate),
  [-175,8],[-161,54],east(-12.75,81),east(north,56),east(north,49.1),east(north,centre)];
export const seeBranch=walk(width,branch,true);
// The return arc and northern pleasure drive share a single surveyed
// station. Restore it on the straight after rounding the approach.
const seeJoin=east(north,49.1);
seeBranch.splice(seeBranch.findIndex(([,z])=>z>seeJoin[1]),0,seeJoin);
const returnArc=walk(width,arc(-straight,centre+2*radius,radius,Math.PI,1.5*Math.PI,24));
const arrivalOval=walk(width,sweep(radius));
export const guestHalt=east(0,centre-radius);
// Approach from the north, stop in front of the loggia, then round
// the southern end of the oval and leave by the short return curve.
export const guestSweep=[...arrivalOval.slice(62,82),guestHalt,...arrivalOval.slice(0,41),
  ...returnArc.slice(0,-1).reverse()];
const apron=[[-5.4,10.4],[5.4,10.4],[6.8,14.2],[10,18],[11.5,22],
             [-11.5,22],[-10,18],[-6.8,14.2]].map(([u,d])=>east(u,d));
// Close the sliver of ground where the two carriage tracks meet.
const throat=[east(north,centre),east(north,centre+2*radius),east(-straight,centre+radius)];
export const forecourt=[sweep(radius+width/2),apron,throat];
export const turf=Array.from({length:81},(_,i)=>{
  const a=i*Math.PI/40;
  return east(10.5*Math.cos(a),centre+7.5*Math.sin(a));
});
walk(2.02,[east(-7.42,11.05),east(-7.42,12.83),east(-6.15,14.07),east(-5.18,15.4)]);
// The nursery is served from the Seehaus branch, clear of the orangery.
const coalTurn=seeBranch.reduce((p,q)=>Math.abs(q[1]+62)<Math.abs(p[1]+62)?q:p);
export const coalLane=walk(3.5,[coalTurn,[-200,-47],[-214,-33],[-219.25,-22],[-219.25,-12]],true);
walk(2.24,[[-219.25,-12],[-219.25,3.5],[-219.25,12]]);
walk(1.58,[[-222,3.5],[-219.25,3.5],[-217.5,3.5]]);
walk(1.58,[[-226,3.5],[-228.1,3.5],[-228.1,12],[-224.1,12]]);
walk(2,[[-228.1,12],[-224.1,12],[-219.25,12],[-212.8,12],[-204,12]]);
walk(1.68,[[-224.1,12],[-224.1,18.66]]);
walk(1.6,[[-205.5,3.5],[-204,3.5],[-204,12]]);
walk(1.6,[[-224.1,33.35],[-224.1,39.75]]);
walk(1.6,[[-225.6,39.75],[-225.6,61.75],[-225.6,83.2],[-225.6,85.39]]);
walk(1.6,[[-218.6,27.5],[-212.8,27.5]]);
walk(1.6,[[-229.6,27.5],[-233.7,27.5],[-241.76,27.5]]);
walk(1.08,[[-233.7,27.5],[-233.7,32.95]]);
walk(1.55,[[-241.76,27.5],[-241.76,37],[-241.76,63],[-241.76,85.39],[-225.6,85.39],[-212.8,85.39]]);
walk(1.5,[[-232.75,39.75],[-225.6,39.75],[-224.1,39.75],[-218.8,39.75],[-212.8,39.75]]);
walk(1.5,[[-232.75,61.75],[-225.6,61.75],[-218.8,61.75],[-212.8,61.75]]);
for(const x of [-232.75,-218.8]) {
  walk(1.4,[[x,39.75],[x,41.75]]);
  walk(1.4,[[x,59.75],[x,61.75],[x,63.75]]);
  walk(1.4,[[x,81.75],[x,85.39]]);
}
walk(1.6,[[-212.8,12],[-212.8,27.5],[-212.8,39.75],[-212.8,61.75],[-212.8,85.39]]);
// The barrow route crosses the drive at grade. Keep the glazed doors
// clear and follow the old north stair to the flower garden.
walk(1.85,[[-204,12],[-188,16],[-173,19],[-148,13],[-120,16],[-98.3,24]],true);
export const palmAxis=60;
export const gardenFlags=[[-98.3,24],[-88.5,24],[-78.9,24],[-63,24]];
export const galleryPaving=[];
function paved(width,line) {
  walk(width,line);
  galleryPaving.push(paths.at(-1));
}
paved(2,gardenFlags);
paved(2.2,[[-88.5,24],[-88.5,26.96]]);
paved(2,[[-63.7,12],[-63,24]]);
walk(1.6,[[-98.3,24],[-98.3,60],[-98.3,96],[-88.5,96],[-78.9,96],[-63,96]]);
paved(2.2,[[-88.5,93.04],[-88.5,96]]);
export const palmWalkWidth=2.6;
export function palmWalkX(z) {
  const t=Math.max(0,Math.min(1,(Math.abs(z-palmAxis)-9.57)/2.1));
  return -75.1-3.8*t*t*(3-2*t);
}
const frontage=[24,28,42.2,...Array.from({length:9},(_,i)=>48.33+2.1*i/8),54.6];
paved(palmWalkWidth,[...frontage,60,...frontage.slice().reverse().map(z=>120-z)]
  .map(z=>[palmWalkX(z),z]));
for(const x of [-63,-51.5])walk(1.85,[24,25,42.2,60,77.8,95,96].map(z=>[x,z]));
for(const z of [25,42.2,60,77.8,95])walk(z===60?2.35:1.8,[[-49,z],[-51.5,z],[-63,z],[palmWalkX(z),z]]);
// The transverse walk returns to the parterre at both ends.
import {northPaths,northWicket} from './northWalk.js';
paths.push(...northPaths);
walk(1.6,[[-35,12],[-32,12],[-29,14.05],[-18,14.05],[-9,17.2],
  [9,17.2],[18,14.05],[32.6,14.05],[35.55,14.05],[35.55,18.8]],true);
// The former Seehaus terrace is now a lime lawn. Two gently curving
// walks connect the west end of the glasshouses and the guest loggia.
const glassExit=[-88.5,96], limeFork=[-111,111], guestFork=[-104,162];
const limeWalk=walk(2.25,[glassExit,[-103,97],[-108,102],limeFork],true);
const guestWalk=walk(2.25,[limeFork,[-113,130],[-108,144],guestFork],true);
walk(2.25,[guestFork,toHill(32,12.8),toHill(25.5,12.8),toHill(8,14.08),toHill(0,13.82),toHill(-13.3,13.82)]);
const limeOval=walk(1.8,Array.from({length:49},(_,i)=>[-130+19*Math.cos(i*Math.PI/24),111+15*Math.sin(i*Math.PI/24)]));
for(const line of [limeWalk,guestWalk,limeOval])throughWalks.add(line);
// The lake lawn reaches the foot of the centre steps. Join the two
// flanking walks across the frontage, between the borders and the roses.
// Both the loggia and island gallery now overlook continuous grass.
const end=toHill(29,19.1),northEnd=toHill(-29,19.1);
walk(2.25,[[0,17],[0,19.1]].map(p=>toHill(...p)));
walk(2.1,[toHill(29,12.8),end]);
const northLeg=walk(2.1,[lowerWalk[0],toHill(-38,28),toHill(-35,20),northEnd],true);
const promenade=walk(2.8,[northEnd,toHill(0,19.1),end]);
// Width alone would invite a coach through the glasshouse or across the lake lawn.
export const privateWalks=new Set([promenade,...[...galleryPaving,...northPaths].map(([line])=>line)]);
const lawnLeg=walk(2.1,[end,toHill(40,19.1),[-89,188],[-74,180]],true);
// The breakfast terrace opens off the south steps. A narrower spur
// bends round the roses to the quiet seat at the northern end.
walk(1.55,[[29,12.8],[30.85,10.75],[30.85,8.25]].map(p=>toHill(...p)),true);
walk(1.5,[northEnd,toHill(-28.9,15.7),toHill(-30,13.25),toHill(-31.4,12.3)],true);
for(const line of [northLeg,promenade,lawnLeg]) throughWalks.add(line);
export const gardenLink=walk(2.05,[glassExit,[-70,100],[-49,104]],true);
walk(2.05,[guestFork,[-90,164],[-74,180]],true);
walk(2.05,[[-74,180],[-61,185],[-49,192],grottoWalk[0]],true);
// Plate XLV, metres. The rose walk runs through the south gate to an
// eight-metre gravel square, then on to the lower walk and deer park.
import {farmRoads,farmWalls,farmCourts,farmBend} from './farmPlan.js';
export const gravelCourts=[
  [75.4,-26.6,5.8,14],[75.4,-55,5.8,19],[89.125,-50.5,7,4.3],[-219.25,-12,12,11],[61,124,12,6],[143.6,-115.5,24.7,80],[166,-132.5,18.5,48.5],...farmCourts,...outCourts
];
export const limeSeat=[56,122.5,56,125.5];
export const rectoryHedges=[
  [82.6,97,82.6,117],[99.4,97,99.4,117],
  [82.6,97,89.75,97],[92.25,97,99.4,97],
  [82.6,117,89.75,117],[92.25,117,99.4,117]
];
// The church and the private lawn are both reached without crossing the turf.
walk(roseWidth,[[49,42],[76,42]]);
const roseSpine=walk(roseWidth,[...roseApproach,[roseAxis,65]]);
walk(2,[[61,65],[61,68],[61,98]]);
walk(1.8,[[49,68],[61,68],[72,68],[85,58]]);
walk(2,[[61,98],[56,100],[51,104],[50,114],[51,123],[53,128],[56,130],[61,129],[67,130],[69,127],[69,121],[69,111],[67,103],[61,98]],true);
walk(2,[[61,121.6],[61,129],[58,155],[53,172],[48,189]]);
walk(1.6,[[55.25,107.5],[55.25,104],[51,104]]);
walk(1.8,[rosePoint(6.4),[72,9],[80,13],[85,19],[85,34]],true);
walk(1.6,[[79,26.5],[85,26.5]]);
walk(1.6,[[91,99.5],[91,97],[96,77],[100.4,46],[95,24],[90,8],[100,-14.7],[100,-50.5]],true);
walk(1.8,[[85,58],[92,59],[99,59],[105,62],fromPlate([558,1298])],true);
const sacristyWalk=walk(1.65,[[91,114.5],[91,117],[86,123],[78,125],[69,121]]);
walk(1.75,[[78,125],[86,130],[102,129],[108,136],fromPlate([231,1257])],true);
// The gravel oval around the breakfast table connects all four approaches.
walk(1.55,Array.from({length:41},(_,i)=>[85+8.6*Math.cos(i*Math.PI/20),46+11.5*Math.sin(i*Math.PI/20)]));
// Office side
// Office, stable lane, annexe wicket and cask slide. Both crossings are open.
// The yard turn follows the relocated riding and carriage ranges.
// Keep the centreline common to the ground, the plate and the walk test.
// Keep a tangent beyond the stable gate when the coach rounds the fork.
const yardRoad=[[0,-75],[127,-75]];
for(let j=0;j<=8;j++) {
  const a=j*Math.PI/16;
  yardRoad.push([142+11*Math.sin(a),-86+11*Math.cos(a)]);
}
yardRoad.push([153,-157]);
walk(4.5,yardRoad);
export const cartRoad=[...yardRoad,...orchardRoad.slice(1),...farmBend.slice(1)];
// Keep coaches on the east side of the railings. The service gate and
// tradesmen’s walk lead past the pantry to the covered kitchen passage.
walk(3.5,[[101,-75],[101,-100],[102,-104],[106.8,-106],[106.8,-134]],true);
// Short lead from the stable lane, through the southern opening in the paddock rails.
walk(2,[[94,-75],[94,-98],[94,-103],[89,-103]],true);
// The former garden-side exit now opens into the flower gallery.
// Turn off at the pantry gate instead of paving under the gallery floor.
walk(2,[[55.14,-61.5],[55.14,-66.6],[75.4,-66.6],[75.4,-26.7]]);
walk(2,[[75.4,-75],[75.4,-66.6]]);
walk(1.95,[[75.4,-26.7],[81.48,-26.7]]);
walk(2,[[62.5,-36.55],[72,-37],[81.48,-37.45]]);
walk(1.7,[[87.26,-18.48],[87.26,-18],[96.1,-18],[96.1,-33],[95.52,-33]]);
walk(1.7,[[96.1,-33],[96.1,-50.5],[91.125,-50.5]]);
walk(1.95,[[75.4,-50.5],[87.125,-50.5],[91.125,-50.5],[91.125,-47.52]]);
walk(1.95,[[87.125,-50.5],[87.125,-53.48]]);
walk(1.75,[[107.52,-59],[108.7,-59],[108.7,-50.5],[108.7,-44.5],[116.3,-44.5],[116.3,-52.9]]);
walk(1.7,[[96.1,-50.5],[108.7,-50.5]]);
walk(1.95,[[87,-75],[87,-66.7],[108.7,-66.7],[108.7,-59]]);
walk(4.6,[[153,-105],[191.4,-105]]);
// Short branch to the open pavilion from the walk just above the jetty.
walk(1.65,[[0,303],[5,304],[9.5,306],[13,310],[14,313],[14,315]],true);
import {pleasureRoads,passingBays,stableLane,lowerWalk,throughWalks,parkRoads,limeDrive,orchardRoad,seeTurn,serviceTurn,grottoWalk} from './parkroads.js';
import {approachRoads,coachTurn} from './approach.js';
import {millPaths,millFences} from './mill.js';
import {highRoad,highBridge,villageRoads,churchRoads,churchLots,churchFences,latinWalls} from './villagePlan.js';
import {houseLots,houseFences,housePaths} from './houses.js';
import {civicLots,civicFences,civicPaths} from './civic.js';
export const villageLots=[...churchLots,...houseLots,...civicLots,...edgeLots,...growthLots,...worksLots,...outLots,...landLots,keeper,skiff];
export const fences=[...rails,...millFences,...churchFences,...houseFences,...civicFences,...edgeFences,...outFences,...landFences];
// Paths are narrower than the carriage threshold and join the old
// grotto and lakeside walking circuits at their surveyed forks.
for(const side of [-1,1]) {
  walk(2.25,[25,42,42.2,60,68,77.8,95,101,104].map(z=>[49*side,z]));
  walk(2,[[0,101],[43*side,101],[49*side,101]]);
  walk(2,[[49*side,104],[41*side,106.5],[41*side,145],[0,145]]);
  walk(2,[[0,106.5],[41*side,106.5]]);
  // Between the clipped mitres and the loggia bases, follow the diagonal
  // rather than running the old straight walk beneath the masonry.
  walk(1.9,[[0,17.2],[18*side,14.05],[35*side,14.05],[41*side,18.3],
    [45.7*side,22.3],[49*side,25]]);
  walk(1.8,[[53*side,24.45],[53*side,25]]);
  if(side===1) walk(1.8,[[49,25],[53,25],[56,25],[61,25]]);
}

walk(2.1,[[41,145],[44,166],[48,189]],true);
walk(2.1,[[48,189],[44,203],[35,216],[32.73,216.36]],true);
walk(2.05,[[-41,145],[-46,166],[-47,190],grottoWalk[0]],true);
export const roads=paths.concat(parkRoads,farmRoads,approachRoads,millPaths,villageRoads,churchRoads,housePaths,civicPaths,
  valleyRoads,outRoads,edgeRoads,growthRoads,worksRoads,landRoads,[[crossing,.92],[spur,2.36]],medRoads);

import {designate,parkCode} from './parkSurface.js';
const dressed=new Set([...galleryPaving,...northPaths].map(([line])=>line));
for(const [line,w] of paths) {
  const [x,z]=line[0];
  if(dressed.has(line) || w===roseWidth && (x===49 || line[0]===roseApproach[0])) designate(line,'flags');
  else if(privateWalks.has(line)) designate(line,'garden');
  else if(line===coalLane || line===yardRoad) designate(line,'setts',true);
  else if(w>=3) designate(line,w>=4.5?'estate':'stone',true);
  else if(line===sacristyWalk || (x< -68 && x> -99 && z<84 && z>=-12) || (x>=44 && z<0)) designate(line,'brick');
  else designate(line,'garden');
}
for(const [line,w] of parkRoads) {
  if(line===limeDrive) designate(line,'estate',true);
  else if(passingBays.has(line)) designate(line,'stone');
  else if(pleasureRoads.has(line) || line===stableApproach || line===orchardRoad) designate(line,'stone',true);
  else if(w<2.5) designate(line,'garden');
}

// Buildings are centre, overall size in X and Z, eaves and number of bays.
export const buildings=[
  ['gardener',-224.1,26,11,14,5.2,4],
  ['stove',-211.5,2,12,15,4.4,4],
  ['store',-224,3.5,4,5.6,3.3,2],
  ['kitchen',88.5,-33,13,28,5.05,7],
  ['annexe',96,-59,22,10,6.85,5],
  ['office',111.7,-93.3,7,19,4.55,5],
  ['shed',112.3,-123.8,5.4,20.5,3.6,4],
  ['stable',126,-94.2,14,22,4.25,3],
  ['carriage',126,-131.5,14,44,4.85,5],
  ['stable',198,-64.4,35,14.5,4.55,5],
  ['harness',187,-92,17.6,16,4.1,3],
  ['coach',184,-135,19,44,4.9,3]
];
export const housesUnderGlass=[];
for(const x of [-232.75,-218.8]) for(const z of [50.75,72.75]) housesUnderGlass.push([x,z,7,18]);

// Walls are split at doors and wickets. Omit tiny decorative piers from the plan.
export const walls=[...farmWalls,...latinWalls];
function wall(x,z,u,v,height,style='brick') {walls.push([x,z,u,v,height,style]);}
// The four openings on XLV. The unit vector (u,v) runs along the wall.
// A positive turn opens towards its left normal, into the garden.
export const wickets=[
  [52.5,42,0,1,-1,1],[69.5,42,0,1,1,1],
  [61,roseGate,1,0,1,1.4],[61,65,1,0,-1,1.4]
].map(([x,z,u,v,turn,gap])=>{
  const half=u?8.5:23;
  const post=s=>[x+s*u,z+s*v];
  wall(...post(u?-half:roseGate-z),...post(-gap),1.88,'rose');
  wall(...post(gap),...post(half),1.88,'rose');
  return {x,z,u,v,turn,gap,hinge:gap-.31};
});
export const wicketLeaves=wickets.flatMap(({x,z,u,v,turn,hinge},i)=>
  [-1,1].map(side=>({x:x+side*u*hinge,z:z+side*v*hinge,dx:-side*u,dz:-side*v,
    swing:-side*turn,span:hinge,index:i})));
for(const sign of [-1,1]) {
  wall(sign*4.1,-70.2,sign*52,-70.2,1.55,'iron');
  if(sign<0) {
    const {x,z,gap}=northWicket;
    wall(x,-70.2,x,z-gap/2,1.55,'iron');
    wall(x,z+gap/2,x,-61,1.55,'iron');
  } else wall(sign*52,-70.2,sign*52,-61,1.55,'iron');
}
// The office and cart shed sit in a walled recess beside the new gate.
// Leave the lane clear from the entrance to the woodpile behind the shed.
wall(97,-81.5,97,-107.9,1.85);
wall(97,-107.9,104,-107.9,1.85);
wall(104,-107.9,104,-142,1.85);
wall(104,-142,115,-142,1.85);
wall(105,-80,114,-80,1.6,'iron');
wall(117,-79,117,-156,1.9);
// The long kitchen wall screens deliveries. Two pedestrian openings
// line up with the serving doors and leave the dry passage uninterrupted.
// Return the screen to the masonry between the first two windows.
// The pavilion itself closes the west side of the kitchen yard.
wall(80.25,-17.35,79,-25,1.65);wall(79,-28.5,79,-34.25,1.65);
wall(79,-39.75,79,-47.7,1.65);wall(88.35,-16,98,-16,1.65);
wall(98,-16,98,-48,1.65);
wall(79,-48,89,-48,1.65);wall(93.2,-48,95,-48,1.65);
wall(85,-65,105,-65,1.65);
wall(110.55,-53.75,120,-53.75,1.65);wall(120,-53.75,120,-43,1.65);
wall(120,-43,111,-43,1.65);
wall(157,-81,157,-99,1.65);wall(157,-81,198,-81,1.65);
wall(157,-108,157,-157,1.65);wall(157,-157,195,-157,1.65);

// The pantry walk spans both offset doorways. The return links the
// scullery side of the kitchen to the annexe entrance.
export const crossings=[[72,-37,20,4.2],[89.125,-50.5,6.4,2.4],
  [91.125,-48.15,2.2,2.3],[87.125,-52.85,2.2,2.3]];
export const roses=[];
for(const x of [56.3,65.7]) for(const z of [31,37.5,48,59]) roses.push([x,z]);

// The local road sheet carries both coverage and surface. Paint through
// routes last, so wheel tracks continue across the mouths of side paths.
// The high road keeps its village finish through the last cottages.
const villageLanes=new Set([...villageRoads,...edgeRoads,...growthRoads,...worksRoads,...housePaths,...civicPaths,
  ...valleyRoads.slice(0,2)]);
const principal=new Set([...paths.slice(0,3),approachRoads[0]]);
// The horse standing and the flared approach are gravel, with no wheel ruts.
import {summitWalks} from './castlePlan.js';
const summitGravel=new Set(summitWalks.map(([points])=>points));
export const finish={foot:0,carriage:110,village:174,drive:255};
export function roadMaterial(route) {
  const [line,width]=route;
  if(principal.has(route) || line===limeDrive) return finish.drive;
  if(width<2.5 || summitGravel.has(line)) return finish.foot;
  return villageLanes.has(route)?finish.village:finish.carriage;
}
// A loaded cart cuts inside the centreline as it turns. Round the inner
// gravel corners at shared survey stations. Only an actual road end may
// seed a junction, so passing tracks and garden walks cannot grow bays.
export function forkAprons(routes) {
  const nodes=new Map(),aprons=[];
  const key=([x,z])=>Math.round(x*100)+','+Math.round(z*100);
  for(const [line,width] of routes) if(width>=2.8 && width<=8 && !privateWalks.has(line) && !passingBays.has(line)) {
    for(const p of [line[0],line.at(-1)]) nodes.set(key(p),[]);
  }
  for(const route of routes) {
    const [line,width]=route;
    if(width<2.8 || width>8 || privateWalks.has(line) || passingBays.has(line)) continue;
    for(let i=0;i<line.length;i++) {
      const arms=nodes.get(key(line[i]));
      if(!arms) continue;
      const [x,z]=line[i];
      for(const sign of [-1,1]) {
        let j=i+sign;
        if(!line[j]) continue;
        // Look along the bend rather than taking a short chord at the pin.
        while(line[j+sign] && Math.hypot(line[j][0]-x,line[j][1]-z)<4) j+=sign;
        const dx=line[j][0]-x,dz=line[j][1]-z,len=Math.hypot(dx,dz);
        if(len>1) arms.push({x,z,u:dx/len,v:dz/len,angle:Math.atan2(dz,dx),
          half:width/2,material:parkCode(line,roadMaterial(route))});
      }
    }
  }
  for(const arms of nodes.values()) {
    if(arms.length<3) continue;
    arms.sort((a,b)=>a.angle-b.angle);
    for(let i=0;i<arms.length;i++) {
      const a=arms[i],b=arms[(i+1)%arms.length];
      const sin=a.u*b.v-a.v*b.u,cos=a.u*b.u+a.v*b.v;
      // Omit straight continuations and shallow merges. The bridge turn
      // has a separately surveyed sweep where its two lines run together.
      if(sin<.56 || cos>.77) continue;
      const run=(b.half+a.half*cos)/sin;
      const x=a.x+run*a.u-a.half*a.v,z=a.z+run*a.v+a.half*a.u;
      const reach=Math.min(6,1.15*(a.half+b.half))*(1+.37*cos);
      // Tangent returns tuck a little inside each verge for a clean join.
      const outline=[[a.x,a.z]];
      for(let n=0;n<=10;n++) {
        const t=n/10,s=1-t;
        outline.push([x+s*s*(reach*a.u+.35*a.v)+t*t*(reach*b.u-.35*b.v),
                      z+s*s*(reach*a.v-.35*a.u)+t*t*(reach*b.v+.35*b.u)]);
      }
      aprons.push([outline,Math.min(a.material,b.material)]);
    }
  }
  return aprons;
}
const aprons=forkAprons(roads);
// Keep the through survey intact for walkers. Only the material changes
// at the two stone sills towards the lake, in the plan and on the ground.
export const surfacedRoads=roads.flatMap(route=>{
  if(route[0]!==roseSpine) return [route];
  const a=[roseAxis,44.55],b=[roseAxis,63.45];
  const strips=[[...roseApproach,a],[a,b],[b,roseSpine.at(-1)]];
  return strips.map((line,i)=>{
    designate(line,i===1?'garden':'flags');
    return [line,roseWidth];
  });
});
const surfaces=[...surfacedRoads,[islandWalk,1.55],[coachTurn,4.8]].sort((a,b)=>roadMaterial(a)-roadMaterial(b));
export function roadMask(size,span=1600,cx=-190,cz=172,material=false) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d');
  const k=size/span;
  ctx.setTransform(k,0,0,k,size/2-cx*k,size/2-cz*k);
  ctx.lineCap=ctx.lineJoin='round';
  ctx.fillStyle='rgb('+finish.carriage+',0,0)';
  for(const [x,z,w,d] of gravelCourts) ctx.fillRect(x-w/2,z-d/2,w,d);
  // Paint trodden earth directly on sloping courts. Stagger the worn
  // patches towards the cart turn so grass persists in quiet corners.
  ctx.fillStyle='#000';
  for(const [x,z,w,d,a] of yards) {
    if(Math.max(Math.abs(x-cx),Math.abs(z-cz))>span/2+Math.max(w,d)) continue;
    const shift=Math.sin(x+z)*w*.17;
    ctx.globalAlpha=.46;
    ctx.beginPath();
    ctx.ellipse(x,z,w*.46,d*.47,a,0,2*Math.PI);
    ctx.fill();
    ctx.globalAlpha=.76;
    ctx.beginPath();
    ctx.ellipse(x+shift*Math.cos(a),z+shift*Math.sin(a),w*.32,d*.4,a+.19,0,2*Math.PI);
    ctx.fill();
  }
  // Splayed entrances show where the wheels leave the highway. End the
  // fan before the fork and preserve a narrow verge alongside the drain.
  ctx.fillStyle='rgb('+finish.village+',0,0)';
  for(const [points,width] of edgeRoads) {
    if(width!==2.65) continue;
    const [[x,z],[a,b]]=points;
    if(Math.max(Math.abs(x-cx),Math.abs(z-cz))>span/2+10) continue;
    const u=(a-x)/7,v=(b-z)/7;
    const q=Math.sin(x+z),splay=2.6+.54*q;
    ctx.globalAlpha=.64;
    ctx.beginPath();
    for(const [along,across] of [[3,-splay],[4.6,-1.7+q*.36],[6,-1.23],[6,1.23],[4.4,2+.27*q],[3,splay+1]])
      ctx.lineTo(x+u*along-v*across,z+v*along+u*across);
    ctx.fill();
  }
  ctx.globalAlpha=1;
  // Feather the swept verge first, then carry the through surface over it.
  ctx.globalAlpha=.83;
  for(const [outline,code] of aprons) {
    const [[x,z]]=outline;
    if(Math.max(Math.abs(x-cx),Math.abs(z-cz))>span/2+18) continue;
    ctx.fillStyle='rgb('+code+',0,0)';
    fill(outline);
  }
  ctx.globalAlpha=1;
  for(const route of surfaces) {
    const [points,width]=route;
    ctx.strokeStyle='rgb('+parkCode(points,roadMaterial(route))+',0,0)';
    if(points===highRoad) {
      // Feather the gravel from the full road width to the clear deck.
      const [a,b,,,,,half]=highBridge;
      const radius=([x,z])=>width/2-.55*Math.max(0,Math.min(1,(half+6-Math.hypot(x-a,z-b))/6));
      for(let i=1;i<points.length;i++) {
        const p=points[i-1],q=points[i],r=radius(p),s=radius(q);
        const dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz);
        const at=([x,z],t)=>[x-dz*t/len,z+dx*t/len];
        ctx.fillStyle=ctx.strokeStyle;
        fill([at(p,r),at(q,s),at(q,-s),at(p,-r)]);
        ctx.beginPath();ctx.arc(...p,r,0,Math.PI*2);ctx.fill();
        if(i===points.length-1) {
          ctx.beginPath();ctx.arc(...q,s,0,Math.PI*2);ctx.fill();
        }
      }
      continue;
    }
    ctx.lineWidth=width;
    ctx.beginPath();
    for(const [x,z] of points) ctx.lineTo(x,z);
    ctx.stroke();
  }
  ctx.fillStyle='#000';
  // Shallow gravel bays, with a softer worn edge under each bench.
  // Paint on the existing slope so no paving can float above the turf.
  for(const {x,z,c,s,angle} of parkSeats) {
    ctx.globalAlpha=.64;
    ctx.beginPath();
    ctx.ellipse(x-.42*s,z+.42*c,1.52,1.03,angle,0,2*Math.PI);
    ctx.fill();
    ctx.globalAlpha=.87;
    ctx.beginPath();
    ctx.ellipse(x-1.2*s,z+1.2*c,1.31,1.54,angle,0,2*Math.PI);
    ctx.fill();
  }
  ctx.globalAlpha=1;
  // Keep the turf flush with the surrounding gravel on the sloping ground.
  function fill(points) {
    ctx.beginPath();
    for(const [x,z] of points) ctx.lineTo(x,z);
    ctx.fill();
  }
  ctx.fillStyle='rgb('+finish.drive+',0,0)';
  for(const outline of forecourt) fill(outline);
  ctx.globalCompositeOperation='destination-out';
  fill(turf);
  const data=ctx.getImageData(0,0,size,size).data;
  canvas.width=0;
  if(material==='software') {
    // Separate planes keep bilinear coverage cheap on the CPU. The
    // second plane is only consulted for visible pixels on a road.
    const cover=new Uint8Array(size*size),finish=new Uint8Array(size*size);
    for(let i=0;i<cover.length;i++) {
      cover[i]=data[i*4+3];
      finish[i]=data[i*4];
    }
    return {cover,finish};
  }
  if(material) {
    // Premultiply to keep the verge the colour of the road when sampling
    // across grass or reducing the sheet for distant views.
    const pair=new Uint8Array(2*size*size);
    for(let i=0;i<data.length;i+=4) {
      const a=data[i+3];
      pair[i>>1]=a;
      pair[(i>>1)+1]=Math.round(data[i]*a/255);
    }
    return pair;
  }
  const channel=new Uint8Array(size*size);
  for(let i=0;i<channel.length;i++) channel[i]=data[4*i+3];
  return channel;
}
export {lodges} from './lodgePlan.js';

// Keep the same clear yards in the aerial texture, the software
// renderer and the close-up crop tiles. Use local 32 m buckets.
export const farmyards=[...growthHomes,...worksBuildings].map(({lot:[x,z,w,d,a=0]})=>
  ({x,z,w:w+5,d:d+6,a,c:Math.cos(a),s:Math.sin(a)}));
const yardsByCell=new Map();
for(const yard of farmyards){
  const {x,z,w,d}=yard,r=Math.hypot(w,d)/2;
  for(let i=Math.floor((x-r)/32);i<=Math.floor((x+r)/32);i++)
    for(let j=Math.floor((z-r)/32);j<=Math.floor((z+r)/32);j++){
      const k=512*i+j;
      if(!yardsByCell.has(k))yardsByCell.set(k,[]);
      yardsByCell.get(k).push(yard);
    }
}
export function inFarmyard(x,z){
  const yards=yardsByCell.get(Math.floor(x/32)*512+Math.floor(z/32));
  if(yards) for(const q of yards){
    const u=x-q.x,v=z-q.z;
    if(Math.abs(u*q.c+v*q.s)<q.w/2 && Math.abs(v*q.c-u*q.s)<q.d/2)return true;
  }
  return false;
}
