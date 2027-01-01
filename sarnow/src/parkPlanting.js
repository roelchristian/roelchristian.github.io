import {highSeat,woodSeat} from './parkWalks.js';
// Southings and westings. Each group has its own seed in parkGroves.
// Sparse oaks at the hay margins leave the middle clear for a scythe.
// Larger stands are broken into lobes so the map shows the same glades.
export const parkBelts=[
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
  [352,211,36,14,1.03,6,'oak'],[294,97,29,12,.32,6,'oak']
];

// The final two bends before the carriage bridge overlook the pool.
// Start and end southing, initial westing, slope and half-width in metres.
export const brookGaps=[[-155,-102,682.12,-.04,6],[-155,-110,709+16/43,-8/43,6]];

// Existing near-bank gaps are kept by clearVista. Leave just one oblique
// view from the wooded shoulder. Allow for mature lateral branches, not
// only the centre of a trunk. Keep the first few metres behind each seat
// clear of stools too. The view to the island belongs to the Seehaus.
export function parkOpening(x,z){
  if(z<0){
    if(z> -127 && z< -72 && Math.abs(x)<26)return true;
    if(z< -381 && z> -475 && x< -215 && x> -258)return true;
    return false;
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
