// Scheme D. All dimensions are in metres on the south side of the garden
// axis. The same section and edges serve the north wing, map and both tiers.
import {palaceFloor} from './palaceThresholds.js';
export const loggiaDoors=[[-12,-50.48,'W',1.48],[-12,50.48,'W',1.48]];
// The stone return now takes the room-side doors straight out to the deck.
export const balconyDoors=loggiaDoors.map(([,x,...rest])=>[-13,x,...rest]);
export const balconyBounds={inner:52.5,outer:65.5,back:2,front:6.5,returnEdge:49,returnFront:4.5};
// Centre, depth coordinate, width and depth in the reflected wing frame.
export const balconyFurniture=[
  [59,2.89,2.08,.57], // settee
  [60.68,3,.68,.68], // guéridon
  [64.35,5.22,.68,.68] // stone vase
];
// A reading group against the south façade. Preserve the full promenade.
export const readingGroup=[[55.2,2.93,.66,.64],[56.05,2.93,.61,.61],[56.9,2.93,.66,.64]];
const southFurniture=[...balconyFurniture,...readingGroup];
export const balconyLayout=side=>side>0?southFurniture:balconyFurniture;
export const balconyColumns=[53,53.78,57.2,60.8,64.22,65];
export const loggiaBounds={inner:90,outer:112,back:39,front:45,opening:7};
const {inner,outer,back,front,opening}=loggiaBounds;
export const loggiaStair={top:front,foot:50,steps:14,lower:20.72,axis:(inner+outer)/2,half:opening/2};
const {top,foot,lower,axis,half}=loggiaStair;
// The first three spans extend the balcony's outer wall. Nine radial
// spans then sweep through a quadrant, meeting the tower squarely.
export const arcadeBays=12,arcadeEnd=132;
export const summerTower={x:140,z:78,apothem:8,eaves:19.4,crown:24.8};
const straight=3,halfWidth=2.5,centre=outer-halfWidth;
const radius=arcadeEnd-centre,bend=summerTower.z-radius;
export function arcadePoint(u,r=0) {
  const bay=u*arcadeBays,offset=r*halfWidth;
  if(bay<=straight)return [centre-offset,front+(bend-front)*bay/straight];
  const angle=(bay-straight)*Math.PI/(2*(arcadeBays-straight));
  return [arcadeEnd-(radius+offset)*Math.cos(angle),bend+(radius+offset)*Math.sin(angle)];
}
const edge=side=>Array.from({length:arcadeBays*3+1},(_,i)=>arcadePoint(i/(3*arcadeBays),side));
export const arcadeOutline=[...edge(-1),...edge(1).reverse()];
// Roof heights are measured from the palace floor. Each section gives the
// distance to a flat, so every hip meets the corresponding clipped corner.
export const summerOctagon=Array.from({length:8},(_,i)=>{
  const {x,z,apothem}=summerTower;
  const a=Math.PI*(.125+.25*i),r=apothem/Math.cos(Math.PI/8);
  return [x+r*Math.cos(a),z+r*Math.sin(a)];
});
export const ionicBays=[back+.56,front-.56],outerBays=[back+.56,front];
const left=axis-half,right=axis+half,returnEdge=centre-halfWidth;
export const returnBays=[[inner+.56,left-.52],[right+.52,returnEdge]];
export const loggiaPiers=[[inner+.56,back+.56],[outer,back+.56],[outer,front]];
export const loggiaPairs=[[(inner+.56+left-.52)/2,front-.56,false]];
for(const [a,b] of returnBays) {
  loggiaPiers.push([a,front-.56],[b,b===returnEdge?front:front-.56]);
}
export function loggiaPlantingClear(x,z,r=0) {
  const a=Math.abs(x);
  const clear=(l,n,h,f)=>Math.hypot(Math.max(l-a,0,a-h),Math.max(n-z,0,z-f))>r+.45;
  return clear(52.5,2,65.5,6.5) && clear(49,2,52.5,4.5) && clear(inner,back,outer,front) &&
    clear(axis-half,top,axis+half,foot) && clear(returnEdge,front,arcadeEnd,summerTower.z+halfWidth) &&
    clear(arcadeEnd,summerTower.z-8,summerTower.x+8,summerTower.z+8);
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
  for(const [a,b] of [[inner,left],[right,returnEdge]])block(a,b,front-.34,front);
  for(const x of [left,right])block(x-.19,x+.19,top,foot-.22);
  block(outer-.3,outer,back,front);
  // Shared radial piers. Keep these rects small enough for route sampling.
  for(let j=1;j<=arcadeBays;j++)for(const side of [-1,1]){
    const [x,z]=arcadePoint(j/arcadeBays,side);
    block(x-.36,x+.36,z-.36,z+.36);
  }
  // The octagon is an exterior shell. Follow the clipped corners, rather
  // than blocking the entire bounding square.
  for(let j=0;j<16;j++){
    const dz=Math.max(Math.abs(j-7.5)-8*(Math.SQRT2-1),0);
    const z=summerTower.z-8+j;
    block(arcadeEnd+dz,summerTower.x+8-dz,z,z+1);
  }
}
// Signed distance from the centre of the gallery. Both levels follow
// the same section, including the straight lead out of the balcony.
function offsetAt(a,z) {
  return z<=bend ? centre-a : Math.hypot(arcadeEnd-a,z-bend)-radius;
}
export function loggiaHeight(x,z) {
  const a=Math.abs(x);
  if(a<inner || a>arcadeEnd || z<back || z>summerTower.z+halfWidth)return;
  if(z<=top && a<=outer)return palaceFloor;
  if(z<=foot && Math.abs(a-axis)<=half)return palaceFloor+(lower-palaceFloor)*(z-top)/(foot-top);
  if(z>=front && Math.abs(offsetAt(a,z))<=halfWidth)return palaceFloor;
}

// Undefined delegates to the house. The two raised walks are reached at
// first-floor level only. The octagons remain closed until fitted out.
export function upperLoggia(x,z) {
  const a=Math.abs(x);
  if(z<-.09)return;
  if(z<3.42 && Math.abs(a-50.48)<.48) return true;
  if(a>=49 && a<=66 && z>=2 && z<=7.5){
    // The folded leaves project .78 m beyond the oriel. Allow the
    // full return beyond them, with clearance for the rail at the elbow.
    if(a>49.61 && a<53.5 && z>2.59 && z<3.89)
      return z>3.02 || Math.abs(a-50.48)<.44 || a>51.74;
    return a>53.12 && a<64.88 && z>2.59 && z<5.82 &&
      !balconyLayout(x).some(([u,v,w,d])=>Math.abs(a-u)<w/2+.23 && Math.abs(z-v)<d/2+.23);
  }
  if(a<inner-1 || a>arcadeEnd+1 || z<back-.7 || z>summerTower.z+halfWidth+1)return;
  if(z<back+.68 && Math.abs(a-axis)<.91)return true;
  if(z<back)return;
  if(z>=front-.62)return a<arcadeEnd-.34 && Math.abs(offsetAt(a,z))<halfWidth-.78;
  return a>inner+.61 && a<outer-.61 && z>back+.62;
}

// The ground-floor rails follow the same circular offsets as the masonry.
export function arcadeBlocked(x,z){
  const a=Math.abs(x);
  if(a<returnEdge-.46 || a>arcadeEnd || z<front || z>summerTower.z+halfWidth+.46)return false;
  return Math.abs(Math.abs(offsetAt(a,z))-halfWidth)<.46;
}
