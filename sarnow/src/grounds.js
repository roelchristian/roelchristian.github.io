import {yardLots,yardRoads,yardRoofs} from './villageYardsPlan.js';
import {workerLots,workerRoads} from './villageWorkersPlan.js';
import {fieldRoads,fieldGardens} from './villageFieldsPlan.js';
import {studPlans} from './studPlan.js';
import {seeArcadeRoof} from './seeWalk.js';
import {arrivalBend} from './eastPark.js';
import {grassPaths,returnSweep} from './parkWalks.js';
import {growthHomes,growthLots,growthRoads} from './villageGrowthPlan.js';
import {worksBuildings,worksLots,worksRoads} from './economyWorksPlan.js';
import {medRoads} from './medPlan.js';
import {courtGateZ,courtOval,court,serviceAxis,gardenAxis,pavilionEnd} from './palaceThresholds.js';
import {spur} from './waterPlan.js';
import {limeWalkZ,flowerApronZ} from './towerWalkPlan.js';
import {sideFork,roseCentre,roseAxis,roseWidth,roseGate,roseEnd,roseLeft,roseRight,roseCross} from './roseWalk.js';
import {allParkSeats as parkSeats,benchBays} from './parkSeats.js';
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
// The stable turn now lies beyond the eastern end of the avenue.
// The last 200 metres are reserved for the uninterrupted court axis.
const gate=[0,courtGateZ], head=arrivalBend.at(-1);
function bend(start,a,b,end,steps) {
  return Array.from({length:steps},(_,i)=>{
    if(!i) return start;
    const t=i/steps,r=1-t;
    return start.map((x,k)=>x*r**3+3*a[k]*r*r*t+3*b[k]*r*t*t+end[k]*t**3);
  });
}
walk(7,[
  ...bend(serviceTurn,[-62,-191],[-86,-249],arrivalBend[0],36),
  ...arrivalBend,gate,[0,courtOval.z-courtOval.rz]
]);
export const stableApproach=stableLane();
oval(0,courtOval.z,courtOval.rx,courtOval.rz,courtOval.width);
walk(3.6,[[0,courtOval.z+courtOval.rz],[0,court.z-2.75]]);

import {seeSite as house,seePoint as toHill,northDrive,guestHalt} from './parkroads.js';
export {house,toHill,guestHalt};
const c=Math.cos(house.angle),s=Math.sin(house.angle);

export const fromHill=(x,z)=>[(x-house.x)*c+(z-house.z)*s,(z-house.z)*c-(x-house.x)*s];

// Clear half-widths allow for the walker and the folded leaves. The
// portico wall is at v=-6.4, 40 cm beyond the vestibule plan line.
export const seeDoors=[[16.4,0,1,.72],[3.6,0,-1,.64],[3.6,-3.32,-1,.64],
  [3.6,3.32,-1,.64],[20.8,-7.42,1,.31],[0,-7.47,-1,.46],[0,7.47,-1,.46]]
  .map(([east,south,side,clear])=>({see:true,east,south,side,clear,v:east===16.4?-6.4:10.4-east}));
// Local coordinates along the wing (u) and towards the lake (v).
export const seeTerrace=[[-25.5,10.4],[-25.5,15.2],[-12.1,15.2],[-5.25,18.4],
  [5.25,18.4],[12.1,15.2],[25.5,15.2],[25.5,10.4]];
export const seeEdge=u=>18.4-3.2*Math.min(1,Math.max(0,(Math.abs(u)-5.25)/6.85));
export const seeTerraceSeats=[[-11.55,11.22,-8.13,13.33],[9.12,11.18,10.65,13.31],
  [-5.87,14.18,-5.59,14.46],[-11.75,14.18,-11.47,14.46]];
export function seeSheltered({x,z,aerial}) {
  if(aerial || Math.abs(x-house.x)>39 || Math.abs(z-house.z)>24) return false;
  if(seeArcadeRoof(x,z))return true;
  const [u,v]=fromHill(x,z);
  return (u> -11.88 && u< -5.44 && v>10.4 && v<14.4) ||
    (Math.abs(u)<5.25 && Math.abs(v)>6.4 && Math.abs(v)<10.4);
}
export function onTerraceFixture(u,v) {
  if(v<10.98||v>14.7||u< -12||u>11) return false;
  for(const [l,n,r,s] of seeTerraceSeats)
    if(u>l-.21 && u<r+.21 && v>n-.21 && v<s+.21) return true;
  return false;
}
export function seeSill(u,v,reach=1.05) {
  for(const door of seeDoors)
    if(Math.abs(u-door.south)<door.clear && Math.abs(v-door.v)<reach) return door;
  return null;
}

// The garden drive crosses the old Seehaus spur without a dead end.
// Fixed stations keep the nursery and garden halts on the centreline.
const seeJoin=northDrive[0];
export const northGardenHalt=[-295,124];
const branch=[
  ...bend(seeTurn,[-150,-146],[-151,-83],[-186,-83],28),
  ...bend([-186,-83],[-214,-83],[-190,-114],[-251,-114],21),
  ...bend([-251,-114],[-329,-114],[-353,-25],[-353,46],42),
  ...bend([-353,46],[-353,95],[-338,124],northGardenHalt,22),
  ...bend(northGardenHalt,[-247,124],[-231,114],[-199,114],21),
  ...bend([-199,114],[-175,114],[-149,114],seeJoin,16),seeJoin];
export const seeBranch=walk(4.5,branch);
// A flared gravel apron at the foot of the porch steps joins the
// covered walk and the south service door to the carriage bay.
export const forecourt=[[[-8.75,-10.4],[5.4,-10.4],[5.4,-13.2],[8,-17.5],
  [-11,-17.5],[-8.75,-13.2]].map(([u,v])=>toHill(u,v))];
walk(2.02,[toHill(-7.42,-11.05),toHill(-7.42,-13.4)]);
// The coal wagon turns in before the drive passes behind the nursery.
// Keep its route clear of the visitors' walks on the garden side.
export const glasshouseHalt=seeBranch.reduce((p,q)=>Math.hypot(q[0]+199,q[1]+87)<Math.hypot(p[0]+199,p[1]+87)?q:p);
export const coalLane=walk(3.5,[glasshouseHalt,[-207,-86],[-212,-86],[-219.25,-86]],true);
walk(2.24,[[-219.25,-86],[-219.25,-70.5],[-219.25,-62]]);
walk(1.58,[[-222,-70.5],[-219.25,-70.5],[-217.5,-70.5]]);
walk(1.58,[[-226,-70.5],[-228.1,-70.5],[-228.1,-62],[-224.1,-62]]);
walk(2,[[-228.1,-62],[-224.1,-62],[-219.25,-62],[-212.8,-62],[-204,-62]]);
walk(1.68,[[-224.1,-62],[-224.1,-55.34]]);
walk(1.6,[[-205.5,-70.5],[-204,-70.5],[-204,-62]]);
walk(1.6,[[-224.1,-40.65],[-224.1,-34.25]]);
walk(1.6,[[-225.6,-34.25],[-225.6,-12.25],[-225.6,9.2],[-225.6,11.39]]);
walk(1.6,[[-218.6,-46.5],[-212.8,-46.5]]);
walk(1.6,[[-229.6,-46.5],[-233.7,-46.5],[-241.76,-46.5]]);
walk(1.08,[[-233.7,-46.5],[-233.7,-41.05]]);
walk(1.55,[[-241.76,-46.5],[-241.76,-37],[-241.76,-11],[-241.76,11.39],[-225.6,11.39],[-212.8,11.39]]);
walk(1.5,[[-232.75,-34.25],[-225.6,-34.25],[-224.1,-34.25],[-218.8,-34.25],[-212.8,-34.25]]);
walk(1.5,[[-232.75,-12.25],[-225.6,-12.25],[-218.8,-12.25],[-212.8,-12.25]]);
for(const x of [-232.75,-218.8]) {
  walk(1.4,[[x,-34.25],[x,-32.25]]);
  walk(1.4,[[x,-14.25],[x,-12.25],[x,-10.25]]);
  walk(1.4,[[x,7.75],[x,11.39]]);
}
walk(1.6,[[-212.8,-62],[-212.8,-46.5],[-212.8,-34.25],[-212.8,-12.25],[-212.8,11.39]]);
// The palm house faces south across the nursery. Both winter galleries
// and their flanking walks share a 72 m axis with a central landing.
export const palmCentre=-280,palmAxis=-24;
export const gardenFlags=[[-290.3,-60],[-280.5,-60],[-270.9,-60],[-260,-60]];
export const galleryPaving=[];
function paved(width,line) {
  walk(width,line);
  galleryPaving.push(paths.at(-1));
}
paved(2,gardenFlags);
paved(2.2,[[-280.5,-60],[-280.5,-57.04]]);
walk(1.6,[[-290.3,-60],[-290.3,-24],[-290.3,12],[-280.5,12],[-270.9,12],[-264,12],[-260,12]]);
paved(2.2,[[-280.5,9.04],[-280.5,12]]);
export const palmWalkWidth=2.6;
export function palmWalkX(z) {
  const t=Math.max(0,Math.min(1,(Math.abs(z-palmAxis)-9.57)/2.1));
  return palmCentre+12.9-3.8*t*t*(3-2*t);
}
const frontage=[-36,-32,-17.8,...Array.from({length:9},(_,i)=>-11.67+2.1*i/8),-5.4];
paved(palmWalkWidth,[...frontage,0,...frontage.slice().reverse().map(z=>-z)]
  .map(d=>[palmWalkX(palmAxis+d),palmAxis+d]));
for(const z of [-41.8,-24,-6.2])walk(z===-24?2.35:1.8,[[palmWalkX(z),z],[-260,z]]);
walk(1.8,[-60,-41.8,-24,-6.2,12].map(z=>[-260,z]));
// The gardener's barrow path passes the east end of the fruit wall.
// The guest approach reaches the west end of the range from the limes.
walk(1.85,[[-260,-60],[-247,-60],[-247,-62],[-228.1,-62]]);
walk(2.1,[[-260,12],[-249,12],[-241.76,11.39]]);
walk(2.4,[[-264,12],[-264,22]]);
walk(2.1,[[-212.8,11.39],[-204,12],[-204,22]]);
walk(1.8,[[-204,-62],[-204,12]]);
walk(1.85,[[-152,24],[-152,22]]);
// The transverse walk returns to the parterre at both ends.
import {northPaths,northWicket} from './northWalk.js';
paths.push(...northPaths);
// Restore the footpath across the north lawn to the old mill walk.
export const limeWalk=walk(3,[[-140,flowerApronZ],[-149,flowerApronZ],seeJoin]);
export const beechWalk=walk(3,[[-140,189],[-155,186],lowerWalk[0]]);
walk(2.25,[northGardenHalt,[-289,110],[-285,107],[-284,103],[-284,limeWalkZ]],true);

// The wing steps and garden seats are reached from the lake terrace.
walk(2.25,[[0,13.86],[0,18.4],[0,20.55]].map(p=>toHill(...p)));
walk(2.1,[[0,13.86],[17,13.86],[25.5,12.8],[28,12.6]].map(p=>toHill(...p)));
export const privateWalks=new Set([...galleryPaving,...northPaths].map(([line])=>line));
export const gardenLink=walk(3,[[-58,202],[-58,208],grottoWalk[0]]);
import {lodgingLot,farmRoads,farmWalls,farmCourts,farmBend} from './farmPlan.js';
// The staff lane follows the outside of the south wing. The gallery service door remains at x=92.
const staffLane=70;
export const gravelCourts=[
  [88,-45,16,22],[staffLane,-55,5.8,19],[105.125,-64,6.25,6],[-219.25,-86,12,11],
  [146,-255,48,68],[97,-255,14,84],[118,-355,13,54],...farmCourts,...outCourts
];
import {breakfastLoop} from './playLawn.js';
import {southDrive,southFork} from './parkroads.js';
// Use actual carriage nodes so the last few metres can be walked from the step.
function haltAt(x,z) {
  const gap=([a,b])=>(a-x)**2+(b-z)**2;
  return southDrive.reduce((a,b)=>gap(a)<gap(b)?a:b);
}
export const lawnHalt=haltAt(207,-105);
export const gardenHalt=haltAt(239,147),chapelHalt=haltAt(176,176);
const gardenStart=paths.length;
// A direct walk from each gallery door joins the existing garden walks.
// Include the short level landing in the same survey used for routing.
for(const sign of [-1,1]){
  const s=sign*gardenAxis;
  walk(2,[[s,-1.52],[s,0],sign<0?[s,4.8]:sideFork]);
}
// The new rose enclosure is detached from the chapel axis. Enter
// through any of its four gates, keeping the croquet lawn clear.
const roseSpine=walk(roseWidth,[limeWalkZ,roseGate,roseCross,roseEnd,163].map(z=>[roseCentre,z]));
walk(roseWidth,[[165,124],[roseLeft,roseCross],[roseCentre,roseCross],[roseRight,roseCross],[222,125]]);
walk(2.2,[[240.5,limeWalkZ],[237.5,107],[237,128],gardenHalt],true);
walk(2,[[222,125],[237,128]]);
walk(2,[[roseRight,roseCross],[214,140],[230,143],gardenHalt],true);
walk(1.8,[[115,23],[120,23],[124,23],[126.7,26],[123,26]]);
walk(1.85,[[149,limeWalkZ],[154,69],[154,36],[152,26],[146,12],[125,8],[125,-8]],true);
walk(1.65,[[149,26],[152,26],[155,26]]);
walk(3,[[140,flowerApronZ],[149,flowerApronZ],[165,124]]);
walk(3,[[140,189],[151,183],chapelHalt]);
walk(1.55,breakfastLoop);
import {bosquetPaths} from './bosquetsPlan.js';
import {terracePaths} from './terracePlan.js';
paths.push(...bosquetPaths,...terracePaths);
for(const [line] of paths.slice(gardenStart))privateWalks.add(line);
// Shared centreline from the court to the fork south of the orchard.
// Use the return sweep in reverse to leave the old yard entirely in grass.
const turn=stableApproach.indexOf(returnSweep[0]);
export const cartRoad=[gate,...Array.from({length:Math.round((gate[1]-head[1])/4)-1},(_,i)=>[0,gate[1]-4*(i+1)]),...returnSweep.slice().reverse(),...stableApproach.slice(turn+1),...orchardLink.slice(1)];
// The agricultural route leaves the private grounds at the south-east
// gate. The orchard remains accessible independently of the new farm.
const junction=(line,p)=>line.findIndex(([x,z])=>Math.hypot(x-p[0],z-p[1])<.01);
export const farmRoute=[...cartRoad,...farmLane.slice(junction(farmLane,cartRoad.at(-1))+1),
  ...outerCart.slice(junction(outerCart,farmBend[0]),junction(outerCart,farmLane.at(-1))).reverse(),
  ...farmBend.slice(1)];
// Light handcarts only. Join the walks at the gate of the orchard and
// cross the gravel drive at one station shared by both graph edges.
const delivery=walk(2.4,[[105.125,-61.52],[105.125,-63],[105.125,-67],[105.125,-78],[105.125,-92.48]]);
walk(1.65,[lawnHalt,[199,-105],[191,-101],[185,-94],[180,-71]],true);
walk(1.85,[[114,-45],[114,-65],[111,-67],[105.125,-67]]);
walk(1.85,[[staffLane,-78],[73,-78],[92,-71],[105.125,-78]]);
// The former garden-side exit now opens into the flower gallery.
// Turn off at the pantry gate instead of paving under the gallery floor.
const wicketZ=northWicket.z;
walk(2,[[55.14,-77.5],[55.14,wicketZ],[staffLane,wicketZ],[staffLane,-58.5],[staffLane,-45],[staffLane,-37.5]]);
walk(2,[[staffLane,-78],[staffLane,wicketZ]]);
walk(2,[[66.48,-36.5],[staffLane,-37.5],[staffLane,-31.5],[79.46,-31.5]]);
walk(1.8,[[staffLane,-58.5],[77,-58.5],[79.46,-58.5]]);
// Local service approaches. The palace and kitchen thresholds face one another
// across the glazed link. Keep handcarts and pedestrians off the bridle network.
export const kitchenWalks=[delivery,
  walk(2.4,[[staffLane,-45],[80,-45],[86,-45],[93.5,-45],[95.47,-45]]),
  walk(1.8,[[93.5,-34.56],[93.5,-45],[93.5,-55.44]]),
  walk(1.8,[[77,-58.5],[77,-65.5],[87.5,-65.5],[87.5,-61.55]]),
  walk(1.8,[[87.5,-65.5],[100,-67],[105.125,-67]]),
  walk(2,[[serviceAxis,-17.48],[serviceAxis,-28.48]]),
  walk(1.75,[[111.55,-45],[114,-45],[119.5,-45]])];
export const kitchenPears=[114.6,118.2].flatMap(x=>[-31.6,-36.8,-42,-48,-53.2,-58.4].map(z=>[x,z]));
// Short branch to the open pavilion from the walk just above the jetty.
walk(2,[[0,303],[-6,304],[-12,306],[-19,309],[-22.8,315],[-23,318],[-23,320]],true);
walk(1.45,[[-12,306],[-10,309],[-10,311]],true);
walk(1.45,[[0,303],[5,304],[9.5,306],[13,310],[13,313]],true);
walk(1.8,[[-30,289.1],[-33,295],[-35,299],[-35,304],[-35,309.4]],true);
walk(1.36,[[-35,302],[-39.7,305],[-40.3,309],[-39.7,314.2]],true);
walk(1.36,[[-12,306],[-13,312],[-13,322],[-14,329],[-15,333]],true);
import {shoreCourt,millRoad,pleasureRoads,passingBays,stableLane,lowerWalk,throughWalks,parkRoads,limeDrive,orchardRoad,orchardLink,rearGate,householdLane,farmLane,seeTurn,serviceTurn,grottoWalk} from './parkroads.js';
import {gateApron} from './parkGate.js';
import {approachRoads,coachTurn,outerCart} from './approach.js';
import {millPaths,millFences} from './mill.js';
import {highRoad,highBridge,villageRoads,churchRoads,churchLots,churchFences,latinWalls} from './villagePlan.js';
import {houseLots,houseFences,housePaths} from './houses.js';
import {civicLots,civicFences,civicPaths} from './civic.js';
export const villageLots=[...churchLots,...houseLots,...civicLots,...edgeLots,...growthLots,...workerLots,...yardLots,...worksLots,...outLots,...landLots,keeper,skiff];
export const fences=[...rails,...millFences,...churchFences,...houseFences,...civicFences,...edgeFences,...outFences,...landFences];
// Scheme B. Both walks pass straight through the wickets. The 4 m and
// 6 m quadrants lead onto the side walk without crossing the coach sweep.
// Keep the cross-walk and inner-court junctions at their surveyed stations.
export const courtWalks=[-1,1].map(side=>{
  const at=(x,d)=>[side*x,courtGateZ+d];
  // Hold the centre of each lime walk until its last trees. On open
  // grass bring the path in to its wicket with a tangent at each end.
  const path=[[18.5*side,head[1]],
    ...bend(at(18.5,-45),at(18.5,-30),at(16,-15),at(16,0),12),at(16,0)];
  for(let i=0;i<=6;i++){
    const a=i*Math.PI/12;
    path.push(at(20-4*Math.cos(a),1+4*Math.sin(a)));
  }
  for(let i=0;i<=6;i++){
    const a=i*Math.PI/12;
    path.push(at(37+6*Math.sin(a),11-6*Math.cos(a)));
  }
  return [...path,[43*side,wicketZ],[43*side,-46],
    [31*side,-46],[31*side,-42],[31*side,-30]];
});
// The two gravel walks share the gate station with the narrower court paths.
export const courtPromenades=courtWalks.map(line=>walk(2.6,line.slice(0,line.findIndex(p=>p[1]===courtGateZ)+1)));
export const courtFootways=[...courtPromenades,...courtWalks.map((line,i)=>
  walk(1.8,line.slice(courtPromenades[i].length-1))),
  walk(1.85,[courtPromenades[0][0],[-18.5,-304],[-23,-306],
    arrivalBend.find(([x,z])=>x===-29 && z===-309)],true),
  walk(1.85,[courtPromenades[1][0],[18.5,-305],[27,-309],returnSweep[0]],true)];
for(const line of courtFootways) privateWalks.add(line);

export const lowerCrossWalk=walk(2.35,[[58,202],[58,208],southFork],true);
for(const line of [lowerCrossWalk,limeWalk,beechWalk,gardenLink]){
  privateWalks.add(line);
  throughWalks.add(line);
}
export const roads=paths.concat(parkRoads,farmRoads,approachRoads,millPaths,villageRoads,churchRoads,housePaths,civicPaths,
  valleyRoads,outRoads,edgeRoads,growthRoads,workerRoads,yardRoads,fieldRoads,worksRoads,landRoads,[[crossing,.92],[spur,2.36]],medRoads);

import {designate,parkCode} from './parkSurface.js';
const dressed=new Set([...galleryPaving,...northPaths].map(([line])=>line));
for(const [line,w] of paths) {
  const [x,z]=line[0];
  if(dressed.has(line) || w===roseWidth && x===roseCentre) designate(line,'flags');

  else if(privateWalks.has(line)) designate(line,'garden');
  else if(line===coalLane) designate(line,'setts',true);
  else if(line===delivery) designate(line,'brick');
  else if(w>=3) designate(line,w>=4.5?'estate':'stone',true);
  else if((x< -68 && x> -99 && z<84 && z>=-12) || (x>=44 && z<0)) designate(line,'brick');
  else designate(line,'garden');
}
for(const [line,w] of parkRoads) {
  if(line===shoreCourt) designate(line,'flags');
  else if(line===rearGate || line===householdLane || line===orchardRoad) designate(line,'setts',true);
  else if(grassPaths.has(line)) designate(line,'grass');
  else if(line===limeDrive) designate(line,'estate',true);
  else if(passingBays.has(line)) designate(line,'stone');
  else if(pleasureRoads.has(line) || line===stableApproach || line===orchardLink || line===farmLane) designate(line,'stone',true);
  else if(w<2.5) designate(line,'garden');
}

// Buildings are centre, overall size in X and Z, eaves and number of bays.
export const buildings=[
  ['gardener',-224.1,-48,11,14,5.2,4],
  ['stove',-211.5,-72,12,15,4.4,4],
  ['store',-224,-70.5,4,5.6,3.3,2],
  ['kitchen',103.5,-45,15,32,8.4,7],
  ['kitchenRange',88,-31.5,16,5,3.35,5],
  ['kitchenRange',88,-58.5,16,5,3.35,5],
  ['annexe',...lodgingLot,7.95,6.89],
  ...studPlans.map(p=>[p.exterior,p.x,p.z,p.w,p.d,p.h,p.doors.length])
];
export const housesUnderGlass=[];
for(const x of [-232.75,-218.8]) for(const z of [-23.25,-1.25]) housesUnderGlass.push([x,z,7,18]);

// Walls are split at doors and wickets. Omit tiny decorative piers from the plan.
export const walls=[...farmWalls,...latinWalls];
function wall(x,z,u,v,height,style='brick') {walls.push([x,z,u,v,height,style]);}
// The four openings on XLV. The unit vector (u,v) runs along the wall.
// A positive turn opens towards its left normal, into the garden.
export const wickets=[
  [roseLeft,roseCross,0,1,-1,1],[roseRight,roseCross,0,1,1,1],
  [roseCentre,roseGate,1,0,1,1.4],[roseCentre,roseEnd,1,0,-1,1.4]
].map(([x,z,u,v,turn,gap])=>{
  const half=u?12:23;
  const post=s=>[x+s*u,z+s*v];
  wall(...post(u?-half:roseGate-z),...post(-gap),1.88,'rose');
  wall(...post(gap),...post(half),1.88,'rose');
  return {x,z,u,v,turn,gap,hinge:gap-.31};
});
export const wicketLeaves=wickets.flatMap(({x,z,u,v,turn,hinge},i)=>
  [-1,1].map(side=>({x:x+side*u*hinge,z:z+side*v*hinge,dx:-side*u,dz:-side*v,
    swing:-side*turn,span:hinge,index:i})));
for(const sign of [-1,1]) {
  // A recessed pedestrian wicket on each lime walk. The angled panels
  // return to the original wing line, preserving the private north path.
  wall(sign*5.15,courtGateZ,sign*14.3,courtGateZ,1.55,'iron');
  wall(sign*17.7,courtGateZ,sign*46,courtGateZ,1.55,'iron');
  const {z,gap}=northWicket;
  // The pantry leaves need clearance on the south side of the end bay.
  const x=sign<0?northWicket.x:60.5;
  wall(sign*46,courtGateZ,x,-84,1.55,'iron');
  wall(x,-84,x,z-gap/2,1.55,'iron');
  wall(x,z+gap/2,x,-77,1.55,'iron');
}
// The forecourt receives the staff lane. The east gate serves the receiving room.
for(const z of [-53,-37])wall(120.4,z-7,120.4,z+7,1.12,'hornbeam');
wall(80,-34,80,-42.9,2.3);wall(80,-47.1,80,-56,2.3);
wall(96,-61,96,-63,2.3);wall(96,-63,103,-63,2.3);
wall(107.2,-63,111,-63,2.3);wall(111,-63,111,-61,2.3);
for(const offset of [-1.55,1.55])wall(serviceAxis+offset,-17,serviceAxis+offset,-29,3,'gallery');
export const crossings=[[serviceAxis,-23,3.4,12]];
export const roses=[];
for(const x of [roseCentre-6.5,roseCentre+6.5]) for(const z of [113,123.5,136.5,147]) roses.push([x,z]);

// The local road sheet carries both coverage and surface. Paint through
// routes last, so wheel tracks continue across the mouths of side paths.
// The high road keeps its village finish through the last cottages.
const villageLanes=new Set([...villageRoads,...edgeRoads,...growthRoads,...workerRoads,...yardRoads,...worksRoads,...housePaths,...civicPaths,
  ...valleyRoads.slice(0,2)]);
const principal=new Set([...paths.slice(0,3),approachRoads[0]]);
// The horse standing and the flared approach are gravel, with no wheel ruts.
import {summitWalks} from './castlePlan.js';
const summitGravel=new Set(summitWalks.map(([points])=>points));
export const finish={foot:0,carriage:110,village:174,drive:255};
export function roadMaterial(route) {
  const [line,width]=route;
  if(principal.has(route) || line===limeDrive) return finish.drive;
  if(width<2.5 || privateWalks.has(line) || summitGravel.has(line)) return finish.foot;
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
  const a=[roseCentre,roseGate+1.55],b=[roseCentre,roseEnd-1.55];
  const strips=[[roseSpine[0],a],[a,roseSpine[2],b],[b,roseSpine.at(-1)]];
  return strips.map((line,i)=>{
    designate(line,i===1?'garden':'flags');
    return [line,roseWidth];
  });
});
const surfaces=[...surfacedRoads,[islandWalk,1.55],[coachTurn,4.8]].sort((a,b)=>roadMaterial(a)-roadMaterial(b));
export function roadMask(size,span=1600,cx=-190,cz=172,material=false) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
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
  // Hard-packed mill court. The route graph follows only the cart sweep.
  if(Math.abs(cx+466)<span/2+23 && Math.abs(cz-106)<span/2+20){
    ctx.fillStyle='rgb('+finish.village+',0,0)';
    fill([[-487,95],[-480,90],[-450,89],[-445,99],[-447,116],[-459,122],[-486,121]]);
  }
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
    if(points===highRoad || points===millRoad) {
      // Feather the gravel from the full road width to the clear deck.
      const [a,b,,,,,half]=highBridge;
      const radius=([x,z])=>points===millRoad?
        width/2-.53*Math.max(0,Math.min(1,(18-Math.hypot(x+515,z+46))/12)):
        width/2-.55*Math.max(0,Math.min(1,(half+6-Math.hypot(x-a,z-b))/6));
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
    if(route===approachRoads[0]){
      // Lightly bound shoulders, short of the bridge and mill fork.
      ctx.lineWidth=width+.82;
      ctx.globalAlpha=.46;
      ctx.beginPath();
      for(const [x,z] of points)if(x> -618 && x< -519)ctx.lineTo(x,z);
      ctx.stroke();
      ctx.globalAlpha=1;
    }
    ctx.lineWidth=width;
    if(grassPaths.has(points)) ctx.globalAlpha=.36;
    ctx.beginPath();
    for(const [x,z] of points) ctx.lineTo(x,z);
    ctx.stroke();
    ctx.globalAlpha=1;
  }
  ctx.fillStyle='#000';
  // Shallow gravel bays, with a softer worn edge under each bench.
  // Paint on the existing slope so no paving can float above the turf.
  for(const {x,z,c,s,angle,hasBay} of parkSeats) {
    if(hasBay)continue;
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
  ctx.fillStyle='rgb(34,0,0)';
  for(const outline of benchBays) fill(outline);
  // Keep the turf flush with the surrounding gravel on the sloping ground.
  function fill(points) {
    ctx.beginPath();
    for(const [x,z] of points) ctx.lineTo(x,z);
    ctx.fill();
  }
  ctx.fillStyle='rgb('+finish.drive+',0,0)';
  fill(gateApron);
  for(const outline of forecourt) fill(outline);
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
export const farmyards=[...growthHomes,...workerLots.map(lot=>({lot})),...yardRoofs.map(lot=>({lot})),...fieldGardens,...worksBuildings].map(({lot:[x,z,w,d,a=0]})=>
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
