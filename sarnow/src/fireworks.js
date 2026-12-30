import {randomStream,TAU} from './mesh.js';

// The launch points lie on the open water between the island and the
// south bank. Times are seconds from the first lift, independent of clock rate.
export const showDuration=36;
export const fireworkBounds={l:-105,r:140,b:0,t:205,n:355,f:540};
const gold=[1,.59,.19],silver=[.84,.93,1],rose=[1,.12,.16],green=[.18,1,.54];
const shells=[
  // lift, position across the lake, height, colour, trailing gold
  [0,8,112,gold,true],
  [3.3,-32,90,rose],[4.1,48,96,silver],
  [7.2,12,132,green,true],
  [10.5,50,116,gold],[11.1,-30,102,rose,true],
  [14.5,8,139,silver,true],
  [17.7,-34,88,green],[18.5,3,107,gold],[19.3,46,90,green],
  [22.3,40,117,rose,true],[23.4,-24,106,silver,true],
  [26.4,6,123,gold],
  [28.45,-38,90,rose,true],[28.7,56,90,green,true],
  [29.1,9,140,gold,true]
];

// Sample the same trajectories in either renderer and the lake reflection.
// A dropped frame or camera change never restarts a shell or bends its tail.
function compose() {
  const random=randomStream(1895);
  return shells.map(([lift,x,h,colour,willow])=>{
    const z=428+random()*40,rise=1.5+h*.007;
    const stars=[];
    for(let i=0;i<88;i++) {
      const angle=i*2.4+random()*.22,vertical=(i+random())/44-1;
      const v=(.25*h+9)*(.70+.43*random()),r=v*Math.sqrt(1-vertical*vertical);
      stars.push({dx:r*Math.cos(angle),dy:v*vertical,dz:r*Math.sin(angle),
        life:(willow?2.65:1.75)*(.74+.51*random()),phase:TAU*random(),
        tint:i%7===0?gold:colour});
    }
    return {lift,x,h,z,rise,burst:lift+rise,colour,willow,stars};
  });
}

let sequence;
export function fireworkShells() {
  return sequence??=compose();
}

// One light for the whole volley. The centre follows the brighter shell
// and the colours add, without multiplying the number of lighting passes.
export function fireworkFlash(time,still) {
  if(still || !Number.isFinite(time)) return null;
  let x=0,y=0,z=0,r=0,g=0,b=0,total=0;
  for(const shell of fireworkShells()) {
    const t=time-shell.burst;
    if(t<0 || t>=1.45) continue;
    // A pale first flash gives way to the colour of the burning stars.
    const power=.68*Math.exp(-10*t)+.32*Math.exp(-2.9*t);
    const white=.13+.39*Math.exp(-8*t);
    const {colour}=shell;
    x+=shell.x*power;y+=shell.h*power;z+=shell.z*power;
    r+=power*(white+(1-white)*colour[0]);
    g+=power*(white+(1-white)*colour[1]);
    b+=power*(white+(1-white)*colour[2]);
    total+=power;
  }
  if(!total) return null;
  const scale=1/Math.max(1,total/1.18);
  return {x:x/total,y:y/total,z:z/total,r:r*scale,g:g*scale,b:b*scale};
}

// Software equivalent of the landscape shader's diffuse and scattered light.
export function flashStrength(f,x,y,z,nx,ny,nz) {
  const dx=f.x-x,dy=f.y-y,dz=f.z-z,d2=dx*dx+dy*dy+dz*dz;
  const incidence=Math.max(0,(dx*nx+dy*ny+dz*nz)/Math.sqrt(Math.max(1,d2)));
  return (.21+.93*incidence)/(1+d2/90000);
}

export function fireworkFrame(time,still,rate=30) {
  if(!Number.isFinite(time) || time<0 || time>=showDuration) return null;
  return still?32.3:Math.floor(time*rate)/rate;
}

function sparks(time,emit) {
  for(const {lift,x,h,z,rise,burst,willow,stars} of fireworkShells()) {
    const age=time-lift,t=time-burst;
    if(age<0 || t>3.7) continue;
    // A narrowing incandescent trail follows the ascending shell.
    for(let j=0;j<27;j++) {
      const a=(age-j*.022)/rise;
      if(a<0) break;
      if(a>=1) continue;
      const s=stars[j];
      emit(x-9*(1-a)+s.dx*j*.001,1+(h-1)*a*(1.55-.55*a),z+s.dz*j*.001,
        j===0?2.4:1.1,j===0?silver:gold,1.35*(1-j/27)**2);
    }
    if(t<0) continue;
    if(t<.38) emit(x,h,z,7+46*t,gold,.62*(1-t/.38)**2);
    // Drag exhausts the outward impulse. Gravity and a light crosswind
    // continue to carry the cooling embers after the coloured stars fade.
    const count=willow?8:4;
    for(let j=0;j<count;j++) {
      const a=t-j*(willow ? .058 : .032);
      if(a<0) break;
      const d=(1-Math.exp(-.79*a))/.79,fall=9.81*(a-d)/.79;
      const y=h+4*d-fall,drift=2.3*(a-d);
      for(const s of stars) {
        if(a>=s.life) continue;
        const fade=1-a/s.life;
        const glow=(j===0?1.53:.62*(1-j/count))*fade*(.86+.14*Math.sin(a*14+s.phase));
        emit(x+s.dx*d+drift,y+s.dy*d,z+s.dz*d,j===0?1.88:1.32,
          j && willow?gold:s.tint,glow);
      }
    }
  }
}

// One instanced draw, shared by both views. The regular depth buffer masks
// buildings, trees and window bars. No allocation until the first display.
const vertex=`
layout(location=0) in vec4 spark;
layout(location=1) in vec3 light;
uniform vec3 eye,rightDir,upDir,forwardDir;
uniform vec2 lens,pixel;
out vec2 uv;
out vec3 tint;
void main(){
  const vec2 corners[6]=vec2[6](vec2(-1.,-1.),vec2(-1.,1.),vec2(1.,1.),
    vec2(-1.,-1.),vec2(1.,1.),vec2(1.,-1.));
  uv=corners[gl_VertexID];
  vec3 p=spark.xyz-eye;
  float z=dot(p,forwardDir);
  tint=light*(1.-smoothstep(650.,2400.,z));
  vec2 size=clamp(spark.w*lens,pixel*3.42*abs(z),pixel*52.*abs(z));
  gl_Position=vec4(vec2(dot(p,rightDir),dot(p,upDir))*lens+uv*size,z*1.00004-.24,z);
}`;
const fragment=`
in vec2 uv;
in vec3 tint;
out vec4 color;
void main(){
  float d=dot(uv,uv);
  color=vec4(tint*(exp(-15.*d)+.22*exp(-3.2*d)),0.);
}`;

export function fireworkRenderer(gl,program,commands) {
  const shader=program(vertex,fragment);
  const vao=gl.createVertexArray(),buffer=gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  // At most four shells overlap, each with 88 stars and eight tail samples.
  const data=new Float32Array(4*(88*8+28)*7);
  gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
  for(let i=0;i<2;i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,4-i,gl.FLOAT,false,28,16*i);
    gl.vertexAttribDivisor(i,1);
  }
  let previous,n;
  function emit(x,y,z,size,c,k) {
    data[n++]=x;data[n++]=y;data[n++]=z;data[n++]=size;
    data[n++]=c[0]*k;data[n++]=c[1]*k;data[n++]=c[2]*k;
  }
  return (time,set,width,height)=>{
    gl.bindVertexArray(vao);
    if(previous!==time) {
      n=0;
      sparks(time,emit);
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      if(n) gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,n);
      previous=time;
    }
    set(shader);
    gl.uniform2f(shader.u.pixel,2/width,2/height);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE);
    gl.depthMask(false);
    commands.drawArraysInstanced(gl.TRIANGLES,0,6,n/7);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  };
}

export function softwareFireworks(time,project,p,pixels,depth,w,h,focal) {
  sparks(time,(x,y,z,size,c,k)=>{
    project(0,x,y,z);
    const d=p[2];
    if(d<.12 || d>=2400) return;
    const scale=focal/d,u=(w-1)*.5+p[0]*scale,v=(h-1)*.5-p[1]*scale;
    const r=Math.min(18,Math.max(1.25,size*scale*.48));
    const endX=Math.min(w-1,u+r),endY=Math.min(h-1,v+r);
    const gain=255*k*Math.min(1,(2400-d)/1750);
    for(let j=Math.max(0,Math.ceil(v-r));j<=endY;j++) {
      for(let i=Math.max(0,Math.ceil(u-r));i<=endX;i++) {
        const idx=j*w+i;
        if(depth[idx]*d>1) continue;
        const a=1-((i-u)**2+(j-v)**2)/(r*r);
        if(a<=0) continue;
        const f=gain*a*a,b=pixels[idx];
        pixels[idx]=0xff000000|Math.min(255,(b&255)+c[0]*f)|
          Math.min(255,((b>>8)&255)+c[1]*f)<<8|Math.min(255,((b>>16)&255)+c[2]*f)<<16;
      }
    }
  });
}
