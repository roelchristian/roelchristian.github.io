import {cross,unit,TAU,randomStream} from './mesh.js';
import {frame,lightSpace} from './shaders.js';

// Local metres from the saddle eye, x to the right, y up, z forwards.
// The crest leads the nod. Its amplitude falls to zero at the withers.
const vertex=frame+`
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 colour;
layout(location=3) in float ear;
uniform vec2 heading, tilt, swing;
layout(location=4) in float hair;
uniform float flick;
uniform vec2 wind;
out vec3 pos, n, coat, local;
vec3 world(vec3 v) {
  return vec3(v.x*heading.x+v.z*heading.y, v.y, v.x*heading.y-v.z*heading.x);
}
void main(){
  vec3 p=point;
  p.x+=flick*max(ear*sign(flick),0.);
  // Let the loose ends trail the crest of the neck.
  float wave=wind.y-7.*p.z+9.*p.x;
  p.xyz+=hair*wind.x*vec3(.016*sin(wave),.028+.018*cos(wave),-.045);
  p.xy+=swing*smoothstep(.13,1.19,p.z);
  float z=dot(p.zy,tilt);
  float y=dot(p.yz,tilt*vec2(1.,-1.));
  pos=eye+world(p);
  n=world(normal);
  coat=colour;
  local=point;
  gl_Position=vec4(vec2(p.x,y)*lens,z*1.00012-.24,z);
}`;

const fragment=frame+lightSpace+`
uniform highp sampler2DShadow shade;
in vec3 pos,n,coat,local;
out vec4 color;
void main(){
  vec3 view=normalize(eye-pos);
  vec3 N=normalize(n)*sign(dot(n,view));
  vec3 uv=shadowPosition(pos+N*.069)*.5+.5;
  float shadow=texture(shade,uv-vec3(0.,0.,.00022));
  float direct=max(dot(N,sun),0.)*shadow;
  float sheen=pow(max(dot(N,normalize(sun+view)),0.),24.)*shadow;
  float fur=noise(vec2(local.x*850.,(local.y+local.z)*115.))-.5;
  vec3 lit=coat*(vec3(.603,.676,.77)+.092*N.y+vec3(.65,.54,.37)*direct);
  color=vec4(lit+.12*sheen+.044*fur,1.);
}`;

const sub=(a,b)=>a.map((x,i)=>x-b[i]);
function model(){
  const data=[], rng=randomStream(35);
  // Join successive closed sections, sharing normals along the coat.
  function loft(rows,count,section) {
    const rings=rows.map((row,i)=>Array.from({length:count},(_,j)=>section(row,j*TAU/count,i)));
    const verts=rings.map((ring,i)=>ring.map(([p,c,e=0,h=0],j)=>{
      const across=sub(ring[(j+1)%count][0],ring[(j+count-1)%count][0]);
      const along=sub(rings[Math.min(i+1,rows.length-1)][j][0],rings[Math.max(0,i-1)][j][0]);
      return [...p,...unit(cross(across,along)),(c>>16)/255,(c>>8&255)/255,(c&255)/255,e,h];
    }));
    for(let i=1;i<rows.length;i++) for(let j=0;j<count;j++) {
      const a=verts[i-1], b=verts[i], k=(j+1)%count;
      data.push(...a[j],...a[k],...b[j],...b[j],...a[k],...b[k]);
    }
  }
  // Tubular sweeps for straps, fittings and layered locks of hair.
  function cord(points,col,count=6,hair=false) {
    loft(points,count,([x,y,z,r],a,i)=>{
      const axis=unit(sub(points[Math.min(points.length-1,i+1)],points[Math.max(0,i-1)]).slice(0,3));
      const side=unit(cross(axis,Math.abs(axis[0])>.93?[0,0,1]:[1,0,0]));
      const up=cross(axis,side);
      return [[x,y,z].map((v,k)=>v+r*(Math.sin(a)*side[k]+Math.cos(a)*up[k])),col,0,hair?(i/(points.length-1))**2:0];
    });
  }
  // Bay neck, poll and jaws.
  loft([[-1.4,-1.01,-1.7,.286],[-.5,-.96,-1.7,.30],[0,-.93,-1.64,.285],[.27,-.84,-1.52,.228],
    [.5,-.72,-1.39,.192],[.72,-.585,-1.24,.158],[.89,-.49,-1.08,.127],
    [1.02,-.435,-.92,.107],[1.17,-.44,-.73,.091]],24,([z,top,bottom,w],a)=>{
    const c=Math.cos(a);
    return [[w*Math.sin(a)*(1-.32*c),(top+bottom+c*(top-bottom))/2,z],c>.9?0x572a1d:0x974b2a];
  });
  loft([[-.401,1.16,.039,.064],[-.427,1.16,.095,.123],[-.49,1.19,.127,.165],
    [-.59,1.22,.143,.203],[-.737,1.265,.13,.222],[-.84,1.34,.107,.188],
    [-.955,1.472,.085,.135],[-1.031,1.497,.072,.091],[-1.05,1.50,.001,.001]],
    24,([y,z,w,d],a,i)=>[[w*Math.sin(a),y,z+d*Math.cos(a)],i>5?0x4d3026:0x8a4225]);

  const leather=0x311d16, brass=0xd2a45c;
  // Seat and raised pommel beneath the reins when looking straight down.
  loft([[-1.36,.34,.14],[-.34,.33,.16],[-.19,.31,.18],[-.11,.30,.225],
    [-.069,.29,.248],[-.026,.28,.22],[.03,.25,.143],[.09,.22,.08]],30,
    ([z,w,h],a,i)=>[[w*Math.sin(a),-1.04+h*Math.cos(a),z],i===4?0x865039:0x49291d]);
  for(const s of [-1,1]){
    // A narrow root, convex outer shell and tapered black rim.
    loft([[0,.065,.030,.032,0x64311e],[.15,.078,.032,.034,0x984829],
      [.39,.093,.041,.032,0x8b4426],[.64,.106,.036,.026,0x78351c],
      [.82,.112,.025,.017,0x422420],[.94,.112,.012,.010,0x291914],
      [1,.109,.002,.002,0x211612]],16,([t,x,w,d,color],a)=>{
      const u=Math.sin(a), v=Math.cos(a);
      return [[s*(x+.011*s*t+w*u),-.452+(.221-.006*s)*t,1.155+.067*t+d*(v-.4*u)],color,s*t*t];
    });
    // Headpiece behind the ears, cheek pieces, brass keepers and reins.
    cord([[0,-.406,1.076,.015],[.065*s,-.421,1.073,.015],[.11*s,-.463,1.09,.015],
      [.138*s,-.55,1.142,.014],[.148*s,-.635,1.196,.012],[.117*s,-.834,1.334,.011],
      [.085*s,-.987,1.446,.01]],leather);
    for(const t of [.32,.58]) cord([t,t+.13].map(u=>[s*(.11+.028*u),-.463-.087*u,1.09+.052*u,.017]),brass,10);
    cord(Array.from({length:17},(_,i)=>[s*.104,-.97+.034*Math.cos(i*TAU/16),1.45+.034*Math.sin(i*TAU/16),.004]),brass);
    cord([[s*.108,-.97,1.417,.008],[s*.16,-.927,1.16,.009],[s*.197,-.856,.87,.009],
      [s*.207,-.769,.58,.009],[s*.191,-.676,.326,.009],[s*.15,-.609,.156,.009],
      [s*.104,-.57,.035,.009],[s*.098,-.577,-.07,.009],[s*.133,-.80,-.175,.009],
      [s*.148,-1.04,-.251,.009]],leather);
  }
  // Swept mane. Overlap successive locks down the off side of the neck.
  const dark=[0x241815,0x36221a,0x2c1b16,0x483029,0x1c1514];
  const crest=z=>-.991+.526*z+.024*Math.sin(z*3.3);
  loft(Array.from({length:22},(_,i)=>1.063-i*.062),12,(z,a)=>
    [[.012+.047*Math.sin(a),crest(z)+.046*Math.cos(a),z],dark[0]]);
  for(let i=0;i<94;i++){
    const z=1.063-i*.012, y=crest(z), dx=rng()*.025-.012;
    const r=.005+rng()*.007, l=.14+rng()*.12, drift=.03*rng();
    cord([[dx-.019,y-.041,z,r],[dx-.025,y+.026,z-.031,r],
      [dx,y+.047,z-.059-drift*.4,r],[dx+.045,y+.03,z-.094-drift*.5,r],
      [dx+.075,y-.012,z-.13,r*.89],[dx+.108,y-.094,z-.168-drift,r*.65],
      [dx+.147,y-l,z-.222-drift,.001]],dark[i%5],5,true);
  }
  for(let i=0;i<26;i++){
    const x=(rng()-.5)*.073, h=.018*rng();
    cord([[x,-.427,1.075,.012],[x+.012,-.386+h,1.125,.011],
      [x+.009,-.365+h,1.163,.009],[x-.006,-.359+h,1.219,.007],
      [x-.029,-.371+h,1.262,.005],[x-.043,-.441,1.32,.001]],dark[i%5],5,true);
  }
  return new Float32Array(data);
}

export function earFlick(t) {
  const p=Math.floor(t*24)%147;
  return p<13 ? .055*Math.sin(p*Math.PI/12)*(Math.floor(t*24/147)%2?1:-1) : 0;
}

export function horse(gl,program) {
  const {p,u}=program(vertex,fragment);
  const vao=gl.createVertexArray(), data=model();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  for(let i=0;i<5;i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,i<3?3:1,gl.FLOAT,false,44,i<4?12*i:40);
  }
  const count=data.length/11;
  return ({x,y,z,yaw,pitch,stride,pace},fx,fy,origin,still,flick)=>{
    const movement=still?0:pace;
    const extension=Math.max(0,movement-2);
    const longStride=Math.min(1,Math.max(0,movement-1));
    const trot=Math.min(1,movement)-longStride;
    gl.useProgram(p);
    gl.uniform3f(u.eye,x,y,z);
    gl.uniform3fv(u.shadowOrigin,origin);
    gl.uniform2f(u.lens,fx,fy);
    gl.uniform2f(u.heading,Math.cos(yaw),Math.sin(yaw));
    gl.uniform2f(u.tilt,Math.cos(pitch),Math.sin(pitch));
    gl.uniform1f(u.flick,flick);
    gl.uniform2f(u.wind,.14*longStride+.86*extension,2*stride);
    gl.uniform2f(u.swing,(.012*(movement-extension)+.003*extension)*Math.sin(stride),
      .014*trot*Math.sin(2*stride)+(.036*longStride+.011*extension)*Math.sin(stride-.6));
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.TRIANGLES,0,count);
    gl.bindVertexArray(null);
  };
}
