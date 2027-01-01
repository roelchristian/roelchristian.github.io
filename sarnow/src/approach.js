import {millRoad} from './parkroads.js';
import {bridgePoint,parkBridge,ramp} from './parkBridge.js';
import {highRoad} from './villagePlan.js';
import {porters} from './lodgePlan.js';
import {buildGate,gateX,gateZ,wicketCentre} from './parkGate.js';
// Plate IV, from the turn below the inn, then XI and XXVII to the lodges.
// Keep the bridge straight and meet the existing XVI drive at its north end.
import {ring,randomStream} from './mesh.js';

function sweep(points) {
  for(let i=0;i<3;i++) {
    const line=[points[0]];
    for(let j=1;j<points.length;j++) {
      const [x,z]=points[j-1],[a,b]=points[j];
      line.push([.75*x+.25*a,.75*z+.25*b],[.25*x+.75*a,.25*z+.75*b]);
    }
    line.push(points.at(-1));
    points=line;
  }
  return points;
}

// A circular turn from the high road, tangent to the foot of the ramp.
// In bridge coordinates the circle centre lies directly beside that foot.
function villageTurn([x,z]) {
  const [a,b]=bridgePoint(-ramp), [,,u,v]=parkBridge;
  const run=(a-x)*u+(b-z)*v, offset=(z-b)*u-(x-a)*v;
  const radius=(run*run+offset*offset)/(2*offset);
  const turn=2*Math.atan2(offset,run);
  return Array.from({length:17},(_,i)=>{
    const angle=turn*(1-i/16);
    return bridgePoint(-ramp-radius*Math.sin(angle),radius*(1-Math.cos(angle)));
  });
}

// Opposite branch of the same fork. The team leaves the bridge on
// its axis and joins the high road tangentially, clear of the well.
function easternTurn() {
  const [x,z]=bridgePoint(-ramp),[,,u,v]=parkBridge;
  const [a,b]=highRoad[9],[c,d]=highRoad[10],dx=c-a,dz=d-b;
  const run=((x-a)*dz-(z-b)*dx)/(u*dz-v*dx);
  const turn=Math.atan2(v*dx-u*dz,-u*dx-v*dz);
  const radius=run/Math.tan(turn/2);
  return Array.from({length:17},(_,i)=>{
    const angle=turn*i/16;
    return bridgePoint(-ramp-radius*Math.sin(angle),-radius*(1-Math.cos(angle)));
  });
}
export const coachTurn=easternTurn();

// Hold the mill fork on the surveyed point. Rounding through it left a
// small break in the carriage graph where the cottage lane branches off.
const millFork=millRoad.at(-1);
const road=[
  ...villageTurn(highRoad[9]),bridgePoint(0),
  ...sweep([bridgePoint(ramp),bridgePoint(22),[-607,-148],[-596,-135],[-577,-104],[-550,-72],
    [-539,-59],millFork]),
  ...sweep([millFork,[-502,-39.7],[-543/1.1,-42/1.1]]).slice(1)
];
// Retain every yard entrance as an exact station on the by-pass.
// The coach, the riding guide and the farm gates use this same line.
export const outerCart=[highRoad.at(-2),[-461,-343],[-403,-376],[-355,-420],
  [-256,-476],[-190,-486],[-150,-492],[0,-502],[120,-479],[184,-465],
  [265,-443],[344,-386],[378,-305],[431,-330]];
export const approachRoads=[
  [road,6],
  // Keep the cart road at index 4. Paths to the porters come last.
  // Three crofts on the far bank and the lane behind the eastern lodge.
  [[[-606,-146],[-616,-126]],2.1],
  [[bridgePoint(16),[-611,-179]],2.35],
  [sweep([[-478,-36.14],[-482,-78],[-502,-121],[-535,-162],[-555,-180]]),2.6],
  // The farm carts keep clear of the carriage drive (III and XXVIII).
  [outerCart,4.8],
  // Stop the spurs at the edge of the lodge steps, clear of the risers.
  ...porters.flatMap(({x,z,sign,D})=>{
    const fork=[x-3,gateZ+sign*10],wicket=gateZ+sign*wicketCentre;
    return [
      [[[x-3,z-sign*(D+.95)],fork,[x-3,gateZ+sign*2.42]],1.85],
      [[[gateX-4,wicket],[gateX+3,wicket],fork],1.54]
    ];
  })
];

export function buildApproach(tree,terrain) {
  buildGate(terrain);
  const rng=randomStream(1874);
  // Single rows in the outer avenue. Leave room for the mill and garden
  // turns. The double rows south of the lodges belong to the park.
  for(const side of [-1,1]) {
    let next=0;
    for(let i=1;i<road.length;i++) {
      const [x,z]=road[i],[a,b]=road[i-1],dx=x-a,dz=z-b,d=Math.hypot(dx,dz);
      if(x< -583 || !d) continue;
      next-=d;
      if(next>0) continue;
      const off=side*(8.1+.013*(x+583));
      const u=x-off*dz/d,v=z+off*dx/d;
      if(u> -508 || (side>0 && Math.abs(u-millFork[0])<9)) continue;
      // Matched standards on the bend, opening out at the mill fork.
      tree(u,v,16+Math.cos(i*.4),true,0x536c39);
      next=9.1;
    }
    tree(-502,-39.7+side*12,15,true,0x536c39);
    tree(-485,-37.4+side*17,13,true,0x455e32);
    // Low wheel guards marking the approaches to the stone bridge.
    for(const end of [-1,1]) {
      const [x,z]=bridgePoint(end*11,side*3.9);
      const y=terrain(x,z);
      ring(x,y-.5,z,.29,1.09,.21,0xafa187,7);
      ring(x,y+.59,z,.21,.11,.105,0xd8c5a4,7);
    }
  }
  // Field boundary along the outer cart road. Interrupted at both ends
  // for the cottages and farm buildings, with uneven groups of pollards.
  const lane=approachRoads[4][0];
  for(let i=2;i<lane.length-2;i++) {
    const [x,z]=lane[i];
    if(x> -400 || rng()<.3) continue;
    const u=x+2*rng(),v=z-8-rng()*6;
    tree(u,v,6+rng()*7,false,0x66753f);
    if(rng()<.6) tree(u-4,v-3,4+rng()*4,false,0x53683c);
  }
}
