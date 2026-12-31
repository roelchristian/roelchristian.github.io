import {pondWater} from './ponds.js';
import {CASTLE,towerFloors} from './castlePlan.js';
import {castleStep,enterCastleStair} from './castleTower.js';
import {railHeight,railStep} from './railFloors.js';
import {toEdge} from './forestPlan.js';
import {palaceFloor} from './palaceThresholds.js';
import {windLibrary} from './libraryGallery.js';
import {serviceOnFoot,servicePassage,serviceStep,serviceBase} from './servicePlan.js';
import {house} from './grounds.js';
import {seeOnFoot,seeStep,seePassage} from './seeAccess.js';
import {clearFloor,upper,enterStair} from './belvedere.js';
import {fly} from './flight.js';
import {palaceOnFoot,palaceStep,palacePassage} from './palaceAccess.js';
import {followRoad} from './roadFollow.js';
import {loftHeight,onLoft,enterLoftStair} from './familyChapel.js';
import {onDeck,enterTower} from './belfry.js';
import {churchOnFoot,churchPassage,churchFloor,inNave,latin,family,chapelHeight} from './churchPlan.js';
import {footing,stoneRise,crossing} from "./footing.js";
import {builtSteps,lowObstacle,canStand,clamp,terrain,ground,wadeDepth,wadeLimit} from './estate.js';

export const eyeHeight=mounted=>mounted?2.52:1.69;
// Stroll, walk, brisk walk, jog and run in metres per second.
const footSpeeds=[1.35,2.65,5.1,6.6,8.5];
const trot=5.5, canter=11, gallop=16, shortStep=1.8, wadeSpeed=1.9;

// f and r are the forward and right components from both input devices.
// Keep a single position and heading when changing between foot and saddle.
export function travel(camera,dt,{f=0,r=0,maxStep=Infinity,cornerSpeed=Infinity,footPace=1,walking,quick,galloping,touch,survey,mounted,still,followRoads,turn},motion) {
  const outside=()=>!(mounted||survey||camera.stair||camera.inCastle||camera.service||camera.inSee||
    camera.inChurch||camera.inPalace||camera.gallery||camera.loft||camera.belfry||camera.railRise);
  camera.footLift=camera.tuck=0;
  if(!outside() || motion.lastX!==camera.x || motion.lastZ!==camera.z) {
    motion.grade=null;
    camera.passed=null;
    motion.crossing=null;
    motion.approach=0;
  }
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
  const guide=followRoads && riding && f>0 && depth===null;
  // Slight thumb drift still reaches the movement calculation.
  const steering=turn || (touch && guide && Math.abs(r)<.10*f ? 0 : r);
  if(riding && f>0) {
    // Give the horse time to lengthen its stride. Releasing movement still stops at once.
    const gait=depth!==null?wadeSpeed:walking?shortStep:galloping?gallop:quick?canter:trot;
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
  const forward=Math.min(f*scale*(riding && f<0?shortStep:speed),maxStep/(dt||1));
  const right=r*scale*(riding?shortStep:speed);
  followRoad(camera,motion,dt,guide?forward:0,steering);
  const x0=camera.x,z0=camera.z;
  const stride=Math.hypot(forward,right);
  if(!stride || forward<2)motion.approach=0;
  if(!motion.crossing && stride) {
    // Even a gallop at low frame rates must respect narrow walls and banks.
    const n=Math.ceil(dt*Math.hypot(forward,right)/.18)||1;
    const c=Math.cos(camera.yaw),s=Math.sin(camera.yaw);
    let dx=(c*right+s*forward)*dt/n,dz=(s*right-c*forward)*dt/n;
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
    const clear=(x,z)=>{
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
      if(camera.gallery) return clearFloor(x,z,true);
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
      return canStand(x,z,riding) && (!riding || forward<=0 || canStand(x+1.28*s,z-1.28*c,true));
    };
    const slow=Math.min(1,wadeSpeed/Math.hypot(forward,right));
    const length=Math.hypot(dx,dz)||1,u=dx/length,v=dz/length;
    if(u*motion.dirX+v*motion.dirZ<.92)motion.approach=0;
    motion.dirX=u; motion.dirZ=v;
    for(let i=0;i<n;i++) {
      // A gallop can cover more than a metre per frame. Limit the stride
      // as soon as the horse reaches the bank, even halfway through a frame.
      // Doorways have their own sill and floor transitions. The underlying
      // terrain may be well below the actual surface inside a doorway.
      const walkingOutside=outside() && pondWater(camera.x,camera.z)===null &&
        !churchOnFoot(camera.x,camera.z) && !serviceOnFoot(camera.x,camera.z) &&
        !seeOnFoot(camera.x,camera.z) && !palaceOnFoot(camera.x,camera.z);
      let step=depth===null?1:slow;
      if(walkingOutside) {
        // Reuse a survey over a few centimetres of the same heading.
        let g=motion.grade;
        if(!g || (camera.x-g.x)**2+(camera.z-g.z)**2>.0144 || g.u*u+g.v*v<.998) {
          const {x,z}=camera;
          const stairs=builtSteps(x,z) || builtSteps(x+.52*u,z+.52*v);
          g=motion.grade={x,z,u,v,rate:stairs?1:footing(ground,x,z,u,v)};
        }
        step=g.rate;
        const rock=stoneRise(camera.x,camera.z);
        if(rock)step/=1+3*rock;
        if(!step)break;
      }
      const x=camera.x+dx*step,z=camera.z+dz*step;
      if(camera.inCastle && enterCastleStair(camera,dx,dz)) return;
      if(camera.parish===latin && enterTower(camera,dx,dz)) return;
      if(camera.inPalace && windLibrary(camera,dx,dz,dt/n)) {
        // The next substep follows the new tangent even at running pace.
        const c=Math.cos(camera.yaw),s=Math.sin(camera.yaw);
        dx=(c*right+s*forward)*dt/n;
        dz=(s*right-c*forward)*dt/n;
        continue;
      }
      if(camera.parish===family && enterLoftStair(camera,dx,dz)) return;
      if(!riding && !camera.service && !camera.inSee && !camera.inChurch && !camera.inPalace && enterStair(camera,dx,dz)) return;
      const a=camera.x,b=camera.z;
      let base;
      const safe=(X,Z)=>!walkingOutside ||
        (Math.abs(ground(X,Z)-(base??=ground(a,b)))<=.29 &&
         stoneRise(X,Z)<=Math.max(.56,stoneRise(a,b)));
      if(walkingOutside && forward>0 && Math.abs(right)<.4*forward) {
        const item=lowObstacle(x,z,u,v,motion.approach>=1.15 && forward*step>=2.2);
        if(item) {
          const move=crossing(a,b,u,v,item,canStand,ground);
          if(move && move.d<=maxStep-Math.hypot(a-x0,b-z0)) {
            motion.crossing=move;
            motion.approach=0;
            break;
          }
        }
      }
      if(dx && safe(x,b) && clear(x,b)) camera.x=x;
      if(dz && safe(camera.x,z) && clear(camera.x,z)) camera.z=z;
      const moved=Math.hypot(camera.x-a,camera.z-b);
      motion.approach=walkingOutside && forward*step>=2 && moved>.85*length*step?
        (motion.approach||0)+moved:0;
      if(riding) {
        depth=wadeDepth(camera.x,camera.z);
        if(depth!==null) motion.speed=Math.min(motion.speed,wadeSpeed);
      }
    }
  }

  // Finish a committed step or jump even when the key or thumb is released.
  const jump=motion.crossing;
  if(jump) {
    camera.passed=jump;
    const t=Math.min(1,(jump.time+=dt)/jump.duration),arc=4*t*(1-t);
    camera.x=jump.x+jump.u*jump.d*t;
    camera.z=jump.z+jump.v*jump.d*t;
    camera.footLift=jump.step?.52*Math.min(1,arc*1.48):.565*arc;
    camera.tuck=jump.step?.14*Math.sin(2*Math.PI*t)**2:.61*Math.min(1,arc*1.45);
    if(t===1)motion.crossing=null;
  } else if(outside()) {
    camera.footLift=stoneRise(camera.x,camera.z);
    if(camera.passed && Math.hypot(camera.x-camera.passed.x,camera.z-camera.passed.z)>6)
      camera.passed=null;
  } else {
    motion.grade=null;
    camera.passed=null;
  }
  motion.lastX=camera.x; motion.lastZ=camera.z;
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
  const height=(camera.gallery?upper:railHeight(camera)??ground(camera.x,camera.z))+eyeHeight(mounted)+lift;
  const gap=height+camera.footLift-camera.y;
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
    if(jump || Math.abs(gap)<.001 || (still && motion.mounted!==mounted)) camera.y=height+camera.footLift;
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
