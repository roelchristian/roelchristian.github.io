// An interpreted Sambor–Drohobycz prospect. The cadastral location of
// Sarnów is unspecified. Bearings follow the walk (east 0°, south 90°,
// west 180°). Heights are metres above ordinary water level, 348 m.
// Stagger the spurs and saddles. The upper Beskids only show through
// breaks in the nearer divides, especially above the southern meadows.
export const prospect={yaw:100*Math.PI/180,pitch:.014};
const belts=[
  [5510,[78,98,135,120,166,122,163,113,115,174,96,128,97,60,104,63,92,71,60,87,76,116,74,93]],
  [9470,[145,172,157,247,212,280,225,258,288,206,263,140,165,123,100,97,70,93,64,104,79,124,98,138]],
  [16500,[114,134,229,330,392,527,344,458,462,343,461,334,263,148,89,72,65,108,74,66,52,70,53,81]],
  [28800,[62,100,273,480,708,886,698,903,614,783,757,568,451,223,147,68,34,64,56,60,63,48,72,52]]
];
// Angular position, left and right flanks (degrees), local rise (m).
// A wooded spur to the east and a pass give way to two higher shoulders.
const spurs=[
  [[93.1,3.7,2.7,38],[96.8,1.8,2.2,-14]],
  [[99.9,3.8,5.4,57],[96.2,2.3,1.8,-21]],
  [[96.7,3.1,2.4,77],[100.2,2.6,2.8,-45]],
  [[97.1,3.8,2.1,-105],[100.1,2.1,3.9,55],[101.7,1.2,2.4,-65]]
];
const tau=2*Math.PI,steps=4096;
const clamp=x=>Math.max(0,Math.min(1,x));
function noise(i,k) {
  let n=Math.imul(i+1,139121)+Math.imul(k+177,15212171);
  n=Math.imul(n^(n>>>15),0x45d9f3b);
  return ((n^(n>>>16))>>>0)/2147483648-1;
}
function roll(x,n,s,samples) {
  const f=x*n,i=Math.floor(f),u=f-i;
  const a=samples?samples[i%n]:noise(i%n,s);
  const b=samples?samples[(i+1)%n]:noise((i+1)%n,s);
  return a+(b-a)*u*u*(3-2*u);
}

export function ridgePoint(layer,turn) {
  const t=turn-Math.floor(turn),angle=t*tau;
  const [radius,heights]=belts[layer];
  const range=radius*(1+.052*roll(t,13,layer+27)+.025*roll(t,35,layer+8));
  const shoulder=roll(t,heights.length,0,heights);
  const relief=roll(t,57,layer)*.091+roll(t,132,layer+9)*.041+
    roll(t,331,layer+12)*.018+roll(t,825,layer+18)*.007;
  const canopy=3.1*roll(t,1981,layer+71)+1.45*roll(t,steps,layer+88);
  // Shorter transverse spurs overlap the long NW–SE divides. Different
  // widths and phases keep their saddles from lining up in the eyepiece.
  const spur=roll(t,73,layer+301)*.093+roll(t,174,layer+457)*.044+
    roll(t,393,layer+104)*.019+roll(t,792,layer+52)*.008;
  let accent=0;
  for(const [centre,left,right,rise] of spurs[layer]) {
    const delta=t*360-centre,u=Math.abs(delta)/(delta<0?left:right);
    if(u<1) accent+=rise*(1-u*u)*(1-u*u);
  }
  const height=accent+shoulder+Math.min(540,shoulder+51)*relief+canopy+
    Math.min(shoulder+18,range*.037)*spur;
  // Approximate drop below the tangent plane, particularly at 29 km.
  const y=height-range*range/12742000;
  return [range*Math.sin(angle),y,-range*Math.cos(angle)];
}

// Clear ridges remain visible above a valley inversion. Rain and heat
// haze reach much higher. A telescope magnifies the same air column.
export function ridgeVisibility(y,{sky:[cloud,rain,snow,mist],heat=0}) {
  const high=clamp((y-18)/114),wet=rain+snow;
  const veil=clamp(mist*(1-.45*high)+.78*wet+.16*heat+.28*Math.max(0,cloud-.36));
  return [.61,.49,.36,.235].map((alpha,i)=>{
    const v=clamp(1-veil*(1.1+i*.54));
    return alpha*(.58+.42*high)*v*v*(3-2*v);
  });
}

// The strips stand beyond the normal 6 km clipping plane. Project real
// world positions for parallax, painting only pixels at sky depth, from
// far to near. No change to depth precision at doors or in the eyepiece.
export const ridgeVertex=`
layout(location=0) in vec4 crest;
layout(location=1) in vec2 slope;
uniform vec4 visibility;
out vec3 site;
out vec4 face;
void main(){
  vec3 v=crest.xyz-eye;
  float z=dot(v,forwardDir);
  gl_Position=vec4(vec2(dot(v,rightDir),dot(v,upDir))*lens,z,z);
  site=crest.xyz;
  face=vec4(slope,crest.w,visibility[int(crest.w)]);
}`;
export const ridgeFragment=`
in vec3 site;
in vec4 face;
out vec4 color;
void main(){
  float fall=face.x,layer=face.z;
  vec2 radial=normalize(site.xz);
  vec2 side=vec2(-radial.y,radial.x);
  float fold=face.y;
  vec2 p=site.xz+side*fall*(fold*.65-.34);
  vec2 slopeUV=vec2(dot(site.xz,vec2(.54,.84)),site.y);
  vec2 valley=vec2(dot(p,vec2(.54,.84)),site.y*.62);
  float rock=noise(valley*.003)-.5;
  float gully=noise(valley*.012+rock*.88)-.5;
  float wood=noise(slopeUV*.097)-.5;
  float basin=smoothstep(0.,125.+layer*70.,fall);
  vec3 N=normalize(vec3(-radial.x+side.x*fold,.53+rock*.29,-radial.y+side.y*fold));
  float day=smoothstep(-.14,.14,solar.y);
  float light=max(0.,dot(N,sun));
  vec3 trees=mix(vec3(.145,.237,.19),vec3(.205,.284,.346),clamp(layer*.55,0.,1.));
  trees+=vec3(.081,.023,-.031)*cycle.z*(1.-layer*.24);
  float snow=cycle.w*smoothstep(100.,670.,site.y+rock*130.+wood*42.);
  trees=mix(trees,vec3(.68,.734,.79),snow*.81);
  vec3 ridge=trees*(ambientTint*(.85+.26*rock+.12*wood)+beam*light*.56);
  ridge+=ambientTint*(.13*rock+.092*gully+.063*wood)*(1.-layer*.16);
  ridge=mix(ridge,vec3(.032,.042,.066),.44*(1.-day));
  float haze=.26*basin+.16*smoothstep(0.,230.,fall);
  // The remote valley floor disappears into the same air as the edge
  // of the modelled woods. Do not leave a hard cut at the last tree.
  vec3 ray=normalize(site-eye);
  vec3 air=mix(horizonColour(ray),vec3(.855,.867,.842),smoothstep(.02,.35,solar.y));
  air=mix(air,vec3(.56,.61,.66)*ambientTint,front.x*.65);
  // Atmospheric perspective lightens a slope without letting the next
  // crest show through it. Blend into the live sky only as it vanishes.
  float cover=smoothstep(.0,.22,face.w);
  vec3 mist=mix(air,horizonColour(ray),.15);
  float contrast=min(1.,face.w*1.12)*(1.-haze*.68);
  ridge=mix(mist,ridge,contrast);
  air=valleyAir(air,3200.);
  float low=smoothstep(-.002,.016,-ray.y+rock*.004+gully*.001);
  air+=ambientTint*(.052*rock+.024*gully+.018*wood)*(1.-smoothstep(.006,.022,-ray.y));
  color=vec4(mix(ridge,air,low),mix(cover,1.,low));
}`;

let profiles;
function ranges() {
  if(profiles) return profiles;
  profiles=belts.map((_,j)=>{
    const row=new Float32Array(4*(steps+1));
    for(let i=0;i<=steps;i++) row.set(ridgePoint(j,i/steps),4*i);
    for(let i=0;i<=steps;i++) {
      const k=4*i,a=4*((i+steps-5)%steps),b=4*((i+5)%steps);
      const grade=(row[a+1]-row[b+1])/Math.hypot(row[a]-row[b],row[a+2]-row[b+2]);
      row[k+3]=Math.max(-.85,Math.min(.85,grade*2.3));
    }
    return row;
  });
  return profiles;
}

export function ridgeRenderer(gl,program,commands) {
  const vao=gl.createVertexArray(),data=new Float32Array((2*(steps+1)*4+6)*6);
  let count=0;
  for(let j=3;j>=0;j--) {
    const row=ranges()[j];
    const vertex=(k,fall)=>{
      data[count++]=row[k];data[count++]=row[k+1]-fall;data[count++]=row[k+2];
      data[count++]=j;data[count++]=fall;data[count++]=row[k+3];
    };
    if(j<3) vertex(0,0);
    for(let k=0;k<row.length;k+=4) {
      vertex(k,0);
      vertex(k,row[k+1]+220);
    }
    if(j>0) vertex(steps*4,row[steps*4+1]+220);
  }
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  for(let i=0;i<2;i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,i?2:4,gl.FLOAT,false,24,i*16);
  }
  gl.bindVertexArray(null);
  return (set,visibility)=>{
    if(visibility[0]<.005) return;
    set(program);
    gl.uniform4fv(program.u.visibility,visibility);
    gl.bindVertexArray(vao);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    commands.drawArrays(gl.TRIANGLE_STRIP,0,count/6);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  };
}

// Reuse the same crests and ordinary depth buffer in the CPU fallback.
// Reserve the finest sampling for the much narrower telescope view.
export function softwareRidges(camera,weather,sky,project,p,buffer,rgb,tanHalfWidth) {
  const visibility=ridgeVisibility(camera.y,weather);
  const stride=camera.scope?4:16;
  const {ambient,sun,beam}=sky;
  const {x,z,yaw}=camera,s=Math.sin(yaw),c=Math.cos(yaw);
  for(let j=0;j<4;j++) {
    if(visibility[j]<.005) continue;
    const row=ranges()[j],a=visibility[j];
    const base=[46,65,62+6*j],snow=weather.cycle[3]*j*23;
    const dark=base.map((v,l)=>ambient[l]*([198,211,217][l]*(1-a)+a*(v+snow)));
    const light=base.map((v,l)=>.39*a*v*beam[l]);
    for(let k=stride;k<row.length;k+=stride) {
      const i=k-stride,X=row[k],Z=row[k+2];
      const forward=(X-x)*s-(Z-z)*c;
      if(forward<0 || Math.abs((X-x)*c+(Z-z)*s)>forward*tanHalfWidth+300) continue;
      const r=Math.hypot(X,Z),f=row[k+3];
      const lit=Math.max(0,(-X/r-f*Z/r)*sun[0]+.52*sun[1]+(-Z/r+f*X/r)*sun[2]);
      // Tag distant faces for the row-wise mist pass in software.js.
      const colour=rgb(dark[0]+light[0]*lit,dark[1]+light[1]*lit,dark[2]+light[2]*lit) & 0xfdffffff;
      project(0,row[i],row[i+1],row[i+2]);
      project(3,X,row[k+1],Z);
      project(6,X,-220,Z);
      buffer.draw(p,colour);
      project(3,row[i],-220,row[i+2]);
      buffer.draw(p,colour);
    }
  }
}
