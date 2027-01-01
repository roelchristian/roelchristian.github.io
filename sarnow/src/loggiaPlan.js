// Scheme II. All dimensions are in metres on the south side of the garden
// axis. The same section and edges serve the north wing, map and both tiers.
import {palaceFloor} from './palaceThresholds.js';
export const loggiaDoors=[[-12,-50.48,'W',1.48],[-12,50.48,'W',1.48]];
// The stone return now takes the room-side doors straight out to the deck.
export const balconyDoors=loggiaDoors.map(([,x,...rest])=>[-13,x,...rest]);
export const balconyBounds={inner:52.5,outer:65.5,back:2,front:6.5,returnEdge:49,returnFront:4.5};
export const balconyColumns=[53,53.78,57.2,60.8,64.22,65];
export const loggiaBounds={inner:89,outer:113,back:39,front:59,opening:10};
const {inner,outer,back,front,opening}=loggiaBounds;
export const loggiaStair={top:front,foot:64,steps:14,lower:20.72,axis:(inner+outer)/2,half:opening/2};
const {top,foot,lower,axis,half}=loggiaStair;
export const arcadeBays=7,arcadeEnd=132;
// The first span matches the open side of the loggia. The last one meets
// a flat of the octagon at a right angle. r is -1 and 1 at the two rails.
export const arcadePoint=(u,r=0)=>[outer+(arcadeEnd-outer)*u,49+15*(2*u-u*u)+r*(6.4-2.4*u)];
const edge=side=>Array.from({length:arcadeBays*3+1},(_,i)=>arcadePoint(i/(3*arcadeBays),side));
export const arcadeOutline=[...edge(-1),...edge(1).reverse()];
// Roof heights are measured from the palace floor. Each section gives the
// distance to a flat, so every hip meets the corresponding clipped corner.
export const summerTower={x:140,z:64,apothem:8,eaves:19.4,crown:24.8};
export const summerOctagon=Array.from({length:8},(_,i)=>{
  const {x,z,apothem}=summerTower;
  const a=Math.PI*(.125+.25*i),r=apothem/Math.cos(Math.PI/8);
  return [x+r*Math.cos(a),z+r*Math.sin(a)];
});
export const ionicBays=[39.56,44.3,46.8,51.2,53.7,58.44];
export const outerBays=[39.56,42.6,46.6,51.4,55.4,58.44];
const left=axis-half,right=axis+half;
export const returnBays=[[inner+.56,left-.52],[right+.52,outer-.56]];
export const loggiaPiers=[],loggiaPairs=[];
for(const [a,b] of returnBays) {
  for(const x of [a,b]) loggiaPiers.push([x,front-.56]);
  loggiaPairs.push([(a+b)/2,front-.56,false]);
}
for(const [x,bays] of [[inner+.56,ionicBays],[outer-.56,outerBays]]){
  loggiaPiers.push([x,bays[0]]);
  for(const z of bays.slice(1,-1))loggiaPairs.push([x,z,true]);
}
// Leave the through walk and the pavilion doorway clear on both levels.
for(const x of [left-.52,right+.52])for(const z of [44.3,53.7])loggiaPiers.push([x,z]);
export function loggiaPlantingClear(x,z,r=0) {
  const a=Math.abs(x);
  const clear=(l,n,h,f)=>Math.hypot(Math.max(l-a,0,a-h),Math.max(n-z,0,z-f))>r+.45;
  return clear(52.5,2,65.5,6.5) && clear(49,2,52.5,4.5) && clear(inner,back,outer,front) &&
    clear(axis-half,top,axis+half,foot) && clear(outer,42,arcadeEnd,69) && clear(132,56,148,72);
}
export const loggiaWalls=[];
for(const sign of [-1,1]) {
  function block(a,b,c,d) {
    loggiaWalls.push(sign>0?[a,b,c,d]:[-b,-a,c,d]);
  }
  for(const x of balconyColumns) block(x-.27,x+.27,5.9,6.44);
  for(const [x,z] of loggiaPiers)block(x-.56,x+.56,z-.56,z+.56);
  for(const [x,z,along] of loggiaPairs){
    const w=along?.33:.69,d=along?.69:.33;
    block(x-w,x+w,z-d,z+d);
  }
  for(const [a,b] of [[inner,left],[right,outer]])block(a,b,front-.34,front);
  for(const x of [left,right])block(x-.19,x+.19,top,foot-.22);
  block(inner,inner+.32,back,40.52);
  block(inner,inner+.32,57.48,front);
  block(inner,inner+1,back,back+.4);
  block(outer-1,outer,back,back+.4);
  block(outer-.3,outer,back,42.6);
  block(outer-.3,outer,55.4,front);
  // Shared radial piers. Keep these rects small enough for route sampling.
  for(let j=1;j<=arcadeBays;j++)for(const side of [-1,1]){
    const [x,z]=arcadePoint(j/arcadeBays,side);
    block(x-.36,x+.36,z-.36,z+.36);
  }
  // The octagon is an exterior shell. Follow the clipped corners, rather
  // than blocking the entire bounding square.
  for(let j=0;j<16;j++){
    const dz=Math.max(Math.abs(j-7.5)-8*(Math.SQRT2-1),0);
    block(132+dz,148-dz,56+j,57+j);
  }
}
function underArcade(a,z,margin=0) {
  const u=(a-outer)/(arcadeEnd-outer);
  return a>=outer && a<=arcadeEnd && Math.abs(z-49-15*(2*u-u*u))<=6.4-2.4*u-margin;
}
export function loggiaHeight(x,z) {
  const a=Math.abs(x);
  if(a<inner || a>arcadeEnd || z<back || z>69)return;
  if(a>outer)return underArcade(a,z)?palaceFloor:undefined;
  if(z<=top)return palaceFloor;
  if(z<=foot && Math.abs(a-axis)<=half)return palaceFloor+(lower-palaceFloor)*(z-top)/(foot-top);
}

// Undefined delegates to the house. The two raised walks are reached at
// first-floor level only. The octagons remain closed until fitted out.
export function upperLoggia(x,z) {
  const a=Math.abs(x);
  if(z<-.09)return;
  if(z<3.42 && Math.abs(a-50.48)<.48) return true;
  if(a>=49 && a<=66 && z>=2 && z<=7.5){
    if(a>49.61 && a<53.5 && z>3.06 && z<3.91)return true;
    return a>53 && a<65 && z>2.59 && z<5.97;
  }
  if(a<inner-1 || a>arcadeEnd+1 || z<back-.7 || z>69)return;
  if(z<back+.68 && Math.abs(a-axis)<.91)return true;
  if(z<back)return;
  if(a>=outer)return a<arcadeEnd-.34 && underArcade(a,z,.78);
  if(a>outer-.61)return Math.abs(z-49)<5.56;
  return a>inner+.61 && z>back+.62 && z<front-.62;
}

// Each stone rail closes the exposed edge of the raised substructure, from
// the loggia to the summer house. The clearance follows the local gradient.
export function arcadeBlocked(x,z){
  const a=Math.abs(x);
  if(a<outer || a>arcadeEnd || z<42 || z>70)return false;
  const u=(a-outer)/(arcadeEnd-outer),d=z-49-15*(2*u-u*u),sign=Math.sign(d);
  const slope=(30*(1-u)-2.4*sign)/(arcadeEnd-outer);
  return Math.abs(Math.abs(d)-(6.4-2.4*u))<.46*Math.hypot(1,slope);
}
