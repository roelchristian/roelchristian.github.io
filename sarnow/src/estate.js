import {westGrade,westAccess,westFloor} from './westHousePlan.js';
import {westLandGrade,westLandBlocked,westLandFloor} from './westLandPlan.js';
import {westDeck,westBridgeBlocked} from './westBridge.js';
import {westVisits} from './westVisits.js';
import {workerViews} from './villageWorkersPlan.js';
import {gardenBench,roundViews,sheltered as gardenRoof} from './gardenRounds.js';
import {lift} from './gradeField.js';
import {lawnAxes} from './parkPlanting.js';
import {setParkGrades,parkGrade} from './parkGrade.js';
import {formalGrade,terraceStep,terraceBlocked,terraceViews,stagView} from './terracePlan.js';
import {bosquetBlocked,bosquetViews} from './bosquetsPlan.js';
import {cartBed,iceCart} from './parkroads.js';
import {iceLandingView,iceLandingFloor,iceLandingBlocked} from './iceLanding.js';
import {gardenGrade} from './gardenGrade.js';
import {esplanadeFloor,esplanadeRail} from './esplanadePlan.js';
import {loggiaBounds,loggiaStair,loggiaHeight,loggiaWalls,arcadeBlocked} from './loggiaPlan.js';
import {e2Plan} from './e2Plan.js';
import {retreatsBlocked,retreatFloor,retreatSites} from './hillRetreats.js';
import {railNear,railWalk,railwayViews} from './lembergLine.js';
import {groundworks,onStage,stageY} from './longPond.js';
import {settlementViews,growthViews} from './villageGrowthPlan.js';
import {porters} from './lodgePlan.js';
import {workingRoom} from './workingRooms.js';
import {worksViews,officeAccess,officeFloor,inOffice} from './economyWorksPlan.js';
import {pastureViews} from './landPlan.js';
import {forestViews,forestLots,medForestBlocked} from './medForest.js';
import {lawnGrade,breakfast} from './playLawn.js';
import {medBed} from './medWater.js';
import {medLots,medViews,medBlocked} from './medHoldings.js';
import {medPins} from './medPlan.js';
import {northVergeBlocked} from './northVerge.js';
import {addProspects} from "./prospects.js";
import {pondWater,pondBed} from './ponds.js';
import {demesne,boundaryBlocked} from './demesne.js';
import {bankDepth} from './demesneBank.js';
import {northStationViews,northStationBlocked} from './northStations.js';
import {yardBlocked} from './districtYards.js';
import {districtFieldBlocked} from './districtFields.js';
import {surveyDistrict,districtHeight,districtWet,crossingAt,bridgeLevel} from './districtLand.js';
import {fieldViews} from './bereznicaPlan.js';
import {nahujFloor} from './nahujRooms.js';
import {nahujowiceViews,luzekViews,districtViews,districtBuildings,districtBlocked} from './districtVillages.js';
import {northWalkHeight,northWalkTerrain,glassWalkTerrain} from './northWalk.js';
import {castleStep} from './castleTower.js';
import {CASTLE,blockedRuin} from './castlePlan.js';
import {railViews,railSurface} from './railFloors.js';
import {marketBlocked} from './market.js';
import {districtOffices,townViews,townBlocked,faraRise} from './drohobyczPlan.js';
import {stationViews,stationBlocked,trainFloor} from './stationPlan.js';
import {eastBlocked,eastViews} from './liszniaPlan.js';
import {privyFloor,privyBlocked} from './privyPlan.js';
import {districtRoutes} from "./districtPlan.js";
import {regionalRoad,regionHeight,regionGround,regionClear} from './regionPlan.js';
import {monasteryBlocked} from './monastery.js';
import {lowerViews,lowerBlocked} from './lowerPlan.js';
import {setGrades,roadGrade} from './roadGrade.js';
import {villageViews,holdingViews} from './villageRoomsPlan.js';
import {cut} from './roadWear.js';
import {innYardLots} from './innYardPlan.js';
import {domesticLots} from './domesticPlan.js';
import {courtGround,courtWell as courtSurvey,courtStairPath as roofSteps} from './courtPlan.js';
import {courtScreenBlocked,courtGateZ,court,gardenAxis,openingAt,apronDepth,courtOval,courtFoot,courtGoing,courtRiser,courtLanding,stepFoot,palaceFloor,riser,westTop,westFoot,westGoing} from './palaceThresholds.js';
import {belwederFloor,belwederBlocked} from './belweder.js';
import {loggiaBlocked,loggiaFloor,loggiaView} from './erlenLoggia.js';
import {haltBlocked} from './erlenGrove.js';
import {footBridge} from './erlenBrookPlan.js';
import {gardenSeatBlocked} from './crossingGardens.js';
import {parkSeatBlocked} from './parkSeats.js';
import {parkAmenityBlocked,coveSteps} from './parkAmenities.js';
import {lowerView} from './lowerPark.js';
import {blockedByRock,hillViews,railLines,stairSurface} from './hillWalk.js';
import {graves,calvary} from './burialPlan.js';
import {valleyHeight} from './valleyRelief.js';
import {woodView} from './valleyPlan.js';
import {nearby} from './forestFinds.js';
import {insideBoundary} from './forestPlan.js';
import {hitsTrunk} from './woodland.js';
import {edgeViews} from './villageEdgesPlan.js';
import {landViews} from './landPlan.js';
import {outViews,farmAccess,farmFloorAt} from './outfarmPlan.js';
import {woodlandDeck,woodlandPier,outerStage} from './landing.js';
import {islandDeck,islandAccess,islandPier} from './island.js';
import {shedFloor} from './boathouse.js';
import {funeralView,highBridge} from './villagePlan.js';
import {serviceExteriorStep,serviceLanding} from './servicePlan.js';
import {churchOutside,churchApproachHeight,funeral,funeralSteps,churchView,churchX,churchZ,onSteps,stepHeight} from './churchPlan.js';
import {driveGrade,approachBlocked} from './approach.js';
import {gateBlocked,gateX,gateZ} from './parkGate.js';

import {hall,hallAccess,hallFloor} from './seehalle.js';
import {blockedFolly,follyHeight,onLanding} from './follies.js';
import {orangeBlocked} from './orangeGarden.js';
import {productionBlocked} from './productionPlan.js';
import {gardenViews,gardenSummer,gardenBlocked,gardenRise,yardKinds} from './glassPlan.js';
import {inBorder,peonyView} from './peonies.js';
import {inParterreBed,esplanadeBlocked} from './garden-detail.js';


import {bridgeView} from './parkBridge.js';
import {bank,channelAt,deck,streamLevel,atSluice} from './waterways.js';
import {rise,nurseryGrade} from './relief.js';
import {stableLots} from './stableDetails.js';
import {inStore} from './annexPlan.js';
import {farmBuildings} from './farmPlan.js';
import {burnAt,burnDeck,foothillBed,flowing} from './foothillWater.js';
import {millBuildings,raceBlocked,raceBed} from './mill.js';
import {roseSeats,roseAxis,roseCentre,roseLeft,roseRight,roseGate,roseEnd} from './roseWalk.js';
import {guestHalt,wicketLeaves,lodges,buildings,walls as gardenWalls,villageLots,fences,fromHill,house,seeSill,seeDoors,seeEdge,onTerraceFixture} from './grounds.js';

// Metres from the centre of the garden front. +x south, +z west.
// Zero height is the ordinary water level (348 m above sea level).
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=t=>t*t*(3-2*t);
export const fall=(a,b,x)=>smooth(clamp((x-a)/(b-a),0,1));

// Trace of the two millponds and the wooded island, plate XVII.
const trace=points=>points.map(([u,v])=>[(v-426)*1.18,322+(516-u)*1.18]);
const surveyLake=trace([[487,152],[503,178],[497,249],[505,284],[526,301],
  [530,340],[505,364],[532,398],[515,419],[517,448],[464,504],[439,511],
  [456,540],[443,580],[403,639],[378,649],[342,728],[332,646],[306,621],
  [318,565],[369,517],[328,524],[292,499],[313,475],[296,440],[266,424],
  [271,378],[222,340],[271,344],[287,316],[346,262],[386,208],[410,213],[469,148]]);
// The Upper and Wood brooks enter the drowned valley below their fork.
// The other end bends east through the embankment to the Lower Mill.
export const lake=[...surveyLake.slice(0,7),
  // The alder spur shelters the working inlet. The cut continues
  // under both arches, with an open fairway to the island.
  [-66,333.8],[-61,330.3],[-57,327],[-53,325.4],[-49,325.1],
  [-46,322.2],[-44.3,318.2],[-42,315.8],[-40,315.4],[-38.9,314],
  [-37.7,312.8],[-32,312.8],[-30.4,314.8],[-29.7,322],
  [-27.6,325],[-26.4,328.8],[-26.2,332.8],[-25.2,336.1],
  [-23.1,338.2],[-20,339],[-16.8,338.2],[-14.2,336.4],
  [-12,333.1],[-11.2,328.5],[-9.6,325.1],
  ...surveyLake.slice(8,16),
  [302,464],[346,469],[371,455],[401,456],[426,474],[471,489],
  [489,516],[498,548],[519,571],[523,585],[515,590],[501,579],
  [482,566],[459,554],[440,552],[414,539],[380,544],[332,539],[299,536],[279,547],
  [260,550],[230,601],[209,613],[190,625],[164,622],[133,587],[107,550],
  [115,610],[101,652],[80,668],[58,660],[37,662],[24,674],[7,671],
  [-13,678.12],[-38,676],[-46,671],[-57,654],[-83,633],[-101.48,668.92],
  [-96.76,611.1],[-130,609],[-164,591],[-194,558],[-226,512],
  [-257,490],surveyLake[32],
  [-272,429],[-290,431],[-309,417],[-347,410],[-373,399],[-388,378],
  [-408,371],[-424,344],[-437,319],[-434,308],[-422,321],[-404,338],
  [-378,346],[-355,360],[-326,365]];
export const island=[
  // The wooded ridge runs down to a broad toe. Two small inlets
  // interrupt the exposed flank, leaving a shoulder under the pavilion.
  [-87.3,488.4],[-92.5,484.5],[-95.6,479.8],[-97,474.3],
  [-99.4,471.8],[-105,469.9],[-110.5,466.7],[-114.1,461.6],
  [-115.6,455.4],[-115,449.6],[-116.4,445.8],[-121.1,442.4],
  [-124.8,438.6],[-127,433.9],[-130.4,431.4],[-137,429.8],
  [-142.1,426.6],[-145,422.6],[-145.3,418.2],[-144.6,414.7],
  [-146.3,409.4],[-146,406.4],[-143.7,403.8],[-139.4,402.8],
  [-134,403.9],[-126.8,407.7],[-122.3,410.8],[-117.4,411.4],
  // Preserve the gradient where the timber stage meets the walk.
  [-111.7,408.4],[-105,405.56],[-94,402.06],[-90.6,401.8],
  [-87.5,403.4],[-84.7,407.6],[-83.9,413.2],[-84.6,418.6],
  [-83.4,422.7],[-79.6,425.8],[-74.2,428],[-70,431.8],
  [-68.4,436.5],[-68.6,442.3],[-66.8,447.8],[-62,453],
  [-59.2,458.1],[-58.4,465.4],
  // A low spur of consolidated gravel. The exposed side is cut back
  // in short bites, with two longer fingers on the sheltered side.
  [-56.3,471],[-52.7,478.6],[-48,484],[-42.2,487.6],
  [-36,489.1],[-31.4,488.8],[-26,487.1],[-21,486.7],
  [-17.4,487.5],[-16.1,487.2],[-14.2,488.5],[-12.3,488.9],
  [-11.5,488.35],[-9.1,489.45],[-7.8,489.1],[-6.6,489.56],
  [-5.35,488.93],[-4.72,487.82],[-3.7,488.07],[-2.42,487.12],
  [-1.16,487.45],[.4,486.52],[.92,487.18],[2.78,487.64],
  [2.48,488.28],[3.85,488.73],[5.21,488.42],[4.52,489.64],
  [3.76,490.23],[4.87,490.78],[5.36,491.65],[6.98,492.37],
  [5.63,492.56],[4.43,492.15],[3.49,492.82],[3.77,493.65],
  [2.02,493.8],[1.34,494.67],[-.13,494.46],[-2.42,495.68],
  [-2.16,494.56],[-3.38,493.62],[-4.86,493.91],[-6.12,493.02],
  [-7.43,492.95],[-8.67,493.69],[-10.41,493.48],[-11.88,494.66],
  [-13.37,493.74],[-16.7,494.5],
  [-22,495.9],[-29,498.9],[-36,500.6],[-44,501.4],
  [-51.5,500.8],[-60,498.6],[-69,495.1],[-75.2,491.7],[-82.6,490.3]
];

// Cache the fixed bank vectors. Terrain, the ice mask and the route
// planner all query the same outline many times during the first draw.
function surveyedEdges(shape) {
  return shape.map(([c,d],i)=>{
    const [a,b]=shape.at(i-1), dx=c-a,dz=d-b;
    return {a,b,d,dx,dz,len2:dx*dx+dz*dz};
  });
}
const lakeEdges=surveyedEdges(lake),islandEdges=surveyedEdges(island);
// Exact shortlist per 48 m cell. The distance to any segment changes by
// at most the distance travelled, so a centre gap greater than the cell
// diagonal can never close. Keep a separate row list for crossing parity.
// Fixed 32 × 20 grid, no allocations or cache growth during navigation.
function edgeDistance2(x,z,e) {
  const u=x-e.a,v=z-e.b,dot=u*e.dx+v*e.dz;
  const t=dot<=0?0:dot>=e.len2?1:dot/e.len2;
  return (u-t*e.dx)**2+(v-t*e.dz)**2;
}
const lakeRows=[],lakeCells=[];
for(let row=0;row<20;row++) {
  const z=row*48+24;
  lakeRows.push(lakeEdges.filter(e=>Math.min(e.b,e.d)<=z+24 && Math.max(e.b,e.d)>=z-24));
  for(let col=0;col<32;col++) {
    const x=col*48-744;
    let best=Infinity;
    for(const e of lakeEdges) best=Math.min(best,edgeDistance2(x,z,e));
    const limit=(Math.sqrt(best)+68)**2;
    lakeCells.push(lakeEdges.filter(e=>edgeDistance2(x,z,e)<=limit));
  }
}
function bankDistance(x,z,edges) {
  let inside=false,best=Infinity,crossings=edges;
  if(edges===lakeEdges && x>=-768 && x<768 && z>=0 && z<960) {
    const row=Math.floor(z/48);
    crossings=lakeRows[row];
    edges=lakeCells[row*32+Math.floor((x+768)/48)];
  }
  for(let i=0;i<crossings.length;i++) {
    const {a,b,d,dx,dz}=crossings[i];
    if((b>z)!==(d>z) && x<a+dx*(z-b)/dz) inside=!inside;
  }
  for(let i=0;i<edges.length;i++) best=Math.min(best,edgeDistance2(x,z,edges[i]));
  return (inside?-1:1)*Math.sqrt(best);
}
function signedDistance(x,z,shape) {
  let inside=false, best=Infinity;
  let [a,b]=shape.at(-1);
  for(const [c,d] of shape) {
    const dx=c-a,dz=d-b;
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
    best=Math.min(best,(x-a-t*dx)**2+(z-b-t*dz)**2);
    if((b>z)!==(d>z) && x<a+dx*(z-b)/dz) inside=!inside;
    a=c;b=d;
  }
  return (inside?-1:1)*Math.sqrt(best);
}
function scallop(distance,x,z) {
  const ripple=1.43*Math.sin(x*.24+z*.11)+1.84*Math.sin(z*.19-x*.15);
  // Fade the irregular waterline against the masonry and slip.
  if(x> -70 && x< -5 && z>287 && z<350)
    return distance+ripple*fall(0,6,Math.max(-64-x,x+11,296-z,z-344));
  return distance+ripple;
}
export function shore(x,z) {
  return scallop(bankDistance(x,z,lakeEdges),x,z);
}
// The shore and island ice up first, then the sheltered water among
// the piles. Leave clearance at each launch while the crossing is open.
export function lakeMargin(x,z) {
  const bank=Math.min(-shore(x,z),bankDistance(x,z,islandEdges));
  if(bank<=0) return 0;
  return Math.min(bank,4+Math.hypot(x-clamp(x,-7,7),z-342),
    4+Math.hypot(x-woodlandPier.x,z-woodlandPier.z),
    4+Math.hypot(x+35,z-323),4+Math.hypot(x-islandPier.x,z-islandPier.z));
}
import {eastFarmGrade} from './eastFarm.js';
import {eastVillageGrade} from './eastVillage.js';
import {eastHalt,northWoodHalt,northEastHalt} from './eastPark.js';
function survey(x,z){
  const h=groundworks(x,z,valleyHeight(x,z,parkHeight));
  if(x< -390 || x>40 || z> -407 || z< -770)return h;
  return eastVillageGrade(x,z,eastFarmGrade(x,z,h));
}
// The old bed passes west of the island. Sample its centre at one-metre
// intervals once, rather than searching every bend on each terrain query.
const oldBed=new Float32Array(961);
{
  const line=[[-437,316],[-415,345],[-380,370],[-312,384],[-235,420],
    [-157,485],[-96,532],[-34,545],[60,488],[178,471],[267,509],
    [362,495],[401,500],[467,529],[488,554],[523,586]];
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i];
    for(let j=a;j<=c;j++)oldBed[j+437]=b+(d-b)*(j-a)/(c-a);
  }
}
function lakeBed(x,z,bank){
  const u=clamp(x+437,0,959.999),j=u|0;
  const offset=Math.abs(z-oldBed[j]-(u-j)*(oldBed[j+1]-oldBed[j]));
  const delta=fall(320,518,x),lower=fall(-242,-385,x);
  const channel=1-fall(2,38-19*delta-17*lower,offset);
  // Fine sediment fans out below the fork. The cut deepens towards
  // the weir, narrowing between gravel shoulders at the two sluices.
  const deep=3.18+1.32*lower-2.65*delta+channel*(1.54-.98*delta);
  return Math.max(-deep,bank*(1+.48*lower-.47*delta));
}
setGrades(survey,(x,z)=>Math.min(bank(x,z),z>180?shore(x,z):Infinity));
setParkGrades(baseTerrain);
const millBenches=[
  [-496,41,11,5,-4.15],[-463,54,7,4,-2.35],[-501,60,6.5,4,-1.55],
  [-512,71,2.75,7.4,-.46],[-496,81,10.7,5.25,.6]
];
import {ridingHallAccess,ridingHallRise} from './ridingHallPlan.js';
import {ridingGroundsBlocked} from './ridingGroundsPlan.js';
import {courtGrade,courtStops} from './farmCourtsPlan.js';
export function terrain(x,z) {
  return courtGrade(x,z,ungraded(x,z),ungraded);
}
function ungraded(x,z) {
  // Beyond the join the district and railway surveys own the whole
  // section. The garden, mill, park and foothill adjustments end earlier.
  if(z<=-2660)return baseTerrain(x,z);
  const h=gardenBench(x,z,estateLand(x,z),estateLand);
  // Cut a level bench for the fire engine and bring the gravel up from
  // the smithy lane. The last three metres are the stone ramp.
  if(z>=-584 && z< -550 && Math.abs(x+105)<19){
    const edge=Math.max(Math.abs(x+105)-9,z+560);
    const level=18.4+.07*Math.min(11.5,z+584);
    return h+(level-h)*fall(-584,-581,z)*(1-fall(0,10,edge));
  }
  if(x>119&&x<168&&z> -18&&z<115)return cartBed(x,z,h);
  return z>640 && z<1600 ? westGrade(x,z,westLandGrade(x,z,h)) : h;
}
function estateLand(x,z) {
  let h=roadSurface(x,z);
  // Ease the shore bank down to the front stair of the alder loggia.
  if(z>700 && z<707 && Math.abs(x+93)<6)
    h+=(.76-h)*(1-fall(3.55,6,Math.abs(x+93)))*fall(700,705.5,z)*(1-fall(705.65,707,z));
  // Bring the gravel to the foot of the three rear loggia steps.
  if(z>715.6 && z<720 && Math.abs(x+93)<3)
    h+=(.844-h)*(1-fall(1.2,3,Math.abs(x+93)))*(1-fall(716.85,720,z));
  // Cut the upper shoulder behind the bay. Keep the gravel outside
  // the masonry and the two service thresholds level with their steps.
  if(x> -94 && x< -17 && z>681 && z<737){
    const [u,v]=fromHill(x,z);
    const edge=Math.max(Math.abs(u)-25.7,-v-(u>12?10.4:11.75),v-10);
    if(edge<2)h+=(house.floor-.81-h)*(1-fall(0,2,edge));
  }
  // Final trim after the neighbouring lime walks have been graded.
  if(x> -301 && x< -153 && z> -165 && z<75) {
    const edge=Math.min(Math.max(-292-x,x+201,-69-z,z-19),
      Math.max(-280-x,x+223,36-z,z-64),Math.max(-287-x,x+163,-156-z,z+70));
    h+=(11.4-h)*(1-fall(0,8,edge));
  }
  // The octagons stand on two low, level banks. Taper each towards
  // the natural contours, leaving the central garden untouched.
  if(z>-10 && z<130 && x>-199 && x<165){
    const a=Math.abs(x);
    function bench(y,d,w){if(d<w)h+=(y-h)*(1-fall(0,w,d));}
    bench(20.72,Math.max(90-a,a-148,39-z,z-87),x<0?3.5:7);
    bench(20.72,Math.max(71-x,x-97,65-z,z-117),8);
    if(x>=49 && x<71 && Math.abs(z-93)<4)bench(20.3+.42*fall(49,71,x),Math.abs(z-93)-1.1,2.9);
    // The breakfast terrace keeps its own level on the south side.
    bench(21.11,Math.max(Math.abs(x-breakfast[0])-3.5,Math.abs(z-breakfast[1])-2.5),6);
    bench(palaceFloor,Math.max(63-a,a-89,-3-z,z-5.8),6);
    if(h>palaceFloor-.06)bench(palaceFloor-.06,Math.max(90-x,x-112,-4-z,z-39),4);
  }
  // Form the grassed earth shoulders after road grading. The central
  // sluice and the planked span retain their own channel section.
  if(x< -395 && x> -475 && z>291 && z<315){
    const along=Math.abs(x+435),side=Math.abs(z-303);
    const weight=fall(5.3,8.8,along)*(1-fall(24,39,along))*(1-fall(2.85,10,side));
    const crest=.62+.23*fall(10,21,along)+.057*Math.max(0,x+414)-.015*Math.max(0,side-2.55);
    h+=(crest-h)*weight;
  }
  // At the timber road fork both carriage alignments share one bench,
  // including the inside of the turn travelled by the rear wheels.
  if(x> -490 && x< -462 && z>298 && z<326){
    const r=Math.hypot(x+476,z-312);
    h+=(.89+.022*(z-312)-h)*(1-fall(5,14,r));
  }
  // The mill paths descend along the outer toes of the earthwork.
  if(x> -470 && x< -441 && z>268 && z<303){
    const apron=fall(-470,-462,x)*(1-fall(-449,-441,x))*fall(268,282,z)*(1-fall(296,303,z));
    h+=(.62+.23*fall(291,303,z)-h)*apron;
  }
  if(x> -421 && x< -392 && z>276 && z<303){
    const edge=Math.abs(x+414+.7*(z-303));
    const apron=(1-fall(2,7,edge))*fall(276,289,z)*(1-fall(297,303,z));
    h+=(.85+.071*(303-z)-h)*apron;
  }
  if(x< -400){
    if(x> -456 && x< -440 && z>283 && z<299)
      h+=(.62-h)*(1-fall(3.6,7.8,Math.hypot(x+448,z-291)));
    // The loading court is level with the cart bridge. Three lower
    // benches seat the granary, workshops and barn above the village.
    if(x> -529 && x< -424 && z>27 && z<231) {
      const shoulder=fall(-529,-516,x)*(1-fall(-446,-424,x))*fall(27,37,z)*(1-fall(198,231,z));
      const bench=.6-5.75*(1-clamp((z-33)/43,0,1));
      let plain=bench;
      for(const [u,v,w,d,level] of millBenches){
        const edge=Math.max(Math.abs(x-u)-w,Math.abs(z-v)-d);
        if(edge<6)plain+=(level-plain)*(1-fall(0,6,edge));
      }
      const bank=1-fall(5,15,channelAt(x,z)?.edge??Infinity);
      h+=(plain-h)*shoulder*(1-bank);
    }
    return raceBed(x,z,h);
  }
  if(x>502 && x<514 && z>589 && z<601)
    h+=(.69-h)*(1-fall(2.1,5.5,Math.hypot(x-508,z-595)));
  // Gravel abutments set into the slope at the timber crossing.
  if(x>507 && x<555 && z>571 && z<619){
    const a=x-531,b=z-595,run=Math.abs(.6727*a-.73994*b);
    const cross=Math.abs(.73994*a+.6727*b);
    h+=(1.13-h)*fall(6,9.8,run)*(1-fall(15,22,run))*(1-fall(2.25,6,cross));
  }
  // Set the complete buildings on level benches, including the rockers
  // of the two rear gates. Let the eastern farm rise gently off the setts.
  if(x>20 && x<322 && z< -37 && z> -470){
    const e=-z;
    const kitchen=Math.max(74-x,x-129,61-e,e-150);
    if(kitchen<24) h+=(palaceFloor-h)*(1-fall(0,24,kitchen));
    const court=Math.max(97-x,x-233,193-e,e-313);
    const farm=Math.max(73-x,x-260,320-10*fall(232,244,x)-e,e-411);
    const pad=Math.min(court,farm);
    if(pad<52) {
      // A single longitudinal fall in the lane between two level yards.
      // Hold the farm centre level, then rise on leaving the east gate.
      const plots=fall(232,244,x);
      const rise=fall(310-14*plots,323-11*plots,e);
      const shoulder=Math.max(0,e-410);
      // Ease the rise between the dairy and cowhouse. On the cottage
      // lane it belongs in the gap between the last two houses.
      const byre=1-fall(187,204,x);
      const upper=fall(373-10*byre+2.5*plots,380-9.5*byre-1.5*plots,e);
      const level=28+1.04*rise+fall(155,171,x)*(.78*upper+.072*shoulder);
      const delta=lift(x,z);
      h+=(level-delta-h)*(1-fall(0,52,pad));
      // The eastern cart gate climbs to meet the public road. Do not
      // add the taper of the terrace to the rise of the road itself.
      if(e>410 && x>191) {
        const run=Math.min(35,shoulder);
        const edge=Math.max(228-x,x-260,e-443);
        h+=(29.82+.094*run-delta-h)*(1-fall(0,18,edge))*fall(410,414,e);
      }
    }
  }
  // A common level for the indoor and outdoor schools, with grass banks
  // feathered back to the carriage drive. Leave the paddocks on the slope.
  if(x>55 && x<170 && z< -304 && z> -407){
    const arena=Math.max(75.5-x,x-110.5,-387.5-z,z+322.5);
    const hall=Math.max(129-x,x-153,-377-z,z+331);
    const link=Math.max(138-x,x-144,-331-z,z+318);
    const d=Math.min(arena,hall,link,Math.max(110-x,x-129,Math.abs(z+355)-4));
    h+=(22.96-h)*(1-fall(4,14,d));
  }
  let finished=formalGrade(x,z,gardenGrade(x,z,foothillBed(x,z,h)));
  // Keep the graded carriage camber across the new terrace shoulders.
  if(x< -110 && x> -358 && z> -200 && z<140)finished=parkGrade(x,z,finished,true);
  return x< -110 && x> -159 && z> -2 && z<30 ? glassWalkTerrain(x,z,finished) : finished;
}
function roadSurface(x,z) {
  const y=uncrowned(x,z);
  return x> -635 && x< -482 && z> -166 && z< -26 ? driveGrade(x,z,y,uncrowned) : y;
}
function uncrowned(x,z){
  return parkGrade(x,z,baseTerrain(x,z));
}
function baseTerrain(x,z) {
  if(z< -13050){
    const p=railNear(x,z);
    if(p){
      if(p.d<=105)return p.y;
      const f=(p.d-105)/60;
      return p.y+(districtHeight(x,z,regionHeight(x,z,0))-p.y)*f*f*(3-2*f);
    }
  }
  if(z<=-2660) return districtHeight(x,z,regionHeight(x,z,0));
  const h=roadGrade(x,z,survey(x,z))-cut(x,z);
  const base=z<-2244?regionHeight(x,z,h):h;
  if(x< -1180&&x> -1770&&z> -1000&&z< -640){
    const ch=channelAt(x,z);
    if(ch&&ch.edge<6)return base;
  }
  let land=lawnGrade(x,z,medBed(x,z,pondBed(x,z,districtHeight(x,z,base)-bankDepth(x,z,demesne))));
  // Keep the foot of the terrace above the lake, tapering the fill
  // into the bank before the waterline. Leave the alder pool intact.
  if(z>650 && z<744 && x> -95 && x< -9) land=seeBank(x,z,land);
  // The gallery landings are level with the indoor flags. Fade out
  // at the two walks so their lateral falls remain undisturbed.
  const sideDistance=Math.abs(Math.abs(x)-gardenAxis);
  if(sideDistance<9 && z> -15 && z<4) {
    const ease=(1-fall(1.65,9,sideDistance))*fall(-15,-10.5,z)*(1-fall(2,4,z));
    const profile=x<0?palaceFloor:palaceFloor-.26*fall(-7.7,3.8,z);
    land+=(profile-land)*ease;
  }
  if(x< -76 && x> -89 && z> -9.1 && z<3.8){
    const radius=Math.hypot(x+gardenAxis+6.4,z+2.65);
    land+=(22.44-land)*(1-fall(3.5,6.4,radius));
  }
  // Keep road grading out of the lodge foundations and their doorsteps.
  if(x>gateX-8 && x<gateX+30 && Math.abs(z-gateZ)<47){
    const edge=Math.max(Math.abs(x-gateX-14.5)-8.2,Math.abs(Math.abs(z-gateZ)-32.5)-7.8);
    if(edge<6)return -6.5+(land+6.5)*fall(0,6,edge);
  }
  // Carry the parterre datum to the feet of both loggia stairs. The
  // bank regains the higher rose enclosure by the base of its wall.
  if(z>16 && z<27 && Math.abs(x)>49 && Math.abs(x)<63) {
    const weight=fall(16,20.5,z)*(1-fall(25.25,27,z))*(1-fall(60,63,Math.abs(x)));
    return land+(20.30-land)*weight;
  }
  // The upper gravel is level. Six risers lead to the sloping lawns.
  if(z>=20.5 && z<172 && Math.abs(x)<51 && (z>96 || Math.abs(x)<=49)) {
    const side=Math.abs(x);
    if(z<=102 && side<=49)return 20.3;
    const depth=Math.max(0,z-102);
    const flight=Math.min(.9,depth*.30)+Math.max(0,z-105)*.03;
    const ramp=Math.min(flight,depth*.087);
    const target=20.3-flight+(flight-ramp)*fall(11,32,side);
    const blend=1-fall(0,1,Math.max((side-49)/2,(z-147)/25));
    return land+(target-land)*blend;
  }
  if(z>707 && z<733 && Math.abs(x+7)<13)
    return 3.5+(land-3.5)*fall(8.5,12,Math.max(Math.hypot(x+7,z-720),z-713));
  // Crown the standing ground lightly for drainage. Fade back to the
  // natural slope before the through road and the two curved entrances.
  if(z>727 && z<742 && x> -94 && x< -71) {
    const d=x+82.5;
    const w=(1-fall(3,11,Math.abs(d)))*(1-fall(2.5,7,Math.abs(z-734)));
    return land+w*(2.13+.025*d-.012*Math.abs(z-734)-land);
  }
  return land;
}
function seeBank(x,z,h) {
  const [u,v]=fromHill(x,z),a=Math.abs(u),grade=house.floor-.81;
  // The short return stair and the tea table occupy the north end.
  const end=26.4+4.5*fall(0,6,u);
  const edge=Math.max(a-end,-v-13.8,v-Math.max(16,21.1-.72*Math.max(0,a-5.6)));
  const weight=(1-fall(0,10-4.3*fall(0,6,u),edge))*(1-fall(18,26,v)*fall(6,12,a));
  h+=(grade-h)*weight;
  const front=Math.max(a-6,Math.abs(v+15)-4);
  h+=(grade-h)*(1-fall(0,7,front));
  // A gravel ramp meets the first timber at exactly the deck height.
  const [sx,sz]=landingWalk[0],foot=seePier.z+seePier.length;
  if(z<=sz+1.6 && z>foot-5 && Math.abs(x-seePier.x)<12){
    const t=clamp((sz-z)/(sz-foot),0,1);
    const run=Math.max(0,(t-.045)/.955);
    const target=grade+(.62-grade)*run;
    const d=Math.abs(x-sx-(seePier.x-sx)*Math.min(1,t*1.8));
    h+=(target-h)*(1-fall(2.3,6,d))*fall(foot-4,foot,z)*(1-fall(sz,sz+1.6,z));
  }
  return h;
}
function parkHeight(x,z) {
  const rough=Math.sin(x*.023)*Math.sin(z*.034)+.46*Math.cos(z*.08+x*.051);
  const rim=fall(145,400,Math.max(Math.abs(x),-z,z-425));
  // The upper lawn retains the shoulder below the northern avenue.
  const platform=Math.max(Math.abs(x),z,-z);
  let park=20.72+1.28*(1-fall(0,13,z))
    +fall(155,220,platform)*(rough*1.12+rim*(6+rough*1.6));
  // Underlying plateau outside the surveyed ground on XXIX.
  const yards=fall(-45,0,x)*(1-fall(285,352,x))*(1-fall(-360,-418,z))*(1-fall(-40,0,z));
  park+=(22-park)*yards;
  // The northern avenue reaches a pair of lodges on a level saddle.
  const hill=1-fall(33,86,Math.hypot(x+139,z-176));
  park+=(15.24-park)*hill;
  if(x < -90 && z>133) park-=fall(133,236,z)*fall(90,150,-x)*8;
  const mill=Math.max(Math.abs(x+466)-45,Math.abs(z-212)-78);
  if(mill<170) park+=(.6-park)*(1-fall(0,170,mill));
  // Section XXX. The avenue climbs from the village to the gate
  // (341.5 m), then to the long bend and the court at 370 m.
  if(x< -110 && z<270) {
    const north=fall(-110,-260,x)*(1-fall(49,134,z));
    const terrace=-10.5+4*fall(-636,-467,x)+.061*Math.max(0,x+467);
    const hill=fall(-688,-872,x)*(3+rough*.65);
    const valley=terrace+hill;
    park+=(valley-park)*north;
    if(x< -463) {
      const stream=streamLevel(z);
      const plain=stream+.85+.3*fall(-627,-678,x)+hill;
      park+=(plain-park)*fall(-463,-550,x)*(1-fall(210,270,z));
    }
    if(x< -460) {
      const section=channelAt(x,z),margin=section?.edge??Infinity;
      if(margin<25) {
        const low=section.level+section.bed;
        park=low+(park-low)*fall(10,25,margin);
        // Gravel shoulders meet both stone sills without filling the stream bed.
        const [bx,bz,u,v,w,level,half]=highBridge;
        const a=x-bx,b=z-bz,run=Math.abs(a*u+b*v)-half;
        const side=Math.abs(b*u-a*v)-w/2;
        const apron=fall(-1.35,0,run)*(1-fall(1.4,4.6,run))*(1-fall(.65,2.1,side));
        park+=(level+.6-park)*apron;
      }
      const cottage=Math.max(Math.abs(x+535)-25,Math.abs(z+10)-21);
      park+=(-9.15-park)*(1-fall(0,10,cottage));
    }
  }
  park=rise(x,z,park);
  // Plate XXX. Keep the sill and the swing of both leaves on the
  // 341.5 m bench before the carriage drive begins to climb.
  if(x>gateX-20 && x<gateX+39 && Math.abs(z-gateZ)<55) {
    const u=x-gateX,v=Math.abs(z-gateZ);
    const sill=Math.max(Math.abs(u),v-6);
    // Flat side benches end beyond the lodge plinths. Leave the rise
    // of the central drive to its own surveyed longitudinal profile.
    const wing=Math.max(Math.abs(u-11.5)-11.5,9-v,v-40);
    const level=Math.max(1-fall(8,20,sill),1-fall(0,14,wing));
    park+=(-6.5-park)*level;
  }
  park=nurseryGrade(x,z,park);
  // Keep the foot of the palace bank level at the north gallery.
  if(x< -36.5 && x> -97 && z> -2 && z<21) {
    const edge=Math.max(-93.35-x,x+39.25,10.85-z,z-13.15);
    const yard=Math.max(-93.35-x,x+66,2.4-z,z-18.8);
    park+=(20.72-park)*(1-fall(0,2.7,Math.min(edge,yard)));
  }
  if(x<0 && x> -159 && z> -84 && z<30) park=northWalkTerrain(x,z,park);
  if(z<95 || (x< -460 && z<255)) return park;
  const distance=bankDistance(x,z,lakeEdges),d=scallop(distance,x,z);
  // Keep both landings, the shed and the Seehaus sightline on their
  // surveyed section. Elsewhere a shallow shelf runs through water level.
  const wild=fall(0,36,Math.max(-170-x,x-41,z-355));
  const shelf=Math.abs(d)<25?wild*(.045-.023*Math.sin(.031*x+.052*z)):0;
  if(d<0) {
    const bed=d*(.25-(.11*wild+shelf)*(1-fall(0,4,-d)));
    const floor=lakeBed(x,z,bed);
    if(x< -171 || x>29 || z<378 || z>526) return floor;
    const inland=-bankDistance(x,z,islandEdges);
    // Flatten the silty margins in the lee. Blend back into the old
    // hillside above the wash and below the shoal, keeping the zero contour.
    const wash=(1-fall(1,7,Math.abs(inland)))*(1-fall(-72,-58,x))*
      fall(5,12,Math.hypot(x+99,z-404));
    const grade=.24+wash*(.048*Math.sin(.18*x-.103*z)+.031*Math.cos(.27*z+.09*x)-.022);
    if(x> -20 && inland>0) {
      // Retain the submerged bed and exact waterline. Firm, slightly
      // convex ground meets the first step just below its nosing.
      const run=fall(-20,-7,x),core=1-fall(1.76,3.55,Math.max(Math.abs(x),Math.abs(z-491)));
      const ridge=.29+.052*Math.sin(.76*x+.43*z)+.036*Math.cos(1.36*z-.27*x);
      const spit=Math.min(inland*grade,ridge+core*(.314-ridge));
      return inland*grade+run*(spit-inland*grade);
    }
    return Math.max(floor,Math.min(4.6,inland*grade));
  }
  // The small scallops in the waterline die out before the upper bank.
  // Round the shoulder where the rising bank meets the higher meadow.
  const run=d-wild*(d-distance)*fall(2,42,d);
  const slope=run*(.14-shelf*(1-fall(0,25,d)))+fall(0,160,run)*(2.8+rough*1.65);
  const shoulder=wild*fall(35,80,d)*Math.max(0,2-Math.abs(slope-park))**2/8;
  let height=park+fall(95,127,z)*(Math.min(0,slope-park)-shoulder);
  // Keep the long view from the north-west chamber across the grass.
  // Soften the brow beside the avenue, leaving both the parterre and
  // the spring intact. Paths and tree roots use the same ground surface.
  if(z>85 && z<244 && x<0 && x> -96) {
    const lawn=(1-fall(9,43,Math.abs(x+39+.036*z)))*fall(85,129,z)*(1-fall(210,244,z));
    height+=lawn*Math.min(0,28.08-.078*z-height);
  }
  // Retain the cut of the former eastern lawn. Its north edge sets
  // the mill-path grade and the long south slope opens onto the island.
  if(x> -221 && x< -59 && z>86 && z<338) {
    const [u,v]=lawnAxes(x,z);
    const edge=Math.max(Math.abs(u)-33,Math.abs(v)-20);
    const shoulder=Math.hypot(Math.max(0,Math.abs(u)-8),v+29.6)-16;
    height+=(15.24-height)*(1-fall(0,27,Math.min(edge,shoulder)));
    const blend=(1-fall(14,48,Math.abs(u)))*fall(20,32,v)*(1-fall(103,132,v));
    height+=Math.min(0,15.24-.137*(v-20)-height)*blend;
  }
  const section=channelAt(x,z),edge=section?.edge??Infinity;
  if(edge<85) {
    const margin=section.level+section.bed;
    height=margin+(height-margin)*fall(10,85,edge);
  }
  // Cut back the brow above the landing. A broad, even descent reaches
  // a resting place at the lake circuit, then a 1 in 10 gravel ramp.
  if(z>128 && z<316 && Math.abs(x)<41) {
    const across=Math.abs(x);
    const verge=1-fall(3,9+24*(1-fall(230,310,z)),across);
    const run=3.61+.099*Math.max(0,284-z)-.101*Math.max(0,z-290);
    height+=(run-height)*verge*fall(128,164,z)*(1-fall(311,316,z));
  }
  // The gravel meets the timber at a stone abutment. Keep the short
  // approach level across the width of the first plank.
  if(z>307 && z<316 && Math.abs(x)<4) {
    const blend=(1-fall(1.6,4,Math.abs(x)))*fall(307,311.9,z)*(1-fall(312,316,z));
    height+=(1.45-.112*(z-312)-height)*blend;
  }
  if(x> -49 && x< -8 && z>288 && z<341) {
    // Two separate gravel grades meet the service and family thresholds.
    const work=1-fall(0,6,Math.max(Math.abs(x+35.5)-5.5,295-z,z-321));
    height+=(Math.min(d*.28,.69+.127*Math.max(0,309.2-z))-height)*work;
    const guest=1-fall(0,5,Math.max(Math.abs(x+22)-6.8,299-z,z-335));
    const terrace=1.18+.101*Math.max(0,320-z)-.055*Math.max(0,z-321);
    height+=(Math.min(d*.24,terrace)-height)*guest;
    // The low end of the stepped gallery must remain clear of the bank.
    const link=1-fall(0,2,Math.max(Math.abs(x+29)-2,314-z,z-322));
    height+=(Math.min(height,.61+.16*clamp(x+30,0,3))-height)*link;
  }
  // Level the gravel behind the curved parapet, leaving a grass slope
  // to the shore and a gentle rise to the carriage recess.
  if(z>700 && z<780 && Math.abs(x+7)<56) {
    const rise=3.5+.196*Math.max(0,Math.min(24,z-727));
    const blend=(1-fall(10,44,Math.abs(x+7)))*fall(700,711,z)*(1-fall(757,779,z));
    height+=(rise-height)*blend;
  }
  return height;
}
function footLeat(x,z) {
  return Math.abs(x+475.5)<.88 && z>=124.4 && z<=138.5;
}
function raceDeck(x,z) {
  return x< -440.82 && x> -444.64 && Math.abs(z-232.58)<=4.85;
}
export function onIsland(x,z) {
  return z>393 && z<502 && x<7 && x> -148 &&
    (islandDeck(x,z)!==null || bankDistance(x,z,islandEdges)<-.65);
}
import {northDeck,northShelterBlocked,northShelterView} from './northShelter.js';
import {inletDeck,inletView} from './inletWalk.js';
export function ground(x,z,previousFloor) {
  if(x>164&&x<168&&z>399&&z<402){
    const deck=iceLandingFloor(x,z);
    if(deck!==null)return deck;
  }
  if(z>640 && z<1600){
    const y=westFloor(x,z)??westDeck(x,z)??westLandFloor(x,z);
    if(y!=null)return y;
  }
  if(x< -578 && z>675 && z<681){
    const deck=northDeck(x,z,terrain);
    if(deck!==null)return deck;
  }
  if(gardenRoof(x,z))return terrain(x,z)+.065;
  const inletY=inletDeck(x,z);
  if(typeof inletY==='number')return inletY;
  if(x>=129 && x<=153 && z>=-377 && z<=-331)
    return terrain(x,z)+ridingHallRise(x,z);
  if(x>=75.5 && x<=110.5 && z>=-387.5 && z<=-322.5)return terrain(x,z)+.06;
  if(x>=138 && x<=144 && z>=-331 && z<=-318)return terrain(x,z)+.04;
  const spanY=burnDeck(x,z);
  if(typeof spanY==='number')return spanY;
  const roomFloor=nahujFloor(x,z,terrain);
  if(roomFloor!==null)return roomFloor;
  if(z>=72 && z<=258){
    const step=terraceStep(x,z);
    if(step!==undefined)return step;
  }
  if(z>705 && z<717 && x> -99 && x< -87){
    const step=loggiaFloor(x,z);
    if(step!==null)return step;
  }
  const pad=farmFloorAt(x,z);
  if(pad)return terrain(pad.x,pad.z)+pad.rise;
  const level=workingRoom(x,z,false,terrain,previousFloor);
  if(level!==null)return level;
  if(inOffice(x,z))return officeFloor(x,z,terrain);
  if(onStage(x,z)) return stageY;
  if(z< -9998 && z> -10630 && x>4290 && x<4520 &&
     districtOffices.some(b=>Math.abs(x-b.x)<=b.w/2 && Math.abs(z-b.z)<=b.d/2))return terrain(x,z)+.11;
  if(z<-10409&&z>-10454&&x>4270&&x<4305){
    const rise=faraRise(x,z);
    if(rise>0)return terrain(4291,-10422.5)+rise;
  }
  const span=crossingAt(x,z);
  if(span)return bridgeLevel(span);
  if(z<-12952&&z>-12961)return trainFloor(x,z)??regionGround(x,z)??terrain(x,z);
  if(x<0 && x> -75 && z> -68 && z<18) {
    const stair=northWalkHeight(x,z);
    if(stair!==undefined) return stair;
  }
  if(z<-2340) return regionGround(x,z)??terrain(x,z);
  const platform=retreatFloor(x,z,terrain)??privyFloor(x,z,terrain)??belwederFloor(x,z)??stairSurface(x,z,terrain)??coveSteps(x,z,terrain)??woodlandDeck(x,z)??seeDeck(x,z)??islandDeck(x,z)??outerStage(x,z)??shedFloor(x,z);
  if(platform!==null) return platform;
  const landing=churchApproachHeight(x,z,terrain)??serviceLanding(x,z,terrain);
  if(landing!=null) return landing;
  if(funeralSteps(x,z)) {
    const tread=Math.min(2,Math.floor((z-funeral.z-4.5)/.395));
    return terrain(funeral.x,funeral.z)+funeral.floor-.135*tread;
  }
  if(courtGround(x,z)) return palaceFloor+.055-.295*clamp((courtSurvey.back-z)/11,0,1);
  // Walk the two nosings continuously, as on the garden stair. The
  // half-going at each end centres each change of height on its riser.
  if(Math.abs(x)<3.18 && z<=court.z && z>=court.z-stepFoot-courtGoing/2)
    return palaceFloor-courtRiser*clamp((court.z-z-courtLanding)/courtGoing+.5,0,2);
  if(onSteps(x,z)) return terrain(churchX,churchZ)+stepHeight(z);
  if(footLeat(x,z)) return .85;
  if(raceDeck(x,z)) return Math.abs(z-232.58)>4.5?.725:.85;
  if(Math.abs(x-house.x)<35 && Math.abs(z-house.z)<34) {
    const [u,v]=fromHill(x,z);
    if(Math.abs(u)<5.25 && v< -10.4 && v> -12.7) return house.floor-.12+.69*(v+10.4)/2.3;
    if(Math.abs(u+7.42)<.96 && v<= -10.4 && v> -11.68) return house.floor-.12+.69*(v+10.4)/1.28;
    if(Math.abs(u)<5.25 && v>18.4 && v<20.55) return house.floor-.12-.69*(v-18.4)/2.15;
    if(u>25.5 && u<27.65 && v>10 && v<15.2) return house.floor-.12-.69*(u-25.5)/2.15;
    if(Math.abs(u)<=25.5 && v>=10.4 && v<=seeEdge(u)) return house.floor-.12;
    if(Math.abs(u)<5.25 && Math.abs(v)>=6.4 && Math.abs(v)<=10.4) return house.floor-.12;
    if(Math.abs(u+7.42)<.96 && v<=-10.4 && v>=-11.68) return house.floor-.81+.69*(11.68+v)/1.28;
    if(Math.abs(u)<5.25 && v< -10.4 && v>=-12.7) return house.floor-.81+.69*(12.7+v)/2.3;
  }
  const deckY=loggiaHeight(x,z);
  if(deckY!==undefined) return deckY;
  const terrace=esplanadeFloor(x,z);
  if(terrace!==undefined)return terrace;
  if(Math.abs(x)<6.45 && z>=westTop && z<westFoot) return palaceFloor-(z-westTop)*riser/westGoing;
  if(hallAccess(x,z)===true) return hallFloor(x,z);
  const floor=follyHeight(x,z);
  if(floor!==null) return floor;
  const crossing=deck(x,z);
  if(typeof crossing==='number') return crossing;
  return terrain(x,z)+gardenRise(x,z);
}

import {paddockRails,paddockView,paddockHorses} from './paddockPlan.js';
const boundaries=[...paddockRails,...paddockHorses.map(([x,z,a])=>
  [x,z,x+1.45*Math.sin(a),z+1.45*Math.cos(a)]),...railLines,...gardenWalls,...fences];
const properties=[...villageLots,...innYardLots,...domesticLots].map(lot=>{
  const [x,z,w,d,angle=0]=lot;
  return [x,z,w/2+.38,d/2+.38,Math.cos(angle),Math.sin(angle),farmAccess.get(lot)];
});
// West-end markers and mounds share one footprint. Narrow clearance
// between neighbouring plots leaves the grass aisles open to walkers.
for(const {x,z,width,length} of graves)
  properties.push([x,z-length/2+.18,width/2+.14,length/2+.17,1,0]);
properties.push([...calvary,1.04,1.04,1,0]);
const walls=[
  ...[...stableLots,...farmBuildings,...millBuildings,...lodges].map(([x,z,w,d])=>[x-w/2,x+w/2,z-d/2,z+d/2]),
  [-52,52,court.z+2.5,0],[-13,13,court.z,0],[-17,17,0,2.5],
  [52,66,-77,2],[-66,-52,-77,2],
  [-3.90,-3.18,court.z-apronDepth,court.z-apronDepth+.72],[3.18,3.90,court.z-apronDepth,court.z-apronDepth+.72],
  [-2.99,-1.7,court.z-1.39,court.z],[1.7,2.99,court.z-1.39,court.z],
  ...e2Plan(false).floors.map(([e,s,u,v])=>[s,v,-11-u,-11-e]),
  // Allow a lateral step only where the lowest tread meets the gravel.
  [-6.45,-6.45,westTop,westFoot-2*westGoing],[6.45,6.45,westTop,westFoot-2*westGoing],
  [-39,-31,310,323],
  [-11.4,-9,311.58,312.42],[11.6,14,313.58,314.42],
  ...buildings.filter(([kind])=>!yardKinds.includes(kind)).map(([,x,z,w,d])=>[x-w/2,x+w/2,z-d/2,z+d/2]),
  ...roseSeats.map(({x,z})=>[x-.5,x+.5,z-2.6,z+2.6])
];

export const trees=[];
// A galloping horse takes several samples per frame. Index each obstacle
// in every 32 m square it touches, with clearance for the rider.
function spatialIndex(items,bounds) {
  const cells=new Map();
  let indexed=0;
  return (x,z)=>{
    while(indexed<items.length) {
      const item=items[indexed++],[u,v,a,b]=bounds(...item);
      for(let i=Math.floor(u/32);i<=Math.floor(a/32);i++)
        for(let j=Math.floor(v/32);j<=Math.floor(b/32);j++) {
          const key=256*i+j;
          if(!cells.has(key)) cells.set(key,[]);
          cells.get(key).push(item);
        }
    }
    return cells.get(Math.floor(x/32)*256+Math.floor(z/32))??[];
  };
}
const nearTrees=spatialIndex(trees,(x,z,r)=>[x-r,z-r,x+r,z+r]);
// Probe all cells covered by the planting circle, including either
// side of a grid line. The walking index already holds the trunk centres.
export function treeWithin(x,z,r) {
  const left=Math.floor((x-r)/32),right=Math.floor((x+r)/32);
  const top=Math.floor((z-r)/32),bottom=Math.floor((z+r)/32);
  for(let i=left;i<=right;i++)for(let j=top;j<=bottom;j++){
    for(const [u,v] of nearTrees(32*i,32*j))
      if((x-u)**2+(z-v)**2<r*r)return true;
  }
  return false;
}
const nearProperties=spatialIndex(properties,(x,z,w,d)=>{
  const r=Math.hypot(w,d);
  return [x-r,z-r,x+r,z+r];
});
const nearBoundaries=spatialIndex(boundaries,(x,z,a,b)=>
  [Math.min(x,a)-1,Math.min(z,b)-1,Math.max(x,a)+1,Math.max(z,b)+1]);
// Shallow gravel crossings can be ridden. Deeper pools exceed the limit.
// Measure from the local water surface, including the falling village reach.
// null denotes a dry route. Zero includes the soft bank off the walking path.
export const wadeLimit=1.05;
export function wadeDepth(x,z) {
  if(z>640 && z<1200 && (westDeck(x,z)!=null || westLandFloor(x,z)!=null))return null;
  if(inletDeck(x,z)!==null)return null;
  if(onStage(x,z)) return null;
  const pool=pondWater(x,z);
  if(pool!==null) return Math.max(0,pool-terrain(x,z));
  if(crossingAt(x,z)||burnDeck(x,z)!==null)return null;
  // The receiving brook sets the level across the mouth of a feeder.
  const q=burnAt(x,z),section=channelAt(x,z);
  if(q && q.edge<.35 && (section?.edge??Infinity)>=0 && flowing(q.index))
    return Math.max(0,q.level-terrain(x,z));
  if(seeDeck(x,z)!==null || woodlandDeck(x,z)!==null || onIsland(x,z) || outerStage(x,z)!==null || shedFloor(x,z)!==null) return null;
  if((section?.edge??Infinity)>=.75 && (z<=200 || shore(x,z)>=2.4)) return null;
  if(hallAccess(x,z)===true || onLanding(x,z) || raceDeck(x,z) || typeof deck(x,z)==='number') return null;
  return Math.max(0,(section?.level??0)-terrain(x,z));
}

export function canStand(x,z,mounted=false,previousFloor) {
  if(x>161&&x<169&&z>396&&z<403&&iceLandingBlocked(x,z,mounted))return false;
  if(z>640 && z<1885){
    if(westBridgeBlocked(x,z,mounted)||westLandBlocked(x,z,mounted))return false;
    if(westDeck(x,z)!=null || westLandFloor(x,z)!=null)return !mounted;
    const access=westAccess(x,z,mounted);
    if(access!=null)return access;
  }
  if(x< -114 && northShelterBlocked(x,z,mounted))return false;
  const inletAccess=inletDeck(x,z,mounted);
  if(inletAccess!==null)return inletAccess!==false;
  if(x>2 && x<155 && z< -275 && z> -429){
    const access=ridingHallAccess(x,z,mounted);
    if(access!==null)return access;
    if(ridingGroundsBlocked(x,z,mounted))return false;
  }
  if(mounted && x>84 && x<113 && z> -134 && z< -126 && inStore(x,z))return false;
  if(courtScreenBlocked(x,z))return false;
  if(terraceBlocked(x,z,mounted)||bosquetBlocked(x,z,mounted))return false;
  if(esplanadeRail(x,z) || (mounted && (esplanadeFloor(x,z)!==undefined || Math.abs(x)<6.45 && z>=westTop && z<westFoot)))return false;
  if(Math.abs(x)>47 && Math.abs(x)<150 && z>1 && z<87) {
    if(arcadeBlocked(x,z))return false;
    if(mounted && loggiaHeight(x,z)!==undefined) return false;
    for(const [l,r,n,f] of loggiaWalls)
      if(x>l-.27 && x<r+.27 && z>n-.27 && z<f+.27) return false;
  }
  if(seeDeck(x,z)!==null || woodlandDeck(x,z)!==null) return !mounted;
  if(z>690 && z<730 && x< -47 && x> -98 && seeArcadeBlocked(x,z,mounted))return false;
  if(z>705 && z<740 && x> -99 && x< -77){
    if(loggiaBlocked(x,z,mounted)||haltBlocked(x,z))return false;
    if(loggiaFloor(x,z)!==null)return true;
  }
  if(mounted && Math.abs(x-footBridge[0])<5 && Math.abs(z-footBridge[1])<1.2)return false;
  const room=workingRoom(x,z,mounted,null,previousFloor,terrain);
  if(room!==null)return room;
  const office=officeAccess(x,z,mounted);
  if(office!==null)return office;
  if(z< -13050){const ok=railWalk(x,z);if(ok!==undefined)return ok;}
  if(onStage(x,z)) return !mounted;
  const smallBridge=burnDeck(x,z,mounted);
  if(smallBridge!==null)return smallBridge!==false;
  if(crossingAt(x,z))return true;
  if(medForestBlocked(x,z)||medBlocked(x,z)||northStationBlocked(x,z)||northVergeBlocked(x,z)||districtWet(x,z)||districtBlocked(x,z,mounted)||yardBlocked(x,z)||districtFieldBlocked(x,z,mounted))return false;
  if(!mounted && (churchOutside(x,z)||serviceExteriorStep(x,z))) return true;
  if(Math.abs(x-CASTLE.x)<35 && Math.abs(z-CASTLE.z)<35) {
    if(blockedRuin(x,z,mounted)) return false;
    const keep=castleStep(null,x,z,mounted);
    if(keep!==null) return keep;
  }
  if(z<-12650 && railSurface(x,z,0,mounted,true)===false)return false;
  if(z<-12650 && stationBlocked(x,z,mounted))return false;
  if(z<-9900 && z>=-12650 && (townBlocked(x,z,mounted)||marketBlocked(x,z)))return false;
  if(z<-4800 && z>-10100 && eastBlocked(x,z,mounted))return false;
  if(z<-2244 && (!regionClear(x,z)||lowerBlocked(x,z)||monasteryBlocked(x,z,mounted))) return false;
  if(z<-3400) return insideBoundary(x,z) && !hitsTrunk(x,z,mounted);
  if(courtGround(x,z)) return !mounted;
  if(mounted && funeralSteps(x,z)) return false;
  if(mounted && Math.abs(x)<3.18 && z<=court.z && z>court.z-courtFoot) return false;
  if(!mounted) {
    const site=openingAt(x,z);
    if(site && (x-site.x)*site.dx+(z-site.z)*site.dz>0) return true;
  }
  if(onSteps(x,z) && (mounted || z<churchZ+18.16 || (z<churchZ+18.55 && Math.abs(x-churchX)>1.02))) return false;
  if(!insideBoundary(x,z) || nearby(x,z,mounted?1.45:1.17) || hitsTrunk(x,z,mounted)) return false;
  const access=hallAccess(x,z);
  if(access!==null) return access && !mounted;
  if(onLanding(x,z)) return true;
  if(outerStage(x,z)!==null || shedFloor(x,z)!==null) return !mounted;
  const isle=islandAccess(x,z);
  if(isle!==null) return isle && !mounted;
  if(retreatsBlocked(x,z,mounted) || belwederBlocked(x,z,mounted) || blockedByRock(x,z,mounted) || blockedFolly(x,z,mounted)) return false;
  const crossing=deck(x,z);
  if(crossing!==null) return crossing!==false;
  const depth=wadeDepth(x,z);
  if(depth!==null && (!mounted || depth>wadeLimit)) return false;
  if(mounted && atSluice(x,z)) return false;
  if(x< -420 && x> -529 && z>=124 && z<260) {
    if(raceDeck(x,z)) return true;
    if(footLeat(x,z)) return !mounted;
    if(Math.hypot(x+468.61,z-202.98)<1.9 || raceBlocked(x,z)) return false;
  }
  if(boundaryBlocked(x,z,mounted) || marketBlocked(x,z) || gateBlocked(x,z,mounted) || (x> -633 && x< -450 && z> -164 && z< -8 && approachBlocked(x,z,mounted)) || parkAmenityBlocked(x,z,mounted) || parkSeatBlocked(x,z) || gardenSeatBlocked(x,z)) return false;
  if(orangeBlocked(x,z) || productionBlocked(x,z,mounted) || gardenBlocked(x,z,mounted) || privyBlocked(x,z,mounted)) return false;
  if(inParterreBed(x,z) || esplanadeBlocked(x,z) || inBorder(x,z)) return false;
  if(Math.abs(x-house.x)<35 && Math.abs(z-house.z)<34) {
    const [u,v]=fromHill(x,z);
    if(Math.abs(u)<25.85 && Math.abs(v)<(Math.abs(u)>4.92?10.76:v>0?6.98:6.78)) {
      const door=!mounted && seeSill(u,v);
      return !!door && (v-door.v)*door.side<0;
    }
    // The open leaves project from their jambs into the loggias.
    if(Math.abs(u)<8.5 && Math.abs(v)<12) for(const d of seeDoors) {
      const distance=(d.v-v)*d.side, lateral=Math.abs(u-d.south);
      if(distance>=0 && distance<d.clear+.55 && lateral>=d.clear && lateral<d.clear+.51) return false;
    }
    // Stone parapet, open at the three garden arches and south steps.
    if(Math.abs(u)>5.19 && Math.abs(u)<25.65 && v>14.49 && Math.abs(v-seeEdge(u)+.23)<.43) return false;
    if(onTerraceFixture(u,v)) return false;
    if(Math.abs(v)>9.33 && Math.abs(v)<10.84 && (Math.abs(Math.abs(u)-1.66)<.66 || Math.abs(Math.abs(u)-4.98)<.66)) return false;
  }
  for(const [a,b,w,d,c,s,farm] of nearProperties(x,z)) {
    const u=x-a,v=z-b;
    if(farm?farm.blocked(u,v,mounted):Math.abs(u*c+v*s)<w && Math.abs(v*c-u*s)<d) return false;
  }
  // The gates are fully open within 3.5 m. Keep clear of the folded leaves.
  if(x>roseLeft-2 && x<roseRight+2 && z>roseGate-2 && z<roseEnd+2) for(const leaf of wicketLeaves) {
    const u=x-leaf.x,v=z-leaf.z;
    const along=(v*leaf.dx-u*leaf.dz)*leaf.swing;
    if(along>=0 && along<leaf.span+.17 && Math.abs(u*leaf.dx+v*leaf.dz)<.29) return false;
  }
  for(const [a,b,c,d] of nearBoundaries(x,z)) {
    const t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2),0,1);
    if((x-a-t*(c-a))**2+(z-b-t*(d-b))**2<.31) return false;
  }
  for(const [x0,x1,z0,z1] of walls)
    if(x>x0-.38&&x<x1+.38&&z>z0-.38&&z<z1+.38) return false;
  for(const [a,b,r,tub] of nearTrees(x,z)) if((tub!==true || gardenSummer!==false) && Math.abs(x-a)<r && (x-a)**2+(z-b)**2<r*r) return false;
  return true;
}
import {lakeLawnViews,gardenPlaces,gardenAdditions,flowerView,westernViews} from './gardenPlaces.js';
export const retreatViews=retreatSites.map(({x,z,yaw,c,s},i)=>{
  const d=i===1?1.6:1.25;
  return {label:['Oak seat','Swiss shelter','Rock seat'][i],slug:['oak-seat','swiss-shelter','rock-seat'][i],
    x:x+d*s,z:z-d*c,yaw,pitch:-.07,aliases:'Belweder woodland walk'};
});
// Append the civic survey after the earlier numbered viewpoints.
const civicSurvey=new Set(['gendarmerie','village-fire','road-keeper',
  ...districtOffices.map(b=>'drohobycz-'+b.office.id)]);
export const views=[
  {label:'Parterre',x:0,z:89,yaw:0,pitch:.065},
  {label:'Court',x:0,z:courtGateZ+6,yaw:Math.PI,pitch:.104},
  {label:'Terrace',x:0,z:7.2,yaw:Math.PI,pitch:-.105},
  {label:'Landing',x:0,z:339.88,yaw:Math.PI,pitch:-.025},
  {label:'Survey',x:-337,z:223,y:263,yaw:1.55,pitch:-.656},
  {label:'Lake house',x:guestHalt[0],z:guestHalt[1],yaw:house.angle-Math.PI,pitch:.14,aliases:'Seehaus west bank guest house'},
  {label:'Orangery',x:-265,z:-24,yaw:-Math.PI/2,pitch:.028},
  {label:'Rose garden',x:roseCentre,z:110,yaw:3.14,pitch:-.075},
  {label:'Kitchen court',x:82.4,z:-45,yaw:Math.PI/2,pitch:.27},
  {label:'Chapel',x:101,z:43,yaw:0,pitch:.02,aliases:'house chapel south wing'},
  {label:'Marian grotto',aliases:'Grotto Grota Matki Bożej Mariengrotte Immaculata Mary',x:-27,z:264.15,yaw:0,pitch:.185},
  {label:'South lawn',x:180,z:-71,yaw:-1.05,pitch:.02,aliases:'south lawn chapel south wing south garden'},
  {label:'Ice-house',x:151,z:109,yaw:1.66,pitch:.08},
  {label:'First weir',aliases:'dam grobla jaz spillway',x:-443.5,z:303,yaw:1.52,pitch:-.055},
  {label:'Lower mill',aliases:'młyn młynarz watermill grist mill millstones',x:-470,z:105,yaw:-1.86,pitch:.19},
  {label:'Deer walk',x:282,z:177,yaw:-1.94,pitch:-.07},
  {label:'Home farm',x:-190,z:-590,yaw:1.29,pitch:.095},
  {label:'Main park gate',x:-495,z:-38.25,yaw:1.669,pitch:.084},
  {label:'Upper mill site',x:539.07,z:586.12,yaw:-2.404,pitch:-.09},
  {label:'Mill yard',x:-452,z:115,yaw:-1.23,pitch:.08},
  bridgeView,
  {label:'Well',x:-676.62,z:-114.11,yaw:-2.08,pitch:.12},
  churchView,
  {label:'Cerkiew',x:-713,z:-86,yaw:.025,pitch:.21},
  {label:'Inn',aliases:'karczma tavern public room Wirthshaus',x:-653.32,z:-159.74,yaw:-.97,pitch:.095},
  {label:'Drohobycz road',x:-596,z:-240,yaw:-2.42,pitch:.058},
  {label:'Village survey',x:-530,z:-167,y:153,yaw:-1.75,pitch:-.73},
  {label:'Forge',aliases:'village smith blacksmith kuźnia',x:-712.54,z:37.35,yaw:-1.68,pitch:.10},
  {label:'Lower houses',x:-561.09,z:-312.65,yaw:-.88,pitch:.10},
  {label:'Stable yard',x:138,z:-249,yaw:-1.82,pitch:.105},
  {label:'Granary',x:-101,z:-632,yaw:1.83,pitch:.28},
  {label:'Orchard fork',x:196,z:-184,yaw:1.29,pitch:.012},
  {label:'Seehalle',x:hall.x,z:hall.z+3.2,yaw:Math.PI+.15,pitch:-.09},
  {label:'Boathouse',x:-35,z:318.4,yaw:Math.PI-.29,pitch:-.265},
  ...edgeViews,...outViews,...landViews,woodView,
  {label:'Island Belvedere',x:-98,z:430.5,yaw:Math.PI,pitch:.329},
  peonyView,
  {label:'Kitchen',x:94.35,z:-45,yaw:Math.PI/2,pitch:.01},
  {label:'Servants’ annexe',x:105.125,z:-90.8,yaw:0,pitch:.01},
  {label:'Orange garden',slug:'orange-garden',x:-212,z:-24,yaw:-Math.PI/2,pitch:.02,aliases:'orange trees citrus reflecting basin'},
  ...gardenViews,funeralView,...hillViews,...retreatViews,lowerView,
  ...villageViews.filter(v=>v.slug!=='smith' && v.slug!=='post-office' && !civicSurvey.has(v.slug)),
  {label:'Hryniuks’ former cottage',slug:'hryniuk',aliases:'Petro Mykola Hryniuk family farm cottage 1',x:241,z:-322,yaw:Math.PI/2,pitch:.04},
  {label:'Family orchard',slug:'family-orchard',aliases:'apple trees pears sad jabłonie Birnen',x:239,z:-218,yaw:1.76,pitch:.035},
  ...lowerViews,...eastViews.filter(v=>!civicSurvey.has(v.slug)),...townViews.filter(v=>!civicSurvey.has(v.slug)),...stationViews,...railViews,...districtViews.slice(0,-luzekViews.length),...northStationViews,
  {label:'Garden pump',slug:'garden-pump',aliases:'cistern potting shed watering Gartenschuppen inspekty',
    x:-260.3,z:-102.04,yaw:-Math.PI/2,pitch:-.19},paddockView
];

surveyDistrict(roadSurface,[...districtBuildings,...medLots,...forestLots]);
addProspects(views,terrain);
// Stable shortcuts, without changing existing camera or survey indices.
for(const v of [...growthViews,...worksViews,...pastureViews]){
  v.slug=v.label.normalize('NFD').replace(/[\u0300-\u036f’]/g,'').toLowerCase().replaceAll(' ','-');
  if(!['manorial-civil-office','estate-fire-depot','revenue-inspection-room'].includes(v.slug))views.push(v);
  else civicSurvey.add(v.slug);
}
views.push(...medPins,...medViews,...forestViews,...luzekViews);
views.push(...railwayViews);

views.push(...gardenPlaces);

// Preserve saved view indices. Each arrival stands on the gravel, clear of the seat.
views.push(
  {label:'Mill cascade',slug:'mill-cascade',aliases:'weir falls millrace',x:-448,z:291,yaw:2.25,pitch:-.14},
  {label:'Woodland bridge',slug:'woodland-bridge',aliases:'upper brook inlet oak crossing',x:508,z:595,yaw:1.57,pitch:-.085},
  {label:'Alder bridge',slug:'alder-bridge',aliases:'northern feeder brook rustic crossing',x:-102,z:719,yaw:-2.2,pitch:-.105}
);
views.push(
  {...loggiaView,label:'Alder loggia',slug:'erlenloggia',aliases:'Erlenhain alder grove loggia ionic tea shelter'},
  {label:'Alder carriage halt',slug:'erlen-halt',aliases:'carriage recess mounting block',x:-82.5,z:734,yaw:-.46,pitch:-.14},
  {label:'Brook footbridge',slug:'erlensteg',aliases:'Erlenhain alder grove brook walk',x:footBridge[0],z:footBridge[1],yaw:.08,pitch:-.21}
);

// Append after all legacy views to preserve saved indices. These are
// descriptive camera positions along the road, not extra settlements.
export const roadViews=[
  [-1,2607,-7827,"Post road beyond Lisznia"],
  [0,-2460,2180,"Western approach to Niedźwiedza"],
  [1,-841,-3037,"Monastery road bend"],
  [2,2412,-4692,"Bar valley road"],
  [3,4733,865,"Jasienica hill road"],
  [5,-2200,-6324,"South of Bronica"],
  [6,305,-5914,"Eastern monastery road"],
  [8,-6180,-4510,"Łużek road junction"],
  [9,-4924,-8022,"Trudnica valley road"],
  [10,-7203,-8744,"Prusy–Wola road"],
  [11,270,-9020,"Northern fork road"],
  [11,-789,-10668,"Dobrowlany road bend"],
  [11,-2630,-12510,"Southern approach to Dobrowlany"],
  [16,-7260,-3303,"Nowoszyce road"],
  [17,-5970,-1550,"West of Łużek Dolny"]
].map(([route,south,west,label])=>{
  const line=route<0?regionalRoad:districtRoutes[route][0];
  const gap=([x,z])=>(x-south)**2+(z-west)**2;
  const i=line.reduce((best,p,j)=>gap(p)<gap(line[best])?j:best,0);
  const [x,z]=line[i],[a,b]=line[Math.max(0,i-1)],[u,v]=line[Math.min(line.length-1,i+1)];
  return {x,z,label,yaw:Math.atan2(u-a,b-v),pitch:.06,
    slug:'road-'+route+'-'+south,aliases:'wayside road stop gościniec przy drodze Landstraße Wegpunkt'};
});
views.push(...roadViews,woodlandPier,...gardenAdditions,flowerView);

// Preserve every existing saved view index.
views.push(
  {label:'Carriage porch',slug:'carriage-porch',x:0,z:court.z-9.5,yaw:Math.PI,pitch:.28,aliases:'boarding carriage stop podjazd Vorfahrt'},
  {label:'Lime avenue',slug:'lime-avenue',x:0,z:-298,yaw:Math.PI,pitch:.026,aliases:'Aleja lipowa Lindenallee'},
  {label:'Oval lawn',slug:'oval-lawn',x:0,z:courtOval.z-23,yaw:Math.PI,pitch:.085,aliases:'gazon trawnik Rasen cour d’honneur'},
  {label:'Court grille',slug:'court-grille',x:0,z:courtGateZ-8,yaw:Math.PI,pitch:.062,aliases:'brama paradna Ehrenhofgitter'}
);
views.push(...westernViews,
  {label:'Eastern park',slug:'eastern-park',x:eastHalt[0],z:eastHalt[1],yaw:Math.PI,pitch:.045,aliases:'Eastern meadow East lawn Park wschodni Ostpark'},
  {label:'Threshing barn',slug:'threshing-barn',x:-132,z:-606,yaw:-Math.PI/2,pitch:.04},
  {label:'Farm smithy',slug:'farm-smithy',x:-172,z:-532,yaw:Math.PI/2,pitch:.155}
);

// Preserve bookmarks in all earlier releases.
views.push(...fieldViews,...nahujowiceViews);
import {seeArcadeBlocked,seeDeck,seePier} from './seeWalk.js';
import {alderLink,outerVisits,parkVisits,landingWalk} from './parkWalks.js';
views.push(...parkVisits);

// Keep ground arrivals at the feet of the roof stairs. These bookmarks also
// work when a visitor has just dismounted or restores a saved estate view.
export const palaceWalks=[
  {label:'Grand esplanade',slug:'esplanade',x:0,z:12,yaw:Math.PI,pitch:-.12,aliases:'terrace grand promenade esplanada'},
  ...[-1,1].flatMap(sign=>{
    const side=sign<0?'North':'South',slug=side.toLowerCase();
    return [
      {label:side+' inner court',slug:slug+'-inner-court',x:sign*courtSurvey.gate,z:(courtSurvey.back+courtSurvey.front)/2,yaw:sign*1.3,pitch:.16},
      {label:side+' roof stair',slug:slug+'-roof-stair',x:sign*roofSteps[0][0],z:roofSteps[0][1],yaw:Math.PI,pitch:.35,aliases:'roof walk terrace promenada dachowa Dachpromenade'},
      {label:side+' garden arcade',slug:slug+'-garden-arcade',x:sign*loggiaStair.axis,z:(loggiaBounds.back+loggiaBounds.front)/2,yaw:sign*1.95,pitch:.03}
    ];
  })
];
views.push(...palaceWalks,...terraceViews,...bosquetViews,stagView);

// Keep the old house bookmark and add the new stops after all saved indices.
// Look down the covered walk from the bend, towards the guest porch.
const [walkX,walkZ]=alderLink.at(-3),[porchX,porchZ]=alderLink.at(-1);
views.push(seePier,{label:'Covered walk',slug:'seehaus-walk',x:walkX,z:walkZ,
  yaw:Math.atan2(porchX-walkX,walkZ-porchZ),pitch:-.065,aliases:'Seehaus Erlenloggia arcade kryte przejście Laubengang'});

// Append the new walks without renumbering earlier saved viewpoints.
views.push(...outerVisits,{label:'South summer house',slug:'summer-house',x:103,z:138,yaw:0,pitch:.08},{label:'Household court',slug:'household-court',x:98,z:-144,
  yaw:Math.PI,pitch:.034,aliases:'stores service yard kitchen courtyard provisions pump wood store oficyna pompa skład drewna Wirtschaftshof Vorräte Holzlager Hofpumpe'});

views.push(
  {label:'North wood',slug:'north-wood',x:northWoodHalt[0],z:northWoodHalt[1],yaw:1.05,pitch:.04,aliases:'beech ride las północny Nordholz'},
  {label:'North meadow',slug:'north-meadow',x:northEastHalt[0],z:northEastHalt[1],yaw:2.26,pitch:.04,aliases:'northern park łąka północna Nordwiese'},
  {label:'Mill lane',slug:'mill-lane',x:-467,z:30,yaw:1.39,pitch:.04,aliases:'lower mill access droga młyńska Mühlweg'}
);

views.push(...porters.map(({x,z,sign},i)=>({
  label:i?'Waiting lodge':'Porter’s lodge',slug:i?'waiting-lodge':'porter-lodge',
  aliases:'park gate lodge brama stróżówka Pförtnerhaus '+(i?'poczekalnia Wartehaus':'portiernia'),
  x:x-3,z:z-sign*3.94,yaw:Math.atan2(3,-sign*4),pitch:.08
})));

// Keep all existing tour indices stable, including the northern grain farm.
views.push(
  {label:'Stable avenue',slug:'stable-avenue',aliases:'Grand stables clock chestnuts',x:67,z:-255,yaw:Math.PI/2,pitch:.052},
  {label:'Covered riding school',slug:'riding-school',x:141,z:-315,yaw:0,pitch:-.12,aliases:'riding hall indoor arena horses kryta ujeżdżalnia Reithalle'},
  {label:'Home farm court',slug:'home-farm-court',aliases:'folwark dairy harness workshop',x:214,z:-368,yaw:-2.1,pitch:.02},
  {label:'Wash-house',slug:'laundry-yard',aliases:'laundry drying green pralnia Wäscherei',x:206,z:-230,yaw:Math.PI/2,pitch:.03}
);

views.push(
  {label:'Open manège',slug:'open-manege',x:120,z:-355,yaw:-Math.PI/2,pitch:.06,aliases:'outdoor arena manege plac do jazdy Reitplatz'},
  {label:'North paddock',slug:'north-paddock',x:60,z:-355,yaw:-Math.PI/2,pitch:.05,aliases:'exercise paddocks grazing padok północny Nordkoppel'}
);

// Append destinations so saved journeys retain all older view indices.
for(const v of [...settlementViews,...workerViews]){
  v.slug??=v.label.normalize('NFD').replace(/[̀-ͯ’]/g,'').toLowerCase().replaceAll(' ','-');
  views.push(v);
}

views.push({label:'Column of Heracles',slug:'island-obelisk',x:-16,z:491.1,yaw:1.565,pitch:.338,
  aliases:'Heracles Hercules Herakles Herkules Ceryneian hind island column Sarnowski monument obelisk na wyspie Inselobelisk'});

views.push(inletView);
views.push(...roundViews);

views.push(...holdingViews.slice(0,-1),northShelterView,holdingViews.at(-1));

// Upper district stops are appended after the older saved destinations.
views.push(
  {label:'Stackyard',slug:'stackyard',x:-854,z:689,yaw:-1.57,pitch:.04,aliases:'stogi sterty Feimenhof'},
  {label:'West cottages',slug:'west-cottages',x:-820,z:823.05,yaw:Math.PI,pitch:.045,aliases:'domy służby folwarcznej Landarbeiterhäuser'},
  {label:'Upper village well',slug:'upper-well',x:-1120,z:990,yaw:1.57,pitch:.04,aliases:'studnia Sarnów Górny Dorfbrunnen'},
  {label:'Orchard shrine',slug:'orchard-shrine',x:-1330,z:1219.75,yaw:-.55,pitch:.09,aliases:'kapliczka sad Bildstock'},
  {label:'Forest crofts',slug:'forest-crofts',x:-1651,z:1451,yaw:-1.1,pitch:.02,aliases:'zagrody leśne Waldhöfe'}
);
views.push(...westVisits,iceLandingView,
  {label:'Daily ice store',slug:'kitchen-ice',x:105.125,z:-62.4,yaw:Math.PI,pitch:.05,
    aliases:'cold larder kitchen receiving room ice delivery spiżarnia Kühlkammer',promenade:iceCart});

views.push(villageViews.find(v=>v.slug==='post-office'));
views.push(...lakeLawnViews,...courtStops);
views.push(...[...villageViews,...worksViews,...eastViews,...townViews].filter(v=>civicSurvey.has(v.slug)));
