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
const r=11.5,cx=roseAxis-r,cz=4.8+r,turn=r*Math.PI/2;
export const approachLength=turn+19-cz;

// Distance along the walk from the tangent on the terrace. Positive
// offsets lie on the outside of the bend, towards the lower park.
export function rosePoint(s,offset=0) {
  if(s<=0) return [cx+s,4.8-offset];
  if(s>=turn) return [roseAxis+offset,cz+s-turn];
  return [cx+(r+offset)*Math.sin(s/r),cz-(r+offset)*Math.cos(s/r)];
}
export const roseApproach=[rosePoint(-1),...Array.from({length:33},(_,i)=>rosePoint(turn*i/32)),[roseAxis,19]];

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
  if(z>0 && z<19 && x>39 && x<76) {
    // Match the garden fork to the cross-slope, keeping both entrances
    // nearly level across the width of the gravel.
    const dx=x-cx,dz=cz-z;
    const s=dx<0?dx:dz<0?turn-dz:r*Math.atan2(dx,dz);
    const d=dx<0?dz-r:dz<0?dx-r:Math.hypot(dx,dz)-r;
    const grade=palaceFloor-(palaceFloor-roseLevel)*ramp(s+.75,approachLength+.25,2.35);
    // Fall away from the service lawn on the far side of the fork,
    // then spread the remaining drop over the turf behind the flowers.
    const outer=fade(1.55,6.5,d);
    const lawn=21.97+(palaceFloor-21.97)*fade(6.9,0,z)-1.25*ramp(z-9,10,2);
    const bank=grade+(lawn-grade)*outer;
    const w=fade(39,42,x)*fade(76,68,x)*fade(0,3.4,z)*fade(19,16,z)*fade(-7,-1.7,d);
    h+=(bank-h)*w;
  }
  // Do not move the foundations of the wall, sacristy or porch. Take
  // up the rises in the full lengths between gravel and gate piers.
  if(z>33 && z<51 && x>36.5 && x<77 && (x<41 || x>68)) {
    const y=x<41?20.3+.42*ramp(x-36.5,4.5,.7):roseLevel+1.08*ramp(x-68,9,1.25);
    h+=(y-h)*fade(9,2.3,Math.abs(z-42));
  }
  return h;
}
