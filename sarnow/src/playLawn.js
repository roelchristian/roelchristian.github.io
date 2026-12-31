// Survey metres south and west. The long side follows the contour.
// Carry the playing plane to the next four-metre terrain sample beyond
// the boundary, then blend into the untouched banks before the walks.
export const croquet=[77,133,30,20];
const blend=t=>t<=0?1:t>=1?0:1-t*t*(3-2*t);
export function lawnGrade(x,z,h){
  if(x<50 || x>100 || z<71 || z>156) return h;
  if(z<91){
    const f=blend((Math.abs(x-84)-3.6)/4.4)*blend((Math.abs(z-81)-2.75)/5.25);
    return h+f*(21.11-h);
  }
  if(z<=108) return h;
  // The down-slope drain takes a fall of 4 cm across twenty metres.
  const f=blend((Math.abs(x-76)-16)/8)*blend((Math.abs(z-132)-12)/12);
  return h+f*(18.24-.002*(z-133)-h);
}
