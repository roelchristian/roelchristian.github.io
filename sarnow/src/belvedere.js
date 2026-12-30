// Island Belvedere. Dimensions in metres above lake level. Both the stair
// mesh and the guided walk use the same pitch, centre and landing angles.
import {box,ring,quad,tri,TAU,surface,tint} from './mesh.js';

export const centre={x:-98,z:450}, lower=5.43, upper=11.37;
export const spiral={x:centre.x-2,z:centre.z+.45,r:1.36};
const steps=36, rise=(upper-lower)/steps, mouth=.47;
const exit=2*TAU-Math.PI/4, arc=exit-2*mouth;
const iron=0x29433f, gold=0xbf9855, oak=0x885632, stone=0xdccdb1, marble=0xf0ede4;
const point=(a,r,y)=>[spiral.x+r*Math.cos(a),y,spiral.z+r*Math.sin(a)];
const helix=(i,r,h=0)=>point(mouth+i*arc/steps,r,lower+i*rise+h);
const base=point(0,2,lower),top=point(exit,2.22,upper);
export const benches=[.5,1.5,3.5,8.5].map(i=>{
  const a=i*TAU/10;
  return {x:centre.x+4.08*Math.cos(a),z:centre.z+4.08*Math.sin(a),a};
});
export function atBelvedere(x,z) {
  return (x-centre.x)**2+(z-centre.z)**2<6.45**2;
}
export function clearFloor(x,z,gallery=false) {
  if((x-spiral.x)**2+(z-spiral.z)**2<1.63**2) return false;
  if(gallery) return (x-centre.x)**2+(z-centre.z)**2<=4.47**2;
  return !benches.some(b=>{
    const u=x-b.x,v=z-b.z,c=Math.cos(b.a),s=Math.sin(b.a);
    return Math.abs(c*u+s*v)<.56 && Math.abs(c*v-s*u)<1.32;
  });
}
export function atStair(camera) {
  const p=camera.gallery?top:base;
  return Math.hypot(camera.x-p[0],camera.z-p[2])<1.66 &&
    (camera.x-spiral.x)*(p[0]-spiral.x)+(camera.z-spiral.z)*(p[2]-spiral.z)>2;
}

// Test the next walking substep against the opening in the rail. A pass
// across the landing or a step away from the flight must leave it alone.
export function enterStair(camera,dx,dz) {
  const x=camera.x+dx-spiral.x,z=camera.z+dz-spiral.z;
  if(x*x+z*z>1.94**2) return false;
  const a=camera.gallery?exit:0,c=Math.cos(a),s=Math.sin(a);
  const along=x*c+z*s,across=z*c-x*s;
  if(along<=0 || Math.abs(across)>along*Math.tan(mouth)) return false;
  if(dx*c+dz*s>=-.55*Math.hypot(dx,dz)) return false;
  return startStair(camera);
}

// The outer rail opens radially at both landings. Ease from the flight
// to the gallery, facing the palace through the gap between two columns.
const smooth=t=>t*t*(3-2*t);
const blend=(a,b,t)=>a+(b-a)*smooth(t);
const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*smooth(t);
function route(t,down) {
  const u=Math.min(1,Math.max(0,(t-.1)/.8));
  let a=mouth+u*arc,r=.98;
  if(t<.1) {
    a=blend(0,mouth,t*10);
    r=blend(2,.98,Math.min(1,t*13));
  } else if(t>.9) {
    a=blend(exit-mouth,exit,(t-.9)*10);
    r=blend(.98,2.22,Math.max(0,(t-.92)/.08));
  }
  const [x,y,z]=point(a,r,lower+(upper-lower)*u);
  let yaw=a+(down?-.49:Math.PI+.49);
  if(t<.1) yaw=turn(down?Math.PI/2:-Math.PI/2,yaw,t*10);
  if(t>.9) yaw=turn(yaw,down?-2.36:.19,Math.min(1,(t-.9)*10));
  const pitch=down?-.44:.12;
  return {x,y,z,yaw,pitch:blend(-.125,pitch,Math.min(1,t*10,(1-t)*10))};
}
export function startStair(camera) {
  if(camera.stair || !atStair(camera)) return false;
  const {x,y,z,yaw,pitch,gallery}=camera;
  camera.stair={down:!!gallery,time:0,from:{x,y,z,yaw,pitch}};
  return true;
}
export function walkStair(camera,dt,eye,skip=false) {
  const trip=camera.stair;
  if(!trip) return;
  trip.time+=dt;
  const t=skip?1:Math.max(0,Math.min(1,(trip.time-.62)/9.6));
  const dest=route(trip.down?1-t:t,trip.down);
  dest.y+=eye;
  if(!skip && trip.time<.62) {
    const k=trip.time/.62;
    for(const key of ['x','y','z','pitch']) dest[key]=blend(trip.from[key],dest[key],k);
    dest.yaw=turn(trip.from.yaw,dest.yaw,k);
  }
  Object.assign(camera,dest);
  if(t===1) {
    camera.gallery=!trip.down;
    camera.stair=null;
  }
}

// A ring of flagstones with a real opening around the offset stair.
// Intersect rays from the newel with the circular cornice.
function floorSlab() {
  const dx=spiral.x-centre.x,dz=spiral.z-centre.z;
  function edge(i,h,R) {
    const a=i*TAU/96, d=dx*Math.cos(a)+dz*Math.sin(a);
    return point(a,Math.sqrt(R*R-dx*dx-dz*dz+d*d)-d,upper+h);
  }
  const inner=(i,h)=>point(i*TAU/96,spiral.r,upper+h);
  surface(16);
  const courses=[[0,5.94],[-.09,5.94],[-.16,5.76],[-.34,5.76],[-.44,5.94]];
  for(let i=0;i<96;i++) {
    const j=i+1;
    quad(inner(i,0),inner(j,0),edge(j,0,5.94),edge(i,0,5.94),tint(stone,i%2?.98:1));
    quad(inner(i,-.44),inner(j,-.44),edge(j,-.44,5.94),edge(i,-.44,5.94),0xd8c7a6);
    quad(inner(i,-.44),inner(j,-.44),inner(j,0),inner(i,0),iron);
    // Gilt fillet on the fascia, and two bands framing the soffit.
    quad(edge(i,-.204,5.77),edge(j,-.204,5.77),edge(j,-.245,5.77),edge(i,-.245,5.77),gold);
    for(const R of [4.22,4.39])
      quad(edge(i,-.45,R),edge(j,-.45,R),edge(j,-.45,R+.065),edge(i,-.45,R+.065),iron);
    for(let k=1;k<courses.length;k++) {
      const a=courses[k-1],b=courses[k];
      quad(edge(i,...a),edge(j,...a),edge(j,...b),edge(i,...b),k===3?0xa5987f:stone);
    }
    for(const R of [4.56,4.72]) quad(edge(i,.008,R),edge(j,.008,R),edge(j,.008,R+.055),edge(i,.008,R+.055),iron);
  }
  surface(0);
}
function staircase(spar) {
  const {x,z,r}=spiral;
  ring(x,lower,z,.145,upper-lower+1.06,.145,iron,16);
  for(let i=0;i<steps;i++) {
    const y=lower+i*rise;
    const p=(j,width,h=0)=>point(mouth+j*arc/steps,width,y+h);
    const tread=(h,col)=>quad(p(i,.14,h),p(i,r,h),p(i+1,r,h),p(i+1,.14,h),col);
    surface(23);
    tread(rise,i%2?0xb98554:0xad794e);
    surface(0);
    tread(rise-.065,iron);
    quad(p(i,.14),p(i,r),p(i,r,rise),p(i,.14,rise),iron);
    quad(p(i,r,-.1),p(i+1,r,-.1+rise),p(i+1,r,rise),p(i,r,rise),iron);
    spar(p(i,.14,rise+.008),p(i,r,rise+.008),.024,gold);
    if(i%3===0) ring(x,y+.07,z,.169,.046,.169,gold,12);
    for(const k of [i,i+.5]) {
      const [u,,v]=helix(k,r);
      ring(u,y+.05,v,.021,.99+(k-i)*rise,.021,iron,6);
      ring(u,y+.83+(k-i)*rise,v,.041,.056,.041,gold,6);
    }
    spar(helix(i,r,1.05),helix(i+1,r,1.05),.066,oak);
    spar(helix(i,r,.33),helix(i+1,r,.33),.03,iron);
  }
  // A full tread at either end connects the spiral to the level floor.
  for(const [a,y] of [[0,lower],[exit,upper]]) {
    for(let i=-2;i<2;i++) {
      const pt=(j,R,h)=>point(a+j*mouth/2,R,y+h);
      quad(pt(i,.14,.01),pt(i,r+.012,.01),pt(i+1,r+.012,.01),pt(i+1,.14,.01),oak);
      quad(pt(i,r,-.08),pt(i+1,r,-.08),pt(i+1,r,.01),pt(i,r,.01),iron);
    }
  }
  // Guard the well, leaving only the upper landing open.
  const lip=(i,h)=>point(exit+mouth+i*(TAU-2*mouth)/38,r,upper+h);
  for(let i=0;i<=38;i++) {
    const [u,y,v]=lip(i,0);
    ring(u,y,v,i%19?.021:.048,1.02,i%19?.021:.048,iron,6);
    if(i%19===0) ring(u,y+1,v,.065,.105,.037,gold,8);
    if(i) for(const h of [.16,.91,1.02]) spar(lip(i-1,h),lip(i,h),h===1.02?.063:.026,h===1.02?oak:iron);
  }
  ring(x,upper+1,z,.21,.105,.18,gold,14);
  ring(x,upper+1.105,z,.18,.17,.04,iron,14);
}
function seats() {
  // Honed marble slabs on paired moulded supports with a recessed apron.
  surface(67);
  for(const {x,z,a} of benches) {
    const part=(u,v,y,w,d,h,col=marble)=>box(x+u*Math.cos(a)-v*Math.sin(a),
      lower+y,z+u*Math.sin(a)+v*Math.cos(a),w,h,d,col,a);
    for(const v of [-.69,.69]) {
      part(0,v,-.025,.51,.29,.098,0xc9c6bd);
      part(0,v,.073,.44,.235,.047);
      part(0,v,.12,.36,.19,.19);
      part(0,v,.31,.44,.23,.063);
    }
    part(.055,0,.249,.16,1.48,.106,0xc6c5be);
    part(0,0,.367,.52,2.06,.038,0xd2d0c6);
    part(0,0,.405,.58,2.12,.084);
    part(0,0,.489,.55,2.09,.018);
  }
  surface(0);
}
export function buildGallery(spar) {
  floorSlab();
  staircase(spar);
  seats();
}
