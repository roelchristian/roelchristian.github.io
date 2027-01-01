import {palaceFires,extraStacks as palaceStacks} from './palaceFires.js';
import {estateFires,extraStacks as otherStacks} from './estateFires.js';
import {linkFire} from './hearths.js';

let plan;
export function firePlan(terrain) {
  if(plan) return plan;
  const fires=[...palaceFires,...estateFires(terrain)];
  for(const [id,f] of fires.entries()) {
    f.id=id;
    f.palace=id<palaceFires.length;
    f.seed=Math.abs(Math.sin(f.x*17.31+f.z*13.69+f.y)*131.8)%1;
    f.depth=({tile:.7,iron:.52,range:.72,open:.6})[f.kind]||0;
    f.bounds={l:f.x-2,r:f.x+2,n:f.z-2,f:f.z+2,b:f.y,t:f.y+3.5};
    linkFire(f);
  }
  return plan={fires,stacks:[...palaceStacks,...otherStacks]};
}
export function sameSpace(c,f) {
  return !!c.inPalace===f.palace && (!f.service || f.service===c.service) &&
    (!f.see || c.inSee) && c.y>f.y-.2 && c.y<f.y+3.6;
}
export function fireBlocked(c,x,z,terrain) {
  for(const f of firePlan(terrain).fires) {
    if(!f.depth || Math.abs(x-f.x)>2 || Math.abs(z-f.z)>2 || !sameSpace(c,f)) continue;
    const d=(x-f.x)*f.dx+(z-f.z)*f.dz;
    if(d>=-.04 && d<f.depth+.18 && Math.abs((x-f.x)*f.dz-(z-f.z)*f.dx)<f.width*.5+.15) return true;
  }
  return false;
}
