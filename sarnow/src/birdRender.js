import {surveyDepthGLSL} from './airVisibility.js';
import {animalSurface} from './animalTextures.js';
import {lakeMistGLSL} from './lakeMist.js';

const birdMist=`
uniform vec3 eye,solar,beam,ambientTint;
uniform vec4 weatherFx;
uniform vec2 advection;
uniform sampler2D grain;
uniform float clock;
${lakeMistGLSL}`;

// All visible birds share a single streaming vertex buffer. Only the small
// patches of water directly behind swimmers pay for the extra ripples.
import {gradeGLSL} from './gradeField.js';
const projection=surveyDepthGLSL+gradeGLSL+`
uniform vec3 eye,rightDir,upDir,forwardDir;
uniform vec2 lens;
uniform bool scopeView;
vec4 project(vec3 d) {
  float z=dot(d,forwardDir);
  return vec4(vec2(dot(d,rightDir),dot(d,upDir))*lens,cameraDepth(z,scopeView),z);
}`;
const vertex=projection+`
layout(location=0) in vec3 point;
layout(location=1) in vec4 feather;
layout(location=2) in vec2 coord;
out vec2 st;
flat out float pattern;
out vec3 pos,albedo;
void main() {
  pos=point;albedo=feather.rgb;pattern=round(255.*feather.a);st=coord/4096.;
  gl_Position=project(point-eye+vec3(0.,gradeDelta(point.xz),0.));
}`;
const fragment=birdMist+`
in vec3 pos,albedo;
in vec2 st;
flat in float pattern;
${animalSurface}
uniform vec3 sun;
uniform vec4 front;
uniform bool mirrored,scopeView;
out vec4 color;
void main() {
  vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
  if(mirrored && pos.y<0.) discard;
  vec3 lit=coatColour(albedo,st,pattern)*((.71+.12*n.y)*ambientTint+.42*max(0.,dot(n,sun))*beam);
  float d=length(pos-eye);
  float mist=1.-exp(-d*(scopeView?.00019+.0013*front.w:.00057+.0037*front.w));
  color=vec4(lakeMist(mix(lit,vec3(.76,.82,.84)*ambientTint,mist),pos-eye),1.);
}`;

const wakeVertex=projection+`
layout(location=0) in vec4 pose;
layout(location=1) in vec4 stroke;
out vec2 coord;
out vec3 ray;
out float phase,strength,dab;
void main() {
  vec2 corner=vec2((gl_VertexID==0 || gl_VertexID==3 || gl_VertexID==5)?-1.46:1.46,
                   (gl_VertexID==0 || gl_VertexID==1 || gl_VertexID==3)?-.93:4.6);
  coord=corner;
  vec2 p=pose.xy+stroke.x*(corner.x*vec2(-pose.w,pose.z)-corner.y*pose.zw);
  ray=vec3(p.x,.009,p.y)-eye;
  strength=stroke.y;phase=stroke.z;dab=stroke.w;
  ray.y-=eyeLift;
  gl_Position=project(ray);
}`;
const wakeFragment=birdMist+`
in vec2 coord;
in vec3 ray;
in float phase,strength,dab;
uniform sampler2D reflected;
uniform vec3 mirrorRight,mirrorUp,mirrorForward;
uniform vec2 lens;
out vec4 color;
void main() {
  float aft=coord.y,side=abs(coord.x);
  float paddle=phase-clock*5.2+sign(coord.x)*1.57;
  float span=1.12+3.4*strength;
  float along=smoothstep(-.31,.16,aft)*(1.-smoothstep(.19*span,span,aft));
  float ridge=side-.278*aft-.12+.018*sin(8.*aft+paddle);
  float width=.031+min(.09,.61*fwidth(ridge))+.011*max(0.,aft);
  float crest=1.-smoothstep(0.,width,abs(ridge));
  float train=cos(29.*ridge+.41*sin(aft*6.+paddle));
  float echo=train*smoothstep(-.64,-.25,ridge)*(1.-smoothstep(-.14,.0,ridge));
  // Alternating foot strokes send broken arcs down the centre of the V.
  float beat=sin(14.*aft+paddle+4.*side);
  float eddy=beat*(1.-smoothstep(.02,.27,abs(side-.105-.073*aft)));
  float trace=along*strength*(crest+.57*echo+.39*eddy);
  float bow=length(vec2(side,aft+.29));
  float ring=cos(31.*bow+phase-4.8*clock)*(1.-smoothstep(.07,.55,bow))
             *(.24+.55*strength+.91*dab);
  float shadow=1.-smoothstep(.09,.28,length(vec2(side,.53*aft)));
  float wave=trace+ring;
  float opacity=min(.82,abs(wave)*.64+shadow*.45);
  if(opacity<.009) discard;
  vec2 uv=.5+.5*lens*vec2(dot(ray,mirrorRight),dot(ray,mirrorUp))/max(.001,dot(ray,mirrorForward));
  vec3 water=texture(reflected,uv+vec2(sign(coord.x)*.009,.019)*wave).rgb;
  water=mix(water*.58+ambientTint*(.32*wave+.142),vec3(.03,.065,.05)*ambientTint,shadow);
  color=vec4(lakeMist(water,ray),opacity);
}`;

export function birdRenderer(gl,program,commands,birds) {
  const body=program(vertex,fragment),trail=program(wakeVertex,wakeFragment);
  const data=new Float32Array(18000*15),words=new Uint32Array(data.buffer),bytes=new Uint8Array(data.buffer),wakes=new Float32Array(72*8);
  const meshVA=gl.createVertexArray();
  function setup(vao,array,instanced) {
    gl.bindVertexArray(vao);
    const vbo=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
    gl.bufferData(gl.ARRAY_BUFFER,array.byteLength,gl.DYNAMIC_DRAW);
    for(let i=0;i<2;i++) {
      gl.enableVertexAttribArray(i);
      if(instanced) {
        gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);
        gl.vertexAttribDivisor(i,1);
      } else gl.vertexAttribPointer(i,i?4:3,i?gl.UNSIGNED_BYTE:gl.FLOAT,!!i,20,i*12);
    }
    if(!instanced) {
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2,2,gl.SHORT,false,20,16);
    }
    gl.bindVertexArray(null);
    return vbo;
  }
  const wakeVA=gl.createVertexArray(),mesh=setup(meshVA,data,false),ripples=setup(wakeVA,wakes,true);
  let k=0,w=0,version=-1,roads=0;
  function point(x,y,z,c,id=0,uv=0) {
    data[k++]=x;data[k++]=y;data[k++]=z;
    const i=4*k++;
    bytes[i]=c>>16;bytes[i+1]=c>>8;bytes[i+2]=c;bytes[i+3]=id;
    words[k++]=uv;
  }
  function triangle(x,y,z,u,v,q,a,b,c,tint) {
    if(k>=data.length) return;
    point(x,y,z,tint);point(u,v,q,tint);point(a,b,c,tint);
  }
  // Same draw and depth pass. Distant geometry keeps the plain colour
  // path, including eyes, bills and claws that should never carry fur.
  triangle.indexed=(v,faces,end,map)=>{
    const {uv,body,wing,type}=map;
    for(let j=0;j<end && k<data.length;j+=4) {
      const a=faces[j],b=faces[j+1],c=faces[j+2],tint=faces[j+3];
      let id;
      if(type) {
        if(a<body) id=type;
        else if(tint===0x241e1a || tint===0xf5ead5) id=0;
        else id=a>=map.muzzle && a<map.ears?11+type:7;
      }
      else if(a<body) id=map.hen?11:8;
      else id=a<wing?9:a<map.neck?10:0;
      point(v[a],v[a+1],v[a+2],tint,id,uv[a/3]);
      point(v[b],v[b+1],v[b+2],tint,id,uv[b/3]);
      point(v[c],v[c+1],v[c+2],tint,id,uv[c/3]);
    }
  };
  function swimmer(b) {
    wakes[w++]=b.x;wakes[w++]=b.z;wakes[w++]=Math.sin(b.yaw);wakes[w++]=-Math.cos(b.yaw);
    wakes[w++]=b.scale*(b.kind==='swan'?1.54:b.kind==='duckling'?.24:b.kind==='goose'||b.kind==='grey'?1:.68);
    wakes[w++]=Math.min(1,b.speed*(b.kind==='swan'?1.44:2.48));
    wakes[w++]=b.phase;wakes[w++]=b.dip;
  }
  function draw(set,reflect,seconds,patches,patchVersion=0) {
    if(version!==birds.version || roads!==patchVersion) {
      k=w=0;
      roads=patchVersion;
      if(roads) patches.paint(triangle);
      birds.paint(triangle,swimmer);
      gl.bindBuffer(gl.ARRAY_BUFFER,mesh);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,k);
      if(w) {
        gl.bindBuffer(gl.ARRAY_BUFFER,ripples);
        gl.bufferSubData(gl.ARRAY_BUFFER,0,wakes,0,w);
      }
      version=birds.version;
    }
    set(body);
    gl.uniform1f(body.u.clock,seconds);
    gl.uniform1i(body.u.mirrored,reflect);
    gl.bindVertexArray(meshVA);
    commands.drawArrays(gl.TRIANGLES,0,k/5);
    gl.bindVertexArray(null);
  }
  function wake(set,view,seconds) {
    if(!w) return;
    set(trail);
    gl.uniform1f(trail.u.clock,seconds);
    gl.uniform3fv(trail.u.mirrorRight,view.right);
    gl.uniform3fv(trail.u.mirrorUp,view.up);
    gl.uniform3fv(trail.u.mirrorForward,view.forward);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.bindVertexArray(wakeVA);
    commands.drawArraysInstanced(gl.TRIANGLES,0,6,w/8);
    gl.bindVertexArray(null);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }
  return {draw,wake};
}
