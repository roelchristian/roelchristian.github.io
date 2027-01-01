import {westClear as westTrack} from './westRoutes.js';
import {westLandClear} from './westLandPlan.js';
import {westClear as westYard} from './westHousePlan.js';
import {gardenReserve} from './gardenRounds.js';
import {highSeat,woodSeat} from './parkWalks.js';
// Southings and westings. Each group has its own seed in parkGroves.
// Sparse oaks at the hay margins leave the middle clear for a scythe.
// Larger stands are broken into lobes so the map shows the same glades.
export const parkBelts=[
  // Leave the islands and the house in view between irregular groups.
  [-185,302,17,8,.25,4,'oak'],[-231,311,26,9,-.18,6,'hornbeam'],
  [-356,320,19,7,.24,4,'standard'],[-263,544,21,11,.8,8,'beech'],
  [-320,491,28,13,-.32,8,'wood'],[-205,617,24,15,.74,7,'beech'],
  [-59,743,14,4,.14,5,'hornbeam'],[-83,755,10,6,-.3,3,'screen'],
  [163,641,12,6,.56,3,'alder'],[211,634,13,7,-.3,4,'wet'],
  [485,610,14,7,.45,4,'wet'],[551,557,12,6,.22,4,'alder'],
  [376,392,21,9,.42,3,'standard'],[255,385,12,8,.6,2,'oak'],
  // Upper meadow and the western hinge of the new entrance. Leave
  // the centre of the hay ground open along the carriage sweep.
  [-466,-156,28,13,.68,8,'hornbeam'],[-488,-268,28,12,-.77,8,'oak'],
  [-412,-247,19,11,.17,4,'oak'],[-377,-336,29,11,-.47,8,'wood'],
  [-445,72,20,11,.5,6,'screen'],[-396,103,30,12,-.7,6,'oak'],
  // Short runs of beech on the ridge with oak standards on the inner
  // slope. The breaks below the halt overlook the arm of the lake.
  [-592,495,46,20,-.55,16,'beech'],[-642,566,57,22,-.58,18,'wood'],
  [-650,662,56,20,1.35,16,'beech'],[-548,598,34,14,.18,8,'oak'],
  [-588,761,46,24,1.26,15,'wood'],[-481,833,53,22,.12,16,'beech'],
  [-442,756,26,12,-1.25,5,'oak'],[-393,680,28,13,.09,7,'oak'],
  [-471,565,27,12,.46,6,'oak'],[-535,982,53,28,-.9,13,'wood'],
  [-609,1081,43,23,.42,10,'beech'],[-687,895,60,24,1.19,14,'wood'],
  [-415,1038,45,17,.03,8,'oak'],[-359,869,38,16,.95,9,'beech'],
  // Rear of the western lawn and ridge. The oldest trees are on the
  // return side of each seat, with the sunny, lakeward slope left open.
  [-55,924,53,21,-.22,21,'beech'],[18,917,61,23,-.14,26,'beech'],
  [72,892,44,26,-.28,21,'beech'],[119,876,49,19,-.44,20,'beech'],
  [149,856,28,17,-.12,10,'beech'],[-33,869,26,18,.31,10,'beech'],
  [27,863,32,15,-.08,11,'beech'],[92,832,23,12,.12,6,'oak'],
  [-60,824,16,14,.1,6,'oak'],[42,802,27,14,-.71,9,'beech'],
  [134,780,29,16,-.34,10,'oak'],[202,745,26,12,.41,6,'beech'],
  [276,690,43,19,-.6,14,'beech'],[315,675,27,17,-.7,8,'oak'],
  [236,818,12,9,.25,2,'oak'],
  // Damp shelves of the upper brook, stopping short of the pool.
  [-128,798,40,14,1.41,17,'alder'],[-116,840,25,14,1.31,12,'alder'],
  [-152,747,23,14,1.06,11,'alder'],[-99,743,22,11,.97,8,'alder'],
  [-150,703,26,13,1.43,10,'alder'],
  [-140,815,28,13,1.42,16,'alder'],[-102,811,32,16,1.23,14,'alder'],
  [-116,761,26,13,1.36,15,'alder'],[-164,786,28,13,1.44,13,'alder'],
  // Fruit and hedge remnants from the former holdings. Keep the
  // north-east corner open over the ha-ha and the led ride on dry turf.
  [-96,-311,23,6,-.07,4,'fruit'],[-134,-322,18,7,-.22,4,'fruit'],
  [-176,-330,22,8,-.34,4,'fruit'],[-213,-345,14,6,-.52,3,'fruit'],
  [-185,-439,19,9,.07,4,'oak'],[-32,-450,29,10,.11,7,'oak'],
  [7,-438,21,12,.21,7,'oak'],[195,-400,27,10,.43,7,'oak'],
  [-191,-297,19,13,-.56,5,'oak'],[-53,-384,22,10,.34,6,'oak'],
  [-104,-371,17,12,-.26,5,'oak'],[-175,-369,19,10,-.32,4,'oak'],[-88,-404,17,9,-.12,4,'oak'],
  [135,-369,11,7,.08,3,'oak'],[174,-277,11,6,-.3,2,'oak'],
  // Staggered groups at the sides of the southern deer walk.
  [277,277,51,18,.68,17,'oak'],[259,186,28,15,-.68,9,'beech'],
  [352,211,36,14,1.03,6,'oak'],[294,97,29,12,.32,6,'oak'],

  // Beech stools on the broken slope above the headwater, then open
  // grass beside the ride. The crowns at each end hide the timber road.
  [-190,1010,56,30,-.35,16,'beech'],[-144,1172,65,36,.47,20,'beech'],
  [-87,1107,38,21,.42,11,'beech'],[-34,983,50,20,.38,14,'alder'],
  [21,963,42,22,.71,14,'beech'],[103,937,42,22,.26,14,'beech'],
  [123,1018,53,24,.17,16,'wood'],[55,1091,34,20,.98,9,'alder'],
  [4,1208,34,19,.68,8,'beech'],[137,1281,41,26,.29,14,'wood'],
  [171,1189,38,27,-.47,10,'beech'],[189,1083,45,22,-.69,11,'beech'],
  [249,1310,55,26,-.76,15,'wood'],[294,1201,55,24,-.71,10,'oak'],
  [342,1133,43,27,.89,15,'beech'],[327,990,48,26,.95,11,'oak'],
  [231,891,45,22,.82,10,'beech'],[315,840,32,20,.71,7,'oak'],
  // Low pasture. Leave the hay at the centre and frame the old hurdle.
  [444,241,26,32,.6,6,'oak'],[460,398,30,42,.38,8,'wood'],
  [499,632,45,21,-.4,8,'beech'],[442,762,25,32,.51,6,'oak'],
  [408,59,29,14,.97,6,'oak'],[370,147,15,24,.38,5,'beech'],
  // Hornbeam screens over the garden wall and the eastern handcart
  // way, with a single spreading oak off the chapel's line of sight.
  [194,-52,6,24,.07,7,'hornbeam'],[197,-108,5,23,.03,7,'hornbeam'],
  [149,-141,18,6,-.24,5,'hornbeam'],[119,-102,7,13,.42,3,'hornbeam'],
  [174,-13,4,4,0,1,'standard'],
  // Overlapping lobes along the northern approach and two clumps of
  // oak beyond the eastern drive. Keep the hay and pony turf intact.
  [-384,43,25,12,-.4,5,'beech'],[-354,-185,22,14,.33,5,'oak'],
  [-228,-254,22,13,-.74,5,'oak'],[-86,-427,24,12,.76,5,'standard'],
  [77,-398,26,14,-.3,6,'standard'],[182,-380,23,10,.21,4,'standard']
];

// The final two bends before the carriage bridge overlook the pool.
// Start and end southing, initial westing, slope and half-width in metres.
export const brookGaps=[[-155,-102,682.12,-.04,6],[-155,-110,709+16/43,-8/43,6]];

// Existing near-bank gaps are kept by clearVista. Leave just one oblique
// view from the wooded shoulder. Allow for mature lateral branches, not
// only the centre of a trunk. Keep the first few metres behind each seat
// clear of stools too. The view to the island belongs to the Seehaus.
// On the brow, mown grass fills the whole distance between the two
// returning walks. Keep the spring at the north edge of the lower lawn.
export function lawnEdge(z){
  if(z<222)return 54-(z-179)*.11;
  if(z<256)return 49.27-(z-222)*.53;
  if(z<290)return 31.25-(z-256)*.26;
  return Math.max(12,22.41-(z-290)*.37);
}
export function lawnOpening(x,z){
  if(z<179 || z>340 || x< -184 || x>184)return false;
  if(Math.abs(x)<lawnEdge(z)+4)return true;
  // North-east back to the stag, north-west towards the boat inlet
  // and out to Heracles, from the two seats on the high southern spur.
  if(z<=240 && Math.abs(x-140*(z-54)/182)<15)return true;
  if(z>=230 && (Math.abs(x-140+(z-236)*175/84)<20 ||
    Math.abs(x-140+(z-236)*140/254)<12))return true;
  return false;
}
export function parkOpening(x,z){
  if(lawnOpening(x,z))return true;
  if(z>630 && z<2010 && x> -515 && x<555 &&
     (westTrack(x,z,2.4)||westLandClear(x,z,2.4)||westYard(x,z,3)))return true;
  if(z>310 && z<455 && x>130 &&
     (Math.abs(x-z*414/439)<10 || Math.abs(x-z*230/423)<9))return true;
  if(z>625 && z<647 && x>169 && x<195)return true;
  if(gardenReserve(x,z))return true;
  // The north octagon stands at (-140,78). Retain a clear strip
  // through the nursery from the carriage at (-185,-243).
  if(z> -243 && z<78 && Math.abs(x+185-(z+243)*45/321)<11)return true;
  if(z<0){
    // The chapel and South Lawn look straight to the garden wall.
    // Keep both the former paddock and the new working yards clear.
    if(x>111 && x<186 && z> -110 && z< -20)return true;
    if(x>48 && x<100 && z> -146 && z< -94)return true;
    if(x>205 && x<302 && z> -399 && z< -141)return true;
    // Hold the grass between the last stools and both court wings.
    // Keep spontaneous growth clear of the double lime files too.
    if(z> -164 && z< -72 && Math.abs(x)<52)return true;
    if(z> -307 && z<= -164 && Math.abs(x)<30)return true;
    // Thin the centre of the west meadow, retaining the north oaks.
    if(x> -396 && x< -245 && ((x+325)/70)**2+((z+54)/35)**2<1)return true;
    if(z< -381 && z> -475 && x< -215 && x> -258)return true;
    return false;
  }
  // Leave a sunlit beech glade on the ascent and a longer tongue
  // of rough grass facing the open side of the shelter on the return.
  if(z>925 && z<1240){
    if(((x-65)/32)**2+((z-997)/39)**2<1)return true;
    if(((x-231)/39)**2+((z-1140)/69)**2<1)return true;
  }
  if(z<90 || z>849)return false;
  if(z>603){
    if(z>664 && z<730 && x> -92 && x< -21)return true;
    if(z>670 && z<720)for(const [a,b,start,slope,r] of brookGaps)
      if(x>a && x<b && Math.abs(z-start-slope*(x-a))<r)return true;
    if(z<highSeat[1]+10 && Math.abs(x-highSeat[0]*z/highSeat[1])<14+Math.max(0,highSeat[1]-z)*.054)return true;
    if(z<woodSeat[1]+10 && Math.abs(x-woodSeat[0]*z/woodSeat[1])<14+Math.max(0,woodSeat[1]-z)*.023)return true;
    if(z<659 && Math.abs(x-190)<9)return true; // keep boats visible from the bank
  }
  if(z>=184 && z<427 && Math.abs(x+139-(z-176)*41/254.5)<13)return true;
  return z<=603 && Math.abs(x-woodSeat[0]*z/woodSeat[1])<11;
}

// The existing beech lawn stays on the east bank. Its established
// planting follows the historic sightline to the island pavilion.
const bearing=-Math.atan2(41,254.5),c=Math.cos(bearing),s=Math.sin(bearing);
export const eastLawn=(u,v)=>[-139+c*u-s*v,176+s*u+c*v];
export const lawnAxes=(x,z)=>[(x+139)*c+(z-176)*s,(z-176)*c-(x+139)*s];
