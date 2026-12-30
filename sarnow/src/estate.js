// Metres from the centre of the garden front. +x south, +z west.
// Zero height is the ordinary water level (348 m above sea level).
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=t=>t*t*(3-2*t);
export const fall=(a,b,x)=>smooth(clamp((x-a)/(b-a),0,1));

// Trace of the two millponds and the wooded island, plate XVII.
const trace=points=>points.map(([u,v])=>[(v-426)*1.18,322+(516-u)*1.18]);
export const lake=trace([[487,152],[503,178],[497,249],[505,284],[526,301],
  [530,340],[505,364],[532,398],[515,419],[517,448],[464,504],[439,511],
  [456,540],[443,580],[403,639],[378,649],[342,728],[332,646],[306,621],
  [318,565],[369,517],[328,524],[292,499],[313,475],[296,440],[266,424],
  [271,378],[222,340],[271,344],[287,316],[346,262],[386,208],[410,213],[469,148]]);
export const island=trace([[365,385],[375,352],[422,319],[429,304],[447,302],[442,327],[449,349],[397,376]]);
function signedDistance(x,z,shape) {
  let inside=false, best=Infinity;
  let [a,b]=shape.at(-1);
  for(const [c,d] of shape) {
    const dx=c-a,dz=d-b;
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
    best=Math.min(best,(x-a-t*dx)**2+(z-b-t*dz)**2);
    if((b>z)!==(d>z) && x<a+dx*(z-b)/dz) inside=!inside;
    a=c;b=d;
  }
  return (inside?-1:1)*Math.sqrt(best);
}
export function shore(x,z) {
  return signedDistance(x,z,lake)+1.43*Math.sin(x*.24+z*.11)+1.84*Math.sin(z*.19-x*.15);
}
export function terrain(x,z) {
  const rough=Math.sin(x*.023)*Math.sin(z*.034)+.46*Math.cos(z*.08+x*.051);
  const rim=fall(145,400,Math.max(Math.abs(x),-z,z-425));
  const park=20.72+1.28*(1-fall(-3,13,z))+rim*(23+rough*9)
    +fall(84,177,Math.max(Math.abs(x),z,-z))*rough*1.64;
  if(z<120) return park;
  const d=shore(x,z);
  if(d<0) return Math.max(-3,d*.25,Math.min(4.6,-signedDistance(x,z,island)*.24));
  return Math.min(park,.14*d+fall(0,160,d)*(2.8+rough*1.65));
}
export function ground(x,z) {
  if(Math.abs(x)<42 && z>=0 && z<10.1) return 22;
  if(Math.abs(x)<6.45 && z>=10.1 && z<13.5) return 22-(z-10.1)*1.28/3.4;
  if(Math.abs(x)<3.2 && z<-24.5 && z>-27.32) return 22+(z+27.32)*.36;
  if(onPier(x,z)) return .94;
  return terrain(x,z);
}
const onPier=(x,z)=>Math.abs(x+9)<1.64 && z>=312 && z<343;
const walls=[
  [-28,28,-22,0],[-10,10,-24.5,2.5],[28,42,-46,2],[-42,-28,-46,2],
  [22,28,-36.5,-25.5],[-2.99,-1.7,-25.89,-24.5],[1.7,2.99,-25.89,-24.5],[-42,-6.53,9.56,10.1],[6.53,42,9.56,10.1],
  [-62,-48,16,81],[-37,-25,299,320]
];
export const trees=[];
export function canStand(x,z) {
  if(Math.abs(x)>410 || z>802 || z< -144) return false;
  if(onPier(x,z)) return true;
  if(z>200 && shore(x,z)<2.4) return false;
  if(Math.hypot(x,z-51)<5.6 || Math.hypot(x,(z+46)*1.31)<7.3) return false;
  for(const [x0,x1,z0,z1] of walls)
    if(x>x0-.38&&x<x1+.38&&z>z0-.38&&z<z1+.38) return false;
  for(const [a,b,r] of trees) if(Math.abs(x-a)<r && (x-a)**2+(z-b)**2<r*r) return false;
  return true;
}
export const views=[
  {label:'Parterre',x:-12,z:76,yaw:.15,pitch:.121},
  {label:'Court',x:0,z:-73,yaw:Math.PI,pitch:.166},
  {label:'Terrace',x:0,z:7.2,yaw:Math.PI+.14,pitch:-.105},
  {label:'Landing',x:-9,z:335,yaw:Math.PI+.65,pitch:.001},
  {label:'Survey',x:-337,z:223,y:263,yaw:1.55,pitch:-.656}
];
