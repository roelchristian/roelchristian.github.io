import {surveyDepthGLSL} from './airVisibility.js';
import {randomStream,TAU} from './mesh.js';

// The last 80 seconds is also a complete programme for accelerated visits.
// Times are physical seconds. The long programme approaches it without a cut.
export const showDuration=1800, shortProgramme=80;
export const fireworkBounds={l:-240,r:254,b:-15,t:335,n:305,f:580};
const gold=[1,.65,.26],silver=[.88,.95,1],rose=[1,.16,.34],green=[.19,.88,.63],
  violet=[.64,.35,1],amber=[1,.4,.09],blue=[.22,.51,1];
const palettes=[[gold,amber,silver],[rose,silver,blue],[green,gold,rose],
  [violet,blue,silver],[amber,rose,gold],[blue,gold,green]];

const closingStart=55;
function compose() {
  const random=randomStream(18850828), shells=[];
  const add=(lift,x,h,colour,shape,accent=silver)=>{
    const rise=1.04+h*.009;
    const z=shape==='crown'?444:420+random()*46;
    const launch=7+18*Math.max(-4,Math.min(4,Math.round(x/24)));
    shells.push({lift,x:x+7,h,z,rise,burst:lift+rise,colour,shape,accent,launch,
      willow:shape==='willow'||shape==='palm'||shape==='crown',seed:1+Math.floor(random()*1e9)});
  };
  // A shell breaks high, sending small charges along luminous arcs.
  // Each secondary break has its own depth and delayed, lighter report.
  function bouquet(lift,x,h,colour,accent,n=6) {
    add(lift,x,h,colour,'brocade',accent);
    const parent=shells.at(-1), spin=random()*TAU;
    for(let j=0;j<n;j++) {
      const angle=spin+TAU*j/n, rise=.78+random()*.34;
      const span=34+random()*13;
      shells.push({parent,lift:parent.burst,rise,burst:parent.burst+rise,
        x:parent.x+span*Math.cos(angle),h:h+span*.72*Math.sin(angle),
        z:parent.z+19*Math.cos(angle*2),shape:'rosette',colour:j%2?accent:colour,
        accent:gold,willow:false,seed:1+Math.floor(random()*1e9)});
    }
  }
  // Vary spacing, firing direction, scale and colours independently. Leave
  // air after the heavy shells, with quicker runs of low comets between.
  add(0,0,130,gold,'willow');
  const forms=['peony','palm','brocade','willow','diadem','fan','chrysanthemum'];
  const end=showDuration-shortProgramme;
  for(let t=3.5;t<end-8;) {
    const section=Math.floor(t/47), colours=palettes[(section*5+Math.floor(t/163))%palettes.length];
    const direction=random()<.5?-1:1;
    const count=1+Math.floor(random()*(2+section%4));
    const h=78+random()*63, width=32+random()*49;
    const shape=forms[(section+Math.floor(random()*4))%forms.length];
    const step=.15+random()*.73;
    if(t>9 && random()<.22) {
      bouquet(t,random()*74-37,138+random()*42,colours[0],colours[1],5+section%4);
      t+=4.4+random();
      continue;
    }
    if(count>=3 && section%3===1) {
      add(t+.3,0,168,colours[2],section%2?'willow':'brocade',gold);
    }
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
    cue(5.1,side*79,124,silver,'diadem',blue);
    cue(8.4,side*35,92,green,'fan',gold);
  }
  cue(6,0,158,blue,'diadem',silver);
  for(let j=0;j<7;j++) cue(11+j*.49,-84+j*28,75+9*j, j%2?amber:rose,'fan',gold);
  cue(15,0,156,violet,'chrysanthemum',silver);
  for(let j=0;j<5;j++) cue(18+j*.81,80-j*40,108+34*(j%2),blue,'brocade',gold);
  cue(23,0,158,gold,'willow');
  for(let j=0;j<3;j++) for(const side of [-1,1])
    cue(26+j*1.7,side*(80-28*j),90+24*j,[green,rose,violet][j],'diadem',silver);
  cue(31,0,166,silver,'palm',amber);
  for(let j=0;j<9;j++) cue(34+j*.61,(j%2?1:-1)*(20+j*8),90+17*(j%4),
    [rose,blue,gold][j%3],j%2?'peony':'chrysanthemum',gold);
  cue(40,0,150,gold,'willow');
  // Trace the 132 m centre and the outer pavilions (224 m overall)
  // in the air. Keep all nine launches in open water clear of the island.
  for(const side of [-1,1]) {
    for(let j=0;j<5;j++)
      cue(42+j*.54,side*(20+23*j),88+13*j,j%2?blue:silver,'peony',gold);
    cue(45.8,side*112,151,gold,'palm',silver);
    for(let j=0;j<4;j++)
      cue(47.4+j*.51,side*(99-j*27),122-j*12,rose,'fan',amber);
    cue(50.4,side*66,119,blue,'diadem',silver);
  }
  // Score the closing volleys by break time, compensating for ascent.
  function breakAt(at,x,h,colour,shape,accent) {
    cue(at-1.04-h*.009,x,h,colour,shape,accent);
    return shells.at(-1);
  }
  for(const [tier,at] of [55.4,57.35,58.86,60].entries())
    for(let j=-2;j<=2;j++)
      breakAt(at+.12*Math.abs(j),j*48,95+tier*13-7*Math.abs(j),
        [rose,green,silver,rose][tier],['fan','peony','diadem','fan'][tier],gold);
  for(let tier=0;tier<3;tier++) for(let j=-3;j<=3;j++)
    breakAt(61.1+1.42*tier+.25*(3-Math.abs(j)),j*35,97+29*tier-8*Math.abs(j),
      gold,'chrysanthemum',tier===2?silver:amber);
  // Only faint rising trails cross the pause before the nine willows.
  for(let j=-4;j<=4;j++)
    breakAt(68.6-.085*Math.abs(j),j*23,168-11*Math.abs(j),gold,'willow',amber).rain=true;
  for(const side of [-1,1]) {
    bouquet(end+71.18-1.04-149*.009,side*69,149,silver,gold,9);
    for(let k=0;k<9;k++)
      breakAt(70.55+k*.29,side*(96-k*11),65+4*k,silver,'fan',silver);
  }
  // Counterpoint above the lower runs. The paired bouquets open into
  // separate flowers above the low banks of gold and silver.
  const bouquetAt=(at,...args)=>bouquet(end+at,...args);
  bouquetAt(.78,0,184,rose,silver,7);
  bouquetAt(10.6,0,166,violet,gold);
  bouquetAt(21.8,0,180,blue,silver,8);
  for(const side of [-1,1]) {
    cue(6.9,side*103,93,gold,'palm',rose);
    cue(15.9,side*88,135,blue,'brocade',silver);
    bouquetAt(28.3,side*72,154,rose,gold,5);
    cue(33,side*113,118,amber,'palm',silver);
    cue(39.4,side*92,128,blue,'diadem',gold);
  }
  cue(19,0,181,rose,'willow',silver);
  bouquetAt(36.5,0,184,green,silver,8);
  bouquetAt(55,0,182,rose,gold,9);
  bouquetAt(51.3,0,178,gold,silver,10);
  // White heart, silver rim and a second, lower fall of gold.
  const parent=breakAt(71.55,0,206,gold,'crown',silver);
  parent.rain=true;
  for(let j=0;j<32;j++) {
    const late=j>=20, angle=late?Math.PI*(1.08+.84*(j-20)/11):TAU*(j+.5)/20;
    const rise=(late?1.85+.069*(j-20):.91+.12*(j%6))+random()*.07;
    const span=(late?85:97)+random()*13;
    shells.push({parent,lift:parent.burst,rise,burst:parent.burst+rise,
      x:parent.x+span*Math.cos(angle),h:parent.h+span*.81*Math.sin(angle)-(late?32:0),
      z:parent.z+36*Math.sin(angle*3),shape:'rosette',colour:late?gold:silver,
      accent:late?amber:gold,willow:false,seed:1+Math.floor(random()*1e9)});
  }
  return shells.sort((a,b)=>a.burst-b.burst);
}

// Only living shells need star data. Regenerating from the seed makes
// scrubbing and lake reflections agree without storing half an hour of sparks.
const cache=new Map();
function particles(shell) {
  if(cache.has(shell)) return cache.get(shell);
  const {seed,shape,colour,accent,h,willow}=shell, random=randomStream(seed), stars=[];
  const spin=random()*TAU;
  const crown=shape==='crown';
  const count=shell.rain && !crown?56:crown?288:shape==='rosette'?32:shape==='fan'?44:shape==='palm'?54:shape==='willow'?108:78;
  for(let i=0;i<count;i++) {
    // The inner petals of a brocade stay alight beneath the falling crown.
    const brocade=shape==='brocade';
    const core=(crown||shape==='diadem'||brocade) && i%3===0;
    let angle=i*2.4+random()*.12, vertical=2*(i+random())/count-1;
    const speed=(.25*h+11)*(core?.46:shape==='chrysanthemum'?.69+random()*.44:.92+random()*.15);
    const r=Math.sqrt(1-vertical*vertical);
    let dx=r*Math.cos(angle),dz=r*Math.sin(angle);
    if(crown) {
      // A double shell slightly flattened in depth for the terrace sightline.
      vertical*=.81; dz*=.72;
    } else if(brocade && !core) {
      angle=spin+TAU*(i%13)/13+random()*.085;
      vertical=.83*vertical+.22;
      dx=r*Math.cos(angle);dz=r*Math.sin(angle);
    } else if(shape==='fan') {
      // Split the fan into eleven narrow sheaves of different lengths.
      angle=(i%11-5)*.214+random()*.035;
      const spread=.53+.16*Math.floor(i/11);
      dx=spread*Math.sin(angle);vertical=spread*Math.cos(angle);dz=random()*.24-.12;
    } else if(shape==='palm') {
      angle=spin+TAU*(i%9)/9+random()*.09;
      dx=Math.cos(angle);dz=Math.sin(angle);vertical=.13+random()*.54;
    }
    const velocity=crown?speed*1.82:shape==='rosette'?speed*.36:speed;
    stars.push({dx:velocity*dx,dy:velocity*vertical,dz:velocity*dz,
      life:shell.rain?(crown?6.1:4.35)+random()*1.55:(shape==='rosette'?1.42:willow?3.52:brocade?2.65:shape==='fan'?1.44:2.16)*(.78+.31*random()),
      phase:TAU*random(),tint:core || (shape!=='diadem' && i%9===0)?accent:colour});
  }
  if(cache.size>=64) cache.delete(cache.keys().next().value);
  cache.set(shell,stars);
  return stars;
}

// Keep one dominant light per stretch of sky. Direction and range are
// shared by both renderers. The two vec4s hold bearing, range, width,
// then linear colour times intensity and the length of the broken image.
export function lakeRibbons(time,still,x,z,out) {
  if(still || !Number.isFinite(time) || time<0 || time>=showDuration) return 0;
  out.fill(0);
  const list=fireworkShells();
  for(let i=firstBurst(time-8.45);i<list.length && list[i].burst<=time+3;i++) {
    const s=list[i],t=time-s.burst;
    if(s.parent || time<s.lift) continue;
    const crown=s.shape==='crown', rising=t<0;
    const life=crown?8.45:s.rain?6.25:s.willow?4:s.shape==='fan'?1.5:2.55;
    if(t>=life) continue;
    const a=Math.min(1,(time-s.lift)/s.rise);
    const dx=s.launch+(s.x-s.launch)*a-x,dz=410+(s.z-410)*a-z;
    const range=Math.hypot(dx,dz);
    if(range<1) continue;
    const k=8*Math.max(0,Math.min(8,4+Math.round((s.x-7)/24)));
    const power=rising?.28*a:(crown?1.68:s.rain?.84:.64)*Math.sqrt(1-t/life);
    if(power<=Math.max(out[k+4],out[k+5],out[k+6])) continue;
    const c=rising?gold:s.colour;
    out[k]=dx/range;out[k+1]=dz/range;out[k+2]=range;
    out[k+3]=rising?.004+.003*a:(crown?.105:s.willow?.046:.028)*(.42+.58*Math.min(1,t*2));
    out[k+4]=power*c[0];out[k+5]=power*c[1];out[k+6]=power*c[2];
    out[k+7]=rising?.12+.28*a:crown?.97:s.willow?.84:.64;
  }
  let count=0;
  for(let i=0;i<72;i+=8) if(out[i+4]) {
    if(count*8!==i) out.copyWithin(count*8,i,i+8);
    count++;
  }
  return count;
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
  let x=0,y=0,z=0,r=0,g=0,b=0,total=0,limit=1.18;
  const list=fireworkShells();
  for(let i=firstBurst(time-1.45);i<list.length && list[i].burst<=time;i++) {
    const shell=list[i];
    const t=time-shell.burst;
    if(t<0 || t>=1.45) continue;
    // A pale first flash gives way to the colour of the burning stars.
    // One white-hot ignition, cooling to gold. Only this shell can
    // exceed the ordinary volley cap, even when many rosettes coincide.
    const crown=shell.shape==='crown';
    const power=crown?6.2*(.52*Math.exp(-6*t)+.48*Math.exp(-2.5*t)):
      (shell.parent?.21:1)*(.68*Math.exp(-10*t)+.32*Math.exp(-2.9*t));
    if(crown) limit=Math.max(limit,power);
    const white=.13+(crown?.84:.39)*Math.exp(-8*t);
    const {colour}=shell;
    x+=shell.x*power;y+=shell.h*power;z+=shell.z*power;
    r+=power*(white+(1-white)*colour[0]);
    g+=power*(white+(1-white)*colour[1]);
    b+=power*(white+(1-white)*colour[2]);
    total+=power;
  }
  if(!total) return null;
  const scale=1/Math.max(1,total/limit);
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
  const fps=still?Math.min(rate,8):rate;
  return Math.floor(time*fps)/fps;
}

// Nine floating positions on open water. Sample ballistic sprays directly
// in time so that reflected sparks, paused views and frame skips agree.
function fountains(time,emit) {
  const final=time-(showDuration-shortProgramme);
  const section=Math.floor(time/37), local=final>=0?final:time%37;
  const closing=final>=closingStart;
  const start=closing?closingStart:final>=0?(local>=42?42:local>=30?30:local>=11?11:0):3+section%6;
  const duration=closing?8.4:final>=0?5.3:4+section%5;
  const t=local-start;
  if(t<0 || t>duration+2.3) return;
  for(let k=-4;k<=4;k++) {
    const offset=closing?.12*Math.abs(k):.19*(section%2?4+k:4-k);
    const u=t-offset;
    if(u<0 || u>duration+2.25) continue;
    const x=7+k*18, colour=(k+section)%2?gold:silver;
    const pulse=closing?1:.68+.32*Math.sin(3*u+k);
    if(u<duration) emit(x,1,410,6,colour,.55*pulse);
    for(let j=0;j<42;j++) {
      const age=(u+j*.053)%2.226, born=u-age;
      if(born<0 || born>=duration) continue;
      const angle=.64*Math.sin(2.7*born+.52*k)+.17*Math.cos(37*j);
      const v=(closing?49:37)*(1+.24*Math.sin(j*19+k+born));
      const d=(1-Math.exp(-.91*age))/.91;
      const y=1+v*Math.cos(angle)*d-9.81*(age-d)/.91;
      if(y<=0) continue;
      const px=x+v*Math.sin(angle)*d, pz=410+4*d*Math.cos(13*j);
      emit(px,y,pz,2.04,colour,1.55*pulse*(1-age/2.226));
      if(age<.78) emit(px-.38*Math.sin(angle),y-.52,pz,1.34,gold,.56*pulse);
    }
  }
}

// Reduced motion. Seven slow, overlapping crowns open and fade without a
// launch, a flash or a glitter pulse. A fresh visit always has stars in view.
function quietCrowns(time,emit) {
  for(let k=-3;k<=3;k++) {
    const shell=quietShells[k+3];
    const phase=(time/16+(k+3)*.38)%1;
    const glow=Math.sin(Math.PI*phase)**2;
    const a=.48+phase*1.65;
    for(let j=0;j<4;j++) {
      const age=a-j*.065, d=(1-Math.exp(-.79*age))/.79;
      const y=shell.h+4*d-9.81*(age-d)/.79;
      for(const s of particles(shell)) {
        emit(7+k*43+s.dx*d,y+s.dy*d,440+s.dz*d,j?1.4:2,
          j?gold:s.tint,glow*(j?.45*(1-j/4):1.12));
      }
    }
  }
}
const quietShells=[rose,gold,blue,silver,violet,gold,rose].map((colour,i)=>({
  seed:1800+i,shape:'brocade',colour,accent:gold,h:179-29*Math.abs(i-3)
}));

function sparks(time,emit,still) {
  if(still) return quietCrowns(time,emit);
  fountains(time,emit);
  const list=fireworkShells();
  for(let i=firstBurst(time-8.2);i<list.length && list[i].burst<=time+3;i++) {
    const {lift,x,h,z,rise,burst,willow,shape,accent,parent,launch}=list[i];
    const age=time-lift,t=time-burst;
    if(age<0 || t>(list[i].rain?8.2:4.5)) continue;
    const stars=particles(list[i]);
    // A narrowing incandescent trail follows the ascending shell.
    for(let j=0;j<27;j++) {
      const a=(age-j*.022)/rise;
      if(a<0) break;
      if(a>=1) continue;
      const s=stars[j];
      const startX=parent?parent.x:launch, startZ=parent?parent.z:410;
      const height=parent?parent.h+(h-parent.h)*a+5*rise*rise*a*(1-a):1+(h-1)*a*(1.55-.55*a);
      emit(startX+(x-startX)*a+s.dx*j*.001,height,startZ+(z-startZ)*a+s.dz*j*.001,
        j===0?2.4:1.1,j===0?silver:gold,1.35*(1-j/27)**2);
    }
    if(t<0) continue;
    const crown=shape==='crown';
    if(crown && t<.68) emit(x,h,z,29+83*t,silver,2.8*(1-t/.68)**2);
    else if(t<.38) emit(x,h,z,(parent?4:9)+46*t,accent,.62*(1-t/.38)**2);
    // Drag exhausts the outward impulse. Gravity and a light crosswind
    // continue to carry the cooling embers after the coloured stars fade.
    const count=crown?6:list[i].rain?3:parent?1:shape==='fan'?2:willow?8:shape==='chrysanthemum'?6:shape==='brocade'?5:3;
    for(let j=0;j<count;j++) {
      const a=t-j*(willow ? .058 : shape==='brocade' ? .049 : .032);
      if(a<0) break;
      const d=(1-Math.exp(-.79*a))/.79,fall=9.81*(a-d)/.79;
      const y=h+4*d-fall,drift=(crown?1.1:2.3)*(a-d);
      for(const s of stars) {
        if(a>=s.life) continue;
        const fade=Math.sqrt(1-a/s.life);
        const glow=(j===0?1.53:.62*(1-j/count))*fade*(.86+.14*Math.sin(a*14+s.phase));
        const glitter=willow && fade<.67 ? .32+1.15*Math.max(0,Math.sin(19*a+s.phase))**4 : 1;
        if(y+s.dy*d<=0) continue;
        emit(x+s.dx*d+drift,y+s.dy*d,
          z+s.dz*d,crown?(j===0?3.25:2.14):j===0?1.88:1.32,
          j && (willow || shape==='brocade')?gold:shape==='chrysanthemum' && fade<.48?accent:s.tint,
          glow*glitter*(shape==='diadem' && fade<.68?.6+.4*Math.sin(32*a+s.phase):1));
      }
    }
  }
}

// One instanced draw, shared by both views. The regular depth buffer masks
// buildings, trees and window bars. No allocation until the first display.
const vertex=surveyDepthGLSL+`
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
  gl_Position=vec4(vec2(dot(p,rightDir),dot(p,upDir))*lens+uv*size,cameraDepth(z,false),z);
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
  let previous,previousStill,n;
  function emit(x,y,z,size,c,k) {
    data[n++]=x;data[n++]=y;data[n++]=z;data[n++]=size;
    data[n++]=c[0]*k;data[n++]=c[1]*k;data[n++]=c[2]*k;
  }
  return (time,set,width,height,still=false)=>{
    gl.bindVertexArray(vao);
    if(previous!==time || previousStill!==still) {
      n=0;
      sparks(time,emit,still);
      previousStill=still;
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

export function softwareFireworks(time,project,p,pixels,depth,w,h,focal,still=false) {
  sparks(time,(x,y,z,size,c,k)=>{
    project(0,x,y,z);
    const d=p[2];
    if(d<.12 || d>=2400) return;
    const scale=focal/d,u=(w-1)*.5+p[0]*scale,v=(h-1)*.5-p[1]*scale;
    const r=Math.min(18,Math.max(1.65,size*scale*.48));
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
  },still);
}
