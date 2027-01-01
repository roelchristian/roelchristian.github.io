import {yardLevel} from './northwestPlan.js';
import {hillHeight,hillDistance} from './hillPlan.js';
import {bridges,channelAt} from './waterways.js';
import {heights} from './valleyGrid.js';
import {outCentres} from './outfarmPlan.js';

// A shared tangent on either side of each 70 m survey line removes
// the grid creases. Limit the grade at ridges and stream hollows so
// the curve stays between the four measured heights of each cell.
function tangent(a,b) {
  return a*b>0?2*a*b/(a+b):0;
}
function section(a,b,c,d,t) {
  const delta=c-b;
  if(delta===0) return b;
  const left=tangent(b-a,delta),right=tangent(delta,d-c);
  return b+t*(left+t*(3*delta-2*left-right+t*(left+right-2*delta)));
}
function row(r,j,t) {
  return section(r[j===0?0:j-1],r[j],r[j+1],r[j===63?64:j+2],t);
}
export function surveyHeight(x,z) {
  const u=Math.max(0,Math.min(64,x/70+32)),v=Math.max(0,Math.min(64,z/70+32));
  const i=Math.min(63,Math.floor(u)),j=Math.min(63,Math.floor(v)),t=v-j;
  return .1*section(row(heights[i===0?0:i-1],j,t),row(heights[i],j,t),
    row(heights[i+1],j,t),row(heights[i===63?64:i+2],j,t),u-i);
}
// Keep the same survey order wherever two grading envelopes overlap.
// Include both the oval apron and the longer north-west farm approach.
const cell=(x,z)=>Math.floor(x/128)*512+Math.floor(z/128);
const pads=new Map(),crossings=new Map(),empty=[];
function register(grid,item,w,d){
  const [x,z]=item;
  for(let i=Math.floor((x-w)/128);i<=Math.floor((x+w)/128);i++)
    for(let j=Math.floor((z-d)/128);j<=Math.floor((z+d)/128);j++){
      const id=i*512+j;
      if(!grid.has(id))grid.set(id,[]);
      grid.get(id).push(item);
    }
}
for(const [x,z] of outCentres)register(pads,[x,z,surveyHeight(x,z)],200,291);
for(const bridge of bridges.slice(6))register(crossings,bridge,20,20);
function fade(d) {
  const t=Math.max(0,Math.min(1,d));
  return t*t*(3-2*t);
}

// Retain the detailed park surface around the house, shore and village.
// The north-west shoulder starts earlier to avoid a sudden step beside the mill.
export function valleyHeight(x,z,inner) {
  // Carry the park survey round the long southern arm and out past its
  // head. Return to the valley heights across the two flanking ridges.
  const arm=x>419 && z>320 && z<719 ? fade((z-320)/125)*fade((719-z)/113) : 0;
  const t=fade(Math.max((-x-800)/180,(x-419-145*arm)/195,(-z-354)/240,(z-763)/150,
    Math.min((-x-565)/110,(z-128)/123)));
  let h=t===0?inner(x,z):t===1?surveyHeight(x,z):inner(x,z)*(1-t)+surveyHeight(x,z)*t;
  // Continue the hills gently where the last row of survey heights runs out.
  const depth=Math.hypot(Math.max(0,Math.abs(x)-2180),Math.max(0,Math.abs(z)-2180));
  if(depth>0) h+=fade(depth/290)*(depth*.022+5*Math.sin(x/94+z/126)+3*Math.cos(z/70-x/112));
  // Beyond the surveyed northern fields the land drains towards the
  // Dniester. Break the old continuous uphill rim into shallow spurs,
  // keeping the surveyed farms, streams and approaches at their grades.
  if(x< -2240) {
    const north=fade((-x-2240)/1230);
    const divide=11*Math.sin(z/402+x/309)+6*Math.cos(z/185-x/341);
    const shelf=5+divide+19*fade((z-470)/1820);
    h+=(shelf-h)*north;
  }
  // The western springs issue partway down shallow, branching combes.
  // Let their dry heads climb into the surveyed woodland past the first
  // visible water, keeping the crest and clearings between them intact.
  if(z>2280 && z<3010 && x>1650 && x<2380) {
    const upper=z-2358,weight=fade((upper+78)/135)*fade((652-upper)/235);
    const west=2046-.33*upper+12*Math.sin(upper/52);
    const east=2046+.43*upper+9*Math.sin(upper/76);
    const floor=49.1+.063*upper;
    const hollow=Math.min(floor+.00145*(x-west)**2,
      floor+.029*upper+.0013*(x-east)**2);
    h+=Math.min(0,hollow-h)*weight;
  }
  const stream=channelAt(x,z,true);
  if(stream) {
    const {edge,level}=stream;
    const bed=level+stream.bed;
    // The three original inlets overlap the new reach for a few metres.
    const overlap=stream.med?1:Math.max(fade((-z-354)/14),fade((x+z-1106)/17),
      Math.min(1,(z-823)/22));
    // Narrow shelves of flood grass vary in width round the Medweżanka
    // bends. Retain the raw saddle between neighbouring headwaters.
    if(stream.med){
      const shelf=9+2.8*Math.sin(x*.051+z*.046)+1.5*Math.cos(z*.108);
      const bank=bed+fade((edge-3)/8)*(.12*Math.sin(x*.26-z*.11)-.065);
      h+=(bank-h)*(1-fade((edge-shelf)/56));
    }else h+=(bed-h)*(1-fade((edge-8)/86))*overlap;
  }
  // Bed the final plank at each end on the same level as the cross-sill.
  const id=cell(x,z);
  for(const [a,b,u,v,w,water] of crossings.get(id)??empty) {
    const longApron=a===691 && b===552 || a===-1352 && b===-885,reach=longApron?20:17;
    if(Math.abs(x-a)>reach || Math.abs(z-b)>reach) continue;
    const along=(x-a)*u+(z-b)*v,across=(x-a)*v-(z-b)*u;
    // Give both farm crossings a longer transition on the landward
    // side only. Preserve the original stream section under the deck.
    const run=longApron && Math.abs(along)>10?(Math.abs(along)-10)*.46:
      Math.abs(Math.abs(along)-10)-1.45;
    const d=Math.max(run,Math.abs(across)-w/2-.5);
    h+=(water+.62-h)*(1-fade(d/4));
  }
  // The interpolated toe of Belweder otherwise fills the last cove
  // by half a metre. Blend the ridge out before the new waterline.
  // The Belweder relief is measured from the valley survey. Carry that
  // datum under the lower climbs before cutting the paths into the slope.
  // The old park surface is up to seven metres lower here.
  if(x>320 && x<614 && z> -442 && z<190) {
    const shoulder=fade((x-320)/105)*fade((190-z)/104)*fade((z+442)/76);
    const nearClimb=1-fade((hillDistance(x,z)-12)/20);
    if(nearClimb)h+=(surveyHeight(x,z)-h)*shoulder*nearClimb;
  }
  const ridge=hillHeight(x,z,h);
  h=arm ? ridge+(h-ridge)*arm*fade((x-419)/58)*fade((665-x)/111) : ridge;
  for(const [a,b,y] of pads.get(id)??empty) {
    if(a===-789){
      if(Math.abs(x-a)<172 && Math.abs(z-b)<291)return yardLevel(x,z,y,h);
      continue;
    }
    // Round the field edge below the south-eastern spur, keeping the
    // whole 112 by 154 m working yard on the survey datum.
    if(a===1260 && b===-459) {
      const u=(x-a)/80,v=(z-b)/110,r=u*u+v*v;
      if(r<6.25) {
        const apron=1.17+.18*u*v/(1+r)+.19*Math.sin(v*2.4+.8*u);
        return y+(h-y)*fade((Math.sqrt(r)-1)/apron);
      }
      continue;
    }
    const dx=Math.max(0,Math.abs(x-a)-56),dz=Math.max(0,Math.abs(z-b)-77);
    if(dx>=64 || dz>=64) continue;
    const d=Math.sqrt(dx*dx+dz*dz);
    const margin=a===-1352?29:64;
    if(d<margin) return y+(h-y)*fade(d/margin);
  }
  // The survey blend and the cottage platform can otherwise dam the
  // last metres of the inlets. Cut through raised ground only, so the
  // deeper lake bed survives beneath the three mouths.
  if(stream && stream.edge<6) {
    h+=Math.min(0,stream.level+stream.bed-h)*(1-fade((stream.edge-1)/5));
  }
  return h;
}
