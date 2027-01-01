// The walk turns from the south loggia into the long axis of the enclosure.
import {palaceFloor,gardenAxis} from './palaceThresholds.js';

export const roseLevel=20.72,roseAxis=84,roseWidth=2.1;
export const roseGate=34,roseEnd=80,roseCross=57,roseLeft=roseAxis-12,roseRight=roseAxis+12;
export const roseSeats=[45,69].map(z=>({x:roseAxis-2.05,z}));
// A small splay at each corner gives room to turn towards the chapel
// without cutting across the turf. The plan uses the same kerb lines.
export const cornerRadius=2.45;
export const roseCorners=[];
for(const sx of [-1,1]) for(const sz of [-1,1]) {
  const x=roseAxis+sx*roseWidth/2,z=roseCross+sz*roseWidth/2;
  const arc=Array.from({length:13},(_,i)=>{
    const a=i*Math.PI/24;
    return [x+sx*cornerRadius*(1-Math.cos(a)),z+sz*cornerRadius*(1-Math.sin(a))];
  });
  roseCorners.push([[x,z],...arc]);
}
// The family chapel keeps its existing centre line. Tighten the sweep
// from the new loggia and turn towards the arbour beyond the pavilion.
export const roseOrigin=70,roseRadius=roseAxis-roseOrigin,roseTangent=4.8+roseRadius;
const cx=roseOrigin,r=roseRadius,cz=roseTangent,arc=r*Math.PI/2;
export const readingFork=arc+23-cz;
export const approachLength=arc+roseGate-cz;
export function rosePoint(s,offset=0) {
  if(s<=0) return [cx+s,4.8-offset];
  if(s<arc) return [cx+(r+offset)*Math.sin(s/r),cz-(r+offset)*Math.cos(s/r)];
  return [roseAxis+offset,cz+s-arc];
}
export const sideFork=rosePoint(r*Math.asin((gardenAxis-cx)/r));
export const roseApproach=[rosePoint(-2),
  ...Array.from({length:25},(_,i)=>rosePoint(i*arc/24)).concat([sideFork]).sort(([a],[b])=>a-b),rosePoint(readingFork),
  [roseAxis,30],[roseAxis,roseGate]];

// Constant intermediate gradient with a short easing into each landing.
function ramp(d,length,ease) {
  const t=Math.max(0,Math.min(length,d)),u=Math.min(t,length-t);
  const f=(u<ease?u*u/(2*ease):u-.5*ease)/(length-ease);
  return t<length/2?f:1-f;
}
function fade(a,b,x) {
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return t*t*(3-2*t);
}
export function roseGrade(h,x,z) {
  if(z<=0 || z>=roseGate || x<=52 || x>=roseAxis+14) return h;
  // At the fork, let the outside bank regain the lawn over the
  // length of the reading walk, keeping the flags level across.
  const outer=4.1+9.9*fade(15,21,z)*fade(31,25,z);
  if(x>=roseAxis+outer)return h;
  let s,d;
  if(x<=cx) {
    s=x-cx;
    d=4.8-z;
  } else if(z<cz) {
    s=r*Math.atan2(x-cx,cz-z);
    d=Math.hypot(x-cx,z-cz)-r;
  } else {
    s=arc+z-cz;
    d=x-roseAxis;
  }
  if(d<=-4.1 || d>=outer)return h;
  const grade=palaceFloor-(palaceFloor-roseLevel)*ramp(s,approachLength-.45,2.35);
  const weight=fade(d<0?4.1:outer,1.42,Math.abs(d))*fade(52,55,x)*fade(roseGate,roseGate-.45,z);
  return h+(grade-h)*weight;
}
