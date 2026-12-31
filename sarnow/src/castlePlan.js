// Local origin is the mediaeval keep. The enceinte runs diagonally along
// the ridge, clear of the old southern road on its eastern flank.
export const CASTLE={x:1820,z:980,y:88};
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
export const castleStand=[1845,1008];
export const castleRide=bends([[1910,1040],[1911,1053],[1905,1064],[1891,1063],
  [1880,1051],[1873,1036],
  [1861,1020],[1855,1012],castleStand]);
export const castlePath=bends([castleRide.at(-1),[1839,1002],[1835,997],
  [1833,991],[1830,986],[1829,980],[1826,980]]);
export const castleRoads=[[castleRide,3.5],[castlePath,1.6]];
export function castleClearing(x,z) {
  const a=x-CASTLE.x,b=z-CASTLE.z;
  if(a>44 || b>55 || a< -186 || b< -134) return false;
  // Two narrow prospects, towards the palace and towards the Belweder.
  return ((a+6)/40)**2+((b-6)/40)**2<1 ||
    (a<0 && (Math.abs(b-.54*a)<8-.07*a || Math.abs(b-1.21*a)<9-.07*a)) ||
    (a-25)**2+(b-28)**2<115;
}
export function castleRelief(x,z,h) {
  const a=x-CASTLE.x,b=z-CASTLE.z;
  if(Math.abs(a)>60 || Math.abs(b)>60) return h;
  const u=(a+b)*Math.SQRT1_2,v=(b-a)*Math.SQRT1_2;
  const r=Math.hypot(u/32,(v-9)/22);
  const shelf=ease((1.51-r)/.73)*ease((v+13)/5);
  const crown=CASTLE.y-ease((r-.48)/.58)*(.46+.09*Math.sin(v*.62)+.08*Math.cos(u*.48));
  h+=(crown-h)*shelf;
  // Slightly raised parapet, steeper north scarp and silted cross-ditch.
  h+=.42*ease((v+10)/7)*ease((Math.abs(v-2)+Math.max(0,20-u)-2)/4)*ease(1-Math.abs(r-.97)/.16);
  h-=1.42*ease((v+13)/8)*ease((-u-8)/14)*ease(1-Math.abs(r-1.18)/.33);
  const g=u-30+.015*(v-5)**2;
  h-=1.22*ease(1-Math.abs(g)/5)*ease((v+9)/8)*ease((28-v)/10)*ease((Math.abs(v-2)-2.5)/4);
  // Short earthen ramp into the exposed barrel vault, open to the south.
  h-=1.55*ease((a+20)/2)*ease((-a-5)/9)*ease((3.3-Math.abs(b-7))/1.7);
  const apron=ease((Math.hypot(a,b)-8.25)/5.5);
  return CASTLE.y+(h-CASTLE.y)*apron;
}

// x, z, x', z', thickness, surviving height above the turf, in local metres.
export const ruinWalls=[
  [-26,-3,-27,4,1.24,1.58],[-27,4,-24,14,1.31,2.62],[-24,14,-14,22,1.25,1.8],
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
