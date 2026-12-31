import {jozefModel} from './jozefWalk.js';

// Vertex positions remain in garment space so the weave follows the
// cloth. The two rings at a joint use the same blended bone transform.
export const walkerVertex=`
layout(location=0) in vec3 vertex;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 paint;
uniform vec3 eye,rightDir,upDir,forwardDir;
uniform vec2 lens;
uniform mat4 bone,adjacent;
uniform highp int part;
uniform float blink,breath;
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
uniform float inside,blink;
out vec4 color;
float fibre(float x){
  float w=fwidth(x);
  return sin(x*6.2831853)*(1.-smoothstep(.18,.53,w));
}
void main(){
  vec3 v=normalize(view),n=normalize(N+vec3(0.,.00001,0.));
  if(dot(n,v)<0.) n=-n;
  float rim=pow(1.-max(0.,dot(v,n)),3.);
  vec3 L=normalize(sun+vec3(.001,.01,.001));
  vec3 H=normalize(L+v);
  float direct=max(0.,dot(n,L)),shine=0.;
  vec3 albedo=base;
  vec3 bounce=vec3(0.);
  if(kind==3){
    vec2 uv=vec2(abs(local.x)-.0325,local.y-1.675)/.0061;
    float d=length(uv);
    vec3 iris=mix(vec3(.15,.21,.22),vec3(.36,.48,.49),.5-.46*uv.y);
    iris*=1.-.44*smoothstep(.73,.98,d);
    iris=mix(vec3(.062,.064,.075),iris,smoothstep(.39,.49,d));
    albedo=mix(iris,base,smoothstep(.93,1.04,d));
    albedo*=1.-.37*smoothstep(.08,.76,uv.y);
    albedo+=.73*(1.-smoothstep(.09,.24,length(uv-vec2(-.2,.28))));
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
    if(part==1) albedo*=.76+.24*smoothstep(1.54,1.605,local.y);
  } else if(kind==2){
    // Directional golden filaments with a darker root at the nape.
    float strand=atan(local.x,local.z)+.49*sin(19.*local.y+local.x*14.);
    albedo*=.72+.27*smoothstep(1.61,1.795,local.y);
    albedo*=1.+.045*fibre(strand*47.)+.038*fibre(strand*79.);
    shine=.13*pow(max(0.,dot(n,H)),13.)+.09*rim;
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
      float fold=exp(-abs(h)*16.)*sin(148.*h+local.x*33.+1.7*sin(h*39.));
      albedo*=1.+.135*fold;
    }
    shine=.048*rim+.036*pow(max(0.,dot(n,H)),10.);
    if(base.r>base.b*1.4 && base.r>.53) shine+=.32*pow(max(0.,dot(n,H)),32.);
  }
  vec3 sky=ambientTint*(.85+.14*n.y)*mix(1.,.8,inside);
  vec3 key=beam*mix(.85,.24,inside);
  vec3 lit=albedo*(sky+key*direct+bounce*ambientTint);
  lit+=shine*(.4*ambientTint+.65*key);
  color=vec4(lit,1.);
}`;

// Gather the pose before drawing so both sides of a joint can refer to
// each other. Matrices, mesh references and vertex buffers are reused.
export function skinnedWalker(gl,program,upload,draw) {
  const shader=program(walkerVertex,walkerFragment),{u}=shader;
  const bones=Array.from({length:18},()=>new Float32Array(16));
  const parts=new Int8Array(18),meshes=[];
  let count;
  const capture=(matrix,index)=>{
    bones[count].set(matrix);
    parts[count]=index;
  };
  const model=jozefModel(upload,mesh=>{meshes[count++]=mesh;});
  return (pose,detail,set,indoor)=>{
    count=0;
    model(pose,detail,capture,mesh=>{meshes[count++]=mesh;});
    set(shader);
    const time=pose.time??0;
    const blink=Math.min(...[2.45,6.17,9.09].map(t=>Math.abs(time%11.74-t)));
    gl.uniform1f(u.blink,pose.still?0:Math.max(0,1-blink/.135));
    gl.uniform1f(u.breath,pose.still?0:Math.sin(time*1.67));
    gl.uniform1f(u.inside,indoor?1:0);
    for(let i=0;i<count;i++){
      const id=parts[i],other=id===2||id===5?i+1:id===3||id===6?i-1:i;
      gl.uniformMatrix4fv(u.bone,false,bones[i]);
      gl.uniformMatrix4fv(u.adjacent,false,bones[other]);
      gl.uniform1i(u.part,id);
      if(id===8){
        gl.enable(gl.BLEND);
        gl.blendColor(0,0,0,.115);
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
