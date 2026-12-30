import {roadRoutes} from './roadRoutes.js';

// Measure distance along each centreline once. Segment lengths vary from
// centimetres at the gate to over 70 metres in the stable yard.
const routes=roadRoutes.map(({points,width})=>{
  let length=0;
  const segments=[];
  for(let i=1;i<points.length;i++) {
    const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z;
    const span=Math.hypot(dx,dz);
    if(!span) continue;
    segments.push({x,z,u:dx/span,v:dz/span,start:length,span});
    length+=span;
  }
  const loop=Math.hypot(points[0][0]-points.at(-1)[0],points[0][1]-points.at(-1)[1])<.01;
  // Reject remote roads before projecting onto individual bends.
  let left=Infinity,right=-Infinity,near=Infinity,far=-Infinity;
  const radius=width/2;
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

// At a crossing keep the current road. Only choose another at its end,
// preferring the forward continuation and allowing a turn at a T junction.
function choose(x,z,u,v,previous) {
  let best=Infinity,choice;
  for(const route of routes) {
    if(route===previous || x<route.left || x>route.right || z<route.near || z>route.far) continue;
    const hit=project(route,x,z);
    if(hit.distance>route.radius) continue;
    const alignment=u*hit.segment.u+v*hit.segment.v;
    if(!previous && Math.abs(alignment)<.65) continue; // Riding across the road.
    for(const dir of [1,-1]) {
      if(alignment*dir < -.1) continue;
      const remaining=dir===1?route.length-hit.position:hit.position;
      if(!route.loop && remaining<1) continue;
      const score=hit.distance/route.radius+1-alignment*dir;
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
  const s=route.segments.find(s=>position<=s.start+s.span)??route.segments.at(-1);
  return [s.x+s.u*(position-s.start),s.z+s.v*(position-s.start)];
}

export function followRoad(camera,motion,dt,speed,steering) {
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
    if(hit.distance>route.radius+.35) hit=null;
  }
  if(!hit) hit=choose(x,z,Math.sin(yaw),-Math.cos(yaw));
  motion.road=hit;
  if(!hit) return;

  const {route,dir,position}=hit;
  const ahead=2.4+speed*.11;
  const remaining=dir===1?route.length-position:position;
  let target;
  if(!route.loop && remaining<ahead) {
    const end=dir===1?route.length:0;
    const [a,b]=pointAt(route,end);
    const last=dir===1?route.segments.at(-1):route.segments[0];
    const next=choose(a,b,dir*last.u,dir*last.v,route);
    if(!next && remaining===0) {
      motion.road=null;
      return;
    }
    if(next) {
      target=pointAt(next.route,next.position+next.dir*(ahead-remaining));
      if(remaining<.4*ahead) motion.road=next;
    }
  }
  target??=pointAt(route,position+dir*ahead);
  const angle=Math.atan2(target[0]-x,z-target[1])-yaw;
  const delta=Math.atan2(Math.sin(angle),Math.cos(angle));
  // Limit the turn on entry from the verge and at sharp junctions.
  const limit=dt*(2.6+.22*speed);
  const turn=delta*(1-Math.exp(-dt*(6+speed*.55)));
  camera.yaw+=Math.max(-limit,Math.min(limit,turn));
}
