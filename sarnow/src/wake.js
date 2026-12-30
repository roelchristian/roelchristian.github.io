import {skiffPose} from './landing.js';

// A short history of the stern and the two blades. Store positions in
// lake coordinates so old waves do not turn when the helm goes over.
export function skiffTrail() {
  const points=new Float32Array(9*4),blades=new Float32Array(4*4);
  const result={points,blades,active:false};
  let last=-Infinity,sample=0,stroke=-Infinity,vessel,immersed=false,direction=1;
  function clear() {
    points.fill(0);blades.fill(0);
    for(let i=2;i<points.length;i+=4) points[i]=-100;
    sample=stroke=-Infinity;
    immersed=result.active=false;
  }
  return (boat,time,still)=>{
    if(still || !boat?.aboard) {
      if(vessel) clear();
      vessel=null;
      return result;
    }
    const speed=Math.abs(boat.speed);
    // When backing water, keep the trace at the bow until it dissipates.
    if(boat.speed || vessel!==boat) direction=boat.speed<0?-1:1;
    const magnitude=Math.min(1,speed*.36);
    const len=(boat.inside?2.51:2.83)*direction;
    const x=boat.x-len*Math.sin(boat.yaw),z=boat.z+len*Math.cos(boat.yaw);
    if(vessel!==boat || time<last || time-last>1 || Math.hypot(points[0]-x,points[1]-z)>4.5) clear();
    vessel=boat;
    last=time;
    if(time-sample>=.43) {
      points.copyWithin(4,0,32);
      sample=time;
    }
    points[0]=x;points[1]=z;points[2]=time;points[3]=magnitude;
    if(speed>.04) {
      const {oars}=skiffPose(boat,false);
      const depth=-oars[0][13]-2.12*oars[0][1];
      if(depth>0) {
        if(!immersed || time-stroke>.53) {
          blades.copyWithin(8,0,8);
          stroke=time;
        }
        for(let i=0;i<2;i++) {
          const m=oars[i],j=4*i;
          blades[j]=m[12]+1.98*m[0];
          blades[j+1]=m[14]+1.98*m[2];
          const hold=blades[j+3]*Math.max(0,1-(time-blades[j+2])*4);
          blades[j+3]=Math.max(hold,Math.min(1,depth*6)*Math.min(1,speed*.83));
          blades[j+2]=time;
        }
      }
      immersed=depth>0;
    } else immersed=false;
    result.active=false;
    for(let i=0;i<points.length;i+=4) {
      if(time-points[i+2]>3.65) points[i+3]=0;
      if(points[i+3]>.005) result.active=true;
    }
    return result;
  };
}

export const skiffGLSL=`
uniform vec4 rowing; // hull centre and signed velocity
uniform vec4 stern[9],sculls[4]; // x, z, time, strength
uniform bool washActive;
vec3 hullWash(vec2 p,float rough) {
  if(!washActive || dot(p-rowing.xy,p-rowing.xy)>400.) return vec3(0.);
  float speed=length(rowing.zw);
  vec2 dir=rowing.zw/max(.001,speed),right=vec2(-dir.y,dir.x);
  vec2 q=p-rowing.xy;
  float u=dot(q,right),aft=length(stern[0].xy-rowing.xy)-dot(q,dir);
  float drive=min(1.,.39*speed);
  // Diverging bow wave, then two smaller shoulders along the planking.
  float ridge=abs(u)-.285*aft-.058*rough;
  float side=smoothstep(.0,1.33,aft)*(1.-smoothstep(4.,9.8,aft))*drive;
  float cut=(1.-smoothstep(.0,.18,abs(ridge)))*side;
  float train=cos(13.*ridge+.93*rough+clock*2.23);
  float echo=train*side*smoothstep(-1.54,-.56,ridge)*(1.-smoothstep(-.25,.05,ridge));
  vec2 slope=right*sign(u)*(.54*cut+.27*echo);
  float light=.29*cut+.115*echo;
  // Nearest point on the curved stern trace. Spread, lose coherence,
  // and fade the last pulses in place as the boat comes to rest.
  float closest=20.,age=0.,force=0.;
  vec2 normal=vec2(0.);
  for(int i=1;i<9;i++) {
    vec4 a=stern[i-1],b=stern[i];
    if(max(a.w,b.w)<.005 || a.z-b.z>.97) continue;
    vec2 ab=b.xy-a.xy;
    float t=clamp(dot(p-a.xy,ab)/max(.00001,dot(ab,ab)),0.,1.);
    vec2 delta=p-a.xy-t*ab;
    float r2=dot(delta,delta);
    if(r2<closest) {
      closest=r2;
      age=clock-mix(a.z,b.z,t);
      force=mix(a.w,b.w,t);
      normal=delta;
    }
  }
  float r=sqrt(closest);
  float width=.45+.76*age;
  float f=force*(1.-smoothstep(.3,3.52,age));
  float wave=r-width+.098*rough;
  float fringe=1.-smoothstep(.014,.21+.055*age,abs(wave));
  float wash=(1.-smoothstep(0.,width,r))*cos(21.*wave+3.*age+1.2*rough);
  slope+=f*(.47*fringe+.31*wash)*normal/max(.05,r);
  light+=f*(.258*fringe+.124*wash+.155*rough*(1.-smoothstep(.1,width,r)));
  for(int i=0;i<4;i++) {
    float t=clock-sculls[i].z;
    if(t>=1.96 || sculls[i].w<=0.) continue;
    vec2 delta=p-sculls[i].xy;
    float radius=length(delta);
    float wave=radius-.14-.49*t+.036*rough;
    float fade=(1.-smoothstep(.0,1.96,t))*sculls[i].w;
    float ring=cos(wave*28.)*(1.-smoothstep(.03,.29,abs(wave)))*fade;
    slope+=.63*ring*delta/max(.01,radius);
    light+=.31*ring+(.19+.32*rough)*fade*(1.-smoothstep(.0,.34,radius));
  }
  return vec3(slope,light);
}`;

// In the software walk a few tapered strips use the ordinary depth
// buffer, avoiding a search through all the swimmers at every pixel.
export function wakeStrips(b,trail,time,triangle) {
  function line(x,z,u,v,w,col) {
    const d=Math.hypot(u-x,v-z);
    if(d<.001) return;
    const a=(v-z)*w/d,c=(x-u)*w/d;
    triangle(x+a,.009,z+c,x-a,.009,z-c,u,.009,v,col);
  }
  const skiff=!!trail;
  const r=skiff?1:b.scale*(b.kind==='swan'?1.56:b.kind==='duckling'?.23:.68);
  const strength=Math.min(1,Math.abs(b.speed)*(skiff?.38:b.kind==='swan'?1.44:2.48));
  const sign=skiff && b.speed<0?-1:1;
  const s=sign*Math.sin(b.yaw),c=sign*Math.cos(b.yaw);
  for(let side=-1;side<=1;side+=2) {
    if(strength>.08) {
      const bow=skiff?2.7:.16*r;
      const span=skiff?3.1+4.8*strength:r*(.9+2.88*strength);
      let x=b.x+bow*s+side*.1*r*c,z=b.z-bow*c+side*.1*r*s;
      for(let i=1;i<=7;i++) {
        const aft=i*span/7,flank=side*(.1*r+.28*aft+.037*r*Math.sin(time*4-i+(b.phase||0)));
        const u=b.x+(bow-aft)*s+c*flank,v=b.z-(bow-aft)*c+s*flank;
        const width=(skiff?.126:.045*r)*strength*(1-i*.1);
        line(x,z,u,v,width,0xa9c7c4);
        line(x-c*side*.145*r,z-s*side*.145*r,u-c*side*.145*r,v-s*side*.145*r,width*.7,0x3b6876);
        x=u;z=v;
      }
    }
    if(!skiff) continue;
    const p=trail.points;
    let x,z;
    for(let i=0;i<p.length;i+=4) {
      const age=time-p[i+2];
      if(age>3.55) break;
      const u=p[i]+side*(.46+.73*age)*c,v=p[i+1]+side*(.46+.73*age)*s;
      if(i && p[i+3]>.01) line(x,z,u,v,.12*p[i+3]*(1-age/3.55),0x9dbeba);
      x=u;z=v;
    }
  }
}
