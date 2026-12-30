import {hillHeight} from './hillPlan.js';
import {bridges} from './waterways.js';
import {heights} from './valleyGrid.js';
import {outCentres} from './outfarmPlan.js';
import {watercourse} from './valleyWater.js';

function rise(x,z) {
  const u=Math.max(0,Math.min(63.9999,x/70+32)),v=Math.max(0,Math.min(63.9999,z/70+32));
  const i=Math.floor(u),j=Math.floor(v);
  const row=k=>heights[k][j]+(v-j)*(heights[k][j+1]-heights[k][j]);
  return .1*(row(i)+(u-i)*(row(i+1)-row(i)));
}
const benches=outCentres.map(([x,z])=>[x,z,rise(x,z)]);
function fade(d) {
  const t=Math.max(0,Math.min(1,d));
  return t*t*(3-2*t);
}

// Retain the detailed park surface around the house, shore and village.
// The north-west shoulder starts earlier to avoid a sudden step beside the mill.
export function valleyHeight(x,z,inner) {
  const t=fade(Math.max((-x-800)/180,(x-419)/195,(-z-354)/240,(z-763)/150,
    Math.min((-x-565)/110,(z-128)/123)));
  let h=t===1?rise(x,z):inner(x,z)*(1-t)+rise(x,z)*t;
  // Continue the hills gently where the last row of survey heights runs out.
  const depth=Math.hypot(Math.max(0,Math.abs(x)-2180),Math.max(0,Math.abs(z)-2180));
  if(depth>0) h+=fade(depth/290)*(depth*.022+5*Math.sin(x/94+z/126)+3*Math.cos(z/70-x/112));
  const stream=watercourse(x,z);
  if(stream) {
    const {edge,level}=stream;
    const bed=level+Math.min(.62,edge*.31);
    // The three original inlets overlap the new reach for a few metres.
    const overlap=Math.max(0,Math.min(1,(x-490)/30),
      Math.min(1,(z-823)/22),Math.min(1,(-z-560)/14));
    h+=(bed-h)*(1-fade((edge-8)/86))*overlap;
  }
  // Bed the final plank at each end on the same level as the cross-sill.
  for(let i=8;i<bridges.length;i++) {
    const [a,b,u,v,w,water]=bridges[i];
    if(Math.abs(x-a)>17 || Math.abs(z-b)>17) continue;
    const along=(x-a)*u+(z-b)*v,across=(x-a)*v-(z-b)*u;
    const d=Math.max(Math.abs(Math.abs(along)-10)-1.45,Math.abs(across)-w/2-.5);
    h+=(water+.62-h)*(1-fade(d/4));
  }
  h=hillHeight(x,z,h);
  for(const [a,b,y] of benches) {
    const d=Math.max(Math.abs(x-a)-56,Math.abs(z-b)-77);
    const margin=a===-1352?29:64;
    if(d<margin) return y+(h-y)*fade(d/margin);
  }
  return h;
}
