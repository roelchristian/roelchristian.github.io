import {extendPlan,extensionFurniture} from './stateApartments.js';
import {palaceLights} from './palaceSash.js';
import {outerDoors,upperGalleryDoors,galleryOpening} from './palaceThresholds.js';
import {inWell,galleryStep,galleryHeight,clearLibraryFoot} from './libraryGallery.js';
import {northGround,northFirst} from './northWing.js';
import {greatSaloonFurniture} from './greatSaloon.js';
import {centralFurniture} from './centralRooms.js';
import {upperHallFurniture} from './upperHall.js';
import {southGround,southFirst} from './southWing.js';
import {furniture} from './library.js';
import {hallFurniture} from './halls.js';
import {salonFurniture} from './salons.js';

export const groundFurniture=[...furniture,...hallFurniture,...salonFurniture,...southGround,...northGround,...extensionFurniture(false)];
export const firstFurniture=[...southFirst,...greatSaloonFurniture,...upperHallFurniture,...centralFurniture,...northFirst,...extensionFurniture(true)];

// Plates XXXI and XXXII. Metres east and south of the centre of the cross passage.
// World x is south, world z is -11 - east. Keep the survey coordinates
// here so the plans, joinery and movement all use the same openings.
export const columns=[[3.34,-4.72],[10.67,-4.72],[3.34,4.72],[10.67,4.72]];

export {outerDoors};

// The masonry thins above the principal cornice of the ground floor.
// The two levels share the exterior survey and have independent partitions.
export function floorPlan(upper) {
  const walls=[], openings=[], windows=palaceLights(upper);
  const t=upper?.71:.84;
  walls.push([-12,t-13,t-12,13-t],[13-t,t-13,13,13-t]);
  for(const r of [-1,1]) {
    function strip(e,s,u,v) {
      walls.push(r<0?[e,-v,u,-s]:[e,s,u,v]);
    }
    strip(-12,13-t,t-9,13);
    strip(10-t,13-t,13,13);
    strip(-9,13,t-9,48);
    strip(10-t,13,10,48);
    strip(-12,48,t-9,48+t);
    strip(10-t,48,49,48+t);
    strip(-12,48+t,t-12,62-t);
    strip(49-t,48+t,49,62-t);
    strip(-12,62-t,49,62);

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

  return {walls,openings,windows,columns,outerDoors:upper?upperGalleryDoors:outerDoors,
    outerWallCount,eastWest,northSouth,thickness:t,upper};
}

export const groundPlan=floorPlan(false);
export const {walls,openings,windows,outerWallCount}=groundPlan;
const {eastWest,northSouth}=groundPlan;

// Entrance and garden halls, screens, cloakroom and retiring room.
eastWest(-10, -12, -1.25, [[-6.18, 1.86]]);
eastWest(-10, 1.33, 13, [[5.55, 2.64]]);
eastWest(-5.93, 1.33, 13, [[5.55, 2.64]]);
eastWest(5.93, 1.33, 13, [[5.97, 1.91]]);
northSouth(-1.25, -10, 10, [[0, 2.64]]);
northSouth(1.33, -20.8, 10, [[-11.35, 1.62], [-7.98, 1.28], [0, 3.25], [7.84, 1.04]]);
eastWest(10, -12, -1.25, [[-6.22, 1.9]]);
eastWest(10, 1.33, 13, [[5.38, 1.72]]);
eastWest(-5.4, -1.25, 1.33, [[0, 1.75]], 0.24);
eastWest(5.4, -1.25, 1.33, [[0, 1.75]], 0.24);
northSouth(9.65, 5.93, 10, [[6.99, 0.93]], 0.23);
eastWest(7.93, 9.65, 11.605, [], 0.17);

// Library, archive, northern service rooms and guest suite.
eastWest(-20.8, 1.33, 10);
eastWest(-48, -9, 10, [[-5.37, 1.19], [0, 1.99], [5.97, 1.15]], 0.55);
northSouth(1.33, -54.04, -48, [[-50.26, 1.04]]);
northSouth(1.33, -28, -20.8, [[-24.15, 1.34]]);
northSouth(-1.25, -54.04, -48, [[-50.93, 1.46]]);
northSouth(-1.25, -28, -10, [[-27.01, 1.03], [-22.94, 1.14], [-14.25, 1.13]]);
eastWest(-20.8, -9, -1.25, [[-5.93, 1.16]]);
eastWest(-54.04, -12, 34, [[-9.75, 1.19], [0, 1.74], [6.44, 1.13], [12.78, 1.34], [19.25, 1.17], [25.05, 1.19], [31.71, 1.17]]);
northSouth(10, -54.04, -48, [[-51.25, 1.14]]);
northSouth(21.55, -54.04, -48);
northSouth(29.78, -54.04, -48);
eastWest(-56.18, -12, 34, [[-8, 1.22], [-1.63, 1.16], [2.75, 1.1], [11.65, 1.38], [16.31, 1.2], [26.5, 1.14]]);
northSouth(-3.32, -62, -56.18, [[-59.18, 1.14]]);
northSouth(0.68, -62, -56.18);
northSouth(4.79, -62, -56.18);
northSouth(13.05, -62, -56.18);
northSouth(24.95, -62, -56.18);
northSouth(28.82, -62, -58.06, [[-59.24, 1.04]], 0.24);
eastWest(-58.06, 24.95, 28.94, [], 0.24);
northSouth(15.54, -54.04, -48, [[-51.6, 1.24]], 0.3);
northSouth(26.49, -54.04, -48, [[-51.55, 1.03]], 0.22);
eastWest(-51.64, -12, -7.18, [], 0.34);
northSouth(-7.35, -54.04, -51.64, [[-52.67, 1.02]], 0.34);
eastWest(-24.88, -9, -6.17, [], 0.32);
northSouth(-6.33, -28, -24.88, [[-26.35, 1.02]], 0.28);

// South range, the Count’s apartments and the kitchen route.
northSouth(-1.25, 10, 28, [[13.6, 1.25], [23.95, 1.21]]);
northSouth(-1.25, 48, 54, [[51.51, 1.26]]);
northSouth(1.33, 10, 28, [[15.57, 1.22], [24.07, 1.28]]);
northSouth(1.33, 48, 54, []);
eastWest(17.2, -9, -1.25, [[-6.11, 1.85]]);
eastWest(21.35, 1.33, 10, [[7.71, 1.17]]);
eastWest(48, -9, 10, [[0, 1.93], [3.43, 1.39], [7.76, 1.08]], 0.56);
northSouth(5.57, 48, 54.04, [[51.11, 1.18]]);
northSouth(5.57, 21.35, 28);
northSouth(8.49, 48, 54.04, [[52.74, 1.0]], 0.26);
eastWest(17.02, 1.33, 10, [[5.47, 1.21]], 0.29);
northSouth(-6.44, 48, 58.65, [[49.93, 2.03], [55.25, 1.05]]);
eastWest(51.7, -12, -6.44, [[-8.14, 1.09]]);
eastWest(54, -6.44, 1.33, [[-4.82, 1.05]]);
northSouth(0.64, 54, 62, [[55.1, 1]]);
eastWest(58.43, -8.52, 0.64, [[-3.09, 1.06], [-0.07, 0.95]], 0.26);
northSouth(-8.52, 58.285, 62, [], 0.29);
northSouth(-2.32, 58.43, 62, [], 0.26);
eastWest(56.18, 0.64, 34, [[2.79, 1.42], [11.71, 1.32], [16.39, 1.22], [25.5, 1.55], [31.81, 1.04]]);
eastWest(54.04, 1.11, 34, [[3.51, 1.41], [12.4, 1.27], [19.31, 1.01], [25.14, 1.12], [31.9, 1.06]]);
northSouth(4.79, 56.18, 62);
northSouth(13.05, 56.18, 62);
northSouth(10, 48, 54.04);
northSouth(17.71, 48, 54.04);
northSouth(21.77, 48, 54.04);
northSouth(29.78, 48, 54.04);
northSouth(21.28, 56.18, 62, [[59.3, 1.16]]);
northSouth(4.79, 54.04, 56.18, [[55.18, 1.13]], 0.29);
northSouth(29.74, 56.18, 62, [], 0.34);
northSouth(-2.18, 54, 58.43, [[55.34, 1.01]], 0.24);
eastWest(58.43, -12, -8.52, [[-9.82, 0.91]], 0.25);

extendPlan(groundPlan);

// A small circular clearance lets a walker turn through the narrower
// service doors without catching on the projecting corners of the jambs.
let saloonTree=false;
export function setSaloonTree(present) {saloonTree=present;}
// Index immutable walls and footprints only when a storey is visited.
// A walk then checks the local four-metre cell rather than every chair.
const walkCells=new WeakMap(),empty=[],radius=.23;
function nearby(plan,e,s) {
  let cells=walkCells.get(plan);
  const tile=n=>Math.floor(n/4);
  if(!cells) {
    walkCells.set(plan,cells=new Map());
    for(const list of [plan.walls,plan.furniture??(plan.upper?firstFurniture:groundFurniture)]) {
      for(const rect of list) {
        const [l,t,r,b]=rect;
        for(let j=tile(t-radius);j<=tile(b+radius);j++) for(let i=tile(l-radius);i<=tile(r+radius);i++) {
          const key=i+j*32;
          if(!cells.has(key)) cells.set(key,[]);
          cells.get(key).push(rect);
        }
      }
    }
  }
  return cells.get(tile(e)+tile(s)*32)??empty;
}
export function canWalkPalace(x,z,plan=groundPlan) {
  if(saloonTree && plan.upper && Math.hypot(x-1.84,z+2.12)<1.04) return false;
  const e=-11-z, s=Math.abs(x);
  if((plan===groundPlan || plan.outerDoors===upperGalleryDoors) && galleryOpening(s,e,plan.upper)) return true;
  if(s>62 || (s<=13 ? e< -12 || e>13 : s<48 ? e< -9 || e>10 : e< -12 || e>(plan.eastLimit??49))) return false;
  if(plan===groundPlan && !clearLibraryFoot(x,z)) return false;
  if(plan.upper && inWell(e,x) && !galleryStep(x,z,galleryHeight)) return false;
  for(const [a,b,c,d] of nearby(plan,e,x)) {
    if(e<a-radius || e>c+radius || x<b-radius || x>d+radius) continue;
    const de=Math.max(0,a-e,e-c), ds=Math.max(0,b-x,x-d);
    if(de*de+ds*ds<radius*radius) return false;
  }
  for(const [a,b] of plan.columns) if(Math.hypot(e-a,x-b)<.44+radius) return false;
  return true;
}
