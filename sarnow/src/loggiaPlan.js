// Survey in world coordinates, mirrored about the axis of the garden hall.
// Each terrace starts at the west plane of its end pavilion (z=2).
import {palaceFloor} from './palaceThresholds.js';
export const loggiaDoors=[[-12,-50.48,'W',1.48],[-12,50.48,'W',1.48]];
export const loggiaStair={top:18.25,foot:24.45,steps:16,lower:20.30,axis:53,half:2.6};
const {top,foot,lower,axis,half}=loggiaStair;
export const loggiaPiers=[
  [44.56,2.68],[44.56,16.46],[61.44,2.68],[61.44,16.46],
  [49.28,16.46],[56.72,16.46],
  [44.56,19.45],[49.28,19.45],[56.72,19.45],[61.44,19.45],
  [61.44,6.64],[61.44,9.94],[61.44,13.2]
];
export const ionicBays=[2.68,6.125,9.57,13.015,16.46];
export const loggiaTables=[[48,6.6],[58,8.2]];
export const loggiaTubs=[[47,15.2],[59,15.2]];
// Quiet seats against the side orders; the axial walk remains open.
// [x, z, width across the walk, length along the colonnade]
export const loggiaBenches=[[46.15,10.75,.68,1.94],[59.83,11.75,.68,1.94]];
export const loggiaFurniture=[
  ...loggiaTables.flatMap(([x,z])=>[[x,z,1.78,1.78],...[-1.35,1.35].map(dx=>[x+dx,z,.64,.66])]),
  ...loggiaTubs.map(([x,z])=>[x,z,1,1]),...loggiaBenches
];
// Mature crowns, as well as trunks, must clear the colonnades and stairs.
export function loggiaPlantingClear(x,z,r=0) {
  const a=Math.abs(x);
  const clear=(l,n,h,f)=>Math.hypot(Math.max(l-a,0,a-h),Math.max(n-z,0,z-f))>r+.45;
  return clear(44,2,62,20) && clear(axis-half,top,axis+half,foot);
}
const deckBlocks=[];
export const loggiaWalls=[];
for(const sign of [-1,1]) {
  function block(a,b,c,d) {
    loggiaWalls.push(sign>0?[a,b,c,d]:[-b,-a,c,d]);
  }
  for(const [x,z] of loggiaPiers) block(x-.54,x+.54,z-.54,z+.54);
  for(const z of ionicBays.slice(1,4)) block(44.26,44.86,z-.69,z+.69);
  // The end walks still meet the house at z=4.8.
  block(61.64,62,6.6,20);
  block(44,44.34,9.59,20);
  for(const [a,b] of [[44,49.8],[56.2,62]]) block(a,b,19.68,20);
  for(const a of [49.8,56.2])block(a-.14,a+.14,17,20);
  for(const x of [axis-half,axis+half])block(x-.14,x+.14,top-.36,foot-.2);
  for(const [x,z,w,d] of loggiaFurniture)block(x-w/2,x+w/2,z-d/2,z+d/2);
}
for(const [x,z,w,d] of loggiaFurniture)deckBlocks.push([x,z,w/2+.23,d/2+.23]);

export function loggiaHeight(x,z) {
  const a=Math.abs(x);
  if(a<44 || a>62 || z<2 || z>foot)return;
  if(z<=(a<=49.8 || a>=56.2?20:top))return palaceFloor;
  if(Math.abs(a-axis)<=half)return palaceFloor+(lower-palaceFloor)*(z-top)/(foot-top);
}

// Undefined delegates to the ordinary apartment survey. The doorway
// continues through the deep reveal, with clearance for both casements.
export function upperLoggia(x,z) {
  const a=Math.abs(x);
  if(z<-.09 || a<43 || a>63 || z>21)return;
  if(z<2.42 && Math.abs(a-50.48)<.48)return true;
  if(z<2)return;
  if(a<44.55 || a>61.45 || z<2.4 || z>19.45 || (z>16.45 && a>49.25 && a<56.75))return false;
  return !deckBlocks.some(([u,v,w,d])=>Math.abs(a-u)<w && Math.abs(z-v)<d);
}
