import {roadRoutes} from './roadRoutes.js';

// Measure distance along each centreline once. Segment lengths vary from
// centimetres at the gate to over 70 metres in the stable yard.
const routes=roadRoutes.map(({points,width,hairpins,lateralLimit=4.4,widenAt=Infinity,courtWidth=width})=>{
  let length=0;
  const segments=[];
  for(let i=1;i<points.length;i++) {
    const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z;
    const span=Math.hypot(dx,dz);
    if(!span) continue;
    segments.push({radius:(i>widenAt?courtWidth:width)/2,index:segments.length,x,z,u:dx/span,v:dz/span,start:length,span});
    length+=span;
  }
  // The bridleway hairpins consist of short, individually gentle chords.
  // Estimate the radius at each join once, for both directions of travel.
  if(hairpins) for(let i=1;i<segments.length;i++) {
    const a=segments[i-1],b=segments[i];
    const turn=Math.hypot(b.u-a.u,b.v-a.v);
    if(turn>.01) b.pace=Math.max(3,Math.sqrt(lateralLimit*(a.span+b.span)/(2*turn)));
  }
  const loop=Math.hypot(points[0][0]-points.at(-1)[0],points[0][1]-points.at(-1)[1])<.01;
  // Reject remote roads before projecting onto individual bends.
  let left=Infinity,right=-Infinity,near=Infinity,far=-Infinity;
  const radius=Math.max(width,courtWidth)/2;
  for(const [x,z] of points) {
    left=Math.min(left,x-radius);right=Math.max(right,x+radius);
    near=Math.min(near,z-radius);far=Math.max(far,z+radius);
  }
  return {segments,length,loop,radius,left,right,near,far};
});

function project(route,x,z) {
  let best=Infinity,segment,position;
  for(const s of route.segments) {
    const a=x-s.x,b=z-s.z;
    const t=Math.min(s.span,Math.max(0,a*s.u+b*s.v));
    const d=(a-t*s.u)**2+(b-t*s.v)**2;
    if(d<best) {
      best=d;
      segment=s;
      position=s.start+t;
    }
  }
  return {route,segment,position,distance:Math.sqrt(best)};
}

// Use the same surveyed width for short map journeys and for road capture.
// Open ground is often passable across the inside of a road bend.
export function roadAt(x,z) {
  let best;
  for(const route of routes) {
    if(x<route.left || x>route.right || z<route.near || z>route.far) continue;
    const hit=project(route,x,z);
    if(hit.distance<=hit.segment.radius && (!best || hit.distance<best.distance)) best=hit;
  }
  return best;
}

// A single road can turn as sharply as a junction. Preview the next
// braking distance in either direction, including the seam of a circuit.
function bendSpeed({route,segment,position,dir}) {
  const line=route.segments;
  let distance=dir>0?segment.start+segment.span-position:position-segment.start;
  let limit=Infinity;
  for(let n=0;n<line.length && distance<31;n++) {
    let i=segment.index+dir;
    if(i<0 || i===line.length) {
      if(!route.loop) break;
      i=dir>0?0:line.length-1;
    }
    const next=line[i],cosine=segment.u*next.u+segment.v*next.v;
    const paceAtJoin=(dir>0?next:segment).pace;
    if(paceAtJoin) limit=Math.min(limit,Math.sqrt(paceAtJoin**2+9.6*Math.max(0,distance-3.5)));
    if(cosine<.88) {
      const radius=Math.min(3.6,route.radius*1.5)*Math.sqrt((1+cosine)/(1-cosine));
      const pace=Math.max(2.4,Math.sqrt(lateralLimit*Math.max(0,radius)));
      limit=Math.min(limit,Math.sqrt(pace*pace+9.6*Math.max(0,distance-3.5)));
    }
    segment=next;
    distance+=next.span;
  }
  return limit;
}

// At a crossing keep the current road. Only choose another at its end,
// preferring the forward continuation and allowing a turn at a T junction.
function choose(x,z,u,v,previous) {
  let best=Infinity,choice;
  for(const route of routes) {
    if(route===previous || x<route.left || x>route.right || z<route.near || z>route.far) continue;
    const hit=project(route,x,z);
    if(hit.distance>hit.segment.radius) continue;
    const [a,b]=previous?pointAt(route,hit.position):[x,z];
    for(const dir of [1,-1]) {
      const remaining=dir===1?route.length-hit.position:hit.position;
      if(!route.loop && remaining<1) continue;
      // At a vertex the nearest chord can belong to the opposite arm.
      // Judge each exit by the line the horse will actually take.
      let alignment=dir*(u*hit.segment.u+v*hit.segment.v);
      if(previous) {
        const [c,d]=pointAt(route,hit.position+dir*(route.loop?6:Math.min(6,remaining)));
        alignment=(u*(c-a)+v*(d-b))/(Math.hypot(c-a,d-b)||1);
      }
      if(alignment<(previous?-.16:.65)) continue;
      const score=hit.distance/hit.segment.radius+1-alignment;
      if(score<best) {
        best=score;
        choice={...hit,dir};
      }
    }
  }
  return choice;
}

function pointAt(route,position) {
  if(route.loop) position=(position+route.length)%route.length;
  // Extrapolate along the final tangent when looking past a dead end.
  const line=route.segments;
  let left=0,right=line.length-1;
  while(left<right) {
    const mid=(left+right)>>1;
    if(position>line[mid].start+line[mid].span) left=mid+1;
    else right=mid;
  }
  const s=line[left];
  return [s.x+s.u*(position-s.start),s.z+s.v*(position-s.start)];
}

export function followRoad(camera,motion,dt,speed,steering) {
  motion.cornerSpeed=Infinity;
  // Give a deliberate turn time to carry the horse clear of the road.
  if(!speed || steering) {
    motion.road=null;
    motion.steerDelay=speed && steering ? .8 : 0;
    return;
  }
  if(motion.steerDelay>0) {
    motion.steerDelay-=dt;
    return;
  }
  const {x,z,yaw}=camera;
  let hit;
  if(motion.road) {
    const {route,dir}=motion.road;
    hit=project(route,x,z);
    hit.dir=dir;
    if(hit.distance>hit.segment.radius+.35) hit=null;
  }
  if(!hit) hit=choose(x,z,Math.sin(yaw),-Math.cos(yaw));
  motion.road=hit;
  if(!hit) return;

  const {route,dir,position}=hit;
  motion.cornerSpeed=bendSpeed(hit);
  const ahead=Math.min(2.4+speed*.11,1.35+route.radius*1.1);
  const preview=ahead+Math.min(route.radius*1.45,speed*.24);
  const remaining=dir===1?route.length-position:position;
  let target;
  if(!route.loop && remaining<31) {
    const end=dir===1?route.length:0;
    const [a,b]=pointAt(route,end);
    const last=dir===1?route.segments.at(-1):route.segments[0];
    const next=choose(a,b,dir*last.u,dir*last.v,route);
    if(!next && remaining===0) {
      motion.road=null;
      return;
    }
    if(next) {
      // The two survey lines can overlap without meeting exactly.
      // Start the exit tangent on the new centreline.
      const [e,f]=pointAt(next.route,next.position);
      const [c,d]=pointAt(next.route,next.position+next.dir*4);
      const cosine=(last.u*(c-e)+last.v*(d-f))*dir/4;
      // Bring the horse back to a trot before a right-angle turn.
      // At 4.8 m/s² a gallop takes 24 m to shed speed. Allow a stride
      // before the corner and carry the shorter gait into the exit.
      if(cosine<.5) {
        // A broad turning circle allows a rolling approach at a canter.
        const pace=next.route.loop && next.route.radius>=2.5 ? 11 : 5.5;
        motion.cornerSpeed=Math.min(motion.cornerSpeed,Math.sqrt(pace**2+9.6*Math.max(0,remaining-2.4)));
      }
      const extra=Math.min(preview-ahead,next.route.radius*1.45)*Math.min(1,Math.max(0,(.93-cosine)*1.4));
      const reach=ahead+extra;
      if(remaining<reach) {
        // Anticipate tighter turns sooner, then ease onto the outgoing
        // line as the rider crosses the common part of the two beds.
        const handoff=Math.min(.86*next.route.radius,.4*ahead+.22*extra);
        const t=Math.min(1,(reach-remaining)/(reach-handoff));
        const along=((x-e)*(c-e)+(z-f)*(d-f))*.25;
        const look=reach-remaining+(along+ahead-reach+remaining)*t*t*(3-2*t);
        target=pointAt(next.route,next.position+next.dir*look);
        if(remaining<handoff) motion.road=next;
      }
    }
  }
  // Fade from the distance left on the incoming leg to the projection
  // on the exit. By the time the nearest leg changes both aims agree.
  const leg=hit.segment,exit=route.segments[leg.index+dir];
  if(!target && exit && leg.u*exit.u+leg.v*exit.v<.88) {
    const t=dir===1?leg.span:0;
    const left=(leg.start+t-position)*dir;
    if(left<ahead) {
      const dx=x-leg.x-leg.u*t,dz=z-leg.z-leg.v*t;
      const out=(dx*exit.u+dz*exit.v)*dir;
      const f=Math.min(1,(ahead-left)/(.85*ahead));
      const reach=ahead-left+(out+left)*f*f*(3-2*f);
      target=pointAt(route,leg.start+t+dir*Math.max(0,reach));
    }
  }
  target??=pointAt(route,position+dir*ahead);
  const angle=Math.atan2(target[0]-x,z-target[1])-yaw;
  const delta=Math.atan2(Math.sin(angle),Math.cos(angle));
  // Limit the turn on entry from the verge and at sharp junctions.
  // Keep the shorter stride through the apex. The nearest segment
  // changes before the shoulders have aligned with the outgoing road.
  if(Math.abs(delta)>.14 && speed<7) motion.cornerSpeed=Math.min(motion.cornerSpeed,Math.max(3.2,speed));
  const limit=dt*1.65;
  const turn=delta*(1-Math.exp(-dt*(6+speed*.55)));
  camera.yaw+=Math.max(-limit,Math.min(limit,turn));
}
