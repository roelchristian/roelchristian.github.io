// Plate XVI. Each centreline runs from the lake to the edge of the sheet.
// Widths are in metres. The small races at the mill are in mill.js.
import {box,ring,tint,randomStream} from './mesh.js';
export const channels=[
  [[[-308,362],[-322,359],[-331.81818,354.54545],[-348,349],[-361,342],
    [-378.18182,326.36364],[-385,310],[-392,279],[-397,266],[-403.63636,258.18182],
    [-414,255],[-442.72727,254.54545],[-475,254.54545],[-484,247],[-493,223],[-534,181]],7],
  [[[-95,638],[-100,672],[-108,704],[-112.72727,727.27273],[-123,756],[-131,786],[-137,845]],4],
  [[[327,524],[350,527],[366,524],[394,527],[406.36364,535.45455],
    [424,546],[455,547],[479,561],[520,585]],6]
];
// Deck centre, direction and clear width. The wider cart bridge serves the mill.
export const bridges=[
  [-331.81818,354.54545,-.4,.9165,3.7],[-112.72727,727.27273,.998,.063,3.3],
  [406.36364,535.45455,.67,-.7424,3.4],[-442.72727,254.54545,0,-1,5.3],
  [-403.63636,258.18182,.54,-.84,3.1],[-378.18182,326.36364,.6,-.8,3.1]
];
export function bank(x,z) {
  let distance=Infinity;
  for(let i=0;i<channels.length;i++) {
    if(i===0 && (x> -240 || z>460 || z<90) ||
       i===1 && (x< -220 || x>0 || z<550) ||
       i===2 && (x<245 || z<420 || z>690)) continue;
    const [line,w]=channels[i];
    let [a,b]=line[0];
    for(let j=1;j<line.length;j++) {
      const [u,v]=line[j],dx=u-a,dz=v-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      distance=Math.min(distance,Math.hypot(x-a-t*dx,z-b-t*dz)-w/2);
      a=u;b=v;
    }
  }
  return distance;
}

// null = on land, false = a railing, number = height of the deck.
export function deck(x,z) {
  for(const [a,b,u,v,w] of bridges) {
    if(Math.abs(x-a)>11 || Math.abs(z-b)>11) continue;
    const along=Math.abs((x-a)*u+(z-b)*v),across=Math.abs((x-a)*v-(z-b)*u);
    if(along<7.6 && across>=w/2-.3 && across<w/2+.27) return false;
    if(along<9.45 && across<w/2) return along<9?.85:.725;
  }
  return null;
}
export function buildBridges() {
  const roll=randomStream(1749);
  for(const [i,[a,b,u,v,w]] of bridges.entries()) {
    const beam=(s,t,y,l,d,h,col)=>box(a+s*u-t*v,y,b+s*v+t*u,l,h,d,col,Math.atan2(v,u));
    for(let j=0;j<60;j++) beam(-8.85+j*.3,0,.64,.292,w,.21,tint(0x926d48,.84+.33*roll()));
    for(const side of [-1,1]) {
      const t=side*(w/2-.11);
      beam(0,t,.29,17.8,.29,.37,0x584331);
      for(let j=-3;j<=3;j++) {
        beam(j*2.5,t,-1,.19,.19,2.91,0x574432);
        beam(j*2.5,t,1.91,.23,.23,.05,0xb99d74);
      }
      for(const h of [1.19,1.78]) beam(0,t,h,15.4,.14,.12,0x846342);
      beam(side*9.2,0,.49,.48,w,.235,0xb5a683);
      beam(side*7.86,0,-1,1.18,w+.48,1.59,0xb5a683);
    }
    if(i===0 || i===3) {
      // Spill crest, stop logs and the two iron spindles of the sluice.
      beam(0,3.15,-1,11,1.3,1.12,0x94856c);
      for(const s of [-3.9,3.9]) {
        beam(s,3.15,-1,.63,.63,2.72,0x4f4131);
        ring(a+s*u-3.15*v,1.72,b+s*v+3.15*u,.09,.62,.09,0x343b39,6);
        beam(s,3.15,2.34,.77,.11,.11,0x41413c);
      }
      beam(0,3.15,1.42,8.84,.37,.23,0x715435);
      for(let j=0;j<58;j++) beam((roll()-.5)*7,4+roll()*.8,.035,roll()*.45+.1,.13,.045,0xcde3d7);
    }
  }
}
