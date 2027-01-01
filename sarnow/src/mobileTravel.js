// A short, slow thumb stroke is useful at a doorway. Keep full deflection,
// diagonals and the five selected speeds. A released stick never coasts.
export function walkingStick() {
  let a=0,b=0;
  function reset(){a=b=0;}
  function sample(x,y,dt,inside,threshold) {
    const m=Math.min(1,Math.hypot(x,y));
    if(!m || !(dt>0)) {reset();return [0,0];}
    if(x*a+y*b<0) reset();
    const gain=(.4+.6*m)*(threshold?.62:inside?.84:1);
    const response=-Math.expm1(-Math.min(dt,.1)*(m*gain<Math.hypot(a,b)?34:20));
    a+=(x*gain-a)*response;
    b+=(y*gain-b)*response;
    return [a,b];
  }
  return {sample,reset};
}

// Preview a fraction of the next bend with the eyes only. The solver,
// the saved heading and the direction of the rider's hands stay unchanged.
export function bendView() {
  let previous,angle=0;
  return (c,dt,still)=>{
    const route=c.mapRoute;
    if(route!==previous) {previous=route;angle=0;}
    if(still || !route?.following || route.paused || c.stair || c.inPalace || c.inSee ||
       c.service || c.inChurch || c.inCastle || c.boat || c.carriage || c.aerial ||
       !Number.isFinite(route.heading) || Math.abs(c.yaw-route.heading)>.075) return angle=0;
    const [,p,q]=route.points;
    let target=0;
    if(p && q) {
      const dx=q[0]-p[0],dz=q[1]-p[1],d=Math.hypot(c.x-p[0],c.z-p[1]);
      const delta=Math.atan2(dx,-dz)-route.heading;
      const turn=Math.atan2(Math.sin(delta),Math.cos(delta));
      const lead=c.mounted?6+Math.min(10,(c.pace||0)*3):3.6;
      if(Math.abs(turn)<2.65 && Math.hypot(dx,dz)>.15)
        target=Math.max(-.23,Math.min(.23,turn*.22))*Math.max(0,1-d/lead);
    }
    angle+=(target-angle)*-Math.expm1(-Math.max(0,dt)*9);
    return Math.abs(angle)<.001?0:angle;
  };
}

// A stall during a map jump is not sustained rendering pressure.
export function mobileLoad() {
  let slow=0,fast=0,limited=false,previous;
  return (now,held)=>{
    const dt=now-previous;
    previous=now;
    if(held || !(dt>0 && dt<250)) {slow=fast=0;return limited;}
    slow=dt>26?slow+1:Math.max(0,slow-2);
    fast=dt<21?fast+1:0;
    if(slow>=18) limited=true;
    if(fast>=120) limited=false;
    return limited;
  };
}

// A short look ahead follows the next leg, including a bend while the
// visitor looks sideways. Without a route, extrapolate observed movement.
export function approachPoint() {
  let px,pz,when;
  return (c,now)=>{
    const seconds=(now-when)/1000,dx=c.x-px,dz=c.z-pz;
    px=c.x;pz=c.z;when=now;
    if(!(seconds>0 && seconds<.55) || c.boat || c.stair || c.scope || c.aerial) return;
    const d=Math.hypot(dx,dz);
    if(d<.001 || d>seconds*160) return;
    const look=Math.min(42,d/seconds*2.4);
    const r=c.mapRoute;
    if(r?.following && !r.paused) {
      let remaining=look,x=c.x,z=c.z;
      for(let i=1;i<r.points.length && i<=24;i++) {
        const [a,b]=r.points[i],length=Math.hypot(a-x,b-z);
        if(length>remaining) return {x:x+(a-x)*remaining/length,z:z+(b-z)*remaining/length};
        x=a;z=b;remaining-=length;
      }
      return {x,z};
    }
    return {x:c.x+look*dx/d,z:c.z+look*dz/d};
  };
}
