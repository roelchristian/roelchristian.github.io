// One immutable, local mesh. The camera sits on the raised driving box.
// Draw both teams of diagonal legs, the reins and the carriage in one pass.
import {localMesh,box,quad,ring,surface,randomStream} from './mesh.js';
import {horse} from './studRooms.js';

const leather=0x38211a, brass=0xb39350, green=0x203c32, enamel=0x171e1c, seat=0x5c342b;
export function strap(a,b,w,col=leather) {
  const [x,y,z]=a,[u,v,t]=b;
  const dx=u-x,dy=v-y,dz=t-z,r=Math.hypot(dx,dz)||1;
  const f=w*.5/r;
  quad([x-dz*f,y,z+dx*f],[u-dz*f,v,t+dx*f],[u+dz*f,v,t-dx*f],[x+dz*f,y,z-dx*f],col);
  if(Math.abs(dy)>r) quad([x-w/2,y,z],[u-w/2,v,t],[u+w/2,v,t],[x+w/2,y,z],col);
  else quad([x,y-w/2,z],[u,v-w/2,t],[u,v+w/2,t],[x,y+w/2,z],col);
}
export function buildCoach() {
  const rng=randomStream(1723);
  box(0,.64,-.72,1.59,.18,2.98,green);
  box(0,.82,-.10,1.48,.54,.59,green);
  box(0,1.36,-.10,1.53,.13,.63,seat);
  box(0,1.4,-.45,1.59,.32,.08,seat);
  box(0,.82,-1.94,1.42,.38,.51,seat);
  box(0,.82,-2.21,1.58,.85,.10,green);
  box(0,.79,.82,1.55,.64,.055,green);
  box(0,1.43,.82,1.58,.07,.078,enamel);
  box(0,1.38,.86,1.55,.013,.016,brass);
  box(0,.72,2.11,.087,.084,3.18,green);
  box(0,.755,3.54,.93,.079,.07,green);
  for(const side of [-1,1]) {
    const x=.76*side;
    box(x,.82,-.71,.065,.57,2.98,green);
    box(x,1.39,-.71,.09,.048,2.98,enamel);
    box(x,1.365,-.71,.073,.012,2.97,brass);
    for(const z of [-1.71,.47]) {
      const r=z<0?.64:.48;
      surface(z<0?17:18);
      const pt=(i,a)=>[side*.94,r+a*Math.cos(i),z+a*Math.sin(i)];
      for(let j=0;j<32;j++) {
        const a=Math.PI*j/16,b=a+Math.PI/16;
        quad(pt(a,r),pt(b,r),pt(b,r-.061),pt(a,r-.061),enamel);
        if(j%2===0) strap(pt(0,0),pt(a,r-.05),.034,green);
      }
    }
    surface(0);
    ring(x,1.4,.72,.04,.18,.045,brass);
    ring(x,1.58,.72,.092,.16,.078,0xa98f61,8);
    ring(x,1.74,.72,.12,.06,.045,enamel,8);
    ring(x,1.8,.72,.026,.038,.021,brass);
    const base=side*.57;
    const P=(u,y,v)=>[base+u,y-.07,2.35+v];
    let head,body;
    horse({P,motion:i=>surface(1+i),tack:(b,h)=>{head=h;body=b;}},side===1?0:2,false,rng);
    // Breeching around the quarters, hung from the back strap.
    surface(12);
    for(let i=0;i<12;i++) {
      const seatAt=j=>body(.353*Math.cos(j*Math.PI/12),1.04-.062*Math.sin(j*Math.PI/12),.03-.365*Math.sin(j*Math.PI/12));
      strap(seatAt(i),seatAt(i+1),.077);
    }
    strap(body(0,1.57,.03),body(0,1.555,.49),.056);
    for(const hand of [-1,1]) {
      const u=base+hand*.34;
      const hanger=[body(0,1.57,.03),body(.236*hand,1.48,.02),body(.341*hand,1.29,.02),body(.353*hand,1.04,.03)];
      for(let j=1;j<hanger.length;j++) strap(hanger[j-1],hanger[j],.04);
      strap(hanger[3],[u,1.11,2.77],.05);
      ring(...body(.342*hand,1.285,.02),.036,.041,.036,brass,8);
      strap([side*.65,.8,.82],[u,.99,3.55],.035);
      strap([u,.99,3.55],[base+.16*hand,1.69,3.63],.093);
      strap([u,1.11,2.77],[base+.16*hand,1.54,2.79],.075);
      strap([u,1.11,2.77],[u,1.09,3.36],.035);
      strap([u,1.11,2.77],[base+.31*hand,1.13,2.26],.034);
      ring(u,1.13,2.79,.032,.025,.031,brass,8);
      const start=[side*.22+hand*.023,1.69,.19],guide=[base+hand*.26,1.49,2.9];
      surface(13);
      // Slack between hand and terrets, then a taut run to the bit.
      let prev=start;
      for(let i=1;i<=8;i++) {
        const t=i/8,next=start.map((v,j)=>v+t*(guide[j]-v));
        next[1]-=.24*t*(1-t);
        strap(prev,next,.018);
        prev=next;
      }
      strap(guide,head(hand*.125,1.54,2),.017);
      strap(head(hand*.125,1.54,2),head(hand*.12,2.02,1.68),.03);
      strap([u,.99,3.55],[base-hand*.16,.79,3.54],.041);
      surface(12);
    }
    strap([base-.16,1.68,3.63],[base+.16,1.68,3.63],.085);
    strap([base-.16,1.54,2.79],[base+.16,1.54,2.79],.075);
    surface(0);
  }
}
const vertex=`
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 paint;
uniform vec2 lens,angle,tilt,heading;
uniform float phase,slope,bob,wheel,motion,trot;
uniform vec3 origin;
uniform bool farmer;
out vec3 colour,norm,view;
void main(){
  vec3 p=point;
  float kind=paint.w,side=sign(p.x);
  float a=phase+side*.265;
  if(kind>=16. && kind<=18.) {
    vec2 hub=kind==16.?vec2(.57,-.55):kind==17.?vec2(.64,-1.71):vec2(.48,.47);
    float turn=farmer?wheel:wheel/hub.x;
    vec2 radial=p.yz-hub;
    p.yz=hub+mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*radial;
  } else if(kind>.5 || p.z>1.6) {
    if(kind<.5) {
      // Four distinct footfalls at walk, converging on diagonal pairs.
      float leg=a+(p.z>2.9?0.:mix(1.570796,3.141593,trot));
      float foot=sign(farmer?p.x:p.x-side*.57);
      float reach=1.-smoothstep(0.,1.18,p.y);
      float lift=max(0.,cos(leg)*foot);
      p.z+=motion*foot*sin(leg)*mix(.31,.47,trot)*reach;
      p.y+=motion*mix(.115,.178,trot)*reach*lift*lift;
    }
    if(kind==8.) p.x+=motion*.075*sin(a-.8*p.y)*(1.6-p.y);
    float nod=mix(.047,.017,trot)*sin(a+.6);
    float bounce=mix(.012,.032,trot)*sin(2.*a);
    p.y+=motion*(bounce*smoothstep(.84,2.1,p.z)*smoothstep(0.,.95,p.y)
         +nod*smoothstep(3.5,4.21,p.z));
    if(kind==13.) p.y+=motion*.01*sin(a+p.z*3.)*(1.-smoothstep(2.,3.,p.z));
  }
  p.y+=slope*p.z-bob;
  p+=origin;
  float x=dot(p.xz,vec2(angle.x,-angle.y)),z=dot(p.xz,angle.yx);
  float y=p.y*tilt.x-z*tilt.y;
  z=z*tilt.x+p.y*tilt.y;
  norm=vec3(dot(normal.xz,heading),normal.y,normal.x*heading.y-normal.z*heading.x);
  view=vec3(dot(p.xz,heading),p.y,p.x*heading.y-p.z*heading.x);
  colour=paint.rgb/255.;
  gl_Position=vec4(vec2(x,y)*lens,z*1.00004-.24,z);
}`;
const fragment=`
in vec3 colour,norm,view;
uniform vec3 ambientTint,beam,sun;
out vec4 color;
void main(){
  vec3 n=normalize(norm)*sign(dot(norm,-view));
  float diffuse=max(dot(n,sun),0.);
  color=vec4(colour*((vec3(.603,.676,.77)+.092*n.y)*ambientTint+beam*diffuse),1.);
}`;
// The driver occupies the viewer’s place on the box while the coach
// is waiting or approaching. Append once and omit this range from the seat.
function coachman() {
  const coat=0x243331,boots=0x251e1c,hat=0x242525,skin=0xb17e59;
  surface(0);
  ring(0,1.405,-.105,.228,.24,.175,coat,14,.73);
  ring(0,1.645,-.105,.175,.335,.241,coat,14,.72);
  ring(0,1.98,-.105,.24,.09,.094,coat,14,.72);
  ring(0,2.04,-.105,.102,.058,.095,0xd5ccba);
  ring(0,2.085,-.09,.074,.13,.108,skin,12,1.13);
  ring(0,2.215,-.09,.108,.078,.085,skin,12,1.13);
  ring(0,2.263,-.105,.166,.017,.165,hat,16,1.13);
  ring(0,2.28,-.105,.114,.126,.12,hat,16,1.1);
  ring(0,2.282,-.105,.116,.026,.118,0x413d38,16,1.1);
  for(const side of [-1,1]){
    const x=side*.14;
    strap([x,1.49,-.12],[x,1.43,.31],.155,coat);
    ring(x,1.025,.32,.067,.415,.082,boots,10);
    box(x,1,.39,.145,.09,.282,boots);
    const elbow=[side*.265,1.704,-.05],hand=[side*.22,1.69,.19];
    strap([side*.184,1.967,-.10],elbow,.135,coat);
    strap(elbow,hand,.104,coat);
    ring(...hand,.056,.065,.047,leather,8);
  }
}
export function carriageView(gl,program,commands,build=buildCoach) {
  const {p,u}=program(vertex,fragment);
  let seatedCount;
  const {data}=localMesh(build,vertices=>{
    seatedCount=vertices.count;
    if(build===buildCoach)coachman();
  }),count=data.count;
  const vao=gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,data.bytes.subarray(0,count*20),gl.STATIC_DRAW);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);
  gl.vertexAttribPointer(1,3,gl.BYTE,true,20,12);
  gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,false,20,16);
  for(let i=0;i<3;i++) gl.enableVertexAttribArray(i);
  return ({carriage,waitingCoach,yaw,pitch,x,y,z},fx,fy,lighting,cart)=>{
    const c=cart??carriage??waitingCoach;
    const a=yaw-c.heading;
    gl.useProgram(p);
    lighting(u);
    gl.uniform2f(u.angle,Math.cos(a),Math.sin(a));
    gl.uniform2f(u.tilt,Math.cos(pitch),Math.sin(pitch));
    gl.uniform2f(u.heading,Math.cos(c.heading),Math.sin(c.heading));
    gl.uniform2f(u.lens,fx,fy);
    gl.uniform1i(u.farmer,!!cart);
    gl.uniform1f(u.wheel,c.wheel??0);
    gl.uniform1f(u.motion,cart?1:c.motion);
    gl.uniform1f(u.trot,cart?1:Math.max(0,Math.min(1,(c.velocity-1.7)/1.4)));
    if(cart||!carriage){
      const dx=c.x-x,dz=c.z-z,cs=Math.cos(c.heading),sn=Math.sin(c.heading);
      gl.uniform3f(u.origin,dx*cs+dz*sn,c.y-y,dx*sn-dz*cs);
    } else gl.uniform3f(u.origin,0,-2.34,0);
    gl.uniform1f(u.phase,c.phase);
    gl.uniform1f(u.slope,c.slope);
    gl.uniform1f(u.bob,c.bob);
    gl.bindVertexArray(vao);
    commands.drawArrays(gl.TRIANGLES,0,carriage&&!cart?seatedCount:count);
    gl.bindVertexArray(null);
  };
}
