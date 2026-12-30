// Bound drawing buffer memory on large displays. Cover a 1440 × 900
// Retina viewport at 2× and retain at least CSS resolution where possible.
export function pixelRatio(width,height,dpr,scale,software,light,classic=false) {
  if(classic) return Math.min(2,dpr,Math.sqrt(2550000/(width*height)));
  const limit=software?2550000:light?2100000:5250000;
  const peak=Math.min(2,dpr,Math.sqrt(limit/(width*height)));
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
export function holdLight(running,elapsed,delta) {
  return running ? elapsed<95 || delta<.002 : delta<1e-7;
}

export function refreshMirror(old,now,eye,forward,fx,fy,force) {
  if(force || !old || old.fx!==fx || old.fy!==fy || now-old.time>=32) return true;
  const [x,y,z]=eye;
  return Math.abs(x-old.eye[0])>.55 || Math.abs(y-old.eye[1])>.18 || Math.abs(z-old.eye[2])>.55 ||
    forward[0]*old.forward[0]+forward[1]*old.forward[1]+forward[2]*old.forward[2]<.9992;
}
