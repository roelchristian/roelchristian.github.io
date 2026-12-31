// Metres south and west of the house. The lower sounding sits 30 m
// south of the midpoint. The upstream reach shelves into a reed bed.
export const longIndex=7, spill=54.25;
export const keeper=[1858,-313,5.4,3.8];
// Independent bank offsets in metres. The far bank opens into two
// sheltered bays, the near point projects obliquely across the narrows.
// Sample once at metre intervals for the terrain and collision queries.
const offsets=[
  [1760,0,0],[1773,-2,2],[1784,2,-1],[1797,-6,-1],[1811,-2,-2],
  [1822,1,2],[1837,-5,0],[1844,-3,-1],[1860,1,0],[1875,-5,3],
  [1886,-1,1],[1899,3,5],[1910,-3,3],[1917,-1,-1],[1926,-5,-4],
  [1939,2,-6],[1956,-7,-2],[1971,-3,1],[1986,6,-7],[1992,4,-6],
  [2011,-4,5],[2020,-3,4],[2034,4,-2],[2046,-4,2],[2060,0,0]
];
const profiles=Array.from({length:301},(_,i)=>{
  const x=1760+i,t=(x-1910)/150;
  const j=Math.max(1,offsets.findIndex(row=>row[0]>=x));
  const a=offsets[j-1],b=offsets[j],u=(x-a[0])/(b[0]-a[0]),f=u*u*(3-2*u);
  const left=a[1]+f*(b[1]-a[1]),right=a[2]+f*(b[2]-a[2]);
  return [-371+32*t+15*Math.sin(4.7*t)+(left+right)/2,
    28+4*Math.sin(8*t+2.4)+1.3*Math.cos(17*t)-21.4*Math.exp(-(((t-.05)/.113)**2))+(right-left)/2];
});
// One texel per surveyed metre. Store centre and half-width in fixed
// point so the shader can interpolate the same two profiles
// as the terrain, including on devices without float texture filtering.
export function longProfile() {
  const bytes=new Uint8Array(4*profiles.length);
  profiles.forEach(([z,w],i)=>{
    const c=Math.round((z+480)*256),r=Math.round(w*256);
    bytes.set([c>>8,c&255,r>>8,r&255],4*i);
  });
  return bytes;
}
function profile(x,k) {
  const t=Math.max(0,Math.min(300,x-1760)),i=Math.min(299,Math.floor(t));
  return profiles[i][k]+(t-i)*(profiles[i+1][k]-profiles[i][k]);
}
export const spine=x=>profile(x,0);
const half=x=>profile(x,1);
export function section(x,levelFraction=1) {
  const u=(x-1940)/150;
  // Invert the longitudinal warp without cancellation at the deepest point.
  const s=2*u/(1+Math.sqrt(Math.max(0,1-.8*u)));
  return [spine(x),half(x)*Math.sqrt(Math.max(0,levelFraction-s*s))];
}
export function longRadius(x,z) {
  const u=(x-1940)/150;
  if(u>1.2 || u< -1.6 || z< -480 || z> -255) return 5;
  return Math.hypot(2*u/(1+Math.sqrt(1-.8*u)),(z-spine(x))/half(x));
}
export function longOutline(size,scale) {
  return Array.from({length:240},(_,j)=>{
    const t=j*Math.PI/120,u=size*Math.cos(t)*(1-(scale-1)*.91*Math.cos(t)**6),x=1940+150*u-30*u*u;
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
