// Survey in world coordinates, mirrored about the axis of the garden hall.
// The gallery's three French lights retain their original masonry reveals.
// The last six metres beyond each wing overlook the new side court.
import {palaceFloor} from './palaceThresholds.js';
export const loggiaDoors=[[-12,-50.48,'W',1.48],[-12,50.48,'W',1.48]];
export const loggiaBounds={inner:44,outer:68,back:2,front:20,recess:17,opening:8.4};
const {inner,outer,back,front,recess,opening}=loggiaBounds;
export const loggiaStair={top:18.25,foot:24.45,steps:16,lower:20.30,axis:(inner+outer)/2,half:3.5};
const {top,foot,lower,axis,half}=loggiaStair;
const left=axis-opening/2,right=axis+opening/2;
export const ionicBays=[2.68,6.125,9.57,13.015,16.46];
export const outerBays=[2.68,6.64,9.94,13.2,16.46];
// Four smaller openings on the two returns flank a recessed central arch.
export const returnBays=[[inner+.56,left-.52],[right+.52,outer-.56]];
export const loggiaPiers=[],loggiaPairs=[];
for(const [a,b] of returnBays) {
  for(const x of [a,b]) for(const z of [recess-.54,front-.55])loggiaPiers.push([x,z]);
  loggiaPairs.push([(a+b)/2,front-.55,false]);
}
for(const z of ionicBays.slice(1,-1))loggiaPairs.push([inner+.56,z,true]);
loggiaPiers.push([inner+.56,back+.68]);
for(const z of outerBays.slice(0,-1))loggiaPiers.push([outer-.56,z]);
// Carry the centre span on the line of the stair cheeks, clear of the
// lateral path from the house to the two garden walks.
for(const x of [left-.52,right+.52])loggiaPiers.push([x,ionicBays[2]]);
export const loggiaTables=[[48,7.2],[64,8.2]];
export const loggiaTubs=[[46.9,14.7],[65.1,14.7]];
// Quiet seats against the side orders; the axial walk remains open.
// [x, z, width across the walk, length along the colonnade]
export const loggiaBenches=[[46.15,10.75,.68,1.94],[65.85,11.75,.68,1.94]];
export const loggiaFurniture=[
  ...loggiaTables.flatMap(([x,z])=>[[x,z,1.78,1.78],...[-1.35,1.35].map(dx=>[x+dx,z,.64,.66])]),
  ...loggiaTubs.map(([x,z])=>[x,z,1,1]),...loggiaBenches
];
// Mature crowns, as well as trunks, must clear the colonnades and stairs.
export function loggiaPlantingClear(x,z,r=0) {
  const a=Math.abs(x);
  const clear=(l,n,h,f)=>Math.hypot(Math.max(l-a,0,a-h),Math.max(n-z,0,z-f))>r+.45;
  return clear(inner,back,outer,front) && clear(axis-half,top,axis+half,foot);
}
const deckBlocks=[];
export const loggiaWalls=[];
for(const sign of [-1,1]) {
  function block(a,b,c,d) {
    loggiaWalls.push(sign>0?[a,b,c,d]:[-b,-a,c,d]);
  }
  for(const [x,z] of loggiaPiers) block(x-.56,x+.56,z-.56,z+.56);
  for(const [x,z,along] of loggiaPairs) {
    const w=along?.32:.69,d=along?.69:.32;
    block(x-w,x+w,z-d,z+d);
  }
  // Keep the end walks open on the historic axis at z=4.8.
  block(outer-.36,outer,6.6,front);
  block(inner,inner+.34,9.59,front);
  block(62,outer,back,back+.48);
  for(const [a,b] of [[inner,left],[right,outer]]) block(a,b,front-.32,front);
  for(const a of [left,right])block(a-.14,a+.14,recess,front);
  for(const x of [axis-half,axis+half])block(x-.14,x+.14,top-.36,foot-.2);
  for(const [x,z,w,d] of loggiaFurniture)block(x-w/2,x+w/2,z-d/2,z+d/2);
}
for(const [x,z,w,d] of loggiaFurniture)deckBlocks.push([x,z,w/2+.23,d/2+.23]);

export function loggiaHeight(x,z) {
  const a=Math.abs(x);
  if(a<inner || a>outer || z<back || z>foot)return;
  if(z<=(a<=left || a>=right?front:top))return palaceFloor;
  if(Math.abs(a-axis)<=half)return palaceFloor+(lower-palaceFloor)*(z-top)/(foot-top);
}

// Undefined delegates to the ordinary apartment survey. The doorway
// continues through the deep reveal, with clearance for both casements.
export function upperLoggia(x,z) {
  const a=Math.abs(x);
  if(z<-.09 || a<inner-1 || a>outer+1 || z>front+1)return;
  if(z<2.69 && Math.abs(a-50.48)<.48)return true;
  if(z<back)return;
  if(a<inner+.68 || a>outer-.68 || z<back+.68 || z>front-.68 ||
      (z>recess-.68 && a>left-.69 && a<right+.69))return false;
  if(z<2.97 && Math.abs(a-50.48)>.48 && Math.abs(a-50.48)<1.04)return false;
  return !deckBlocks.some(([u,v,w,d])=>Math.abs(a-u)<w && Math.abs(z-v)<d);
}
