import {BELWEDER,bridleway} from './hillPlan.js';

// The keep stands behind the western end of the Belweder terrace.
// Both telescopes share one summit and the same turning place.
export const CASTLE={x:BELWEDER.x+14,z:BELWEDER.z+14,y:BELWEDER.y};
const {x:X,z:Z}=CASTLE;
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
function bends(line) {
  for(let k=0;k<2;k++) {
    const next=[line[0]];
    for(let i=1;i<line.length;i++) {
      const a=line[i-1],b=line[i];
      for(const t of [.25,.75]) next.push(a.map((v,j)=>v+t*(b[j]-v)));
    }
    next.push(line.at(-1));
    line=next;
  }
  return line;
}
export const castlePath=bends([bridleway.at(-1),[X-5,Z-13],[X+2,Z-10],
  [X+8,Z-8],[X+10,Z-3],[X+8,Z],[X+5,Z]]);
export function castleClearing(x,z) {
  const a=x-X,b=z-Z;
  return a> -29 && a<23 && b> -15 && b<29 &&
    (a>-10 || b>1) && (a<13 || b> -6);
}
export function castleRelief(x,z,h) {
  const a=x-X,b=z-Z;
  if(Math.abs(a)>46 || b< -15 || b>48) return h;
  // Protect the original bridleway, the downhill parapet and its sightlines.
  const back=ease((b+15)/7)*ease((a+18)/10)*ease((Math.hypot(x-BELWEDER.x,z-BELWEDER.z)-7)/4);
  const shelf=Math.max(back,ease((b+5)/12)*ease((a+36)/14));
  const r=Math.hypot((a+4)/27,(b-6)/23);
  const crown=CASTLE.y-ease((r-.46)/.62)*(.61+.12*Math.cos(a*.42));
  h+=(crown-h)*ease((1.68-r)/.83)*shelf;
  h+=.33*shelf*ease(1-Math.abs(r-.94)/.15);
  h-=1.22*shelf*ease(1-Math.abs(r-1.16)/.21);
  // The short branch crosses a level saddle before turning into the doorway.
  const apron=Math.max(ease((13-Math.hypot(a,b))/5),
    ease((a+12)/5)*ease((17-a)/5)*ease((-b+5)/6)*ease((b+15)/5));
  h+=(CASTLE.y-h)*apron;
  // The vault is cut into the western bank, below the first range.
  const court=ease((a+25)/5)*ease((-a-6)/3)*ease((b+1)/5)*ease((19-b)/5);
  h+=(CASTLE.y-.32-h)*court;
  h-=1.48*ease((a+20)/2)*ease((-a-5)/8)*ease((3.3-Math.abs(b-7))/1.7);
  return h;
}

// x, z, x', z', thickness, surviving height above the turf, in local metres.
export const ruinWalls=[
  [-23,3,-25,8,1.24,.88],[-25,8,-24,14,1.31,1.9],[-24,14,-14,22,1.25,1.8],
  [1,24,9,24,1.15,2.38],[9,24,13,21,1.18,1.32],
  [-19,4,-7,4,.66,.54],[-19,4,-19,14,.75,.87],[-19,14,-7,14,.68,.63],
  [-7,14,-7,10,.63,.48],[-18,10,-13,10,.58,.46],
  [10.5,17,12.4,16.5,1.42,1.47],[18,11,19,8,1.25,.91]
];
export function blockedRuin(x,z,mounted=false) {
  const a=x-CASTLE.x,b=z-CASTLE.z;
  if(Math.abs(a)>32 || Math.abs(b)>32) return false;
  if((a-1.2)**2+(b-11.5)**2<1.43**2) return true;
  if(a> -18.7 && a< -11.74 && Math.abs(b-7)<2.05 &&
    (a< -17.45 || Math.abs(b-7)>1 || mounted)) return true;
  for(const [p,q,r,s,w] of ruinWalls) {
    const dx=r-p,dz=s-q,t=Math.min(1,Math.max(0,((a-p)*dx+(b-q)*dz)/(dx*dx+dz*dz)));
    if((a-p-t*dx)**2+(b-q-t*dz)**2<(w/2+.24)**2) return true;
  }
  return false;
}
