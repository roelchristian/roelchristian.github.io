import {terrain} from './estate.js';
import {randomStream,TAU} from './mesh.js';
import {safeGround} from './mammalHabitat.js';

const {sin,cos,atan2,hypot,min,max,abs}=Math;
// Flight distance, walk and run (m/s), stride at either gait (m), pause (s).
// Hares sit tight until quite close. Yard animals merely give way.
const habits={
  squirrel:[4,.73,4.1,.26,.72,4],
  rabbit:[7,.63,5.7,.38,1.24,8],
  roe: [16,.75,9.2,.81,3.15,7],
  boar:[10,.68,4.8,.95,2.1,5],
  hare:[6,.82,6,.45,1.5,9],
  fox: [13,1.23,6.4,.57,1.42,3],
  cat: [3,.65,3.1,.35,.83,10],
  dog: [2,1.03,3.4,.60,1.3,5]
};

export function createAnimal(home,seed) {
  const {x,z,kind}=home,random=randomStream(Math.imul(seed,0x9e3779b1));
  const yaw=random()*TAU;
  return {home,kind,x,z,y:terrain(x,z),yaw,seed,random,phase:random()*TAU,
    speed:0,alert:0,time:0,shy:.87+.26*random(),heading:yaw,
    walk:0,rest:random()*habits[kind][5],flight:0,detour:0,watchTurn:0,wary:0,probe:0,quiet:0};
}

function wander(a) {
  const {home,random}=a;
  const x=home.x-a.x,z=home.z-a.z;
  // After a fright, work back towards cover in short stages.
  a.heading=hypot(x,z)>.56*home.radius ?
    atan2(x,z)+.95*(random()-.5) : a.yaw+3.8*(random()-.5);
  a.walk=1.3+random()*(['hare','rabbit','squirrel'].includes(a.kind)?1.6:5.5);
}

function move(a,dt,stride,limit) {
  const dx=sin(a.yaw),dz=cos(a.yaw);
  // Even at the lower software update rate a running animal cannot skip
  // a tree trunk. Stationary animals pay no cost for terrain queries.
  let left=a.speed*dt;
  while(left>0) {
    const step=min(.4,left),x=a.x+step*dx,z=a.z+step*dz;
    const old=(a.x-a.home.x)**2+(a.z-a.home.z)**2;
    const next=(x-a.home.x)**2+(z-a.home.z)**2;
    if((next>limit*limit && next>old) || !safeGround(x,z)) {
      a.speed=0;
      a.heading=a.yaw+(a.random()<.5?-1:1)*(1.65+.8*a.random());
      a.detour=.65;
      break;
    }
    a.x=x;a.z=z;
    a.phase+=step*TAU/stride;
    left-=step;
  }
  a.y=terrain(a.x,a.z);
}

// A few metres of foresight keep a bounding animal from repeatedly
// stopping at the same trunk. Prefer the opening nearest its escape line.
function opening(a,heading) {
  for(const offset of [0,.52,-.52,1,-1,1.45,-1.45]) {
    const angle=heading+offset,x=sin(angle),z=cos(angle);
    if(safeGround(a.x+1.45*x,a.z+1.45*z) && safeGround(a.x+2.8*x,a.z+2.8*z)) return angle;
  }
  return heading;
}

export function stepAnimal(a,dt,time,eye,riding,hour,vx=0,vz=0,alarmed=false) {
  a.time=time;
  if(!(dt>0)) return;
  dt=min(.25,dt);
  const [radius,walk,run,short,long,pause]=habits[a.kind];
  const x=a.x-eye[0],z=a.z-eye[2],distance=hypot(x,z,a.y-eye[1]+(riding?2.52:1.69));
  const roe=a.kind==='roe',wild=a.kind!=='cat' && a.kind!=='dog';
  // Project the visitor's movement towards the animal. A passing rider
  // gives less cause for alarm than a gallop straight at a feeding pair.
  const closing=max(0,(vx*x+vz*z)/max(.1,distance));
  const rush=wild?min(1,closing/9):0;
  const startle=radius*(a.shy*(riding?1.35:1)+rush*(roe?1.55:.72));
  // After several quiet seconds a feeding deer resumes browsing, while
  // remaining sensitive to a new approach.
  a.quiet=roe && distance>startle && distance<radius*2 && vx*vx+vz*vz<.09?a.quiet+dt:0;
  const watch=distance<max(startle*1.4,radius*1.9) && a.quiet<4+4*a.shy;
  a.detour=max(0,a.detour-dt);
  a.flight=max(0,a.flight-dt);
  a.wary=max(0,a.wary-dt);
  a.probe=max(0,a.probe-dt);
  if((distance<startle && (a.alert>.46 || distance<.65*startle || riding || rush>.5)) ||
      (alarmed && !a.wary)) {
    if(!a.flight) {
      a.walk=0;
      a.rest=2+3*a.random();
      a.detour=a.probe=0;
      if(roe) {
        // Break to the near side of the ride, clear of the horse's line.
        const side=x*vz-z*vx;
        const sign=abs(side)>.1?Math.sign(side):a.random()<.5?-1:1;
        a.escape=sign*(.48+.45*a.random());
        a.burst=3.6+1.7*a.random();
        a.line=atan2(x,z)+a.escape;
      } else {
        a.escape=(a.random()-.5)*.92;
        a.burst=(.44+.075*radius)*(wild?1.65:1);
      }
    }
    a.flight=a.burst;
    a.wary=a.flight+(roe?14:3);
  }
  a.alert+=((watch || a.wary?1:0)-a.alert)*(1-Math.exp(-dt*(watch?6:.8)));
  const bearing=atan2(-x,-z)-a.yaw;
  const look=watch && !a.flight?max(-1,min(1,atan2(sin(bearing),cos(bearing)))):0;
  a.watchTurn+=(look-a.watchTurn)*(1-Math.exp(-dt*6));
  let target=0;
  if(a.flight) {
    if(!a.detour && !a.probe) {
      if(roe) {
        // Hold the initial bearing through successive bounds. Continuously
        // adding an angle to a receding bearing would produce a spiral.
        if(x*sin(a.line)+z*cos(a.line)<0) a.line=atan2(x,z)+a.escape;
        a.heading=opening(a,a.line);
        a.probe=.18;
      } else a.heading=atan2(x,z)+a.escape;
    }
    target=run;
  } else if(!watch && !(roe && a.wary)) {
    if(a.walk>0) {
      a.walk-=dt;
      target=walk*a.shy;
      if(a.walk<=0) a.rest=pause*(.4+1.4*a.random());
    } else {
      // Timelapse alters the frequency of foraging, never the gait.
      const twilight=abs(hour-6)<1.7 || abs(hour-18)<1.7;
      const quiet=hour>8 && hour<16 && (a.kind==='fox'||a.kind==='boar');
      a.rest-=dt*(twilight?1.55:quiet?.45:1);
      if(a.rest<=0) wander(a);
    }
  }
  const turn=atan2(sin(a.heading-a.yaw),cos(a.heading-a.yaw));
  const arc=dt*(a.flight?6.5:2.4);
  a.yaw+=max(-arc,min(arc,turn));
  target*=max(0,cos(turn));
  const change=dt*(a.flight?2.8*run:1.8*run);
  a.speed+=max(-change,min(change,target-a.speed));
  if(a.speed>0) {
    const stride=short+(long-short)*max(0,(a.speed-walk)/(run-walk));
    move(a,dt,stride,roe && a.flight?Infinity:a.home.radius+radius*1.5);
  }
}
