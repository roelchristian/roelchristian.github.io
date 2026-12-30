import {inWell,galleryStep,galleryHeight,clearLibraryFoot} from './libraryGallery.js';
import {northGround,northFirst} from './northWing.js';
import {greatSaloonFurniture} from './greatSaloon.js';
import {centralFurniture} from './centralRooms.js';
import {upperHallFurniture} from './upperHall.js';
import {southGround,southFirst} from './southWing.js';
import {furniture} from './library.js';
import {hallFurniture} from './halls.js';
import {salonFurniture} from './salons.js';

export const groundFurniture=[...furniture,...hallFurniture,...salonFurniture,...southGround,...northGround];
export const firstFurniture=[...southFirst,...greatSaloonFurniture,...upperHallFurniture,...centralFurniture,...northFirst];

// Plates XXXI and XXXII. Metres east and south of the centre of the cross passage.
// World x is south, world z is -11 - east. Keep the survey coordinates
// here so the plans, joinery and movement all use the same openings.
export const columns=[[3.34,-4.72],[10.67,-4.72],[3.34,4.72],[10.67,4.72]];

// Exterior openings are measured on the outer face. The doors and glass
// close these walls; only an explicit crossing takes the walker outside.
export const outerDoors=[
  [13,0,'E',2.52], [-12,0,'W',2.54], [11.3,-42,'N',1.42],
  [25.5,42,'S',1.7], [2.79,42,'S',1.64], [34,35.14,'E',1.46]
];

// The masonry thins above the principal cornice of the ground floor.
// The two levels share the exterior survey and have independent partitions.
export function floorPlan(upper) {
  const walls=[], openings=[], windows=[];
  const t=upper?.71:.84;
  walls.push([-12,t-10,t-12,10-t],[13-t,t-10,13,10-t]);
  for(const r of [-1,1]) {
    function strip(e,s,u,v) {
      walls.push(r<0?[e,-v,u,-s]:[e,s,u,v]);
    }
    strip(-12,10-t,t-9,10);
    strip(10-t,10-t,13,10);
    strip(-9,10,t-9,28);
    strip(10-t,10,10,28);
    strip(-12,28,t-9,28+t);
    strip(10-t,28,34,28+t);
    strip(-12,28+t,t-12,42-t);
    strip(34-t,28+t,34,42-t);
    strip(-12,42-t,34,42);

    for(const e of [-9.56,-5.45,-1.32,2.79,6.9,11,15.1,19.21,23.31,27.45,31.56]) {
      if(!upper && (r<0 ? e===11 : e===2.79 || e===23.31 || e===27.45)) continue;
      windows.push([e,r*42,r<0?'N':'S',1.47]);
    }
    for(const s of [30.48,35,39.52]) {
      windows.push([-12,r*s,'W',1.48]);
      if(upper || r<0 || s!==35) windows.push([34,r*s,'E',1.48]);
    }
    for(const e of [12.63,16.64,20.6,24.5,28.24,31.77]) windows.push([e,r*28,r<0?'S':'N',1.43]);
    for(const s of [11.95,15.42,19,22.58,26.05]) windows.push([-9,r*s,'W',1.48],[10,r*s,'E',1.48]);
    for(const s of [4,8]) windows.push([-12,r*s,'W',1.66],[13,r*s,'E',1.59]);
  }
  const outerWallCount=walls.length;

  // A new partition butts against masonry already in place. Split at
  // intersections so that no two finishes occupy the same plane.
  function masonry(e,s,u,v) {
    if(u-e<.0001 || v-s<.0001) return;
    for(const [a,b,c,d] of walls) {
      if(c<=e || d<=s || a>=u || b>=v) continue;
      masonry(e,s,a,v);
      masonry(c,s,u,v);
      masonry(Math.max(a,e),s,Math.min(c,u),b);
      masonry(Math.max(a,e),d,Math.min(c,u),v);
      return;
    }
    walls.push([e,s,u,v]);
  }

  // Each run gives its centreline, square ends and clear door widths.
  // The axis in openings is the direction of the lintel.
  function partition(axis,offset,start,end,gaps=[],depth=upper?.34:.44) {
    const half=depth/2;
    const piece=axis==='E'
      ? (a,b)=>masonry(a,offset-half,b,offset+half)
      : (a,b)=>masonry(offset-half,a,offset+half,b);
    let from=start;
    for(const [at,width] of gaps) {
      piece(from,at-width/2);
      const [e,s]=axis==='E'?[at,offset]:[offset,at];
      openings.push([e,s,axis,width,depth]);
      from=at+width/2;
    }
    piece(from,end);
  }
  const eastWest=(...args)=>partition('E',...args);
  const northSouth=(...args)=>partition('S',...args);

  if(upper) windows.push([-12,0,'W',1.78],[13,0,'E',1.85]);
  return {walls,openings,windows,columns,outerDoors:upper?[]:outerDoors,
    outerWallCount,eastWest,northSouth,thickness:t,upper};
}

export const groundPlan=floorPlan(false);
export const {walls,openings,windows,outerWallCount}=groundPlan;
const {eastWest,northSouth}=groundPlan;

// Entrance and garden halls, screens, cloakroom and retiring room.
eastWest(-10, -8.16, -1.25, [[-6.18,1.86]]);
eastWest(-10, 1.33, 10, [[5.55,2.64]]);
eastWest(-5.93, 1.33, 13, [[5.55,2.64]]);
eastWest(5.93, 1.33, 13, [[5.97,1.91]]);
northSouth(-1.25, -10, 10, [[0,2.64]]);
northSouth(1.33, -20.8, 10, [[-11.35,1.62], [-7.98,1.28], [0,3.25], [7.84,1.04]]);
eastWest(10, -8.16, -1.25, [[-6.22,1.9]]);
eastWest(10, 1.33, 10, [[5.38,1.72]]);
eastWest(-5.4, -1.25, 1.33, [[0,1.75]], 0.24);
eastWest(5.4, -1.25, 1.33, [[0,1.75]], 0.24);
northSouth(9.65, 5.93, 10, [[6.99,0.93]], 0.23);
eastWest(7.93, 9.65, 11.605, [], 0.17);

// Library, archive, northern service rooms and guest suite.
eastWest(-20.8, 1.33, 10);
eastWest(-28, -9, 10, [[-5.37,1.19], [0,1.99], [5.97,1.15]], 0.55);
northSouth(1.33, -34.04, -20.8, [[-30.26,1.04], [-24.15,1.34]]);
northSouth(-1.25, -34.04, -10, [[-30.93,1.46], [-27.01,1.03], [-22.94,1.14], [-14.25,1.13]]);
eastWest(-20.8, -9, -1.25, [[-5.93,1.16]]);
eastWest(-34.04, -12, 34, [[-9.75,1.19], [0,1.74], [6.44,1.13], [12.78,1.34], [19.25,1.17], [25.05,1.19], [31.71,1.17]]);
northSouth(10, -34.04, -28, [[-31.25,1.14]]);
northSouth(21.55, -34.04, -28);
northSouth(29.78, -34.04, -28);
eastWest(-36.18, -12, 34, [[-8,1.22], [-1.63,1.16], [2.75,1.1], [11.65,1.38], [16.31,1.2], [26.5,1.14]]);
northSouth(-3.32, -42, -36.18, [[-39.18,1.14]]);
northSouth(0.68, -42, -36.18);
northSouth(4.79, -42, -36.18);
northSouth(13.05, -42, -36.18);
northSouth(24.95, -42, -36.18);
northSouth(28.82, -42, -38.06, [[-39.24,1.04]], 0.24);
eastWest(-38.06, 24.95, 28.94, [], 0.24);
northSouth(15.54, -34.04, -28, [[-31.6,1.24]], 0.3);
northSouth(26.49, -34.04, -28, [[-31.55,1.03]], 0.22);
eastWest(-31.64, -12, -7.18, [], 0.34);
northSouth(-7.35, -34.04, -31.64, [[-32.67,1.02]], 0.34);
eastWest(-24.88, -9, -6.17, [], 0.32);
northSouth(-6.33, -28, -24.88, [[-26.35,1.02]], 0.28);

// South range, the Count’s apartments and the kitchen route.
northSouth(-1.25, 10, 34, [[13.6,1.25], [23.95,1.21], [31.51,1.26]]);
northSouth(1.33, 10, 34, [[15.57,1.22], [24.07,1.28]]);
eastWest(17.2, -9, -1.25, [[-6.11,1.85]]);
eastWest(21.35, 1.33, 10, [[7.71,1.17]]);
eastWest(28, -9, 10, [[0,1.93], [3.43,1.39], [7.76,1.08]], 0.56);
northSouth(5.57, 28, 34.04, [[31.11,1.18]]);
northSouth(5.57, 21.35, 28);
northSouth(8.49, 28, 34.04, [[32.74,1.0]], 0.26);
eastWest(17.02, 1.33, 10, [[5.47,1.21]], 0.29);
northSouth(-6.44, 28, 38.65, [[29.93,2.03], [35.25,1.05]]);
eastWest(31.7, -12, -6.44, [[-8.14,1.09]]);
eastWest(34, -6.44, 1.33, [[-4.82,1.05]]);
northSouth(0.64, 34, 42, [[35.1,1]]);
eastWest(38.43, -8.52, 0.64, [[-3.09,1.06], [-0.07,0.95]], 0.26);
northSouth(-8.52, 38.285, 42, [], 0.29);
northSouth(-2.32, 38.43, 42, [], 0.26);
eastWest(36.18, 0.64, 34, [[11.71,1.32], [16.39,1.22], [25.5,1.55], [31.81,1.04]]);
eastWest(34.04, 1.11, 34, [[3.51,1.41], [12.4,1.27], [19.31,1.01], [25.14,1.12], [31.9,1.06]]);
northSouth(4.79, 36.18, 42);
northSouth(13.05, 36.18, 42);
northSouth(10, 28, 34.04);
northSouth(17.71, 28, 34.04);
northSouth(21.77, 28, 34.04);
northSouth(29.78, 28, 34.04);
northSouth(21.28, 36.18, 42, [[39.3,1.16]]);
northSouth(4.79, 34.04, 36.18, [[35.18,1.13]], 0.29);
northSouth(29.74, 36.18, 42, [], 0.34);
northSouth(-2.18, 34, 38.43, [[35.34,1.01]], 0.24);
eastWest(38.43, -12, -8.52, [[-9.82,0.91]], 0.25);

// A small circular clearance lets a walker turn through the narrower
// service doors without catching on the projecting corners of the jambs.
export function canWalkPalace(x,z,plan=groundPlan) {
  const e=-11-z, s=Math.abs(x), radius=.23;
  if(s>42 || (s<=10 ? e< -12 || e>13 : s<28 ? e< -9 || e>10 : e< -12 || e>(plan.eastLimit??34))) return false;
  if(plan===groundPlan && !clearLibraryFoot(x,z)) return false;
  if(plan.upper && inWell(e,x) && !galleryStep(x,z,galleryHeight)) return false;
  for(const [a,b,c,d] of plan.walls) {
    if(e<a-radius || e>c+radius || x<b-radius || x>d+radius) continue;
    const de=Math.max(0,a-e,e-c), ds=Math.max(0,b-x,x-d);
    if(de*de+ds*ds<radius*radius) return false;
  }
  for(const [a,b,c,d] of (plan.furniture??(plan.upper?firstFurniture:groundFurniture))) {
    if(e<a-radius || e>c+radius || x<b-radius || x>d+radius) continue;
    if(Math.hypot(Math.max(a-e,0,e-c),Math.max(b-x,0,x-d))<radius) return false;
  }
  for(const [a,b] of plan.columns) if(Math.hypot(e-a,x-b)<.44+radius) return false;
  return true;
}
