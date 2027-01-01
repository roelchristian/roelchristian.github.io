// The public floor is sand. A boarded stair in the south-west corner
// climbs to the family gallery, entered only from the foot of the flight.
export const sand=.055, rise=3.84, steps=24;
export function ridingHallRise(x,z) {
  if(x<147 || z< -347)return sand;
  if(z>=-339)return sand+rise;
  if(x<150)return sand;
  return sand+Math.min(steps,1+Math.floor((z+347)*steps/8))*rise/steps;
}

export function ridingHallAccess(x,z,mounted=false) {
  const u=x-141,v=z+354,a=Math.abs(u),b=Math.abs(v);
  if(a>12.58 || b>23.58)return null;
  const r=mounted?.62:.33;
  for(const [cx,cz,w,d] of schoolFittings)
    if(Math.abs(x-cx)<w/2+r && Math.abs(z-cz)<d/2+r)return false;
  if(b>22.5-r)return a<2-r;
  if(a>11.5-r)return u<0 && Math.abs(v+1)<2-r;
  if(x>147-r && z> -339-r) {
    if(mounted || x<147+r)return false;
    if(z< -339+r && x<150+r)return false;
    // Tile stove, bench and the low mounting block beneath the gallery.
    if(z> -332.82-r && x>150.94-r)return false;
    if(x>151.65-r && z> -337-r && z< -334+r)return false;
  }
  if(x>150-r && z>=-347-r && z< -339+r && (mounted || x<150+r))return false;
  if(x>146-r && x<147+r && z> -335-r)return false;
  return true;
}

// Footprints shared by the furnished floor, the close map and the walker.
// Each entry gives the centre, breadth and depth in survey metres.
export const schoolFittings=[
  [148.78,-335.62,1.17,3.39], // two armchairs and the tea table
  [130.24,-372.1,1.05,6.4],   // training poles
  [130.23,-336.8,1.18,5.5],   // instructor's press and seat
  [151.7,-373.2,1.2,4.65]     // hurdles and rakes
];
