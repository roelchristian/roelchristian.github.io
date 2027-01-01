import {profiles} from "./quality.js";
// Bound drawing buffer memory on large displays. Cover a 1440 × 900
// Retina viewport at 2× and retain at least CSS resolution where possible.
export function pixelRatio(width,height,dpr,scale,software,light,classic=false,level=0) {
  if(classic) return Math.min(2,dpr,Math.sqrt(2550000/(width*height)));
  const limit=software?2550000:light?2100000:profiles[level].pixels;
  const peak=Math.min(software||light?2:profiles[level].dpr,dpr,Math.sqrt(limit/(width*height)));
  return Math.min(peak,Math.max(1,peak*scale));
}

// Only movement of the viewpoint can reduce resolution. A running clock,
// moving water, weather and a stationary horse must still settle at full size.
export function viewDensity() {
  let lastMove=-Infinity,position;
  return ({x,y,z,yaw,pitch,lockResolution},scale,now)=>{
    const key=[x,y,z,yaw,pitch].join(',');
    if(position!==undefined && key!==position) lastMove=now;
    position=key;
    return lockResolution || now-lastMove>=600 ? 1 : scale;
  };
}

// Count the time from submission to the first available animation frame.
// Idle gaps, tab suspension and one-off shader or room loads are not load.
export function resolutionBudget() {
  const scales=[1,.92,.84,.76,.68];
  let level=0,start,samples=0,slow=0,fast=0,changed=-Infinity;
  function reset() {samples=slow=fast=0;}
  return {
    get scale(){return scales[level];},
    submit(now){start=now;},
    ready(now) {
      const ms=now-start;
      start=undefined;
      if(!(ms>0 && ms<250) || now-changed<1300) return;
      samples++;
      if(ms>21) slow++;
      if(ms<19) fast++;
      // Require sustained pressure to step down, and a much longer clean
      // interval to step up. Only resize after the GPU releases the frame.
      if(samples>=24 && slow>=samples*.25 && level<scales.length-1) {
        level++;
      } else if(samples>=150 && fast>=samples*.97 && level>0) {
        level--;
      } else {
        if(samples>=150 || (samples>=24 && fast<samples*.9)) reset();
        return;
      }
      reset();
      changed=now;
      return scales[level];
    }
  };
}

// Refresh moving sunlight independently of the simulation clock. A new
// projection, opened gate, date, or manual edit still takes effect at once.
export function holdLight(running,elapsed,delta,rapid=false) {
  return running ? elapsed<(rapid?155:95) || delta<.002 : delta<1e-7;
}

export function refreshMirror(old,now,eye,forward,fx,fy,force,rapid=false) {
  if(force || !old || old.fx!==fx || old.fy!==fy || now-old.time>=(rapid?55:32)) return true;
  const [x,y,z]=eye;
  const travel=rapid?.96:.55;
  return Math.abs(x-old.eye[0])>travel || Math.abs(y-old.eye[1])>.18 || Math.abs(z-old.eye[2])>travel ||
    forward[0]*old.forward[0]+forward[1]*old.forward[1]+forward[2]*old.forward[2]<.9992;
}

// Only the extra close planting can grow. Spend a run of smooth frames
// on more instances before allowing any reduction in moving resolution.
export const baseVegetation=84000;
export function vegetationBudget() {
  let tier=profiles[0],limit=baseVegetation,start,fast=0,slow=0,until=0;
  function reset() {
    limit=tier.plants;
    fast=slow=0;
  }
  return {
    get limit(){return limit;},
    get bonus(){return Math.min(tier===profiles[2]?1:.5,limit/tier.plants-1);},
    configure(level) {
      if(tier===profiles[level]) return;
      tier=profiles[level];
      start=undefined;
      reset();
    },
    submit(now,active) {
      if(!active || now-start>500) reset();
      start=active?now:undefined;
    },
    ready(now) {
      if(start===undefined) return;
      const ms=now-start;
      if(ms<=0 || ms>=250) return reset();
      // A cluster of missed refreshes should remove the bonus well
      // before the resolution controller would normally resize the canvas.
      slow=Math.max(0,slow+(ms>21?5:-1));
      if(slow>=10 && ms>21) {
        if(limit>baseVegetation) until=now+3000;
        reset();
      } else if(now>=until && limit<tier.peak) {
        fast=ms<19?fast+1:Math.max(0,fast-12);
        if(fast>=120) {
          limit=Math.min(tier.peak,limit+(tier===profiles[2]?42000:21000));
          fast=0;
        }
      }
    }
  };
}
