import {longIndex,spine,spill,longRadius,longOutline} from './longPond.js';
import {pondDrop} from './pondClimate.js';
// South, west, semi-axes, bearing from south, bend, spill elevation and
// sounding. These are off-channel basins. Keep the flowing beds independent.
export const ponds=[
  [916,972,72,36,.74,.21,15,3.8],
  [1108,1276,41,21.5,1.05,-.10,19.8,2.4],
  [-546,-936,58,21,1.84,.92,-13.6,2.6],
  [-1214,-804,34,19.5,.32,.08,5,2.2],
  [-166,933,29,16,.28,-.19,13.6,2.8],
  [-367,-1572,47,19,1.55,-.34,-16,.9],
  [480,1420,23,14,1.24,.25,49.3,.7],
  [1940,spine(1940),180,28,0,0,spill,4.6]
].map(([x,z,a,b,angle,bend,level,depth],i)=>({x,z,a,b,c:Math.cos(angle),s:Math.sin(angle),bend,level,depth,i}));
// Sparse cells avoid scanning every shoreline for each terrain vertex.
const cells=new Map(),key=(x,z)=>Math.floor(x/128)*1024+Math.floor(z/128);
for(const p of ponds) {
  const r=p.a+Math.abs(p.bend)*p.b+60;
  for(let x=p.x-r;x<=p.x+r+128;x+=128) for(let z=p.z-r;z<=p.z+r+128;z+=128)
    cells.set(key(x,z),p);
}
function rim(t,i) {
  return 1+.064*Math.sin(3*t+i*2)+.041*Math.cos(5*t+i)+.019*Math.sin(9*t+i);
}
function radius(p,x,z) {
  if(p.i===longIndex) return longRadius(x,z);
  const dx=x-p.x,dz=z-p.z,u=(dx*p.c+dz*p.s)/p.a;
  const v=(dz*p.c-dx*p.s)/p.b-p.bend*u*u;
  return Math.sqrt(u*u+v*v)/rim(Math.atan2(v,u),p.i);
}
export function pondOutline(i,drop=pondDrop(i),scale=1) {
  const p=ponds[i];
  if(drop>=p.depth) return [];
  const size=scale*Math.sqrt(1-drop/p.depth);
  if(i===longIndex) return longOutline(size,scale);
  return Array.from({length:72},(_,j)=>{
    const t=j*Math.PI/36,r=size*rim(t,i),u=r*Math.cos(t),v=r*Math.sin(t)+p.bend*u*u;
    return [p.x+u*p.a*p.c-v*p.b*p.s,p.z+u*p.a*p.s+v*p.b*p.c];
  });
}
export function pondMargin(x,z) {
  const p=cells.get(key(x,z));
  return p?(radius(p,x,z)-1)*p.b:Infinity;
}
export function pondWater(x,z) {
  const p=cells.get(key(x,z));
  if(!p) return null;
  const drop=pondDrop(p.i),r=radius(p,x,z);
  return r*r<1-drop/p.depth?p.level-drop:null;
}
export function pondBed(x,z,h) {
  const p=cells.get(key(x,z));
  if(!p) return h;
  const r=radius(p,x,z);
  if(r<=1) return p.level+p.depth*(r*r-1);
  const d=(r-1)*p.b;
  if(p.i===longIndex) {
    // Short shoulders at the two ends keep the high-water contour clear
    // of the drive. Grade the ground smoothly back into the old valley.
    const distance=Math.max(d,1760-x,x-2060);
    const t=Math.min(1,Math.max(0,(distance-1)/6));
    const rim=p.level+Math.min(.48,d*.23);
    return rim+(h-rim)*t*t*(3-2*t);
  }
  if(d>=11) return h;
  const t=Math.max(0,(d-2)/9);
  const berm=p.level+Math.min(.68,d*(.12+p.depth/p.b));
  return berm+(h-berm)*t*t*(3-2*t);
}
