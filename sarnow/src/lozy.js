// SGKP V, pp. 835–836 places Łozy on the south of Łużek Dolny.
// The scalloped edge, coppice and separate hay meadows are inferred.
// Sections run east, each with a northern and southern timber line.
import {districtRivers} from './districtPlan.js';
const stations=[
  [600,-3820,-3820],[350,-4120,-3300],[-140,-4440,-3190],
  [-380,-4300,-3210],[-760,-4630,-3160],[-1120,-4390,-3400],
  [-1420,-4490,-3490],[-1820,-4350,-3450],[-2110,-4510,-3500],
  [-2420,-4270,-3570],[-2740,-4150,-3800],[-3050,-4050,-3810],
  [-3380,-4120,-3720],[-3660,-3870,-3640],[-3790,-3680,-3680]
];
// Regular 10-m rows give the map and the tree sampler exactly the same
// edge without a point-in-polygon scan on every streamed stem.
const north=[],south=[];
for(let j=1;j<stations.length;j++){
  const [z0,a,b]=stations[j-1],[z1,c,d]=stations[j];
  for(let z=z0;z>z1;z-=10){
    const t=(z0-z)/(z0-z1),s=23*Math.sin(z/48)+9*Math.cos(z/17);
    north.push([a+(c-a)*t+s,z]);
    south.push([b+(d-b)*t+s,z]);
  }
}
const end=stations.at(-1);
export const lozyBoundary=[...north,[end[1],end[0]],...south.slice(1).reverse(),north[0]];
export function inLozy(x,z){
  if(x> -3100||x< -4700||z>=600||z<=end[0])return false;
  const row=(600-z)/10,i=Math.floor(row),t=row-i;
  const l=north[i][0],r=south[i][0];
  return x>=l+((north[i+1]?.[0]??end[1])-l)*t && x<=r+((south[i+1]?.[0]??end[1])-r)*t;
}

// Only the two east-running upper streams. Reuse the centre lines for
// alder, sedge and pasture without generating a second water surface.
const banks=new Map();
for(const [path,width] of [districtRivers[4],districtRivers[6]]){
  for(let j=1;j<path.length;j++){
    const [x,z]=path[j-1],[a,b]=path[j];
    if(Math.max(z,b)< -5530)continue;
    const dx=a-x,dz=b-z,len=dx*dx+dz*dz;
    if(!len)continue;
    const seg={x,z,dx,dz,len,half:width*.5,min:Math.min(x,a)-64,max:Math.max(x,a)+64};
    for(let k=Math.floor((Math.min(z,b)-64)/64);k<=Math.floor((Math.max(z,b)+64)/64);k++){
      if(!banks.has(k))banks.set(k,[]);
      banks.get(k).push(seg);
    }
  }
}
export function bankDistance(x,z){
  if(x> -3740||x< -6700||z< -5540||z>950)return Infinity;
  const row=banks.get(Math.floor(z/64));
  if(!row)return Infinity;
  let best=Infinity;
  for(const s of row){
    if(x<s.min||x>s.max)continue;
    const u=x-s.x,v=z-s.z,t=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)/s.len));
    best=Math.min(best,Math.hypot(u-t*s.dx,v-t*s.dz)-s.half);
  }
  return best;
}
