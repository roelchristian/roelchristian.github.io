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
export function roomAt([x,y,z],occupancy=.43) {
  const n=Math.sin(37.51*x+91.39*y+64.17*z)*19853.93;
  const r=(n-Math.floor(n))/occupancy;
  return r<1 ? 1+Math.floor(60*r) : 0;
}

export const illumination=`
uniform vec4 lamps[${capacity}];
uniform int lampCount;
vec3 lamplight(float room,vec3 p,vec3 normal,vec3 albedo) {
  if(dusk<=0.) return vec3(0.);
  vec3 light=vec3(0.);
  if(room>0. && room<=120.) {
    bool curtain=room>60.;
    float id=curtain?room-60.:room;
    float seed=fract(.618034*id);
    // Stagger both the lamplighter's round and the retirement of each
    // household. A handful of rooms keep a light until morning.
    float start=.04+.48*seed;
    float amount=smoothstep(start,start+.36,dusk);
    float bedtime=20.75+3.9*(id/60.);
    float evening=hour<12.?hour+24.:hour;
    if(id<55.) amount*=1.-smoothstep(bedtime,bedtime+.19,evening);
    float level=.46+.32*fract(.3521*id);
    if(id>=55.) level*=1.-.48*smoothstep(22.5,24.5,evening);
    float shade=textureLod(grain,(p.xz+p.y*vec2(.39,.86))*1.18/256.,0.).r;
    if(curtain) level*=.31;
    light=amount*level*(.75+.4*shade)*vec3(1.,.55+.16*seed,.22+.14*seed);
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
