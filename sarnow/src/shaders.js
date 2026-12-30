const frame = `
uniform vec3 eye, rightDir, upDir, forwardDir;
uniform vec2 lens;
uniform sampler2D grain;
uniform float clock;
float noise(vec2 p){return texture(grain,p/256.).r;}
const vec3 horizon=vec3(.95,.892,.766);
const vec3 sun=vec3(-.562,.622,.546);
vec3 atmosphere(vec3 dir) {
  float y=max(dir.y,.0);
  float light=pow(max(dot(dir,sun),0.),6.);
  vec3 blue=mix(horizon,vec3(.235,.492,.708),pow(min(1.,y*1.62),.58));
  vec2 p=dir.xz/(y+.08)*2.6+vec2(27.5,36.);
  float cloud=noise(p)*.54+noise(p*2.4)*.24+noise(p*5.)*.13+noise(p*12.)*.065+noise(p*26.)*.025;
  blue=mix(blue,vec3(1.,.975,.91),smoothstep(.46,.76,cloud)*smoothstep(.0,.19,y)*.89);
  return blue+light*vec3(.31,.22,.14);
}
`;

const lightSpace = `
vec3 shadowPosition(vec3 p){
  vec3 axis=normalize(vec3(sun.z,0.,-sun.x));
  vec3 v=p-vec3(0.,17.,35.);
  return vec3(dot(v,axis)/126.,dot(v,cross(sun,axis))/109.,-dot(v,sun)/220.);
}
`;
export const meshVertex = frame+lightSpace+`
layout(location=0) in vec3 vertex;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 paint;
out vec3 pos, n;
flat out vec4 pigment;
uniform bool depthOnly;
void main(){
  pos=vertex; n=normal; pigment=vec4(paint.rgb/255.,paint.a);
  vec3 d=vertex-eye;
  float z=dot(d,forwardDir);
  gl_Position= depthOnly ? vec4(shadowPosition(vertex),1.) :
    vec4(vec2(dot(d,rightDir),dot(d,upDir))*lens,z*1.00012-.24,z);
}`;

export const meshFragment=frame+lightSpace+`
in vec3 pos,n;
flat in vec4 pigment;
out vec4 color;
uniform highp sampler2DShadow shade;
uniform bool mirrored;
uniform sampler2D lanes,canopy;
void main(){
  if(mirrored && pos.y<0.) discard;
  vec3 view=eye-pos;
  vec3 N=dot(n,view)>0.?n:-n;
  vec3 uv=shadowPosition(pos+N*.069)*.5+.5;
  float weight=1.-smoothstep(.44,.499,max(abs(uv.x-.5),abs(uv.y-.5)));
  float shadow=mix(1.,texture(shade,uv-vec3(0.,0.,.00022)),weight);
  float direct=max(dot(N,sun),0.)*shadow;
  float d=length(view);
  vec3 base=pigment.rgb;
  float type=pigment.a;
  float tex=noise((pos.xz+pos.y*vec2(.37,.63))*13.)-.5;
  if(type==1.){ // lawns
    float blade=noise(pos.xz*1.7)-.5;
    float swath=noise(pos.xz*.12)-.5;
    base+=vec3(.13,.12,.06)*swath+.085*blade+.1*tex;
    base=mix(vec3(.60,.53,.355),base,smoothstep(.08,1.7,pos.y));
    // Continuous gravel route from the parterre, bending to the pier.
    float offset=9.*smoothstep(174.,307.,pos.z);
    float path=abs(pos.x+offset)-2.4-.21*blade;
    float walk=(1.-smoothstep(-.18,.27,path))*step(85.,pos.z)*step(pos.z,314.);
    vec2 atlas=(pos.xz-vec2(0.,228.))/1280.+.5;
    float edge=1.-smoothstep(601.,634.,max(abs(pos.x),abs(pos.z-228.)));
    float drive=texture(lanes,atlas).r*edge;
    direct*=1.-texture(canopy,atlas).r*edge*(1.-weight);
    base=mix(base,vec3(.852,.777,.645)+.15*tex+.08*blade,max(walk,drive));
  }else if(type==2.){ // glass
    float sky=reflect(-normalize(view),N).y;
    base+=vec3(.22,.245,.24)*smoothstep(-.15,.52,sky);
    direct*=.35;
  }else if(type==3.){ // foliage
    direct=(.28+.72*direct)*(.6+.4*shadow);
    base+=tex*.052;
  }else if(type==4.){ // lead seams
    float t=abs(N.z)>abs(N.x)?pos.x:pos.z;
    float line=(1.-smoothstep(.015,.055,abs(fract(t*1.6)-.5)))*(1.-smoothstep(.12,.45,fwidth(t)));
    base+=.075*line*(1.-smoothstep(45.,145.,d))+.045*tex;
  }else if(type==5.){ // gravel
    base+=.18*tex+.075*(noise(pos.xz*2.)-.5);
  }else{base+=.035*tex;}
  vec3 ambient=vec3(.603,.676,.77)+.092*N.y;
  vec3 lit=base*(ambient+vec3(.65,.54,.37)*direct);
  float mist=1.-exp(-.00056*d-.00000125*d*d);
  color=vec4(mix(lit,mix(vec3(.705,.797,.836),vec3(.855,.867,.842),smoothstep(420.,1530.,d)),mist),1.);
}`;

// The far plane fills only pixels left open by land and architecture.
// The horizontal water plane is reconstructed from the viewing ray.
export const screenVertex=`
out vec2 screen;
void main(){
  screen=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  gl_Position=vec4(screen,1.,1.);
}`;
export const screenFragment=frame+`
in vec2 screen;
out vec4 color;
uniform sampler2D reflected;
uniform bool skyOnly;
void main(){
  vec2 s=screen/lens;
  vec3 ray=normalize(forwardDir+s.x*rightDir+s.y*upDir);
  if(skyOnly || ray.y>=-.0001){
    color=vec4(atmosphere(ray),1.);
    gl_FragDepth=1.;
    return;
  }
  float d=-eye.y/ray.y;
  vec3 p=eye+d*ray;
  if(p.z<128. || p.z>900. || abs(p.x)>560.){
    color=vec4(atmosphere(ray),1.);
    gl_FragDepth=1.;
    return;
  }
  vec2 q=p.xz;
  float a=noise(q*vec2(.7,3.8)+clock*vec2(.23,.61));
  float b=noise(q*vec2(1.4,8.2)-clock*vec2(.16,.58));
  vec2 ripple=vec2(a-b,a+b-1.);
  vec3 reflection=texture(reflected,.5+.5*screen+ripple*vec2(.014,.041)).rgb;
  vec3 depth=mix(vec3(.155,.365,.332),vec3(.303,.472,.503),smoothstep(1.,60.,d));
  float gleam=pow(max(dot(reflect(ray,normalize(vec3(ripple*.28,1.).xzy)),sun),0.),92.);
  vec3 water=mix(depth,reflection,.36+.47*pow(1.+ray.y,5.))+.054*ripple.y+gleam*.92;
  color=vec4(water,1.);
  gl_FragDepth=1.00006-.12/dot(p-eye,forwardDir);
}`;
