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
  if(b>22.5-r)return a<2-r;
  if(a>11.5-r)return u<0 && Math.abs(v+1)<2-r;
  if(x>147-r && z> -339-r) {
    if(mounted || x<147+r)return false;
    if(z< -339+r && x<150+r)return false;
    // Tile stove, bench and the low mounting block beneath the gallery.
    if(z> -333.35-r && x>151-r)return false;
    if(x>151.65-r && z> -337-r && z< -334+r)return false;
  }
  if(x>150-r && z>=-347-r && z< -339+r && (mounted || x<150+r))return false;
  if(x>146-r && x<147+r && z> -335-r)return false;
  return true;
}
