import {growthHomes,growthLots,growthRoads} from './villageGrowthPlan.js';
import {worksBuildings,worksLots,worksRoads} from './economyWorksPlan.js';
import {medRoads} from './medPlan.js';
import {courtOval} from './palaceThresholds.js';
import {spur} from './waterPlan.js';
import {roseApproach,rosePoint,roseAxis,roseWidth} from './roseWalk.js';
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
const approachSweep=walk(6,[serviceTurn,...[[1351,596],[1330,685],[1286,760],
  [1235,809],[1174,840],[1068,840],[999.52,840]].map(fromPlate)],true);
export const stableApproach=stableLane(approachSweep.find(([x])=>x>=-69));
oval(0,courtOval.z,courtOval.rx,courtOval.rz,courtOval.width);
road(3.6,[[870,840],[858,840]]);

export const house={x:-130,z:111.3,angle:-.31,floor:16.05};
const c=Math.cos(house.angle),s=Math.sin(house.angle);
export const toHill=(u,v)=>[house.x+u*c-v*s,house.z+u*s+v*c];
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
  east(2.655,108.489),east(-6.282,77.747),east(north,56),east(north,49.1),east(north,centre)];
export const seeBranch=walk(width,branch,true);
// The return arc and northern pleasure drive share a single surveyed
// station. Restore it on the straight after rounding the approach.
const seeJoin=east(north,49.1);
seeBranch.splice(seeBranch.findIndex(([,z])=>z>seeJoin[1]),0,seeJoin);
walk(width,arc(-straight,centre+2*radius,radius,Math.PI,1.5*Math.PI,24));
walk(width,sweep(radius));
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
// Coal carts reach the stokehouse from the east, away from the garden path.
// Lead deliveries off the side branch, behind the first belt of trees.
const coalTurn=seeBranch.find(([,z])=>z>=-161);
export const coalLane=walk(3.5,[coalTurn,[-126,-145],[-106,-138],[-99,-125],
  ...[[1080,473],[983,465]].map(fromPlate),[-85,-41],[-81.25,-28],[-81.25,-12]],true);
// Leave room for the cart to turn east of the boiler room. The barrow
// lane narrows between the facing doors of the store and stokehouse.
walk(2.24,[[-81.25,-12],[-81.25,3.5],[-81.25,12]]);
walk(1.58,[[-84,3.5],[-81.25,3.5],[-79.5,3.5]]);
walk(1.58,[[-88,3.5],[-90.1,3.5],[-90.1,12],[-86.1,12]]);
const gardenTurn=coalLane.find(([,z])=>z>=-127);
// Shift the nursery lanes with the ranges. Keep the outer park junctions fixed.
const nursery=point=>{
  const [x,z]=fromPlate(point);
  return [x-10.5,point[0]===719?12:z];
};
walk(2,[gardenTurn,[-78,-118],[-68,-95],[-68,-65],[-70,-43],[-79,-31],
  ...[[782,551],[719,535]].map(nursery)],true);
walk(1.75,[...[[719,535],[714,508],[457,508]].map(nursery),...[[457,970],[712,970],[721,965],[721,946]].map(fromPlate)]);
// One common line between the north stair and the gardener’s house.
// The flags give way to compacted gravel at the first parterre beds.
export const palmAxis=51;
export const gardenFlags=[[-86.1,18.66],[-86.1,12],[-65,12],[-65,17.96]];
export const galleryPaving=[];
function paved(width,line) {
  walk(width,line);
  galleryPaving.push(paths.at(-1));
}
walk(1.8,[nursery([719,535]),gardenFlags[1]]);
paved(2,[gardenFlags[1],[-81.25,12],[-74.8,12],gardenFlags[2],[-63.7,12],[-55.4,12],[-40.4,12]]);
paved(1.68,gardenFlags.slice(0,2));
paved(2.2,gardenFlags.slice(2));
paved(1.6,[[-67.5,3.5],[-66.25,3.5],[-66.25,12]]);
paved(2,[[-40.4,12],[-40.4,20.5]]);
walk(1.8,[[-40.4,81.5],[-40.4,85.39]]);
// Keep barrow runs straight through the doors. Change the gardener's
// axis at the head of the forcing aisle, clear of the espalier beds.
walk(1.6,[[-86.1,33.35],[-86.1,39.75]]);
walk(1.6,[[-87.6,39.75],[-87.6,61.75],[-87.6,83.2],[-87.6,85.39]]);
walk(1.6,[[-80.6,27.5],[-74.8,27.5]]);
walk(1.6,[[-91.6,27.5],[-95.7,27.5],[-103.76,27.5]]);
walk(1.08,[[-95.7,27.5],[-95.7,32.95]]);
// The end passages and the narrow space between the glasshouses serve
// both rows. Keep the north-west exit above the bank down to the park.
walk(1.5,[[-94.75,39.75],[-87.6,39.75],[-86.1,39.75],[-80.8,39.75],[-74.8,39.75]]);
walk(1.5,[[-94.75,61.75],[-87.6,61.75],[-80.8,61.75],[-74.8,61.75]]);
for(const x of [-94.75,-80.8]) {
  walk(1.4,[[x,39.75],[x,41.75]]);
  walk(1.4,[[x,59.75],[x,61.75],[x,63.75]]);
}
walk(1.4,[[-94.75,81.75],[-94.75,83.2],[-87.6,83.2]]);
walk(1.4,[[-80.8,81.75],[-80.8,85.39]]);
// One continuous pavement sweeps clear of the two seats and the perron.
// Measure both verges and the mapped centre line from the same easing.
export const palmWalkWidth=2.6;
export function palmWalkX(z) {
  const t=Math.max(0,Math.min(1,(Math.abs(z-palmAxis)-9.57)/2.1));
  return -51.6-3.8*t*t*(3-2*t);
}
const frontage=[12,19,33.2,...Array.from({length:9},(_,i)=>39.33+2.1*i/8),45.6];
paved(palmWalkWidth,[...frontage,51,...frontage.slice(1).reverse().map(z=>102-z),85.39]
  .map(z=>[palmWalkX(z),z]));
walk(1.6,[[-74.8,12],[-74.8,27.5],[-74.8,39.75],[-74.8,palmAxis],[-74.8,61.75],[-74.8,85.39]]);
// A short apron joins the three west risers to the lake-side walk.
paved(2.2,[[-65,palmAxis+32+1.04],[-65,85.39]]);
// The transverse walk returns to the parterre at both ends.
import {northPaths,northWicket} from './northWalk.js';
paths.push(...northPaths);
walk(1.6,[[-35,12],[-32,12],[-29,14.05],[-18,14.05],[-9,17.2],
  [9,17.2],[18,14.05],[32.6,14.05],[35.55,14.05],[35.55,20.5]],true);
// The terrace walk past the west end of the glass and the older park walk.
walk(2.25,[[457,699],[426,627],[369,579],[376,537]].map(fromPlate)
  .concat([toHill(31,12.8),toHill(25.5,12.8),toHill(8,14.08),toHill(0,13.82),toHill(-13.3,13.82)]),true);
walk(1.85,[nursery([457,508]),...[[449,457],[403,341],[398,334]].map(fromPlate)],true);
// The lake lawn reaches the foot of the centre steps. Join the two
// flanking walks across the frontage, between the borders and the roses.
// Both the loggia and island gallery now overlook continuous grass.
const end=toHill(29,19.1),northEnd=toHill(-29,19.1);
walk(2.25,[[0,17],[0,19.1]].map(p=>toHill(...p)));
walk(2.1,[toHill(29,12.8),end]);
const northLeg=walk(2.1,[lowerWalk[0],toHill(-33.8,44),toHill(-38.5,32),
  toHill(-38.5,20),toHill(-35,18.6),northEnd],true);
const promenade=walk(2.8,[northEnd,toHill(0,19.1),end]);
// Width alone would invite a coach through the glasshouse or across the lake lawn.
export const privateWalks=new Set([promenade,...[...galleryPaving,...northPaths].map(([line])=>line)]);
const lawnLeg=walk(2.1,[end,toHill(40,19.1),toHill(49,18.2),
  ...[[367,580],[379,684]].map(fromPlate),[-17,115],[0,121]],true);
// The breakfast terrace opens off the south steps. A narrower spur
// bends round the roses to the quiet seat at the northern end.
walk(1.55,[[29,12.8],[30.85,10.75],[30.85,8.25]].map(p=>toHill(...p)),true);
walk(1.5,[northEnd,toHill(-28.9,15.7),toHill(-30,13.25),toHill(-31.4,12.3)],true);
for(const line of [northLeg,promenade,lawnLeg]) throughWalks.add(line);
export const gardenLink=walk(2.05,[...[[369,579],[242,645],[153,668]].map(fromPlate),
  [-47,190],grottoWalk[0]],true);
// Plate XLV, metres. The rose walk runs through the south gate to an
// eight-metre gravel square, then on to the lower walk and deer park.
import {farmRoads,farmWalls,farmCourts,farmBend} from './farmPlan.js';
export const gravelCourts=[
  [65.4,-26.6,5.8,14],[65.4,-55,5.8,19],[76.125,-50.5,13,4.3],[-81.25,-12,12,11],[81,42,8,8],[78.6,-115.5,24.7,80],[101,-132.5,18.5,48.5],...farmCourts,...outCourts
];
export const limeSeat=[77.2,50.5,77.2,53.5];
export const rectoryHedges=[
  [72.85,4,72.85,-13.3],[89,4,89,-13.3],
  [72.85,4,80,4],[82.5,4,89,4],
  [72.85,-13.3,80,-13.3],[82.5,-13.3,89,-13.3]
];
walk(roseWidth,[[36.5,42],[81,42]]);
walk(2.1,[[81,42],[90,42],[96.2,43.3],[102,45],[117.5,53.4],fromPlate([558,1298])],true);
// The seats occupy bays off the straight walk. Keep the alignment
// through both pairs of gates and soften the turn back to the parterre.
const roseSpine=walk(roseWidth,[...roseApproach,[roseAxis,65]]);
walk(2,[[36,85.4],[46,82.2],[54.5,79.5],[54.5,72],[54.5,65]],true);
// The narrower lower walk forks away on the outside of the curve.
walk(1.8,[rosePoint(6.4),[69.4,8.95],[71,10.1],[82,12.6],[88.5,17],
  [93.5,28],[96.2,43.3],[99.3,78],[101,123],fromPlate([231,1257])],true);
// The chaplain crosses the bend to the sacristy. His eastern gate
// leads past the kitchen wall to the wicket by the servants' annexe.
const sacristyWalk=walk(1.5,[[75.2,26.5],[75.2,23.9],[73,19.1],[71,10.1],[81.25,7],[81.25,2.5]]);
walk(1.5,[[81.25,-12.5],[81.25,-15.3],[90,-15.3],[90,-50.5]]);
// Office, stable lane, annexe wicket and cask slide. Both crossings are open.
// The cart turns in the yard at 86 m on section B–B′ (XXIX–XXX).
// Keep the centreline common to the ground, the plate and the walk test.
const yardRoad=[[0,-75]];
for(let j=0;j<=8;j++) {
  const a=j*Math.PI/16;
  yardRoad.push([77+11*Math.sin(a),-86+11*Math.cos(a)]);
}
yardRoad.push([88,-157]);
walk(4.5,yardRoad);
export const cartRoad=[...yardRoad,...orchardRoad.slice(1),...farmBend.slice(1)];
// Keep coaches on the east side of the railings. The service gate and
// tradesmen’s walk lead past the pantry to the covered kitchen passage.
walk(3.5,[[46,-75],[46,-139]]);
walk(2,[[55.14,-61.5],[55.14,-66.6],[65.4,-66.6],[65.4,-13.79],[62.5,-13.79]]);
walk(2,[[65.4,-75],[65.4,-66.6]]);
walk(1.95,[[65.4,-26.7],[71.48,-26.7]]);
walk(2,[[62.5,-36.55],[67,-37],[71.48,-37.45]]);
walk(1.7,[[77.26,-18.48],[77.26,-17.6],[86.1,-17.6],[86.1,-33],[85.52,-33]]);
walk(1.7,[[86.1,-33],[86.1,-50.5],[81.125,-50.5]]);
walk(1.95,[[65.4,-50.5],[71.125,-50.5],[81.125,-50.5],[81.125,-47.52]]);
walk(1.95,[[71.125,-50.5],[71.125,-53.48]]);
walk(1.75,[[91.52,-59],[92.7,-59],[92.7,-50.5],[92.7,-44.5],[100.3,-44.5],[100.3,-52.9]]);
walk(1.7,[[86.1,-50.5],[92.7,-50.5]]);
walk(1.95,[[87,-75],[87,-66.7],[92.7,-66.7],[92.7,-59]]);
road(4.6,[[1137,1155],[1137,1290]],false);
// Short branch to the open pavilion from the walk just above the jetty.
walk(1.65,[[-9,303],[-4,304],[.5,306],[4,310],[5,313],[5,315]],true);
import {pleasureRoads,passingBays,stableLane,lowerWalk,throughWalks,parkRoads,limeDrive,orchardRoad,seeTurn,serviceTurn,grottoWalk} from './parkroads.js';
import {approachRoads,coachTurn} from './approach.js';
import {millPaths,millFences} from './mill.js';
import {highRoad,highBridge,villageRoads,churchRoads,churchLots,churchFences,latinWalls} from './villagePlan.js';
import {houseLots,houseFences,housePaths} from './houses.js';
import {civicLots,civicFences,civicPaths} from './civic.js';
export const villageLots=[...churchLots,...houseLots,...civicLots,...edgeLots,...growthLots,...worksLots,...outLots,...landLots,keeper,skiff];
export const fences=[...rails,...millFences,...churchFences,...houseFences,...civicFences,...edgeFences,...outFences,...landFences];
export const roads=paths.concat(parkRoads,farmRoads,approachRoads,millPaths,villageRoads,churchRoads,housePaths,civicPaths,
  valleyRoads,outRoads,edgeRoads,growthRoads,worksRoads,landRoads,[[crossing,.92],[spur,2.36]],medRoads);

import {designate,parkCode} from './parkSurface.js';
const dressed=new Set([...galleryPaving,...northPaths].map(([line])=>line));
for(const [line,w] of paths) {
  const [x,z]=line[0];
  if(dressed.has(line) || w===roseWidth && (x===36.5 || line[0]===roseApproach[0])) designate(line,'flags');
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
  ['gardener',-86.1,26,11,14,5.2,4],
  ['stove',-73.5,2,12,15,4.4,4],
  ['store',-86,3.5,4,5.6,3.3,2],
  ['kitchen',78.5,-33,13,28,5.05,7],
  ['annexe',80,-59,22,10,6.85,5],
  ['office',36.7,-93.3,7,19,4.55,5],
  ['shed',37.3,-123.8,5.4,20.5,3.6,4],
  ['stable',61,-94.2,14,22,4.25,3],
  ['carriage',61,-131.5,14,44,4.85,5],
  ['stable',112,-64.4,35,14.5,4.55,5],
  ['harness',122,-92,17.6,16,4.1,3],
  ['coach',119,-135,19,44,4.9,3]
];
export const housesUnderGlass=[];
for(const x of [-94.75,-80.8]) for(const z of [50.75,72.75]) housesUnderGlass.push([x,z,7,18]);

// Walls are split at doors and wickets. Omit tiny decorative piers from the plan.
export const walls=[...farmWalls,...latinWalls];
function wall(x,z,u,v,height,style='brick') {walls.push([x,z,u,v,height,style]);}
// The four openings on XLV. The unit vector (u,v) runs along the wall.
// A positive turn opens towards its left normal, into the garden.
export const wickets=[
  [41,42,0,1,-1,1],[68,42,0,1,1,1],
  [54.5,19,1,0,1,1.4],[54.5,65,1,0,-1,1.4]
].map(([x,z,u,v,turn,gap])=>{
  const half=u?13.5:23;
  const post=s=>[x+s*u,z+s*v];
  wall(...post(-half),...post(-gap),1.88,'rose');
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
wall(22,-81.5,22,-107.9,1.85);
wall(22,-107.9,30,-107.9,1.85);
wall(30,-107.9,30,-130,1.85);
wall(30,-130,40,-133,1.85);
for(const [a,b] of [[15,21],[31,38]]) wall(a,-80,b,-80,1.6,'iron');
// The long kitchen wall screens deliveries. Two pedestrian openings
// line up with the serving doors and leave the dry passage uninterrupted.
wall(52,-79,52,-156,1.9);
wall(69,-16,69,-25,1.65);wall(69,-28.5,69,-34.25,1.65);
wall(69,-39.75,69,-47.7,1.65);wall(69,-16,88,-16,1.65);
wall(88,-16,88,-48,1.65);
wall(69,-48,79,-48,1.65);wall(83.2,-48,85,-48,1.65);
wall(69,-65,85,-65,1.65);
wall(94.55,-53.75,104,-53.75,1.65);wall(104,-53.75,104,-43,1.65);
wall(104,-43,95,-43,1.65);
wall(92,-81,92,-99,1.65);wall(92,-81,133,-81,1.65);
wall(92,-108,92,-157,1.65);wall(92,-157,130,-157,1.65);

// The pantry and kitchen doors are a metre out of line. Extend the
// roof to cover both jambs while retaining the original kitchen side.
export const crossings=[[67,-37,10,4.2],[76.125,-50.5,12.4,2.4],
  [81.125,-48.15,2.2,2.3],[71.125,-52.85,2.2,2.3]];
export const roses=[];
for(const x of [47.8,61.3]) for(const z of [26,37,48,59]) roses.push([x,z]);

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
