// Southings and westings, in metres. The inner line follows the ends of
// the strips, rising into the older woods above the farms. The outer line
// takes a separate course along the ridges beyond the valley survey.
export const valleyLimit=3500;
// Conservative central clearance for skipping distant tree queries.
export const clearCentre=1400;
const inner=[
  [-1780,-100],[-1900,-460],[-2140,-720],[-2100,-1130],[-1960,-1410],
  [-1700,-1530],[-1260,-1820],[-1090,-2110],[-740,-2240],[-400,-2160],
  [-95,-2300],[280,-2200],[540,-2050],[820,-2120],[1080,-1970],
  [1310,-2030],[1490,-1810],[1470,-1570],[1690,-1310],[1750,-1050],
  [2130,-720],[2260,-240],[2110,130],[1850,350],[1940,670],
  [1810,920],[1870,1290],[1760,1610],[1830,1930],[1690,2210],
  [1210,2300],[930,2220],[570,1850],[220,1660],[-40,1750],
  [-320,1790],[-630,1960],[-860,2230],[-1200,2180],[-1480,2060],
  [-1810,2250],[-2110,2040],[-2090,1690],[-2210,1350],[-2060,950],
  [-1950,630],[-1910,420]
];
const outer=[
  [-2740,-120],[-2790,-350],[-3130,-605],[-3040,-970],[-3160,-1240],
  [-2890,-1690],[-2590,-1900],[-2330,-2240],[-2040,-2250],[-1800,-2520],
  [-1520,-2850],[-1160,-3050],[-850,-3170],[-510,-3090],[-160,-3240],
  [190,-3200],[485,-2990],[1130,-2790],[1350,-2970],[1660,-2850],
  [1900,-2550],[2360,-2310],[2420,-2030],[2700,-1830],[2620,-1500],
  [2660,-1130],[3110,-920],[3230,-640],[3150,-390],[3250,-110],
  [3030,330],[2760,470],[2610,750],[2760,1050],[2630,1420],
  [2650,1660],[2620,1950],[2750,2370],[2450,2590],[2140,2850],
  [1740,3060],[1490,2980],[1170,3220],[790,3080],[460,2810],
  [190,2640],[-110,2780],[-440,3050],[-690,2960],[-1030,3150],
  [-1400,3190],[-1620,3070],[-2070,3170],[-2410,2950],[-2630,2640],
  [-2890,2510],[-3030,2130],[-2960,1790],[-3160,1380],[-3000,1040],
  [-3070,690],[-2860,510],[-2680,255]
];
// Interpolate the long folds, then break up the verge at two smaller
// scales. Reuse these very vertices for the maps, the turf and the walk.
function trace(stations) {
  const points=[];
  for(let i=0;i<stations.length;i++) {
    const at=k=>stations[(i+k+stations.length)%stations.length];
    const a=at(-1),b=at(0),c=at(1),d=at(2);
    const n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/16);
    for(let j=0;j<n;j++) {
      const t=j/n;
      const [x,z]=[0,1].map(k=>{
        const u=(c[k]-a[k])/2,v=(d[k]-b[k])/2;
        return b[k]+(c[k]-b[k])*t*t*(3-2*t)+t*(1-t)*(u*(1-t)-v*t);
      });
      points.push([x+27*Math.sin(z/53+x/110)+8*Math.cos(z/14-x/26),
        z+31*Math.sin(x/61-z/104)+9*Math.sin(x/16+z/25)]);
    }
  }
  return points;
}
export const treeLine=trace(inner),boundary=trace(outer.map(([x,z])=>[x*1.054,z*1.054]));

// Bucket the segments by westing so a trunk collision needs only a
// handful of ray crossings, even where the wood turns back on itself.
function contour(points) {
  const rows=new Map();
  const segments=points.map(([x,z],i)=>{
    const [u,v]=points[(i+1)%points.length],dx=u-x,dz=v-z;
    const s={x,z,v,dx,dz,len:dx*dx+dz*dz};
    for(let j=Math.floor(Math.min(z,v)/64);j<=Math.floor(Math.max(z,v)/64);j++) {
      if(!rows.has(j)) rows.set(j,[]);
      rows.get(j).push(s);
    }
    return s;
  });
  function contains(x,z) {
    let inside=false;
    for(const s of rows.get(Math.floor(z/64))||[])
      if((s.z>z)!==(s.v>z) && x<s.x+(z-s.z)*s.dx/s.dz) inside=!inside;
    return inside;
  }
  function distance(x,z) {
    let best=Infinity;
    for(const s of segments) {
      const u=x-s.x,v=z-s.z;
      const t=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)/s.len));
      best=Math.min(best,(u-t*s.dx)**2+(v-t*s.dz)**2);
    }
    return Math.sqrt(best);
  }
  return {contains,distance};
}
const verge=contour(treeLine),rim=contour(boundary);
export const insideBoundary=rim.contains;
export const inWoods=(x,z)=>!verge.contains(x,z) && rim.contains(x,z);
// All calls for one frame (including both map captions) share the measurement.
let lastX,lastZ,remaining;
export function toEdge(x,z) {
  if(x!==lastX || z!==lastZ) {
    remaining=rim.distance(x,z)*(rim.contains(x,z)?1:-1);
    lastX=x; lastZ=z;
  }
  return remaining;
}

// A 112 m patch can straddle a bend even when its centre is in a field.
export function woodedPatch(x,z,radius) {
  if(Math.max(Math.abs(x),Math.abs(z))<clearCentre-radius) return false;
  if(verge.contains(x,z)) return verge.distance(x,z)<=radius;
  return rim.contains(x,z) || rim.distance(x,z)<=radius;
}

export function forestMask(size) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const g=canvas.getContext('2d'),k=size/(2*valleyLimit);
  g.setTransform(k,0,0,k,size/2,size/2);
  g.beginPath();
  g.rect(-valleyLimit,-valleyLimit,2*valleyLimit,2*valleyLimit);
  g.moveTo(...treeLine[0]);
  for(const [x,z] of treeLine) g.lineTo(x,z);
  g.closePath();
  g.fill('evenodd');
  const rgba=g.getImageData(0,0,size,size).data;
  return Uint8Array.from({length:size*size},(_,i)=>rgba[4*i+3]);
}
