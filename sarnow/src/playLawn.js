import {roseAxis,roseRight,roseOrigin,roseTangent,roseRadius} from './roseWalk.js';
// The four entrances stay on the cardinal points of the breakfast walk.
// Ease the bays between them to follow the lilacs and the old limes.
export const breakfast=[118,46,13,14],croquet=[113.5,72,23,10];
export function breakfastRadius(t){
  return 1+Math.sin(2*t)**2*(.046+.079*Math.cos(3*t+.2));
}
export const breakfastLoop=Array.from({length:49},(_,i)=>{
  const [x,z,a,b]=breakfast,t=(i%48)*Math.PI/24,r=breakfastRadius(t);
  return [x+a*r*Math.cos(t),z+b*r*Math.sin(t)];
});

const blend=t=>t<=0?1:t>=1?0:1-t*t*(3-2*t);
export function lawnGrade(x,z,h){
  if(x<30 || x>162 || z<4 || z>206)return h;
  // Fixed masonry datums at the chapel and the chaplain’s house.
  if(z>=128 && z<=155 && x>=roseAxis-11 && x<=roseAxis+11)return 21.8;
  if(z>=126 && z<=146 && x>=113 && x<=131)return 20.62;
  if(x>47 && z<192)h=terraces(x,z,h);
  if(z>148 && x<96){
    // Both returning walks meet at the same contour. Spread the
    // descent across the full bank rather than dropping at the fork.
    const across=blend((40-x)/10)*blend((x-75)/21);
    const along=blend((166-z)/(10+8*blend((x-49)/21)))*blend((z-190)/16);
    const grade=13.4+.15*(189-z)+.1015*Math.max(0,x-48);
    h+=(grade-h)*across*along;
  }
  return h;
}
function terraces(x,z,h){
  // Join the three terraces with broad banks. Separate narrow cuts
  // around individual buildings would leave hollows across the walks.
  const chapel=1-blend((z-83)/40);
  const crest=20.72+1.08*chapel;
  const lawn=20.3-.03*Math.max(0,z-102);
  let level=crest+(lawn-crest)*blend((x-49)/21);
  // The loggia walk rises to meet the end of the sweep. Preserve
  // the survey under the curved flags themselves.
  let entrance=blend((23-z)/10);
  if(z<34){
    const south=1-blend((x-58)/18);
    entrance+=south*(blend((27-z)/12)-entrance);
    level+=.48*south*blend((z-24)/10);
  }
  if(x>roseRight-10){
    // The reading walk meets the lawn from the side, with a small
    // drop to the turf and a 1:500 crossfall towards the court drain.
    const porch=blend((z-26)/4);
    let family=21.11+.34*porch-.49*chapel;
    if(z>62 && z<82)family-=.002*(z-72)*blend(Math.max(66-z,z-78)/4);
    const start=roseRight-10*porch;
    // Finish the bank at the edge of the fixed green. Ease back to
    // the wider terrace as the walk passes either end of the lawn.
    const edge=croquet[0]-croquet[2]/2;
    const span=8+10*chapel+10*porch;
    const nearGreen=blend((Math.abs(z-croquet[1])-croquet[3]/2)/6);
    const arrival=1-blend((x-start)/(span-nearGreen*Math.max(0,start+span-edge)));
    level+=arrival*(family-level);
    const bank=blend((20-z)/16);
    entrance+=arrival*(bank-entrance);
  }
  // The lawn meets the two edges of the curved flags at the same
  // station on the approach arc. A blend by z alone tilts the path.
  if(z<28 && x>roseOrigin && x<roseAxis+5){
    const offset=Math.abs(Math.hypot(x-roseOrigin,Math.max(0,roseTangent-z))-roseRadius);
    entrance*=1-blend((offset-1.2)/3.5)*blend((z-roseTangent)/(28-roseTangent));
  }
  // Taper into the carriage road without altering its camber. Let
  // the west terrace fall away to the lawn beneath the two limes.
  const width=15*blend((z-60)/48)+16*(1-blend((z-132)/37));
  // Start the descending walk just outside the hedge, so the last few
  // metres before the chapel halt are level with the wheels.
  const inset=9*(1-blend((z-147)/8));
  const southEdge=blend((x-131+inset)/(10+width+inset));
  const west=blend((z-156)/36);
  return h+(level-h)*blend((49-x)/2)*entrance*southEdge*west;
}
