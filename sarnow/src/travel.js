import {canStand,clamp,ground} from './estate.js';

export const eyeHeight=mounted=>mounted?2.52:1.69;
const trot=5.5, canter=11, shortStep=1.8;

// f and r are the forward and right components from both input devices.
// Keep a single position and heading when changing between foot and saddle.
export function travel(camera,dt,{f=0,r=0,quick,touch,survey,mounted,still},motion) {
  const riding=mounted && !survey;
  const scale=1/Math.max(1,Math.hypot(f,r));
  let speed=survey?55:quick?8.5:touch?4.4:2.65;
  if(riding && f>0) {
    // Ease into either gait, but stop immediately when controls are released.
    const target=quick?canter:trot, start=motion.speed??0;
    motion.speed=start+clamp(target-start,-22*dt,22*dt);
    speed=(start+motion.speed)/2;
  } else motion.speed=0;
  const forward=f*scale*(riding && f<0?shortStep:speed);
  const right=r*scale*(riding?shortStep:speed);
  const x0=camera.x,z0=camera.z;
  if(forward || right) {
    // Even a canter at low frame rates must respect narrow walls and banks.
    const n=Math.ceil(dt*Math.hypot(forward,right)/.18)||1;
    const c=Math.cos(camera.yaw),s=Math.sin(camera.yaw);
    const dx=(c*right+s*forward)*dt/n,dz=(s*right-c*forward)*dt/n;
    // Leave room for the neck and head on approach. Backing and side
    // steps remain available if the rider turns to face a nearby wall.
    const clear=(x,z)=>canStand(x,z) && (!riding || forward<=0 || canStand(x+1.28*s,z-1.28*c));
    for(let i=0;i<n;i++) {
      const x=camera.x+dx,z=camera.z+dz;
      if(survey) {
        camera.x=clamp(x,-914,512);
        camera.z=clamp(z,-475,820);
      } else {
        if(dx && clear(x,camera.z)) camera.x=x;
        if(dz && clear(camera.x,z)) camera.z=z;
      }
    }
  }

  // Use actual travel so that pushing against a closed wall stills the horse.
  const distance=Math.hypot(camera.x-x0,camera.z-z0);
  motion.pace=riding && dt>0?Math.min(2,distance/(trot*dt)):0;
  if(!motion.pace) motion.speed=0;
  if(!riding || still) motion.phase=0;
  else {
    const cycles=Math.min(motion.pace,1)*1.4+Math.max(0,motion.pace-1)*.5;
    motion.phase=((motion.phase??0)+cycles*dt*2*Math.PI)%(2*Math.PI);
  }
  if(survey) return;
  // Two rises to the trot, one longer rise to the canter.
  const fast=Math.max(0,motion.pace-1);
  const lift=.016*(motion.pace-2*fast)*Math.sin(2*motion.phase)+.027*fast*Math.sin(motion.phase);
  const height=ground(camera.x,camera.z)+eyeHeight(mounted)+lift;
  const gap=height-camera.y;
  if(Math.abs(gap)<.001 || (still && motion.mounted!==mounted)) camera.y=height;
  else camera.y+=gap*(1-Math.exp(-dt*(Math.abs(gap)>.1?10:24)));
  motion.mounted=mounted;
}
