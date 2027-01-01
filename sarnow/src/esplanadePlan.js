// Metres south and west of the main lake front. The 12 m promenade has
// parallel edges on both diagonals, with true mitres at the turns.
import {palaceFloor,westTop} from './palaceThresholds.js';
const bevel=6*Math.SQRT2;
export const promenade=[[-89,49],[-52,12],[52,12],[89,49]];
export const turn=46+bevel, elbow=58-bevel, high=49+bevel, low=49-bevel;
const half=[[0,6],[66,6],[66,72-turn],[89,low],[89,high],[elbow,18],[6.45,18],[6.45,westTop],[0,westTop]];
export const terraceOutline=[...half,...half.slice(1,-1).reverse().map(([x,z])=>[-x,z]),half[0]];
export const coping=[[6.45,westTop],[6.45,18],[elbow,18],[89,high]];
export const inner=[[66,72-turn],[89,low]];
export function esplanadeFloor(x,z) {
  const a=Math.abs(x);
  if(a>89 || z<0 || z>high)return;
  if(z<(a>66?a+6-turn:0) || z>(a<6.45?westTop:Math.max(18,a+18-elbow)))return;
  return palaceFloor;
}
export function esplanadeRail(x,z) {
  const a=Math.abs(x);
  if(z<6||z>high+.45||a>89.35)return false;
  if(a>66-.2 && Math.abs(z-(a+6-turn))<.84)return true;
  if(a>6.1 && Math.abs(z-Math.max(18,a+18-elbow))<(a>elbow-.45?.89:.64))return true;
  return z>westTop-.31&&z<18&&Math.abs(a-6.45)<.49;
}
