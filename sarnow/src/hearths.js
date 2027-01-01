import {firing} from './firing.js';
// One surveyed outlet may serve several flues. Keep their schedules even
// when the exterior builder registers the same stack again on a reload.
export function linkFire(f) {
  const [x,y,z]=f.flue,key=x+','+z;
  if(!flues.has(key)) hearth(f.flue,'linked');
  const stack=flues.get(key);
  (stack.sources??=new Set()).add(f);
}
// Each builder supplies the mouth of its own flue. A stable phase per
// household staggers the fires, independently of visits and the frame rate.
export const flues=new Map();
export function hearth([x,y,z],use='house') {
  const seed=Math.abs(Math.sin(x*17.31+z*13.69)*131.8)%1;
  if(flues.get(x+','+z)?.sources) return;
  if(use==='house' && seed>.68) return;
  flues.set(x+','+z,{x,y,z,use,seed,l:x-17,r:x+17,n:z-17,f:z+17,b:y-.1,t:y+11});
}
const clamp=t=>Math.max(0,Math.min(t,1));
function lit(t,a,b) {
  const f=clamp(Math.min(t-a,b-t)*1.6);
  return f*f*(3-2*f);
}
export function draught({use,seed},hour,{day,temp}) {
  const winter=.5+.5*Math.cos((day-16)*Math.PI/182.5);
  const cold=clamp((14-temp)/18)*.69+winter*.31;
  const t=hour+(seed-.34)*2.3;
  const meals=Math.max(lit(t,4.4,8.3),lit(t,10,13.6),lit(t,16,19.8));
  switch(use) {
    case 'forge': return .91*lit(t,6,17.8)*(1-.68*lit(t,11.9,13.3));
    case 'bake': return .86*lit(t,3.9,9.3);
    case 'range': return lit(t,4,21.2)*(.48+.43*meals+.12*cold);
    case 'inn': return lit(t,5,22.7)*(.38+.32*cold+.25*meals);
    case 'wash': return .67*lit(t,5.2,14);
    default: return (.62+.37*seed)*Math.max(meals,.89*cold*lit(t,4.7,21.3),.22*cold*cold);
  }
}

// Reuse a small uniform array. Off-screen fires do not keep a still
// view redrawing. The plume rises in real seconds even in time-lapse.
const count=32;
export function plumes() {
  const data=new Float32Array(count*4);
  const distances=new Float32Array(count);
  function collect(x,z,seen,hour,weather) {
    let n=0;
    if(seen) for(const f of flues.values()) {
      const d2=(x-f.x)**2+(z-f.z)**2;
      if(d2>420**2 || !seen(f)) continue;
      let heat=0;
      if(f.sources) {
        for(const source of f.sources) heat=Math.max(heat,firing(source,hour,weather));
      } else heat=draught(f,hour,weather);
      const strength=heat*clamp((420**2-d2)/90000);
      if(strength<.045) continue;
      // Keep nearby working chimneys even in a crowded winter view.
      let slot=n/4;
      if(slot===count) {
        slot=0;
        for(let i=1;i<count;i++) if(distances[i]>distances[slot]) slot=i;
        if(distances[slot]<=d2) continue;
      } else n+=4;
      distances[slot]=d2;
      const i=slot*4;
      data[i]=f.x;data[i+1]=f.y;data[i+2]=f.z;data[i+3]=strength;
    }
    return n/4;
  }
  return {data,collect};
}
import {gradeGLSL} from './gradeField.js';
export const smokeVertex=gradeGLSL+`
uniform vec4 fires[${count}];
out vec2 q;
out float opacity;
out vec3 ash;
void main(){
  const vec2 corners[6]=vec2[6](vec2(-1.,-1.),vec2(-1.,1.),vec2(1.,1.),
    vec2(-1.,-1.),vec2(1.,1.),vec2(1.,-1.));
  q=corners[gl_VertexID];
  vec4 fire=fires[gl_InstanceID/18];
  float seed=fract(dot(fire.xz,vec2(.1417,.7369)));
  float t=fract(float(gl_InstanceID%18)/18.+seed+clock*(.109+.031*seed));
  float turn=9.*seed+clock*.91-7.*t;
  float radius=(.22+1.39*t)*(.9+.14*sin(turn*1.7));
  vec3 p=fire.xyz-eye;
  p.y+=gradeDelta(fire.xz);
  float spread=breeze.z*t;
  radius*=1.+.46*spread;
  p.y+=t*(6.6+2.*seed)*(1.-.62*spread);
  p.xz+=breeze.xy*13.*spread*(.31+.69*t)+t*vec2(sin(turn),cos(turn*.73))*(.28+.46*breeze.z);
  p+=radius*(rightDir*q.x+upDir*q.y*1.32);
  opacity=fire.w*(1.-.51*spread)*(.24+.07*sin(turn))*smoothstep(0.,.065,t)*(1.-smoothstep(.12,1.,t));
  ash=mix(vec3(.36,.35,.33),vec3(.81,.795,.76),smoothstep(0.,.66,t))*(ambientTint+.28*beam);
  float z=dot(p,forwardDir);
  gl_Position=vec4(vec2(dot(p,rightDir),dot(p,upDir))*lens,projectedDepth(z),z);
}`;
export const smokeFragment=`
in vec2 q;
in vec3 ash;
in float opacity;
out vec4 color;
void main(){
  float d=max(0.,1.-dot(q,q));
  color=vec4(ash,opacity*d*d);
}`;

// The software view resolves a few soft discs against its existing depth
// buffer. Never animate an otherwise idle software frame solely for smoke.
export function softwareSmoke(smoke,n,seconds,project,p,pixels,depth,w,h,focal,light,breeze) {
  for(let k=0;k<n*4;k+=4) {
    const a=smoke.data,x=a[k],y=a[k+1],z=a[k+2];
    const phase=Math.abs(x*.1417+z*.7369)%1;
    for(let j=0;j<12;j++) {
      const t=(j/12+phase+seconds*.118)%1;
      const turn=9*phase+seconds*.91-7*t;
      const spread=breeze[2]*t,drift=13*spread*(.31+.69*t),curl=t*(.28+.46*breeze[2]);
      project(0,x+breeze[0]*drift+curl*Math.sin(turn),y+(6.6+2*phase)*t*(1-.62*spread),
        z+breeze[1]*drift+curl*Math.cos(turn*.73));
      const d=p[2];
      if(d<.3) continue;
      const scale=focal/d,u=(w-1)*.5+p[0]*scale,v=(h-1)*.5-p[1]*scale;
      const r=Math.min(34,Math.max(1,(.34+1.46*t)*scale*(1+.46*spread)));
      const grey=(91+110*t)*light,opacity=a[k+3]*(1-.51*spread)*.34*Math.min(1,15*t)*(1-t);
      for(let b=Math.max(0,Math.ceil(v-r));b<=Math.min(h-1,v+r);b++) {
        for(let c=Math.max(0,Math.ceil(u-r));c<=Math.min(w-1,u+r);c++) {
          const i=b*w+c;
          if(depth[i]*d>1) continue;
          const f=1-((c-u)**2+(b-v)**2)/(r*r);
          if(f<=0) continue;
          const alpha=opacity*f*f,q=1-alpha,g=grey*alpha,col=pixels[i];
          pixels[i]=0xff000000|((col&255)*q+g)|((((col>>8)&255)*q+g)<<8)|((((col>>16)&255)*q+g)<<16);
        }
      }
    }
  }
}
