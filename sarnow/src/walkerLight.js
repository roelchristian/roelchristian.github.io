import {levels} from './schemePlan.js';
import {sash} from './palaceSash.js';
import {palaceFloor} from './palaceThresholds.js';
import {storey} from './palaceStairs.js';
import {atticRise} from './backStairPlan.js';
import {CASTLE} from './castlePlan.js';
import {crypt,vault} from './churchPlan.js';

// Perform the visibility tests in survey coordinates. A window is sampled
// at the inner reveal, since the outer wall rectangles include the glass.
const inward={E:[-1,0],W:[1,0],N:[0,1],S:[0,-1]};
const floors=new Map();
function sources(plan) {
  if(floors.has(plan)) return floors.get(plan);
  const upper=plan.upper, list=[];
  function add(e,s,h,power,decay,glass=false) {
    const radius=glass?10:6;
    const walls=plan.walls.filter(([l,t,r,b])=>l<e+radius && r>e-radius && t<s+radius && b>s-radius);
    list.push({e,s,h,power,decay,glass,walls,r2:radius*radius});
  }
  for(const w of [...plan.windows,...plan.outerDoors]) {
    const [e,s,face]=w,[a,b]=inward[face],{head,sill}=sash(w,upper);
    add(e+a*(plan.thickness+.04),s+b*(plan.thickness+.04),(head+sill)/2,1,.06,true);
  }
  for(const [e,s] of plan.lights)add(e,s,3.1,1,.23);
  const lamps=upper?[[0,3.78,-36.45],[-5.43,3.78,-5.37],[5.43,3.78,-5.37],
    [-62.74,3.07,-7.48],[-32.64,5.48,-5.72],[-65.44,1.585,-7.76],[-33.09,1.315,-6.93],[-34.83,1.204,-3.84],
    [61.22,1.29,-4.61],[54.05,1.29,-2.]]:
    [[0,3.4,-36.97],[-5.43,3.4,-4.12],[5.43,3.4,-4.12],[7.99,3.5,-35.56]];
  for(const [x,h,z] of lamps) add(-11-z,x,h,1,h<2?2.94:.25);
  floors.set(plan,list);
  return list;
}

function blocked(e,s,de,ds,walls) {
  for(const [l,t,r,b] of walls) {
    let lo=0,hi=1;
    if(!de) { if(e<=l || e>=r) continue; }
    else {
      lo=Math.max(lo,((de>0?l:r)-e)/de);
      hi=Math.min(hi,((de>0?r:l)-e)/de);
      if(lo>=hi) continue;
    }
    if(!ds) { if(s>t && s<b) return true; }
    else if(Math.max(lo,((ds>0?t:b)-s)/ds)<Math.min(hi,((ds>0?b:t)-s)/ds)) return true;
  }
  return false;
}

const keep=[[1.84,1.24,-1.96],[-.65,5.065,-2.63],null,[-.48,13.07,-2.74],[-.69,17.07,-2.15],[-.48,20.47,-1.74]];
export function handLampPower(camera,light) {
  if(camera.parish===crypt || camera.parish===vault ||
     (camera.inPalace && camera.walker.floor<palaceFloor-1)) return 1;
  const t=Math.max(0,Math.min(1,(light.dusk-.32)/.43));
  return t*t*(3-2*t);
}

export function roomLight(camera,light) {
  const {x,z,floor}=camera.walker,dusk=light.dusk;
  const dark=camera.parish===crypt || camera.parish===vault || (camera.inPalace && floor<palaceFloor-1);
  const result={fill:dark?.045:camera.inCastle?.065:.15,window:[x,floor+4,z],day:dark?0:.26*(1-.92*dusk),
    lamp:[x,floor+3,z],warm:dark?.18:.08*dusk};
  if(camera.inCastle) {
    const p=keep[camera.castleLevel];
    result.warm=0;
    if(p) {
      const [a,b,c]=result.lamp=[CASTLE.x+p[0],CASTLE.y+p[1],CASTLE.z+p[2]];
      result.warm=(camera.castleLevel>2?.21:.67)*dusk/(.8+(x-a)**2+(floor+1.2-b)**2+(z-c)**2);
    }
    return result;
  }
  if(!camera.inPalace || dark || floor>=palaceFloor+atticRise-.5) return result;
  result.fill=.276;
  const upper=floor>=palaceFloor+storey-.45,y=palaceFloor+(upper?storey:0);
  const e=-11-z,s=x;
  // Blend nearby sources so that passing between consecutive windows
  // does not reverse the highlights abruptly. Use the strongest pool
  // for exposure, irrespective of how many panes make up a bay.
  let sky=0,heat=0,day=0,warm=0;
  const window=[0,0,0],lamp=[0,0,0];
  for(const p of sources(levels[+upper])) {
    const de=p.e-e,ds=p.s-s,d2=de*de+ds*ds;
    if(d2>=p.r2 || blocked(e,s,de,ds,p.walls)) continue;
    const k=p.power*(1-d2/p.r2)/(1+p.decay*(d2+(p.h+y-floor-1.25)**2));
    const w=k*k,a=p.glass?window:lamp;
    a[0]+=w*p.s; a[1]+=w*(p.h+y); a[2]+=w*(-11-p.e);
    if(p.glass) {sky+=w; day=Math.max(day,k);}
    else {heat+=w; warm=Math.max(warm,k);}
  }
  if(sky) result.window=window.map(q=>q/sky);
  if(heat) result.lamp=lamp.map(q=>q/heat);
  result.day=day*(1-.92*dusk);
  result.warm=warm*(.14+.86*dusk);
  return result;
}
