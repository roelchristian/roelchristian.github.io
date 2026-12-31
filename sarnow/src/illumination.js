// A stable lighting schedule for an entire opening, including its fanlight
// and curtains. Occupied rooms keep the same hours on successive circuits.
// Register each flame at the actual centre of its glass so its pool of
// light follows any adjustment to the architecture or terrain.
export const lamps=new Map();
const capacity=24;
export function lantern(position,radius) {
  lamps.set(position.join(','),[...position,radius]);
  return 121;
}
// Keep all surveyed lights available to the walker. Refresh the landscape
// uniforms only on entering another 64 m cell, including after a teleport.
export function landscapeLights() {
  let cx,cz,size;
  return (x,z)=>{
    const i=Math.floor(x/64),j=Math.floor(z/64);
    if(cx===i && cz===j && size===lamps.size) return null;
    cx=i; cz=j; size=lamps.size;
    const distance=([u,,v])=>(u-i*64-32)**2+(v-j*64-32)**2;
    const local=[...lamps.values()];
    if(size>capacity) local.sort((a,b)=>distance(a)-distance(b));
    return new Float32Array(local.slice(0,capacity).flat());
  };
}
export function roomAt([x,y,z],occupancy=.43) {
  const n=Math.sin(37.51*x+91.39*y+64.17*z)*19853.93;
  const r=(n-Math.floor(n))/occupancy;
  return r<1 ? 1+Math.floor(60*r) : 0;
}

// Group the casements of a room together. Use the same survey coordinates
// on both sides of the wall, allowing for the depth of the reveals.
// The service wings retire first. A watch light remains in the entrance.
export function palaceLight(x,z,upper) {
  const span=Math.abs(x), garden=z> -11;
  if(span<10) {
    if(garden) return upper?36:24; // great saloon and garden hall
    if(upper && span>5.93) return 0;
    if(x>5.93) return 18;
    return upper?32:58;
  }
  if(span<28) {
    if(x<0) return garden?(x> -20.8?47:0):(x> -20.8?29:0);
    if(garden) return upper?(x<17.2?41:x<20.8?0:28):(x<17.2?0:16);
    return upper && x<21.35?26:0;
  }
  const e=-11-z;
  if(x<0) {
    if(upper) {
      // The enlarged apartment has three distinct occupied rooms. The
      // western casements and the former study's northern casements
      // now all belong to the corner bedroom. The old public lake
      // saloon is the private saloon and shares a single evening light.
      if(e< -10 && span<34.04) return 53;
      if(e< -10 || (span>36.18 && e<.1)) return 21;
      if(span>36.18 && e<4.79) return 52;
      return 0;
    }
    return e>10 && e<21.55?(span>36?15:56):0;
  }
  if(e< -2.18) return upper?0:43;
  if(span>36 && e>21.28) return upper?0:11;
  return 0;
}

// Evaluate the sixty household schedules once per clock change. Sharing
// this small table keeps distant windows, real glass and software in step.
function fade(start,end,x) {
  const t=Math.min(1,Math.max(0,(x-start)/(end-start)));
  return t*t*(3-2*t);
}
export function windowLights({hour,dusk},rgb=new Float32Array(61*3),celebration=false) {
  // Slot zero is reserved for the palace. Ordinary unassigned windows
  // still return black in windowLight, including neighbouring houses.
  rgb[0]=celebration?.91:0;
  rgb[1]=celebration?.56:0;
  rgb[2]=celebration?.235:0;
  if(!dusk) return rgb.fill(0);
  const evening=hour<12?hour+24:hour;
  for(let id=1;id<=60;id++) {
    const seed=(.618034*id)%1, start=.04+.48*seed;
    const bedtime=20.75+3.9*(id/60);
    let level=fade(start,start+.36,dusk)*(.46+.32*((.3521*id)%1));
    level*=id<55?1-fade(bedtime,bedtime+.19,evening):1-.48*fade(22.5,24.5,evening);
    rgb[3*id]=level;
    rgb[3*id+1]=level*(.55+.16*seed);
    rgb[3*id+2]=level*(.22+.14*seed);
  }
  return rgb;
}

export function palacePane(x,z) {
  return Math.abs(x)<43.1 && z> -47 && z<3.6;
}

export const windowGlow=`
uniform vec3 windowLights[61];
bool palacePane(vec3 p) {
  return abs(p.x)<43.1 && p.z> -47. && p.z<3.6;
}
vec3 festalLight(float room) {
  return windowLights[0]*(room>60.?.31:1.)*(.88+.12*fract(.618034*room));
}
vec3 windowLight(float room) {
  if(room<=0. || room>120.) return vec3(0.);
  int id=int(room>60.?room-60.:room);
  return windowLights[id]*(room>60.?.31:1.);
}
`;

export const illumination=windowGlow+`
uniform vec4 lamps[${capacity}];
uniform int lampCount;
vec3 lamplight(float kind,float room,vec3 p,vec3 normal,vec3 albedo) {
  if(dusk<=0.) return vec3(0.);
  vec3 light=vec3(0.);
  bool palace=kind==15. && room<=120. && palacePane(p) && windowLights[0].r>0.;
  if(palace || (room>0. && room<=120.)) {
    float shade=textureLod(grain,(p.xz+p.y*vec2(.39,.86))*1.18/256.,0.).r;
    light=(palace?festalLight(room):windowLight(room))*(.75+.4*shade);
  }
  float strength=smoothstep(.08,.64,dusk);
  for(int i=0;i<lampCount;i++) {
    vec3 delta=lamps[i].xyz-p;
    float d2=dot(delta,delta);
    if(d2>=25.) continue;
    float radius=lamps[i].w;
    if(room==121. && d2<.5) {
      float core=1.-smoothstep(.02,radius,abs(delta.y));
      light+=strength*mix(vec3(.98,.49,.13),vec3(1.18,.94,.58),core);
    } else {
      float facing=max(0.,dot(normal,delta)*inversesqrt(.01+d2));
      float falloff=(1.-smoothstep(11.,25.,d2))/(.78+d2);
      light+=strength*albedo*vec3(1.,.57,.21)*(.17+facing)*falloff*radius*4.8;
    }
  }
  return light;
}
`;
