import {levels as palaceSurvey} from './schemePlan.js';
import {e2Inside} from './e2Plan.js';
import {westVisits} from './westVisits.js';
import {westFootprints} from './westHousePlan.js';
import {westMeadow,kitchenPlot} from './westLandPlan.js';
import {westCoach,westRide,westLane} from './parkroads.js';
import {sill as westSill} from './westBridge.js';
import {yardLots,yardRoads,yardRoofs} from './villageYardsPlan.js';
import {hallHalt} from './parkroads.js';
import {workerRoads,workerViews} from './villageWorkersPlan.js';
import {fieldGardens,fieldRoads} from './villageFieldsPlan.js';
import {roundViews,houses as leisureHouses,tennis} from './gardenRounds.js';
import {schoolFittings} from './ridingHallPlan.js';
import {fieldFurniture,schoolTroughs,ridingRails,arena,paddockBounds,coveredRide} from './ridingGroundsPlan.js';
import {rideSections} from './ridingRoutes.js';
import {mapSurface,previewLine,routeFrame,floorPicker,floorInView,planMargin} from './mapSurface.js';
import {routeControls} from './routeControls.js';
import {outerVisits,parkVisits} from './parkWalks.js';
import {parkFixtures} from './parkAmenities.js';
import {outerCart,yewRuns} from './approach.js';
import {gardenFittings} from './gardenFittings.js';
import {lift} from './gradeField.js';
const mappedTerrain=(x,z)=>terrain(x,z)+lift(x,z);
import {drawCabinetGardens} from './cabinetGardens.js';
import {gardenWings} from './estateWingsMap.js';
import {courtGround,lakeWalk} from './courtPlan.js';
import {esplanadeFloor} from './esplanadePlan.js';
import {loggiaHeight} from './loggiaPlan.js';
import {stryjPlaces,stryjWoods,railwayLines,railwayViews,railwayStops,dniester} from './lembergLine.js';
import {stationFootprint} from './lembergStations.js';
import {skiff} from './longPond.js';
import {settlementViews,growthViews,growthRoads} from './villageGrowthPlan.js';
import {rooms as workRooms} from './workingRooms.js';
import {worksViews} from './economyWorksPlan.js';
import {pastureViews} from './landPlan.js';
import {holdingAreas} from './holdingPlan.js';
import {holdingAt,holdingBounds} from './holdingCover.js';
import {holdingRoads} from './holdingRoads.js';
import {cropStrips,furrowRuns} from './landPlan.js';
import {medChannels} from './valleyWater.js';
import {forestViews,forestTracks,forestLots} from './medForest.js';
import {medViews,medLots,medRails,medBeds} from './medHoldings.js';
import {medPins,medRoads} from './medPlan.js';
import {CASTLE,lanternRadii,summitWalks,ruinWalls,postern} from './castlePlan.js';
import {railViews,railPlans,flights} from './railFloors.js';
import {planner} from './planner.js';
import {carriagePoint,lakeSpan} from './carriage.js';
import {northernField} from './landUse.js';
import {townViews,churchWalks,officeWalks,townLots,townRoads,streetFurniture} from './drohobyczPlan.js';
import {stationViews,stationLots,stationRoads,stationTrees,stationRails,islandCrossing,roomPlan,X as stationX,Z as stationZ} from './stationPlan.js';
import {stacks,millWalls,millObstacles,gateObstacles} from './timberPlan.js';
import {premises,sideRoads,eastViews,gravesEast,avenue,greenTrees,solids as eastSolids,kopaniaRails,villagePlots,villageWell,firstTrack,firstLane,barLaneStart} from './liszniaPlan.js';
import {privies} from './privyPlan.js';
import {northStationViews,northStationRails,northStationBuildings,northStationAprons} from './northStations.js';
import {districtBoundary,districtInside} from './districtLand.js';
import {fieldViews,bereznicaPlots} from './bereznicaPlan.js';
import {districtViews,nahujowiceViews,villages} from './districtVillages.js';
import {parishFences} from './nahujParish.js';
import {districtYards} from './districtYards.js';
import {pondPlots,pondPost} from './pondFieldPlan.js';
import {districtFieldTint,districtPlots,districtFruit} from './districtFields.js';
import {districtRoutes,districtRail,districtRivers,czertyzSites,luzekSites,northRoadStart,luzekRoadStart,nahujRoadStart} from './districtPlan.js';
import {inLozy} from './lozy.js';
import {inCzertyz,skidTrails,forester} from './czertyz.js';
import {regionStream,regionRoutes,fieldTint,throughRail} from './regionPlan.js';
import {lowerFields,lowerViews,farms,monasteryMap,groves} from './lowerPlan.js';
import {destinations,roomMatches,roomIds,normalise,nameOf,navigation} from './mapNav.js';
import {palaceLevel} from './palaceAccess.js';
import {t} from './i18n.js';
import {placeText} from './placeText.js';
import {court,courtFoot,stepFoot,courtOval,courtGateZ,courtYewCentres,courtLimes,courtLawn,courtGoing,westTop,westFoot} from './palaceThresholds.js';
import {villageViews,holdingViews} from './villageRoomsPlan.js';
import {BELWEDER,bridgePoint,southernPromenade,woodlandWalk,hillPathKind} from './hillPlan.js';
import {veteranTrees} from './parkSpecimens.js';
import {specimens,trialBed,woodLots} from './parkCollection.js';
import {croquet,breakfastLoop} from './playLawn.js';
import {courtBays} from './residence.js';
import {breakfast,breakfastLane} from './houseGardens.js';
import {groveGroups} from './parkGroves.js';
import {northShelter,northFittings} from './northShelter.js';
import {northBelts} from './northCanopy.js';
import {northReady,northTrees} from './northPlanting.js';
import {brookGaps} from './parkPlanting.js';
import {inside} from './groundcover.js';
import {allParkSeats as parkSeats,benchBays} from './parkSeats.js';
import {lowerView} from './lowerPark.js';
import {northTerraceHalt,southTerraceHalt,lakeHalt,lakeAxis,throughWalks,pleasureRoads,parkRoads,passingBays,millRoad,millCourt,timberApproach,orchardRoad,orchardLink,farmLane,rearGate,householdLane,stableHalt} from './parkroads.js';
import {parkSurface,parkVehicle} from './parkSurface.js';
import {retreatSites} from './hillRetreats.js';
import {ascentSites,hillViews,hillRoads,summitTurn,flights as hillFlights} from './hillWalk.js';
import {graves,calvary} from './burialPlan.js';
import {serviceRoom,serviceDoors} from './servicePlan.js';
const householdDoors=serviceDoors.filter(d=>d.service==='kitchen'||d.service==='annexe');
import {seeRoom} from './seeAccess.js';
import {readAt} from './forestFinds.js';
import {sapling,spacing} from './woodland.js';
import {woodView,warningDistance,valleyRoads} from './valleyPlan.js';
import {valleyLimit,inWoods,clearCentre,warningEdge as toEdge} from './forestPlan.js';
import {woods,meadows,fields,landViews,park} from './landPlan.js';
import {cartPlaces,marketMask} from './market.js';
import {outViews,orchardTrees,outFences} from './outfarmPlan.js';
import {edgeViews,crofts,yards,fruitTrees,edgeFences,edgeRoads} from './villageEdgesPlan.js';
import {placeName,indoorMap,gardenFrontage,indoorBounds,indoorTitle,mapFloors,palaceRoom} from './indoorMap.js';
import {woodlandPier,woodlandDeck,mooredCraft,boathouseHome} from './landing.js';
import {seePier,seeDeck,seeArcadePlan,seeArcadeRoof} from './seeWalk.js';
import {islandWalk,islandPier} from './island.js';
import {porters,doorWidth as lodgeWidth,rear as lodgeRear} from './lodgePlan.js';
import {gateX,gateZ,wicketPier,pierOffset,pierWidth,gateScreens,gateApron,gateFurniture} from './parkGate.js';
import {demesne} from './demesne.js';

import {quarters as orangeBeds,screens as orangeHedges,basin as orangeBasin} from './orangeGarden.js';
import {coldFrames,kitchenBeds,productionWalls} from './productionPlan.js';
import {gardenViews,glassRoom,tubsOutside,yardKinds,palm as palmHouse,houses as gardenHouses} from './glassPlan.js';
import {churchLots,churchRoads,funeralView,funeralLot,villageRoads} from './villagePlan.js';
import {latin,parishPlace} from './churchPlan.js';
import {borders,peonyView} from './peonies.js';
import {limeWalkZ} from './towerWalkPlan.js';
import {lakeLawnViews} from './gardenPlaces.js';
import {limeFlights,flowerZ,lowerZ,ovalZ,ovalDepth,arbourRadius,lowerEndZ,flights as gardenFlights,beds as terraceBeds,pools,terraceViews,stagView,stagZ,stagRadius,stagApron,sideBasins,sideRadius,sideApron,grassSteps,crossHalf,seats,seatArc,seatRadius,firstKnots,firstYews} from './terracePlan.js';
import {bosquetViews,drawBosquets} from './bosquetsPlan.js';
import {roseSite} from './bosquetsPlan.js';
import {parterreScroll,frontageBeds} from './garden-detail.js';

import {loggiaPlan} from './erlenLoggia.js';
import {gardenWalks} from './crossingGardens.js';
import {bridges} from './waterways.js';
import {drawWater,drawBridges,pondsInFrame} from './mapWater.js';
import {pondRevision} from './pondClimate.js';
import {pondWater} from './ponds.js';
import {millBuildings} from './mill.js';
import {paddockView} from './paddockPlan.js';
import {yardDoors} from './yardPlan.js';
import {farmBuildings,farmBeds,fruitRows,ranges,farmBend,farmExit} from './farmPlan.js';
import {hall} from './seehalle.js';
import {trees,views,palaceWalks,roadViews,canStand,wadeDepth,retreatViews,fall,terrain,ground,lakeMargin,onIsland} from './estate.js';
import {northPaths,northStair} from './northWalk.js';
import {courtPromenades,kitchenPears,glasshouseHalt,northGardenHalt,gardenHalt,chapelHalt,lawnHalt,surfacedRoads,roadMaterial,finish,gardenLink,galleryPaving,farmRoute,gravelCourts,forecourt,villageLots,fences,lodges,buildings,walls,roads,roses,crossings,toHill,seeDoors,seeTerrace,seeBranch,stableApproach,cartRoad} from './grounds.js';

// Atlas orientation. World +z is west, +x is south, yaw zero faces east.
export function project(x,z,centre,scale) {
  return [(centre.z-z)*scale,(x-centre.x)*scale];
}
// Invert the north-up sheet projection. The dotted perimeter is irregular.
export function surveyPoint({x,z,scale},dx,dy) {
  x+=dy/scale;
  z-=dx/scale;
  return districtInside(x,z)?{x,z}:null;
}
export function heading(yaw) {
  return [Math.cos(yaw),Math.sin(yaw)];
}

// Keep roads and water distinct in both the navigator and the minimap.
import {climate,openingDay} from './seasons.js';
const palettes={
  light:{
    paper:'#f8f8f6',ink:'#868e94',lakeInk:'#77b4da',water:'#a6d4f5',shallows:'#ecf8fa',ice:'#d7e8ed',lawn:'#e1efda',
    park:{flags:'#f3f2eb',setts:'#dededb',estate:'#ffffff',garden:'#faf8ee',brick:'#d7b8aa',stone:'#e2dccf'},
    wall:'#858d97',gravel:'#fffefa',wood:'#cee7d0',verge:'#c5c9cd',bridge:'#7a858b',deck:'#fffdf8',highway:'#ffdf93',drive:'#ffffff',track:'#fcfaf4',footway:'#f9f9f7',path:'#8c8c86',
    fence:'#939a93',roof:'#bac0c4',house:'#d5d8db',glass:'#a9c7c9',hedge:'#96ba94',
    rose:'#e7c5c0',contour:'#917750b8',route:'#1665d8',stone:'#c4c3bb',dot:'#165f55',arrow:'#196be3',halo:'#ffffff'
  },
  dark:{
    paper:'#252932',ink:'#99a2af',lakeInk:'#527ea6',water:'#284e70',shallows:'#6fbed7',ice:'#8196a6',lawn:'#30463d',
    park:{flags:'#939393',setts:'#74787f',estate:'#808996',garden:'#787a74',brick:'#997f73',stone:'#8b8982'},
    wall:'#b6beca',gravel:'#717986',wood:'#253b35',verge:'#151820',bridge:'#9eaabd',deck:'#727f91',highway:'#e4b56d',drive:'#98a4b5',track:'#757f8d',footway:'#717a82',path:'#acb3bd',
    fence:'#838e8c',roof:'#656f80',house:'#4c5665',glass:'#577d85',hedge:'#587c64',
    rose:'#a57c86',contour:'#e2d1af99',route:'#79bcff',stone:'#797f87',dot:'#e0e4eb',arrow:'#81bdff',halo:'#1d1f23'
  }
};
let nightMap=false;
const colours=()=>nightMap?palettes.dark:palettes[document.documentElement.dataset.theme]||palettes.light;

// Legacy links are starting extents on one map. The IDs also supply search aliases.
const belvedere=views.findIndex(v=>v.label==='Island Belvedere');
const railIds=[stationViews[0],...railwayViews].map(v=>views.indexOf(v));
// Allow for long ribbon villages even when the parish church is off screen.
const villageExtents=villages.map(({x,z,lots})=>{
  let l=x,r=x,n=z,f=z;
  for(const [a,b] of lots){
    l=Math.min(a,l);r=Math.max(a,r);n=Math.min(b,n);f=Math.max(b,f);
  }
  return [(l+r)/2,(n+f)/2,Math.max(218,Math.max(r-l,f-n)/2+56)];
});
// A farm's directory entry, route and landing all use its existing gate.
// The survey order follows the principal farm, then the seven outfarms.
const homeFarm=views.findIndex(v=>v.label==='Home farm');
const farmPlaces=[views[homeFarm],...outViews];
const farmTitles=[['Principal farm','Folwark główny','Hauptgut'],['Outfarm','Folwark filialny','Vorwerk']];
function farmAliases(view){
  const farm=farmPlaces.indexOf(view);
  if(farm<0)return '';
  const names=farmTitles[farm?1:0].join(' ');
  return names+' '+holdingAreas[farm]+' ha farm folwark fields pola Äcker '+
    (farm?'outlying farm':'main farm Sarnów Sarnau folwark sarnowski Meierhof smithy barn cottages');
}
const southernVillages=nahujowiceViews.slice(0,2);
const parishes=[...districtViews,...southernVillages];
import {courtStops,courtSymbols} from './farmCourtsPlan.js';
const outer=[...courtStops,...westVisits,...roadViews,...railwayViews,...growthViews,...worksViews,...pastureViews,...edgeViews,...outViews,...landViews,woodView,...hillViews,...retreatViews,...lowerViews,...eastViews,...townViews,...stationViews,...railViews,...districtViews,...northStationViews,...medPins,...medViews,...forestViews,...nahujowiceViews,...fieldViews].map(v=>views.indexOf(v));
// The map and the walking limits use the same Plate I outline, in metres.
// A little margin at the edges leaves room for the broken survey line.
const xs=districtBoundary.map(p=>p[0]),zs=districtBoundary.map(p=>p[1]);
const north=Math.min(...xs),south=Math.max(...xs),east=Math.min(...zs),west=Math.max(...zs);
const airIds=views.flatMap((v,i)=>v.aerial?[i]:[]);
const gardenPin=slug=>views.findIndex(v=>v.slug===slug);
const districtPins=[0,...railIds.slice(1),...northStationViews.map(v=>views.indexOf(v)),...parishes.map(v=>views.indexOf(v)),views.indexOf(eastViews[0]),
  views.indexOf(townViews[0]),views.indexOf(stationViews[0]),views.indexOf(lowerViews[1])];
const rx=railwayLines.flat().map(p=>p.x),rz=railwayLines.flat().map(p=>p.z);
const topRail=Math.min(...rx)-3300,bottomRail=Math.max(...rx)+3300,leftRail=Math.max(...rz)+3800,rightRail=Math.min(...rz)-3800;
const lawnPins=lakeLawnViews.map(v=>views.indexOf(v));
const courtPins=['stable-avenue','riding-school','open-manege','north-paddock','home-farm-court','laundry-yard','hryniuk'].map(gardenPin);
const arrivalPins=['lime-avenue','oval-lawn','court-grille','carriage-porch'].map(gardenPin);
export const areas={
  rail:{x:(topRail+bottomRail)/2,z:(leftRail+rightRail)/2,width:leftRail-rightRail,height:bottomRail-topRail,ids:railIds},
  valley:{x:(south+north)/2,z:(west+east)/2,width:west-east+360,height:south-north+360,ids:[0,3,21,...outer.filter(i=>{const {x,z}=views[i];return x>north-180 && x<south+180 && z>east-180 && z<west+180;}),...airIds]},
  xxix:{x:-8,z:-350,width:950,height:820,ids:[11,...courtPins,gardenPin('household-court'),gardenPin('eastern-park'),gardenPin('fruit-walk'),gardenPin('pony-meadow'),gardenPin('estate-administration'),gardenPin('farm-labourers-houses'),gardenPin('threshing-barn'),gardenPin('farm-smithy'),2,1,views.indexOf(paddockView),...arrivalPins,29,31,16,30,views.findIndex(v=>v.slug==='family-orchard')]},
  estate:{x:-45,z:0,width:3600,height:3100,ids:[0,3,21,4,17,14,16,18]},
  palace:{x:0,z:-40,width:810,height:790,ids:[11,...lawnPins,gardenPin('kitchen-ice'),...courtPins,gardenPin('household-court'),gardenPin('summer-house'),views.indexOf(stagView),...terraceViews.map(v=>views.indexOf(v)),...bosquetViews.filter(v=>v.slug!=='south-fountain-garden').map(v=>views.indexOf(v)),0,1,2,6,7,8,9,29,...palaceWalks.map(v=>views.indexOf(v)),views.indexOf(paddockView),...arrivalPins,...['breakfast-garden','carpet-bed','tree-nursery','croquet','terrace-north','terrace-south','lower-lawns','lime-lawn','reading-arbour','chapel-rectory','flower-promenade','lime-stair','beech-walk','chapel-promenade'].map(gardenPin),views.indexOf(peonyView),views.findIndex(v=>v.slug==='garden-pump'),gardenPin('orange-garden'),...gardenViews.map(v=>views.indexOf(v)),...views.flatMap((v,i)=>['Kitchen','Servants’ annexe'].includes(v.label)?[i]:[])]},
  park:{x:-95,z:650,width:2680,height:1540,ids:[...lawnPins,gardenPin('ice-harvest'),...westVisits.map(v=>views.indexOf(v)),...['foresters-shelter','north-meadow','north-wood','mill-lane','porter-lodge','waiting-lodge','island-obelisk'].map(gardenPin),...roundViews.map(v=>views.indexOf(v)),...outerVisits.map(v=>views.indexOf(v)),29,...courtPins,gardenPin('household-court'),...parkVisits.map(v=>views.indexOf(v)),gardenPin('eastern-park'),3,5,33,gardenPin('western-terrace'),gardenPin('woodland-landing'),...['mill-cascade','inlet-footbridges','woodland-bridge','alder-bridge','erlenloggia','seehaus-walk',seePier.slug,'erlen-halt','erlensteg','lake-promenade'].map(gardenPin),belvedere,views.indexOf(lowerView),views.findIndex(v=>v.slug==='hryniuk'),32,4,10,11,12,13,14,15,16,17,18,19,30,31]},
  village:{x:-660,z:-92,width:3370,height:2110,ids:[...['stackyard','west-cottages','upper-well','orchard-shrine','forest-crofts'].map(gardenPin),...[...settlementViews,...workerViews,...holdingViews,...growthViews].map(v=>views.indexOf(v)),21,22,23,24,27,20,25,28,26,views.indexOf(funeralView),...villageViews.filter(v=>v.slug!=='smith').map(v=>views.indexOf(v))]}
};
// Keep the open front of a byre visible on the map. Its walls and
// stores are independent collision rectangles in the walking model.
const yardParts=new Set(yardLots),openFronts=new Set(yardRoofs);
const publicRooms=new Map(workRooms.filter(r=>['rent','fireDepot','spirit'].includes(r.kind)).map(r=>[r.lot,r]));
const civicSites=new Set([...publicRooms.keys(),...villageViews.filter(v=>['office','gendarmerie','village-fire','post-office','school'].includes(v.slug)).map(v=>v.lot)]);
const villageLandmarks=[...churchLots,...civicSites];
const villageSymbols=villageLots.filter(l=>!yardParts.has(l)).concat(yardRoofs);
const villageDistricts=[...settlementViews,...workerViews];
const landmarks={0:'Palace',3:'Great Lake',21:'Village',4:'Estate survey'};
// A few views look across a lawn or street. Their names belong beside
// the buildings, while the blue arrow stays at the observer's feet.
const parkWoods=groveGroups.concat(northBelts.map(([x,z,rx,rz,angle])=>({x,z,rx,rz,angle})),woodLots.map(l=>({angle:0,...l})));
const glasshouses=gardenHouses.filter(site=>!yardKinds.includes(site.key));
const sites={'Great Lake Lawn':[0,234],'Forester’s shelter':[northShelter.x,northShelter.z],'Covered riding school':[141,-354],'Open manège':[93,-355],'North paddock':[30,-355],'Stag fountain':[0,stagZ],'North fountain garden':[-197,49.5],'South fountain garden':[197,49.5],'Oval lawn':[0,courtOval.z],'Court grille':[0,courtGateZ],'Breakfast garden':breakfast.slice(0,2),'Garden pump':[-262.64,-102.04],[funeralView.label]:funeralLot,'Island Belvedere':[-98,450],'Column of Heracles':[0,491],Boathouse:[-35,313.8],Orangery:[palmHouse.x,palmHouse.z],'Lake house':toHill(0,0),
  [latin.label]:churchLots[0],Cerkiew:churchLots[4],Chapel:[95,29],'Croquet lawn':croquet.slice(0,2),'Reading arbour':[120,23],'Rose garden':[roseSite.x,roseSite.z],Granary:ranges.find(r=>r[4]==='granary').slice(0,2)};
// Use the short side in metres so the same extent reveals the same
// viewpoints in a phone portrait and a desktop landscape.
const positions=views.map(v=>sites[v.label]||v.lot?.slice(0,2)||[v.x,v.z]);
// Hierarchy is independent of directory membership. Use real screen
// distances as well as ground span so narrow screens shed detail sooner.
const centres=new Set([0,views.indexOf(townViews[0]),views.indexOf(eastViews[0])]);
const settlements=new Set([...centres,...parishes.map(v=>views.indexOf(v)),views.indexOf(lowerViews[1])]);
// Fill the largest gaps first. Keep the searchable directory in timetable
// order while both directions of the line remain represented on small maps.
export function stationPriority(ids,coordinates,anchors){
  const order=ids.filter(id=>anchors.includes(id));
  const rest=ids.filter(id=>!anchors.includes(id));
  while(rest.length){
    let best=0,largest=-1;
    for(let j=0;j<rest.length;j++){
      const [x,z]=coordinates[rest[j]];
      let nearest=Infinity;
      for(const i of order){
        const [a,b]=coordinates[i];
        nearest=Math.min(nearest,(x-a)**2+(z-b)**2);
      }
      if(nearest>largest){largest=nearest;best=j;}
    }
    order.push(rest.splice(best,1)[0]);
  }
  return order;
}
const railPriority=stationPriority(railIds,positions,[railIds[0],railIds[4],railIds.at(-1)]);
const regionalPriority=[...new Set([...settlements,...northStationViews.map(v=>views.indexOf(v)),...railPriority])];
const belwederPin=views.indexOf(hillViews[0]);
const hubs=new Set([belwederPin,...roadViews.map(v=>views.indexOf(v)),...areas.estate.ids.filter(i=>i!==4),...regionalPriority]);
// Keep the gate, chapel, lake house and stables ahead of minor work sites.
const middlePriority=[0,3,21,...villageDistricts.map(v=>views.indexOf(v)),belwederPin,...settlements,17,9,5,29,16,14,18,22,24,23,15];
const estateIds=[...new Set([...areas.estate.ids,...outer])];
export function mapDensity(span,scale) {
  if(span>=4200 || scale<.075) return {spacing:45,area:32500,limit:10,pad:12};
  if(span>=1250 || scale<.29) return {spacing:39,area:30000,limit:12,pad:11};
  if(span>=850 || scale<.46) return {spacing:35,area:27500,limit:13,pad:10};
  if(span>540 || scale<.85) return {spacing:30,area:23500,limit:15,pad:8};
  if(span>=350 || scale<1.2) return {spacing:24,area:19500,limit:19,pad:6};
  return {spacing:17,area:11500,limit:26,pad:3};
}
// Intermediate zoom still offers every matching entry in the directory.
// Keep a gap between names even when many short translations would fit.
export function labelBudget(w,h,span,density){
  const byArea=Math.max(3,Math.floor(w*h/density.area));
  if(span<350 || span>=4200) return Math.min(density.limit,byArea);
  const short=Math.min(w,h);
  const compact=span>=850?7:span>540?8:10;
  return Math.min(density.limit,byArea,compact+Math.max(0,Math.floor((short-390)/65)));
}
const principal=[...areas.estate.ids,...outer,views.indexOf(lowerView),5,9,11,13,15,20,22,26,27,29];
const local=[...new Set([...principal,...views.keys()])];
const overview=span=>span>=1250;
// Include the railway beyond the valley sheet when panning the continuous map.
const regionalIds=[0,3,21,homeFarm,...outer,...airIds];
const level=span=>span>1900?regionalIds:overview(span)?estateIds:span>540?principal:local;

export function visibleViews(centre,width,height) {
  if(centre.preset==='rail')return railIds;
  const ids=centre.preset==='estate'?estateIds:level(Math.min(width,height));
  return ids.filter(i=>{
    const [x,z]=positions[i];
    return Math.abs(x-centre.x)<=height/2 && Math.abs(z-centre.z)<=width/2;
  });
}

const parishLots=villages.find(v=>v.slug==='luzek').lots.filter(l=>l[4]==='church'||l[4]==='school');
const ridgeNames=[['Nad Kińskim',...czertyzSites.nadKinskim],['Hołoka',...czertyzSites.holoka]];
const ascentNames=['Hill footpath','Bridleway','Woodland walk'];
export function areaTitle({x,z},span,index) {
  if(span>=4200) return 'Regional';
  if(span<850) for(const v of villageDistricts) if((x-v.x)**2+(z-v.z)**2<(settlementViews.includes(v)?100:48)**2) return v.label;
  for(const pin of medPins)if((pin.x-x)**2+(pin.z-z)**2<195**2)return pin.label;
  for(const v of fieldViews)if(Math.hypot(v.x-x,v.z-z)<190)return v.label;
  for(const village of [...parishes,...northStationViews,...railwayViews])
    if((village.x-x)**2+(village.z-z)**2<470**2) return village.label;
  // An outfield may be closer to the neighbouring farm than its own.
  if(span<=1250){
    const parcel=holdingAt(x,z);
    if(parcel && parcel.kind!=='yard')return farmPlaces[parcel.farm].label;
  }
  if(x>2700&&x<3400&&z>=540&&z<2370)return 'Nahujowice';
  if(x>3360&&x<4820&&z>2940&&Math.abs(x-z-505)<370)return 'Nahujowice Wyżne';
  if(z< -17600)return "Drohobycz – Stryj – Lwów";
  if(x< -1700) {
    if((x-forester[0])**2+(z-forester[1])**2<17**2) return 'Forester’s cottage';
    for(const [name,a,b] of ridgeNames) if((x-a)**2+(z-b)**2<180**2) return name;
    if(inCzertyz(x,z)) return 'Czertyż';
    if(inLozy(x,z)) return 'Łozy';
  }
  // Easting alone cannot distinguish the northern railway and the roads
  // along the Bar from Lisznia or the post road at the same longitude.
  if(x< -2450 || (x< -900 && z< -3550) || (x<1200 && z< -8000) ||
     (x>3800 && z> -8100) || (x>2450 && z> -4200) || x>5300) return 'Regional';
  if(span<3800 && z<-5000 && z>-7650) {
    if(Math.hypot(x-680,z+5500)<95) return 'Kopania';
    if(Math.hypot(x-590,z+6300)<80) return 'Dubiena';
    if(inWoods(x,z)) {
      if(x<1470) return 'Hryniowiec';
      if(x>2650) return 'Tersewiszcze';
    }
  }
  if(z<-12650 && span<3800) return 'Drohobycz station';
  if(z<-10000 && span<3800) return 'Drohobycz';
  if(span<540 && Math.abs(z+8970)<55 && Math.abs(x-eastViews[2].x-45)<70)return 'Timber yard';
  if(z<-9150 && span<3800) return 'Drohobycz outskirts';
  if(z<-5780 && z>-6950 && span<3800) return 'Lisznia';
  if(z<-4800 && span<3800) return 'Drohobycz road';
  if(z<-3280 && span<3800) return 'Lower valley';
  // On a long traverse the nearest map pin may be a shelter on the
  // next bend, scores of metres higher. Use the actual road beneath us.
  if(span<=850) {
    const path=hillPathKind(x,z);
    if(path>=0) {
      if((x-BELWEDER.x)**2+(z-BELWEDER.z)**2<35**2) return 'Belweder';
      for(const site of retreatViews) if((x-site.x)**2+(z-site.z)**2<10**2) return site.label;
      return ascentNames[path];
    }
  }
  // Both terminal reaches extend into the park and mill label regions.
  if(span<=1900 && (x>320 || x< -320) && z>=295 && z<=688 && lakeMargin(x,z)>0) return 'Great Lake';
  if(z>600 && span<=900)for(const site of westVisits)
    if((x-site.x)**2+(z-site.z)**2<55**2)return site.label;
  if(span<=900 && x< -355 && inside(park,x,z)){
    if(z>500 && x< -420)return 'North wood';
    if(z< -165)return 'North meadow';
    if(Math.hypot(x+467,z-30)<30)return 'Mill lane';
  }
  if(span<=900 && (z>810 || (x>355 && z>0)) && inside(park,x,z)) {
    for(const site of outerVisits)if((x-site.x)**2+(z-site.z)**2<65**2)return site.label;
    return 'Sarnów park';
  }
  if(span<=1900 && inWoods(x,z)) return 'Outer woods';
  if(span>1900) return 'Upper valley';
  if(overview(span)) return 'Sarnów estate';
  index??=nearest({x,z});
  const place=views[index];
  const parish=span<=360 && parishPlace({x,z});
  if(parish) return parish;
  if(place===funeralView && Math.hypot(x-place.x,z-place.z)<34) return 'Burial ground';
  if(outer.includes(index) && Math.hypot(x-place.x,z-place.z)<170) return place.label;
  if(x> -366 && x<29 && z< -477 && z> -744) {
    if(x< -259)return z< -613?'Farm labourers’ houses':'Home farm';
    return x> -99 && z> -566?'Estate administration':'Home farm';
  }
  if(Math.abs(x)>1100 || x>530 || z>850 || z< -520) return 'Upper valley';
  if(x> -527 && x< -425 && z>34 && z<224)return 'Lower mill';
  if(x< -510 && z<130) return 'Village';
  if(span>900 && z<285) return 'Sarnów park';
  if(x< -365 && z>95 && z<330) return 'Lower mill';
  if(x< -380 && x>= -510 && z<=95) return 'Main park gate';
  if(x>320 && z>370) return 'Upper mill';
  if(span<=540 && z>600) {
    if(seeDeck(x,z)!==null) return seePier.label;
    if(seeArcadeRoof(x,z)) return 'Covered walk';
    if(place?.slug==='erlenloggia' && Math.hypot(place.x-x,place.z-z)<9) return place.label;
    const [a,b]=sites['Lake house'];
    if(Math.hypot(x-a,z-b)<33) return 'Lake house';
  }
  if(span<=480 && z< -275 && z> -410){
    if(x>=126 && x<=156 && z< -313 && z> -381)return 'Covered riding school';
    if(x>=72 && x<=123 && z< -319 && z> -391)return 'Open manège';
    if(x>=2 && x<=62)return 'North paddock';
  }
  if(span<=540 && z>=lowerEndZ-2 && z<=294 && Math.abs(x)<120){
    if(Math.hypot(x+27,z-264.15)<9)return 'Marian grotto';
    if(x< -39 && z>222 && z<285)return 'Northern hollow';
    if(x>43 && z>222 && z<285)return 'South lawn walk';
    return 'Great Lake Lawn';
  }
  if(z>285 || (z>216 && Math.abs(x)<90)) return 'Great Lake';
  if(span<=360 && x>=236 && x<=301 && z>=-246 && z<=-190) return 'Family orchard';
  if(span<=360 && x>=70 && x<=162 && z>=-394 && z<=-320) return 'Covered riding school';
  if(span<=540 && x>=95 && x<=194 && z>=-315 && z<=-198) return 'Stable yard';
  if(span<=360 && x>=201 && x<=233 && z>=-296 && z<=-200) return 'Wash-house';
  if(span<=540 && x>=168 && x<=278 && z>=-416 && z<=-316) return 'Home farm court';
  if(span<=360 && x>=71 && x<=126 && z>=-155 && z<=-64) return 'Household court';
  if(span<=360 && x>112 && x<207 && z<0 && z>-155)return 'South lawn';
  if(z< -231 && z> -462 && x> -270 && x<300) return 'Eastern park';
  if(span<=360) {
    if(Math.abs(x-roseSite.x)<=38 && Math.abs(z-roseSite.z)<=24.5) return 'Rose garden';

  }
  if(x> -380 && x< -196 && z> -250 && z<185) return lowerView.label;
  if(x> -205 && x<150 && z> -178 && z<180) return 'Palace grounds';
  return 'Sarnów park';
}

const wheelFactor=delta=>Math.exp(-Math.max(-.6,Math.min(.6,delta*.002)));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function nearest(point) {
  let best=0,closest=Infinity;
  for(let i=0;i<views.length;i++) {
    const vertical=(point.railRise||0)-(views[i].railRise||0);
    const d=(point.x-views[i].x)**2+(point.z-views[i].z)**2+vertical**2*16;
    if(d<closest) {closest=d;best=i;}
  }
  return best;
}
const airNames=['Aerial','Z lotu ptaka','Luftansicht'];
const localAir=labels=>labels[({pl:1,de:2})[document.documentElement.lang]??0];
const aerialQuery=q=>airNames.some(name=>normalise(name)===normalise(q));
const region=i=>roadViews.includes(views[i])?'regional':views[i]?.aerial?'aerial':(railwayViews.includes(views[i])||districtViews.includes(views[i])||nahujowiceViews.includes(views[i])||northStationViews.includes(views[i]))?'regional':views[i]?.z<-10000?'Drohobycz':eastViews.includes(views[i])?'regional':lowerViews.includes(views[i])?'lower valley':outer.includes(i)?((growthViews.includes(views[i])||edgeViews.includes(views[i]))?'village':'upper valley'):i===4?'estate':areas.village.ids.includes(i)?'village':areas.palace.ids.includes(i)?'palace':'park';
const onPlate=q=>normalise(q)!=='29' && /^(?:(?:plate|tablica|tafel) )?(?:xxix|29|cart road|droga kolowa|fahrweg|b–b′)$/.test(normalise(q));
// Build the multilingual catalogue on first use. There is one record per
// fixed destination and no retained user queries or language-specific copies.
const placeKey=s=>normalise(s).replace(/^stacya\b/,'stacja').replace(/[\s‐‑–—-]+/g,' ').trim();
// First two characters of each word narrow the candidates without
// retaining typed queries. Posting lists stay in directory order.
let placeIndex;
const prefixes=new Map();
function indexed(labels,names,keys,i){
  const words=labels.flatMap(s=>s.split(' '));
  const tokens=new Set([...words,...names.flatMap(s=>s.split(' ')),...keys]);
  const parts=new Set();
  for(const token of tokens) if(token){
    parts.add(token[0]);
    parts.add(token.slice(0,2));
  }
  for(const part of parts){
    if(!prefixes.has(part)) prefixes.set(part,[]);
    prefixes.get(part).push(i);
  }
  return {labels,names,keys,words};
}
function searchIndex() {
  return placeIndex??=destinations.map((view,i)=>{
    const labels=[view.label,...(placeText[view.label]??[])].map(placeKey);
    if(i>=views.length) return indexed(labels,[placeKey(view.aliases)],[],i);
    const area=region(i);
    const names=[...(placeText[landmarks[i]]??[]),
      ...(retreatViews.includes(view)?placeText['Woodland walk']:[]),
      ...(placeText[area[0].toUpperCase()+area.slice(1)]??[]),view.slug,view.aliases,view.label==='Orangery'?'orangerie esplanade esplanada':'',view.label==='Servants’ annexe'?'servants quarters lodging dienerhaus':'',view===peonyView?"Countess's peonies white peony Duchesse de Nemours piwonie":'',farmAliases(view),landmarks[i],area,i===0?'fountain main garden Sarnów Sarnau':'',i===23?'Greek Catholic church':'',i===9?'house chapel kaplica pałacowa':'',
      view.label===latin.label?'Roman Catholic church Latin Catholic church parish church belfry bell tower Kościół parafialny':'',
      view.label==='Stable yard'?'stables horse coach house harness saddlery':'',i===30?'home farm grain':'',i>=29 && i<=31?'XXIX cart road':'',
      i===32?'Lake Pavilion altana nad jeziorem':'',i===33?'Bootshaus boat shed':'',
      i===belvedere?'rotunda spiral stair upper gallery':'',i===3?'boats pier skiff jetty rowing boat pleasure drive great lake circuit przejażdżka wokół jeziora seerundfahrt':'',i===5?'Seehaus':''];
    // A tap on an overview caption such as Schloss or Wielkie Jezioro
    // reaches the same destination as its local caption.
    const keys=[view.slug,landmarks[i],...(placeText[landmarks[i]]??[])];
    if(i===0) keys.push('Sarnów','Sarnau');
    return indexed(labels,names.filter(Boolean).map(placeKey),keys.filter(Boolean).map(placeKey),i);
  });
}

// The complete directory and its bookmarked filters retain their survey order.
export function matches(query) {
  if(aerialQuery(query)) return airIds.slice();
  if(onPlate(query)) return areas.xxix.ids;
  const q=placeKey(query),exact=[],partial=[];
  if(!q && query.trim()) return [];
  const index=searchIndex();
  for(let i=0;i<views.length;i++) {
    const {labels,names}=index[i];
    if(labels.includes(q)) exact.push(i);
    else if(labels.some(s=>s.includes(q)) || names.some(s=>s.includes(q))) partial.push(i);
  }
  return exact.concat(roomMatches(normalise(query)),partial);
}

// A missing or extra letter, substitution or adjacent transposition. Only
// compare against a whole name word when direct suggestions have run out.
function nearWord(a,b) {
  if(a.length<b.length) return nearWord(b,a);
  if(a.length-b.length>1) return false;
  let i=0;
  while(i<b.length && a[i]===b[i]) i++;
  if(a.length>b.length) return a.slice(i+1)===b.slice(i);
  return a.slice(i+1)===b.slice(i+1) ||
    a[i]===b[i+1] && b[i]===a[i+1] && a.slice(i+2)===b.slice(i+2);
}

const suggestionKey=query=>placeKey(query).replace(/^(room|pokoj|zimmer)\s*#?\s*(\d+[a-z]?)$/,'$1 $2').replace(/^#(?=\d)/,'room ');

// A name in any supported language outranks a category or an alias.
// Preserve the surveyed order within a rank, including duplicate room names.
export function suggestPlaces(query) {
  const q=suggestionKey(query);
  if(!q) return [];
  if(aerialQuery(query) || onPlate(query)) return matches(query);
  const terms=q.split(' '),index=searchIndex(),ranked=[],partial=[];
  const number=terms.find(s=>/^\d+[a-z]?$/.test(s));
  const lang=({pl:1,de:2})[globalThis.document?.documentElement?.lang]??0;
  const prefix=(fields,word)=>fields.some(s=>s.startsWith(word)||s.includes(' '+word));
  for(const i of prefixes.get(q.slice(0,2).trimEnd())??[]) {
    const {labels,names,keys}=index[i];
    // Entering room 1 must never offer 11, 12 or 1a.
    if(number && i>=views.length && destinations[i].number.toLowerCase()!==number) continue;
    let rank;
    if(labels.includes(q)) rank=0;
    else if(keys.includes(q)) rank=1;
    else if(labels[lang]?.startsWith(q)) rank=2;
    else if(terms.every(word=>labels[lang]?.includes(' '+word) || labels[lang]?.startsWith(word))) rank=3;
    else if(labels.some(s=>s.startsWith(q))) rank=4;
    else if(terms.every(word=>prefix(labels,word))) rank=5;
    else if(terms.every(word=>prefix(names,word)||prefix(labels,word))) rank=6;
    else continue;
    (ranked[rank]??=[]).push(i);
  }
  if(ranked.length) return ranked.flat();
  const fuzzy=!number && terms.some(word=>word.length>=5);
  if(q.length<3) return [];
  const whole=[],alternatives=[];
  for(let i=0;i<index.length;i++) {
    const {labels,keys,names,words}=index[i];
    if(number && i>=views.length && destinations[i].number.toLowerCase()!==number) continue;
    if(labels.some(s=>s.includes(q)) || names.some(s=>s.includes(q))) partial.push(i);
    if(!fuzzy) continue;
    if(labels.some(s=>nearWord(q,s)) || keys.some(s=>nearWord(q,s))) whole.push(i);
    else {
      const missing=terms.filter(word=>!prefix(labels,word));
      if(missing.length===1 && missing[0].length>=5 &&
         words.some(w=>nearWord(missing[0],w))) alternatives.push(i);
    }
  }
  return whole.length?whole:partial.length?partial:alternatives;
}

// Keep the cadastral symbols tied to the same objects as collision and terrain.
const croftSymbols=new Map(crofts.map(c=>[c.lot,c]));
const plotLines=[...edgeFences,...outFences];
const fruitSymbols=[...fruitTrees,...orchardTrees];
const walk=lakeAxis;
// Keep the actual openings between runs. Draw beneath the roads so even a
// path wider on paper than on the ground has an unbroken crossing.
let parkLimits;
function drawParkLimits(ctx,centre,scale,full,here,season) {
  if(scale<(full ? .075 : .15) || !demesne.length) return;
  if(!parkLimits) {
    const lines=new Map();
    let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity,previous;
    for(const {kind,a,b} of demesne) {
      if(!lines.has(kind)) lines.set(kind,new Path2D());
      const path=lines.get(kind);
      if(previous?.path!==path || previous.x!==a[0] || previous.z!==a[1])
        path.moveTo(-a[1],a[0]);
      path.lineTo(-b[1],b[0]);
      previous={path,x:b[0],z:b[1]};
      x0=Math.min(x0,a[0],b[0]);x1=Math.max(x1,a[0],b[0]);
      z0=Math.min(z0,a[1],b[1]);z1=Math.max(z1,a[1],b[1]);
    }
    parkLimits={lines,x:(x0+x1)/2,z:(z0+z1)/2,r:Math.max(x1-x0,z1-z0)/2+2};
  }
  const {lines,x,z,r}=parkLimits;
  if(!here(x,z,r)) return;
  const {wall,fence,hedge,bridge}=season;
  ctx.save();
  ctx.scale(scale,scale);
  ctx.translate(centre.z,-centre.x);
  ctx.lineCap='butt';
  for(const [kind,path] of lines) {
    const bank=kind==='haha',rail=kind==='wood',gate=kind==='iron';
    ctx.strokeStyle=bank?hedge:rail?fence:gate?bridge:wall;
    const pen=(full ? 1 : .8)*(kind==='farm' || rail ? .8 : 1);
    ctx.lineWidth=Math.max(pen/scale,bank ? 1.4 : rail ? .22 : gate ? .42 : .5);
    ctx.setLineDash(bank?[6/scale,2/scale]:rail?[2/scale,2/scale]:[]);
    ctx.stroke(path);
  }
  ctx.restore();
}

// Road function determines visibility. Keep the actual survey width for
// close approaches and the driving graph independent of the display.
// CSS pixels/metre, corresponding on a 360 px sheet to 15 km, 6 km,
// 3 km, 1.5 km, 700 m, 350 m and 150 m. A walking inset still needs the
// lane underfoot, but loses yard entrances and small paths at riding speed.
const sheetRoadCuts=[.024,.06,.12,.24,360/700,360/350,2.4];
const miniRoadCuts=[.024,.06,.12,.24,.34,.8,1.65];
export function roadBand(scale,mini=false) {
  const cuts=mini?miniRoadCuts:sheetRoadCuts;
  let i=0;
  while(i<cuts.length && scale>=cuts[i]) i++;
  return i;
}
const roadPens=[3.8,3.25,2.85,2.45,2.1,1.8,1.55,1.2];
let roadPaths;
function makeRoadPaths() {
  const highway=0,district=1,country=2,street=3,secondary=4,lane=5,drive=6,door=7;
  const classes=new Map();
  const assign=(routes,rank)=>{
    for(let i=0;i<routes.length;i++) classes.set(routes[i][0],typeof rank==='function'?rank(i):rank);
  };
  assign(regionRoutes,i=>i===0?highway:street);
  assign(districtRoutes,i=>{
    if(i===5 || i===northRoadStart) return highway; // Sambor highway
    // Nahujowice's main streets, rear field road and four stock lanes.
    if(i>=nahujRoadStart) return [district,country,street,lane][i-nahujRoadStart]??lane;
    if(i>=luzekRoadStart) return i===luzekRoadStart+5?secondary:country;
    if(i===7 || i===4) return country; // narrow ridge road and southern fork
    return district;
  });
  assign(valleyRoads,i=>[highway,highway,country,country,country,street,
    country,lane,street,secondary,drive,street][i]??lane);
  assign(villageRoads,i=>i===0?highway:i===14?country:[1,4,8].includes(i)?street:secondary);
  assign(medRoads,i=>i<2?street:secondary);
  assign(growthRoads,i=>i===0?lane:i<4?secondary:i<6?lane:growthRoads[i][1]>=2.5?secondary:door);
  assign(workerRoads,i=>workerRoads[i][1]>=4?street:workerRoads[i][1]>=2.5?secondary:drive);
  assign(fieldRoads,lane);
  assign(holdingRoads,street);
  assign(yardRoads,drive);
  assign(edgeRoads,drive);
  assign(sideRoads,i=>{
    if(i>=barLaneStart) return i<barLaneStart+2?street:lane;
    if(i>=firstLane) return i<firstLane+3?street:drive;
    if(i>=firstTrack) return drive;
    return i===1?street:secondary;
  });
  // Bronica meets the highway on the first of the outer cross streets.
  assign(townRoads,i=>i===5?highway:i<9?street:secondary);
  assign(stationRoads,secondary);
  assign(churchWalks,drive);
  assign(officeWalks,drive);
  assign(forestTracks,lane);
  assign(churchRoads,i=>i===0?secondary:drive);
  assign(parkRoads,secondary);
  classes.set(westCoach,street);
  classes.set(westLane,lane);
  classes.set(westRide,secondary);
  assign(hillRoads,i=>i===0?street:secondary);
  for(const p of [outerCart,farmBend,farmExit]) classes.set(p,country);
  for(const p of [millRoad,millCourt,timberApproach,seeBranch,stableApproach,orchardRoad,orchardLink,farmLane,rearGate,householdLane,...pleasureRoads])
    classes.set(p,street);
  for(const p of [walk,gardenLink,southernPromenade,woodlandWalk,...throughWalks]) classes.set(p,secondary);
  for(const p of passingBays) classes.set(p,drive);
  for(const [p] of [...galleryPaving,...northPaths,...summitWalks]) classes.set(p,drive);

  // Batch each class separately, even where an entrance is just as wide
  // as a connecting road. Cull whole batches before either stroke pass.
  const groups=new Map();
  for(const routes of [[[walk,4.8]],surfacedRoads,hillRoads,regionRoutes,districtRoutes,sideRoads,
    townRoads,stationRoads,churchWalks,officeWalks,forestTracks,skidTrails.map(p=>[p,1.25])]) {
    for(const route of routes) {
      const [points,width]=route;
      if(points.length<2) continue;
      const [x,z]=points[0];
      let x0=x,x1=x,z0=z,z1=z;
      for(const [a,b] of points) {
        x0=Math.min(x0,a);x1=Math.max(x1,a);
        z0=Math.min(z0,b);z1=Math.max(z1,b);
      }
      const extent=Math.max(x-x0,x1-x,z-z0,z1-z);
      const surface=parkSurface(points);
      const foot=points===walk || routes===churchWalks || routes===officeWalks || !(parkVehicle(points)??width>=2.5);
      const rank=roadMaterial(route)===finish.drive?country:
        points[0]===cartRoad[0] && surface==='setts'?street:
        classes.get(points)??(extent>110?secondary:extent>44?lane:drive);
      const level=rank>=secondary && extent<6?door:rank;
      const turf=surface==='grass';
      const key=level+'/'+width+'/'+foot+'/'+turf;
      let group=groups.get(key);
      if(!group) {
        group={level,width,foot,turf,lines:[],x0,x1,z0,z1};
        groups.set(key,group);
      }
      group.lines.push(points);
      group.x0=Math.min(group.x0,x0);group.x1=Math.max(group.x1,x1);
      group.z0=Math.min(group.z0,z0);group.z1=Math.max(group.z1,z1);
    }
  }
  return [...groups.values()].sort((a,b)=>b.level-a.level || a.width-b.width);
}
function traceRoads(group) {
  const path=new Path2D();
  for(const points of group.lines){
    path.moveTo(-points[0][1],points[0][0]);
    for(let j=1;j<points.length;j++)path.lineTo(-points[j][1],points[j][0]);
  }
  group.path=path;
  group.lines=null;
}

// Use slack between gestures to trace only adjacent road levels within
// the next crop. Do not allocate another high-DPI sheet. Large paths
// remain demand-driven and existing mixed-scale batches are reused.
function warmRoads({scale,x,z,w,h}){
  if(!roadPaths)return;
  const band=roadBand(scale)+1,dx=h*.8/scale,dz=w*.8/scale;
  let remaining=1800;
  for(const group of roadPaths){
    if(group.path || group.level>band || group.x0>x+dx || group.x1<x-dx ||
       group.z0>z+dz || group.z1<z-dz)continue;
    let count=0;
    for(const line of group.lines)if((count+=line.length)>remaining)break;
    if(count>remaining)continue;
    traceRoads(group);
    remaining-=count;
    if(remaining<4)break;
  }
}
export function drawRoads(ctx,centre,scale,mini=false,w=Infinity,h=Infinity) {
  roadPaths??=makeRoadPaths();
  const band=roadBand(scale,mini);
  const {verge,highway,drive,track,footway,path:trail}=colours();
  const pen=.39+.61*fall(.012,.12,scale);
  const dx=(h/2+5)/scale+10,dz=(w/2+5)/scale+10;
  ctx.save();
  ctx.scale(scale,scale);
  ctx.translate(centre.z,-centre.x);
  // All casings first so junctions stay open. Minor walks are dotted
  // until the true width of the pavement can be shown on screen.
  for(const outline of [true,false]) {
    for(const group of roadPaths) {
      const {level,width,foot,turf,x0,x1,z0,z1}=group;
      if(level>band || x0>centre.x+dx || x1<centre.x-dx ||
         z0>centre.z+dz || z1<centre.z-dz) continue;
      const fine=turf || (foot && width*scale<2);
      if(outline && fine) continue;
      // A district overview never needs to build every yard entrance.
      // Each fixed batch holds either its source references or its path.
      if(!group.path)traceRoads(group);
      const px=Math.max((foot?1.1:roadPens[level])*pen,width*scale);
      ctx.lineWidth=(px+(outline?pen*(foot?.9:1.4):0))/scale;
      ctx.strokeStyle=outline?verge:fine?trail:foot?footway:level<2?highway:level<5?drive:track;
      if(fine) ctx.setLineDash([2.1/scale,2.6/scale]);
      ctx.stroke(group.path);
      if(fine) ctx.setLineDash([]);
    }
  }
  ctx.restore();
}


function context(canvas,low=false) {
  const w=canvas.clientWidth, h=canvas.clientHeight;
  // Use one backing surface. Bound the expanded sheet to 2.5 Mpx on
  // high-DPI phones and tablets, including the margin for short drags.
  const ratio=Math.min(canvas.parentNode.id==='minimap'?2:Math.min(low?1.35:3,Math.sqrt(2500000/(w*h))),window.devicePixelRatio || 1);
  const W=Math.round(w*ratio), H=Math.round(h*ratio);
  if(canvas.width!==W || canvas.height!==H) {
    canvas.width=W;
    canvas.height=H;
  }
  const ctx=canvas.getContext('2d');
  ctx.setTransform(W/w,0,0,H/h,W/2,H/2);
  ctx.lineJoin='round';
  ctx.lineCap='round';
  return {ctx,w,h};
}

// Only the approach furniture uses this extent. Contours cover the survey.
const hillSheet={x:250,z:-1410,length:2400,width:3200};
const hillStations=[[770,-287],[848,-540],[1275,70],
  [1879,191],[2020,380],[1700,1370]];
let miniSurvey;
export const contourBand=scale=>scale<.024?50:scale<.06?20:scale<.24?10:scale<1.2?5:1;
export function mapHeight(x,z) {
  const level=lakeMargin(x,z)>0?0:pondWater(x,z)??(ground(x,z)+lift(x,z));
  return Math.round(348+level);
}

// Trace the very same samples as the shaded relief. The raster's outer
// row and column provide a margin on all four edges, even on a turned
// inset. Store world coordinates so dragging the sheet reuses both paths.
export function traceSurvey(survey,step,full) {
  const {grid,side,dx,dz,x,z}=survey,stride=side+2;
  const minor=new Path2D(),index=new Path2D(),labels=new Map(),spots=[];
  let cell;
  function triangle(a,b,c) {
    if(a[2]>b[2]) [a,b]=[b,a];
    if(b[2]>c[2]) [b,c]=[c,b];
    if(a[2]>b[2]) [a,b]=[b,a];
    // On a steep scarp merge minor levels first. A pathological cell
    // can never contribute more than eight segments per triangle.
    if(!(c[2]>a[2])) return;
    const n=(c[2]-a[2])/step;
    const interval=n>8?step*5*Math.ceil(n/40):step;
    for(let y=interval*(1+Math.floor(a[2]/interval));y<=c[2];y+=interval) {
      const heavy=y%(step*5)===0;
      const p=b[2]<y?b:a,q=b[2]<y?c:b;
      const f=(y-a[2])/(c[2]-a[2]),g=(y-p[2])/(q[2]-p[2]);
      const u=a[0]+f*(c[0]-a[0]),v=a[1]+f*(c[1]-a[1]);
      const r=p[0]+g*(q[0]-p[0]),s=p[1]+g*(q[1]-p[1]);
      const path=heavy?index:minor;
      path.moveTo(-v,u);path.lineTo(-s,r);
      if(heavy && full) {
        const length=(s-v)**2+.5*(r-u)**2;
        if(length>(labels.get(cell)?.length??0))
          labels.set(cell,{x:(u+r)/2,z:(v+s)/2,y,length});
      }
    }
  }
  const a=2*stride,b=a+2,c=a-2;
  const col=(k,h,d,r)=>Math.min(grid[k-d]-h,grid[k+d]-h,h-grid[k-r],h-grid[k+r]);
  let last;
  for(let i=0;i<stride;i++) {
    const row=[],u=x+(i-(side+1)/2)*dx;
    for(let j=0;j<stride;j++) {
      const k=i*stride+j,v=z-(j-(side+1)/2)*dz,h=grid[k];
      row.push([u,v,348+h]);
      if(!i || !j) continue;
      cell=(i>>3)*stride+(j>>3);
      triangle(row[j-1],row[j],last[j]);
      triangle(last[j-1],row[j-1],last[j]);
      // At a col, opposite neighbours rise along the ridge and fall
      // across it. Consider both diagonals and reject shallow ripples.
      if(!full || i<2 || j<2 || i>=side || j>=side) continue;
      const score=Math.max(col(k,h,a,2),col(k,h,2,a),col(k,h,b,c),col(k,h,c,b));
      if(score>Math.max(.8,step*.25)) spots.push({x:u,z:v,y:Math.round(348+h),score});
    }
    last=row;
  }
  spots.sort((a,b)=>b.score-a.score);
  return {step,minor,index,labels,spots};
}
function drawContours(ctx,centre,scale,w,h,full) {
  const survey=full?sheetTint?.survey:miniSurvey;
  if(!survey || centre.x-h/(2*scale)>south || centre.x+h/(2*scale)<north ||
     centre.z-w/(2*scale)>west || centre.z+w/(2*scale)<east) return;
  const step=contourBand(scale);
  if(survey.lines?.step!==step) survey.lines=traceSurvey(survey,step,full);
  prepareSurvey();
  ctx.save();
  ctx.scale(scale,scale);ctx.translate(centre.z,-centre.x);
  ctx.clip(surveyPath);
  ctx.strokeStyle=colours().contour;
  ctx.globalAlpha=full?.65:.48;
  ctx.lineWidth=(full?.83:.65)/scale;ctx.stroke(survey.lines.minor);
  ctx.globalAlpha=full?1:.8;
  ctx.lineWidth=(full?1.34:1.07)/scale;ctx.stroke(survey.lines.index);
  ctx.restore();
}

// Keep height figures clear of place labels. A rotating inset carries
// an upright reading of its own, so only the full map needs figures.
const heightBoxes=[];
function reserveHeights(taken,w,h) {
  for(const [x,y] of heightBoxes) taken.push([x+w/2-22,y+h/2-8,x+w/2+22,y+h/2+8]);
}
function drawHeights(ctx,centre,scale,w,h,full,camera) {
  if(full) heightBoxes.length=0;
  const lines=(full?sheetTint?.survey:miniSurvey)?.lines;
  if(!lines) return;
  const [ax,ay]=camera?project(camera.x,camera.z,centre,scale):[0,0];
  const limit=Math.min(20,Math.max(3,Math.ceil(w*h/68000)));
  ctx.save();
  const dark=colours()===palettes.dark;
  ctx.fillStyle=dark?'#ffdfaa':'#684829';
  ctx.strokeStyle=colours().halo;ctx.lineWidth=3;
  ctx.textAlign='center';ctx.textBaseline='middle';
  function mark(x,z,height,spot=false,water=false) {
    const [u,v]=project(x,z,centre,scale);
    const left=u+(spot?23:0),top=v-(spot?11:0);
    if(Math.abs(left)>w/2-24 || Math.abs(top)>h/2-10 ||
       Math.hypot(left-ax,top-ay)<32 || Math.hypot(left,top)<22 ||
       !districtInside(x,z)) return;
    if(full && heightBoxes.some(([a,b])=>Math.abs(a-left)<105 && Math.abs(b-top)<60)) return;
    if(!water && (lakeMargin(x,z)>0 || pondWater(x,z)!=null)) return;
    if(spot) {
      ctx.beginPath();ctx.arc(u,v,2,0,2*Math.PI);ctx.stroke();ctx.fill();
    }
    if(!full) return;
    const label=height+(spot?' m':'');
    ctx.font=spot?'600 11px sans-serif':'10px sans-serif';
    ctx.strokeText(label,left,top);ctx.fillText(label,left,top);
    heightBoxes.push([left,top]);
  }
  if(scale>=.022) mark(BELWEDER.x,BELWEDER.z,Math.round(348+BELWEDER.y),true);
  if(scale>=.24) mark(51,446,348,true,true);
  // Give the shoulders and the carriage pass precedence over sampled
  // high points. Share the same height and label budget as the summit.
  if(scale>=.16) for(const [x,z] of hillStations) {
    if(full && heightBoxes.length>=limit) break;
    if(Math.abs(x-centre.x)*scale<h/2 && Math.abs(z-centre.z)*scale<w/2)
      mark(x,z,mapHeight(x,z),true);
  }
  if(full) {
    for(const p of lines.spots) {
      if(heightBoxes.length>=3) break;
      mark(p.x,p.z,p.y,true);
    }
    for(const p of lines.labels.values()) {
      if(heightBoxes.length>=limit) break;
      mark(p.x,p.z,p.y);
    }
  }
  ctx.restore();
}

// The map and the small moving plan share the same north-up contours.
// Sample the same stands as the walk. Fade the symbols in as the
// map approaches the scale of individual trees.
function canopy(ctx,centre,scale,w,h,dark,hedge) {
  const step=Math.max(1,2**Math.round(Math.log2(14/(spacing*scale))));
  const metres=step*spacing;
  const from=(x,size)=>Math.floor((x-(size/2+12)/scale)/metres);
  const ax=from(centre.x,h),az=from(centre.z,w);
  const bx=-from(-centre.x,h),bz=-from(-centre.z,w);
  const firs=new Path2D(),crowns=new Path2D();
  for(let i=ax;i<bx;i++) for(let j=az;j<bz;j++) {
    // Vary the selected cell within each stand, anchored to map metres.
    let bits=Math.imul(i,15823)^Math.imul(j,332873);
    bits=Math.imul(bits^(bits>>>16),0x7feb352d);
    const t=sapling(i*step+((bits>>>4)%step),j*step+((bits>>>17)%step));
    if(!t || t.species==='stump') continue;
    const x=(centre.z-t.z)*scale,y=(t.x-centre.x)*scale;
    const r=Math.min(metres*scale*.29,5.2)*t.scale;
    if(t.fir) {
      firs.moveTo(x,y-1.35*r);
      firs.lineTo(x+.76*r,y+.06*r); firs.lineTo(x+.43*r,y+.06*r);
      firs.lineTo(x+r,y+r); firs.lineTo(x-r,y+r);
      firs.lineTo(x-.43*r,y+.06*r); firs.lineTo(x-.76*r,y+.06*r);
      firs.closePath();
      firs.rect(x-.15*r,y+r,.3*r,.36*r);
    } else {
      crowns.moveTo(x+r,y-.2*r);
      crowns.arc(x,y-.2*r,r,0,Math.PI*2);
      crowns.rect(x-.15*r,y+.7*r,.3*r,.66*r);
    }
  }
  ctx.fillStyle=hedge;ctx.fill(crowns);
  ctx.fillStyle=dark?'#80ad8d':'#497956';ctx.fill(firs);
}

// World-anchored samples shared by the navigator and rotating inset. Samples
// use half-octave intervals. Only the visible paper and one texel of bleed
// are composed, irrespective of the length of the road. 256 × 256 B = 64 KiB.
const landTiles=new Map();
export function mapLandTile(row,col,step) {
  const key=step+':'+row+':'+col;
  let tile=landTiles.get(key);
  if(tile) {
    landTiles.delete(key);
  } else {
    if(landTiles.size>=256) landTiles.delete(landTiles.keys().next().value);
    tile=new Uint8Array(256);
    for(let j=0;j<16;j++) for(let i=0;i<16;i++) {
      const x=(16*row+j+.5)*step,z=-(16*col+i+.5)*step;
      if(x<north || x>south || z>Math.max(west,valleyLimit) || z<east) continue;
      tile[j*16+i]=inWoods(x,z)?1:districtFieldTint(x,z)||(z<=-5140 ? fieldTint(x,z) : northernField(x,z))?2:0;
    }
  }
  landTiles.set(key,tile);
  return tile;
}

export function surveyOutline() {
  return districtBoundary.slice(0,-1);
}
let surveyPath,outside;
function prepareSurvey() {
  if(!surveyPath) {
    surveyPath=new Path2D();
    for(const [x,z] of surveyOutline()) surveyPath.lineTo(-z,x);
    surveyPath.closePath();
    outside=new Path2D(surveyPath);
    outside.rect(-200000,-200000,400000,400000);
  }
}
function surveyOnMap(ctx,centre,dark) {
  const {scale}=centre;
  ctx.save();
  ctx.scale(scale,scale);
  ctx.translate(centre.z,-centre.x);
  ctx.fillStyle=dark?'#090d1655':'#67655520';
  ctx.fill(outside,'evenodd');
  ctx.strokeStyle=dark?'#dbbb87':'#896d43';
  ctx.lineWidth=1.15/scale;
  ctx.setLineDash([4/scale,3/scale]);
  ctx.stroke(surveyPath);
  ctx.restore();
}
// Trace each island once. Keep like cells on the right and round
// corners between edge midpoints. A zero border closes clipped polygons.
// The high bit marks west edges already included in a ring.
function landWash(ctx,cells,W,{wood,arable}) {
  const washes=[null,new Path2D(),new Path2D()];
  for(let start=W;start<cells.length-W;start++) {
    const code=cells[start];
    if(!code || code>127 || (cells[start-1]&127)===code) continue;
    const path=washes[code];
    let i=start,dx=0,dy=-1;
    let lastX=i%W,lastY=Math.floor(i/W)+.5;
    path.moveTo(lastX,lastY);
    do {
      if(dy===-1) cells[i]|=128;
      const x=i%W+.5+(dy+dx)*.5,y=Math.floor(i/W)+.5+(dy-dx)*.5;
      const next=i+dx+dy*W,across=next+dy-dx*W;
      if((cells[next]&127)!==code) {
        const old=dx;dx=-dy;dy=old;
      } else if((cells[across]&127)===code) {
        i=across;
        const old=dx;dx=dy;dy=-old;
      } else i=next;
      const mx=x+dx*.5,my=y+dy*.5;
      // Average adjacent edge midpoints to soften stair-stepping on
      // oblique slopes, retaining small islands inside the arable land.
      path.quadraticCurveTo((x+lastX+mx)/3,(y+lastY+my)/3,mx,my);
      lastX=mx;lastY=my;
    } while(i!==start || dy!==-1);
    path.closePath();
  }
  ctx.fillStyle=wood;ctx.fill(washes[1],'evenodd');
  ctx.fillStyle=arable;ctx.fill(washes[2],'evenodd');
}
function forestOnMap(ctx,centre,scale,dark,w,h,treesVisible,season) {
  const pitch=Math.max(2.7,Math.max(w,h)/250,Math.sqrt(w*h)/208);
  const step=2**Math.max(0,Math.ceil(2*Math.log2(pitch/scale))/2);
  const row=Math.floor((centre.x-h/(2*scale))/step)-1;
  const col=Math.floor((-centre.z-w/(2*scale))/step)-1;
  const W=Math.ceil(w/(scale*step))+5,H=Math.ceil(h/(scale*step))+5;
  const cells=new Uint8Array(W*H);
  for(let a=Math.floor(row/16);a*16<row+H-2;a++) for(let b=Math.floor(col/16);b*16<col+W-2;b++) {
    const tile=mapLandTile(a,b,step);
    const l=Math.max(0,col-16*b),r=Math.min(16,col+W-2-16*b);
    for(let j=Math.max(0,row-16*a);j<16 && j+16*a<row+H-2;j++)
      cells.set(tile.subarray(j*16+l,j*16+r),(j+16*a-row+1)*W+l+16*b-col+1);
  }
  ctx.save();
  ctx.scale(scale,scale);
  ctx.translate(centre.z,-centre.x);
  ctx.clip(surveyPath);
  ctx.save();
  ctx.translate((col-1)*step,(row-1)*step);
  ctx.scale(step,step);
  landWash(ctx,cells,W,season);
  ctx.restore();
  ctx.translate(-centre.z,centre.x);
  ctx.scale(1/scale,1/scale);
  const opacity=treesVisible?.21*fall(.85,1.65,scale):0;
  if(opacity>0) {
    ctx.globalAlpha*=opacity;
    canopy(ctx,centre,scale,w,h,dark,season.hedge);
  }
  ctx.restore();
}

const wideSpan=3800,maxSpan=areas.valley.width+80;
// The last zoom steps ease from tracking the rider to fitting the entire
// forest, leaving space for the area caption along the bottom edge.
export function miniFrame(camera,span,w) {
  const wide=camera.z< -17600?0:fall(wideSpan,maxSpan,span);
  const scale=(w-26*wide)/span;
  return {x:camera.x*(1-wide)+(areas.valley.x+9/scale)*wide,z:camera.z*(1-wide)+areas.valley.z*wide,scale};
}

// Keep an extra quarter of a screen on every side. The cached centre is
// a world coordinate, including at the widest zoom where the arrow travels.
export function miniPlacement(cache,centre,w,h) {
  if(!cache.scale) return null;
  const zoom=centre.scale/cache.scale;
  // Automatic zoom along the shore and at the forest edge changes every
  // step. Reproject continuously, refreshing before lines lose definition.
  if(Math.abs(zoom-1)>.09) return null;
  const [dx,dy]=project(cache.x,cache.z,centre,centre.scale);
  const width=cache.w*zoom,height=cache.h*zoom;
  if(width<w+2*Math.abs(dx)+2 || height<h+2*Math.abs(dy)+2) return null;
  return [dx-width/2,dy-height/2,width,height];
}

// Switch fine roads, walls, beds, steps and boats at the same scales as
// the full sheet, even during the slow automatic zoom beside the lake.
const detailBand=s=>s>4?8:s>3?7:s>2.5?6:s>2?5:s>1.2?4:s>1.1?3:s>.85?2:s>.65?1:s>.44?0:-1;
// A cached image may be scaled only within a visibility interval.
// Keep the projection helper independent of the map contents so relief
// samples can still be reused across a change in the road network.
export function sameMapScale(a,b,mini=false,elevation=false) {
  return a===b || (roadBand(a,mini)===roadBand(b,mini) &&
    mapDetail(a,mini)===mapDetail(b,mini) && detailBand(a)===detailBand(b) &&
    (!elevation || contourBand(a)===contourBand(b)));
}
const mooring=boat=>boat?.aboard?'rowing':boat?.home?'home':boat?.z;
function miniPaper(ctx,canvas,w,h,cache,centre,camera,building) {
  const {image}=cache;
  // The only boats on the paper are moored. Rowing changes the position
  // arrow, but only boarding or mooring changes the berths and hulls.
  const landing=mooring(camera.boats?.[0]),shed=mooring(camera.boats?.[1]);
  const room=camera.inPalace?palaceRoom(camera.x,camera.z,camera.palaceRise):camera.courtRise?'roof':Math.round((camera.railRise||0)/1.8);
  // For a turning crop reserve its diagonal, leaving room to cross
  // several junctions without rebuilding the paper on every yaw change.
  const extent=cache.rotating?Math.SQRT2:1;
  let placement=cache.room===room && cache.building===building && cache.landing===landing && cache.shed===shed &&
    cache.width===canvas.width && cache.height===canvas.height &&
    (building || sameMapScale(cache.scale,centre.scale,true,cache.elevation)) && miniPlacement(cache,centre,w*extent,h*extent);
  if(!placement) {
    const margin=cache.rotating?.45:.25;
    const W=canvas.width+2*Math.ceil(canvas.width*margin),H=canvas.height+2*Math.ceil(canvas.height*margin);
    if(image.width!==W) image.width=W;
    if(image.height!==H) image.height=H;
    const base=image.getContext('2d');
    const sx=canvas.width/w,sy=canvas.height/h;
    base.setTransform(sx,0,0,sy,W/2,H/2);
    base.lineJoin=base.lineCap='round';
    Object.assign(cache,centre,{w:W/sx,h:H/sy,width:canvas.width,height:canvas.height,building,landing,shed,room});
    if(building) {
      base.fillStyle=colours().paper;
      base.fillRect(-cache.w/2,-cache.h/2,cache.w,cache.h);
      indoorMap(base,camera,colours(),centre.scale,true);
    } else paperMap(base,cache.w,cache.h,centre,camera,false,null,cache.elevation);
    placement=[-cache.w/2,-cache.h/2,cache.w,cache.h];
  }
  ctx.drawImage(image,...placement);
}

// The plan is always north-up. Only the cropped inset is turned, so
// following a heading does not invalidate the north-up paper underneath.
export function followHeading(angle,yaw,seconds) {
  const goal=-Math.PI/2-yaw;
  if(angle==null || seconds>.5) return goal;
  const delta=Math.atan2(Math.sin(goal-angle),Math.cos(goal-angle));
  return Math.abs(delta)<.009 ? angle : angle+delta*(1-Math.exp(-seconds*10));
}

// At a service entrance the inset can show the open leaves and the
// screened approach without registering a new landmark or indoor level.
function serviceRange({x,z}) {
  return privies.find(p=>Math.abs(z-p.z)<=p.d/2 && x>=p.x-p.w/2 && x<=p.x+p.w/2+1.64);
}
export function travelSpan(camera,survey,building,room='') {
  if(building) {
    if(camera.inCastle || camera.belfry || camera.stair?.tower) return 12;
    if(!camera.inPalace) return camera.inChurch?26:19;
    if(/library|great saloon|great hall/i.test(room)) return 34;
    if(/passage|corridor|hall|stair|gallery/i.test(room)) return 24;
    return 16;
  }
  // Stay centred below wideSpan, even at the highest survey altitude.
  if(survey) return Number.isFinite(camera.agl)?Math.round(3.7*Math.max(75,Math.min(1000,camera.agl))):1150;
  if(camera.boat) return 360+115*fall(0,4,Math.abs(camera.boat.speed||0));
  const {x,z}=camera;
  if(!camera.mounted && !camera.inPalace && !camera.service) {
    for(const p of privies) {
      // Do not zoom through a rear wall or the screen from the cart road.
      const front=p.x+p.w/2;
      const gap=Math.max(0,(p.x-p.w/2-x)*4,(x-front-1.64)*4,Math.abs(z-p.z)-p.d/2);
      if(gap<4) return 14+116*fall(.9,4,gap);
    }
  }
  // At the west bank the ordinary lake span hides the short walks.
  // Ease in on foot only. The skiff and through riders keep the lake view.
  if(!camera.mounted && z>600) {
    const [a,b]=sites['Lake house'],distance=Math.hypot(x-a,z-b);
    if(distance<100) return 130+245*fall(50,100,distance);
  }
  const keepDistance=Math.hypot(x-CASTLE.x,z-CASTLE.z);
  if(keepDistance<115 && !camera.mounted) return 65+155*fall(24,115,keepDistance);
  const garden=1-fall(110,210,Math.hypot(x,z));
  const village=1-fall(195,310,Math.hypot(x+667,z+134));
  const walk=220-90*garden-50*village+155*fall(145,315,z);
  const ride=camera.mounted?Math.min(3,camera.pace||0):0;
  const span=Math.max(walk,ride?195+ride*114:0);
  if(Math.max(Math.abs(x),Math.abs(z))<1800) return span;
  return span+(1120-span)*(1-fall(warningDistance,warningDistance+190,toEdge(x,z)));
}

// Never retain the full 15 km road for a moving inset. Only the nearby
// bends are visible there, with the final point supplying the edge arrow.
let coachLine,lakeGuide;
function driveGuide(c,full) {
  const key=[full,c.target,c.dir,Math.floor(c.s/4)].join('/');
  if(coachLine?.key===key) return coachLine;
  const length=Math.abs(c.target-c.s),limit=full?length:Math.min(length,700);
  const points=[];
  function append(s) {
    const {x,z}=carriagePoint(s,c.dir);
    points.push([x,z]);
  }
  // The loop returns to the starting point. Cache its samples once and
  // keep the destination arrow separate from the clipped inset stroke,
  // otherwise the map would draw a shortcut straight across the lake.
  if(c.lake){
    const end=carriagePoint(c.target,c.dir);
    if(!lakeGuide || lakeGuide.end!==c.target){
      lakeGuide=[];
      lakeGuide.end=c.target;
      const [start,end]=lakeSpan(c.lake);
      const extent=c.dir>0?c.target-start:end-c.target;
      for(let d=0;d<=extent;d+=3){
        const s=c.target-c.dir*d;
        const {x,z}=carriagePoint(s,c.dir);
        lakeGuide.push([x,z]);
      }
    }
    append(c.s);
    for(let i=Math.ceil(length/3)-1;i>=0 && length-3*i<=limit;i--) points.push(lakeGuide[i]);
    return coachLine={key,points,terminus:end};
  }
  for(let d=0;d<limit;d+=full?12:5) append(c.s+c.dir*d);
  append(c.target);
  return coachLine={key,points};
}

// On a winding road, point along the first bend that leaves the inset.
// Work in screen coordinates so the same clipping applies in heading-up view.
// Fall back to the bearing for a distant overview or a route without a line.
export function insetExit(points,point,halfWidth,halfHeight) {
  if(!points?.length)return;
  let [x,y]=point(...points[0]);
  if(Math.abs(x)>=halfWidth || Math.abs(y)>=halfHeight)return;
  for(let i=1;i<points.length && i<=64;i++){
    const [u,v]=point(...points[i]);
    if(Math.abs(u)>=halfWidth || Math.abs(v)>=halfHeight){
      const dx=u-x,dy=v-y;
      const f=Math.min(dx?((dx>0?halfWidth:-halfWidth)-x)/dx:Infinity,
        dy?((dy>0?halfHeight:-halfHeight)-y)/dy:Infinity);
      return [x+dx*f,y+dy*f,Math.atan2(dy,dx)];
    }
    x=u;y=v;
  }
}

// Use CSS pixels for signs independent of the paper scale or device ratio.
function wayfinding(ctx,camera,point,w,h,full,building,elevation,centre) {
  if(building?.preview) return;
  const route=camera.carriage?driveGuide(camera.carriage,full):camera.mapRoute, home=!route && !full && !building && Math.hypot(camera.x,camera.z)>215;
  if(!route && !home) return;
  const {halo,route:ink}=colours();
  ctx.save();
  if(route?.points?.length) {
    ctx.beginPath();
    if(full || route.points.length<64) {
      for(const p of route.points) ctx.lineTo(...point(p[0],p[1]));
    } else {
      // The long ride can leave the inset several times on its way up.
      // Cull whole chords outside the rotating crop, lifting the pen
      // before each return so no shortcut appears across a hollow.
      const r=(Math.hypot(w,h)/2+4)/centre.scale;
      const left=centre.x-r,right=centre.x+r,top=centre.z-r,bottom=centre.z+r;
      let draw=false;
      for(let i=1;i<route.points.length;i++) {
        const p=route.points[i-1],q=route.points[i];
        if((p[0]<left && q[0]<left) || (p[0]>right && q[0]>right) ||
          (p[1]<top && q[1]<top) || (p[1]>bottom && q[1]>bottom)) {
          draw=false;
          continue;
        }
        if(!draw) ctx.moveTo(...point(p[0],p[1]));
        ctx.lineTo(...point(q[0],q[1]));
        draw=true;
      }
    }
    ctx.lineWidth=full?5:3.6;
    ctx.strokeStyle=halo;ctx.stroke();
    ctx.lineWidth=full?3:2;
    ctx.setLineDash(full?[7,5]:[4,3]);
    ctx.strokeStyle=ink;ctx.stroke();ctx.setLineDash([]);
  }
  const last=route?.points?.at(-1);
  const target=home?{x:0,z:0}:route.terminus??(last?{x:last[0],z:last[1]}:route.target);
  if(target) {
    const [a,b]=point(target.x,target.z);
    const k=Math.max(Math.abs(a)/(w/2-10),Math.abs(b)/(h/2-10));
    if(k<=1 && !home) {
      ctx.beginPath();ctx.arc(a,b,full?6:4,0,Math.PI*2);
      ctx.fillStyle=ink;ctx.fill();ctx.strokeStyle=halo;ctx.lineWidth=2;ctx.stroke();
    } else if(k>1 && !full) {
      const [u,v]=point(camera.x,camera.z);
      const exit=insetExit(route?.points,point,w/2-10,h/2-10);
      const angle=exit?.[2]??Math.atan2(b-v,a-u);
      // In heading-up mode the rider sits below the centre. Intersect
      // the bearing from the rider with the frame, including on bends.
      const dx=a-u,dy=b-v;
      const inside=Math.abs(u)<w/2-10 && Math.abs(v)<h/2-10;
      const t=inside?Math.min(dx?((dx>0?1:-1)*(w/2-10)-u)/dx:Infinity,
        dy?((dy>0?1:-1)*(h/2-10)-v)/dy:Infinity):0;
      let x=exit?.[0]??(inside?u+dx*t:a/k),y=exit?.[1]??(inside?v+dy*t:b/k);
      // Keep bearings clear of the north indicator and desktop caption.
      if(x>w/2-29 && y<29-h/2) x=w/2-29;
      if(elevation && x<55-w/2 && y<30-h/2) y=30-h/2;
      if(h>118 && y>h/2-24 && Math.abs(x)<w/2-14) y=h/2-24;
      ctx.translate(x,y);
      ctx.fillStyle=halo;ctx.strokeStyle=ink;
      ctx.beginPath();ctx.arc(0,0,home?6:7,0,Math.PI*2);ctx.fill();
      ctx.beginPath();
      if(home) {
        ctx.moveTo(-4,0);ctx.lineTo(0,-3.5);ctx.lineTo(4,0);
        ctx.moveTo(-2.6,-1);ctx.lineTo(-2.6,3);ctx.lineTo(2.6,3);ctx.lineTo(2.6,-1);
        ctx.lineWidth=1.4;ctx.stroke();
      } else {
        ctx.rotate(angle);
        ctx.moveTo(5,0);ctx.lineTo(-4,-4);ctx.lineTo(-2,0);ctx.lineTo(-4,4);
        ctx.fillStyle=ink;ctx.fill();
      }
    }
  }
  ctx.restore();
}

function draw(canvas,camera,viewport,span,cache,building,caption,preview,low=false) {
  const {ctx,w,h}=context(canvas,low);
  const full=!!viewport;
  const centre=viewport || (building?{x:camera.x,z:camera.z,scale:Math.min(w,h)/span}:miniFrame(camera,span,w));
  const scale=centre.scale,turn=full?0:cache.turn||0;
  const cos=Math.cos(turn),sin=Math.sin(turn);
  if(!full && cache.lead) {
    // Below centre in heading-up mode, giving the road ahead more space.
    centre.x-=cos*cache.lead*span;
    centre.z+=sin*cache.lead*span;
  }
  const point=(x,z)=>{
    const a=(centre.z-z)*scale,b=(x-centre.x)*scale;
    return [cos*a-sin*b,sin*a+cos*b];
  };
  if(full) paperMap(ctx,w,h,centre,camera,true,building,viewport.elevation,caption);
  else {
    ctx.save();ctx.rotate(turn);
    miniPaper(ctx,canvas,w,h,cache,centre,camera,building);
    ctx.restore();
  }
  // Carts move with the calendar. They must never enter the cached paper.
  if(!building && scale>1.1 && Math.min(Math.hypot(centre.x+680,centre.z+95),Math.hypot(centre.x-4355,centre.z+10550))<70+Math.hypot(w,h)/scale) {
    ctx.save();
    ctx.fillStyle=colours().fence;
    for(let bits=marketMask;bits;bits&=bits-1) {
      const [cx,cz,a,b,r]=cartPlaces[31-Math.clz32(bits&-bits)];
      if(Math.abs(cx-centre.x)*scale>h+10||Math.abs(cz-centre.z)*scale>w+10)continue;
      ctx.save();ctx.translate(...point(cx,cz));ctx.rotate(turn+r);
      ctx.fillRect(-b*scale/2,-a*scale/2,b*scale,a*scale);
      ctx.restore();
    }
    ctx.restore();
  }
  const [x,y]=point(camera.x,camera.z);
  if(!full && !building) {
    // Principal destinations win when two sites lie under the same dot.
    const occupied=[];
    const spacing=span>=1250?21:span>540?17:14;
    const limit=Math.min(cache.rotating?4:8,Math.max(3,Math.floor(w*h/(spacing*spacing*5))));
    for(const i of span>=wideSpan?regionalPriority:span>=1250?hubs:level(span)) {
      if(occupied.length>=limit) break;
      const [a,b]=point(...positions[i]);
      if(Math.abs(a)>w/2-3 || b<3-h/2 || b>h/2-13 || (a>w/2-23 && b<23-h/2) ||
         Math.hypot(a-x,b-y)<12 || occupied.some(([u,v])=>(a-u)**2+(b-v)**2<spacing*spacing)) continue;
      if(cache.elevation && a<51-w/2 && b<24-h/2) continue;
      occupied.push([a,b]);
      ctx.beginPath();ctx.arc(a,b,2.3,0,Math.PI*2);
      ctx.strokeStyle=colours().halo;ctx.lineWidth=1.7;ctx.stroke();
      ctx.fillStyle=colours().dot;ctx.fill();
    }
  }
  if(full) {
    if(preview && !preview.bearing)previewLine(ctx,preview.paths,point,colours());
    else if(!preview)wayfinding(ctx,camera,point,w,h,true,building,false,centre);
  } else {
    cache.pose={w,h,point,turn,centre,building,x,y};
    insetRoute(cache,camera);
  }
  if(!full && cache.rotating) {
    ctx.save();ctx.translate(w/2-13,13-h/2);ctx.rotate(turn);
    ctx.fillStyle=colours().halo;
    ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(4,-4);ctx.lineTo(-4,-4);
    ctx.fillStyle=colours().dot;ctx.fill();
    ctx.translate(0,2);ctx.rotate(-turn);
    ctx.font='bold 9px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText('N',0,0);ctx.restore();
  }
  if(camera.wayside && (full?scale*1900>Math.min(w,h):!building && span<wideSpan)) {
    const f=camera.wayside;
    star(ctx,[x,y],point(f.x,f.z));
  }
  if(!full && !building && cache.elevation) {
    const level=mapHeight(camera.x,camera.z);
    ctx.save();
    ctx.font='600 '+(w<100?10:11)+'px sans-serif';
    const value=level+' m',width=ctx.measureText(value).width+9;
    const left=5-w/2,top=5-h/2;
    ctx.fillStyle=colours().paper;
    ctx.beginPath();
    if(ctx.roundRect) ctx.roundRect(left,top,width,16,7);
    else ctx.rect(left,top,width,16);
    ctx.fill();
    ctx.fillStyle=colours()===palettes.dark?'#f3f5ef':'#254137';
    ctx.textBaseline='middle';
    ctx.fillText(value,left+4.5,top+8.5);
    ctx.restore();
  }
  if(!full)insetNeedle(cache,camera);
  else if(!building?.preview)arrow(ctx,camera.yaw,x,y,28);
}

// North-up turns need only the transparent needle layer. Route trims and
// pause changes never invalidate static ground or trigger a nearest search.
function insetRoute(cache,camera){
  const {w,h,point,building,centre}=cache.pose;
  const {ctx}=context(cache.route);
  ctx.clearRect(-w/2,-h/2,w,h);
  wayfinding(ctx,camera,point,w,h,false,building,!building && cache.elevation,centre);
  cache.revision=camera.mapRevision;
}
function insetNeedle(cache,camera){
  const {x,y,w,h,building,turn}=cache.pose;
  const {ctx}=context(cache.needle);
  ctx.clearRect(-w/2,-h/2,w,h);
  const factor=building ? .63 : w<98 ? .74 : .86;
  ctx.save();ctx.translate(x,y);ctx.scale(factor,factor);
  arrow(ctx,camera.yaw+turn,0,0,22);
  ctx.restore();
  cache.yaw=camera.yaw;
}

// One small north-up raster per paper rebuild. A one-cell border supplies
// central differences for north-west lighting. Turns reuse the cached paper.
let tintCanvas,tintPixels;
const side=40;
export function sampleRelief(centre,w,h,pixels,dark,sample=mappedTerrain,side=40) {
  const stride=side+2;
  const dx=h/(side*centre.scale),dz=w/(side*centre.scale);
  const grid=new Float32Array(stride*stride);
  for(let i=0;i<stride;i++) for(let j=0;j<stride;j++)
    grid[i*stride+j]=sample(centre.x+(i-(side+1)/2)*dx,centre.z-(j-(side+1)/2)*dz);
  let k=0;
  for(let i=1;i<=side;i++) for(let j=1;j<=side;j++) {
    const p=i*stride+j;
    const slope=(grid[p+stride]-grid[p-stride])/(2*dx)+(grid[p+1]-grid[p-1])/(2*dz);
    const light=Math.max(-55,Math.min(55,155*slope));
    // The lake is zero in terrain coordinates. Retain a common colour
    // scale from the low country through the palace to the Belweder.
    const t=Math.min(1,Math.max(0,(grid[p]+25)/(BELWEDER.y+25)));
    pixels[k++]=92+143*t+light;
    pixels[k++]=163-17*t+light;
    pixels[k++]=140-77*t+light;
    pixels[k++]=dark?88:131;
  }
  return {grid,side,dx,dz,x:centre.x,z:centre.z};
}
// Retain a single larger raster while the expanded sheet moves. A drag
// within the margin is a crop, with no new terrain samples.
let sheetTint;
function sheetRelief(ctx,w,h,centre,dark) {
  if(!sheetTint) {
    const image=document.createElement('canvas');
    image.width=image.height=80;
    sheetTint={image,pixels:image.getContext('2d').createImageData(80,80)};
  }
  const c=sheetTint;
  let crop=c.dark===dark && miniPlacement(c,centre,w,h);
  if(!crop) {
    Object.assign(c,centre,{w:w*1.36,h:h*1.36,dark});
    c.survey=sampleRelief(centre,c.w,c.h,c.pixels.data,dark,mappedTerrain,80);
    c.image.getContext('2d').putImageData(c.pixels,0,0);
    crop=[-c.w/2,-c.h/2,c.w,c.h];
  }
  ctx.drawImage(c.image,...crop);
}
function paintRelief(ctx,w,h,centre,dark) {
  if(!tintCanvas) {
    tintCanvas=document.createElement('canvas');
    tintCanvas.width=tintCanvas.height=side;
    tintPixels=tintCanvas.getContext('2d').createImageData(side,side);
  }
  miniSurvey=sampleRelief(centre,w,h,tintPixels.data,dark);
  tintCanvas.getContext('2d').putImageData(tintPixels,0,0);
  ctx.save();
  ctx.imageSmoothingEnabled=true;
  ctx.drawImage(tintCanvas,-w/2,-h/2,w,h);
  ctx.restore();
}

// Preserve the same open doorways and fittings as the collision plan.
// The mounted exclusion for each interior covers the whole building.
const planScale=1.75,roadsidePlans=new Map();
for(const site of premises) if(site.face) {
  roadsidePlans.set(site,eastSolids.filter(b=>!b.horseOnly &&
    Math.abs(site.x-b.x)<=site.w/2+2.3 && Math.abs(site.z-b.z)<=site.d/2+.1));
}
// Use a single railway symbol for the Dniester main line, the station
// approach and the Borysław branch, including at the smallest scales.
let mainRails;
function drawRailway(ctx,centre,scale) {
  if(!mainRails) {
    mainRails=new Path2D();
    const station=[];
    for(let x=2620;x<5260;x+=16) station.push([x,throughRail(x)]);
    station.push([5260,throughRail(5260)]);
    for(const path of [station,...districtRail,...railwayLines.map(line=>line.map(p=>[p.x,p.z]))]) {
      mainRails.moveTo(-path[0][1],path[0][0]);
      for(let i=1;i<path.length;i++) mainRails.lineTo(-path[i][1],path[i][0]);
    }
  }
  ctx.save();
  ctx.scale(scale,scale);
  ctx.translate(centre.z,-centre.x);
  ctx.lineCap='butt';
  ctx.lineWidth=Math.max(1.55/scale,1.8);
  ctx.strokeStyle=colours().wall;
  ctx.stroke(mainRails);
  ctx.lineWidth=Math.max(.75/scale,1.25);
  ctx.strokeStyle=colours().paper;
  if(scale<1) ctx.setLineDash([5/scale,4/scale]);
  ctx.stroke(mainRails);
  ctx.restore();
}
// Pale crop washes leave the village strip lines and road network distinct.
const farmLight={arable:'#f1ebd6',wheat:'#ede3c7',barley:'#eee7cf',oats:'#f1eedc',
  potatoes:'#e6e6cd',clover:'#e2ebd2',flax:'#dce8df',hay:'#e4eed9',pasture:'#d7e9cd',
  orchard:'#cadfbe'};
const farmDark={arable:'#403e36',wheat:'#494335',barley:'#434035',oats:'#3a3b36',
  potatoes:'#404236',clover:'#394739',flax:'#354541',hay:'#35473b',pasture:'#2e4536',
  orchard:'#293f30'};
// Keep one reference per cultivated polygon. Reuse the terrain bounds
// and draw a single wash per crop even at the widest regional scale.
const cropGroups=new Map();
for(const box of holdingBounds){
  const {plot}=box;
  if(plot.legacy || plot.kind==='yard')continue;
  const crop=plot.crop in farmLight?plot.crop:plot.kind;
  if(!cropGroups.has(crop))cropGroups.set(crop,[]);
  cropGroups.get(crop).push(box);
}
// Both sheets use the walk's civil day and settled cover. Quantise the
// latter so a slow thaw does not rebuild the inset on every clock tick.
export function mapSeasonKey(camera){
  const weather=camera.travelWeather?.();
  const cover=Math.max(0,Math.min(1,weather?.cycle?.[3]??0));
  return (weather?.day??openingDay)*16+Math.round(cover*12);
}
function wash(a,b,t){
  if(t<=0)return a;
  if(t>=1)return b;
  const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);
  const channel=s=>Math.round(((x>>s)&255)*(1-t)+((y>>s)&255)*t);
  return '#'+((1<<24)+(channel(16)<<16)+(channel(8)<<8)+channel(0)).toString(16).slice(1);
}
export function mapSeason(key,dark){
  const day=Math.floor(key/16),snow=(key%16)/12;
  const [leaf,flush,autumn]=climate(day).cycle;
  const base=dark?palettes.dark:palettes.light;
  const pick=(light,night)=>dark?night:light;
  const white=pick('#f3f7fa','#485563'),soil=pick('#e4d7c6','#473c36');
  function vegetation(summer,bare,spring,fall,frost){
    const foliage=wash(wash(summer,spring,flush),fall,autumn);
    return wash(wash(bare,foliage,leaf),white,frost*snow);
  }
  const wood=vegetation(base.wood,pick('#c5c6bd','#30373c'),pick('#c1dfa9','#364f35'),pick('#e5ba85','#624231'),.54);
  const lawn=vegetation(base.lawn,pick('#e4dfcf','#393932'),pick('#dbefc3','#38503a'),pick('#ece1bf','#4a4534'),.95);
  const hedge=vegetation(base.hedge,pick('#959e96','#55605d'),pick('#89b570','#69955d'),pick('#bb864e','#aa754c'),.38);
  const stage=(a,b,d=day)=>{
    const t=Math.min(1,Math.max(0,(d-a)/(b-a)));
    return t*t*(3-2*t);
  };
  const bloom=stage(122,157)*(1-stage(242,287));
  const rose=wash(wash(soil,base.rose,bloom),white,.86*snow);
  const farms={...(dark?farmDark:farmLight)};
  // Match the intervals in harvestSeason, with staggered cereal cuts.
  function grain(ripe,delay){
    const age=day-delay;
    const green=pick('#cfdfac','#394c32');
    let field=wash(soil,green,stage(71,129));
    field=wash(field,ripe,stage(155,194,age));
    field=wash(field,pick('#e7cc92','#584930'),stage(199,205,age));
    return wash(wash(field,soil,stage(263,287,age)),white,.78*snow);
  }
  const growth=stage(87,140)*(1-stage(245,287));
  for(const crop of ['potatoes','clover','flax'])
    farms[crop]=wash(wash(soil,farms[crop],growth),white,.8*snow);
  for(const [crop,delay] of [['barley',6.63],['wheat',.98],['oats',0],['arable',.98]])
    farms[crop]=grain(farms[crop],delay);
  farms.orchard=wash(wood,hedge,.16);
  farms.pasture=wash(lawn,wood,.24);
  farms.hay=wash(lawn,farms.arable,.24);
  return {...base,wood,lawn,hedge,rose,farms,arable:grain(pick('#f3ecd7','#403e36'),.98)};
}
function drawHoldings(ctx,{x,z,scale},w,h,colours,stroke,width){
  const dx=(h/2+1.5)/scale,dz=(w/2+1.5)/scale;
  for(const [crop,group] of cropGroups){
    let seen=false;
    for(const {plot,l,r,n,f} of group){
      if(l>x+dx || r<x-dx || n>z+dz || f<z-dz)continue;
      if(!seen){ctx.beginPath();seen=true;}
      const p=plot.points;
      ctx.moveTo((z-p[0][1])*scale,(p[0][0]-x)*scale);
      for(let i=1;i<p.length;i++)ctx.lineTo((z-p[i][1])*scale,(p[i][0]-x)*scale);
      ctx.closePath();
    }
    if(!seen)continue;
    ctx.fillStyle=colours[crop]??colours.arable;
    ctx.fill();
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  }
}
// Compute intersections only when a holding first appears at parcel scale.
let fieldSurvey;
function fieldRuns(plot) {
  const runs=[];
  for(const {a,baulk} of plot.strips) for(const [p,q] of furrowRuns(plot,a+baulk/2))
    runs.push([p,q,baulk>2]);
  plot.strips=null;
  return runs;
}
// Shared with the paper cache. An inset needs more separation before a
// cottage or a tree can be read beside the position arrow.
function mapDetail(scale,mini=false) {
  const s=mini?scale*.8:scale;
  return s>=2.4?6:s>=360/350?5:s>=360/700?4:s>=.24?3:s>=.12?2:s>=.06?1:0;
}
// At street scale, replace the northern grove washes with the trees that
// survived the path, water and spacing checks. Keep the drawing below the
// road ink. A single fill avoids dark seams between overlapping crowns.
const northernPark=(x,z)=>x< -64 && x>=-832 && z>=-512 && z<1280 && inside(park,x,z);
const northRow=x=>Math.floor((x+832)/64),northCell=z=>Math.floor((z+512)/64);
export function northernCanopy(stems) {
  // Twelve rows and 28 columns. Store references to the collision survey
  // as indices, at most 4096 entries / 25 KiB. A larger park can still
  // draw directly from the survey without retaining a larger index.
  const head=new Uint16Array(12*28),next=new Uint16Array(4096),ids=new Uint32Array(4096);
  let n=0;
  for(let i=0;i<stems.length;i++) {
    const [x,z,r,kind,crown]=stems[i];
    if(kind || (r<.49 && !crown) || !northernPark(x,z)) continue;
    if(n===ids.length) return null;
    const key=northRow(x)*28+northCell(z);
    ids[n]=i;next[n]=head[key];head[key]=++n;
  }
  return (x,z,dx,dz,paint)=>{
    const lastX=Math.min(11,northRow(x+dx)),lastZ=Math.min(27,northCell(z+dz));
    for(let i=Math.max(0,northRow(x-dx));i<=lastX;i++)
      for(let j=Math.max(0,northCell(z-dz));j<=lastZ;j++)
        for(let k=head[i*28+j];k;k=next[k-1])paint(stems[ids[k-1]]);
  };
}
let northernIndex;
export function drawNorthCanopy(ctx,{x,z,scale},w,h,mini,wood) {
  const level=mapDetail(scale,mini);
  if(level<1)return false;
  const live=level>=2 && northReady;
  const dx=h/(2*scale)+12,dz=w/(2*scale)+12;
  if(x-dx> -64 || x+dx< -832 || z-dz>1280 || z+dz< -512)return live;
  let drawn=false;
  function paint([a,b,r,,crown]){
    if(!live && !crown)return;
    // The survey has a measured spread for new groups. Older stems
    // retain the same trunk-to-crown estimate as on the walking map.
    const radius=(crown??Math.min(11,(r-.35)*14))*scale;
    const u=(z-b)*scale,v=(a-x)*scale;
    if(radius<.55 || Math.abs(u)>w/2+radius || Math.abs(v)>h/2+radius)return;
    if(!drawn){ctx.beginPath();drawn=true;}
    ctx.moveTo(u+radius,v);ctx.arc(u,v,radius,0,Math.PI*2);
  }
  if(northReady) {
    if(northernIndex===undefined)northernIndex=northernCanopy(trees);
    if(northernIndex)northernIndex(x,z,dx,dz,paint);
    else for(const stem of trees)
      if(!stem[3] && (stem[2]>=.49 || stem[4]) && northernPark(stem[0],stem[1]))paint(stem);
  } else {
    // Recovery maps do not build the meshes or the collision survey.
    for(const tree of northTrees)paint(tree);
  }
  if(drawn){
    ctx.save();
    if(level<5 || mini)ctx.globalAlpha*=.73;
    ctx.fillStyle=wood;ctx.fill();ctx.restore();
  }
  return live;
}
export function paperMap(ctx,w,h,centre,camera,full,building,elevation=false,caption) {
  const dark=colours()===palettes.dark;
  const season=mapSeason(mapSeasonKey(camera),dark);
  const {arable,paper,ink,lakeInk,water,lawn,wall,gravel,wood,bridge,fence,roof,house,glass,hedge,rose,stone}=season;
  const scale=centre.scale,level=mapDetail(scale,!full);
  const estate=level>=1,street=level>=2,houses=level>=3,yardsVisible=level>=4;
  const walking=level>=5,close=level>=6,detail=full && close;
  const parcels=elevation?houses:walking;
  const halfHeight=h/(2*scale),halfWidth=w/(2*scale);
  const here=(x,z,r)=>Math.abs(x-centre.x)<halfHeight+r && Math.abs(z-centre.z)<halfWidth+r;
  const point=(x,z)=>project(x,z,centre,scale);
  // Cull against the padded backing sheet, including ink and antialiasing.
  // Reject a path only when every point is outside the same edge. A line
  // or a field can cross the whole window without a single vertex inside.
  function visible(points,width) {
    const pad=(width*.5+1)/scale;
    const x0=centre.x-halfHeight-pad,x1=centre.x+halfHeight+pad;
    const z0=centre.z-halfWidth-pad,z1=centre.z+halfWidth+pad;
    let sides=15;
    for(const [x,z] of points) {
      sides&=(x<x0?1:x>x1?2:0)|(z<z0?4:z>z1?8:0);
      if(!sides) return true;
    }
    return false;
  }
  function line(points,stroke,width,fill) {
    if(!visible(points,width)) return;
    ctx.beginPath();
    for(const [x,z] of points) ctx.lineTo((centre.z-z)*scale,(x-centre.x)*scale);
    if(fill) {
      ctx.closePath();
      ctx.fillStyle=fill;ctx.fill();
    }
    ctx.lineWidth=width;
    ctx.strokeStyle=stroke;ctx.stroke();
  }
  function ellipse(x,z,a,b,fill,stroke=ink,weight=.7) {
    const pad=(weight*.5+1)/scale;
    if(Math.abs(x-centre.x)>halfHeight+a+pad || Math.abs(z-centre.z)>halfWidth+b+pad) return;
    ctx.beginPath();
    ctx.ellipse(...point(x,z),b*scale,a*scale,0,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    ctx.lineWidth=weight;ctx.strokeStyle=stroke;ctx.stroke();
  }
  function rect(x,z,a,b,fill,stroke=ink) {
    if(Math.abs(x+a/2-centre.x)>halfHeight+Math.abs(a)/2+1.4/scale ||
       Math.abs(z+b/2-centre.z)>halfWidth+Math.abs(b)/2+1.4/scale) return;
    line([[x,z],[x+a,z],[x+a,z+b],[x,z+b]],stroke,.73,fill);
  }
  ctx.fillStyle=paper;ctx.fillRect(-w/2,-h/2,w,h);
  const boundary=dark?'#525652':'#dcdcd1';
  if(parcels){
    for(const plot of fieldSurvey??=cropStrips()) {
      if(!visible(plot.points,.72)) continue;
      line(plot.points,arable,.6,arable);
      for(const [a,b,wide] of plot.runs??=fieldRuns(plot)){
        if(!wide && !(elevation?yardsVisible:close)) continue;
        line([a,b],boundary,wide?.72:.44);
      }
    }
  }
  for(const [polys,fill] of [[parcels?[]:fields,arable],[woods,wood],[meadows,lawn]])
    for(const outline of polys) line(outline,fill,.6,fill);
  const country=Math.max(Math.abs(centre.x)+h/(2*scale),Math.abs(centre.z)+w/(2*scale))>clearCentre;
  if(country) {
    prepareSurvey();
    forestOnMap(ctx,centre,scale,dark,w,h,walking,season);
    // A continuous wash replaces individual holdings on the district map.
    if(parcels){
      const dx=h/(2*scale),dz=w/(2*scale);
      const strip={orchard:wood,meadow:lawn,garden:lawn,grain:arable};
      for(const plot of districtPlots){
        if(plot.minX>centre.x+dx||plot.maxX<centre.x-dx||plot.minZ>centre.z+dz||plot.maxZ<centre.z-dz)continue;
        line(plot.points,boundary,.62,strip[plot.kind]||arable);
      }
      if(here(2410,-510,190))for(const plot of pondPlots)
        line(plot.points,boundary,.62,strip[plot.kind]||arable);
    }
  }
  // The cultivated clearings take precedence over the broad woodland wash.
  drawHoldings(ctx,centre,w,h,season.farms,houses&&boundary,parcels?.72:.52);
  if(walking){
    ctx.beginPath();
    for(const [x,z] of districtFruit)if(here(x,z,3)){
      const u=(centre.z-z)*scale,v=(x-centre.x)*scale,r=1.9*scale;
      ctx.moveTo(u+r,v);ctx.arc(u,v,r,0,2*Math.PI);
    }
    ctx.fillStyle=hedge;ctx.fill();
    ctx.lineWidth=.45;ctx.strokeStyle=ink;ctx.stroke();
  }
  if(here(-95,420,1020))line(park,hedge,.75,lawn);
  if(here(85,1410,225))line(westMeadow,boundary,.65,season.farms.hay);
  // Retain the clearing when field boundaries have merged.
  if(estate && here(1695,925,675))for(const plot of bereznicaPlots){
    const fill=plot.kind==='grain'?arable:lawn;
    line(plot.points,parcels?boundary:fill,.62,fill);
  }
  if(centre.z-w/(2*scale)<-2240) {
    if(estate) for(const [a,b,l,r] of lowerFields) rect(l,-b,r-l,b-a,arable,parcels?boundary:arable);
    if(walking) {
      ctx.beginPath();
      for(const group of [groves,avenue,greenTrees]) for(const [x,z,height] of group) {
        const u=(centre.z-z)*scale,v=(x-centre.x)*scale;
        if(Math.abs(u)>w/2+6*scale || Math.abs(v)>h/2+6*scale) continue;
        const r=Math.max(.75,height*.29*scale);
        ctx.moveTo(u+r,v);ctx.arc(u,v,r,0,2*Math.PI);
      }
      ctx.fillStyle=hedge;ctx.fill();
    }
    if(centre.z-w/(2*scale)<-4800) {
      if(close) {
        for(const [x,z,a,b] of kopaniaRails) if(here(x,z,Math.max(a,b)/2))
          line([[x-a/2,z-b/2],[x+a/2,z+b/2]],fence,Math.max(.8,scale*.16));
        // The rails and planting strips follow the same boundaries as the
        // holdings in the walk. Let the furrows merge on a village-wide sheet.
        for(const {x,z,w:a,d:b,kind} of villagePlots) {
          if(!here(x,z,Math.max(a,b)/2))continue;
          const u=a>b?a/2:0,v=a>b?0:b/2;
          if(kind==='rail'){
            line([[x-u,z-v],[x+u,z+v]],fence,Math.max(.85,Math.min(a,b)*scale));
            continue;
          }
          const bed=kind==='bed';
          rect(x-a/2,z-b/2,a,b,bed?lawn:stone,bed?hedge:fence);
          if(scale*Math.min(a,b)>5) for(const k of [-1,0,1]) {
            const xx=x+(v?k*a*.27:0),zz=z+(u?k*b*.27:0);
            line([[xx-u*.87,zz-v*.87],[xx+u*.87,zz+v*.87]],bed?hedge:fence,.72);
          }
        }
        const [wellX,wellZ]=villageWell;
        if(here(wellX,wellZ,4)){
          const radius=Math.max(1.1,1.6/scale);
          ellipse(wellX,wellZ,radius,radius,water,lakeInk,1);
          if(scale>planScale) rect(wellX+1.25,wellZ-.37,2.5,.74,water,fence);
        }
        // Keep fruit rows legible among the broad crowns of the roadside trees.
        for(const [x,z,height,kind] of avenue) if((kind==='apple'||kind==='pear') && here(x,z,3)) {
          const r=height*.29;
          ellipse(x,z,r,r,lawn,ink,.6);
          if(scale>1.5) ellipse(x,z,.28,.28,ink,ink,.45);
        }
      }
      if(street) for(const site of premises) {
        const {x,z,w:a,d,kind,face}=site;
        if(!here(x,z,kind==='sawmill'?60:Math.max(a,d)/2+3))continue;
        if(!houses && kind!=='church' && kind!=='school' && kind!=='sawmill' && !face)continue;
        if(!yardsVisible && (kind==='barn'||kind==='stable'||kind==='coach'))continue;
        if(kind==='sawmill' && walking){
          for(const [u,v,b,c] of stacks)rect(x-27+u-b/2,z+v-c/2,b,c,house);
          for(const [u,v,b,c] of gateObstacles)if(Math.max(b,c)>3)rect(x-27+u-b/2,z+v-c/2,b,c,ink);
          rect(x-a/2,z-d/2,a,d,paper,house);
          for(const [u,v,b,c] of millWalls)rect(x+u-b/2,z+v-c/2,b,c,ink);
          if(scale>2)for(const [u,v,b,c] of millObstacles)rect(x+u-b/2,z+v-c/2,b,c,house);
          ellipse(x+4,z+13,1.5,1.5,ink);
        }else if(face && scale>planScale) {
          rect(x-a/2,z-d/2,a,d,paper,paper);
          for(const b of roadsidePlans.get(site)) {
            const thin=Math.min(b.w,b.d)<.2;
            rect(b.x-b.w,b.z-b.d,b.w*2,b.d*2,thin?wall:house,thin&&dark?wall:ink);
          }
        }else{
          const church=kind==='church',shed=kind==='barn'||kind==='stable'||kind==='coach';
          rect(x-a/2,z-d/2,a,d,church||kind==='school'||kind==='belfry'||face?roof:shed?gravel:house);
          if(face && close) {
            const front=-site.depth/2;
            line([site.at(front,-site.door/2),site.at(front,site.door/2)],paper,1.65);
          }
          if(church && scale>.55){
            line([[x-3,z],[x+3,z]],paper,1.25);
            line([[x-1,z-2],[x-1,z+2]],paper,1.25);
          }else if(scale>1.2 && (shed||kind==='cottage'||kind==='shop')){
            const u=a>d?a/2-1.6:0,v=a>d?0:d/2-1.6;
            line([[x-u,z-v],[x+u,z+v]],ink,.65);
          }
        }
      }
      if(centre.z-w/(2*scale)<-9900){
        const station=centre.z-w/(2*scale)<-12650;
        if(street) for(const lots of station?[townLots,stationLots]:[townLots]) for(const {x,z,w:a,d,kind,compound,office,face,turned} of lots){
          if(compound || (!office && !houses && !['hall','church','synagogue','station'].includes(kind)))continue;
          if(Math.abs(x-centre.x)*scale>h/2+40||Math.abs(z-centre.z)*scale>w/2+40)continue;
          if(office && scale>planScale){
            rect(x-a/2,z-d/2,a,d,paper,paper);
            for(const t of office.parts){
              const X=x+face*(turned?t.u:t.v),Z=z+face*(turned?t.v:-t.u);
              const W=turned?t.w:t.d,D=turned?t.d:t.w;
              rect(X-W/2,Z-D/2,W,D,t.kind==='wall'||t.kind==='partition'?wall:house);
            }
          }else rect(x-a/2,z-d/2,a,d,office||['hall','church','synagogue'].includes(kind)?roof:house);
        }
        if(walking) for(const {x,z,kind} of streetFurniture)
          if(['lime','apple','pear','walnut'].includes(kind)) ellipse(x,z,3,3,wood,wood,.4);
        if(station && street){
          for(const path of stationRails.slice(1))line(path,wall,Math.max(.75,scale));
          if(scale>.6)line(islandCrossing,gravel,Math.max(1,1.7*scale));
          if(scale>2.6){
            rect(stationX-24,stationZ-6,48,12,paper);
            for(const [x,z,a,b] of roomPlan)rect(stationX+x-a/2,stationZ+z-b/2,a,b,wall,wall);
            for(const f of railPlans){
              const [u,v,w,d]=f.bounds;
              if(f.level && (Math.abs(camera.railRise-f.y)>1.8||!camera.railRise))continue;
              rect(stationX+u-w/2,stationZ+v-d/2,w,d,paper);
              for(const [x,z,a,b] of f.blocks)rect(stationX+x-a/2,stationZ+z-b/2,a,b,wall,wall);
            }
            for(const {x,a,b,w,lo,hi} of flights){
              if((camera.railRise||0)<lo-.3||(camera.railRise||0)>hi+.3)continue;
              rect(stationX+x-w/2,stationZ+Math.min(a,b),w,Math.abs(a-b),gravel);
              for(let j=0;j<=9;j++)rect(stationX+x-w/2,stationZ+a+(b-a)*j/9,w,.08,wall);
            }
          }
          if(walking)for(const [x,z] of stationTrees)ellipse(x,z,3,3,wood,wood,.4);
        }
      }
      if(close) for(const [x,z] of gravesEast) if(here(x,z,1)) rect(x-.42,z-.945,.84,1.89,stone);
    }
    if(houses) for(const [x,z,a,b] of farms) rect(x-a/2,z-b/2,a,b,house);
    if(estate) line([[0,-4497],[0,-4421],[-118,-4421],[-118,-4579],[0,-4579],[0,-4503]],wall,Math.max(1,scale*.64));
    if(street) for(const [x,z,a,b] of monasteryMap) rect(x,z,a,b,house);
  }
  // At small scales the individual crowns would be subpixel. Show the
  // planted areas under the roadwork, including in map-only recovery.
  const northMapped=drawNorthCanopy(ctx,centre,w,h,!full,wood);
  if(scale>.033 && (!full || !walking || !trees.length)) {
    ctx.save();
    ctx.globalAlpha=.73;
    ctx.fillStyle=wood;
    // On the overview and in map-only recovery, the old grove outlines
    // must still yield to both of the open views along the alder brook.
    if(!northMapped && here(-128,696,38)){
      ctx.beginPath();
      ctx.rect(-w/2,-h/2,w,h);
      for(const [a,b,z,slope,r] of brookGaps){
        const end=z+(b-a)*slope;
        ctx.moveTo(...point(a,z-r));ctx.lineTo(...point(b,end-r));
        ctx.lineTo(...point(b,end+r));ctx.lineTo(...point(a,z+r));
        ctx.closePath();
      }
      ctx.clip('evenodd');
    }
    for(const {x,z,rx,rz,angle} of parkWoods){
      if(Math.abs(x-centre.x)*scale>h*.5+rx*scale ||
         Math.abs(z-centre.z)*scale>w*.5+rx*scale)continue;
      if(northMapped && northernPark(x,z))continue;
      const c=Math.cos(angle),s=Math.sin(angle);
      ctx.beginPath();
      for(let i=0;i<22;i++) {
        const t=i*Math.PI/11,r=.88+.11*Math.cos(3*t)+.07*Math.sin(5*t);
        const u=r*rx*Math.cos(t),v=r*rz*Math.sin(t);
        ctx.lineTo(...point(x+c*u-s*v,z+s*u+c*v));
      }
      ctx.closePath();ctx.fill();
    }
    ctx.restore();
  }
  if(full && walking) for(const [x,z,r,kind] of trees) {
    // Seasonal tubs and permanent fittings share the tree collision grid.
    if(kind===true || kind==='fixture')continue;
    if(Math.abs(x-centre.x)*scale>h*.5+8 || Math.abs(z-centre.z)*scale>w*.5+8) continue;
    if(r>1 || r<.49 || (northMapped && northernPark(x,z))) continue;
    const radius=(r-.35)*14;
    if(radius*scale<.8) continue;
    ellipse(x,z,radius,radius,wood,wood,.4);
  }
  if(elevation) {
    (full?sheetRelief:paintRelief)(ctx,w,h,centre,dark);
    drawContours(ctx,centre,scale,w,h,full);
  }
  if(scale>.13 && here(0,1130,610)){
    const [gx,gz,gw,gd]=kitchenPlot;
    rect(gx-gw/2,gz-gd/2,gw,gd,lawn,boundary);
    for(const [x,z,w,d] of [...westFootprints,[80,694,9,6],[80,665.5,3.2,11]]){
      if(!here(x,z,12))continue;
      rect(x-w/2,z-d/2,w,d,roof,ink);
      if(scale>1.2)line([[x-w/2,z],[x+w/2,z]],ink,.65);
    }
    line([westSill(-10),westSill(10)],ink,Math.max(1,2*scale));
  }
  if(scale>.18 && here(northShelter.x,northShelter.z,9)){
    const {x,z,w,d}=northShelter;
    rect(x-w/2,z-d/2,w,d,roof,ink);
    if(scale>1.2)line([[x-w/2,z],[x+w/2,z]],ink,.7);
  }
  if(scale>1.4)for(const {x,z,width,c,s,kind} of northFittings){
    if(kind==='ladder'||!here(x,z,4))continue;
    line([[x-c*width/2,z-s*width/2],[x+c*width/2,z+s*width/2]],ink,Math.max(1.2,scale*.55));
  }
  const halfX=hillSheet.length/2,halfZ=hillSheet.width/2;
  const hillInFrame=scale>.15 && Math.abs(centre.x-hillSheet.x-halfX)<halfX+h/(2*scale) &&
    Math.abs(centre.z-hillSheet.z-halfZ)<halfZ+w/(2*scale);

  if(detail) {
    for(let i=0;i<9;i++) for(let j=0;j<9;j++)
      ellipse(111+i*6.05,-173-j*6.05,1.9,1.9,hedge,hedge,.35);
  }
  drawWater(ctx,centre,season,camera.lakeFrozen,w,h);
  if(scale>.65 && here(1860,-374,18)) rect(1860,-374.5,1.94,13,bridge);
  if(scale>1.2 && here(2063,-354,12)) {
    for(const s of [-1,1]) line([[2060,-354+s*1.8],[2066,-354+s*.85]],stone,1.25);
  }
  if(street && centre.z-w/(2*scale)<-2240) rect(50.9,-3813,8.2,26,bridge);
  if(walking) {
    ctx.save();
    ctx.fillStyle=gravel;
    for(const [x,z,a,b,r] of yards) if(here(x,z,a+b)){
      ctx.beginPath();
      ctx.ellipse(...point(x,z),b*scale/2,a*scale/2,r,0,Math.PI*2);
      ctx.fill();
    }
    ctx.restore();
  }
  if(yardsVisible && here(BELWEDER.x,BELWEDER.z,18)) {
    const [x,z,a,b,angle]=summitTurn;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(...point(x,z),a*scale,b*scale,angle+Math.PI/2,0,Math.PI*2);
    ctx.fillStyle=gravel;
    ctx.fill();
    ctx.restore();
  }
  if(country) {
    if(houses) {
      for(const [x,z,a,b] of northStationAprons)if(here(x,z,a+b))rect(x-a/2,z-b/2,a,b,gravel,gravel);
      for(const path of northStationRails)if(here(...path[0],400))line(path,wall,1.25);
    }
    if(here(dniester.x,dniester.z,400)){
      const {x,z,dx,dz}=dniester;
      line([[x+355*dz,z-355*dx],[x-355*dz,z+355*dx]],water,Math.max(1,124*scale));
    }
    if(scale>.006){
      for(const [x,z,a,b] of stryjWoods)if(here(x,z,a+b))ellipse(x,z,a,b,wood,wood);
      for(const {x,z,length:r,width:b,angle,name} of stryjPlaces){
        if(!here(x,z,r+80))continue;
        ctx.save();
        ctx.translate(...point(x,z));
        ctx.rotate(angle);
        ctx.fillStyle=house;
        ctx.strokeStyle=roof;
        ctx.beginPath();
        ctx.ellipse(0,0,r*scale,b*scale,0,0,2*Math.PI);
        ctx.fill();ctx.stroke();
        ctx.restore();
        if(full && !centre.hideNames && scale>.035 && name!=='Stryj'){
          ctx.save();
          ctx.font='11px "IBM Plex Sans", sans-serif';
          ctx.textAlign='center';
          ctx.lineWidth=3;
          ctx.strokeStyle=paper;ctx.fillStyle=colours().dot;
          const [u,v]=point(x,z),y=v+(name==='Rajłów'||name==='Bolechowce'?16:-8);
          ctx.strokeText(name,u,y);ctx.fillText(name,u,y);
          caption?.({x,z,label:name,rail:true},u,y-4,ctx.measureText(name).width/2);
          ctx.restore();
        }
      }
    }
    drawRailway(ctx,centre,scale);
    for(const s of railwayStops)if(here(s.x,s.z,65)){
      if(!estate && s.kind==='halt')continue;
      if(houses){
        const [x,z,a,b]=stationFootprint(s);
        rect(x-a/2,z-b/2,a,b,roof,wall);
      }else{
        ctx.beginPath();ctx.arc(...point(s.x,s.z),s.kind==='halt'?2:3.5,0,Math.PI*2);
        ctx.fillStyle=wall;ctx.fill();
      }
    }
    if(houses && here(-1720,-1100,1300)){
      for(const lots of [medLots,forestLots])for(const [x,z,a,b,kind] of lots){
        if(!here(x,z,a+b))continue;
        const shed=kind==='shed'||kind==='barn'||kind==='granary'||kind==='byre';
        if(!yardsVisible && shed)continue;
        rect(x-a/2,z-b/2,a,b,shed?stone:kind==='house'?house:roof);
      }
      if(close)for(const [x,z,a,b] of medBeds)
        if(here(x,z,6))rect(x-a/2,z-b/2,a,b,lawn,hedge);
      if(close)for(const [x,z,u,v] of medRails)
        line([[x,z],[x+u,z+v]],fence,.94);
    }
    if(yardsVisible) {
      const [x,z]=forester;
      if(here(x,z,6)) rect(x-3.5,z-2.6,7,5.2,house);
    }
    if(street) for(const [x,z,a,b] of northStationBuildings)if(here(x,z,a+b))rect(x-a/2,z-b/2,a,b,roof,wall);
    if(street) for(const [i,village] of villages.entries()){
      if(!here(...villageExtents[i]))continue;
      const {beds,rails,objects}=districtYards[i];
      if(walking)for(const [x,z,h] of village.trees)
          if(here(x,z,6))ellipse(x,z,h*.29,h*.29,hedge,ink,.44);
      if(close){
        for(const [x,z,a,b] of beds)if(here(x,z,6)){
          rect(x-a/2,z-b/2,a,b,lawn,hedge);
          if(scale>1.65)for(const s of [-1,1])
            line([[x+s*a/6,z-b/2],[x+s*a/6,z+b/2]],hedge,.65);
        }
        for(const [x,z,u,v,length] of rails)
          if(here(x,z,length))line([[x,z],[x+u,z+v]],fence,.83);
        for(const [x,z,a,b,kind] of objects)if(here(x,z,4)){
          if(kind==='well')ellipse(x,z,1.02,1.02,water,wall,.95);
          else if(kind==='rick'||scale>.83)rect(x-a/2,z-b/2,a,b,stone,wall);
        }
        if(scale>1.15)for(const [x,z,a,b] of village.yard)
          if(here(x,z,2))rect(x-a/2,z-b/2,a,b,stone);
      }
      for(const [x,z,a,b,kind,,,role] of village.lots){
        if(!here(x,z,a+b))continue;
        const church=kind==='church'||kind==='chapel';
        const service=kind==='barn'||kind==='byre'||kind==='granary';
        if(!houses && !church && kind!=='school')continue;
        if(!yardsVisible && service)continue;
        rect(x-a/2,z-b/2,a,b,church||kind==='belfry'||kind==='school'||kind==='forestry'?roof:service?stone:house);
        if(village.slug==='nahujowice'&&close){
          if(church){
            for(const [l,n,r,f] of parishFences)
              line([[x+l,z+n],[x+r,z+f]],fence,.86);
          }
          // At walking scale show the open threshold on the actual wall.
          if(scale>1.65){
            if(church)line([[x-1.1,z+b/2],[x+1.1,z+b/2]],paper,2.25);
            if(role==='smithHome'||kind==='school'||kind==='forestry'||kind==='forge'){
              const gap=kind==='forge'?1.32:.86;
              line([[x-a/2,z-gap],[x-a/2,z+gap]],paper,2.25);
              if(role==='smithHome')line([[x+a/2,z-gap],[x+a/2,z+gap]],paper,2.25);
            }
          }
        }
        if(church && houses){
          const arm=Math.max(2,scale*1.9);
          const [u,v]=point(x,z);
          ctx.beginPath();ctx.moveTo(u-arm,v);ctx.lineTo(u+arm,v);
          ctx.moveTo(u,v-arm);ctx.lineTo(u,v+arm*1.7);
          ctx.lineWidth=1.12;ctx.strokeStyle=paper;ctx.stroke();
        }
      }
    }
  }
  // Put the gravel below the road ink so the wicket bends and oval stay visible.
  if(street && here(0,courtOval.z,46)) rect(-46,courtGateZ,92,court.z+2.5-courtGateZ,gravel,stone);
  if(!building && street) drawParkLimits(ctx,centre,scale,full,here,season);
  drawRoads(ctx,centre,scale,!full,w,h);
  if(close && here(...pondPost,4)){
    const [x,z]=pondPost;
    line([[x,z-2.2],[x,z+2.2]],ink,1.3);
    line([[x-2.2,z],[x,z]],ink,1.3);
    ellipse(x,z,.55,.55,paper,ink,.8);
  }
  // Mark the actual stair flights. Thin the risers when individual
  // 49 cm treads would merge into a solid bar across the footpath.
  if(hillInFrame && close && !centre.plate) for(const {x,z,treads} of hillFlights) {
    if(!here(x,z,12)) continue;
    const stride=Math.ceil(2.4/(.49*scale));
    for(let k=0;k<treads.length;k+=stride) {
      const [a,b,c,s]=treads[k];
      line([[a-.77*s,b+.77*c],[a+.77*s,b-.77*c]],wall,.84);
    }
  }
  if(hillInFrame && scale>.85 && !centre.plate) for(const {rects,point:anchor,names} of ascentSites) {
    if(!anchor || !here(...anchor,18))continue;
    for(const {x,z,w,d,c,s} of rects) {
      const at=(i,j)=>[x+c*i-s*j,z+s*i+c*j];
      line([at(-w,-d),at(w,-d),at(w,d),at(-w,d)],wall,.75,stone);
    }
    if(full && scale>2 && !centre.hideNames) {
      const [u,v]=point(...anchor),lang=document.documentElement.lang;
      const name=names[lang==='pl'?1:lang==='de'?2:0],top=v-12-3*scale;
      ctx.save();
      ctx.font='11px "IBM Plex Sans", sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.strokeStyle=colours().halo;ctx.lineWidth=3;ctx.fillStyle=colours().dot;
      ctx.strokeText(name,u,top);ctx.fillText(name,u,top);
      caption?.({x:anchor[0],z:anchor[1],label:name},u,top,ctx.measureText(name).width/2);
      ctx.restore();
    }
  }
  if(street && here(CASTLE.x,CASTLE.z,50)) {
    const {x,z}=CASTLE;
    if(yardsVisible) {
      if(scale>2) for(const [a,b,u,v,d] of ruinWalls) line([[x+a,z+b],[x+u,z+v]],wall,d*scale+.9);
      for(const [a,b,u,v,d] of ruinWalls) line([[x+a,z+b],[x+u,z+v]],stone,Math.max(.9,d*scale));
      ellipse(x+1.2,z+11.5,1.25,1.25,water,wall);
      rect(x-18.7,z+5,7,4,stone);
      if(scale>2) {
        ctx.save();
        ctx.lineCap="butt";
        line([[x-17.45,z+7],[x-11.25,z+7]],gravel,2*scale);
        line([[x+postern.x-2,z+postern.z],[x+postern.x+2,z+postern.z]],gravel,2*postern.r*scale);
        ctx.restore();
      }
    }
    ellipse(x,z,4.85,4.85,house,ink,1.1);
    if(scale>2) {
      // Each lantern stage steps back from the gallery below it.
      for(let k=0;k<lanternRadii.length;k++){
        const r=lanternRadii[k]/Math.cos(Math.PI/8);
        line(Array.from({length:8},(_,i)=>{
          const a=(i+.5)*Math.PI/4;
          return [x+r*Math.cos(a),z+r*Math.sin(a)];
        }),ink,.7,[stone,house,roof][k]);
      }
      line([[x+3.42,z],[x+5.2,z]],gravel,1.35*scale);
    } else if(scale>.72) ellipse(x,z,3.5,3.5,roof,wall);
  }
  if(scale>.7) {
    const {x,z,c,s}=retreatSites[1];
    const corner=(u,v)=>[x+u*c-v*s,z+u*s+v*c];
    line([corner(-2.55,-2),corner(2.55,-2),corner(2.55,2),corner(-2.55,2)],ink,.65,roof);
    line([bridgePoint(-1,-1.4),bridgePoint(5.5,-1.4),bridgePoint(5.5,1.4),bridgePoint(-1,1.4)],ink,.6,gravel);
    if(scale>3) {
      for(const w of [-1.28,1.28])line([bridgePoint(-1,w),bridgePoint(5.5,w)],fence,.65);
      line([corner(-2.5,0),corner(2.5,0)],wall,.7);
    }
  }
  if(hillInFrame && scale>.44) {
    const {x,z,yaw}=BELWEDER,c=Math.cos(yaw),s=Math.sin(yaw);
    const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v];
    const rim=Array.from({length:25},(_,i)=>at(4.5*Math.cos(i*Math.PI/24),-4.5*Math.sin(i*Math.PI/24)));
    line([at(3.5,2.4),...rim,at(-3.5,2.4)],stone,.8,gravel);
    if(scale>3) {
      line(rim,wall,.47*scale);
      for(const [u,v] of [[-2.27,-.23],[2.26,.32]]) line([at(u-1,v),at(u+1,v)],fence,.53*scale);
      ellipse(...at(-3.06,1.6),.46,.46,stone);
      ellipse(...at(1.48,-2.96),.28,.28,'#a88651',wall,.5);
    }
  }
  if(houses && here(gateX,gateZ,55))line(gateApron,gravel,.5,gravel);
  if(yardsVisible) for(const [x,z,w,d] of gravelCourts) rect(x-w/2,z-d/2,w,d,gravel,gravel);
  // A narrow outline separates the bridge rails from the adjacent
  // banks at small scales. Keep the stream visible on the valley sheet.
  if(houses && scale<.65) {
    ctx.save();ctx.strokeStyle=colours().halo;ctx.lineCap='round';
    for(const [x,z,u,v,width,,halfSpan=9] of bridges) {
      const [a,b]=point(x,z);
      if(Math.abs(a)>w/2+11 || Math.abs(b)>h/2+11) continue;
      const k=Math.max(2.1,halfSpan*scale);
      ctx.lineWidth=Math.max(2.9,width*scale)+2.5;
      ctx.beginPath();ctx.moveTo(a-v*k,b+u*k);ctx.lineTo(a+v*k,b-u*k);ctx.stroke();
    }
    ctx.restore();
  }
  if(scale>1.1) {
    for(const path of gardenWalks) if(here(...path[0],40)) line(path,gravel,1.32*scale);
    for(const id of [0,2]) {
      const [x,z,u,v]=bridges[id];
      if(!here(x,z,12)) continue;
      const at=(s,t)=>[x+s*u-t*v,z+s*v+t*u];
      for(const t of (id===0?[3,4.6,6.2]:[4.5,5.3])) line([at(-3,t),at(3,t)],colours().halo,.52*scale);
    }
  }
  if(scale>.68 && here(-93,711,36)) {
    line(loggiaPlan,ink,.75,house);
    if(scale>2){
      for(const x of [-97.35,-94.45,-91.55,-88.65]) ellipse(x,709.79,.32,.32,stone);
      for(const x of [-86,-79]) ellipse(x,737.32,.27,.27,fence);
      rect(-87.15,730.50,1.2,.85,stone,ink);
    }
  }
  if(houses) drawBridges(ctx,centre,colours(),w,h);
  if(walking) for(const [x,z] of fruitSymbols)
    if(here(x,z,3)) ellipse(x,z,1.65,1.65,hedge,hedge,.35);
  if(close) {
    for(const [x,z,a,b] of detail?fences:plotLines)
      if(here((x+a)/2,(z+b)/2,Math.abs(x-a)+Math.abs(z-b))) line([[x,z],[a,b]],fence,full?.8:.48);
  }
  // On a phone the whole parish fits at about 0.11 px/m. Draw the
  // inhabited ribbon with one ink pass until actual outlines take over.
  if(estate && !houses && here(-740,-100,1900)){
    ctx.beginPath();
    for(const [x,z,a,b] of villageLots){
      if(Math.min(a,b)<4 || !here(x,z,14))continue;
      const u=(centre.z-z)*scale,v=(x-centre.x)*scale;
      ctx.rect(u-.82,v-.64,1.64,1.28);
    }
    ctx.fillStyle=ink;ctx.fill();
  }
  if(walking) for(const {lot:[x,z,w,d,a]} of fieldGardens){
    if(!here(x,z,8))continue;
    const c=Math.cos(a),s=Math.sin(a);
    for(const u of [-.29*w,0,.29*w])
      line([[x+c*u+s*d*.4,z+s*u-c*d*.4],[x+c*u-s*d*.4,z+s*u+c*d*.4]],hedge,Math.min(3,scale*.85));
  }
  if(street) for(const lot of houses?villageSymbols:villageLandmarks) {
    const [x,z,a,b,angle=0]=lot;
    if((Math.abs(x-centre.x)-a-b)*scale>h/2 || (Math.abs(z-centre.z)-a-b)*scale>w/2) continue;
    const c=Math.cos(angle),s=Math.sin(angle),symbol=croftSymbols.get(lot);
    if(!yardsVisible && (symbol?.shed || Math.min(a,b)<4))continue;
    line([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
      [x+u*c*a/2-v*s*b/2,z+v*c*b/2+u*s*a/2]),ink,.64,courtSymbols.get(lot)?.open?stone:lot===skiff?ink:civicSites.has(lot)?roof:symbol?.shed||openFronts.has(lot)?stone:house);
    if(scale>planScale && publicRooms.has(lot)){
      const r=publicRooms.get(lot);
      const planRect=(u,v,w,d,fill)=>line([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>r.point(u+i*w/2,v+j*d/2)),ink,.55,fill);
      planRect(0,0,a,b,paper);
      for(const t of r.fit)planRect(t.u,t.v,t.b,t.t,t.type==='wall'?wall:house);
      line([r.point(r.door-r.width/2,r.D),r.point(r.door+r.width/2,r.D)],paper,1.8);
    }
    const range=courtSymbols.get(lot);
    if(close&&range&&!range.open){
      const edge=u=>[x+c*u-s*b/2,z+s*u+c*b/2];
      const gap=range.home?.7:2;
      for(const u of range.kind==='quarters'?[-9.375,-3.125,3.125,9.375]:[0])
        line([edge(u-gap),edge(u+gap)],paper,1.65);
    }
    if(close && openFronts.has(lot)){
      const edge=u=>[x+c*u-s*b/2,z+s*u+c*b/2];
      line([edge(-a*.18),edge(a*.18)],paper,1.55);
    }
    if(symbol && close) {
      const u=symbol.doorU||0;
      const edge=t=>[x+c*(u+t)-s*b/2,z+s*(u+t)+c*b/2];
      const radius=symbol.shed?1.4:.63;
      line([edge(-radius),edge(radius)],paper,1.55);
    }
  }
  // At walking scale show the head and foot of each plot. The broad
  // survey keeps the cemetery outline and the existing destination pin.
  if(close && Math.abs(centre.x+775)<h/(2*scale)+74 && Math.abs(centre.z+86)<w/(2*scale)+56) {
    ctx.save();
    ctx.scale(scale,scale);
    ctx.translate(centre.z,-centre.x);
    for(const {x,z,length,width,kind} of graves) {
      ctx.fillStyle=kind==='turf'?hedge:stone;
      ctx.fillRect(-z-.18,x-width/2,length,width);
      if(kind!=='turf') {
        ctx.fillStyle=ink;
        ctx.fillRect(-z-.14,x-width/2,.26,width);
      }
    }
    const [x,z]=calvary;
    ctx.fillStyle=ink;
    ctx.fillRect(-z-.29,x-1.45,.58,2.9);
    ctx.fillRect(-z-1.08,x-.78,2.16,.52);
    ctx.restore();
  }
  // West portal. At village scale the steps read as one stone landing.
  // The coloured threshold lines up with the same mark on the indoor plan.
  if(scale>1.1) {
    const {x,z,door}=latin,west=z-door;
    rect(x-2.59,west,5.18,2.28,stone);
    if(scale>4) for(let i=1;i<5;i++) {
      const edge=west+2.28-i*.36,half=(5.18-i*.19)/2;
      line([[x-half,edge],[x+half,edge]],ink,.7);
    }
    line([[x-1.22,west],[x+1.22,west]],colours().route,Math.max(2,.68*scale));
  }
  if(walking && Math.abs(centre.x-271)<h/(2*scale)+30 && Math.abs(centre.z+218)<w/(2*scale)+30)
    for(const [x,z,kind] of fruitRows) ellipse(x,z,kind==='pear'?1.25:1.8,1.55,hedge,ink,.4);
  if(yardsVisible) {
    if(here(105,-77,19))rect(103.43,-93,3.4,31.5,stone);
    if(here(76,-255,20)) for(let x=62;x<=89;x+=9)for(const z of [-247,-263])
      ellipse(x,z,3.4,3.4,hedge,ink,.4);
  }
  if(street && here(82,-350,112)){
    for(const [bounds,fill] of [[arena,gravel],...paddockBounds.map(bounds=>[bounds,lawn]),[coveredRide,stone]]){
      const [a,b,c,d]=bounds;
      rect(a,b,c-a,d-b,fill,fill);
    }
    if(houses)for(const [a,b,c,d] of ridingRails)line([[a,b],[c,d]],fence,1);
    rect(129,-377,24,46,house);
    if(walking){
      rect(129.6,-376.4,22.8,44.8,gravel,gravel);
      rect(147,-339,5.5,7.5,wood);
      rect(150,-347,2.5,8,stone);
      for(const [x,z,w,d] of schoolFittings)rect(x-w/2,z-d/2,w,d,wood);
      for(const [kind,x,z,w,d] of fieldFurniture)rect(x-w/2,z-d/2,w,d,kind==="block"?stone:wood);
      for(const [x,z] of schoolTroughs)rect(x-.56,z-1.58,1.12,3.16,lakeInk);
      if(close)for(let j=1;j<12;j++)line([[150,-347+j*2/3],[152.5,-347+j*2/3]],ink,.5);
      for(const z of [-377,-331])line([[139,z],[143,z]],gravel,Math.max(2,scale));
      line([[129,-357],[129,-353]],gravel,Math.max(2,scale));
    }
  }
  // Dotted bridleways are separate from the solid selected itinerary.
  if(estate && !elevation && here(0,425,1020)){
    ctx.save();ctx.setLineDash([3,5]);ctx.globalAlpha=.78;
    const coloursByRide=[ink,lakeInk,dark?'#e8ac83':'#984827',ink,hedge,dark?'#90dbbd':'#23684f'];
    for(const {points,x,z,r,index} of rideSections)if(here(x,z,r))
      line(points,coloursByRide[index],full?1.55:1.1);
    ctx.restore();
  }
  if(close) for(const [x,z,a,b] of farmBeds) rect(x-a/2,z-b/2,a,b,lawn);
  if(close && here(-466,106,30))rect(-486,90,38,31,gravel);
  if(street) for(const lots of [millBuildings,farmBuildings,lodges])for(const [x,z,a,b] of lots) {
    if(!here(x,z,a+b) || (!houses && Math.max(a,b)<=16))continue;
    // At walking scale distinguish loading platforms and equipment from roofs.
    const fitting=lots===farmBuildings && (Math.max(a,b)<8 || Math.min(a,b)<.3);
    if(!fitting || walking)rect(x-a/2,z-b/2,a,b,fitting?stone:house);
  }
  if(walking && here(-452.5,-35.5,55))for(const {x,z,sign,fit} of porters){
    const v=d=>z+sign*d;
    if(scale>3){
      rect(x-7.2,z-6.2,14.4,12.4,gravel);
      for(const [a,b] of [[-7.2,-2.85],[-1.51,1.51],[2.85,7.2]])
        line([[x+a,v(lodgeRear)],[x+b,v(lodgeRear)]],ink,Math.max(1,.19*scale));
      line([[x,v(lodgeRear)],[x,v(6.2)]],ink,Math.max(1,.19*scale));
      for(const f of fit)rect(x+f.u-f.b/2,v(f.v)-f.t/2,f.b,f.t,stone);
    }
    line([[x-3,v(-7.3)],[x-3,v(-6)]],gravel,Math.max(2,lodgeWidth*scale));
  }
  if(close && here(-180,-596,175))for(const {x,z,dx,dz,width} of yardDoors) {
    if(z>=-450 || !here(x,z,width))continue;
    const u=dz*width/2,v=dx*width/2;
    line([[x-u,z-v],[x+u,z+v]],gravel,Math.max(1.6,scale*.4));
  }
  if(houses && scale<=1.1) {
    // Keep the gate piers further apart than the width of the road symbol.
    const [gx,gy]=point(gateX,gateZ);
    for(const sign of [-1,1]) {
      ctx.fillStyle=bridge;
      ctx.fillRect(gx+sign*Math.max(4,pierOffset*scale)-1.5,gy-2,3,4);
    }
  }
  if(walking)for(const [x,z] of yewRuns)rect(x-.78,z-2.15,1.56,4.3,hedge);
  if(close)for(const [x,z,r] of gateFurniture)ellipse(x,z,r,r,stone,ink,.6);
  if(scale>1.1) for(const side of [-1,1]) {
    const z=gateZ+side*pierOffset;
    line(gateScreens[side<0?0:1],fence,Math.max(.8,.44*scale));
    rect(gateX-.55,gateZ+side*wicketPier-.55,1.1,1.1,stone,ink);
    rect(gateX-pierWidth/2,z-pierWidth/2,pierWidth,pierWidth,stone,ink);
  }
  if(street && here(0,courtOval.z,46))
    ellipse(0,courtOval.z,courtLawn.rx,courtLawn.rz,lawn,hedge,.7);
  // Keep the pedestrian alleys legible between the two pairs of rows.
  // Symbols use the planting survey, including the two longer outer files.
  if(yardsVisible && here(0,courtGateZ-100,108)) {
    for(const {x,z,h:height} of courtLimes) {
      const r=Math.min(3.85,height*.17);
      ellipse(x,z,r,r,wood,hedge,.45);
    }
    for(const sign of [-1,1]){
      const x=16*sign;
      const strip=courtPromenades[sign<0?0:1];
      if(close)line(strip,stone,2.9*scale);
      line(strip,gravel,2.6*scale);
      if(!walking)continue;
      line([[x,courtGateZ-6],[x,courtGateZ+1]],stone,2.6*scale);
      for(const d of [92,164]){
        const z=courtGateZ+19-d;
        if(!here(sign*23,z,4))continue;
        if(d===92)ellipse(sign*23,z,2.5,2.5,gravel,gravel);
        const depth=d===92?5:3;
        rect(sign*19.8,z-depth/2,sign*(d===92?3.2:5.45),depth,gravel,gravel);
        if(close)rect(sign*24.5-.3,z-1,.6,2,wood,ink);
      }
    }
  }
  if(walking && here(0,courtGateZ-38,96))for(const sign of [-1,1]){
    const pier=(x,w)=>rect(sign*x-w/2,courtGateZ-w/2,w,w,stone,ink);
    pier(5.15,1.62);
    pier(46,1.42);
    for(const x of [14.3,17.7]) pier(x,.65);
    if(close) {
      for(const [x,d] of [[4.15,4.12],[14.66,1.32],[17.34,1.32]])
        line([[sign*x,courtGateZ],[sign*x,courtGateZ+d]],fence,1);
    }
    for(const x of courtYewCentres) rect(sign*x-2,courtGateZ-2.1,4,1.15,hedge,hedge);

    if(detail)for(const [z,d] of [[-86,19],[-62,15.5]])rect(sign*46-1,z,2,d,rose,hedge);
    for(const z of [-50,-55,-60,-65,-70,-75,-85])
      ellipse(sign*49,z,3,3,wood,hedge,.5);
  }
  if(street) for(const outline of forecourt) line(outline,gravel,.6,gravel);
  if(street) rect(-66,0,132,6,gravel);
  // The winter range has its own visibility bounds, beyond the parterre.
  if(street && here(palmHouse.x,palmHouse.z,40)) {
    rect(palmHouse.x+7,palmHouse.z-33,7,66,gravel,gravel);
    if(walking) for(const outline of frontageBeds) line(outline,hedge,.7,lawn);
  }
  if(walking && (here(palmHouse.x,palmHouse.z,40)||here(46,60,40))) {
    ctx.save();
    ctx.scale(scale,scale);
    ctx.translate(centre.z,-centre.x);
    gardenFrontage(ctx,colours(),camera,scale);
    ctx.restore();
  }
  if(!building && here(0,70,344)) drawBosquets({ellipse,rect,line,hedge,stone,gravel,water,lawn,rose,here},scale);
  if(!building && here(0,112,180) && scale>=.12){
    if(scale>.7)for(const a of limeFlights)for(let j=0;j<10;j+=2)
      line([[-a-j*.5,limeWalkZ-4],[-a-j*.5,limeWalkZ+4]],stone,.9);
    const [upper,lower]=gardenFlights;
    line([[-49,16],[49,16],[85,56],[85,upper.top],[-85,upper.top],[-85,56],[-49,16]],gravel,.6,gravel);
    rect(-67,upper.foot,134,lower.top-upper.foot,gravel,stone);
    rect(-84,lower.foot,168,lowerEndZ-lower.foot,gravel,stone);
    for(const {p,kind} of terraceBeds)line(p,hedge,.7,kind==='rose'&&detail?rose:lawn);
    rect(-16,stagZ-crossHalf,32,2*crossHalf,gravel);
    if(detail && scale>1.25)for(const {p,kind} of terraceBeds){
      if(kind==='oval'){
        const x=(p[0][0]+p[3][0])/2;
        ellipse(x,ovalZ,8.65,ovalDepth,rose,hedge,.7);
        ellipse(x,ovalZ,5.35,ovalDepth*.62,lawn,hedge,.45);
        ellipse(x,ovalZ,1.65,ovalDepth*.39,hedge);
      }
      if(kind==='rose'){
        const x=(p[0][0]+p[1][0])/2;
        for(const s of [-1,1])ellipse(x+5.05*s,flowerZ,.88,2.21,stone,hedge,.35);
        ellipse(x,flowerZ,3.1,3.1,rose,hedge,.65);
      }
      if(kind!=='ribbon')continue;
      const x=(p[0][0]+p[1][0])/2,z=p[0][1]+1.5;
      for(const d of [-14,0,14])ellipse(x+d,z,5.5,.74,d?rose:stone,hedge,.45);
    }
    for(const {x,z} of sideBasins){
      ellipse(x,z,sideApron,sideApron,stone,gravel,.55);
      ellipse(x,z,sideRadius,sideRadius,water,ink,.65);
    }
    ellipse(0,stagZ,stagApron,stagApron,stone,gravel,.7);
    ellipse(0,stagZ,stagRadius,stagRadius,water,ink,.8);
    if(scale>1)ellipse(0,stagZ,1.56,1.56,stone,ink,.6);
    for(const [x,z,w,d] of pools)rect(x-w/2,z-d/2,w,d,water,stone);
    for(const x of [-69,69]) {
      ellipse(x,lowerZ,arbourRadius,arbourRadius,gravel,hedge,Math.max(1,1.9*scale));
      line([[x-11,lowerZ],[x+11,lowerZ]],gravel,Math.max(1,scale*4));
    }
    if(detail)for(const {x,z,s} of seats){
      const arc=Array.from({length:13},(_,i)=>{
        const a=seatArc*(i/6-1);
        return [x+seatRadius*Math.sin(a),z+s*seatRadius*Math.cos(a)];
      });
      line(arc,stone,Math.max(1,.7*scale));
    }
    for(const {top,foot,runs,intervals} of gardenFlights){
      rect(-137,top,274,foot-top,lawn,hedge);
      for(const [l,r] of runs){
        rect(l,top,r-l,foot-top,stone,ink);
        if(walking) for(const [offset,n] of intervals)
          for(let i=0;i<n;i+=scale>4?1:4) {
            const z=top+offset+i*.4;
            line([[l,z],[r,z]],ink,.48);
          }
      }
    }
    for(const {z} of grassSteps){
      rect(-6.53,z,13.06,4,stone,stone);
      rect(-6,z,12,3.65,lawn,hedge);
      if(detail)for(const s of [-1,1])line([[s*5.5,z+.3],[s*5.5,z+3.35]],hedge,.65);
    }
    for(const sx of [-1,1]) for(const sz of [-1,1]) {

      if(detail && scale>1.25) for(const side of [-1,1])
        line(parterreScroll(sx,sz,side),hedge,.35,hedge);
    }
    if(detail && scale>1.25){
      for(const {outline,x,z,d} of firstKnots){
        line(outline,hedge,.65,z===lowerZ?rose:stone);
        ellipse(x,z,d*.26,d*.26,hedge,hedge,.3);
      }
      for(const [x,z] of firstYews)ellipse(x,z,.91,.91,hedge,hedge,.35);
    }
  }
  if(close) for(const {x,z,a,b} of borders) ellipse(x,z,a,b,lawn,hedge,.62);
  if(walking && !camera.inPalace && (here(-79,-3,14)||here(79,-3,14)))
    drawCabinetGardens({ellipse,line,rect,hedge,stone,rose,gravel});
  if(estate && (!building || !(building.preview??camera).inPalace) && here(0,0,172))
    gardenWings(rect,line,season,scale,!!camera.courtRise);
  if(scale>1.1 && !camera.inPalace) {
    rect(-3.18,court.z-courtFoot,6.36,courtFoot,gravel,stone);
    if(scale>3) for(const d of [0,courtGoing]) {
      const z=court.z-stepFoot+d;
      line([[-3.18,z],[3.18,z]],stone,.8);
    }
  }
  // Western walks share their ground-plan centres with the three-dimensional
  // furniture. Keep the steps and principal pauses visible on the inset.
  if(walking && here(0,200,131)){
    const {exedrae,forecourt,beech,trellis,cross,lamps,seats}=gardenFittings;
    for(const bay of benchBays)if(here(...bay[0],10))line(bay,gravel,.5,gravel);
    for(const [x,z] of exedrae)if(here(x,z,5)){
      ellipse(x,z,3.38,3.38,gravel,stone);
      if(detail)line(Array.from({length:15},(_,i)=>{
        const a=(i-7)*.2;
        return [x+Math.sign(x)*3.18*Math.cos(a),z+3.18*Math.sin(a)];
      }),hedge,Math.max(1,scale*.89));
    }
    if(here(...forecourt,6))ellipse(...forecourt,4.4,3.5,gravel,stone);
    if(detail){
      for(const [x,z] of seats)if(here(x,z,3)){
        if(scale>1.2)ellipse(x,z,.48,.48,ink);
      }
      if(scale>1.2){
        for(const [x,z] of lamps)ellipse(x,z,.36,.36,ink);
      }
    }
  }
  // Give the north stair a solid landing at estate scale. Resolve
  // individual nosings when the zoom leaves enough air between them.
  if(walking && here(northStair.x,northStair.top,7)) {
    const {x,top,foot,width,steps}=northStair;
    rect(x-width/2,top,width,foot-top,colours().deck,stone);
    const going=(foot-top)/(steps-1);
    if(scale*going>1.35) for(let i=0;i<steps;i++) {
      const z=top+i*going;
      line([[x-width/2,z],[x+width/2,z]],ink,.65);
    }
  }
  if(walking) for(const [x,z,a,b] of walls) line([[x,z],[a,b]],ink,detail?1.1:.72);
  if(detail && !building) {
    for(const {x,z,r,kind} of specimens) if(here(x,z,r)){
      ellipse(x,z,r,r,null,kind==='copper'?rose:hedge,1);
      ellipse(x,z,.32,.32,ink);
    }
    const [x,z,a,b]=trialBed;
    if(here(x,z,a+b))rect(x-a/2,z-b/2,a,b,gravel,hedge);
    for(const [u,v] of [hallHalt,glasshouseHalt,northGardenHalt,gardenHalt,chapelHalt,lawnHalt,householdLane.at(-1),[215,-365],stableHalt,lakeHalt,northTerraceHalt,southTerraceHalt]) if(here(u,v,3))
      ellipse(u,v,1.6,1.6,paper,ink,1.1);
    for(const {x,z,w,d} of leisureHouses)if(here(x,z,w))rect(x-w/2,z-d/2,w,d,stone,ink);
    if(here(tennis[0],tennis[1],20)){
      const [x,z,w,d]=tennis;
      rect(x-w/2,z-d/2,w,d,lawn,hedge);
      line([[x,z-6],[x,z+6]],paper,1);
    }
    if(here(croquet[0],croquet[1],27)){
      const [u,v,w,d]=croquet;
      rect(u-w/2,v-d/2,w,d,lawn,hedge);
    }
    if(here(120,23,6)){
      rect(115,21,10,4,hedge,ink);
      line([[115,23],[125,23]],gravel,Math.max(1,1.6*scale));
    }
    if(scale>1.2 && here(0,court.z,10) && tubsOutside(camera))
      for(const [u,v] of courtBays)ellipse(u,v,.55,.55,hedge,stone,.65);
    if(here(breakfast[0],breakfast[1],19)){
      line(breakfastLane,gravel,Math.max(1,1.6*scale));
      line(breakfastLoop,gravel,Math.max(1,1.55*scale));
    }
  }
  // Open crowns distinguish the eight old park trees at local scales.
  if(detail) for(const {x,z,kind} of veteranTrees) {
    const r=kind==='pear'||kind==='pollard'?2.18:3.58;
    if(!here(x,z,r)) continue;
    ellipse(x,z,r,r,null,kind==='copper'?rose:hedge,1.2);
    ellipse(x,z,.46,.46,ink);
  }
  if(street && here(-232,-52,133)) {
    for(const {x,z,w,d} of orangeBeds)rect(x-w/2,z-d/2,w,d,lawn,hedge);
    for(const {x,z,w,d} of orangeHedges)rect(x-w/2,z-d/2,w,d,hedge);
    const {x,z,w:a,d:b}=orangeBasin;
    rect(x-a/2,z-b/2,a,b,water,stone);
    for(const {x,z,w,d} of productionWalls)rect(x-w/2,z-d/2,w,d,wall,ink);
    if(detail){
      for(const {x,z,w,d} of kitchenBeds)rect(x-w/2,z-d/2,w,d,hedge);
      for(const [x,z] of coldFrames)rect(x-.8,z-1.89,1.6,3.78,glass,stone);
      rect(-259.36,-104.25,4.72,6.5,water,ink);
      ellipse(-262.64,-102.04,.56,.56,water,ink,.75);
      rect(-278,46,6,8,roof,ink);
    }
  }
  if(detail && here(-7,720,9)) {
    const rim=Array.from({length:17},(_,i)=>[-7+7*Math.cos(i*Math.PI/16),722-7*Math.sin(i*Math.PI/16)]);
    line(rim,stone,Math.max(1,.25*scale),gravel);
    for(const x of [-10.7,-3.3]) line([[x-1.05,721],[x+1.05,721]],ink,Math.max(1,.5*scale));
  }
  if(detail) for(const {x,z,c,s,w,d,kind} of parkFixtures){
    if(kind==='shelter')rect(x-w/2,z-d/2,w,d,roof);
    else line([[x-c*w/2,z-s*w/2],[x+c*w/2,z+s*w/2]],ink,Math.max(1,d*scale));
  }
  if(detail) for(const {x,z,c,s} of parkSeats)
    line([[x-c,z-s],[x+c,z+s]],ink,Math.max(1,.5*scale));
  if(detail) for(const [x,z] of roses) ellipse(x,z,3.7,3.7,rose,stone,.6);
  if(street) for(const [name,x,z,a,b] of buildings) {
    if(!here(x,z,a+b) || (!houses && Math.max(a,b)<20 && name!=='kitchenRange'))continue;
    if(building?.garden && yardKinds.includes(name)) continue;
    rect(x-a/2,z-b/2,a,b,['shed','coach','stable','carriage'].includes(name)?wall:roof);
  }
  if(close && here(175,-293,128))for(const {x,z,dx,dz,width} of yardDoors) {
    if(z< -450 || !here(x,z,width))continue;
    const u=dz*width/2,v=dx*width/2;
    line([[x-u,z-v],[x+u,z+v]],gravel,Math.max(1.6,scale*.4));
  }
  if(close) for(const p of privies) {
    const {x,z,w:depth,d:width}=p;
    const [u,v]=point(x,z);
    if(Math.abs(u)>w/2+width*scale/2+70 || Math.abs(v)>h/2+(depth/2+2)*scale+20) continue;
    rect(x-depth/2,z-width/2,depth,width,scale>4?paper:roof);
    if(scale>4) {
      for(const [a,b,dx,dz,kind] of p.rects) {
        const colour=kind==='seat'?stone:kind==='leaf'?fence:wall;
        rect(a-dx/2,b-dz/2,dx,dz,colour,colour);
      }
      // Keep type upright on the full sheet. The rotating inset uses
      // its own translated location heading, clear of the position arrow.
      if(full && !centre.hideNames) {
        ctx.save();
        ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.font='600 11px "IBM Plex Sans", sans-serif';
        ctx.strokeStyle=colours().halo;ctx.lineWidth=3;ctx.fillStyle=colours().dot;
        const name=t(p.label),top=v-depth*scale/2-10;
        ctx.strokeText(name,u,top);ctx.fillText(name,u,top);
        caption?.({x,z,label:name},u,top,ctx.measureText(name).width/2);
        ctx.restore();
      }
    }
  }
  if(street && (here(103,-45,48)||here(101,-111,50))) {
    for(const [x,z] of kitchenPears) ellipse(x,z,1.12,1.12,hedge,stone,.5);
    if(close) for(const {x,z,dx,dz,width} of householdDoors){
      const u=dz*width/2,v=dx*width/2;
      line([[x-u,z-v],[x+u,z+v]],gravel,Math.max(1.6,scale*.4));
    }
  }
  if(yardsVisible) for(const [x,z,a,b] of crossings) rect(x-a/2,z-b/2,a,b,stone);
  if(street && !building?.garden) for(const {x,z,w,d} of glasshouses)
    rect(x-w/2,z-d/2,w,d,glass,stone);
  const hillRect=(a,b,u,v,fill)=>line([[a,b],[u,b],[u,v],[a,v]].map(p=>toHill(...p)),ink,.64,fill);
  if(houses && here(...seeArcadePlan[0],46)) {
    line(seeArcadePlan,ink,2.78*scale+1);
    line(seeArcadePlan,roof,2.78*scale);
  }
  if(houses) line(seeTerrace.map(p=>toHill(...p)),ink,.64,gravel);
  if(street) hillRect(-25.5,-10.4,25.5,10.4,roof);
  if(yardsVisible) hillRect(-5.25,-10.4,5.25,10.4,stone);
  if(walking && here(...sites['Lake house'],34)) {
    for(const sign of [-1,1]) hillRect(sign*9.15,0,sign*13.15,4.8,paper);
    hillRect(-11.875,10.4,-5.445,14.32,stone);
    hillRect(5.445,10.4,11.875,14.15,gravel);
    hillRect(-5.225,18.4,5.225,20.55,stone);
    hillRect(25.5,10.425,27.65,15.175,stone);
    if(detail) for(const {south,v,clear} of seeDoors)
      hillRect(south-clear,v-.21,south+clear,v+.21,paper);
  }
  if((street || camera.boat) && !building?.shed) {
    rect(-39,310,8,13,wall);
    rect(-31,314,4,8,bridge);
    rect(hall.x-hall.width/2,hall.z,hall.width,hall.covered,roof);
    rect(-28.5,332,13,3,bridge);
    rect(-17.5,324.36,2,7.64,bridge);
    if(close || camera.boat) {
      for(const x of [-38.45,-34.45]) rect(x,314.5,2.9,8.5,water);
      line([[-26.2,332.8],[-25.2,336.1],[-23.1,338.2],[-20,339],[-16.8,338.2],[-14.2,336.4],[-12,333.1]],stone,1.4);
    }
  }
  if(close || camera.boat || building?.shed){
    rect(-40.4,314,1.4,13,bridge);
    for(const [x,z,len,beam,a] of mooredCraft){
      const u=Math.cos(a)*len/2,v=Math.sin(a)*len/2,p=-Math.sin(a)*beam/2,q=Math.cos(a)*beam/2;
      line([[-1,-.65],[-1,.65],[.38,1],[1,0],[.38,-1],[-1,-.65]].map(([k,j])=>
        [x+u*k+p*j,z+v*k+q*j]),ink,.75,len===6?roof:bridge);
    }
  }
  const {x:wx,z:wz}=woodlandPier;
  const {x:ix,z:iz}=islandPier;
  if(houses || camera.boat) {
    rect(-1.7,312,3.4,31,wall);
    rect(-7,340,14,3,wall);
    rect(wx-.97,wz+1,1.94,14.75,bridge);
    rect(wx-3,wz-1,6,2,bridge);
    rect(seePier.x-1,seePier.z+1,2,seePier.length-1,bridge);
    rect(seePier.x-3,seePier.z-1,6,2,bridge);
    rect(ix-1,iz,2,11.5,bridge);
    rect(ix-3,iz-1,6,2,bridge);
  }
  if(street) {
    rect(-1.76,489.24,3.52,3.52,stone);
    line(Array.from({length:17},(_,i)=>[.84*Math.cos(i*Math.PI/8),491+.84*Math.sin(i*Math.PI/8)]),ink,1,roof);
  }
  if(yardsVisible) line(islandWalk,gravel,Math.max(.9,1.55*scale));
  if(scale>1.2) {
    rect(-1,343,2,.82,wall);
    for(const {x,z,yaw,aboard,inside} of camera.boats||[]) {
      if(aboard || inside && z<323.5) continue;
      const c=Math.cos(yaw),s=Math.sin(yaw),k=inside?.9:1;
      line([[-3,-.52],[-1,-.9],[1,-.77],[3,0],[1,.77],[-1,.9],[-3,.52]]
        .map(([a,b])=>[x+k*(s*a+c*b),z+k*(s*b-c*a)]),ink,.72,gravel);
    }
  }
  // Small rings identify usable berths without adding more map pins.
  if(camera.boat) {
    const r=(full?5:7)/scale;
    const home=camera.boat.inside?[boathouseHome.x,323.35]:[0,344];
    for(const [x,z] of [home,[ix,iz],[wx,wz],[seePier.x,seePier.z]]) ellipse(x,z,r,r,colours().dot,colours().halo,2);
  }

  if(yardsVisible){
    ellipse(-27,255,5,5,roof);

    ellipse(172,111,9.6,9.6,lawn);
    rect(162.6,109,4,4,wall);
    rect(164.2,399.25,3.6,2.5,wall);
    if(scale>1.5)rect(162.1,397.5,1.4,3,roof);
  }
  if(street) ellipse(-98,450,7,7,gravel,ink,1.4);
  if(country) surveyOnMap(ctx,centre,dark);
  if(elevation) drawHeights(ctx,centre,scale,w,h,full,camera);
  if(full && centre.plate) {
    ctx.save();
    line(farmRoute,colours().halo,4.2);
    ctx.setLineDash([5,4]);
    line(farmRoute,colours().route,2.4);
    ctx.restore();
  }
  if(full && building) {
    ctx.save();
    const origin=building.preview??camera;
    ctx.translate(...point(origin.x,origin.z));
    indoorMap(ctx,origin,colours(),scale,false,caption && ((room,x,y,r,h)=>{
      caption(room,x+(centre.z+11)*scale,y-centre.x*scale,r,h);
    }));
    ctx.restore();
  }
}

// At a wide zoom a short leader prevents the position arrow from
// swallowing the star. The leader ends at the object's true position.
function star(ctx,[u,v],[x,y]) {
  const d=Math.hypot(x-u,y-v);
  ctx.save();
  if(d<22) {
    const a=Math.atan2(y-v,x-u);
    ctx.beginPath(); ctx.moveTo(x,y);
    x=u+22*Math.cos(a); y=v+22*Math.sin(a);
    ctx.lineTo(x,y);ctx.strokeStyle='#765026';ctx.lineWidth=1.3;ctx.stroke();
  }
  ctx.translate(x,y);
  ctx.beginPath();ctx.arc(0,0,8,0,2*Math.PI);
  ctx.fillStyle='#543916';ctx.fill();
  ctx.lineWidth=1.5;ctx.strokeStyle='#fff5ce';ctx.stroke();
  ctx.beginPath();
  for(let j=0;j<8;j++) {
    const a=j*Math.PI/4,r=j%2?2.45:6.6;
    ctx.lineTo(r*Math.sin(a),r*Math.cos(a));
  }
  ctx.closePath();ctx.fillStyle='#ffda7b';ctx.fill();
  ctx.restore();
}

// A single blue position marker is shared by the two maps.
function arrow(ctx,yaw,x,y,radius) {
  const {arrow:blue,halo}=colours();
  ctx.save();
  ctx.translate(x,y); ctx.rotate(yaw);
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,radius,-.55,.55);ctx.closePath();
  ctx.fillStyle=blue+'38';ctx.fill();
  ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-6,-6);ctx.lineTo(-3,0);ctx.lineTo(-6,6);ctx.closePath();
  ctx.strokeStyle=halo;ctx.lineWidth=4;ctx.stroke();
  ctx.fillStyle=blue;ctx.fill();ctx.restore();
}

// Place names beside their actual coordinates, leaving room for the
// position arrow and map tools. A crowded name stays in the directory.
export function labelBox(x,y,w,h,width,height,occupied,gap=10,regional=false,below=false) {
  // A settlement close to the sheet edge can have its name aligned
  // with the point at either end, as on Plate I.
  const inset=regional?Math.max(5,Math.min(width-w-5,x-w/2)):x-w/2;
  const options=[[x+gap,y-h/2],[x-w-gap,y-h/2],[inset,y+gap],[inset,y-h-gap]];
  if(below) options.unshift(options.splice(2,1)[0]);
  if(regional) options.push([x+gap,y-h-gap],[x-w-gap,y-h-gap],[x+gap,y+gap],[x-w-gap,y+gap],
    [inset,y+gap+14],[inset,y-h-gap-14]);
  for(const [left,top] of options) {
    const right=left+w, bottom=top+h;
    if(left<5||top<5||right>width-5||bottom>height-5) continue;
    if(occupied.some(([a,b,c,d])=>left<c+4 && top<d+4 && right>a-4 && bottom>b-4)) continue;
    return [left,top,right,bottom];
  }
}

// Apply every gesture delta immediately, but render at most once per frame.
// An explicit paint (preset, search or resize) supersedes queued work.
export function mapFrames(paint,request=requestAnimationFrame,cancel=cancelAnimationFrame) {
  let pending=null;
  return {
    schedule(){
      if(pending===null) pending=request(()=>{pending=null;paint();});
    },
    clear(){
      if(pending!==null) cancel(pending);
      pending=null;
    }
  };
}

// Map the last raster to the current viewport, using CSS pixels throughout.
// Do a full draw before an uncovered edge or an excessively enlarged glyph.
export function gestureTransform(base,view,w,h,pad,maxZoom=1.38){
  const k=view.scale/base.scale;
  const x=(view.z-base.z)*view.scale,y=(base.x-view.x)*view.scale;
  if(k>maxZoom || k<.75 || Math.abs(x)+w/2>(w/2+pad)*k ||
     Math.abs(y)+h/2>(h/2+pad)*k) return null;
  return {x,y,k};
}

// Integrate a decaying velocity in CSS pixels per millisecond. Distance
// depends on elapsed time, including on high-refresh displays.
export function coastDistance(speed,ms){
  return Math.min(2.3,speed)*170*(-Math.expm1(-ms/170));
}

// Dots and captions share the untransformed label layer. Test it where the
// visitor pressed, before stopping a fling can move a name to another side.
export function mapHit(dots,x,y,pointerType,k=1){
  const mouse=pointerType==='mouse';
  const pad=(mouse?2:6)/k;
  let best=null,limit=((mouse?13:22)/k)**2;
  for(const dot of dots){
    if(dot.box){
      const [l,t,r,b]=dot.box;
      const dx=Math.max(0,l-x,x-r),dy=Math.max(0,t-y,y-b);
      if(!dx && !dy) return dot;
      const edge=dx*dx+dy*dy;
      if(edge<=pad*pad && edge<limit){best=dot;limit=edge;}
      // A caption centred on its coordinates has no separate dot. Keep
      // the rest of the floor plan available for room-by-room selection.
      if(dot.x>=l && dot.x<=r && dot.y>=t && dot.y<=b) continue;
    }
    const d=(dot.x-x)**2+(dot.y-y)**2;
    if(d<limit){best=dot;limit=d;}
  }
  return best;
}

// Resolve the surveyed room first. Long galleries and the ends of the
// library can be well over 12 metres from their safe arrival point.
export function roomAtTap(x,z,rise){
  const key=palaceRoom(x,z,rise),level=palaceLevel(rise);
  if(key==='Palace · Passage')return;
  let best,limit=Infinity;
  for(let i=views.length;i<destinations.length;i++){
    const v=destinations[i];
    if(v.level!==level || key!==v.number+' · '+v.label)continue;
    const d=(x-v.x)**2+(z-v.z)**2;
    if(d<limit){best=i;limit=d;}
  }
  return best;
}

// Span is measured across the shorter edge in metres. Keep a little
// latitude for pinching over a wall or reversing direction mid-gesture.
export function palaceZoom({x,z,scale},w,h,active=false) {
  const span=Math.min(w,h)/scale;
  if(span>(active?200:165))return false;
  const margin=Math.min(active?24:14,span*(active ? .4 : .25));
  return palaceSurvey[0].rooms.some(([l,t,r,b])=>
    x>=l-margin && x<=r+margin && -z>=t-margin && -z<=b+margin) ||
    [0,-margin,margin].some(dx=>[0,-margin,margin].some(dz=>e2Inside(x+dx,z+dz)));
}

export function zoomAt(view,scale,dx,dy){
  const delta=1/scale-1/view.scale;
  view.z+=dx*delta;
  view.x-=dy*delta;
  view.scale=scale;
}
export function roadArrival(point,scale){
  // Inspect the actual centre lines only on a deliberate tap. Do not
  // turn an arbitrary patch of forest, roof or frozen pond into a landing.
  let best=null,limit=Math.min(100,24/scale)**2;
  for(const routes of [districtRoutes,regionRoutes,surfacedRoads,hillRoads]){
    for(const [path,width] of routes){
      if(width<3) continue;
      for(let j=1;j<path.length;j++){
        const [a,b]=path[j-1],dx=path[j][0]-a,dz=path[j][1]-b;
        const length=dx*dx+dz*dz;
        if(!length) continue;
        const f=Math.max(0,Math.min(1,((point.x-a)*dx+(point.z-b)*dz)/length));
        const x=a+dx*f,z=b+dz*f,d=(x-point.x)**2+(z-point.z)**2;
        if(d>limit) continue;
        limit=d;
        best={x,z,yaw:Math.atan2(dx,-dz),pitch:.06};
      }
    }
  }
  if(!best) return null;
  const {x,z}=best;
  if(!districtInside(x,z)||!canStand(x,z)||!canStand(x,z,true)||wadeDepth(x,z)!==null) return null;
  return {...best,label:areaTitle(best,300)};
}

export function estateMap(camera,go,resetInput,depart,changeSetting) {
  const $=s=>document.querySelector(s);
  const mini=$('#minimap'), plan=$('#plan');
  const relief=$('#sheet-relief'),reading=relief.querySelector('strong'),targetRing=$('#height-target');
  relief.onclick=()=>changeSetting('mapElevation',!cache.elevation);
  const panel=mini.querySelector('canvas'), sheet=$('.sheet canvas');
  const search=$('#search'), list=$('#places'), labels=$('#labels');
  const levels=$('#map-levels');
  const namesButton=document.createElement('button');
  namesButton.id='map-names';
  namesButton.className='map-tools';
  namesButton.setAttribute('aria-pressed','true');
  namesButton.textContent='Aa';
  relief.after(namesButton);
  let showNames=true;
  namesButton.onclick=()=>{
    showNames=!showNames;
    namesButton.setAttribute('aria-pressed',String(showNames));
    paint();
  };
  const airFilter=document.createElement('button');
  airFilter.id='air-filter';
  airFilter.setAttribute('aria-controls','places');
  const compact=window.matchMedia('(max-width:750px), (max-height:530px) and (max-width:1050px)');
  function searchControls(){
    const mobile=compact.matches;
    const host=mobile?$('#layer-options'):search.parentElement;
    if(airFilter.parentElement!==host) host.append(airFilter);
    airFilter.hidden=!mobile && !!search.value.trim() && !aerialQuery(search.value);
    search.placeholder=mobile?localAir(['Place or room','Miejsce lub pokój','Ort oder Raum']):t('Search places and rooms');
    toggle.querySelector('span').textContent=t(plan.classList.contains('directory-open')?'Map':'Places');
  }
  compact.addEventListener?.('change',airText);
  airFilter.onclick=()=>{
    search.value=aerialQuery(search.value)?'':localAir(airNames);
    searchPlaces();
  };
  const heading=$('#map-area'),miniArea=$('#mini-area'),area=$('#current-area');
  const overlay=()=>{const canvas=document.createElement('canvas');
    canvas.className='mini-overlay';canvas.setAttribute('aria-hidden','true');return canvas;};
  const cache={image:document.createElement('canvas'),route:overlay(),needle:overlay()};
  panel.after(cache.route,cache.needle);
  let viewport,ids=[],previous='',focus=-1,mapOnly=false,lastSurvey=false;
  let dots=[],directoryKey='',results=[],savedView=null;
  // An indoor wheel adjustment must leave the outdoor zoom intact.
  let manualSpan, indoorSpan, lastInterior, wasInPalace;
  // Ease out far enough to see the approaching edge. A visitor's manual
  // zoom always takes precedence over the automatic framing.
  function miniSpan() {
    return manualSpan??(camera.railRise?26:travelSpan(camera,lastSurvey,null));
  }
  const compass=mini.querySelector('span');
  function setSpan(span) {
    if(lastInterior) indoorSpan=Math.max(10,Math.min(55,span));
    else manualSpan=Math.max(24,Math.min(maxSpan,span));
    previous='';
  }
  function resumeScale() {
    if(lastInterior) indoorSpan=undefined;
    else manualSpan=undefined;
    previous='';
  }
  mini.onwheel=e=>{
    e.preventDefault();
    if(e.shiftKey) resumeScale();
    else setSpan((lastInterior?indoorSpan??cache.span??20:miniSpan())/wheelFactor(e.deltaY));
    update(lastSurvey);
  };

  // Capture on the inset only. A second finger may still be steering the
  // horse on the left pad. Long-press for a temporary loupe, drag or pinch
  // to change scale. A two-finger tap resumes automatic zoom.
  const fingers=new Map();
  let holdTimer,consumed=false,originY,startSpan,startGap,original,resetUntil=0;
  const gap=()=>{
    const [a,b]=fingers.values();
    return Math.max(10,Math.hypot(a.x-b.x,a.y-b.y));
  };
  mini.oncontextmenu=e=>e.preventDefault();
  mini.onpointerdown=e=>{
    if(e.button!==0 || fingers.size>=2) return;
    mini.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});
    startSpan=cache.span||miniSpan();
    if(fingers.size===1) {
      consumed=false;resetUntil=0;
      original=lastInterior?indoorSpan:manualSpan;
      originY=e.clientY;
      holdTimer=setTimeout(()=>{
        consumed=true;
        mini.classList.add('mini-expanded');
        previous='';
      },360);
    } else {
      clearTimeout(holdTimer);
      consumed=true;
      startGap=gap();resetUntil=e.timeStamp+430;
    }
  };
  mini.onpointermove=e=>{
    const finger=fingers.get(e.pointerId);
    if(!finger) return;
    finger.x=e.clientX;finger.y=e.clientY;
    if(resetUntil && Math.hypot(finger.x-finger.x0,finger.y-finger.y0)>6) resetUntil=0;
    if(resetUntil) return;
    const dy=e.clientY-originY;
    if(fingers.size===1 && Math.abs(dy)<7) {
      if(consumed && !startGap) {
        if(lastInterior) indoorSpan=original;
        else manualSpan=original;
        previous='';
      }
      return;
    }
    clearTimeout(holdTimer);
    consumed=true;
    setSpan(startSpan*(fingers.size===2?startGap/gap():Math.exp(dy/80)));
  };
  mini.onpointerup=mini.onpointercancel=mini.onlostpointercapture=e=>{
    if(!fingers.delete(e.pointerId)) return;
    clearTimeout(holdTimer);
    if(fingers.size) {
      originY=fingers.values().next().value.y;
      startSpan=(lastInterior?indoorSpan:manualSpan)??cache.span;
    } else {
      if(e.type==='pointerup' && e.timeStamp<resetUntil) resumeScale();
      startGap=0;resetUntil=0;
      mini.classList.remove('mini-expanded');
      previous='';
    }
  };
  mini.addEventListener('click',e=>{
    if(consumed && e.detail) {e.preventDefault();e.stopImmediatePropagation();}
  },true);

  const picker=floorPicker(plan,selectFloor);
  let floors,preview;
  // A room opened from search has a plan even when the visitor is outside.
  // Never transplant the visitor's service, boat or survey flags into it.
  const palacePlanCamera={x:0,z:-11,inPalace:true,palaceRise:0};
  function browsePalace(){
    floors={...mapFloors(palacePlanCamera,false),current:-1};
  }
  function setupFloors() {
    floors=mapFloors(camera,lastSurvey);
    preview=null;
    picker.render(floors);
  }
  const interior=()=>preview??indoorBounds(camera,lastSurvey);
  function localPlan(building,w,h){
    if(selected<0 && (!building || floors?.current===-1))
      return palaceZoom(viewport,w,h,!!raster?.local);
    return floorInView(building,viewport,w,h,!!raster?.local);
  }
  function selectFloor(i,restoring=false) {
    cancelTap();
    const fromCard=selected>=0;
    clearChoice(false);
    const old=interior();
    preview=null;
    if(i!==floors.current) {
      const level=floors.levels[i];
      const base=floors.current<0?palacePlanCamera:camera;
      const view={...base,isFloorPreview:true,stair:null,...level.state};
      preview={...indoorBounds(view,false),preview:view};
      if(level.title) preview.title=level.title;
    }
    picker.mark(i);
    if(restoring)return;
    const building=interior();
    // Keep matching rooms aligned when comparing two storeys. Refit a
    // different footprint, such as the bell tower or Seehaus cellar.
    if(fromCard || search.value || (camera.inSee && i===0) || old?.width!==building.width || old?.height!==building.height ||
       !localPlan(building,surface.clientWidth,surface.clientHeight)) return centreHere(true);
    paint();
  }
  const maximum=()=>interior()?32:10;
  let lastX,lastZ,lastRise,lastNear;
  function current(){
    const {x,z,railRise}=camera;
    if(lastNear==null || x!==lastX || z!==lastZ || railRise!==lastRise){
      lastX=x;lastZ=z;lastRise=railRise;lastNear=nearest(camera);
    }
    return lastNear;
  }
  // The map can open with the directory folded. Create only the pins we
  // measure and the result rows the visitor has asked to see.
  const entries=new Map(),visiblePins=new Set();
  const recents=[];
  let rowKey='',rowIds=[],rowLimit=12;
  const clearSearch=$('#clear-search'),resultTitle=$('#result-title');
  function pinEntry(i){
    let entry=entries.get(i);
    if(!entry){
      const pin=document.createElement('button');
      pin.className='pin';
      pin.dataset.index=String(i);
      pin.tabIndex=-1;
      pin.hidden=true;
      pin.onclick=e=>{if(!e.detail) choose(i);};
      pin.onpointerenter=e=>{if(e.pointerType==='mouse') highlight(i);};
      pin.onpointerleave=()=>highlight(-1);
      labels.append(pin);
      entry={pin,width:0,height:0};
      entries.set(i,entry);
    }
    return entry;
  }
  function invalidateSizes(){
    for(const entry of entries.values()) entry.width=0;
  }
  function mark(i,on){
    if(i<0) return;
    entries.get(i)?.pin.classList.toggle('highlight',on);
    list.querySelector('[data-index="'+i+'"]')?.classList.toggle('highlight',on);
  }
  function highlight(i) {
    if(i===focus) return;
    mark(focus,false);
    focus=i;
    mark(i,true);
  }
  function description(i){
    const v=destinations[i];
    const farm=farmPlaces.indexOf(v);
    if(farm>=0)return localAir(farmTitles[farm?1:0])+' · '+holdingAreas[farm]+' ha';
    if(v.floor) return t(v.floor);
    if(landmarks[i]) return t(landmarks[i]);
    if(v.aerial) return localAir(airNames);
    return t(region(i).replace(/^./,c=>c.toUpperCase()));
  }
  let rangeFormat;
  function resultRow(i,recent,here,terms){
    const v=destinations[i],row=document.createElement('button');
    row.dataset.index=String(i);
    row.className=recent?'recent':v.inPalace?'room':'place';
    const name=document.createElement('span'),detail=document.createElement('small');
    const title=nameOf(v);
    if(!terms.length) name.textContent=title;
    else for(const word of title.split(/([\p{L}\p{N}’']+)/u)){
      const token=placeKey(word);
      if(token && terms.some(term=>token.startsWith(term))){
        const match=document.createElement('mark');
        match.textContent=word;
        name.append(match);
      } else if(word) name.append(word);
    }
    const metres=distance(camera,v);
    const current=v.inPalace?i===here:!camera.inPalace && metres<4 &&
      Math.abs((camera.railRise||0)-(v.railRise||0))<.35;
    const range=metres<1000?Math.round(metres)+' m':
      (rangeFormat??=new Intl.NumberFormat(document.documentElement.lang,{maximumFractionDigits:1})).format(metres/1000)+' km';
    const context=description(i);
    detail.textContent=[context===title?'':context,current?t('You are here'):''].filter(Boolean).join(' · ');
    row.setAttribute('aria-current',String(current));
    if(detail.textContent) name.append(detail);
    row.append(name);
    if(!current && !v.inPalace){
      const distanceLabel=document.createElement('small');
      distanceLabel.className='place-range';
      distanceLabel.textContent=range;
      row.append(distanceLabel);
    }
    row.onclick=()=>choose(i);
    row.onpointerenter=e=>{if(e.pointerType==='mouse') highlight(i);};
    row.onpointerleave=row.onblur=()=>highlight(-1);
    row.onfocus=()=>highlight(i);
    return row;
  }
  function suggestions(reset=false){
    const q=search.value.trim();
    clearSearch.hidden=!search.value;
    airFilter.hidden=!compact.matches && !!q && !aerialQuery(q);
    airFilter.setAttribute('aria-pressed',String(aerialQuery(q)));
    if(selected>=0 || !plan.open) return;
    const key=q?'q:'+q:'map:'+directoryKey;
    if((!reset && rowKey===key) || !list.offsetWidth) return;
    if(rowKey!==key) rowLimit=12;
    rowKey=key;
    const recent=!q && document.activeElement===search && !directoryKey.startsWith('rooms')?recents:[];
    rowIds=q?results:[...new Set([...recent,...ids])];
    const occupied=camera.inPalace?palaceRoom(camera.x,camera.z,camera.palaceRise):null;
    const here=occupied && destinations.findIndex(r=>{
      return r.inPalace && r.level===palaceLevel(camera.palaceRise) && occupied===r.number+' · '+r.label;
    });
    const fragment=document.createDocumentFragment();
    const title=q?t('Search results'):recent.length?t('Recent places'):t('On this map');
    resultTitle.textContent=title+' · '+(recent.length||rowIds.length);
    const terms=suggestionKey(q).split(' ').filter(Boolean);
    for(const [j,i] of rowIds.slice(0,rowLimit).entries()){
      if(recent.length && j===recent.length){
        const divider=document.createElement('h4');
        divider.textContent=t('On this map');
        fragment.append(divider);
      }
      fragment.append(resultRow(i,j<recent.length,here,terms));
    }
    if(rowIds.length>rowLimit){
      const more=document.createElement('button');
      more.className='more-places';
      more.textContent=t('Show more places')+' ('+(rowIds.length-rowLimit)+')';
      more.onclick=()=>{
        const next=rowLimit,scroll=list.scrollTop;
        rowLimit+=12;
        suggestions(true);
        list.scrollTop=scroll;
        list.querySelector('[data-index="'+rowIds[next]+'"]').focus({preventScroll:true});
      };
      fragment.append(more);
    }
    if(!rowIds.length){
      const empty=document.createElement('p');
      empty.textContent=q?t('No places found.')+' '+t('Try a shorter name or a room number.'):t('No viewpoints here. Zoom out or drag the map.');
      fragment.append(empty);
    }
    highlight(-1);
    list.replaceChildren(fragment);
    list.scrollTop=0;
  }
  const card=$('#destination-card'),toggle=$('#drawer-toggle'),status=$('#route-status');
  const {start,end,refresh:refreshRoute}=navigation(camera,status,$('#end-route'));
  status.onclick=()=>open('here');
  const prepare=planner(card,camera,()=>plan.close());
  let selected=-1,prior,preferred,customTarget,routePreview,fitPreview=false,resting;
  const ui=mapSurface(plan,{levels,names:namesButton,relief,card,fit:showRoute,locate:inspectPlace});
  function showRoute(){
    if(!routePreview)return;
    fitPreview=true;paint();
  }
  function inspectPlace(){
    const target=destinations[selected]??customTarget;
    if(!target)return;
    fitPreview=false;
    const [x,z]=positions[selected]||[target.x,target.z];
    const span=target.inPalace?38:145;
    fit({x,z,width:span,height:span});
    paint();
  }
  document.addEventListener('sarnowroutepreview',({detail})=>{
    if(!detail){
      const prior=routePreview;
      routePreview=null;ui.describe(null);
      if(prior && selected>=0 && plan.open)requestAnimationFrame(()=>{if(plan.open && selected>=0 && !routePreview && !moving)paint();});
      return;
    }
    if(!plan.open || selected<0 || (destinations[selected]??customTarget)!==detail.target)return;
    routePreview=detail;
    ui.describe(detail);
    // A late result must not pull the visitor back after a pan or a pinch.
    if(!pointers.size && !moving && animation===null)paint();
  });
  const surveyHere=document.createElement('button');
  surveyHere.id='survey-here';
  card.querySelector('.plan-actions').append(surveyHere);
  const roadJump=document.createElement('button');
  roadJump.id='road-jump';
  roadJump.hidden=true;
  roadJump.style.gridColumn='1/-1';
  surveyHere.before(roadJump);
  let arrival;
  roadJump.onclick=()=>{
    if(!arrival || selected!==destinations.length || !customTarget?.airPoint) return;
    const target=roadArrival(arrival,1);
    if(!target) {roadJump.hidden=true;return;}
    notify('endjourney');
    end();
    depart(()=>{plan.close();go(target);});
  };
  function airText() {
    sheet.setAttribute('aria-label',localAir([
      'North up. Drag to pan, pinch or double-tap to zoom. Tap near a road for instant travel.',
      'Północ u góry. Przeciągnij mapę, zsuń lub rozsuń palce albo stuknij dwa razy. Stuknij przy drodze, aby się tam przenieść.',
      'Norden oben. Zum Verschieben ziehen, zum Zoomen zwei Finger verwenden oder doppelt tippen. Für einen Ortswechsel an eine Straße tippen.'
    ]));
    namesButton.title=namesButton.ariaLabel=localAir(['Place names','Nazwy miejsc','Ortsnamen']);
    searchControls();
    airFilter.textContent=compact.matches?localAir(['Aerial views','Widoki z góry','Luftansichten']):localAir(airNames);
    surveyHere.textContent=localAir(['Survey here','Zobacz z góry','Von oben ansehen']);
  }
  airText();
  surveyHere.onclick=()=>{
    if(selected<0 || surveyHere.hidden || mapOnly) return;
    const target=destinations[selected]??customTarget;
    const [x,z]=positions[selected]??[target.x,target.z];
    notify('endjourney');
    end();
    plan.close();
    document.dispatchEvent(new CustomEvent('surveyhere',{detail:{x,z}}));
  };
  const notify=name=>document.dispatchEvent(new Event(name));
  document.addEventListener('routestart',({detail})=>start(detail.target,detail.auto));
  document.addEventListener('routeclear',end);
  document.addEventListener('openplanner',({detail})=>{
    preferred=detail?.mode;
    if(!plan.open) open('here');
    if(detail?.target) {
      customTarget=detail.target;
      const i=destinations.indexOf(customTarget);
      choose(i<0?destinations.length:i);
    } else drawer(true);
  });
  $('#end-route').onclick=()=>{notify('endjourney');end();updatePace();};
  const drawer=expanded=>{
    plan.classList.toggle('directory-open',expanded);
    if(!expanded){
      search.blur();
      plan.classList.remove('typing');
    }
    const label=t(expanded?'Map':'Places');
    const caption=toggle.querySelector('span');
    if(caption.textContent!==label) caption.textContent=label;
    toggle.setAttribute('aria-expanded',String(expanded));
    if(expanded && plan.open && viewport) suggestions();
  };
  toggle.onclick=e=>{
    if(swiped && e.detail) {swiped=false;return;}
    const expand=!plan.classList.contains('directory-open');
    drawer(expand);
  };
  let grab,swiped=false;
  toggle.onpointerdown=e=>{
    grab=e.clientY;swiped=false;
    toggle.setPointerCapture(e.pointerId);
  };
  toggle.onpointerup=e=>{
    if(Math.abs(e.clientY-grab)<16) return;
    drawer(e.clientY<grab);
    swiped=true;
  };
  // Mobile Safari can shrink only the visual viewport for the keyboard.
  // Keep suggestions above it, including during the keyboard animation.
  const keyboard=window.visualViewport;
  function fitKeyboard(){
    if(!keyboard || !plan.open || !plan.classList.contains('directory-open')) return;
    const typing=keyboard.scale===1 && innerHeight-keyboard.height>100 &&
      document.activeElement===search;
    plan.classList.toggle('typing',typing);
    if(typing){
      plan.style.setProperty('--keyboard-height',keyboard.height+'px');
      plan.style.setProperty('--keyboard-top',keyboard.offsetTop+'px');
    }
  }
  keyboard?.addEventListener('resize',fitKeyboard);
  keyboard?.addEventListener('scroll',fitKeyboard);
  list.onmousedown=e=>{if(document.activeElement===search) e.preventDefault();};
  search.onfocus=()=>{
    if(animation!==null || moving) paint();
    drawer(true);
    fitKeyboard();
    if(!search.value && recents.length) suggestions(true);
  };
  function clearChoice(restore=true) {
    if(selected<0) return;
    fitPreview=false;
    routePreview=null;
    prepare.cancel();
    if(restore) {
      viewport=prior.viewport;
      preview=prior.preview;
      floors=prior.floors;
      picker.render(floors,prior.floor);
    }
    prior=null;
    selected=-1;
    card.hidden=true;
    plan.classList.remove('chosen');
    directoryKey='';
  }
  function chooseMapLabel({target}){
    // A printed name may denote a river, a ridge or an entire village.
    // Only a registered landing or an explicitly checked road is walkable.
    if(target.rail){
      const stop=railwayViews.reduce((a,b)=>distance(target,a)<distance(target,b)?a:b);
      return choose(views.indexOf(stop));
    }
    const i=views.findIndex(v=>distance(v,target)<120 &&
      (t(v.label)===target.label || v.label===target.label));
    if(i>=0) return choose(i);
    if(mapOnly || !districtInside(target.x,target.z)){
      fit({...target,width:220,height:220});
      return paint();
    }
    customTarget={...target,airPoint:true};
    choose(destinations.length);
  }
  function choose(i) {
    const v=destinations[i]??customTarget;
    if(!v) return;
    if(mapOnly) return visit(i);
    halt();
    cancelTap();
    if(i<destinations.length){
      const pos=recents.indexOf(i);
      if(pos>=0) recents.splice(pos,1);
      recents.unshift(i);
      if(recents.length>3) recents.pop();
    }
    if(selected<0) prior={viewport:{...viewport},preview,floors,floor:picker.index(),scroll:list.scrollTop,source:document.activeElement};
    selected=i;
    fitPreview=true;routePreview=null;
    prepare.cancel();
    ui.describe(null);ui.state('journey');
    // Only reveal registered neighbours, never undiscovered woodland sites.
    const neighbours=v.airPoint||v.inPalace||v.aerial?[]:views.map((p,j)=>({
      i:j,distance:distance(v,p)
    })).filter(({i,distance:d})=>d>4&&d<600&&!views[i].aerial&&!views[i].y)
      .sort((a,b)=>a.distance-b.distance).slice(0,3);
    ui.alternatives(neighbours.map(p=>({...p,name:nameOf(views[p.i])})),choose);
    search.blur();
    plan.classList.remove('typing');
    plan.classList.add('chosen');
    card.hidden=false;
    card.querySelector('strong').textContent=nameOf(v);
    card.querySelector('small').textContent=v.aerial?localAir(airNames):i===destinations.length?'':description(i);
    // The flight keeps the selected coordinates. Ground travel snaps to a
    // checked road and reports the displacement before leaving the map.
    arrival=v.airPoint?roadArrival(v,viewport.scale):null;
    roadJump.hidden=!arrival;
    if(arrival) roadJump.textContent=localAir(['Go to road','Przenieś na drogę','Zur Straße springen'])+
      ' · '+Math.round(distance(v,arrival))+' m';
    card.classList.toggle('air-point',!!v.airPoint);
    surveyHere.hidden=!!v.y || !districtInside(...(positions[i]??[v.x,v.z]));
    const first=v.airPoint?surveyHere:prepare(v,preferred,lastSurvey,i===destinations.length,v.label==='Lake house'?'guest':v.slug==='staw-dlugi'?'pond':i===3,railwayViews.includes(v) || (viewport.preset==='rail' && i===railIds[0]));
    preview=null;
    if(v.inPalace){
      if((!camera.inPalace || lastSurvey) && floors?.current!==-1){
        browsePalace();
        picker.render(floors,v.level+1);
      } else picker.mark(v.level+1);
      if(floors.current!==v.level+1){
        const view={...v,isFloorPreview:true};
        preview={...indoorBounds(view,false),preview:view};
      }
    }
    const [x,z]=positions[i]||[v.x,v.z];
    const span=v.inPalace?38:Math.max(145,Math.min(520,Math.min(surface.clientWidth,surface.clientHeight)/viewport.scale));
    fit({x,z,width:span,height:span});
    paint();
    card.scrollTop=0;
    (first.hidden?$('#dismiss-place'):first).focus({preventScroll:true});
  }
  $('#dismiss-place').onclick=()=>{
    const {scroll,source}=prior;
    clearChoice();paint();
    list.scrollTop=scroll;
    if(source?.matches('#places button,.pin')) source.focus({preventScroll:true});
  };
  $('#travel-to').onclick=()=>visit(selected);
  const pace=$('#route-pace');
  const syncPace=routeControls(pace.querySelector('.route-modes'),$('#map-pause'),automatic=>{
    document.dispatchEvent(new CustomEvent('journeymode',{detail:automatic}));
    updatePace();
  },()=>{notify('pausejourney');updatePace();});
  function updatePace() {
    const route=camera.carriage||camera.mapRoute;
    if($('#end-route').hidden===!!route) $('#end-route').hidden=!route;
    const hidden=!route || !!camera.boat || !!lastSurvey || route.via==='bearing';
    if(pace.hidden!==hidden) pace.hidden=hidden;
    if(!hidden)syncPace(camera,route);
  }
  // Remember the short-side span, not the previous screen's pixels.
  // A route launch or an instant visit always returns to the traveller.
  let leaving=false;
  for(const name of ['beginjourney','surveyhere','routestart','endjourney','coachstart']){
    document.addEventListener(name,()=>{resting=null;if(plan.open)leaving=true;});
  }
  plan.addEventListener('close',()=>{
    if(!leaving && !mapOnly)resting=rememberSheet();
    leaving=false;
    ui.hideMenu();clearChoice(false);drawer(false);preferred=customTarget=null;
  });
  function visit(i) {
    const target=i<views.length?i:destinations[i];
    if(target==null || i<0) return;
    notify('endjourney');
    end();
    if(mapOnly) {
      go(target);
      lastSurvey=!!destinations[i].y;
      centreHere();
      return;
    }
    depart(()=>{
      plan.close();
      go(target);
    });
  }
  // A pan need not rebuild the buttons or disturb the reader's scroll position
  // unless a viewpoint has actually entered or left the map.
  function directory(w,h,building) {
    const span=Math.min(w,h)/viewport.scale;
    const localFloor=localPlan(building,w,h);
    const title=viewport.preset==='rail'||viewport.z< -17600&&span>=4200?t('Drohobycz – Stryj – Lwów'):viewport.plate?t('Plate XXIX · Cart road'):localFloor?placeName(building.title):
      viewport.preset==='valley'||span>=4200?t('Regional')+' · '+t('Sarnów')+' – Drohobycz':
      viewport.preset==='estate'?placeName('Sarnów estate'):placeName(areaTitle(viewport,span));
    if(heading.textContent!==title) heading.textContent=title;
    if(!mapOnly) {
      const room=building?.garden?glassRoom(camera.x,camera.z).name:camera.service?serviceRoom(camera):camera.inPalace?palaceRoom(camera.x,camera.z,camera.palaceRise):camera.inSee?seeRoom(camera):'';
      $('#map-note').textContent=viewport.plate?t('Plate XXIX · Cart road')+' B–B′':
        localFloor && building.preview && floors?.current!==-1?t('Select the target to return to your floor.'):
        localFloor?(room?placeName(room)+' · ':'')+t('Zoom out to see more of the estate.'):
        viewport.preset==='rail'?t('Drohobycz – Stryj – Lwów')+' · 1885 · 100.4 km':t('Select a place to preview it.');
    }
    const q=viewport.plate || aerialQuery(search.value);
    const floorView=building?.preview||camera;
    const roomLevel=localFloor && floorView.inPalace?palaceLevel(floorView.palaceRise):null;
    if(!q && selected<0 && roomLevel!=null && directoryKey==='rooms'+roomLevel) return suggestions();
    let next=selected===destinations.length?[]:selected>=0?[selected]:q?results:roomLevel!=null?
      roomIds(roomLevel,camera):visibleViews(viewport,w/viewport.scale,h/viewport.scale);
    const broad=!q && span>540;
    const district=broad && (viewport.preset==='valley'||span>=4200);
    if(viewport.preset!=='rail' && district && selected<0 && roomLevel==null)
      next=[...districtPins.filter(i=>next.includes(i)),...next.filter(i=>!districtPins.includes(i))];
    const key=!q && selected<0 && roomLevel!=null?'rooms'+roomLevel:[!!q,broad,district,...next].join(',');
    if(key===directoryKey) return suggestions();
    directoryKey=key;
    mark(focus,false);
    focus=-1;
    ids=next;
    for(const i of visiblePins) entries.get(i).pin.hidden=true;
    visiblePins.clear();
    suggestions();
  }
  function fit({x,z,width,height},preset) {
    // A short phone screen temporarily folds the map under the search field.
    const h=surface.clientHeight || size || surface.clientWidth;
    if(preset==='rail'){width*=1.08;height*=1.12;}
    viewport={x,z,preset,scale:Math.min(surface.clientWidth/width,h/height,maximum())};
  }
  function centreHere(keepFloor=false) {
    clearChoice();
    if(!keepFloor) setupFloors();
    search.blur();
    search.value='';
    savedView=null;
    const building=interior();
    levels.hidden=!!building;
    if(building) {
      fit({...building,width:building.width+2*planMargin,height:building.height+2*planMargin});
    } else {
      // The expanded local map is independent of riding speed and inset zoom.
      const span=lastSurvey?travelSpan(camera,true):220;
      fit({x:camera.x,z:camera.z,width:span,height:span},'here');
    }
    directoryKey='';
    paint();
  }
  function show(name) {
    clearChoice();
    if(name==='here') return centreHere();
    setupFloors();
    search.value='';
    savedView=null;
    directoryKey='';
    levels.hidden=false;
    fit(areas[name],name==='estate'||name==='valley'||name==='rail'?name:undefined);
    if(name==='xxix') {
      search.value='XXIX';
      results=matches(search.value);
      viewport.plate=true;
    }
    paint();
  }
  function open(name,resume=false) {
    if(plan.open)return;
    leaving=false;resetInput();
    rowKey='';
    updatePace();
    plan.showModal();
    if(!mapOnly)prepare.warm?.();
    if(!resume || !restoreSheet(resting))show(name);
    resting=null;
    if(!pace.hidden) pace.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  }
  const surface=sheet.parentElement;
  let raster=null,settle=0,moving=false,warmTicket;
  function prepareNeighbour(){
    if(warmTicket!=null||!globalThis.requestIdleCallback)return;
    warmTicket=requestIdleCallback(deadline=>{
      warmTicket=undefined;
      if(plan.open && raster && !pointers.size && !moving && animation===null &&
         deadline.timeRemaining()>6 && document.activeElement!==search)warmRoads(raster);
    });
  }
  let animation=null,tap=null;
  const reduced=()=>document.body.classList.contains('reduce-motion') ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function cancelTap(){
    if(tap){clearTimeout(tap.timer);cancelAnimationFrame(tap.frame);}
    tap=null;
    ui.mark(null);
  }
  function halt(){
    if(animation!==null) cancelAnimationFrame(animation);
    animation=null;
  }
  // Rebase at the edge of the prepared canvas without losing the fling.
  function animate(duration,advance){
    halt();
    frames.clear();
    buttonZoom.clear();
    clearTimeout(settle);
    const start=performance.now();
    function step(now){
      const elapsed=Math.min(duration,Math.max(0,now-start));
      advance(elapsed);
      if(elapsed>=duration) {animation=null;paint();return;}
      moveSheet();
      animation=requestAnimationFrame(step);
    }
    animation=requestAnimationFrame(step);
  }
  function doubleZoom(x,y){
    fitPreview=false;
    const start=viewport.scale,goal=Math.min(maximum(),start*2);
    if(start>=goal) return;
    const dx=x-surface.clientWidth/2,dy=y-surface.clientHeight/2;
    viewport.preset=undefined;
    if(reduced()) return zoom(goal/start,dx,dy);
    animate(235,t=>zoomAt(viewport,start*(goal/start)**(1-(1-t/235)**3),dx,dy));
  }
  const frames=mapFrames(moveSheet),buttonZoom=mapFrames(()=>paint());
  function resetMotion(){
    frames.clear();
    buttonZoom.clear();
    clearTimeout(settle);
    if(moving){
      sheet.style.transform=labels.style.transform='';
      moving=false;
    }
  }
  function moveSheet(){
    if(!plan.open || !viewport || !raster) return paint();
    const {w,h,pad}=raster;
    viewport.x=Math.max(topRail,Math.min(bottomRail,viewport.x));
    viewport.z=Math.max(rightRail,Math.min(west,viewport.z));
    if(localPlan(interior(),w,h)!==raster.local)return paint(true);
    // The sheet and its hit boxes move together. Resolve new detail bands
    // on release or when the padded image runs out, even during double zoom.
    const shift=gestureTransform(raster,viewport,w,h,pad,animation===null?1.38:2.01);
    if(!shift) return paint(true);
    const {x,y,k}=shift;
    moving=true;
    if(fading)fading.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+k+')';
    sheet.style.transform=labels.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+k+')';
    clearTimeout(settle);
    if(raster.elevation){
      reading.textContent=mapHeight(viewport.x,viewport.z)+' m';
      ui.elevation(reading.textContent);
    }
    if(!pointers.size && animation===null) settle=setTimeout(paint,125);
  }
  // Composite just one short-lived, CSS-resolution copy. Both drawings
  // follow the same world point even if the pinch continues through the fade.
  let fading;
  function blendPlan(local,w,h,pad){
    fading?.remove();
    fading=null;
    if(!raster || raster.local===local || raster.w!==w || raster.h!==h ||
       reduced() || !sheet.animate || !sheet.width)return;
    const k=viewport.scale/raster.scale;
    if(k<.6 || k>2.01)return;
    const layer=document.createElement('canvas');
    layer.width=w+2*pad;
    layer.height=h+2*pad;
    layer.style.cssText=sheet.style.cssText;
    layer.style.pointerEvents='none';
    layer.setAttribute('aria-hidden','true');
    const ctx=layer.getContext('2d');
    if(!ctx)return;
    ctx.drawImage(sheet,(viewport.z-raster.z)*viewport.scale+layer.width*(1-k)/2,
      (raster.x-viewport.x)*viewport.scale+layer.height*(1-k)/2,layer.width*k,layer.height*k);
    sheet.after(layer);
    fading=layer;
    const fade=layer.animate([{opacity:1},{opacity:0}],{duration:155,easing:'ease-out'});
    fade.onfinish=fade.oncancel=()=>{
      layer.remove();
      if(fading===layer)fading=null;
    };
  }
  function paint(rebase=false) {
    if(rebase!==true) halt();
    resetMotion();
    if(!plan.open||!viewport||!surface.clientWidth) return;
    let building=interior();
    const w=surface.clientWidth,h=surface.clientHeight;
    // Refit rectangular extents after rotation or changes to the directory height.
    const preset=viewport.preset;
    sheet.parentElement.classList.toggle('rail-sheet',preset==='rail');
    if(h && (preset==='estate'||preset==='valley'||preset==='rail')) fit(areas[preset],preset);
    for(const button of levels.children) {
      const pressed=String(preset===levelNames[button.dataset.level]);
      if(button.getAttribute('aria-pressed')!==pressed) button.setAttribute('aria-pressed',pressed);
    }
    if(!h) return directory(w,size || w,building);
    lastSize=Math.min(w,h);
    if(fitPreview && routePreview && !routePreview.bearing) {
      const target=routePreview.target;
      const [x,z]=positions[selected]||[target.x,target.z];
      const frame=routeFrame(routePreview.paths,camera,{x,z},w,h);
      if(frame)viewport={...frame,scale:Math.min(maximum(),frame.scale)};
    }
    viewport.x=Math.max(topRail,Math.min(bottomRail,viewport.x));
    viewport.z=Math.max(rightRail,Math.min(west,viewport.z));
    viewport.scale=Math.max(minimum(),viewport.scale);
    const scale=viewport.scale;
    const local=localPlan(building,w,h);
    if(local && !building){
      browsePalace();
      picker.render(floors,1);
      const view={...palacePlanCamera,isFloorPreview:true};
      building=preview={...indoorBounds(view,false),preview:view};
    }
    levels.hidden=local;
    directory(w,h,building);
    picker.visible(local);
    if(!local)building=null;
    viewport.elevation=cache.elevation && !local;
    relief.hidden=local;
    reading.hidden=!viewport.elevation;
    const {x:cx,z:cz}=viewport;
    targetRing.hidden=!viewport.elevation || Math.hypot(cx-camera.x,cz-camera.z)*scale<16;
    if(viewport.elevation) {
      const metres=mapHeight(cx,cz)+' m';
      if(reading.textContent!==metres) reading.textContent=metres;
    }
    ui.elevation(viewport.elevation?reading.textContent:'');
    namesButton.hidden=local || selected>=0;
    viewport.hideNames=!showNames;
    labels.classList.toggle('dark-paper',colours()===palettes.dark);
    // The canvas and label layer share a centre. Only the canvas extends
    // beyond the clipped surface. Buttons and hit tests stay in surface space.
    const pad=Math.min(128,Math.ceil(Math.min(w,h)*.26));
    if(!raster || raster.pad!==pad){
      sheet.style.inset=-pad+'px';
      sheet.style.width=sheet.style.height='calc(100% + '+2*pad+'px)';
    }
    blendPlan(local,w,h,pad);
    raster={w,h,pad,local,x:viewport.x,z:viewport.z,scale,elevation:viewport.elevation};
    if(rebase===true){
      // A wheel can stop exactly on a detail threshold.
      if(!pointers.size && animation===null)settle=setTimeout(paint,125);
    }else if(!building)prepareNeighbour();
    // Keep the hit area of each printed caption, including room text
    // displaced from its anchor to clear the position arrow.
    dots=[];
    const caption=(target,a,b,r,hText=8)=>{
      const x=a+w/2,y=b+h/2;
      if(x+r<0 || y+hText<0 || x-r>w || y-hText>h) return;
      const box=[x-r,y-hText,x+r,y+hText];
      if(target.level!=null){
        const i=destinations.findIndex(v=>v.inPalace && v.level===target.level &&
          v.label===target.name && v.x===target.x && v.z===target.z);
        if(i>=0) dots.push({x,y,box,i});
      } else dots.push({x,y,box,target});
    };
    draw(sheet,camera,viewport,null,null,building,caption,selected>=0?routePreview??{bearing:true}:null,rebase===true);
    const ctx=sheet.getContext('2d');
    const bar=[1,2,5,10,20,50,100,200,500,1000,2000,5000].filter(m=>m*scale<Math.min(w*.31,105)).at(-1)||1;
    const scaleText=bar>=1000?bar/1000+' km':bar+' m';
    if($('#scale').textContent!==scaleText) $('#scale').textContent=scaleText;
    $('#scale').style.width=bar*scale+'px';
    $('#zoom-out').disabled=scale<=minimum();
    $('#zoom-in').disabled=scale>=maximum();
    const [u,v]=project(camera.x,camera.z,viewport,scale);
    const taken=[[0,0,43,57],[w-63,h-145,w,h],[0,h-44,bar*scale+29,h],
      [w/2+u-10,h/2+v-10,w/2+u+10,h/2+v+10]];
    const bounds=surface.getBoundingClientRect();
    for(const tool of plan.querySelectorAll('.sheet .map-tools,#live-height,#scale,#destinations')) {
      const r=tool.getBoundingClientRect();
      if(r.width && r.left<bounds.right && r.top<bounds.bottom && r.right>bounds.left)
        taken.push([r.left-bounds.left-4,r.top-bounds.top-4,r.right-bounds.left+4,r.bottom-bounds.top+4]);
    }
    const controls=taken.slice(4);
    for(const dot of dots) taken.push(dot.box);
    if(viewport.elevation) {
      taken.push([w/2-9,h/2-9,w/2+9,h/2+9]);
      reserveHeights(taken,w,h);
    }
    // Leave the turn off the high road and the bend at the gate visible
    // even when a label would otherwise fall to the west of the tower.
    if(scale>.59) {
      const [path,width]=churchRoads[0],r=width*scale/2;
      let last;
      for(const p of path) {
        const [a,b]=project(...p,viewport,scale);
        if(last) taken.push([w/2+Math.min(a,last[0])-r,h/2+Math.min(b,last[1])-r,
          w/2+Math.max(a,last[0])+r,h/2+Math.max(b,last[1])+r]);
        last=[a,b];
      }
    }
    // The directory still offers the outside viewpoint. Keep its pin
    // and neighbouring labels off the rooms and staircases.
    let floor;
    if(building) {
      const [a,b]=project(building.x,building.z,viewport,scale);
      const dx=building.width*scale/2,dy=building.height*scale/2;
      floor=[w/2+a-dx,h/2+b-dy,w/2+a+dx,h/2+b+dy];
      taken.push(floor);
    }
    // Keep village labels clear of the entrances even when a translated
    // school or parish name is wider than the space beside its pin.
    if(scale>planScale && !building) for(const site of roadsidePlans.keys()){
      const [a,b]=project(site.x,site.z,viewport,scale);
      const dx=site.d*scale/2,dy=site.w*scale/2;
      if(Math.abs(a)<=w/2+dx && Math.abs(b)<=h/2+dy)
        taken.push([w/2+a-dx,h/2+b-dy,w/2+a+dx,h/2+b+dy]);
    }
    const active=current();
    if(selected>=0) {
      const target=destinations[selected]??customTarget;
      const [a,b]=project(...(positions[selected]||[target.x,target.z]),viewport,scale);
      if(target.airPoint && arrival){
        const [u,v]=project(arrival.x,arrival.z,viewport,scale);
        ctx.save();
        ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(u,v);
        ctx.strokeStyle=colours().dot;ctx.lineWidth=2;ctx.setLineDash([3,3]);ctx.stroke();
        ctx.setLineDash([]);ctx.beginPath();ctx.arc(u,v,5,0,Math.PI*2);
        ctx.fillStyle=colours().dot;ctx.fill();ctx.strokeStyle=colours().halo;ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();ctx.arc(a,b,13,0,Math.PI*2);
      ctx.lineWidth=5;ctx.strokeStyle=colours().halo;ctx.stroke();
      ctx.lineWidth=2.5;ctx.strokeStyle=colours().dot;ctx.stroke();
      return;
    }
    // Room keys are painted by the floor renderer, without a DOM pin per room.
    // Keep the directory complete. At regional scale reserve the map
    // itself for settlements instead of overlapping every station room.
    const span=Math.min(w,h)/scale,query=viewport.plate || aerialQuery(search.value);
    const broad=!query && span>540;
    const regional=!query && (viewport.preset==='valley' || span>=4200);
    const density=mapDensity(span,scale);
    const limit=labelBudget(w,h,span,density);
    const marked=regional?regionalPriority:!query && span>=1250?hubs:ids;
    const priority=viewport.preset==='rail'?railPriority:regional?centres:
      !query && span>540?[...middlePriority,active]:[active];
    const candidates=new Set([focus,...priority,...marked]);
    const sequence=[],points=[];
    const available=new Set(ids);
    if(!directoryKey.startsWith('rooms')) for(const i of candidates) {
      if(i<0 || i>=views.length || !available.has(i)) continue;
      if(!query && span>=350 && i!==focus && i!==active && views[i].aerial) continue;
      const [a,b]=project(...positions[i],viewport,scale);
      const px=w/2+a,py=h/2+b;
      if(px<4 || px>w-4 || py<4 || py>h-4) continue;
      if(floor && px>=floor[0] && px<=floor[2] && py>=floor[1] && py<=floor[3]) continue;
      if(i!==focus && controls.some(([l,t,r,b])=>px>=l && px<=r && py>=t && py<=b)) continue;
      // The landing and parterre are only 29 px apart on a phone.
      const spacing=!query && i===3 && !regional?21:density.spacing;
      if(points.some(([u,v])=>(a-u)**2+(b-v)**2<spacing**2)) continue;
      // Avoid filling the overview with anonymous dots. This does not
      // trim search results or remove stops from the directory.
      if(!query && span>=540 && sequence.length>=limit*2) break;
      sequence.push(i);
      points.push([a,b]);
      taken.push([px-5,py-5,px+5,py+5]);
    }
    let count=0;
    const eligible=i=>i===focus || (showNames && (query || regional || span<1250 || hubs.has(i) || i===active));
    // Only expose unmeasured names for layout. Batch reads before positioning.
    const measure=[];
    for(const i of sequence){
      if(!eligible(i)) continue;
      const entry=pinEntry(i),pin=entry.pin;
      const label=regional && i===0?t('Sarnów'):t((broad && landmarks[i])||views[i].label);
      const station=preset!=='rail' && regional && views[i]===stationViews[0];
      const name=station?localAir(['Station','Dworzec','Bahnhof']):label;
      const settlement=regional && settlements.has(i);
      if(pin.textContent!==name || pin.classList.contains('settlement')!==settlement){
        pin.textContent=name;
        pin.classList.toggle('settlement',settlement);
        entry.width=0;
      }
      if(station) pin.setAttribute('aria-label',label);
      else pin.removeAttribute('aria-label');
      if(!entry.width) measure.push(i);
    }
    for(const i of measure) {
      entries.get(i).pin.hidden=false;
      visiblePins.add(i);
    }
    for(const i of measure) {
      const entry=entries.get(i);
      entry.width=entry.pin.offsetWidth;
      entry.height=entry.pin.offsetHeight;
    }
    const placed=new Set();
    sequence.forEach((i,k)=>{
      const view=views[i];
      const [a,b]=points[k];
      const x=a+w/2,y=b+h/2;
      const isHere=distance(camera,view)<4 && Math.abs((camera.railRise||0)-(view.railRise||0))<.35;
      const dot={x,y,i};
      dots.push(dot);
      const nearArrow=Math.hypot(a-u,b-v)<14;
      if(!nearArrow) {
        ctx.beginPath();ctx.arc(a,b,i===focus?6:3.6,0,Math.PI*2);
        ctx.strokeStyle=colours().halo;ctx.lineWidth=3;ctx.stroke();
        ctx.fillStyle=colours().dot;ctx.fill();
      }
      if(count>=limit || !eligible(i)) return;
      const {pin,width,height}=entries.get(i);
      const box=labelBox(x,y,width,height,w,h,taken,nearArrow?16:9,regional || span>=1250,
        !query && !regional && span>540 && i===0);
      if(!box) return;
      dot.box=box;
      count++;
      const pad=density.pad;
      taken.push([box[0]-pad,box[1]-pad,box[2]+pad,box[3]+pad]);
      pin.classList.toggle('current',isHere);
      pin.style.left=box[0]+'px';
      pin.style.top=box[1]+'px';
      if(!visiblePins.has(i)) pin.hidden=false;
      placed.add(i);
    });
    for(const i of visiblePins) if(!placed.has(i)) entries.get(i).pin.hidden=true;
    visiblePins.clear();
    for(const i of placed) visiblePins.add(i);
    // Toponyms are secondary to controls, destinations and the rider.
    const nearBrook=viewport.x< -1460 && viewport.x> -2460 && viewport.z<0 && viewport.z> -2450;
    const parishInView=scale>.8&&Math.abs(viewport.x-luzekSites.luzek[0])<220+h/(2*scale)&&Math.abs(viewport.z-luzekSites.luzek[1])<220+w/(2*scale);
    if(showNames && !regional && !query && !building && (scale<2.5||parishInView) && (nearBrook||Math.max(Math.abs(viewport.x),Math.abs(viewport.z))+Math.hypot(w,h)/(2*scale)>1900)) {
      ctx.save();
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='13px "IBM Plex Sans", sans-serif';
      ctx.lineWidth=3;ctx.strokeStyle=colours().paper;ctx.fillStyle=colours().dot;
      const names=scale>.07?[['Hryniowiec',810,-6200],['Tersewiszcze',3310,-6300],
        ['Dubiena',590,-6300],['Kopania',680,-5500]]:[];
      if(parishInView)for(const [x,z,a,b,kind] of parishLots) {
        const name=t(kind==='school'?'Schoolhouse':'St George’s church');
        names.push([name,x-a/2-12/scale,z]);
      }
      // The road turns east at Nad Kińskim. Set the type west of the
      // elbow, with the cottage caption on the opposite side of the lane.
      if(scale>.07 && viewport.x-h/(2*scale)<-1700) {
        names.push(['Czertyż',-2560,-2920],['Łozy',-3930,-1960]);
        if(scale>.12) {
          const [name,x,z]=ridgeNames[0];
          names.push([name,x-14/scale,z+(ctx.measureText(name).width/2+9)/scale],ridgeNames[1]);
        }
        if(scale>.58) {
          const name=t('Forester’s cottage');
          names.push([name,forester[0]+4+14/scale,forester[1]-3-(ctx.measureText(name).width/2+6)/scale]);
        }
      }
      // Place names along the visible reach. The upper Bar is called
      // Zbór at Nahujowice. Keep the tributaries off the regional sheet.
      const streams=scale>.09?[['Zbór',0],['Bar',0],['Tyśmienica',2],['Hryszne',3],['Trudnica',4],['Bystrzyca',5]]:
        [['Bar',0],['Tyśmienica',2],['Bystrzyca',5]];
      if(viewport.z< -6320) {
        const bar=streams.find(([name])=>name==='Bar');
        if(bar)bar[1]=-2;
      }
      if(scale>.13)streams.push(['Medweżanka',viewport.z< -2217?7:-1]);
      if(scale>.14&&viewport.x-h/(2*scale)<-3900&&viewport.z+w/(2*scale)>-5600)
        streams.push([t('Broniczary stream'),6]);
      for(const [name,i] of streams) {
        const river=i===-2?regionStream:i<0?medChannels[0][0]:districtRivers[i]?.[0];
        if(!river)continue;
        let best,nearest=Infinity;
        for(const [x,z] of river){
          if(i===-2&&z> -6320)continue;
          if(i===0 && (name==='Zbór')!==(z>0))continue;
          const d=((viewport.x-x)/h)**2+((viewport.z-z)/w)**2;
          if(d<nearest){nearest=d;best=[x,z];}
        }
        if(best)names.push([name,...best]);
      }
      let secondary=span>=850?1:span>540?2:limit;
      for(const [name,x,z] of names) {
        if(count>=limit || !secondary) break;
        const [a,b]=project(x,z,viewport,scale);
        const r=ctx.measureText(name).width/2,px=w/2+a,py=h/2+b;
        if(px<r+7 || px>w-r-7 || py<12 || py>h-12 ||
          taken.some(([l,t,u,v])=>px+r+4>l && px-r-4<u && py+11>t && py-11<v)) continue;
        count++;
        secondary--;
        taken.push([px-r-6,py-12,px+r+6,py+12]);
        ctx.strokeText(name,a,b);ctx.fillText(name,a,b);
        caption({x,z,label:name},a,b,r);
      }
      ctx.restore();
    }
  }
  const minimum=()=>Math.min(surface.clientWidth/areas.rail.width,surface.clientHeight/areas.rail.height);
  function zoom(factor,dx=0,dy=0,render=paint) {
    fitPreview=false;
    viewport.preset=undefined;
    const old=viewport.scale;
    zoomAt(viewport,Math.max(minimum(),Math.min(maximum(),old*factor)),dx,dy);
    render();
  }
  function stepZoom(factor){
    halt();cancelTap();resetMotion();
    zoom(factor,0,0,buttonZoom.schedule);
  }
  $('#zoom-in').onclick=()=>stepZoom(1.55);
  $('#zoom-out').onclick=()=>stepZoom(1/1.55);
  $('#locate').onclick=()=>centreHere();
  const levelNames={local:'here',estate:'estate',regional:'valley',rail:'rail'};
  for(const button of levels.children) button.onclick=()=>{
    drawer(false);
    show(levelNames[button.dataset.level]);
  };
  $('#overview').onclick=()=>show('valley');
  // Zoom under the pointer even when a name lies beneath it.
  surface.onwheel=e=>{
    if(e.target.closest('.map-tools')) return;
    e.preventDefault();
    halt();cancelTap();
    const rect=surface.getBoundingClientRect();
    zoom(wheelFactor(e.deltaY),
      e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2,frames.schedule);
  };
  plan.addEventListener('pointerdown',e=>{
    if(!surface.contains(e.target) || e.target.closest('.map-tools')){
      cancelTap();
      if(animation!==null) paint();
    }
  },true);
  const pointers=new Map();
  let dragging=false,pinched=false,pressedPin,press,second=false,stopping=false,velocity;
  function release(e){
    const {vx,vy,time}=velocity;
    const speed=Math.hypot(vx,vy);
    if(e.pointerType!=='touch' || pinched || speed<.14 ||
       e.timeStamp-time>85 || reduced()) return paint();
    const {x,z,scale}=viewport;
    animate(Math.min(760,170*Math.log(Math.min(2.3,speed)/.035)),t=>{
      const d=coastDistance(speed,t)/(speed*scale);
      viewport.z=z+vx*d;
      viewport.x=x-vy*d;
    });
  }
  function gesture() {
    const [a,b]=pointers.values();
    if(!b) return a;
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))};
  }
  surface.onpointerdown=e=>{
    if(e.button!==0 || e.target.closest('.map-tools') || pointers.size>=2) return;
    const pin=e.target.closest('.pin');
    pinched=dragging=!!pointers.size;
    pressedPin=null;
    if(!pinched){
      if(pin) pressedPin={i:Number(pin.dataset.index)};
      else if(dots.length && raster){
        const rect=labels.getBoundingClientRect(),k=rect.width/raster.w;
        if(k) pressedPin=mapHit(dots,(e.clientX-rect.left)/k,(e.clientY-rect.top)/k,e.pointerType,k);
      }
    }
    stopping=animation!==null;
    if(stopping || (!pinched && moving)){
      if(pressedPin){halt();clearTimeout(settle);}
      else paint();
    }
    second=!!tap && !pointers.size && e.pointerType==='touch' &&
      e.timeStamp-tap.time<=300 && Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<30;
    cancelTap();
    velocity={vx:0,vy:0,time:e.timeStamp};
    press={x:e.clientX,y:e.clientY,slop:e.pointerType==='touch'?10:5};
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    surface.setPointerCapture(e.pointerId);
  };
  surface.onpointermove=e=>{
    if(!pointers.has(e.pointerId)) return;
    const before=gesture();
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const after=gesture();
    // Retain the initial few pixels when crossing the tap threshold.
    const origin=dragging?before:press;
    const dx=after.x-origin.x,dy=after.y-origin.y;
    if(!dragging && Math.hypot(dx,dy)<=press.slop) return;
    dragging=true;fitPreview=false;
    if(!pinched){
      const dt=Math.max(4,e.timeStamp-velocity.time);
      const mix=1-Math.exp(-dt/36);
      velocity.vx+=mix*(dx/dt-velocity.vx);
      velocity.vy+=mix*(dy/dt-velocity.vy);
      velocity.time=e.timeStamp;
    }
    viewport.preset=undefined;
    viewport.z+=dx/viewport.scale;
    viewport.x-=dy/viewport.scale;
    if(after.d) {
      const rect=surface.getBoundingClientRect();
      zoom(after.d/before.d,after.x-rect.left-rect.width/2,after.y-rect.top-rect.height/2,frames.schedule);
    } else frames.schedule();
  };
  surface.onpointerup=e=>{
    if(!pointers.delete(e.pointerId)) return;
    if(dragging) {
      if(!pointers.size) release(e);
      return;
    }
    if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>press.slop){
      if(moving) paint();
      return;
    }
    if(stopping && !pressedPin) return;
    const pin=pressedPin;
    // Named previews can open immediately. In map-only mode selecting a
    // place jumps there directly, so preserve double-tap zoom there.
    if(pin && !mapOnly) return selectAt(null,pin);
    const rect=surface.getBoundingClientRect();
    const hit={offsetX:press.x-rect.left,offsetY:press.y-rect.top};
    const tapped=viewport;
    if(e.pointerType!=='touch') return selectAt(hit,pin);
    if(second) return doubleZoom(hit.offsetX,hit.offsetY);
    // Wait for a second tap only on open ground or in map-only mode.
    ui.mark(hit);
    const pending=tap={x:e.clientX,y:e.clientY,time:e.timeStamp,frame:0};
    // Allow queued touch events to run before committing the single tap
    // when a busy frame delays delivery of the second pointerdown.
    pending.timer=setTimeout(()=>{
      pending.frame=requestAnimationFrame(()=>{
        if(tap!==pending) return;
        tap=null;ui.mark(null);
        if(plan.open && viewport===tapped && !pointers.size) selectAt(hit,pin);
      });
    },325);
  };
  function selectAt(e,pin){
    if(pin) return pin.target?chooseMapLabel(pin):choose(pin.i);
    const building=interior(),floor=building?.preview||camera;
    if(floor.inPalace && building && localPlan(building,surface.clientWidth,surface.clientHeight)) {
      const x=viewport.x+(e.offsetY-surface.clientHeight/2)/viewport.scale;
      const z=viewport.z-(e.offsetX-surface.clientWidth/2)/viewport.scale;
      const i=roomAtTap(x,z,floor.palaceRise);
      if(i!=null) choose(i);
    } else if(!mapOnly && !localPlan(building,surface.clientWidth,surface.clientHeight)) {
      const point=surveyPoint(viewport,e.offsetX-surface.clientWidth/2,e.offsetY-surface.clientHeight/2);
      if(!point) return;
      customTarget={...point,label:areaTitle(point,480),airPoint:true};
      choose(destinations.length);
    }
  };
  surface.onlostpointercapture=surface.onpointercancel=e=>{
    // Transferring implicit touch capture from a child button to the sheet
    // can bubble a loss event from the button while the finger is still down.
    if(e.type==='lostpointercapture' && e.target!==surface) return;
    if(pointers.delete(e.pointerId) && !pointers.size && (dragging || moving)) paint();
  };
  plan.addEventListener('close',()=>{halt();cancelTap();resetMotion();pointers.clear();});

  function searchPlaces() {
    clearChoice();
    const q=search.value.trim();
    results=q?suggestPlaces(q):[];
    drawer(true);
    const filter=onPlate(q)||aerialQuery(q);
    // Suggestions are independent of the sheet. Only explicit map filters
    // change its extent, and leaving a filter restores the previous camera.
    if(!filter && !savedView) return;
    if(!filter){
      viewport=savedView;
      savedView=null;
    } else {
      savedView??={...viewport,plate:false};
      if(onPlate(q)) fit(areas.xxix);
      else {
        const gutter=Math.min(70,surface.clientWidth*.24);
        fit({...areas.valley,z:areas.valley.z-gutter*areas.valley.width/(2*surface.clientWidth)});
      }
      viewport.plate=onPlate(q);
    }
    directoryKey='';
    paint();
  }
  search.oninput=searchPlaces;
  clearSearch.onclick=()=>{
    search.value='';
    search.focus({preventScroll:true});
    searchPlaces();
  };
  search.onkeydown=e=>{
    if(e.isComposing) return;
    if(e.key==='Enter' && rowIds.length) {e.preventDefault();choose(rowIds[0]);}
    if(e.key==='ArrowDown') {e.preventDefault();list.querySelector('button')?.focus();}
    if(e.key==='Escape' && search.value) {e.preventDefault();clearSearch.click();}
  };
  list.onkeydown=e=>{
    if(e.key==='Escape' && search.value){e.preventDefault();clearSearch.click();return;}
    if(e.key!=='ArrowDown' && e.key!=='ArrowUp') return;
    const rows=Array.from(list.querySelectorAll('button'));
    const i=rows.indexOf(e.target);
    if(i<0) return;
    e.preventDefault();
    if(i===0 && e.key==='ArrowUp') search.focus();
    else rows[i+(e.key==='ArrowDown'?1:-1)]?.focus();
  };
  // The location button explicitly recentres. An ordinary map tap
  // returns to the visitor's last inspection instead of resetting it.
  $('#navigate').onclick=mini.onclick=()=>open('here',true);
  $('#location').onclick=()=>open('here');
  update.setMinimap=(visible,elevation=false)=>{
    if(cache.elevation!==elevation) {
      cache.elevation=elevation;
      relief.setAttribute('aria-pressed',String(elevation));
      if(plan.open) paint();
      cache.scale=null;
      previous='';
    }
    if(visible===!mini.hidden) return;
    mini.hidden=!visible;
    previous='';
  };
  // Keyboard Escape can arrive after a series of native dialog cancels.
  // Handle it before the browser closes the sheet, leaving Back to cancel.
  function foldPlaces(e){
    if(selected>=0 || !plan.classList.contains('directory-open') || !toggle.offsetWidth) return false;
    e.preventDefault();
    drawer(false);
    toggle.focus({preventScroll:true});
    return true;
  }
  plan.addEventListener('keydown',e=>{
    if(e.key!=='Escape' || e.defaultPrevented || e.isComposing) return;
    if(ui.hideMenu()) e.preventDefault();
    else foldPlaces(e);
  });
  plan.oncancel=e=>{
    if(ui.hideMenu()){e.preventDefault();return;}
    if(selected>=0) {e.preventDefault();clearChoice();paint();}
    else if(!foldPlaces(e) && mapOnly) e.preventDefault();
  };
  plan.onclick=e=>{
    if(e.target!==plan||mapOnly) return;
    const b=plan.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) plan.close();
  };
  let size=0,lastSize=0;
  new ResizeObserver(()=>{
    invalidateSizes();
    const next=Math.min(surface.clientWidth,surface.clientHeight);
    if(plan.open && raster && raster.w===surface.clientWidth && raster.h===surface.clientHeight){
      size=next;
      return suggestions();
    }
    if(!plan.open) {size=0;raster=null;return;}
    if(!next) return;
    if(size && size!==next) {
      for(const view of [viewport,savedView]) if(view) view.scale=Math.min(maximum(),view.scale*next/size);
    }
    size=next;
    paint();
  }).observe(surface);
  window.addEventListener('resize',()=>{previous='';cache.scale=null;});
  window.addEventListener('themechange',()=>{
    previous='';
    cache.scale=null;
    paint();
  });
  const fontsChanged=()=>{invalidateSizes();previous='';cache.scale=null;paint();};
  document.fonts.ready.then(fontsChanged);
  document.fonts.addEventListener?.('loadingdone',fontsChanged);
  const mapOnlyNote='Map only. The 3D walk requires WebGL 2.';
  document.addEventListener('sarnowlanguage',()=>{
    airText();ui.localise();
    invalidateSizes();
    rowKey=directoryKey=previous='';
    rangeFormat=null;
    if(search.value) results=suggestPlaces(search.value);
    if(plan.open) {
      picker.localise();
      const note=$('#map-note');
      if(mapOnly && !note.querySelector('a')) note.textContent=t(mapOnlyNote);
      paint();
    } else if(Number.isFinite(camera.x) && Number.isFinite(camera.z)) update(lastSurvey);
  });
  let seasonKey=mapSeasonKey(camera),lakeFrozen=false,citrusOut=tubsOutside(camera),lastPonds=pondRevision(),planted=northReady;
  function update(survey) {
    refreshRoute();
    if(plan.open) updatePace();
    if(nightMap!==!!camera.mapNight) {
      nightMap=!!camera.mapNight;
      previous='';
      cache.scale=null;
      paint();
    }
    const outdoors=tubsOutside(camera);
    const revision=pondRevision();
    if(lastPonds!==revision) {
      lastPonds=revision;
      if(!cache.building && pondsInFrame(cache)) {
        previous='';
        cache.scale=null;
      }
      if(plan.open && viewport && pondsInFrame({...viewport,w:surface.clientWidth,h:surface.clientHeight})) paint();
    }
    const nextSeason=mapSeasonKey(camera);
    if(nextSeason!==seasonKey || lakeFrozen!==camera.lakeFrozen || citrusOut!==outdoors || planted!==northReady) {
      seasonKey=nextSeason;
      planted=northReady;
      citrusOut=outdoors;
      lakeFrozen=camera.lakeFrozen;
      previous='';
      cache.scale=null;
      paint();
    }
    if(lastSurvey!==survey) {previous='';cache.span=undefined;}
    lastSurvey=survey;
    if(plan.open || document.body.classList.contains('hide')) return;
    const {mapSize,mapOrientation='auto'}=document.body.dataset;
    const key=[marketMask,mapSize,mapOrientation,camera.inCastle,camera.castleLevel,camera.railRise,camera.carriage?.target,camera.mounted,camera.pace,camera.boat?.speed,camera.x,camera.z,cache.rotating?camera.yaw:null,survey,survey?camera.agl:null,camera.service,camera.serviceRise,camera.inSee,camera.seeLevel,camera.inPalace,camera.inChurch,camera.palaceRise,!!camera.courtRise,camera.gallery,camera.belfry,camera.loft,!!camera.stair,camera.wayside?.id,mooring(camera.boats?.[0]),mooring(camera.boats?.[1])].join(',');
    if(key===previous) {
      if(cache.pose && !mini.hidden) {
        if(cache.revision!==camera.mapRevision)insetRoute(cache,camera);
        if(cache.yaw!==camera.yaw)insetNeedle(cache,camera);
      }
      return;
    }
    previous=key;
    const i=current();
    const building=indoorTitle(camera,survey);
    if(building!==lastInterior) {
      if(!camera.inPalace || !wasInPalace) indoorSpan=undefined;
      wasInPalace=camera.inPalace;
      lastInterior=building;
    }
    const find=survey?null:camera.wayside,range=find?distance(camera,find):Infinity;
    const span=miniSpan();
    const rangeName=!survey && !building && !camera.mounted && serviceRange(camera)?.label;
    const location=survey?areaTitle(camera,480,i):null;
    const title=location?placeName(location):find && span<wideSpan?(range<=readAt?t(find.title):'✦ '+Math.ceil(range)+' m'):placeName(building||rangeName||areaTitle(camera,span,i));
    // Keep the header independent of map zoom, individual rooms and finds.
    if(area) {
      const district=camera.inPalace?'Palace':camera.boat?'Great Lake':
        building?.split(' · ')[0] || location || areaTitle(camera,900,i);
      const label=placeName(district);
      if(area.textContent!==label) area.textContent=label;
    }
    if(miniArea.textContent!==title) {
      miniArea.textContent=title;
      mini.setAttribute('aria-label',t('Open map')+' · '+title);
    }
    const name=placeName(range<=readAt?find.title:camera.service?serviceRoom(camera):camera.inSee?seeRoom(camera):camera.inPalace?palaceRoom(camera.x,camera.z,camera.palaceRise):camera.inCastle || camera.inChurch || (!survey && glassRoom(camera.x,camera.z))?building:survey?location:camera.boat?'Great Lake':rangeName?rangeName:
      camera.courtRise?(camera.courtRise===lakeWalk.height?'Roof walk':camera.x<0?'North roof stair':'South roof stair'):
      courtGround(camera.x,camera.z)?(camera.x<0?'North inner court':'South inner court'):
      loggiaHeight(camera.x,camera.z)!==undefined?(camera.x<0?'North garden arcade':'South garden arcade'):
      Math.abs(camera.x)<3.18 && camera.z<=court.z && camera.z>court.z-courtFoot?'Court entrance':
      camera.x> -85 && camera.x< -60 && camera.z> -19 && camera.z<12?'Garden yard':
      camera.z>5 && esplanadeFloor(camera.x,camera.z)!==undefined?'Grand esplanade':
      Math.abs(camera.x)<6.45 && camera.z>=westTop && camera.z<westFoot?'Terrace steps':
      Math.abs(camera.x)<6.45 && camera.z>=westFoot && camera.z<=104?'Parterre':
      seeArcadeRoof(camera.x,camera.z)?'Covered walk':
      seeDeck(camera.x,camera.z)!==null?seePier.label:woodlandDeck(camera.x,camera.z)!==null?woodlandPier.label:onIsland(camera.x,camera.z)?(camera.z>=430 && Math.abs(camera.x+98)<9?'Belvedere':'Island'):
      parishPlace(camera) || (distance(camera,views[i])<36?views[i].label:areaTitle(camera,215,i)));
    if($('#location span').textContent!==name) $('#location span').textContent=name;
    if(mini.hidden) return;
    const now=performance.now(),dt=(now-(cache.time??0))/1000;
    const reduced=document.body.classList.contains('reduce-motion');
    const instant=reduced || dt>.5 || !cache.span || !!building!==!!cache.building;
    cache.time=now;
    const target=building?indoorSpan??travelSpan(camera,survey,building,
      camera.inPalace?palaceRoom(camera.x,camera.z,camera.palaceRise):''):span;
    const manual=building?indoorSpan:manualSpan;
    const blend=instant || manual!=null?1:1-Math.exp(-dt*5);
    cache.span=Math.abs(target-cache.span)<.25?target:target*blend+(cache.span||0)*(1-blend);
    const follow=!survey && target<wideSpan && (mapOrientation==='heading' ||
      (mapOrientation==='auto' && !building && !!(camera.mounted || camera.boat)));
    const before=cache.turn;
    cache.turn=follow?followHeading(instant?null:before,camera.yaw,dt):0;
    // A drawn compass turns about its own centre independently of the
    // area caption. North-up uses the fixed N already in the button.
    if(cache.rotating!==follow) {
      cache.rotating=follow;
      compass.hidden=follow;
    }
    const lead=follow && !building ? .145*fall(0,1,camera.boat?Math.abs(camera.boat.speed):camera.pace||0) : 0;
    cache.lead=!lead && !follow?0:Math.abs(lead-(cache.lead||0))<.002?lead:lead*blend+(cache.lead||0)*(1-blend);
    if(cache.span!==target || before!==cache.turn || cache.lead!==lead) previous='';
    draw(panel,camera,null,cache.span,cache,building);
  }
  // Keep only simple identities and a short-side span. Recompute paths
  // from the present position. A reloaded page may have new landmarks.
  function rememberSheet(){
    const spanOf=v=>v && {x:v.x,z:v.z,preset:v.preset,span:lastSize/v.scale};
    const target=destinations[selected];
    return {view:spanOf(viewport),prior:spanOf(savedView),origin:spanOf(prior?.viewport),
      building:indoorTitle(camera,lastSurvey),survey:lastSurvey,query:search.value,
      index:selected,label:target?.label,x:target?.x,z:target?.z,fit:fitPreview,
      level:prior?prior.floors?.levels[prior.floor]?.label:picker.label(),
      remotePalace:(prior?prior.floors:floors)?.current===-1,
      expanded:plan.classList.contains('directory-open'),scroll:prior?.scroll??list.scrollTop,
      sheet:plan.dataset.sheet,mode:routePreview?.mode};
  }
  const valid=v=>v && [v.x,v.z,v.span].every(Number.isFinite) && v.span>0;
  function restoreSheet(state){
    if(!valid(state?.view))return false;
    if(state.survey!=null && (state.survey!==lastSurvey||state.building!==indoorTitle(camera,lastSurvey)))return false;
    setupFloors();
    if(state.remotePalace && state.level){
      browsePalace();
      picker.render(floors);
    }
    if(state.level && floors){
      // Older sessions saved the displayed name, including German abbreviations.
      const i=floors.levels.findIndex(({label})=>label===state.level || t(label)===state.level ||
        t(label+' (short)')===state.level);
      if(i>=0 && i!==floors.current)selectFloor(i,true);
    }
    search.value=typeof state.query==='string'?state.query:'';
    results=suggestPlaces(search.value);
    drawer(!!state.expanded);
    const unpack=({x,z,span,preset})=>({x,z,preset,scale:Math.min(maximum(),Math.min(surface.clientWidth,surface.clientHeight)/span)});
    savedView=valid(state.prior)?unpack(state.prior):null;
    const target=destinations[state.index];
    const chosen=!mapOnly && target && target.label===state.label && target.x===state.x && target.z===state.z;
    if(!chosen && state.view.preset==='here' && !state.query && !state.expanded)return false;
    viewport=unpack(chosen && valid(state.origin)?state.origin:state.view);
    viewport.plate=onPlate(search.value);
    directoryKey='';
    paint();
    if(Number.isFinite(state.scroll))list.scrollTop=state.scroll;
    if(chosen){
      preferred=state.mode;
      choose(state.index);
      if(state.sheet==='compact'||state.sheet==='details')ui.state(state.sheet);
      if(!state.fit){
        fitPreview=false;
        viewport=unpack(state.view);
        paint();
      }
    }
    return true;
  }
  update.snapshot=()=>({manualSpan,indoorSpan,building:lastInterior,resting,
    open:plan.open && rememberSheet()});
  update.restore=(saved,survey)=>{
    if(!saved) return;
    lastSurvey=survey;
    if(saved.manualSpan>=24 && saved.manualSpan<=maxSpan && Number.isFinite(saved.manualSpan))
      manualSpan=saved.manualSpan;
    if(saved.building && saved.building===indoorTitle(camera,survey) &&
       Number.isFinite(saved.indoorSpan) && saved.indoorSpan>=10 && saved.indoorSpan<=55) {
      lastInterior=saved.building;
      wasInPalace=camera.inPalace;
      indoorSpan=saved.indoorSpan;
    }
    previous='';
    resting=saved.resting;
    if(!valid(saved.open?.view))return;
    if(!plan.open) {
      resting=saved.open;open('here',true);
    } else restoreSheet(saved.open);
  };
  update.visit=visit;
  update.open=name=>{if(name==='here'||Object.hasOwn(areas,name)) open(name);};
  update.browse=()=>{
    mapOnly=true;
    document.body.classList.add('browse');
    $('#map-note').textContent=t(mapOnlyNote);
    const requested=new URLSearchParams(location.search).get('map');
    lastSurvey=!!views[current()].y;
    open(Object.hasOwn(areas,requested)?requested:'here');
  };
  return update;
}
