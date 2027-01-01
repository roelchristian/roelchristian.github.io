// Taper the 12 m promenade into the six-metre balcony at each wing.
import {palaceFloor,westTop} from './palaceThresholds.js';
import {loggiaBounds} from './loggiaPlan.js';
const {inner:end,back:low,front:high}=loggiaBounds;
export {end,low,high};
const bevel=6*Math.SQRT2;
export const turn=46+bevel, elbow=58-bevel;
const joint=72-turn;
export const innerEdge=a=>joint+(a-66)*(low-joint)/(end-66);
const outerEdge=a=>18+Math.max(0,a-elbow)*(high-18)/(end-elbow);
export const promenade=[[-end,(low+high)/2],[-52,12],[52,12],[end,(low+high)/2]];
const half=[[0,6],[66,6],[66,joint],[end,low],[end,high],[elbow,18],[6.45,18],[6.45,westTop],[0,westTop]];
export const terraceOutline=[...half,...half.slice(1,-1).reverse().map(([x,z])=>[-x,z]),half[0]];
export const coping=[[6.45,westTop],[6.45,18],[elbow,18],[end,high]];
export const inner=[[66,joint],[end,low]];
export function esplanadeFloor(x,z) {
  const a=Math.abs(x);
  if(a>end || z<0 || z>high)return;
  if(z<(a>66?innerEdge(a):0) || z>(a<6.45?westTop:outerEdge(a)))return;
  return palaceFloor;
}
// Lake-facing seats in the lee of the house, with a bay tree at each end.
export const seatBays=[17.25,38.8], seatZ=8.1, tubOffset=2.04;
export function esplanadeRail(x,z) {
  const a=Math.abs(x);
  if(z<6||z>high+.45||a>end+.35)return false;
  if(Math.abs(z-seatZ)<.69)for(const centre of seatBays){
    const d=Math.abs(a-centre);
    if(d<1.52 || Math.hypot(d-tubOffset,z-seatZ)<.69)return true;
  }
  if(a>65.8 && Math.abs(z-innerEdge(a))<.84)return true;
  if(a>6.1 && Math.abs(z-outerEdge(a))<(a>elbow-.45?.89:.64))return true;
  return z>westTop-.31&&z<18&&Math.abs(a-6.45)<.49;
}
