// The four wickets stay on XLV. The short bend outside the east wicket
// turns from the end of the terrace into the long axis of the enclosure.
import {palaceFloor} from './palaceThresholds.js';

export const roseLevel=20.72,roseAxis=61,roseWidth=2.1;
export const roseGate=27;
export const roseSeats=[33.5,52.4].map(z=>({x:58.95,z}));
// A small splay at each corner gives room to turn towards the chapel
// without cutting across the turf. The plan uses the same kerb lines.
export const cornerRadius=2.45;
export const roseCorners=[];
for(const sx of [-1,1]) for(const sz of [-1,1]) {
  const x=roseAxis+sx*roseWidth/2,z=42+sz*roseWidth/2;
  const arc=Array.from({length:13},(_,i)=>{
    const a=i*Math.PI/24;
    return [x+sx*cornerRadius*(1-Math.cos(a)),z+sz*cornerRadius*(1-Math.sin(a))];
  });
  roseCorners.push([[x,z],...arc]);
}
// Two quarter circles separated by a tangent pass the loggia, then
// a reverse bend arrives square to the relocated rose wicket. Keep the
// branch for the private garden on the first turn.
const r=4.1,cx=64,cz=4.8+r,arc=r*Math.PI/2;
const tangent=roseGate-19,second=cz+tangent,join=second+r+3;
const elbow=2*arc+tangent,run=elbow+3*Math.PI/2;
export const approachLength=run+roseGate-join;
export function rosePoint(s,offset=0) {
  if(s<=0) return [cx+s,4.8-offset];
  if(s<=arc) return [cx+(r+offset)*Math.sin(s/r),cz-(r+offset)*Math.cos(s/r)];
  if(s<=arc+tangent) return [cx+r+offset,cz+s-arc];
  if(s<=elbow) {
    const a=(s-tangent)/r;
    return [cx+(r+offset)*Math.sin(a),second-(r+offset)*Math.cos(a)];
  }
  if(s<run) return [roseAxis+3-(3-offset)*Math.sin((s-elbow)/3),join-(3-offset)*Math.cos((s-elbow)/3)];
  return [roseAxis+offset,join+s-run];
}
const bend=(start,length)=>Array.from({length:13},(_,i)=>rosePoint(start+length*i/12));
export const roseApproach=[rosePoint(-2),...bend(0,arc),...bend(arc+tangent,arc),
  ...bend(elbow,run-elbow).slice(1),[roseAxis,roseGate]];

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
  if(z>0 && z<roseGate && x>52 && x<73) {
    let s,d;
    if(x>=cx && z<=cz) {
      s=r*Math.atan2(x-cx,cz-z);
      d=Math.hypot(x-cx,z-cz)-r;
    } else if(x>=cx && z<=second) {
      s=arc+z-cz;
      d=x-cx-r;
    } else if(x>=cx) {
      s=tangent+r*Math.atan2(x-cx,second-z);
      d=Math.hypot(x-cx,z-second)-r;
    } else if(z<cz) {
      s=x-cx;
      d=4.8-z;
    } else if(z<join) {
      s=elbow+3*Math.atan2(cx-x,join-z);
      d=3-Math.hypot(cx-x,join-z);
    } else {
      s=run+z-join;
      d=x-roseAxis;
    }
    const grade=palaceFloor-(palaceFloor-roseLevel)*ramp(s,approachLength-.45,2.35);
    const weight=fade(4.1,1.42,Math.abs(d))*fade(49,53,x)*fade(roseGate,roseGate-.45,z);
    h+=(grade-h)*weight;
  }
  if(x>=49 && x<52.5 && z>=roseGate && z<=65)
    h+=(20.3+.42*ramp(x-49,3.5,.4)-h)*fade(10,3,Math.abs(z-42));
  return h;
}
