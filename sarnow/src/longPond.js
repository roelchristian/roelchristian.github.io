// Metres south and west of the house. The lower sounding sits 30 m
// south of the midpoint. The upstream reach shelves into a reed bed.
export const longIndex=7, spill=54.25;
export const keeper=[1858,-313,5.4,3.8];
export function spine(x) {
  const t=Math.max(-1,Math.min(1,(x-1910)/150));
  return -371+32*t+15*Math.sin(4.7*t);
}
function half(x) {
  const t=(x-1910)/150;
  return 28+4*Math.sin(8*t+2.4)+1.3*Math.cos(17*t)-21.4*Math.exp(-(((t-.05)/.113)**2));
}
export function section(x) {
  const u=(x-1940)/150;
  // Invert the longitudinal warp without cancellation at the deepest point.
  const s=2*u/(1+Math.sqrt(Math.max(0,1-.8*u)));
  return [spine(x),half(x)*Math.sqrt(Math.max(0,1-s*s))];
}
export function longRadius(x,z) {
  const u=(x-1940)/150;
  if(u>1.2 || u< -1.6 || z< -480 || z> -255) return 5;
  return Math.hypot(2*u/(1+Math.sqrt(1-.8*u)),(z-spine(x))/half(x));
}
export function longOutline(size,scale) {
  return Array.from({length:144},(_,j)=>{
    const t=j*Math.PI/72,u=size*Math.cos(t)*(1-(scale-1)*.91*Math.cos(t)**6),x=1940+150*u-30*u*u;
    return [x,spine(x)+size*Math.sin(t)*half(x)];
  });
}
// Keep the raised causeway level where the lane crosses the old dam.
export function dam(x,z,h) {
  if(x<2050 || x>2104 || z< -429 || z> -276) return h;
  const t=Math.max(0,Math.min(1,(27-Math.abs(x-2077))/22,(z+429)/28,(-276-z)/26));
  return h+(55.06-h)*t*t*(3-2*t);
}
export const skiff=[1844,-374.8,4.3,1.43];
export const onStage=(x,z)=>Math.abs(x-1860)<.92 && z>=-381 && z<=-368;
export const stageY=spill+.54;
// The head ditch and the dry tail of the spillway are local cuts in
// the banks. The dam carries the drive, with the culvert below it.
export function groundworks(x,z,h) {
  if(x>2050 && x<2104) h=dam(x,z,h);
  // A level gravel apron keeps both wheel tracks at the same height
  // where the circuit turns off the through road below the dam.
  if(x>2065 && x<2141 && z> -438 && z< -362) {
    const t=Math.max(0,Math.min(1,(38-Math.hypot(x-2103,z+400))/23));
    return h+(55.36-h)*t*t*(3-2*t);
  }
  if(x<1737 || x>1762 || z< -398 || z> -377) return h;
  const d=Math.abs(z+388+2.3*Math.sin((x-1746)*.22));
  return h-.24*Math.max(0,1-d/1.55)*Math.min(1,(x-1737)/5,(1762-x)/4);
}
