// A single breach in the high wood. The three holdings share a ploughing
// direction and a grassy turning strip, with a stepped edge against the trees.
// Keep this plan independent of the scene for the streamed woodland workers.
const x0=2354,z0=-448,c=Math.cos(.73),s=Math.sin(.73);
const corner=(u,v)=>[x0+c*u-s*v,z0-s*u-c*v];
export const pondPlots=[
  [0,39,72,91,'meadow',0x7c914b],
  [42,78,91,110,'grain',0xb49e55],
  [81,126,110,82,'garden',0x7b8d43]
].map(([left,right,a,b,kind,colour])=>({
  left,right,a,b,kind,colour,
  points:[corner(left,0),corner(right,0),corner(right,b),corner(left,a)]
}));

// Include both baulks and a little uncut grass under the overhanging boughs.
// The same opening serves the ground, the map and trunk collisions.
export function pondClearing(x,z) {
  if(x<2280 || x>2465 || z< -608 || z> -423)return false;
  const u=(x-x0)*c-(z-z0)*s,v=-(x-x0)*s-(z-z0)*c;
  if(u< -9 || u>135 || v< -18)return false;
  const plot=pondPlots[u<41?0:u<80?1:2];
  return v<plot.a+9+(plot.b-plot.a)*(u-plot.left)/(plot.right-plot.left);
}
export function pondFieldTint(x,z) {
  if(x<2290 || x>2450 || z< -594 || z>z0)return 0;
  const u=(x-x0)*c-(z-z0)*s,v=-(x-x0)*s-(z-z0)*c;
  const plot=pondPlots[u<41?0:u<80?1:2];
  if(v<0 || u<plot.left || u>plot.right)return 0;
  const depth=plot.a+(plot.b-plot.a)*(u-plot.left)/(plot.right-plot.left);
  return v<=depth?plot.colour:0;
}

// North-west shoulder, outside the swept path of the coach.
export const pondPost=[2662,-553];
