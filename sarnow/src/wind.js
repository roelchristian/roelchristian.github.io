// Maximum travel in metres at the tip, recovery rate, flutter rate and
// spatial frequency. The same constants drive the CPU and GPU paths.
// Wood, leaves and flowers at the same junction share a single response.
const response=[
  [0,0,0,0],
  [.29,1.17,3.19,.13], // oak and walnut
  [.39,1.43,3.67,.16], // beech and chestnut
  [.46,1.72,4.53,.19], // lime and hornbeam
  [.32,1.31,2.91,.15], // fir and spruce
  [.44,2.07,4.83,.22], // alder, birch and fruit trees
  [.67,1.84,5.27,.27], // willow
  [.31,2.64,5.74,.41], // hazel
  [.19,3.85,8.14,1.61], // grasses
  [.44,2.37,5.09,.87], // reeds
  [.21,3.36,7.23,1.37], // sedges
  [.12,3.08,6.36,1.12]  // clover and flowers
];

// Include the full sweep of a moving tip in the bounds used to cull
// patches at the edge of the view. Here the tag byte is unsigned.
export function windMargin(kind,tag) {
  if(!tag) return 0;
  if(tag>=131 && tag<=250 && (kind===39 || kind===249 || kind===94 || (kind>=69 && kind<80))) return .85;
  if(tag<=124 && (kind===3 || (kind>=70 && kind<80) || kind===92 || kind===93)) return .55;
  return 0;
}

// X points south, Z west. A wind from north therefore travels along
// +X and an easterly along +Z. Gusts vary around the mean. All rates
// are hundredths of a radian per second so the wrapped phase is seamless.
export function windFrame(weather,seconds,still=false,out=new Float32Array(4)) {
  if(still) return out.fill(0);
  const [cloud,rain,snow,haze]=weather.sky,t=seconds%(200*Math.PI);
  const angle=weather.windFrom!==undefined?weather.windFrom*Math.PI/180:.39+.21*Math.sin(t*.14)+.12*Math.sin(t*.33+.53)+.17*(cloud-.3);
  const speed=weather.windSpeed;
  const force=speed!==undefined?1.33*speed/(speed+36):.34+.27*cloud+.56*rain+.39*snow-.09*haze-.07*(weather.heat??0);
  const lull=.89+.18*Math.sin(.41*t)+.09*Math.cos(.23*t);
  out[0]=Math.cos(angle);
  out[1]=Math.sin(angle);
  out[2]=Math.min(1,force*lull);
  out[3]=t;
  return out;
}

// The gust front travels across the estate in survey coordinates. Even
// between widely separated trees the phase never depends on the camera.
// Gate by squared distance before evaluating any of the three waves.
export const windGLSL=`
const vec4 windResponse[${response.length}]=vec4[${response.length}](
  ${response.map(r=>'vec4('+r.map(v=>v.toFixed(2)).join(',')+')').join(',\n  ')}
);
vec3 windOffset(vec3 world, vec3 eyePosition, float species, float bend) {
  if(bend<=0. || breeze.z<=0. || species<=0.) return vec3(0.);
  vec2 gap=world.xz-eyePosition.xz;
  float d2=dot(gap,gap);
  bool low=species>=8.;
  float end=low?2116.:16384.;
  if(d2>=end) return vec3(0.);
  float fade=1.-smoothstep(low?324.:3364.,end,d2);
  vec4 r=windResponse[int(species)];
  float t=breeze.w;
  float gust=sin(.61*t-dot(world.xz,breeze.xy)*.084);
  // Short stems lean together along their length. The upper canopy
  // lags a little behind the lower branches in a passing gust.
  vec3 point=vec3(world.x,low?0.:world.y,world.z);
  float phase=r.w*dot(point,vec3(.89,.32,-.61));
  float spring=sin(r.y*t-phase+.51*gust);
  float flutter=sin(r.z*t-r.w*dot(point,vec3(1.32,-.83,1.47)));
  float flex=r.x*fade*breeze.z;
  float along=flex*(.43+.36*gust+.26*spring+.13*flutter);
  float across=flex*(.19*spring-.14*flutter);
  vec2 shift=breeze.xy*along+vec2(-breeze.y,breeze.x)*across;
  return bend*vec3(shift.x,-dot(shift,shift)*(low?.39:.08),shift.y);
}`;

// Reuse the renderer's small scratch vector. Skip the square root and
// avoid allocating arrays for the many distant vertices on a long ride.
export function windOffset(out,x,y,z,eyeX,eyeZ,species,bend,frame) {
  const d2=(x-eyeX)**2+(z-eyeZ)**2,low=species>=8;
  const end=low?2116:16384;
  if(d2>=end || bend<=0 || frame[2]<=0 || !species) {
    out[0]=out[1]=out[2]=0;
    return out;
  }
  const start=low?324:3364,f=Math.max(0,(d2-start)/(end-start));
  const fade=1-f*f*(3-2*f),r=response[species],t=frame[3];
  const gust=Math.sin(.61*t-.084*(x*frame[0]+z*frame[1]));
  if(low) y=0;
  const spring=Math.sin(r[1]*t-r[3]*(.89*x+.32*y-.61*z)+.51*gust);
  const flutter=Math.sin(r[2]*t-r[3]*(1.32*x-.83*y+1.47*z));
  const flex=r[0]*fade*frame[2];
  const along=flex*(.43+.36*gust+.26*spring+.13*flutter);
  const across=flex*(.19*spring-.14*flutter);
  const dx=frame[0]*along-frame[1]*across,dz=frame[1]*along+frame[0]*across;
  out[0]=bend*dx;
  out[2]=bend*dz;
  out[1]=-bend*(dx*dx+dz*dz)*(low?.39:.08);
  return out;
}
