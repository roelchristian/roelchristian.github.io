// Outdoor maps use south/west coordinates; floor plans use east/south.
import {thresholds,court,westTop,westFoot,westSteps} from './palaceThresholds.js';
import {e2Plan,chapelSteps} from './e2Plan.js';
import {loggiaBounds,loggiaStair as stair,loggiaDoors,balconyDoors,loggiaWalls,balconyBounds,balconyLayout,
  arcadeOutline,summerOctagon,arcadePoint,arcadeEnd} from './loggiaPlan.js';
import {terraceOutline} from './esplanadePlan.js';
import {courtWell,lakeWalk,courtStairPath} from './courtPlan.js';

const {inner,outer,back,front}=loggiaBounds;
const entry=(back+front)/2;
export const terraceLabels=[[-11-entry,-stair.axis,'T1','North loggia'],[-11-entry,stair.axis,'T2','South loggia']];
const balconyLabels=[[-15,-54.48,'B1','North balcony'],[-15,54.48,'B2','South balcony']];
const [ax,az]=arcadePoint(.62);
const arcadeLabels=[[-11-az,-ax,'A1','North arcade terrace'],[-11-az,ax,'A2','South arcade terrace']];
export const deckLabels=[...terraceLabels,...balconyLabels,...arcadeLabels];
export function deckLabel(x,z) {
  const labels=Math.abs(x)<inner?balconyLabels:z>front?arcadeLabels:terraceLabels;
  return labels[Number(x>0)];
}
const wings=[-1,1].map(sign=>{
  const reflect=polygon=>polygon.map(([x,z])=>[sign*x,z]);
  const b=balconyBounds;
  const balcony=reflect([[b.returnEdge,b.back],[b.outer,b.back],[b.outer,b.front],
    [b.inner,b.front],[b.inner,b.returnFront],[b.returnEdge,b.returnFront]]);
  // The arcade now leaves the lake front. Draw its continuous edge on
  // both maps, without a transverse line across the open return.
  const arcade=reflect([[inner,back],[outer,back],...arcadeOutline,[inner,front],[inner,back]]);
  return {sign,balcony,arcade,octagon:reflect(summerOctagon)};
});
const frontWall=court.z+2.5;
const house=[[-66,-77],[-52,-77],[-52,frontWall],[-13,frontWall],[-13,court.z],[13,court.z],
  [13,frontWall],[52,frontWall],[52,-77],[66,-77],[66,2],
  [52,2],[52,0],[17,0],[17,2.5],[-17,2.5],[-17,0],[-52,0],[-52,2],[-66,2]];
const floors=[...e2Plan(false).floors,...e2Plan(true).floors.filter(r=>r[2]>7)];
export function gardenWings(rect,line,c,scale,above=false) {
  const {wall,ink,stone,gravel,deck}=c,steps=scale>3;
  const well=courtWell,walk=lakeWalk;
  const detail=scale>.44;
  function flight(x,half,top,foot,count) {
    rect(x-half,top,2*half,foot-top,stone,stone);
    if(steps)for(let j=0;j<count;j+=scale>6?1:2) {
      const z=top+j*(foot-top)/count;
      line([[x-half,z],[x+half,z]],ink,.55);
    }
  }
  if(scale>.12) {
    line(terraceOutline,stone,.72,gravel);
    flight(0,6.45,westTop,westFoot,westSteps);
  }
  for(const [e,x,u,v] of floors) rect(x,-11-u,v-x,u-e,wall,ink);
  line(house,ink,.9,wall);
  for(const {sign,balcony,arcade,octagon} of wings) {
    function span(l,r,z,d,fill,border) {
      rect(sign>0?l:-r,z,r-l,d,fill,border);
    }
    // The two open courts are entered from the carriage side, under
    // the outer range. Show the narrower passages only at street scales.
    span(well.inner,well.outer,well.back,well.front-well.back,gravel,stone);
    if(detail) {
      span(well.gate-well.half,well.gate+well.half,frontWall,well.back-frontWall,gravel,gravel);
      line(balcony,ink,.7,deck);
    }
    line(arcade,ink,.64,stone);
    line(octagon,ink,.72,wall);
    flight(sign*stair.axis,stair.half,stair.top,stair.foot,stair.steps);
    if(detail || above) {
      span(well.outer,walk.end,well.back,well.front-well.back,deck,stone);
      if(steps || above) {
        // The first and last flights coincide. Leave both turns clear.
        for(const i of [0,2]) {
          const x=sign*courtStairPath[i][0],dir=i===0?1:-1;
          flight(x,1.27,-28,-18,32);
          line([[x-.48,-23-dir*.62],[x,-23+dir*.62],[x+.48,-23-dir*.62]],ink,.94);
        }
      }
      span(walk.stair-1.1,walk.stair+1.1,well.front,walk.back-well.front,deck,stone);
    }
  }
  if(detail || above) {
    rect(-walk.end,walk.back,walk.end*2,walk.front-walk.back,deck,stone);
    if(steps || above) {
      const z=(walk.front+walk.back)*.5;
      line([[-walk.end,z],[walk.end,z]],above?c.route:ink,above?1.7:.65);
    }
  }
}
export function indoorWings(ctx,c,upper,scale,focus) {
  const plan=e2Plan(upper);
  function fill(colour,rects) {
    ctx.fillStyle=colour;
    for(const [e,x,u,v] of rects)ctx.fillRect(e,x,u-e,v-x);
  }
  fill(c.halo,plan.floors);
  for(const [l,t,r,b] of plan.voids){
    ctx.save();
    ctx.globalAlpha=.38;
    ctx.fillStyle=c.glass;
    ctx.fillRect(l,t,r-l,b-t);
    ctx.strokeStyle=c.wall;
    ctx.lineWidth=.9/scale;
    ctx.beginPath();
    ctx.moveTo(l,t);ctx.lineTo(r,b);
    ctx.moveTo(l,b);ctx.lineTo(r,t);
    ctx.stroke();
    ctx.restore();
  }
  // Use the same signed bounds as the directory and the location readout.
  // Colour every part of a passage, without flooding through open doors.
  if(focus) {
    ctx.save();
    ctx.globalAlpha=.21;
    ctx.fillStyle=c.arrow;
    for(const {bounds,label} of plan.zones) if(label===focus) {
      const [e,x,u,v]=bounds;
      ctx.fillRect(e,x,u-e,v-x);
    }
    ctx.restore();
  }
  if(!upper){
    // Show both marble treads below the altar without closing the aisle.
    ctx.fillStyle=c.glass;
    for(const [e,x,u,v] of chapelSteps){
      ctx.fillRect(e,x,u-e,v-x);
      ctx.fillStyle=c.halo;
    }
  }
  fill(c.wall,plan.walls);
  // A recital chair can be smaller than a pixel on the inset. Suppress
  // tiny outlines at that scale so that the aisles remain legible.
  ctx.fillStyle=c.stone;
  for(const [e,x,u,v] of plan.furniture)
    if(scale>=4 || Math.max(u-e,v-x)*scale>=1.6)ctx.fillRect(e,x,u-e,v-x);
  ctx.save();
  ctx.globalAlpha=.68;
  ctx.fillStyle=c.route;
  for(const [e,x,u,v] of plan.lintels) {
    const w=Math.max(u-e,1.25/scale),d=Math.max(v-x,1.25/scale);
    ctx.fillRect((e+u-w)/2,(x+v-d)/2,w,d);
  }
  ctx.restore();
  ctx.fillStyle=c.glass;
  for(const [e,x,side,w] of plan.windows) {
    const thickness=Math.abs(x)<inner?.44:.55;
    if(side==='E'||side==='W')ctx.fillRect(e-(side==='E'?thickness:0),x-w/2,thickness,w);
    else ctx.fillRect(e-w/2,x-(side==='S'?thickness:0),w,thickness);
  }
  ctx.fillStyle=c.route;
  for(const [e,x,u,v] of plan.steps)for(let j=0;j<16;j++)ctx.fillRect(e+j*(u-e)/16,x,.16,v-x);
  for(const {sign,balcony,arcade,octagon} of wings) {
    const outline=(points,colour)=>{
      ctx.beginPath();
      for(const [x,z] of points)ctx.lineTo(-11-z,x);
      ctx.closePath();ctx.fillStyle=colour;ctx.fill();
      ctx.strokeStyle=c.wall;ctx.lineWidth=.7/scale;ctx.stroke();
    };
    outline(arcade,c.halo);
    outline(octagon,c.stone);
    if(upper) {
      const b=balconyBounds;
      outline(balcony,c.halo);
      ctx.fillStyle=c.stone;
      for(const [u,z,w,d] of balconyLayout(sign))ctx.fillRect(-11-z-d/2,sign*u-w/2,d,w);
      ctx.fillStyle=c.wall;
      ctx.fillRect(-11-b.returnFront,sign*b.returnEdge,.25,sign*(b.inner-b.returnEdge));
      ctx.fillRect(-11-b.front,sign*b.inner,.25,sign*(b.outer-b.inner));
      ctx.fillRect(-11-front,sign*inner,.3,sign*(arcadePoint(0,1)[0]-inner));
      ctx.fillRect(-11-front,sign*inner,front-back,sign*.3);
      ctx.fillRect(-11-front,sign*(outer-.3),front-back,sign*.3);
    } else {
      ctx.fillStyle=c.route;
      for(let j=0;j<stair.steps;j++)ctx.fillRect(-11-stair.top-j*(stair.foot-stair.top)/stair.steps,sign*stair.axis-stair.half,.15,2*stair.half);
    }
  }
  if(!upper) {
    ctx.fillStyle=c.wall;
    for(const [x,r,z,f] of loggiaWalls)if(Math.abs(x)<arcadeEnd)ctx.fillRect(-11-f,x,f-z,r-x);
    ctx.fillStyle=c.route;
    for(const door of thresholds) if(Math.abs(door.ix)>62)
      ctx.fillRect(-11-door.iz-(door.dz<0?.55:0),door.ix-door.width/2,.55,door.width);
  } else {
    ctx.fillStyle=c.route;
    for(const sign of [-1,1])ctx.fillRect(-11-back-.2,sign*stair.axis-1.2,.85,2.4);
    for(const [e,x,,w] of [...loggiaDoors,...balconyDoors])ctx.fillRect(e-1.1,x-w/2,1.9,w);
  }
}
