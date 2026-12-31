import {walkerShade} from './walkerShade.js';
import {roomLight} from './walkerLight.js';
import {lamps} from './illumination.js';
import {jozefModel} from './jozefWalk.js';

// Vertex positions remain in garment space so the weave follows the
// cloth. The two rings at a joint use the same blended bone transform.
export const walkerVertex=`
layout(location=0) in vec3 vertex;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 paint;
uniform vec3 eye,rightDir,upDir,forwardDir;
uniform vec2 lens;
uniform mat4 bone,adjacent,ankle;
uniform highp int part;
uniform float blink,breath,stride;
out vec3 local,N,base,view;
flat out highp int kind;
void main(){
  vec3 p=vertex;
  kind=int(paint.w+.5);
  if(part==1 && (kind==4||kind==3) && p.z<-.078 && abs(p.x)<.054){
    float h=p.y-1.674;
    float k=1.-smoothstep(.006,.013,abs(h));
    p.y-=blink*k*(h+.001);
  }
  if(part==0||part==7) p.z*=1.+breath*.016*smoothstep(1.09,1.34,p.y);
  if(part==9||part==10){
    float hem=1.-smoothstep(.69,1.029,vertex.y);
    p.z+=hem*.009*sin(vertex.x*66.+breath*1.8);
    // The advancing thigh carries the front quarters of the coat with it.
    float lift=stride*(1.-smoothstep(.89,1.026,p.y))*smoothstep(.001,.089,-p.z);
    p.z-=.128*lift;
    p.y+=.051*lift;
  }
  local=vertex;
  base=paint.rgb/255.;
  vec4 q=bone*vec4(p,1.);
  vec3 n=mat3(bone)*normal;
  if(part==2||part==3||part==5||part==6){
    bool proximal=part==2||part==5;
    float len=part<4?.437:.3;
    float y=p.y+(proximal?len:0.);
    float w=smoothstep(-.084,.084,y);
    if(proximal) w=1.-w;
    vec3 other=p+vec3(0.,proximal?len:-len,0.);
    q=mix(q,adjacent*vec4(other,1.),w);
    n=mix(n,mat3(adjacent)*normal,w);
  }
  // Fit the trouser break over the boot. Both meshes share the same
  // ankle rotation through the overlap, even at full toe-off.
  if(part==3||part==4){
    bool boot=part==4;
    float h=p.y+(boot?0.:.425);
    float w=smoothstep(-.032,.074,h);
    vec3 other=p+vec3(0.,boot?-.425:.425,0.);
    if(!boot) w=1.-w;
    q=mix(q,ankle*vec4(other,1.),w);
    n=mix(n,mat3(ankle)*normal,w);
  }
  if(part==9||part==10||part==1){
    float anchor=part==1 ? 1.-smoothstep(1.55,1.606,vertex.y) : smoothstep(.83,1.023,vertex.y);
    q=mix(q,adjacent*vec4(p,1.),anchor);
    n=mix(n,mat3(adjacent)*normal,anchor);
  }
  view=eye-q.xyz;
  N=n;
  vec3 d=-view;
  float z=dot(d,forwardDir);
  gl_Position=vec4(vec2(dot(d,rightDir),dot(d,upDir))*lens,z*1.00004-.24,z);
}`;

export const walkerFragment=`
in vec3 local,N,base,view;
flat in highp int kind;
uniform highp int part;
uniform vec3 ambientTint,beam,sun;
uniform float inside,blink,dusk,reflectedWarmth;
uniform vec3 eye,flashOrigin,flashTint;
uniform vec4 pane,flame,lantern,lightning;
${walkerShade}
vec3 direction(vec3 d){
  return d*inversesqrt(.00001+dot(d,d));
}
out vec4 color;
float fibre(float x){
  float w=fwidth(x);
  return sin(x*6.2831853)*(1.-smoothstep(.18,.53,w));
}
void main(){
  vec3 v=normalize(view),n=normalize(N+vec3(0.,.00001,0.));
  if(dot(n,v)<0.) n=-n;
  if(part==8){color=vec4(base,1.);return;}
  vec3 world=eye-view;
  float rim=pow(1.-clamp(dot(v,n),0.,1.),3.);
  float exposure=inside>=1.?0.:(1.-inside)*walkerVisibility(world);
  vec3 windowDir=direction(pane.xyz-world);
  vec3 lampDir=direction(flame.xyz-world);
  vec3 delta=lantern.xyz-world;
  float d2=dot(delta,delta);
  float pool=(1.-inside)*smoothstep(.08,.64,dusk)*lantern.w*4.8
             *(1.-smoothstep(11.,25.,d2))/(.78+d2);
  vec3 outdoor=beam*exposure;
  vec3 windowKey=inside*pane.w*(.48*ambientTint+.27*beam);
  vec3 amber=vec3(1.,.61,.29);
  float warmth=inside*flame.w;
  vec3 lampKey=amber*warmth;
  vec3 street=amber*pool;
  vec3 L=normalize(sun+vec3(.001,.01,.001));
  // Use the intensity-weighted direction for material highlights. Diffuse light
  // accumulates independently on each side of the figure.
  vec3 halfLight=L*outdoor.g+windowDir*windowKey.g+lampDir*lampKey.g+direction(delta)*street.g;
  vec3 H=direction(direction(halfLight)+v);
  float direct=max(0.,dot(n,L)),shine=0.;
  vec3 albedo=base;
  vec3 bounce=vec3(0.);
  if(kind==3){
    vec2 uv=vec2(abs(local.x)-.0325,local.y-1.6748)/.00655;
    float d=length(uv);
    vec3 iris=mix(vec3(.14,.20,.24),vec3(.38,.51,.54),.5-.46*uv.y);
    iris*=1.+.09*sin(29.*atan(uv.y,uv.x+.00001)+d*2.);
    iris*=1.-.44*smoothstep(.73,.98,d);
    iris=mix(vec3(.062,.064,.075),iris,smoothstep(.41,.53,d));
    albedo=mix(iris,base,smoothstep(.93,1.04,d));
    albedo*=1.-.37*smoothstep(.08,.76,uv.y);
    albedo+=.79*(1.-smoothstep(.09,.24,length(uv-vec2(-.2,.28))));
    albedo=mix(albedo,vec3(.67,.39,.29),blink);
  } else if(kind==1||kind==4||part==11){
    float wrap=max(0.,(dot(n,L)+.56)/1.56);
    bounce=vec3(.1,.043,.026)*(1.-direct);
    if(part==1){
      vec2 d=vec2(abs(local.x)-.032,local.y-1.679);
      float socket=exp(-dot(d*vec2(42.,81.),d*vec2(42.,81.)));
      float jaw=1.-smoothstep(1.589,1.63,local.y);
      float fringe=smoothstep(1.697,1.745,local.y);
      albedo*=1.-.16*socket-.16*jaw-.19*fringe;
      albedo=mix(albedo,albedo.bgr,.095*jaw);
    }
    direct=mix(wrap,.58,.28);
    shine=.08*pow(max(0.,dot(n,H)),26.);
    if(part==1 && local.z<-.067){
      vec2 f=vec2(abs(local.x),local.y);
      // Occlusion below the nasal wings and beneath the lower lip.
      vec2 nose=(f-vec2(.008,1.642))*vec2(76.,285.);
      vec2 lip=(f-vec2(0.,1.611))*vec2(62.,257.);
      albedo*=1.-.16*exp(-dot(nose,nose))-.12*exp(-dot(lip,lip));
    }
    if(part==1) albedo*=.76+.24*smoothstep(1.54,1.605,local.y);
  } else if(kind==2){
    // Directional golden filaments with a darker root at the nape.
    float strand=atan(local.x,local.z)+.49*sin(19.*local.y+local.x*14.);
    albedo*=.69+.26*smoothstep(1.61,1.795,local.y);
    albedo*=1.+.049*fibre(strand*15.+.24*sin(114.*local.y));
    albedo*=1.+.045*fibre(strand*47.)+.038*fibre(strand*79.);
    shine=.095*pow(max(0.,dot(n,H)),15.)+.048*rim;
  } else if(part==4){
    shine=.31*pow(max(0.,dot(n,H)),34.)+.045*rim;
  } else {
    float u=local.x+local.z*.64;
    float y=local.y;
    float weave=fibre(245.*(u+y))*.042+fibre(171.*(u-y))*.035;
    float twill=fibre(66.*u+31.*y)*.033+.03*fibre(104.*u-85.*y);
    if(part==2||part==3){
      twill+=.045*fibre(u*96.);
      y+=part==3?-.437:0.;
    }
    albedo*=1.+weave+twill;
    if(part==0||part==9||part==10){
      float waist=abs(y-1.043);
      albedo*=1.-.13*exp(-waist*35.);
    }
    if(part==5||part==6||part==2||part==3){
      float h=local.y+(part==5?.30:part==2?.437:0.);
      float fold=exp(-abs(h)*21.)*sin(127.*h+local.x*47.+1.7*sin(h*39.));
      albedo*=1.+.07*fold;
    }
    shine=.048*rim+.036*pow(max(0.,dot(n,H)),10.);
    if(base.r>base.b*1.4 && base.r>.53) shine+=.32*pow(max(0.,dot(n,H)),32.);
  }
  float wrap=(kind==1||kind==4||part==11)?.23:.07;
  float glass=max(0.,(dot(n,windowDir)+wrap)/(1.+wrap));
  float wick=max(0.,(dot(n,lampDir)+wrap)/(1.+wrap));
  float road=max(0.,dot(n,direction(delta)));
  vec3 sky=ambientTint*(.78+.21*n.y)*mix(1.,.61+.14*pane.w,inside);
  sky+=inside*dusk*reflectedWarmth*vec3(1.,.67,.39)*(.92+.08*n.y);
  vec3 key=.86*outdoor*direct+windowKey*glass+lampKey*(.21+.79*wick)+street*(.17+road);
  if(flashTint.r>0. && inside<1.){
    vec3 burst=flashOrigin-world;
    key+=(1.-inside)*flashTint*(.21+.93*max(0.,dot(n,direction(burst))))/(1.+dot(burst,burst)/90000.);
  }
  key+=(1.-inside)*lightning.w*max(0.,dot(n,lightning.xyz))*vec3(.52,.61,.73);
  vec3 lit=albedo*(sky+key+bounce*sky);
  lit+=shine*(.21*sky+.76*(outdoor+windowKey+lampKey+street));
  // Compress only the brightest linen, hair and metal highlights.
  vec3 peak=max(lit-.74,vec3(0.));
  color=vec4(min(lit,vec3(.74))+peak/(1.+3.85*peak),1.);
}`;

// Gather the pose before drawing so both sides of a joint can refer to
// each other. Matrices, mesh references and vertex buffers are reused.
export function skinnedWalker(gl,program,upload,draw) {
  const shader=program(walkerVertex,walkerFragment),{u}=shader;
  const bones=Array.from({length:20},()=>new Float32Array(16));
  const parts=new Int8Array(20),strength=new Float32Array(20),meshes=[];
  let count,torso;
  const capture=(matrix,index)=>{
    bones[count].set(matrix);
    parts[count]=index;
    if(index===0) torso=count;
  };
  const model=jozefModel(upload,mesh=>{meshes[count++]=mesh;});
  let lastTime,inside=0,room;
  return (camera,light,set,indoor,seconds,origin)=>{
    const pose=camera.walker;
    const elapsed=seconds-lastTime;
    lastTime=seconds;
    const blend=pose.still||!(elapsed>0 && elapsed<.35)?1:1-Math.exp(-elapsed*14);
    inside+=((indoor?1:0)-inside)*blend;
    if(inside<.005) inside=0;
    if(inside>.995) inside=1;
    if(indoor) room=roomLight(camera,light);
    count=0;
    model(pose,camera.detailed,capture,(mesh,alpha=1)=>{strength[count]=alpha;meshes[count++]=mesh;});
    set(shader);
    const time=pose.time??0;
    const blink=Math.min(...[2.45,6.17,9.09].map(t=>Math.abs(time%11.74-t)));
    gl.uniform1f(u.blink,pose.still?0:Math.max(0,1-blink/.135));
    gl.uniform1f(u.breath,pose.still?0:Math.sin(time*1.67));
    gl.uniform1f(u.inside,inside);
    gl.uniform3fv(u.shadowOrigin,origin);
    if(room){
      gl.uniform1f(u.reflectedWarmth,room.fill);
      gl.uniform4f(u.pane,...room.window,room.day);
      gl.uniform4f(u.flame,...room.lamp,room.warm);
    }
    // Only the nearest outdoor lantern can affect a walker at street scale.
    let nearest=36,source;
    if(inside<1 && light.dusk>.08) for(const lamp of lamps.values()){
      const d=(lamp[0]-pose.x)**2+(lamp[1]-pose.floor-1)**2+(lamp[2]-pose.z)**2;
      if(d<nearest){nearest=d;source=lamp;}
    }
    if(source) gl.uniform4fv(u.lantern,source);
    else gl.uniform4f(u.lantern,0,0,0,0);
    const sn=Math.sin(pose.heading),cs=Math.cos(pose.heading);
    for(let i=0;i<count;i++){
      const id=parts[i],other=id===1||id===9||id===10?torso:id===2||id===5?i+1:id===3||id===6?i-1:i;
      if(id===9||id===10){
        const thigh=bones[i+1];
        gl.uniform1f(u.stride,Math.max(0,cs*thigh[6]-sn*thigh[4]));
      }
      gl.uniformMatrix4fv(u.bone,false,bones[i]);
      gl.uniformMatrix4fv(u.adjacent,false,bones[other]);
      if(id===3||id===4) gl.uniformMatrix4fv(u.ankle,false,bones[id===3?i+1:i-1]);
      gl.uniform1i(u.part,id);
      if(id===8){
        gl.enable(gl.BLEND);
        gl.blendColor(0,0,0,.115*strength[i]);
        gl.blendFuncSeparate(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA,gl.ZERO,gl.ONE);
        gl.depthMask(false);
      }
      draw(meshes[i]);
      if(id===8){
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
    }
  };
}
