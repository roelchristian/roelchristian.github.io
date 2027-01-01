import {BELWEDER,bridleway,hillDistance} from './hillPlan.js';

// The keep stands behind the western end of the Belweder terrace.
// Both telescopes share one summit and the same turning place.
export const CASTLE={x:BELWEDER.x+14,z:BELWEDER.z+14,y:BELWEDER.y};
// Walking planes above the keep and clear geometry for the timber stages.
export const towerFloors=[0,4,8,12,16,19.4];
export const observingLevel=towerFloors.length-1,observingFloor=towerFloors[observingLevel];
export const lanternRadii=[3.42,2.84,2.24]; // centre to each flat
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
// The gravel on the axis of the two seats runs into the turning place.
// Beyond it the main walk sweeps round the keep and squares up to the door.
// Lighter foot traffic on the other side has worn a circuit of the court.
const at=(a,b)=>[X+a,Z+b];
const arrival=bridleway.at(-1);
const terrace=[BELWEDER.x-2.34*Math.sin(BELWEDER.yaw),BELWEDER.z+2.34*Math.cos(BELWEDER.yaw)];
export const castlePath=bends([arrival,at(-5.8,-12.3),at(-1,-10),at(4.6,-9.2),
  at(8.7,-7),at(9.7,-2.7),at(8.8,0),at(5,0)]);
const court=at(-4.78,6.92),turn=at(7.36,8.26);
const lower=bends([castlePath[4],at(-6.07,-10.25),at(-7.68,-5.1),at(-7.24,.2),
  at(-5.05,4.28),court]);
const gate=bends([castlePath.at(-7),at(7.6,1.72),at(6.89,5.1),turn]);
const across=bends([court,at(-2.9,7.55),at(.54,8.84),at(4.71,8.02),turn]);
// Follow the remaining ledge outside the postern, then regain the court
// through the breach above the apple trees. A side spur ends at the gable.
const outside=at(17.72,11.6),orchard=at(-3.15,14.7);
const wicketWalk=bends([outside,at(17.68,14.36),at(15.72,17.5),at(12.85,19.04),
  at(9.12,19.48),at(5.24,18.48),at(2.67,14.82),orchard]);
const seatWalk=bends([orchard,at(-4.26,16.98),at(-7.6,17.21),at(-10,16.54),at(-13,16.32)]);
export const gableSeat=at(-13,15);
// A gravel lay-by branches off before the last bend. Along and across
// are measured parallel and perpendicular to the last pitch of the ride.
export const hitchAngle=-Math.atan(.375);
const hc=Math.cos(hitchAngle),hs=Math.sin(hitchAngle);
export const bay=(along,across)=>at(9+hc*along-hs*across,-17.3+hs*along+hc*across);
export const hitchWalk=bends([bridleway.at(-16),bay(4.4,-3.4),bay(4,-.92),bay(2,0),
  bay(-2,0),bay(-4,-.7),bay(-5,-3.36),bridleway.at(-12)]);
export const summitWalks=[
  [castlePath,2.25],[[terrace,arrival],2.44],[lower,1.54],[gate,1.62],[across,1.36],
  [bends([turn,at(8.33,10.83),at(10.91,11.6),at(14,11.6),outside]),1.56],
  [[court,at(-11.5,7)],1.24],
  [bends([court,at(-5.11,8.86),at(-8.52,8.77),at(-9.68,11.92),at(-14.96,12.12)]),1.04],
  [wicketWalk,1.22],[bends([orchard,at(-2.07,12.61),at(-2.64,10.14),court]),1.24],
  [seatWalk,1.16],[hitchWalk,3.76],
  // The terrace gravel flares out on the side away from the horses.
  [bends([arrival,at(-9.26,-13.38),at(-8.25,-11.53),lower[4]]),3.46]
];

// World-space clearance to the verge, for planting and loose stone only.
const verges=summitWalks.flatMap(([line,width])=>line.slice(1).map(([a,b],i)=>{
  const [x,z]=line[i],dx=a-x,dz=b-z;
  return {x,z,dx,dz,k:1/(dx*dx+dz*dz),r:width*.5};
}));
export function summitClearance(x,z) {
  // Leave loose stones and nettles clear of the seat and the tying rail.
  const a=x-X-9,b=z-Z+17.3;
  let d=Math.min(Math.max(Math.abs(x-gableSeat[0])-1.6,Math.abs(z-gableSeat[1])-.65),
    Math.max(Math.abs(a*hc+b*hs)-3.6,Math.abs(b*hc-a*hs)-2.4));
  for(const p of verges) {
    const a=x-p.x,b=z-p.z,t=Math.max(0,Math.min(1,(a*p.dx+b*p.dz)*p.k));
    d=Math.min(d,Math.sqrt((a-p.dx*t)**2+(b-p.dz*t)**2)-p.r);
  }
  return d;
}
export function castleClearing(x,z) {
  const a=x-X,b=z-Z;
  if(a>0 && a<18 && b> -26 && b< -10) return true;
  return a> -29 && a<23 && b> -15 && b<29 &&
    (a>-10 || b>1) && (a<13 || b> -6);
}
export function castleRelief(x,z,h) {
  const a=x-X,b=z-Z;
  if(Math.abs(a)>46 || b< -26 || b>48) return h;
  if(a> -2 && a<20 && b< -8) {
    const l=(a-9)*hc+(b+17.3)*hs,k=(b+17.3)*hc-(a-9)*hs;
    // Carry the last pitch into the lay-by, easing the gradient across
    // the gravel to the tying rail without pushing up the carriage road.
    const pad=ease((9.5-Math.abs(l))/4)*ease((k+4.3)/1.75)*ease((5.8-k)/3.25);
    const grade=.143-.056*ease((k+3.4)/4.9);
    h+=(CASTLE.y-1.48-grade*l+.01*k-h)*pad;
  }
  if(b< -15) return h;
  // Protect the original bridleway, the downhill parapet and its sightlines.
  const back=ease((b+15)/7)*ease((a+18)/10)*ease((Math.hypot(x-BELWEDER.x,z-BELWEDER.z)-7)/4);
  // The last traverse now skirts the outer bank. Fade the earthworks
  // into its cutting and leave the full carriage width at road grade.
  const outer=Math.max(a-18,b-19,-a-24);
  const bankWeight=outer>0?1-ease(outer/7)*(1-ease((hillDistance(x,z)-2)/8)):1;
  const shelf=Math.max(back,ease((b+5)/12)*ease((a+36)/14))*bankWeight;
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
  const bank=ease((b-5)/3)*ease((15-b)/3);
  const court=ease((a+25)/5)*ease((-a-6+bank)/(3+2*bank))*ease((b+1)/5)*ease((19-b)/5);
  h+=(CASTLE.y-.32-h)*court;
  // Keep the gable walk on a shelf above the sunken vault approach.
  // A nearly uniform fall leaves headroom under the mouth of the arch.
  if(a< -4.9 && a> -20 && Math.abs(b-7)<3.3) {
    const mouth=ease((-a-9.3)/2.6),side=b>7?1.42+1.88*mouth:3.3;
    const d=-a-4.9,fall=d<1.4?d*d/2.8:d-.7;
    const ramp=CASTLE.y-1.8*Math.min(1,fall/7.85);
    h+=(ramp-h)*ease((a+20)/2)*ease((side-Math.abs(b-7))/(side-.78));
  }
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
  const margin=mounted?.68:.23;
  if(Math.abs(x-gableSeat[0])<1.34+margin && Math.abs(z-gableSeat[1])<.31+margin) return true;
  if(Math.abs((a-9)*hc+(b+17.3)*hs)<3.24+margin &&
    Math.abs((b+17.3)*hc-(a-9)*hs-2.36)<.15+margin) return true;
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
