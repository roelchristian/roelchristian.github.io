// The four wickets stay on XLV. The short bend outside the east wicket
// turns from the end of the terrace into the long axis of the enclosure.
import {palaceFloor} from './palaceThresholds.js';

export const roseLevel=20.72,roseAxis=54.5,roseWidth=2.1;
export const roseSeats=[26.4,52.4].map(z=>({x:52.45,z}));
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
// The rose wicket keeps the original axis. A half-turn takes the path
// round the extended terrace, then a reverse curve meets the garden.
const r=4.1,cx=63,cz=4.8+r,turn=r*Math.PI,reach=cx-roseAxis-3;
const elbow=turn+reach,run=elbow+3*Math.PI/2;
export const approachLength=run+3;
export function rosePoint(s,offset=0) {
  if(s<=0) return [cx+s,4.8-offset];
  if(s<=turn) return [cx+(r+offset)*Math.sin(s/r),cz-(r+offset)*Math.cos(s/r)];
  if(s<elbow) return [cx-(s-turn),13+offset];
  if(s<run) return [roseAxis+3-(3-offset)*Math.sin((s-elbow)/3),16-(3-offset)*Math.cos((s-elbow)/3)];
  return [roseAxis+offset,16+s-run];
}
export const roseApproach=[rosePoint(-1),...Array.from({length:25},(_,i)=>rosePoint(turn*i/24)),
  ...Array.from({length:13},(_,i)=>rosePoint(elbow+(run-elbow)*i/12)),[roseAxis,19]];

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
  if(z>0 && z<19 && x>49 && x<73) {
    let s,d;
    if(x>=cx) {
      s=r*Math.atan2(x-cx,cz-z);
      d=Math.hypot(x-cx,z-cz)-r;
    } else if(z<cz) {
      s=x-cx;
      d=4.8-z;
    } else if(x>=roseAxis+3) {
      s=turn+cx-x;
      d=z-13;
    } else if(z<16) {
      s=elbow+3*Math.atan2(roseAxis+3-x,16-z);
      d=3-Math.hypot(roseAxis+3-x,16-z);
    } else {
      s=run+z-16;
      d=x-roseAxis;
    }
    const grade=palaceFloor-(palaceFloor-roseLevel)*ramp(s,approachLength-.45,2.35);
    const weight=fade(4.1,1.42,Math.abs(d))*fade(49,53,x)*fade(19,18.55,z);
    h+=(grade-h)*weight;
  }
  // Do not move the foundations of the wall, sacristy or porch. Take
  // up the rises in the full lengths between gravel and gate piers.
  if(z>33 && z<51 && x>36.5 && x<77 && (x<41 || x>68)) {
    const y=x<41?20.3+.42*ramp(x-36.5,4.5,.7):roseLevel+1.08*ramp(x-68,9,1.25);
    h+=(y-h)*fade(9,2.3,Math.abs(z-42));
  }
  return h;
}
