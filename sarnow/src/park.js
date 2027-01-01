import {westClear as nearWestRoute} from './westRoutes.js';
import {buildWestHouses} from './westHouses.js';
import {buildWestLandscape} from './westLandscape.js';
import {inWestMeadow} from './westLandPlan.js';
import {westClear as houseClearing} from './westHousePlan.js';
import {yardRoofs} from './villageYardsPlan.js';
import {buildVillageYards} from './villageYards.js';
import {workerLots} from './villageWorkersPlan.js';
import {buildVillageWorkers} from './villageWorkers.js';
import {buildVillageFields} from './villageFields.js';
import {buildGardenRounds} from './gardenPavilions.js';
import {breakfast} from './playLawn.js';
import {buildTerraces} from './terraceGarden.js';
import {buildBosquets,buildTowerWalks} from './bosquets.js';
import {bosquetClear} from './bosquetsPlan.js';
import {buildParkAmenities} from './parkAmenities.js';

import {buildGardenFittings} from './gardenFittings.js';
import {palmPlantingClear} from './glassPlan.js';
import {wingPlantingClear} from './e2Plan.js';
import {surveyProspects} from './belwederProspects.js';
import {buildHahaBridge} from './hahaBridge.js';
import {buildRetreats} from './hillRetreats.js';
import {buildLemberg} from './lembergWorks.js';
import {buildVillageGrowth} from './villageGrowth.js';
import {buildEconomyWorks} from './economyWorks.js';
import {growthLots} from './villageGrowthPlan.js';
import {worksLots} from './economyWorksPlan.js';
import {buildMedForest} from './medForest.js';
import {buildMedHoldings} from './medHoldings.js';
import {northVerge} from './northVerge.js';
import {northLane} from './northLane.js';
import {buildPondBanks} from './pondBanks.js';
import {pondMargin} from './ponds.js';
import {demesne} from './demesne.js';
import {nearBank,buildBanks} from './demesneBank.js';
import {buildWalls} from './demesneWall.js';
import {buildDistrictFields,districtFieldTint} from './districtFields.js';
import {buildDistrictYards} from './districtYards.js';
import {buildDistrictWorks} from './districtWorks.js';
import {buildDistrictVillages} from './districtVillages.js';
import {districtClearance} from './districtLand.js';
import {buildWorkGardens,buildFruitWall} from './workGardens.js';
import {buildLodgeGardens} from './lodgeGardens.js';
import {buildResidence} from './residence.js';
import {buildHouseGardens} from './houseGardens.js';
import {buildParkCollection,deerColour} from './parkCollection.js';
import {buildLakeWalks} from './lakeWalks.js';
import {clearVista} from './parkroads.js';
import {buildParkMargins} from './parkMargins.js';
import {buildShoreGardens} from './shoreGardens.js';
import {buildFormalGardens,cone as gardenYew} from './formalGardens.js';
import {buildPrivateGarden} from './privateGarden.js';
import {buildSeeWalk} from './seeWalk.js';
import {buildLoggia} from './erlenLoggia.js';
import {buildErlenGrove} from './erlenGrove.js';
import {buildFootBridge,buildBrookGarden} from './erlenBrook.js';
import {footBridge} from './erlenBrookPlan.js';
import {box as erlenBox} from './mesh.js';
import {crossingGardens} from './crossingGardens.js';
import {buildGroves} from './parkGroves.js';
import {buildNorthShelter} from './northShelter.js';
import {buildNorthCanopy,northTurf} from './northCanopy.js';
import {buildNorthPlanting,northTrees} from './northPlanting.js';
import {buildPleasureGround,hayColour} from './pleasureGround.js';
import {castleGarden} from './castleGarden.js';
import {summitPaving} from './summitPaving.js';
import {castleRooms} from './castleRooms.js';
import {buildNorthWalk} from './northWalk.js';
import {buildGalleryWalks} from './galleryWalks.js';
import {castleHill} from './castleHill.js';
import {buildCastleTower} from './castleTower.js';
import {CASTLE,castleClearing} from './castlePlan.js';
import {northernField} from './landUse.js';
import {buildTown} from './drohobycz.js';
import {buildStation} from './station.js';
import {buildLisznia} from './lisznia.js';
import {buildPrivies} from './privies.js';
import {inspectionCovers} from './waterworks.js';
import {regionSteps} from './region.js';
import {monasteryLevel} from './regionPlan.js';
import {buildMonastery} from './monastery.js';
import {buildLowerValley} from './lowerValley.js';
import {westFoot,galleryEnd,pavilionEnd,pavilionWest,pavilionEast,galleryEast,galleryWest} from './palaceThresholds.js';
import {boxSprig,flowers,sward} from './botany.js';
import {sedgeWind} from './herbs.js';
import {perch} from './birdPerches.js';
import {buildShore} from './shoreline.js';
import {buildRiverBanks} from './riverBanks.js';
import {buildGroundcover,inside} from './groundcover.js';
import {park} from './landPlan.js';
import {nearBed} from './roadGrade.js';
import {nearDrain,cut} from './roadWear.js';
import {addInnYard} from './innYard.js';
import {addDomesticLife} from './domesticLife.js';
import {buildBelweder} from './belweder.js';
import {buildHill,hillTree} from './hillLandscape.js';
import {BELWEDER,hillDistance} from './hillPlan.js';
import {buildBurialGround} from './burialGround.js';
import {buildWayside} from './wayside.js';
import {buildOutfarms} from './outfarms.js';
import {buildVillageEdges} from './villageEdges.js';
import {buildValleyLand} from './valleyLand.js';
import {outCentres} from './outfarmPlan.js';
import {edgeLots} from './villageEdgesPlan.js';
import {buildIsland} from './island.js';
import {estateTree,plume} from './estateTrees.js';
import {finishSteps,box,tri,quad,randomStream,tint,surface,TAU} from './mesh.js';
import {terrain,ground,shore,trees,treeWithin} from './estate.js';

import {buildHouses} from './houses.js';
import {buildCivic} from './civic.js';
import {buildCourts,frame} from './buildings.js';
import {buildPalaceLandscape} from './palace-landscape.js';
import {buildParterre} from './garden-detail.js';

import {buildFountain} from './fountain.js';
import {buildFollies} from './follies.js';
import {buildStableDetails} from './stableDetails.js';
import {buildFarm} from './farm.js';
import {buildApproach,driveSection,approachTint} from './approach.js';
import {buildChurches} from './churches.js';
import {buildMill} from './mill.js';
import {burnAt} from './foothillWater.js';
import {buildFootbridges,bankTile} from './foothillBanks.js';
import {bank,buildBridges,channels,channelAt} from './waterways.js';
import {buildLodges} from './outer.js';
import {buildParkSeats,buildCircuitSeats} from './parkSeats.js';
import {buildParkSpecimens} from './parkSpecimens.js';
import {buildParkFlora} from './parkFlora.js';
import {buildShrubberies,lowerTurf} from './lowerPark.js';
import {buildRidingHall} from './ridingHall.js';
import {buildRidingGrounds} from './ridingGrounds.js';
import {nearRide} from './ridingRoutes.js';

import {buildAvenue,stableGrove} from './avenue.js';
import {toHill,roads,lodges,villageLots,kitchenPears} from './grounds.js';

let rng=randomStream(1895);
const pick=values=>values[Math.floor(rng()*values.length)];
const limestone=0xdacbae, gravel=0xd9c5a2, hedge=0x4d682e;
const greens=[0x465e32,0x607b39,0x354f32,0x75873e,0x4f6b33,0x394f2f];

// The lawn and the principal floor both meet the court datum. Cut the
// lawn inside the masonry instead of relying on depth order. Only split
// cells at the plinth, leaving the survey grid and planting seed intact.
const gardenFront=-11-pavilionWest,serviceFront=-11-pavilionEast;
const innerEdge=galleryEnd+.2,outerEdge=pavilionEnd-.2;
const galleryFront=-11-galleryEast+.2,galleryGarden=-11-galleryWest-.2;
function besidePalace(a,b,c,d,grass) {
  const xs=[a[0],...[-outerEdge,-innerEdge,-65.8,-52.2,-16.8,-12.8,12.8,16.8,52.2,65.8,innerEdge,outerEdge].filter(x=>x>a[0] && x<c[0]),c[0]];
  const zs=[a[2],...new Set([-76.8,-44.3,-41.8,galleryFront,serviceFront+.2,galleryGarden,-2.2,.8,gardenFront-.2].filter(z=>z>a[2] && z<c[2])),c[2]];
  function point(x,z) {
    const u=(x-a[0])/(c[0]-a[0]),v=(z-a[2])/(c[2]-a[2]);
    return [x,(a[1]*(1-u)+b[1]*u)*(1-v)+(d[1]*(1-u)+c[1]*u)*v,z];
  }
  for(let i=1;i<xs.length;i++) for(let j=1;j<zs.length;j++) {
    const l=xs[i-1],r=xs[i],n=zs[j-1],f=zs[j],x=Math.abs((l+r)/2),z=(n+f)/2;
    if(x<65.8 && (x>52.2?z> -76.8 && z<.8:
       z>(x<12.8?-44.3:-41.8) && z<(x<16.8?.8:-2.2))) continue;
    // Take the lawn out of the enclosed galleries and their end rooms.
    // Keep a 20 cm overlap under the wall. No seam crosses a doorway.
    if(x>=65.8 && x<outerEdge && (x<innerEdge?z>galleryFront && z<galleryGarden:
        z>serviceFront+.2 && z<gardenFront-.2))continue;
    quad(point(l,n),point(r,n),point(r,f),point(l,f),grass);
  }
}

// Soil follows the fall of the land. Compare opposing grades, not raw
// height differences, since the sample spacing changes across the park.
// +X points south. South-facing turf dries faster, hollows stay green
// and steep banks show the ochre of thin soil through the grass.
function meadowTint(rows,i,j,grain) {
  const row=rows[j], [x,y,z]=row[i];
  if(z>1290 && z<1530 && inWestMeadow(x,z))return grain>.5?0x9ba355:0xa5a75a;
  const plot=districtFieldTint(x,z);
  if(plot)return plot;
  if(x< -2220) { const field=northernField(x,z); if(field)return field; }
  const n=row[i-1],s=row[i+1],e=rows[j-1]?.[i],w=rows[j+1]?.[i];
  const north=n?(n[1]-y)/(x-n[0]):0,south=s?(s[1]-y)/(s[0]-x):0;
  const east=e?(e[1]-y)/(z-e[2]):0,west=w?(w[1]-y)/(w[2]-z):0;
  const exposure=Math.max(-1,Math.min(1,(north-south)*2.1));
  const hollow=Math.max(-1,Math.min(1,(north+south+east+west)*3));
  const bank=Math.max(0,Math.min(1,(Math.max(Math.abs(north-south),Math.abs(west-east))-.36)*1.35));
  const lawn=Math.max(0,Math.min(1,(96-Math.max(Math.abs(x),z-17,-z-10))/12));
  const dry=(exposure-.72*hollow)*(1-.7*lawn);
  const fleck=grain*6-3;
  const r=133+6*lawn+16*dry-9*bank+fleck;
  const g=144+8*lawn+3*dry-28*bank+fleck;
  const b=75+4*lawn-4*dry-7*bank+fleck;
  const colour=hayColour(x,z,Math.round(r)<<16 | Math.round(g)<<8 | Math.round(b));
  // A shared corner takes the same dye on both sides of the lower
  // walk, even where the neighbouring cell is subdivided for drainage.
  return northTurf(x,z,x< -107 && x> -459 && z> -313 && z<200 ? lowerTurf(x,z,colour) : deerColour(x,z,colour));
}
function blendTurf(a,b,t) {
  const k=1-t;
  return Math.round((a>>16)*k+(b>>16)*t)<<16 |
         Math.round((a>>8&255)*k+(b>>8&255)*t)<<8 |
         Math.round((a&255)*k+(b&255)*t);
}

// Blend wet gravel into the sward on the existing vertices. Shallow
// shelves carry pale deposits, cut banks a narrow band of darker silt.
function sediment(x,z,grass) {
  const q=channelAt(x,z);
  if(!q || q.edge>3.6) return grass;
  const fleck=.5+.28*Math.sin(1.37*x+.61*z)+.22*Math.cos(.56*x-2.44*z);
  const light=Math.min(1,Math.max(0,.55+q.bed*1.6));
  const gravel=blendTurf(0x514d40,0xb6a282,light*(.64+.36*fleck));
  const edge=Math.max(0,q.edge);
  return blendTurf(gravel,grass,Math.min(1,edge*(.22+.24*fleck)+Math.max(0,q.bed-.16)));
}

function* meadow() {
  surface(1);
  const coords=[];
  for(let v=-2460;v<2460;) {
    coords.push(v);
    v+=v< -1140 || v>940?24:v< -192 || v>179?7:4;
  }
  // Extend the coarse outer mesh without shifting any surveyed samples.
  const lo=coords[0],hi=coords.at(-1),forestRng=randomStream(1779);
  for(let i=1;i<=44;i++) coords.push(lo-24*i,hi+24*i);
  // Meet the edges of the raised apron exactly.
  coords.push(-49,westFoot,20.5,49,102,105,146);
  coords.sort((a,b)=>a-b);
  // Use a finer grid around the narrow drainage channels. Where the
  // sample counts change, interpolate on the shared coarse cell edge.
  const rows=[];
  for(const z of coords) {
    rows.push(coords.map(x=>[x,terrain(x,z),z]));
    if(rows.length===1 || rows.length%3===0) yield 2+6*rows.length/coords.length;
  }
  const bankMesh=new Map();
  const fine=[];
  for(const [j,z] of coords.entries()) {
    if(j%3===0) yield 8+4*j/coords.length;
    fine.push(coords.map((x,i)=>{
      if(!i || !j) return false;
      const dx=x-coords[i-1],dz=z-coords[j-1];
      const u=x-dx/2,v=z-dz/2,r=Math.hypot(dx,dz)/2;
      if(Math.abs(u)<145+r&&((v>99-r&&v<117+r)||(v>139-r&&v<161+r))&&
        (Math.abs(u)<18+r||Math.abs(Math.abs(u)-58)<5+r||Math.abs(Math.abs(u)-140)<5+r))return 3;
      if(Math.abs(u)<145+r && ((v>=97-r&&v<=118+r)||(v>=137-r&&v<=163+r)||(v>176-r&&v<186+r)))return true;
      // Closely sample the landing nosings without refining the whole lawn.
      if(Math.abs(Math.abs(u)-140)<4+r && v>86-r && v<232+r){
        if(v<96+r||v>116-r&&v<123+r||v>157-r&&v<164+r||v>181-r&&v<206+r)return 3;
        return true;
      }
      if(Math.abs(Math.abs(u)-148)<13+r&&v>230-r&&v<259+r)return true;
      if(u> -462-r && u< -419+r && v>225-r && v<261+r) return 3;
      if((Math.abs(u+452)<4+r && v>135-r && v<229+r) ||
          (u> -526-r && u< -450+r && v>123-r && v<140+r))return 9;
      // Subdivide only the two building pads and the landing apron.
      if(v>1380 && v<1610 && houseClearing(u,v,r+5))return 4;
      if(Math.abs(u-80)<7+r && Math.abs(v-681)<19+r)return true;
      if(burnAt(u,v)?.edge<r+3.5)return 11;
      if(courtClear(u,v,r))return 13;
      // Beyond the 7 m park grid, retain the camber on route cells alone.
      if(v>940 && v<1950 && u> -430 && u<510 && nearWestRoute(u,v,r))return 6;
      if(pondMargin(u,v)<1.55*r+8 && bank(u,v)>6+r) return 10;
      if(u< -480 && u> -640 && v< -20 && v> -175 && driveSection(u,v,r+8))return 12;
      if(nearBank(u,v,r,demesne)) return 9;
      if(u< -1600 && v<0 && bank(u,v)<6+r)return true;
      // Preserve the fine terrace grid across the entrance and the vaulted ramp.
      if((Math.abs(u)>1100||Math.abs(v)>1230)&&districtClearance(u,v,r+6))return 8;
      // Keep the two summit hairpins in the same grid as the keep.
      // A change of grid here interpolates across a whole 24 m cell,
      // bridging the lower road to the upper one through open air.
      if(u>914 && u<1190 && v> -330 && v<139 && hillDistance(u,v)<7+r)return 7;
      if(Math.abs(u-CASTLE.x)<31+r && Math.abs(v-CASTLE.z-5)<26+r) return 7;
      if((u> -86 && u< -66 && v> -5 && v<20) ||
         (u> -73 && u< -10 && v> -84 && v< -77) ||
         (u> -90 && u< -49 && v>7 && v<16)) return 3;
      // Resolve the terrace bank, covered walk and foot of the jetty.
      if(u> -95 && u< -18 && v>668 && v<739)return 4;
      // Resolve the service yard and the path to the gardener’s house.
      if(u> -94 && u< -58 && v> -17 && v<24) return true;
      // Follow the rise beneath the esplanade and the bank above the Seehaus.
      if((u> -55 && u< -32 && v>17 && v<85) ||
         (u> -107 && u< -94 && v>12 && v<88) ||
         (u> -99 && u< -74 && v>76 && v<88)) return true;
      // Refine the stair cheeks and the two new banks locally. Keep the
      // established grid and planting seed everywhere else.
      if(u> -117 && u< -92 && v>89 && v<117) return 3;
      if((u> -113 && u< -42 && v>94 && v<160) ||
         (u>40 && u<106 && v>136 && v<195))return true;
      if(Math.abs(u-breakfast[0])<breakfast[2]+3 && Math.abs(v-breakfast[1])<breakfast[3]+3)return true;
      // Resolve the short changes of grade beside the rose gates and
      // the arc off the terrace without refining the wider estate.
      if((u>49 && u<87 && v>1 && v<35) || (u> -59 && u< -49 && v>18 && v<28) ||
         (v>53 && v<61 && (u>65 && u<74 || u>91 && u<104))) return 3;
      if((v>930 && u> -630 && u< -240 || v>140 && v<322 &&
          (u> -431 && u< -272 || u> -114 && u<104)) && nearBed(u,v,r)) return 4;
      if(v>158 && v<321 && Math.abs(u+6)<r+6) return 4;
      // Keep the narrow graded approach on the lower spur flush with the gravel.
      if(u>1350 && u<1950 && v> -310 && v<1060 && nearBed(u,v,r)) return 6;
      // Resolve the graded lane through the wood, including the narrow
      // strips beside it. Leave the surrounding 24 m pasture grid alone.
      if(u>2180 && u<2660 && v> -660 && v< -300 &&
         (nearBed(u,v,r) || (u>2290 && u<2470 && v< -390)))return 6;
      // Subdivide only the coarse cells crossed by the southern forest road.
      if(((u>1500 && v>340) || (u>1340 && u<2200 && v> -520 && v< -110)) && nearBed(u,v,r)) return 6;
      if(u> -58 && u<9 && v>481 && v<505) return 5;
      if(Math.abs(u+7)<10+r && Math.abs(v-720)<10+r)return 4;
      if(v>292 && v<720 && u> -337 && u<367 && Math.abs(rows[j][i][1])<3.1 &&
         (Math.abs(shore(u,v))<r+4 ||
          (u> -157 && u< -36 && v>385 && v<515 && Math.abs(terrain(u,v))<1.7))) return 5;
      return nearDrain(u,v,r)?2:bank(u,v)<6+r || hillDistance(u,v)<3+r ||
        (Math.abs(u-BELWEDER.x)<15 && Math.abs(v-BELWEDER.z)<15);
    }));
  }
  // Keep just two colour rows. Retain one random draw per original
  // cell so that the planting sequence stays fixed.
  const colours=[new Uint32Array(coords.length),new Uint32Array(coords.length)];
  for(let i=0;i<coords.length;i++) colours[0][i]=meadowTint(rows,i,0,.5);
  for(let j=1;j<rows.length;j++) {
    if(j%2===0) yield 12+12*j/rows.length;
    for(let i=1;i<coords.length;i++) {
      const a=rows[j-1],b=rows[j],x=coords[i],z=coords[j];
      const upperColour=colours[(j-1)&1],lowerColour=colours[j&1];
      if(i===1) lowerColour[0]=meadowTint(rows,0,j,.5);
      const grain=x<=lo||z<=lo||x>hi||z>hi?forestRng():rng();
      const grass=lowerColour[i]=meadowTint(rows,i,j,grain);
      const colA=upperColour[i-1],colB=upperColour[i],colD=lowerColour[i-1];
      if(z<=-2244) continue;
      if((coords[j-1]<1 && x> -66 && coords[i-1]<66 && z> -77) ||
         (coords[j-1]<galleryGarden && x> -galleryEnd && coords[i-1]<galleryEnd && z>galleryFront) ||
         (coords[j-1]<gardenFront && z>serviceFront && ((x> -pavilionEnd && coords[i-1]< -galleryEnd) ||
             (x>galleryEnd && coords[i-1]<pavilionEnd)))) {
        besidePalace(a[i-1],a[i],b[i],b[i-1],grass);
        continue;
      }
      if(!fine[j][i]) {
        tri(a[i-1],a[i],b[i],colA,colB,grass);
        tri(a[i-1],b[i],b[i-1],colA,grass,colD);
        continue;
      }
      const dx=x-coords[i-1],dz=z-coords[j-1];
      if(fine[j][i]===11){
        const vertex=(p,col)=>[p[0],p[1],p[2],col];
        bankTile([vertex(a[i-1],colA),vertex(a[i],colB),vertex(b[i],grass),vertex(b[i-1],colD)],terrain,
          [fine[j][i-1]!==11,fine[j][i+1]!==11,fine[j-1][i]!==11,fine[j+1]?.[i]!==11]);
        continue;
      }
      const ditch=fine[j][i]===2;
      const garden=fine[j][i]===3;
      const summit=(Math.abs(x-dx/2-BELWEDER.x)<dx/2+7 && Math.abs(z-dz/2-BELWEDER.z)<dz/2+7) ||
        (Math.abs(x-CASTLE.x+10)<12 && Math.abs(z-CASTLE.z-8)<9);
      const water=fine[j][i]===5;
      const river=bank(x-dx/2,z-dz/2)<5+Math.hypot(dx,dz)/2;
      const step=fine[j][i]===13 ? 2.25 : fine[j][i]===12 ? .91 : fine[j][i]===10 ? (x>1880 && x<1970 && z<0 ? 1.5 : 2.8) : fine[j][i]===9 ? .95 : fine[j][i]===8 ? 3.6 : fine[j][i]===7 ? (summit?.55:1.1) : fine[j][i]===6 ? 4 : water ? 1.26 : fine[j][i]===4 && z>930 ? 2 : ditch ? .45 : (garden || summit) ? .55 : 1.55;
      const nx=Math.ceil(dx/step),nz=Math.ceil(dz/step);
      const trail=x>285 && x<1195 && z> -380 && z<180 && hillDistance(x-dx/2,z-dz/2)<7+Math.hypot(dx,dz)/2;
      const bed=trail||water||river||fine[j][i]===12||fine[j][i]===10?new Float32Array((nz+1)*(nx+1)):null;
      if(bed) bankMesh.set(j*coords.length+i,{bed,nx,nz});
      let prev;
      for(let v=0;v<=nz;v++) {
        const row=[],left=blendTurf(colA,colD,v/nz),right=blendTurf(colB,grass,v/nz);
        for(let u=0;u<=nx;u++) {
          const X=x-(1-u/nx)*dx,Z=z-(1-v/nz)*dz;
          const border=(!u && fine[j][i]!==fine[j][i-1]) || (u===nx && fine[j][i]!==fine[j][i+1]) ||
            (!v && fine[j][i]!==fine[j-1][i]) || (v===nz && fine[j][i]!==fine[j+1]?.[i]);
          const y=border ? (a[i-1][1]*(1-u/nx)+a[i][1]*u/nx)*(1-v/nz)
            +(b[i-1][1]*(1-u/nx)+b[i][1]*u/nx)*v/nz : terrain(X,Z);
          // Keep the turf just beneath the terrace flags at the flush exit.
          const under=garden && Math.abs(X)<68.1 && Z<6.9;
          if(bed) bed[v*(nx+1)+u]=y;
          let turf=blendTurf(left,right,u/nx);
          if(fine[j][i]===12)turf=approachTint(X,Z,turf);
          if(X>2200 && X<2660 && Z> -660 && Z< -300)
            turf=districtFieldTint(X,Z)||turf;
          if(fine[j][i]===10) {
            const d=pondMargin(X,Z);
            if(d<2) turf=blendTurf(0x73634b,turf,Math.max(0,(d+1)/3));
          }
          row.push([X,under?y-.024:y,Z,river?sediment(X,Z,turf):turf]);
        }
        if(prev) for(let u=1;u<=nx;u++) {
          const top=prev[u-1],bottom=row[u];
          const depth=ditch && cut((top[0]+bottom[0])/2,(top[2]+bottom[2])/2);
          if(depth>.055) quad(top,prev[u],bottom,row[u-1],tint(0x786342,1.17-depth*1.4));
          else {
            tri(top,prev[u],bottom,top[3],prev[u][3],bottom[3]);
            tri(top,bottom,row[u-1],top[3],bottom[3],row[u-1][3]);
          }
        }
        prev=row;
      }
    }
  }
  const bankRows=[];
  yield* regionSteps(coords,bankRows);
  yield 48;
  buildDistrictWorks(terrain,ground);
  buildLemberg();
  buildDistrictFields(terrain);
  buildDistrictVillages(null,terrain);
  buildDistrictYards(terrain);
  yield 49;
  northLane(terrain);
  northVerge(terrain);
  buildMedHoldings(terrain);
  buildMedForest(terrain);
  // Seat low plants on the rendered triangles. A separate terrain()
  // sample can miss the coarse, sloping shore by several decimetres.
  function upper(v) {
    let lo=0,hi=coords.length-1;
    while(hi-lo>1) {
      const i=(lo+hi)>>1;
      if(coords[i]<v) lo=i;
      else hi=i;
    }
    return hi;
  }
  function renderedGround(x,z) {
    const i=upper(x),j=upper(z);
    const sample=fine[j][i] && bankMesh.get(j*coords.length+i);
    if(fine[j][i] && !sample) return terrain(x,z);
    const u=(x-coords[i-1])/(coords[i]-coords[i-1]),v=(z-coords[j-1])/(coords[j]-coords[j-1]);
    if(sample) {
      const {bed,nx,nz}=sample;
      const a=Math.min(nx-1,Math.floor(u*nx)),b=Math.min(nz-1,Math.floor(v*nz));
      const s=u*nx-a,t=v*nz-b,k=b*(nx+1)+a;
      return (1-Math.max(s,t))*bed[k]+Math.abs(s-t)*bed[k+(s>t?1:nx+1)]+Math.min(s,t)*bed[k+nx+2];
    }
    const mid=u>v?rows[j-1][i]:rows[j][i-1];
    return (1-Math.max(u,v))*rows[j-1][i-1][1]+Math.abs(u-v)*mid[1]+Math.min(u,v)*rows[j][i][1];
  }
  yield 50;
  buildPondBanks(renderedGround);
  buildGroundcover(renderedGround);
  yield 51;
  buildShore(renderedGround);
  buildRiverBanks(renderedGround,bankRows);
  surface(0);
  // The distant terrain now has its own mesh. Preserve the old 3 × 260
  // crest samples in the planting sequence so no trees or paths move.
  for(let i=0;i<780;i++) rng();
  return renderedGround;
}

// Clipped citrus, formal hedging and flowering shrubs.
function crown(x,y,z,r,h,color,n=6,rand=rng) {
  const a=rand()*TAU;
  const circle=(v,k)=>Array.from({length:n},(_,i)=>{
    const t=a+i*TAU/n+v*.6, radius=r*k*(.82+rand()*.34);
    return [x+Math.sin(t)*radius,y+h*(v+rand()*.24-.12),z+Math.cos(t)*radius];
  });
  const lo=circle(-.39,.93), hi=circle(.42,.86);
  for(let i=0;i<n;i++) {
    const j=(i+1)%n;
    tri(lo[i],lo[j],[x,y-h,z],tint(color,.65));
    tri(lo[i],lo[j],hi[j],tint(color,.8+.24*rand()));
    tri(lo[i],hi[i],hi[j],tint(color,.88+.24*rand()));
    tri(hi[i],hi[j],[x,y+h,z],tint(color,1.09+.16*rand()));
  }
}
// Preserve the surveyed planting stream, independently of the number
// of forks or sprays. Formerly each tree consumed its own section of
// this stream for its crown, plus a colour draw on unlabelled trees.
import {courtClear} from './farmCourtsPlan.js';
import {buildFarmCourts} from './farmCourts.js';
function tree(x,z,h,detail=false,colour,kind,soil=terrain) {
  if(colour===undefined) colour=pick(greens);
  for(let i=0;i<(detail?744:37);i++) rng();
  if(courtClear(x,z))return;
  if((Math.abs(x)<68&&z<2&&z> -79) || !bosquetClear(x,z,h*.22) || (z>80 && z<179 && Math.abs(x)<(z<122?73:68)+h*.23))return;
  if((x>0 && x<161 && z< -274 && z> -412 &&
      (x<61 || (z< -312 && z> -394))) || nearRide(x,z,2.6))return;
  // The inlet has hand-set trees. Reserve both doors and the veranda.
  if(x> -49 && x< -10 && z>302 && z<342)return;
  const clearance=Math.max(.5,h*.57);
  if(x>77-clearance && x<120+clearance && z< -17+clearance && z> -66-clearance)return;
  if(clearVista(x,z) || !wingPlantingClear(x,z,clearance) || !palmPlantingClear(x,z,clearance)) return;
  if(Math.abs(x)<145&&z>73&&z<=179)return;
  // Overlapping woodland ellipses can put two full-grown trunks on
  // the same root plate. Thin only after the usual colour and crown
  // draws, leaving the next stand, named specimens and the drive intact.
  if(!kind && h>10 && x<0 && treeWithin(x,z,2) && inside(park,x,z))return;
  // Reserve the surveyed shade trees before scattering the woodland.
  // Consume their neighbours’ random draws above so later stands stay put.
  if(!kind && x<0 && northTrees.some(([u,v])=>(x-u)**2+(z-v)**2<5.5**2))return;
  const y=soil(x,z),w=h*.023;
  if(z>380 && z<555 && (x>260 || x< -255) && y<.18 && shore(x,z)<1.25)return;
  if(!kind) {
    const n=randomStream(Math.round(x*271+z*1423))();
    if(z>260 && z<735 && x> -465 && x<570 && shore(x,z)<21)
      kind=n<.37?'willow':'alder';
    else if(Math.abs(x)<35 && z>102 && z<312) kind=z<216?'lime':'chestnut';
    else kind=n<.42?'beech':n<.68?'hornbeam':n<.91?'oak':'fir';
  }
  trees.push([x,z,w+.37]);
  estateTree(x,y,z,h,w,kind,detail,colour);
  const close=detail && ((x> -90 && x<110 && z> -81 && z<90) || (Math.abs(x-BELWEDER.x)<12 && Math.abs(z-BELWEDER.z)<12));
  if(detail) {
    const fork=y+Math.max(2.02,h*.307-.72),r=h*.32;
    if((z===269 || z===304 || (z===297 && x<0)) && Math.abs(x)<54)
      perch('lake'+(z===297?304:z),x,x,fork,z,h,r,-Math.sign(x),0);
    if(x===-485) perch('gate',z+37.4,x,fork,z,h,r,0,-Math.sign(z+37.4));
    if(x===-814.7 || (x===-815 && z===-60))
      perch('churchyard',z+70,x,fork,z,h,r,0,-Math.sign(z+70));
  }
  if(close) {
    const foliage=randomStream(Math.round(x*997+z*73));
    surface(39);
    for(let i=0;i<8;i++) {
      const a=i*2.4, u=h*.03*Math.cos(a),v=h*.03*Math.sin(a);
      const b=[x+1.23*u,y+.106,z+1.23*v];
      const t=1.55+foliage()*.89;
      const tip=[x+t*u,y-.026,z+t*v],stem=[x+.679*u,y+.48+foliage()*.41,z+.679*v];
      for(const s of [-1,1]) {
        const edge=[x+u-s*.37*v,y-.05,z+v+s*.37*u];
        tri(stem,edge,b,s===1?0x5c4b39:0x493c2c);
        tri(b,edge,tip,0x574b37);
      }
    }
    // Woodruff in the shade of the old lime behind the chapel seat.
    if(x===76.5 && z===148) {
      surface(3);
      for(let i=0;i<128;i++) {
        const a=i*2.4, r=.43+foliage()*.96;
        const u=x+r*Math.cos(a),v=z+r*Math.sin(a),floor=terrain(u,v);
        const b=[u,floor+.14*foliage()+.03,v];
        for(let j=0;j<6;j++) {
          const t=j*TAU/6+a,dx=.167*Math.cos(t),dz=.167*Math.sin(t);
          const tip=[u+dx,b[1]+foliage()*.1,v+dz];
          for(const s of [-1,1]) tri(b,[u+.59*dx+.26*s*dz,b[1]+.071,v+.59*dz-.26*s*dx],tip,
            tint(s>0?0x638437:0x486b34,.69+.56*foliage()));
        }
        tri([u-.022,floor-.14,v],[u+.022,floor-.14,v],b,0x49622d);
      }
    }
  }
  surface(0);
}
const planted=kind=>(x,z,h,detail,colour)=>tree(x,z,h,detail,colour,kind);
function villageTree(x,z,h,detail,colour) {
  const n=randomStream(Math.round(x*143+z*319))();
  const kind=bank(x,z)<16?'pollard':h>7.3?'walnut':n<.27?'pear':'apple';
  tree(x,z,h,detail,colour,kind);
}
function woodland() {
  // Index the walks once, then keep every new trunk out of the gravel.
  const occupied=new Set(),key=(x,z)=>Math.round(x)*4096+Math.round(z);
  for(const [path,width] of roads) {
    const r=width/2+2.1;
    for(let j=1;j<path.length;j++) {
      const [a,b]=path[j-1],[c,d]=path[j],n=Math.ceil(Math.hypot(c-a,d-b)/1.5)||1;
      for(let k=0;k<=n;k++) {
        const x=a+(c-a)*k/n,z=b+(d-b)*k/n;
        if(x< -1020 || x>700 || z< -630 || z>945) continue;
        for(let i=-Math.ceil(r);i<=r;i++) for(let l=-Math.ceil(r);l<=r;l++)
          if(i*i+l*l<=r*r) occupied.add(key(x+i,z+l));
      }
    }
  }
  for(const [x,z,w,d] of [...growthLots,...workerLots,...yardRoofs,...worksLots]) {
    const r=Math.ceil(Math.hypot(w,d)/2+2);
    for(let i=-r;i<=r;i++) for(let j=-r;j<=r;j++)
      if(i*i+j*j<=r*r) occupied.add(key(x+i,z+j));
  }
  function plant(x,z,h,detail,color) {
    if((z>664 && z<730 && x> -92 && x< -21) || (x< -93 && x> -182 && z>88 && z<221) ||
       (z>205 && z<345 && Math.abs(x+139-(z-176)*41/254.5)<18)) return;
    if(outCentres.some(([a,b])=>Math.abs(x-a)<60 && Math.abs(z-b)<80) ||
       edgeLots.some(([a,b,w,d])=>Math.abs(x-a)<13 && Math.abs(z-b)<13 && Math.hypot(x-a,z-b)<Math.hypot(w,d)/2+3) ||
       occupied.has(key(x,z)) || bank(x,z)<4 || shore(x,z)<5 ||
       lodges.some(([a,b,w,d])=>Math.abs(x-a)<w/2+4&&Math.abs(z-b)<d/2+4) ||
       (x< -420 && z>32 && z<293) || Math.hypot(x+27,z-255)<10 ||
       Math.hypot(x-111,z-189)<10 || Math.hypot(x-172,z-111)<13 ||
       (x>145 && x<164 && Math.abs(z-110)<6)) return;
    if(x>260 && x<1470 && z<380 && z> -850) [x,z,h]=hillTree(x,z,h);
    if((Math.abs(x)<68 && z<14 && z> -72) || (x>61 && x<103 && z<0 && z> -67)) return;
    if(castleClearing(x,z) || pondMargin(x,z)<1.7) return;
    tree(x,z,h,detail,color);
  }
  // Group the beeches along the western slopes, leaving long stretches
  // of grass beside the circuit and broad openings across the lower park.
  for(const [u,v,a,b,n] of [[206,328,158,83,254],[162,604,47,122,96],
      [179,802,57,136,137],[407,966,70,61,77],[531,960,67,62,74],
      [661,942,76,42,74],[928,870,80,38,55],[891,773,101,67,64],
      [531,655,46,47,14],[717,660,45,40,19],[654,254,45,41,23],
      [809,194,56,35,25],[949,164,81,38,51],[1000,203,78,32,24],
      [1062,414,63,29,29],[1200,384,49,31,24],[786,348,52,61,15],
      [483,262,67,29,17],[591,347,18,118,20],[244,538,19,41,10]]) {
    for(let j=0;j<n;j++) {
      const t=TAU*rng(),r=Math.sqrt(rng());
      const x=(v-565+b*r*Math.cos(t))/1.1,z=(953-u+a*r*Math.sin(t))/1.1;
      if((x< -100 && x> -172 && z<175 && z>60) || (Math.abs(x)<34 && z<334) ||
         (x<140 && x> -105 && z<145)) continue;
      plant(x,z,10+rng()*14,j%18===0);
    }
  }
  for(let i=0;i<1280;i++) {
    const x=(rng()-.5)*1340,z=rng()*1320-410;
    if(x<508 && z<802 && z> -410 && (x> -502 || z<315)) continue;
    plant(x,z,10+rng()*18,false);
  }
  // Field boundaries beyond the village, with gaps between successive
  // copses. Keep the gardens, market and both bridge approaches open.
  const seed=randomStream(1869);
  for(const [a,b,dx,dz,count] of [[-939,-199,42,213,218],[-897,64,31,85,79],
    [-767,223,90,61,77],[-647,254,52,80,71],[-516,355,35,65,28],
    [-809,-361,51,117,69],[-735,-434,46,98,57],[-559,-465,74,29,39],
    [-458,-225,19,57,22],[-487,53,11,30,17],[-821,-248,16,14,9]]) {
    for(let j=0;j<count;j++) {
      const t=seed()*TAU,r=Math.sqrt(seed()),x=a+Math.sin(t)*r*dx,z=b+Math.cos(t)*r*dz;
      if(x> -505 && x< -460 && Math.abs(z-34)<7) continue;
      plant(x,z,7+seed()*14,false);
    }
  }
  // Alders and short patches of sedge mark the lower reach.
  const channel=channels[0][0];
  for(let j=1;j<channel.length;j++) {
    const [a,b]=channel[j-1],[x,z]=channel[j],d=Math.hypot(x-a,z-b);
    if(x> -500 || z< -457) continue;
    for(let i=0;i<d;i+=2.2) {
      const sign=seed()<.5?1:-1;
      const offset=sign*(4.2+seed()*1.8);
      const p=a+((x-a)*i-(z-b)*offset)/d,q=b+((z-b)*i+(x-a)*offset)/d;
      if(occupied.has(key(p,q)) || bank(p,q)<.45) continue;
      if(seed()<.17 && (q> -138 || q< -244) && !(p> -559 && q<14 && q> -36))
        tree(p,q,5+seed()*6,false,0x546d3d,Math.sin(p*.52+q*.21)>.31?'pollard':'alder');
      for(let k=0;k<14;k++) {
        const u=p+seed()*1.3-.65,v=q+seed()*1.3-.65,y=terrain(u,v)-.12;
        sedgeWind(3,y+.12);
        tri([u-.11,y,v],[u+.08,y,v+.12],[u+seed()*.4,y+.46+seed()*.68,v],k%3?0x778040:0xa6a059);
      }
    }
  }
  surface(0);
  buildAvenue((x,z)=>occupied.has(key(x,z)));
  // Preserve the original planting seeds on the lake side and in the
  // established clumps, independent of the avenue's number of trees.
  rng=randomStream(482322461);
  for(const sign of [-1,1]) {
    // Preserve the stream advance of the retired axial lime rows.
    for(let i=0;i<18;i++)rng();
    rng=randomStream(sign<0?217729905:3427738990);
    // Keep trees outside the grass and all new carriage and foot routes.
    for(let i=0;i<8;i++){
      const x=sign*(37+rng()*15),z=255+i*7,h=11+rng()*8;
      if(!occupied.has(key(x,z)) && !treeWithin(x,z,4))plant(x,z,h,true);
    }
  }
  // Leave the principal sightlines, buildings and both open lawns clear.
  for(const [x,z,a,b,count] of [[-77,-42,16,31,26],[-136,-103,23,32,22],
      [-169,135,9,34,16],
      [-107,151,24,17,6],[-186,-6,7,75,9]]) {
    for(let i=0;i<count;i++) {
      const u=x+(rng()-.5)*a*2,v=z+(rng()-.5)*b*2;
      if(occupied.has(key(u,v))) continue;
      if(u> -251 && u< -203 && v> -94 && v<13) continue; // nursery
      if(u> -146 && u< -110 && v>121 && v<169) continue;
      if(trees.some(([r,t])=>Math.hypot(u-r,v-t)<4.6)) continue;
      plant(u,v,10+rng()*8,true);
    }
  }
  stableGrove((x,z)=>occupied.has(key(x,z)));
  // The spring is set back into a shaded hollow. Keep its entrance
  // and the approach from the landing unobstructed.
  for(const [x,z] of [[-27,243],[-33,245],[-39,253],[-17,248],[-15,259],
      [-19,267],[-40,266],[124,185],[125,192],[99,197],[96,181]])
    if(!occupied.has(key(x,z)))plant(x,z,10+rng()*7,true);
  surface(3);
  for(let j=0;j<42;j++) {
    const a=rng()*4.9+2.3,r=4.5+rng()*5.4;
    const x=-27+r*Math.cos(a),z=255+r*Math.sin(a);
    if(x> -28 || occupied.has(key(x,z)) || (Math.abs(x+27)<2.5 && z>255))continue;
    estateTree(x,terrain(x,z),z,1.14+rng()*1.06,.043,'hazel');
  }
  surface(0);
  // Uneven groups on the banks outside the two landings. Leave the
  // long view through the centre of the lake open from the house.
  const shoreSeed=randomStream(1784);
  for(const [x,z] of [[-316,345],[-296,332],[-256,334],[-244,335],[-198,336],
      [-157,313],[-97,301],[-89,310],[65,349],[74,358],[104,405],[118,396],
      [171,398],[195,410],[205,417],[245,444],[266,475],[277,484],[286,550],
      [274,552],[181,629],[170,632],[127,586],[119,578],[107,601],[93,666],
      [-81,653],[-89,662],[-106,645],[-134,612],[-167,596],[-191,570],
      [-226,519],[-236,512],[-273,435],[-309,403],[-318,395]]) {
    if(occupied.has(key(x,z)) || bank(x,z)<2 || shore(x,z)<.45) continue;
    const willow=shoreSeed()<.42;
    tree(x,z,7+shoreSeed()*(willow?6:9),true,willow?0x879551:0x48663a,willow?'willow':'alder');
  }
  // Keep the distant water margin independent of the court limes.
  rng=randomStream(597195348);
  for(let i=0;i<140;i++) {
    const x=-143+rng()*102,z=401+rng()*98;
    if(Math.abs(x+(z-339)*.88)<13 && z<460) continue;
    if(terrain(x,z)>1.1 && Math.hypot(x+98,z-450)>12 && Math.hypot(x+98,z-450)<76) {
      // Keep the crowns below the view from the gallery along the palace axis.
      const h=6+rng()*10, avenue=Math.abs(x+98-(450-z)*.2);
      tree(x,z,z<450 && avenue<6 ? Math.min(h,10.7-terrain(x,z)) : h,i%3===0);
    }
  }
}

function garden() {
  const y=terrain(0,60), finish=.051;
  // Keep the paths on grade, with a central oval on the entrance drive.
  surface(5);
  // The gravel apron takes up the last 42 cm below the west flight.

  for(let z=12.5;z<20.5;z+=.5) {
    const edge=(x,v)=>[x,terrain(0,Math.max(westFoot,v))+finish,v];
    quad(edge(-49,z),edge(49,z),edge(49,z+.5),edge(-49,z+.5),gravel);
  }
  surface(0);
  buildPalaceLandscape();
  buildNorthWalk(terrain);
  buildGalleryWalks(terrain);
  // Continue the existing gravel at its exact height and texture. The
  // 42 cm rise is distributed across the whole width of the garden.
  surface(5);
  const walk=(x,X,z,Z)=>{
    const edge=(a,b,h=0)=>[a,terrain(a,b)+finish+h,b];
    quad(edge(x,z),edge(X,z),edge(X,Z),edge(x,Z),gravel);
    for(const b of [z,Z]) quad(edge(x,b),edge(X,b),edge(X,b,-.09),edge(x,b,-.09),gravel);
  };

  for(let x=-266;x> -273;x--)walk(x,x-1,-57,9);
  surface(0);
  buildParterre(y,trees,terrain,finish);
  buildTerraces();
  buildBosquets(terrain);
  buildTowerWalks(terrain);
  buildFountain();
  // Preserve the original seed for the outlying woodlands independently
  // of the number of flowers and leaves in the formal beds.
  rng=randomStream(2680339218);
  buildCourts(crown);
  // Keep the existing estate planting sequence unchanged. A gap in each
  // fruit row leaves the south kitchen door open to the lawn.
  for(const [x,z] of kitchenPears) {
    const y=terrain(x,z);
    trees.push([x,z,.45]);
    estateTree(x,y,z,3.75+.16*Math.cos(z),.098,'pear',false,0x829547);
  }
  surface(5);
  for(const z of [-53,-37])for(let j=-3;j<=3;j++){
    const a=z+j*2;
    box(120.4,terrain(120.4,a)-.23,a,.88,1.35,2.02,tint(hedge,1+.04*Math.sin(a)));
  }
  surface(0);
  inspectionCovers(terrain);
}

export function buildPark() {
  finishSteps(parkSteps());
}
export function* parkSteps() {
  // Explicit indoor inspection mode. Ordinary visits build the whole estate.
  if(typeof location!=='undefined' && new URLSearchParams(location.search).get('precinct')==='rooms') {
    garden();
    yield 67;
    return;
  }
  surveyProspects(terrain);
  const renderedGround=yield* meadow();
  yield 52;
  garden();

  buildGardenFittings(renderedGround);
  yield 53;
  woodland();
  // Two small limes by the chapel walk. The former trees at z=147
  // have given way to the gardens. Keep this planting off the park RNG.
  for(const side of [-1,1]) {
    const x=98+side*6,z=55,y=terrain(x,z);
    trees.push([x,z,.56]);
    estateTree(x,y,z,8.4,.19,'lime',true,0x758c4d);
    perch('chapel',side,x,y+2.25,z,8.4,2.6,-side,0);
  }
  yield 54;
  buildFollies();
  buildBridges(); buildFootbridges(); buildLodges(); buildMill(villageTree,terrain); buildFarm(planted('apple'),planted('pear'));
  yield 55;

  buildRidingGrounds();
  buildRidingHall();
  buildStableDetails(tree,terrain,frame);
  // Isolate the changed planting from subsequent village scenery.
  const savedPlanting=rng;
  rng=randomStream(185108);
  const plots=villageLots.filter(([x,z])=>x< -420&&x> -720&&z> -240&&z<70);
  const lines=[];
  for(const [path,width] of roads)for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[a,b]=path[i];
    if(Math.min(x,a)> -430||Math.max(x,a)< -695||Math.max(z,b)< -210||Math.min(z,b)>56)continue;
    lines.push([x,z,a-x,b-z,width/2]);
  }
  function clearPlant(x,z,r){
    if(bank(x,z)<.8 || treeWithin(x,z,r))return false;
    for(const [a,b,w,d,angle=0] of plots){
      const u=x-a,v=z-b,c=Math.cos(angle),s=Math.sin(angle);
      if(Math.abs(u*c+v*s)<w/2+r && Math.abs(v*c-u*s)<d/2+r)return false;
    }
    for(const [a,b,u,v,w] of lines){
      const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
      if((x-a-u*t)**2+(z-b-v*t)**2<(w+r)**2)return false;
    }
    return true;
  }
  buildApproach((x,z,h,d,c,kind)=>{
    if(!kind || clearPlant(x,z,kind==='lime'?1.1:2.1))tree(x,z,h,d,c,kind??(z< -250?'pollard':'lime'));
  },terrain,(x,z,h,kind)=>{
    if(clearPlant(x,z,.85))estateTree(x,terrain(x,z),z,h,.022*h,kind);
  },(x,y,z,f)=>{
    sward(x,y,z,.19+.23*f);
    if(f<.21)flowers(x,y,z,.24,f<.11?0:2);
  });
  rng=savedPlanting;
  // Preserve the random draws of the former 23 detailed limes.
  for(let i=0;i<23*744;i++)rng();
  buildWalls(demesne,terrain); buildBanks(demesne,terrain);
  yield 56;
  buildChurches(planted('lime'));
  buildHouses(villageTree,terrain); buildCivic(villageTree,terrain,frame);
  buildIsland(terrain);
  yield 57;
  buildVillageGrowth(); buildVillageWorkers(); buildVillageYards(); buildEconomyWorks();
  yield 58;
  buildVillageEdges(villageTree); buildOutfarms(villageTree); buildValleyLand(); buildVillageFields(); yield 59;
  yield* buildFarmCourts();
  buildLowerValley(); yield 60;
  buildLisznia(); yield 61;
  buildTown(); yield 63;
  buildStation(); buildMonastery(null,monasteryLevel,false);
  yield 64;
  buildWayside(terrain);
  buildBurialGround(tree);
  buildHahaBridge(terrain); buildRetreats(tree,terrain); buildHill((x,z,h,detail,colour,kind)=>tree(x,z,h,detail,colour,kind,renderedGround),renderedGround); buildBelweder();
  castleHill(); buildCastleTower(); castleRooms();
  summitPaving(); castleGarden();
  yield 65;
  buildParkSpecimens();
  buildShrubberies((x,y,z,r,h,col,n,rand)=>{
    const angle=rand()*TAU;
    plume([x,y,z],angle,2.4*r,2.42*h,col,72+Math.floor(rand()*5),3);
  },terrain);
  buildParkAmenities(terrain);
  buildGardenRounds(terrain,renderedGround);
  buildParkSeats(terrain); buildCircuitSeats(terrain);
  buildParkFlora();
  addInnYard(); addDomesticLife(); buildPrivies(terrain);
  yield 66;
  buildFormalGardens(renderedGround); buildPrivateGarden();
  buildLodgeGardens(); buildWorkGardens(); buildFruitWall();
  buildResidence(renderedGround);
  buildHouseGardens(renderedGround); buildLakeWalks(renderedGround);
  crossingGardens();
  buildLoggia();
  buildSeeWalk(toHill,terrain);
  const [ex,ez]=footBridge;
  buildFootBridge((s,t,y,l,d,h,col)=>erlenBox(ex+s,y,ez+t,l,h,d,col),(s,t,y)=>[ex+s,y,ez+t]);
  buildBrookGarden();
  buildErlenGrove();
  const plantingIndex=buildGroves(buildNorthPlanting);
  buildPleasureGround(renderedGround); buildShoreGardens(); buildParkMargins();
  buildParkCollection();
  buildNorthShelter(terrain);
  buildWestHouses();
  buildWestLandscape(terrain);
  yield 66.8;
  buildNorthCanopy(plantingIndex);
  yield 67;
}
