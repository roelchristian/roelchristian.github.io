// Use the architectural survey on both maps. The map of a room uses
// east/south coordinates, the garden map uses world x/z.
import {thresholds} from './palaceThresholds.js';
import {e2Plan} from './e2Plan.js';
import {loggiaBounds,loggiaStair as stair,loggiaDoors,loggiaWalls,loggiaTables,loggiaTubs} from './loggiaPlan.js';

const {inner,outer,back,front,recess,opening}=loggiaBounds;
const left=stair.axis-opening/2,right=stair.axis+opening/2;
export const terraceLabels=[[-21,-52,'T1','North loggia'],[-21,52,'T2','South loggia']];
function footprint(sign,upper,draw) {
  const end=upper?recess:stair.top;
  draw(sign*inner,back,sign*(outer-inner),end-back);
  for(const a of [inner,right])draw(sign*a,end,sign*(left-inner),front-end);
}
export function gardenWings(rect,wall,ink,stone,scale) {
  for(const [e,x,u,v] of [...e2Plan(false).floors,...e2Plan(true).floors.filter(r=>r[2]>7)]) rect(x,-11-u,v-x,u-e,wall,ink);
  for(const sign of [-1,1]) {
    footprint(sign,true,(x,z,w,d)=>rect(Math.min(x,x+w),z,Math.abs(w),d,wall));
    const start=sign*stair.axis-stair.half;
    rect(start,recess,2*stair.half,stair.foot-recess,stone);
    if(scale>3) for(let j=0;j<stair.steps;j+=2)
      rect(start,stair.top+j*(stair.foot-stair.top)/stair.steps,2*stair.half,.09,ink);
  }
}
export function indoorWings(ctx,c,upper,scale) {
  const plan=e2Plan(upper);
  function fill(colour,rects) {
    ctx.fillStyle=colour;
    for(const [e,x,u,v] of rects)ctx.fillRect(e,x,u-e,v-x);
  }
  fill(c.halo,plan.floors);
  fill(c.wall,plan.walls);
  fill(c.stone,plan.furniture);
  ctx.fillStyle=c.glass;
  for(const [e,x,side,w] of plan.windows) {
    if(side==='E'||side==='W')ctx.fillRect(e-(side==='E'?.55:0),x-w/2,.55,w);
    else ctx.fillRect(e-w/2,x-(side==='S'?.55:0),w,.55);
  }
  ctx.fillStyle=c.route;
  if(!upper) for(const door of thresholds) if(Math.abs(door.x)>62)
    ctx.fillRect(-11-door.iz-(door.dz<0?.55:0),door.x-door.width/2,.55,door.width);
  for(const [e,x,u,v] of plan.steps)for(let j=0;j<16;j++)ctx.fillRect(e+j*(u-e)/16,x,.16,v-x);
  for(const sign of [-1,1]) {
    ctx.fillStyle=c.halo;
    footprint(sign,upper,(x,z,w,d)=>ctx.fillRect(-11-z,x,-d,w));
    ctx.fillStyle=c.stone;
    for(const [x,z] of [...loggiaTables,...loggiaTubs])ctx.fillRect(-11-z-.6,sign*x-.6,1.2,1.2);
    if(upper) {
      for(const a of [inner,outer-.3])ctx.fillRect(-11-front,sign*a,front-back,sign*.3);
      ctx.fillRect(-11-back-.3,sign*62,.3,sign*(outer-62));
      for(const a of [inner,right])ctx.fillRect(-11-front,sign*a,.3,sign*(left-inner));
      ctx.fillRect(-11-recess,sign*left,.3,sign*opening);
    } else {
      ctx.fillStyle=c.route;
      for(let j=0;j<stair.steps;j++)ctx.fillRect(-11-stair.top-j*(stair.foot-stair.top)/stair.steps,sign*stair.axis-stair.half,.15,2*stair.half);
    }
  }
  if(!upper) {
    ctx.fillStyle=c.wall;
    for(const [x,r,z,f] of loggiaWalls)ctx.fillRect(-11-f,x,f-z,r-x);
  } else {
    ctx.fillStyle=c.route;
    for(const [e,x,,w] of loggiaDoors)ctx.fillRect(e-1.1,x-w/2,1.9,w);
  }
}
