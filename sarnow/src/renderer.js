import {width as weatherWidth,height as weatherHeight,wallWeather} from './palaceWeather.js';
import {gateAngle,gateX,gateZ,hinge} from './parkGate.js';
import {horse,earFlick} from './horse.js';
import {trees} from './estate.js';
import {roadMask} from './grounds.js';
import {batches,cross,randomStream} from './mesh.js';
import {meshVertex,meshFragment,screenVertex,screenFragment} from './shaders.js';

export function renderer(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true});
  if(!gl) throw Error('This walk requires WebGL 2. Enable hardware acceleration and reload the page.');
  const {FRAMEBUFFER:FB,TEXTURE_2D:T,DEPTH_ATTACHMENT:DEPTH}=gl;
  function program(vertex,fragment) {
    const p=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+src);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(p,shader);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    const u={};
    for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++) {
      const {name}=gl.getActiveUniform(p,i);
      u[name]=gl.getUniformLocation(p,name);
    }
    for(const [unit,key] of ['grain','shade','reflected','lanes','canopy','weather','walks'].entries()) {
      if(u[key]) gl.uniform1i(u[key],unit);
    }
    return {p,u};
  }
  const land=program(meshVertex,meshFragment);
  const depth=program(meshVertex,'void main(){}');
  const sky=program(screenVertex,screenFragment);
  const blocks=Array.from(batches.values());
  for(const block of blocks) {
    block.vao=gl.createVertexArray();
    gl.bindVertexArray(block.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,block.data.bytes.subarray(0,block.data.count*20),gl.STATIC_DRAW);
    block.count=block.data.count;
    block.radius=Math.sqrt(block.radius);
    block.data=null;
    for(let i=0;i<3;i++) gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);
    gl.vertexAttribPointer(1,3,gl.BYTE,true,20,12);
    gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,false,20,16);
  }
  batches.clear();
  function draw(block) {
    gl.bindVertexArray(block.vao);
    gl.drawArrays(gl.TRIANGLES,0,block.count);
  }
  function texture(unit,w,h,internal,format,type,pixels=null) {
    const tex=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(T,tex);
    gl.texImage2D(T,0,internal,w,h,0,format,type,pixels);
    gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    if(!pixels) for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(T,axis,gl.CLAMP_TO_EDGE);
    return tex;
  }
  const rng=randomStream(18);
  texture(0,256,256,gl.R8,gl.RED,gl.UNSIGNED_BYTE,Uint8Array.from({length:65536},()=>rng()*256));
  gl.generateMipmap(T);
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const laneSize=Math.min(3072,gl.getParameter(gl.MAX_TEXTURE_SIZE));
  texture(3,laneSize,laneSize,gl.R8,gl.RED,gl.UNSIGNED_BYTE,roadMask(laneSize));
  gl.generateMipmap(T);
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  // Soft contact shadows under the distant trees, beyond the detailed
  // shadow map. One metre per texel keeps the second mask small.
  const cover=new Uint8Array(1600*1600);
  for(const [a,b,r] of trees) {
    const radius=Math.max(2,(r-.37)*14);
    if(r>1) continue;
    for(let i=-radius;i<=radius;i++) for(let j=-radius;j<=radius;j++) {
      const x=Math.round(a+990+i+radius*.45),z=Math.round(b+628+j-radius*.42);
      if(x<0 || z<0 || x>=1600 || z>=1600) continue;
      const opacity=Math.max(0,1-(i*i+j*j)/(radius*radius));
      cover[z*1600+x]=Math.max(cover[z*1600+x],opacity*250);
    }
  }
  texture(4,1600,1600,gl.R8,gl.RED,gl.UNSIGNED_BYTE,cover);
  gl.generateMipmap(T);
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  texture(5,weatherWidth,weatherHeight,gl.R8,gl.RED,gl.UNSIGNED_BYTE,wallWeather());
  gl.generateMipmap(T);
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  // Ten centimetres per texel resolves narrow garden walks and the two wickets.
  texture(6,2048,2048,gl.R8,gl.RED,gl.UNSIGNED_BYTE,roadMask(2048,216,12,0));
  gl.generateMipmap(T);
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);

  // Keep the shadows at walking scale. Reuse the same texture as the
  // visitor moves between the court, mill, village and gate.
  const size=Math.min(3072,gl.getParameter(gl.MAX_TEXTURE_SIZE));
  const shadow=texture(1,size,size,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT);
  gl.texParameteri(T,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  const shadowBuffer=gl.createFramebuffer();
  gl.bindFramebuffer(FB,shadowBuffer);
  gl.framebufferTexture2D(FB,DEPTH,T,shadow,0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  let origin,shadowAngle;
  function cast(x,z,angle) {
    // Refresh at intervals during the swing, and exactly at both stops.
    if(origin && Math.hypot(origin[0]-x,origin[2]-z)<91 &&
       (angle===shadowAngle || (angle>0 && angle<Math.PI/2 && Math.abs(angle-shadowAngle)<.16))) return;
    shadowAngle=angle;
    origin=Math.hypot(x,z-35)<91?[0,17,35]:
      [Math.round(x/80)*80,x< -490?0:12,Math.round(z/80)*80];
    gl.bindFramebuffer(FB,shadowBuffer);
    gl.viewport(0,0,size,size);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(depth.p);
    gl.uniform1i(depth.u.depthOnly,1);
    gl.uniform4f(depth.u.gate,gateX,gateZ,hinge,angle);
    gl.uniform3fv(depth.u.shadowOrigin,origin);
    for(const b of blocks) if(Math.hypot(b.x-origin[0],b.z-origin[2])<215+b.radius) draw(b);
  }

  const mirror=gl.createFramebuffer(), w=640,h=400;
  gl.bindFramebuffer(FB,mirror);
  const reflection=texture(2,w,h,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE);
  gl.framebufferTexture2D(FB,gl.COLOR_ATTACHMENT0,T,reflection,0);
  const depthBuffer=gl.createRenderbuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER,depthBuffer);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
  gl.framebufferRenderbuffer(FB,DEPTH,gl.RENDERBUFFER,depthBuffer);
  gl.bindFramebuffer(FB,null);

  let last='', lastWater=-1, drawHorse, lastHorse;
  return (camera,seconds,still=false)=>{
    const {x,y,z,yaw,pitch}=camera;
    const {width,height}=canvas;
    const angle=gateAngle(x,z,still);
    cast(x,z,angle);
    const aspect=width/height, fy=Math.min(1,Math.sqrt(aspect))/Math.tan((camera.fov??57)*Math.PI/360), fx=fy/aspect;
    const forward=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)];
    const right=[Math.cos(yaw),0,Math.sin(yaw)], up=cross(right,forward);
    const lakeVisible=z>135 || (z> -5 && forward[2]>-.45) || pitch<-.25;
    function pass(reflect) {
      const flip=([a,b,c])=>[a,reflect?-b:b,c];
      const eye=flip([x,y,z]), f=flip(forward),u=flip(up);
      gl.bindFramebuffer(FB,reflect?mirror:null);
      gl.viewport(0,0,reflect?w:width,reflect?h:height);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(T,reflect?null:reflection);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      function set(prog) {
        gl.useProgram(prog.p);
        const loc=prog.u;
        gl.uniform3fv(loc.eye,eye);
        gl.uniform3fv(loc.rightDir,right);
        gl.uniform3fv(loc.forwardDir,f);
        gl.uniform3fv(loc.upDir,u);
        gl.uniform2f(loc.lens,fx,fy);
        gl.uniform1f(loc.wake,reflect?0:camera.wake);
      }
      set(land);
      gl.uniform4f(land.u.gate,gateX,gateZ,hinge,angle);
      gl.uniform1f(land.u.clock,seconds);
      gl.uniform3fv(land.u.shadowOrigin,origin);
      gl.uniform1i(land.u.mirrored,reflect);
      for(const b of blocks) {
        const dot=v=>(b.x-x)*v[0]+(15-eye[1])*v[1]+(b.z-z)*v[2];
        const dist=dot(f);
        if(dist < -b.radius || Math.abs(dot(right))*fx>dist+b.radius*Math.hypot(1,fx)
           || Math.abs(dot(u))*fy>dist+b.radius*Math.hypot(1,fy)) continue;
        draw(b);
      }
      set(sky);
      gl.uniform1f(sky.u.clock,seconds);
      gl.uniform1i(sky.u.skyOnly,reflect || !lakeVisible);
      gl.bindVertexArray(null);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    // The horse is local to the rider. A flick of its ear need not
    // invalidate the reflection or keep an idle scene redrawing.
    const flick=camera.mounted && !still ? earFlick(seconds) : 0;
    const pose=camera.mounted ? [camera.stride,camera.pace,camera.wake,flick,camera.coat].join(',') : '';
    // Keep the jets moving when the camera faces back towards the palace.
    const fountainVisible=Math.hypot(x,z-51)<95 &&
      (-x*forward[0]+(51-z)*forward[2]+5)>Math.abs(x*right[0]+(z-51)*right[2])*fx;
    const key=[x,y,z,yaw,pitch,width,height,fy,still].join(',');
    if(key!==last && lakeVisible) pass(true);
    if(key!==last || pose!==lastHorse || ((lakeVisible || fountainVisible || x< -480) && seconds-lastWater>1/30)) {
      pass(false);
      if(camera.mounted) {
        drawHorse ??= horse(gl,program);
        drawHorse(camera,fx,fy,origin,still,flick);
      }
      lastHorse=pose;
      lastWater=seconds;
    }
    last=key;

  };
}
