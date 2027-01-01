// A stable lighting schedule for an entire opening, including its fanlight
// and curtains. Occupied rooms keep the same hours on successive circuits.
// Register each flame at the actual centre of its glass so its pool of
// light follows any adjustment to the architecture or terrain.
import {seeSite} from './seeWalk.js';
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
// Keep named household routines out of the anonymous village draw.
const domestic=new Set([11,15,16,21,24,26,36,43,47,53,55,56,58,59,60]);
const ordinary=Array.from({length:60},(_,i)=>i+1).filter(id=>!domestic.has(id));
export function roomAt([x,y,z],occupancy=.43) {
  const n=Math.sin(37.51*x+91.39*y+64.17*z)*19853.93;
  const r=(n-Math.floor(n))/occupancy;
  // The lodge shutter looking directly along the drive, the summer
  // villa on the west bank, and occasional stable casements.
  if(Math.abs(x+456)<.7 && Math.abs(z+23)<.65)return 55;
  if(Math.abs(x-seeSite.x)<30 && Math.abs(z-seeSite.z)<22)return r<1?59:0;
  if((Math.abs(x-231)<8 && Math.abs(z+273.2)<12 ||
      Math.abs(x-268)<19 && Math.abs(z+246.9)<9) && r<1)return 60;
  return r<1 ? ordinary[Math.floor(ordinary.length*r)] : 0;
}

// Group the casements of a room together. Use the same survey coordinates
// on both sides of the wall, allowing for the depth of the reveals.
// The service wings retire first. A watch light remains in the entrance.
export function palaceLight(x,z,upper) {
  const span=Math.abs(x), garden=z> -11;
  // The reading floor and its gallery occupy all seven garden bays.
  // Unlit stair glazing along the open sides of the two inner courts.
  if(Math.abs(span-45.226)<.12 && z< -16 && z> -30) return 0;
  if(!upper && garden && x>=39 && x<48) return 16;
  if(!upper && garden && x>=17 && x<39) return 43;
  if(upper && garden && x>=28 && x<48) return 21;
  if(upper && garden && x<=-59) return 47;
  if(upper && garden) {
    if(x>=-48 && x< -20.8) return 47;
    if(x>=59 && x<=66.5 && z> -6) return 21;
    if(x>=52 && x<59 && z> -6) return 53;
  }
  if(upper && x>=24 && x<44 && z< -34) return 26;
  if(span<10) {
    if(garden) return upper?36:24; // great saloon and garden hall
    if(upper && span>5.93) return 0;
    if(x>5.93) return 18;
    return upper?32:58;
  }
  if(span>=28 && span<48) return garden?(upper?36:24):(upper?18:16);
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
      if(e< -10 && span<54.04) return 53;
      if(e< -10 || (span>56.18 && e<.1)) return 21;
      if(span>56.18 && e<4.79) return 52;
      return 0;
    }
    return e>10 && e<21.55?(span>56?15:56):0;
  }
  if(e< -2.18) return upper?0:43;
  if(span>56 && e>21.28) return upper?0:11;
  return 0;
}

// Evaluate the sixty household schedules once per clock change. Sharing
// this small table keeps distant windows, real glass and software in step.
function fade(start,end,x) {
  const t=Math.min(1,Math.max(0,(x-start)/(end-start)));
  return t*t*(3-2*t);
}
export function windowLights({hour,dusk},rgb=new Float32Array(61*3),celebration=false,day=180) {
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
  // Ease both ends of each occupation. Morning work starts before
  // sunrise in winter. The entrance watch survives the last carriage.
  const use=(id,from,to,power,rise=0,finish=0)=>{
    const band=(a,b,h)=>fade(a-.2,a,h)*(1-fade(b,b+.25,h));
    const work=band(from,to,evening)+(rise?band(rise,finish,hour):0);
    // Keep a single, dimmer lamp burning in the hall after the last arrival.
    const watch=id===58?1-.48*fade(22.5,24.5,evening):1;
    const level=power*work*watch*fade(.015,.64,dusk);
    rgb[id*3]=level;rgb[id*3+1]=level*.63;rgb[id*3+2]=level*.29;
  };
  use(11,16,21.75,.52,5,7.5); // pantry
  use(15,16,21,.38,5.5,8);    // servants' hall
  use(16,17,20.75,.68,7,9);   // small dining room
  use(21,21,23.75,.36,7,8);   // corner bedroom
  use(24,16.5,21,.39);         // garden hall
  use(26,17.75,20.5,.84);      // great dining room
  use(36,20,22.5,.45);         // saloon after dinner
  use(43,17,22,.43);
  use(47,16,24.25,.54);        // library
  use(53,18,22.5,.37);
  use(55,16,30,.47);           // gate lodge
  use(56,16,22.5,.48,5.5,7.5);
  use(58,15.5,31.5,.24);       // watch light
  use(59,17.5,21.25,day>=122&&day<=278?.51:0);
  use(60,16,20.75,.37,4.75,7.25);
  return rgb;
}

// Ordered survey rectangles [storey, minX, maxX, minZ, maxZ, schedule].
// Reuse the window clock in both renderers. Divide by the ordinary
// evening level so a dim bedroom window still permits a bright bedside wick.
const circuits=[
  [1,-48,-20.765,-11.535,0,47], [1,-66,-59,-11.5,2,47],
  [1,59,66,-6,2,21], [1,52,59,-6,2,53], [1,52,66,-11.5,-6,21],
  [1,-59,-52,-11.5,2,47], [1,28,48,-7.8,0,21],
  [1,52,57.5,-42,-34,11], [1,13,52,-42,-31,26], [1,-17,17,-10,3,36],
  [0,-17,17,-13,3,24], [0,17,39,-11.5,2,43],
  [0,39,48,-11.5,2,16], [0,13,30,-42,-34,16],
  [0,-66,-28,-57,-20,56], [0,48,66,-57,-20,11],
  [1,-54,28,-12.24,-9.84,58], [1,54,56,-45,-11.8,58],
  [0,-13,13,-45,-13,58], [1,-13,13,-45,-13,58]
];
const power={11:.52,16:.68,21:.36,24:.39,26:.84,36:.45,43:.43,47:.54,53:.37,56:.48,58:.24};
export function householdLamp(x,z,upper,lights) {
  let id=43;
  for(const zone of circuits) {
    if(zone[0]===+upper && x>=zone[1] && x<zone[2] && z>=zone[3] && z<zone[4]) {
      id=zone[5]; break;
    }
  }
  return Math.min(1,Math.max(lights[0],lights[id*3]/power[id]));
}
export const householdGLSL=`
float householdLamp(vec2 p,bool upper) {
  ${circuits.map(([floor,x,X,z,Z,id])=>
    `if(${floor?'upper':'!upper'} && p.x>=${x.toFixed(3)} && p.x<${X.toFixed(3)} && p.y>=${z.toFixed(3)} && p.y<${Z.toFixed(3)})
      return max(windowLights[0].r,windowLights[${id}].r/${power[id]});`).join('\n  ')}
  return max(windowLights[0].r,windowLights[43].r/.43);
}
`;

export function palacePane(x,z) {
  return Math.abs(x)<67.1 && z> -78 && z<3.6;
}

export const windowGlow=`
uniform vec3 windowLights[61];
bool palacePane(vec3 p) {
  return abs(p.x)<67.1 && p.z> -78. && p.z<3.6;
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
  // Opaque lamp panes keep their own flame even beyond the nearest
  // 24 pools of light. Match the light shader without doubling the core.
  if(kind==0. && room==121.) return strength*vec3(1.,.63,.26);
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

export const handLight=`
uniform vec4 handLamp;
vec3 handGlow(vec3 p,vec3 normal,vec3 base){
  if(handLamp.w<=0.) return vec3(0.);
  vec3 ray=handLamp.xyz-p;
  float d2=dot(ray,ray);
  if(d2>=12.25) return vec3(0.);
  float incidence=max(0.,dot(normal,ray)*inversesqrt(.001+d2));
  float power=handLamp.w*(1.-smoothstep(3.,12.25,d2))/(.48+d2);
  return base*vec3(1.,.62,.28)*power*(.18+1.32*incidence);
}`;
