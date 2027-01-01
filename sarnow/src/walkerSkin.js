import {walkerShade} from './walkerShade.js';
import {handLampPower,roomLight} from './walkerLight.js';
import {lamps} from './illumination.js';
import {globeY,jozefModel} from './jozefWalk.js';

// Vertex positions remain in garment space so the weave follows the
// cloth. The two rings at a joint use the same blended bone transform.
export const walkerVertex=`
layout(location=0) in vec3 vertex;
layout(location=1) in vec4 normal;
layout(location=2) in vec4 paint;
uniform vec3 eye,rightDir,upDir,forwardDir;
uniform vec2 lens;
uniform mat4 bone,adjacent,ankle;
uniform highp int part;
uniform float blink,breath,stride;
uniform vec3 followThrough;
out vec2 lockUV;
out vec3 local,N,base,view;
flat out highp int kind;
void main(){
  vec3 p=vertex;
  kind=int(paint.w+.5);
  lockUV=vec2(-1.,0.);
  if(kind==2 && normal.w>0.){
    float code=round(normal.w*127.)-1.;
    lockUV=vec2(mod(code,7.)/6.,floor(code/7.)/16.);
    p+=lockUV.y*lockUV.y*followThrough;
  }
  if(part==1 && (kind==4||kind==3) && p.z<-.078 && abs(p.x)<.054){
    float h=p.y-1.674;
    float k=1.-smoothstep(.006,.013,abs(h));
    p.y-=blink*k*(h+.0018);
    if(kind==4) p.z-=.0008*blink*k;
  }
  if(part==0||part==7) p.z*=1.+breath*.016*smoothstep(1.09,1.34,p.y);
  if(part==9||part==10){
    float hem=1.-smoothstep(.69,1.029,vertex.y);
    p.z+=hem*(.005*sin(vertex.x*46.+breath*1.3)+followThrough.y*3.);
    p.x+=hem*hem*followThrough.x*4.;
    // The advancing thigh carries the front quarters of the coat with it.
    float lift=stride*(1.-smoothstep(.89,1.026,p.y))*smoothstep(.001,.089,-p.z);
    p.z-=.128*lift;
    p.y+=.051*lift;
  }
  local=vertex;
  base=paint.rgb/255.;
  vec4 q=bone*vec4(p,1.);
  vec3 n=mat3(bone)*normal.xyz;
  if(part==2||part==3||part==5||part==6){
    bool proximal=part==2||part==5;
    float len=part<4?.437:.3;
    float y=p.y+(proximal?len:0.);
    float w=smoothstep(-.084,.084,y);
    if(proximal) w=1.-w;
    vec3 other=p+vec3(0.,proximal?len:-len,0.);
    q=mix(q,adjacent*vec4(other,1.),w);
    n=mix(n,mat3(adjacent)*normal.xyz,w);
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
    n=mix(n,mat3(ankle)*normal.xyz,w);
  }
  if(part==9||part==10||part==1){
    float anchor=part==1 ? 1.-smoothstep(1.55,1.606,vertex.y) : smoothstep(.83,1.023,vertex.y);
    q=mix(q,adjacent*vec4(p,1.),anchor);
    n=mix(n,mat3(adjacent)*normal.xyz,anchor);
  }
  view=eye-q.xyz;
  N=n;
  vec3 d=-view;
  float z=dot(d,forwardDir);
  gl_Position=vec4(vec2(dot(d,rightDir),dot(d,upDir))*lens,z*1.00004-.24,z);
}`;

export const walkerFragment=`
in vec3 local,N,base,view;
in vec2 lockUV;
uniform vec2 gaze;
flat in highp int kind;
uniform highp int part;
uniform vec3 ambientTint,beam,sun;
uniform float inside,blink,dusk,reflectedWarmth;
uniform vec3 eye,flashOrigin,flashTint;
uniform vec4 pane,flame,lantern,lightning,handLamp;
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
  if(part==12 && kind==5){
    float core=1.-smoothstep(.006,.065,abs(local.y-(${globeY})));
    color=vec4(mix(vec3(.26,.165,.071),vec3(1.,.64,.21)+core*vec3(.19,.31,.52),handLamp.w),1.);
    return;
  }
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
    vec2 uv=vec2(local.x-sign(local.x)*.0325,local.y-1.6748)/.00655-gaze;
    float d=length(uv);
    vec3 iris=mix(vec3(.14,.20,.24),vec3(.38,.51,.54),.5-.46*uv.y);
    iris*=1.+.09*sin(29.*atan(uv.y,uv.x+.00001)+d*2.);
    iris*=1.-.44*smoothstep(.73,.98,d);
    iris=mix(vec3(.062,.064,.075),iris,smoothstep(.41,.53,d));
    albedo=mix(iris,base,smoothstep(.93,1.04,d));
    albedo*=1.-.37*smoothstep(.08,.76,uv.y);
    // Both corneas reflect the same source.
    vec2 glint=vec2(-.21,.29)+.12*vec2(dot(H,direction(cross(vec3(0.,1.,0.),v))),H.y);
    albedo+=.74*(1.-smoothstep(.065,.22,length(uv-glint)));
    albedo+=.19*(1.-smoothstep(.025,.13,length(uv+.96*glint)));
    albedo*=1.-.14*smoothstep(.38,.92,abs(uv.x));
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
    direct=mix(wrap,.54,.14);
    shine=.052*pow(max(0.,dot(n,H)),24.);
    if(part==1 && local.z<-.067){
      vec2 f=vec2(abs(local.x),local.y);
      // Occlusion below the nasal wings and beneath the lower lip.
      vec2 nose=(f-vec2(.008,1.642))*vec2(76.,285.);
      vec2 lip=(f-vec2(0.,1.611))*vec2(62.,257.);
      vec2 cheek=(f-vec2(.046,1.654))*vec2(39.,62.);
      float blush=exp(-dot(cheek,cheek));
      albedo*=vec3(1.,.98,.97)+vec3(.009,-.038,-.024)*blush;
      albedo*=1.-.16*exp(-dot(nose,nose))-.12*exp(-dot(lip,lip));
      albedo*=1.-.13*smoothstep(.048,.08,f.x)*smoothstep(1.668,1.716,f.y);
    }
    if(part==1) albedo*=.76+.24*smoothstep(1.54,1.605,local.y);
  } else if(kind==2){
    // Recover the tangent of each lock from the gradient across its width.
    // Bands of reflected light follow the combing as he turns.
    float width=lockUV.x;
    vec3 along=dFdx(view)*dFdy(width)-dFdy(view)*dFdx(width);
    float projection=dot(direction(along*10000.),H);
    float silk=exp(-23.*projection*projection);
    float thread=width*8.+.22*sin(9.*lockUV.y+width*2.);
    float strands=.058*fibre(thread)+.037*fibre(thread*2.29);
    float scatter=pow(max(0.,dot(n,H)),7.);
    float roots=smoothstep(1.605,1.755,local.y);
    albedo*=mix(vec3(.68,.61,.54),vec3(.98,.96,.95),roots);
    if(width>=0.){
      albedo*=.9+.14*smoothstep(0.,.5,lockUV.y)+strands;
      shine=.16*silk*(.22+.78*scatter)+.035*rim;
    } else {
      shine=.052*scatter+.028*rim;
    }
  } else if(part==4){
    float polish=1.-smoothstep(-.15,-.038,local.z);
    shine=(.15+.19*polish)*pow(max(0.,dot(n,H)),31.)+.037*rim;
    if(local.y<-.064) shine*=.18;
  } else {
    float u=local.x+local.z*.64;
    float y=local.y;
    float weave=fibre(245.*(u+y))*.042+fibre(171.*(u-y))*.035;
    float twill=fibre(66.*u+31.*y)*.033+.03*fibre(104.*u-85.*y);
    if(part==2||part==3){
      twill+=.045*fibre(u*96.);
      y+=part==3?-.437:0.;
    }
    // Reverse the twill across narrow herringbone stripes.
    float stripe=abs(fract(u*72.)-.5);
    float herringbone=fibre(216.*y+stripe*2.)*(1.-smoothstep(.15,.46,fwidth(u)*72.));
    albedo*=1.+weave+.67*twill+.03*herringbone;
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
    if(part==0){
      float armhole=smoothstep(.145,.215,abs(local.x))*(1.-smoothstep(.03,.105,abs(local.z)));
      float collar=smoothstep(1.398,1.49,y)*(1.-smoothstep(.055,.15,abs(local.x)));
      albedo*=1.-.21*armhole-.14*collar;
      if(base.r>base.g*1.7 && local.z<-.115) shine+=.13*pow(max(0.,dot(n,H)),16.);
    }
    if(part==2) albedo*=.73+.27*smoothstep(.10,.295,-y);
    if(base.r>base.b*1.4 && base.r>.53 && base.g>.44)
      shine+=.32*pow(max(0.,dot(n,H)),32.);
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
  vec3 wickRay=handLamp.xyz-world;
  key+=amber*handLamp.w*(.13+.87*max(0.,dot(n,direction(wickRay))))*.54/(.15+dot(wickRay,wickRay));
  vec3 lit=albedo*(sky+key+bounce*sky);
  lit+=shine*(.21*sky+.76*(outdoor+windowKey+lampKey+street));
  // Compress only the brightest linen, hair and metal highlights.
  vec3 peak=max(lit-.74,vec3(0.));
  color=vec4(min(lit,vec3(.74))+peak/(1.+3.85*peak),1.);
}`;

const blinkTimes=[2.45,6.17,9.09,9.49,14.15];

// Gather the pose before drawing so both sides of a joint can refer to
// each other. Matrices, mesh references and vertex buffers are reused.
export function skinnedWalker(gl,program,upload,draw) {
  const shader=program(walkerVertex,walkerFragment),{u}=shader;
  const bones=Array.from({length:20},()=>new Float32Array(16));
  const parts=new Int8Array(20),strength=new Float32Array(20),meshes=[];
  let count,torso;
  const lamp=new Float32Array(4);
  const capture=(matrix,index)=>{
    bones[count].set(matrix);
    parts[count]=index;
    if(index===0) torso=count;
    if(index===12) for(let i=0;i<3;i++) lamp[i]=matrix[12+i]+globeY*matrix[4+i];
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
    lamp[3]=handLampPower(camera,light);
    model(lamp[3]?{...pose,handLamp:true}:pose,camera.detailed,capture,(mesh,alpha=1)=>{strength[count]=alpha;meshes[count++]=mesh;});
    return {lamp,draw:render};
    function render(){
      set(shader);
      gl.uniform4fv(u.handLamp,lamp);
      const time=pose.time??0;
      const animation=pose.still?0:1;
      // Close the lids quickly and allow a slower opening.
      const cycle=time%17.38;
      let blink=0;
      for(const at of blinkTimes){
        const dt=cycle-at;
        if(dt>-.084 && dt<.154){
          const t=dt<0?1+dt/.084:1-dt/.154;
          blink=t*t*(3-2*t);
        }
      }
      const focus=Math.tanh(5*Math.sin(1.37*time+.7*Math.sin(time*.91)));
      const turn=pose.turn??0;
      gl.uniform2f(u.gaze,animation*(.098*focus+.30*turn),
        animation*(.038*Math.sin(.84*time)-.052*pose.amount));
      gl.uniform1f(u.blink,animation*blink);
      gl.uniform1f(u.breath,animation*Math.sin(time*1.67));
      const motion=animation*(pose.carry??pose.amount),phase=pose.phase;
      const speed=motion*Math.min(1,(pose.pace??1.35)/4);
      gl.uniform3f(u.followThrough,
        .0017*motion*Math.sin(phase-.55)-.004*animation*turn,
        speed*(.0016+.0014*Math.sin(2*phase-.36)),
        (.0009*motion+.0016*speed)*Math.cos(2*phase-.75));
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
    }
  };
}
