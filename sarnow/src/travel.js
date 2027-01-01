import {roadWeather,obstruction} from './roadHazards.js';
import {westStep,westHeight} from './westHousePlan.js';
import {fireBlocked} from './firePlan.js';
import {lift as gradeLift} from './gradeField.js';
import {pondWater} from './ponds.js';
import {CASTLE,towerFloors} from './castlePlan.js';
import {castleStep,enterCastleStair} from './castleTower.js';
import {railHeight,railStep} from './railFloors.js';
import {toEdge} from './forestPlan.js';
import {courtStep} from './courtPlan.js';
import {palaceFloor} from './palaceThresholds.js';

import {servicePassage,serviceStep,serviceBase} from './servicePlan.js';
import {house} from './grounds.js';
import {seeStep,seePassage} from './seeAccess.js';
import {clearFloor,upper,enterStair} from './belvedere.js';
import {fly} from './flight.js';
import {palaceStep,palacePassage} from './palaceAccess.js';
import {snowPace} from './snowPace.js';
import {followRoad} from './roadFollow.js';
import {loftHeight,onLoft,enterLoftStair} from './familyChapel.js';
import {onDeck,enterTower} from './belfry.js';
import {churchPassage,churchFloor,inNave,latin,family,chapelHeight} from './churchPlan.js';
import {canStand,clamp,terrain,ground,wadeDepth,wadeLimit} from './estate.js';

export const eyeHeight=mounted=>mounted?2.52:1.69;
// Stroll, walk, brisk walk, jog and run in metres per second.
const footSpeeds=[1.35,2.65,5.1,6.6,8.5];
const trot=5.5, canter=11, gallop=16, shortStep=1.8, wadeSpeed=1.9;

// f and r are the forward and right components from both input devices.
// Keep a single position and heading when changing between foot and saddle.
export function travel(camera,dt,{f=0,r=0,maxStep=Infinity,cornerSpeed=Infinity,footPace=1,walking,quick,galloping,touch,survey,mounted,still,followRoads,turn},motion) {
  if(camera.stair) return;
  if(survey) {
    fly(camera,dt,f,r,terrain);
    motion.speed=motion.actualSpeed=motion.pace=motion.phase=motion.lean=motion.depth=0;
    motion.wading=motion.tooDeep=false;
    return;
  }
  const fromService=camera.service;
  const riding=mounted && !camera.inCastle && !camera.service && !camera.inSee && !camera.inChurch && !camera.inPalace;
  let depth=riding?wadeDepth(camera.x,camera.z):null;
  const scale=1/Math.max(1,Math.hypot(f,r));
  // Retain the original, faster default walk on touch screens.
  const pace=quick?footSpeeds.length-1:footPace;
  let speed=touch && pace===1?4.4:footSpeeds[pace];
  const horsePace=walking?3:galloping?2:quick?1:0;
  const footing=(f || r) && depth===null ? snowPace(camera,riding,riding?horsePace:pace) : 1;
  speed*=footing;
  const guide=followRoads && riding && f>0 && depth===null;
  // Slight thumb drift still reaches the movement calculation.
  const steering=turn || (touch && guide && Math.abs(r)<.10*f ? 0 : r);
  if(riding && f>0) {
    // Give the horse time to lengthen its stride. Releasing movement still stops at once.
    const gait=depth!==null?wadeSpeed:(walking?shortStep:galloping?gallop:quick?canter:trot)*footing;
    const target=guide && !steering ? Math.min(gait,motion.cornerSpeed??Infinity) : Math.min(gait,cornerSpeed);
    const start=motion.speed??0;
    // A collected horse takes several strides to regain its former gait.
    // Carry this recovery through the exit, never through a manual override.
    const guided=(guide && !steering) || Number.isFinite(maxStep);
    if(!guided || !start || depth!==null) motion.collecting=false;
    else if(target<gait && target<start) motion.collecting=true;
    const acceleration=motion.collecting?3.2:galloping?10:22;
    motion.speed=start+clamp(target-start,-22*dt,acceleration*dt);
    if(motion.speed>=gait) motion.collecting=false;
    speed=(start+motion.speed)/2;
  } else motion.speed=0;
  const forward=Math.min(f*scale*(riding && f<0?shortStep*footing:speed),maxStep/(dt||1));
  const right=r*scale*(riding?shortStep*footing:speed);
  followRoad(camera,motion,dt,guide?forward:0,steering);
  const x0=camera.x,z0=camera.z;
  if(forward || right) {
    // Even a gallop at low frame rates must respect narrow walls and banks.
    const n=Math.ceil(dt*Math.hypot(forward,right)/.18)||1;
    const c=Math.cos(camera.yaw),s=Math.sin(camera.yaw);
    let dx=(c*right+s*forward)*dt/n,dz=(s*right-c*forward)*dt/n;
    // Measure the extra ascent along the stride over one metre. Leave
    // road assist on its surveyed pace, along with rooms and shallow water.
    const stride=Math.hypot(dx,dz);
    if(stride && !riding && !camera.service && !camera.inPalace &&
       !camera.inChurch && !camera.inSee && !camera.inCastle && !camera.gallery &&
       forward*dt<maxStep) {
      const u=.5*dx/stride,v=.5*dz/stride;
      const rise=gradeLift(x0+u,z0+v)-gradeLift(x0-u,z0-v);
      if(rise>0) {
        const effort=1/(1+rise*2);
        dx*=effort;dz*=effort;
      }
    }
    // Only brake an outward stride. Turning, backing away and following
    // the contour remain possible even at the final survey line.
    if(Math.max(Math.abs(x0),Math.abs(z0))>2180) {
      const room=toEdge(x0,z0);
      if(room<54 && toEdge(x0+dx*n,z0+dz*n)<room) {
        const ease=.19+.81*clamp(room/54,0,1);
        dx*=ease;dz*=ease;
      }
    }
    // Leave room for the neck and head on approach. Backing and side
    // steps remain available if the rider turns to face a nearby wall.
    const hazard=roadWeather(camera.travelWeather?.());
    const clear=(x,z)=>{
      if((camera.service || camera.inPalace || camera.inSee || (Math.abs(x+21)<3 && Math.abs(z-318)<3)) && fireBlocked(camera,x,z,terrain)) return false;
      if(!riding && !camera.inPalace && !camera.inChurch && !camera.service) {
        const step=westStep(camera,x,z)??courtStep(camera,x,z);
        if(step!==null) return step;
      }
      if(camera.inCastle || (!riding && Math.abs(x-CASTLE.x)<6 && Math.abs(z-CASTLE.z)<6)) {
        const ok=castleStep(camera,x,z,riding);
        if(ok!==null) return ok;
      }
      if(z<-12650&&!riding){
        const ok=railStep(camera,x,z);
        if(ok!==null)return ok;
      }
      if(!riding && !camera.inPalace && !camera.inSee && !camera.inCastle && !camera.gallery && !camera.loft && !camera.belfry) {
        const passage=(!camera.inChurch?servicePassage(camera,x,z):null)
          ?? (!camera.service?churchPassage(camera,x,z):null);
        if(passage!==null) return passage;
      }
      if(camera.service) return serviceStep(camera,x,z);
      if(camera.belfry) return onDeck(x,z);
      if(camera.loft) return onLoft(x,z);
      if(!riding && !camera.inPalace && !camera.inChurch) {
        const passage=seePassage(camera,x,z);
        if(passage!==null) return passage;
        if(camera.inSee) return seeStep(camera,x,z);
      }
      if(camera.gallery && !camera.inPalace) return clearFloor(x,z,true);
      if(camera.inChurch) return inNave(x,z,camera.parish);
      // Test each axis of the same small step. Crossing changes the floor
      // and map, leaving the remaining stride and viewing direction intact.
      if(!riding) {
        const passage=palacePassage(camera,x,z);
        if(passage!==null) return passage;
        if(camera.inPalace) return palaceStep(camera,x,z);
      }
      // A rising shoreline may overtake a visitor on the exposed bed.
      // Permit retreat up the slope without opening deeper water.
      if(pondWater(camera.x,camera.z)!==null && pondWater(x,z)!==null &&
          (!riding || depth>wadeLimit) && terrain(x,z)>terrain(camera.x,camera.z)) return true;
      return canStand(x,z,riding,camera.y-eyeHeight(mounted)) && (!riding || forward<=0 || canStand(x+1.28*s,z-1.28*c,true));
    };
    const slow=Math.min(1,wadeSpeed/Math.hypot(forward,right));
    for(let i=0;i<n;i++) {
      // A gallop can cover more than a metre per frame. Limit the stride
      // as soon as the horse reaches the bank, even halfway through a frame.
      const step=depth===null?1:slow;
      const x=camera.x+dx*step,z=camera.z+dz*step;
      if(camera.inCastle && enterCastleStair(camera,dx,dz)) return;
      if(camera.parish===latin && enterTower(camera,dx,dz)) return;
      if(camera.parish===family && enterLoftStair(camera,dx,dz)) return;
      if(!riding && !camera.service && !camera.inSee && !camera.inChurch && !camera.inPalace && enterStair(camera,dx,dz)) return;
      // Check the entire stride before sliding along walls. Otherwise
      // a diagonal approach can slip sideways around a blocked centre.
      // If the weather worsens underfoot, allow movement back out.
      if(hazard) {
        const next=obstruction(x,z,hazard);
        if(next>(riding?.64:.76) && next>obstruction(camera.x,camera.z,hazard)) {
          motion.speed=0;
          break;
        }
      }
      if(dx && clear(x,camera.z)) camera.x=x;
      if(dz && clear(camera.x,z)) camera.z=z;
      if(riding) {
        depth=wadeDepth(camera.x,camera.z);
        if(depth!==null) motion.speed=Math.min(motion.speed,wadeSpeed);
      }
    }
  }

  motion.wading=depth!==null;
  motion.tooDeep=motion.wading &&
    wadeDepth(camera.x+1.55*Math.sin(camera.yaw),camera.z-1.55*Math.cos(camera.yaw))>wadeLimit;
  motion.depth=depth??0;

  // Use actual travel so that pushing against a closed wall stills the horse.
  const distance=Math.hypot(camera.x-x0,camera.z-z0);
  const actual=riding && dt>0 && distance>1e-8?distance/dt:0;
  motion.actualSpeed=actual;
  // Interpolate the animation between trot (1), canter (2) and gallop (3).
  const extension=clamp((actual-canter)/(gallop-canter),0,1);
  motion.pace=Math.min(2,actual/trot)+extension;
  if(!motion.pace) motion.speed=0;
  const longStride=clamp(motion.pace-1,0,1);
  const trotWeight=Math.min(motion.pace,1)-longStride;
  if(!riding || still) motion.phase=0;
  else {
    // 1.4, 1.9 and 2.2 strides per second at the three steady speeds.
    const cycles=walking && !motion.wading ? .85*Math.min(1,actual/shortStep):motion.wading?Math.min(1,actual/wadeSpeed):
      1.4*trotWeight+1.9*longStride+.3*extension;
    motion.phase=((motion.phase??0)+cycles*dt*2*Math.PI)%(2*Math.PI);
  }
  // Lean from the saddle without altering the user's chosen viewing angle.
  const relax=Math.exp(-8*dt);
  motion.lean=(!riding || still)?0:(motion.lean??0)*relax+extension*(1-relax);
  if(motion.lean<.001) motion.lean=0;
  if(camera.courtRise) {
    camera.y=palaceFloor+.055+camera.courtRise+eyeHeight(false);
    return;
  }
  if(camera.inCastle) {
    camera.y=CASTLE.y+towerFloors[camera.castleLevel]+eyeHeight(false);
    return;
  }
  if(camera.service) {
    camera.y=serviceBase(camera.service,terrain)+camera.serviceRise+eyeHeight(false);
    return;
  }
  if(camera.inPalace) {
    camera.y=palaceFloor+eyeHeight(false)+(camera.palaceRise??0);
    return;
  }
  if(camera.inSee) {
    camera.y=house.floor+camera.seeRise+eyeHeight(false);
    return;
  }
  if(camera.parish===family) camera.y=(camera.loft?22+loftHeight:chapelHeight(camera.x,camera.z))+eyeHeight(false);
  else if(camera.inChurch && camera.parish && !camera.belfry)
    camera.y=churchFloor(camera.parish,camera.x,camera.z,terrain)+eyeHeight(false);
  if(camera.inChurch) return;
  if(fromService && !camera.service) camera.y=ground(camera.x,camera.z)+eyeHeight(false);
  const lift=.016*trotWeight*Math.sin(2*motion.phase)+(.027*longStride+.006*extension)*Math.sin(motion.phase);
  const height=(camera.gallery?upper:westHeight(camera)??railHeight(camera)??ground(camera.x,camera.z,camera.y-eyeHeight(mounted)))+eyeHeight(mounted)+lift;
  const gap=height-camera.y;
  if(riding) {
    // Critically damp the saddle against a linearly changing road height.
    // Integrating the grade over the frame keeps the same lag at 20 and 60 Hz
    // and avoids changing the response abruptly when the gap crosses 10 cm.
    // A viewpoint jump may replace the eye position between movement ticks.
    if(motion.saddleEye!==camera.y) {
      motion.saddleHeight=undefined;
      motion.saddleVelocity=0;
    }
    if(still && motion.mounted!==mounted) {
      camera.y=height;
      motion.saddleVelocity=0;
    } else if(dt>0) {
      const omega=32, decay=Math.exp(-omega*dt);
      const start=motion.saddleHeight??height;
      const rise=(height-start)/dt;
      const offset=camera.y-start+2*rise/omega;
      const relative=(motion.saddleVelocity??0)-rise;
      const drift=(relative+omega*offset)*dt;
      camera.y=height-2*rise/omega+(offset+drift)*decay;
      motion.saddleVelocity=rise+(relative-omega*drift)*decay;
    }
    motion.saddleHeight=height;
    motion.saddleEye=camera.y;
  } else {
    motion.saddleHeight=undefined;
    motion.saddleVelocity=0;
    if(Math.abs(gap)<.001 || (still && motion.mounted!==mounted)) camera.y=height;
    else camera.y+=gap*(1-Math.exp(-dt*(Math.abs(gap)>.1?10:24)));
  }
  motion.mounted=mounted;
}

// Ease accelerated time back to real time before sharp turns and arrival.
// Look through short survey segments so a bend cannot appear in a single frame.
export function ridingRate(camera,route,dt) {
  const {points,rate,effectiveRate=1}=route;
  let limit=Math.min(8,rate,effectiveRate+8*dt);
  let x=camera.x,z=camera.z,distance=0;
  for(let i=1;i<points.length && distance<56;i++) {
    const [u,v]=points[i],dx=u-x,dz=v-z;
    const length=Math.hypot(dx,dz);
    distance+=length;
    const next=points[i+1];
    // Measure the surveyed bend, even when already banking into the turn.
    const start=i===1 ? route.legStart??points[0] : points[i-1];
    const ax=u-start[0],az=v-start[1];
    // A rounded right angle may consist entirely of 10-degree chords.
    // Compare the incoming tangent with the next few metres as a whole,
    // including the final part of a turn as the horse straightens out.
    const span=Math.hypot(ax,az);
    let turning=false,run=0;
    for(let j=i+1;j<points.length && run<6 && j<=i+24;j++) {
      const bx=points[j][0]-points[j-1][0],bz=points[j][1]-points[j-1][1];
      const len=Math.hypot(bx,bz);
      if(ax*bx+az*bz<.92*span*len) {turning=true;break;}
      run+=len;
    }
    // Keep the last few short chords at real time even when there
    // is too little of the arc left to meet the preview threshold.
    if(!next || turning || (distance<3 && span<1.2 &&
      ax*(next[0]-u)+az*(next[1]-v)<.995*span*Math.hypot(next[0]-u,next[1]-v))) {
      limit=Math.min(limit,Math.sqrt(1+1.4*Math.max(0,distance-10)));
      break;
    }
    x=u;z=v;
  }
  // Do not accelerate the clock while still turning onto the exit.
  if(route.heading!==undefined && points.length>1) {
    const [a,b]=route.legStart??points[0],[u,v]=points[1];
    if((u-a)*Math.sin(route.heading)-(v-b)*Math.cos(route.heading)<.992*Math.hypot(u-a,v-b))
      limit=Math.min(limit,1);
  }
  return Math.min(rate,Math.max(limit,effectiveRate-16*dt));
}
