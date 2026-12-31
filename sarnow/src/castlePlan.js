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

// Local x, z, x′, z′, thickness, height above the turf, optional masonry type.
// The projecting half-round flank is open on the side facing the old court.
const flank=Array.from({length:11},(_,i)=>{
  const a=Math.PI*i/10;
  return [-5+3.46*Math.cos(a),23.8+3.46*Math.sin(a)];
});
export const postern={x:15,z:11.6,r:1.14};
export const ruinWalls=[
  [-23,3,-25,8,1.24,.88],[-25,8,-24,14,1.31,1.9],[-24,14,-14,22,1.25,1.8],
  [1,24,9,24,1.15,2.38],[9,24,13,21,1.18,1.32],
  [-19,4,-7,4,.66,.54],[-19,4,-19,9.8,.85,1.63],[-19,9.8,-19,14,.99,4.8,1],[-19,14,-7,14,.68,.63],
  [-7,14,-7,10,.63,.48],[-18,10,-13,10,.58,.46],
  [10.5,17,12.4,16.5,1.42,1.47],[17.8,9.45,19,6.9,1.25,.91],
  // The lost merlons leave only a few steps in the rubble core.
  [-14,22,-11.3,23.15,1.22,.92],[-9.8,23.25,-8.46,23.8,1.17,.76],
  ...flank.slice(1).map((p,i)=>[...flank[i],...p,1.19,[1,1.7,2.6,2.1,1.5,1.3,.76,.51,.68,.84][i]]),
  [-1.54,23.8,1,24,1.2,1.68],[-8.46,23.8,-8.4,21.5,1.12,1.3],
  [-1.54,23.8,-1.67,22.6,1.13,.65],
  // Surviving postern piers and the returns of the small watch room.
  [15,9.04,15,9.84,1.24,3.8,2],[15,13.36,15,14.1,1.24,3.1,2],
  [12.4,16.5,15,14.1,1.36,2.08],[15,9.04,17.8,9.45,1.14,2.3],
  [15,9.04,14.9,4.1,1.16,2.62],[14.9,4.1,10.2,4.1,1.02,.84],
  [10.2,4.1,10.2,5.8,.78,.51],[10.2,7.85,10.2,9.04,.77,.64],
  [10.2,9.04,12.15,9.04,.69,.77],[14.9,4.1,16.5,2.45,1.22,1.12],
  // The breast of a hearth and a stretch of the outer end wall.
  [-19,11,-17.4,11,.79,1.15],[-19,13.3,-17.4,13.3,.79,1.38],
  [-24,14,-21.4,14,.91,.84],[-19,4,-21.1,4,.86,1.22]
];
export function blockedRuin(x,z,mounted=false) {
  const a=x-CASTLE.x,b=z-CASTLE.z;
  if(Math.abs(a)>32 || Math.abs(b)>32) return false;
  if(mounted && Math.abs(a-postern.x)<1 && Math.abs(b-postern.z)<postern.r) return true;
  if((a-1.2)**2+(b-11.5)**2<1.43**2) return true;
  if(a> -18.7 && a< -11.74 && Math.abs(b-7)<2.05 &&
    (a< -17.45 || Math.abs(b-7)>1 || mounted)) return true;
  for(const [p,q,r,s,w] of ruinWalls) {
    const dx=r-p,dz=s-q,t=Math.min(1,Math.max(0,((a-p)*dx+(b-q)*dz)/(dx*dx+dz*dz)));
    if((a-p-t*dx)**2+(b-q-t*dz)**2<(w/2+.24)**2) return true;
  }
  return false;
}
