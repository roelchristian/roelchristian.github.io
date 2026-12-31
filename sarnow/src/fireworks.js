import {randomStream,TAU} from './mesh.js';

// The final minute is also a complete programme for accelerated visits.
// Times are physical seconds. The long programme approaches it without a cut.
export const showDuration=1800, shortProgramme=60;
export const fireworkBounds={l:-190,r:210,b:-15,t:260,n:320,f:565};
const gold=[1,.59,.19],silver=[.84,.93,1],rose=[1,.09,.12],green=[.12,1,.48],
  violet=[.53,.22,1],amber=[1,.32,.06],blue=[.17,.48,1];
const palettes=[[gold,amber,silver],[rose,silver,blue],[green,gold,rose],
  [violet,blue,silver],[amber,rose,gold],[blue,gold,green]];

function compose() {
  const random=randomStream(18850828), shells=[];
  const add=(lift,x,h,colour,shape,accent=silver)=>{
    const rise=1.04+h*.009, z=420+random()*46;
    shells.push({lift,x:x+7,h,z,rise,burst:lift+rise,colour,shape,accent,
      willow:shape==='willow'||shape==='palm',seed:1+Math.floor(random()*1e9)});
  };
  // Vary spacing, firing direction, scale and colours independently. Leave
  // air after the heavy shells, with quicker runs of low comets between.
  add(0,0,130,gold,'willow');
  const forms=['peony','palm','ring','willow','diadem','fan','chrysanthemum'];
  const end=showDuration-shortProgramme;
  for(let t=3.5;t<end-6;) {
    const section=Math.floor(t/47), colours=palettes[(section*5+Math.floor(t/163))%palettes.length];
    const direction=random()<.5?-1:1;
    const count=1+Math.floor(random()*(2+section%4));
    const h=78+random()*63, width=32+random()*49;
    const shape=forms[(section+Math.floor(random()*4))%forms.length];
    const step=.15+random()*.73;
    for(let j=0;j<count;j++) {
      const u=count===1?random()-.5:2*j/(count-1)-1;
      add(t+j*step,u*direction*width,h+21*(1-Math.abs(u)),colours[j%3],
        j===2 && count>3?'diadem':shape,colours[(j+1)%3]);
    }
    t+=(count-1)*step+2.4+random()*1.55;
  }

  const cue=(at,...args)=>add(end+at,...args);
  cue(0,0,145,gold,'palm');
  for(const side of [-1,1]) {
    cue(2.6,side*53,102,rose,'peony',gold);
    cue(5.1,side*79,124,silver,'ring',blue);
    cue(8.4,side*35,92,green,'fan',gold);
  }
  cue(6,0,158,blue,'diadem',silver);
  for(let j=0;j<7;j++) cue(11+j*.49,-84+j*28,75+9*j, j%2?amber:rose,'fan',gold);
  cue(15,0,156,violet,'chrysanthemum',silver);
  for(let j=0;j<5;j++) cue(18+j*.81,80-j*40,108+34*(j%2),blue,'ring',gold);
  cue(23,0,158,gold,'willow');
  for(let j=0;j<3;j++) for(const side of [-1,1])
    cue(26+j*1.7,side*(80-28*j),90+24*j,[green,rose,violet][j],'diadem',silver);
  cue(31,0,166,silver,'palm',amber);
  for(let j=0;j<9;j++) cue(34+j*.61,(j%2?1:-1)*(20+j*8),90+17*(j%4),
    [rose,blue,gold][j%3],j%2?'peony':'chrysanthemum',gold);
  cue(40,0,150,gold,'willow');
  // A breath, then three banks rising outwards, a crossfire of silver,
  // and a high gold crown whose long trails die away over the water.
  for(let tier=0;tier<3;tier++) for(let j=-2;j<=2;j++)
    cue(43.3+tier*2.15+Math.abs(j)*.16,j*42,74+tier*28+10*(2-Math.abs(j)),
      [rose,green,silver][tier],['fan','peony','diadem'][tier],gold);
  for(let j=0;j<5;j++) for(const side of [-1,1])
    cue(49.7+j*.39,side*(90-j*19),80+j*12,silver,'fan',amber);
  for(let j=-3;j<=3;j++) cue(53.25-Math.abs(j)*.22,j*31,168-Math.abs(j)*24,
    j%2?amber:gold,j%2?'palm':'willow',silver);
  return shells.sort((a,b)=>a.burst-b.burst);
}

// Only living shells need star data. Regenerating from the seed makes
// scrubbing and lake reflections agree without storing half an hour of sparks.
const cache=new Map();
function particles(shell) {
  if(cache.has(shell)) return cache.get(shell);
  const {seed,shape,colour,accent,h,willow}=shell, random=randomStream(seed), stars=[];
  const spin=random()*TAU, tilt=.2+random()*.63;
  const count=shape==='fan'?44:shape==='palm'?54:shape==='willow'?108:78;
  for(let i=0;i<count;i++) {
    const core=shape==='diadem' && i%3===0;
    let angle=i*2.4+random()*.12, vertical=2*(i+random())/count-1;
    const speed=(.25*h+11)*(core?.46:shape==='chrysanthemum'?.69+random()*.44:.92+random()*.15);
    let r=Math.sqrt(1-vertical*vertical),dx=r*Math.cos(angle),dz=r*Math.sin(angle);
    if(shape==='ring') {
      angle=spin+TAU*i/count;
      dx=Math.cos(angle)*Math.cos(tilt);dz=Math.cos(angle)*Math.sin(tilt);vertical=Math.sin(angle);
    } else if(shape==='fan') {
      angle=(i%11-5)*.245+random()*.05;
      dx=Math.sin(angle);vertical=Math.cos(angle);dz=random()*.24-.12;
    } else if(shape==='palm') {
      angle=spin+TAU*(i%9)/9+random()*.09;
      dx=Math.cos(angle);dz=Math.sin(angle);vertical=.13+random()*.54;
    }
    stars.push({dx:speed*dx,dy:speed*vertical,dz:speed*dz,
      life:(willow?3.52:shape==='fan'?1.44:2.16)*(.78+.31*random()),
      phase:TAU*random(),tint:core || (shape!=='diadem' && i%9===0)?accent:colour});
  }
  if(cache.size>=32) cache.delete(cache.keys().next().value);
  cache.set(shell,stars);
  return stars;
}

function firstBurst(time) {
  const list=fireworkShells();
  let lo=0,hi=list.length;
  while(lo<hi) {
    const mid=(lo+hi)>>1;
    if(list[mid].burst<time) lo=mid+1;
    else hi=mid;
  }
  return lo;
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
  const list=fireworkShells();
  for(let i=firstBurst(time-1.45);i<list.length && list[i].burst<=time;i++) {
    const shell=list[i];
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
  return still?showDuration-4.1:Math.floor(time*rate)/rate;
}

function sparks(time,emit) {
  const list=fireworkShells();
  for(let i=firstBurst(time-4.5);i<list.length && list[i].burst<=time+2.6;i++) {
    const {lift,x,h,z,rise,burst,willow,shape,accent}=list[i];
    const age=time-lift,t=time-burst;
    if(age<0 || t>4.5) continue;
    const stars=particles(list[i]);
    // A narrowing incandescent trail follows the ascending shell.
    for(let j=0;j<27;j++) {
      const a=(age-j*.022)/rise;
      if(a<0) break;
      if(a>=1) continue;
      const s=stars[j];
      emit(x-(x-7)*.28*(1-a)+s.dx*j*.001,1+(h-1)*a*(1.55-.55*a),z+s.dz*j*.001,
        j===0?2.4:1.1,j===0?silver:gold,1.35*(1-j/27)**2);
    }
    if(t<0) continue;
    if(t<.38) emit(x,h,z,7+46*t,gold,.62*(1-t/.38)**2);
    // Drag exhausts the outward impulse. Gravity and a light crosswind
    // continue to carry the cooling embers after the coloured stars fade.
    const count=willow?8:shape==='chrysanthemum'?6:3;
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
          j && willow?gold:shape==='chrysanthemum' && fade<.48?accent:s.tint,
          glow*(shape==='diadem' && fade<.5?.6+.4*Math.sin(32*a+s.phase):1));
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
  // Fixed staging area shared by the finale and the quieter movements.
  const data=new Float32Array(8192*7);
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
