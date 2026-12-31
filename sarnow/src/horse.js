import {cross,unit,TAU,randomStream} from './mesh.js';
import {frame,lightSpace} from './shaders.js';
import {COATS} from './coats.js';

// Local metres from the saddle eye, x to the right, y up, z forwards.
// Keep one mesh. The first ten palette entries change with the coat.
const vertex=frame+`
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 paint; // palette index, occlusion, surface
layout(location=3) in vec4 detail; // ear weight, hair weight, texture coordinates
uniform vec3 palette[14];
uniform vec2 gaze, heading, tilt, swing, wind;
uniform float flick;
uniform vec3 carriage;
out vec3 pos, n, coat, local;
out vec2 tex;
out float material;
vec3 world(vec3 v) {
  return vec3(v.x*heading.x+v.z*heading.y, v.y, v.x*heading.y-v.z*heading.x);
}
void main(){
  vec3 p=point;
  float ear=max(detail.x*sign(flick),0.);
  // One ear follows sounds to the side while the other remains forward.
  float swivel=detail.x<0.?carriage.x:carriage.y;
  p.x+=flick*ear+swivel*detail.x;
  p.z-=abs(detail.x*swivel)*.83;
  p.y-=abs(detail.x*swivel)*.28;
  p.zy-=abs(flick)*ear*vec2(.68,.32);
  // Loose ends trail behind the crest and lift into the wind at a gallop.
  float wave=wind.y-7.*p.z+9.*p.x;
  p+=detail.y*wind.x*vec3(.019*sin(wave),.028+.019*cos(wave),-.047);
  p.y+=carriage.z*smoothstep(.21,1.02,p.z);
  float weight=smoothstep(.13,1.19,p.z);
  p.xy+=weight*(swing+vec2(.18*flick,-.06*abs(flick)));
  p.z+=weight*(.36*swing.y+.012*wind.x);
  pos=eye+world(p);
  // Rotate the horse into view space after computing world lighting.
  p.xz=mat2(gaze.x,-gaze.y,gaze.y,gaze.x)*p.xz;
  float z=dot(p.zy,tilt);
  float y=dot(p.yz,tilt*vec2(1.,-1.));
  n=world(normal);
  coat=palette[int(paint.x)]*paint.y;
  material=paint.z;
  tex=detail.zw;
  local=point;
  gl_Position=vec4(vec2(p.x,y)*lens,z*1.00012-.24,z);
}`;

const fragment=frame+lightSpace+`
uniform highp sampler2DShadow shade;
uniform float dapple;
in vec3 pos,n,coat,local;
in vec2 tex;
in float material;
out vec4 color;
void main(){
  vec3 view=normalize(eye-pos);
  vec3 N=normalize(n)*sign(dot(n,view));
  vec3 uv=shadowPosition(pos+N*.069)*.5+.5;
  float shadow=texture(shade,uv-vec3(0.,0.,.00022));
  float direct=max(dot(N,sun),0.)*shadow;
  float gloss=max(dot(N,normalize(sun+view)),0.);
  float rim=pow(1.-clamp(abs(dot(N,view)),0.,1.),3.);
  vec3 base=coat;
  float highlight=.105*pow(gloss,19.)+.075*rim;
  if(round(material)==0.) {
    vec2 st=vec2(local.x+.13*local.y,local.y+.55*local.z);
    float sweep=noise(st*vec2(12.,7.))-.5;
    vec2 lay=vec2(st.x+.031*sweep+.18*local.x*local.z,st.y);
    // Fade short guard hairs gradually as their spacing falls below a pixel.
    float detail=1.-smoothstep(.0015,.009,length(fwidth(lay)));
    float fur=noise(lay*vec2(710.,83.))-.5;
    float guard=noise(lay*vec2(245.,29.))-.5;
    float mottling=noise(st*vec2(41.,26.))-.5;
    float dapples=smoothstep(.35,.78,noise(st*14.+mottling*.25))-.5;
    base*=1.+detail*(.25*fur+.14*guard)+.08*mottling+.07*sweep+dapple*dapples*.46;
    highlight*=1.+detail*(.31*guard+.25*fur);
  } else if(round(material)==1.) {
    // Follow each lock of hair, so highlights stay with it as it moves.
    float strand=noise(vec2(tex.x*44.,tex.y*1.25))-.5;
    float flyaway=noise(vec2(tex.x*118.+.6*strand,tex.y*3.))-.5;
    base*=1.+.49*strand+.23*flyaway;
    highlight=(.041+.08*strand)*pow(gloss,7.)+.052*rim;
  } else if(round(material)==2.) {
    base*=1.+.11*(noise(tex*vec2(25.,620.))-.5);
    float edge=abs(tex.x);
    float seam=1.-smoothstep(.025,.13,abs(edge-.73));
    float thread=smoothstep(-.38,.22,cos(tex.y*935.));
    base+=seam*thread*vec3(.23,.151,.076)*(1.-smoothstep(.003,.008,fwidth(tex.y)));
    highlight=.17*pow(gloss,35.)+.056*rim;
  } else {
    base*=.84+.38*max(0.,N.y);
    highlight=.64*pow(gloss,17.)+.31*rim;
  }
  vec3 lit=base*((vec3(.603,.676,.77)+.092*N.y)*ambientTint+beam*direct);
  if(flashTint.r>0.) lit+=base*burstLight(pos,N);
  color=vec4(lit+highlight*(.18*ambientTint+shadow*beam*vec3(1.26,1.40,1.82)),1.);
}`;

const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const add=(a,b,s)=>a.map((x,i)=>x+b[i]*s);
const leather=10, brass=11, saddle=12, lining=13;

export function model(extra=false,counts,compact=false){
  const rng=randomStream(35);
  let data=new Float32Array((compact?12000:27000)*39),used=0;
  function emit(v){data.set(v,used);used+=13;}
  // Surface grid with shared normals. Join the ends for closed sections.
  function surface(rows,count,section,material=0,closed=true) {
    const rings=rows.map((row,i)=>Array.from({length:count},(_,j)=>section(row,closed?j*TAU/count:j,i)));
    const verts=rings.map((ring,i)=>ring.map(([p,c,shade=1,e=0,h=0,u=0,v=0],j)=>{
      const prev=closed?(j+count-1)%count:Math.max(j-1,0);
      const next=closed?(j+1)%count:Math.min(j+1,count-1);
      const across=sub(ring[next][0],ring[prev][0]);
      const along=sub(rings[Math.min(i+1,rows.length-1)][j][0],rings[Math.max(0,i-1)][j][0]);
      return [...p,...unit(cross(across,along)),c,shade,material,e,h,u,v];
    }));
    for(let i=1;i<rows.length;i++) for(let j=0;j<(closed?count:count-1);j++) {
      const a=verts[i-1], b=verts[i], k=(j+1)%count;
      if(used+78>data.length){const larger=new Float32Array(data.length+4096*39);larger.set(data);data=larger;}
      emit(a[j]);emit(a[k]);emit(b[j]);emit(b[j]);emit(a[k]);emit(b[k]);
    }
  }
  // A bevel along both cut edges of the leather, with saddle stitching.
  function strap(path,axis,w,col=leather) {
    const edge=[[-1,-.002,.57],[-.95,0,.97],[-.88,.0008,1.3],[-.73,0,.94],
      [0,.0006,1],[.73,0,.94],[.88,.0008,1.3],[.95,0,.97],[1,-.002,.57]];
    let distance=0;
    surface(path,edge.length,(p,j,i)=>{
      if(!j && i) distance+=Math.hypot(...sub(p,path[i-1]));
      const tangent=unit(sub(path[Math.min(path.length-1,i+1)],path[Math.max(0,i-1)]));
      const out=unit(cross(tangent,axis)),side=cross(out,tangent);
      const [u,depth,shade]=edge[j];
      return [add(add(p,side,u*w),out,depth),col,shade,0,0,u,distance];
    },2,false);
  }
  function metal(path,r){
    surface(path,8,(p,a,i)=>{
      const tangent=unit(sub(path[Math.min(path.length-1,i+1)],path[Math.max(0,i-1)]));
      const side=unit(cross(tangent,[0,0,1])),out=cross(tangent,side);
      return [add(add(p,side,r*Math.sin(a)),out,r*Math.cos(a)),brass];
    },3);
  }
  // Withers, the paired muscles either side of the crest, poll and jaws.
  const neck=[[-1.4,-1.01,-1.7,.286],[-.5,-.96,-1.7,.30],[0,-.93,-1.64,.285],
    [.27,-.84,-1.52,.228],[.5,-.72,-1.39,.192],[.72,-.585,-1.24,.158],
    [.89,-.49,-1.08,.127],[1.02,-.435,-.92,.107],[1.17,-.44,-.73,.091]];
  surface(neck,
    44,([z,top,bottom,w],a)=>{
      const c=Math.cos(a), muscle=.024*Math.exp(-56*(c-.72)**2);
      // The ridge of the splenius broadens towards the shoulder.
      const swell=Math.max(0,1-((z-.57)/.61)**2);
      const ridge=.014*swell*Math.exp(-35*(c-.44+.18*z)**2);
      const x=(w+ridge)*Math.sin(a)*(1-.26*c+muscle*3);
      const y=(top+bottom+c*(top-bottom))/2+muscle;
      return [[x,y,z],c>.975?1:0,c>.945?.74:.98+muscle*3];
    });
  surface([[-.394,1.16,.039,.064],[-.427,1.16,.095,.123],[-.49,1.19,.127,.165],
    [-.59,1.22,.143,.203],[-.737,1.265,.13,.222],[-.84,1.34,.107,.188],
    [-.955,1.472,.085,.135],[-1.031,1.497,.072,.091],[-1.05,1.50,.001,.001]],
    32,([y,z,w,d],a,i)=>[[w*Math.sin(a),y,z+d*Math.cos(a)],i>5?3:2,i<2?.72:1]);

  surface([[-1.36,.34,.14],[-.34,.33,.16],[-.19,.31,.18],[-.11,.30,.225],
    [-.069,.29,.248],[-.026,.28,.22],[.03,.25,.143],[.09,.22,.08]],30,
    ([z,w,h],a,i)=>[[w*Math.sin(a),-1.04+h*Math.cos(a),z],saddle,i===4?1.3:1,0,0,0,z],2);
  for(const s of [-1,1]){
    // Folded cartilage. The near lip curls round an inset, hair-lined bowl.
    const ear=[[-1,0,.66],[-.92,-.48,.85],[-.65,-.81,1],[-.3,-.97,1.04],
      [0,-1,1.09],[.35,-.94,1],[.72,-.74,.98],[.91,-.45,.92],[1,0,.79],
      [.99,.46,.62],[.90,.85,.79],[.74,1,1.04],[.61,.94,1.18],[.55,.66,.62],
      [.38,.15,.42],[.18,-.17,.30],[-.13,-.32,.22],[-.36,-.21,.32],
      [-.60,.12,.49],[-.72,.58,.73],[-.78,.90,1.22],[-.88,.82,1.09],[-.97,.49,.84]];
    surface([[0,.066,.03,.031],[.14,.077,.032,.031],[.34,.09,.041,.033],
      [.49,.097,.043,.034],[.64,.104,.039,.031],[.79,.108,.03,.024],
      [.9,.11,.018,.016],[.97,.108,.008,.008],[1,.105,.0004,.0004]],
      ear.length,([t,x,w,d],a)=>{
        const j=Math.round(a*ear.length/TAU), [u,v,shade]=ear[j];
        const angle=(s>0?2.18:1.93)*Math.min(1,.5+1.4*t);
        const c=Math.cos(angle),q=Math.sin(angle);
        const tip=t>.88 || (t>.74 && j>9);
        const col=tip?4:j>=13 && j<=19?lining:t<.2?2:0;
        return [[s*(x+.007*s*t+w*u*c+d*v*q),-.451+(.224-.006*s)*t,
          1.153+.071*t+d*v*c-w*u*q],col,shade*(t<.2?.76:1),s*t*t];
      });

    const crown=[[0,-.399,1.073],[.045*s,-.404,1.072],[.075*s,-.419,1.073],
      [.097*s,-.438,1.078],[.113*s,-.461,1.086],[.127*s,-.49,1.099],
      [.138*s,-.523,1.117],[.145*s,-.56,1.142],[.148*s,-.635,1.196],
      [.117*s,-.834,1.334],[.085*s,-.987,1.446]];
    strap(crown,[.65*s,-.65,-.36],.016);
    // A doubled crownpiece, with a keeper and a tongue through the buckle.
    strap(crown.slice(0,7).map(([x,y,z])=>[x,y+.003,z-.019]),[.65*s,-.65,-.36],.009,saddle);
    const buckle=(u,v)=>[s*(.088+.72*u),-.426-.69*u,1.065+v+.22*u];
    metal([[-1,-1],[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>buckle(.017*u,.021*v)),.0022);
    metal([buckle(-.017,0),buckle(.013,0)],.0017);
    strap([-.021,0,.021].map(v=>buckle(-.027,v)),[s,-1,0],.005);
    // A raised welt along the saddle and a second row of contrasting piping.
    for(const row of [0,1]){
      const seam=Array.from({length:13},(_,i)=>{
        const a=.12+i*.108;
        return [s*.295*Math.sin(a),-1.04+(.251-.009*row)*Math.cos(a),-.068+.018*row];
      });
      strap(seam,[0,0,1],.004,row?leather:lining);
    }
    // Polished brass rosette with a raised lip, centre boss and a keeper.
    const centre=[s*.127,-.488,1.074];
    const around=(p,r,a)=>{
      return [p[0]+r*Math.cos(a),p[1]+r*Math.sin(a),p[2]+s*.37*r*Math.cos(a)];
    };
    const ring=(p,r)=>Array.from({length:25},(_,i)=>around(p,r,i*TAU/24));
    surface([[-.007,.002],[-.005,.009],[-.002,.013],[0,.017],[.004,.014]],20,
      ([z,r],a)=>[add(around(centre,r,a),[0,0,1],z),brass],3);
    metal(ring(centre,.0165),.002);
    metal(ring([centre[0],centre[1],centre[2]-.005],.0075),.0014);
    metal([[.127*s,-.526,1.094],[.14*s,-.52,1.092],[.154*s,-.515,1.104]],.0028);
    metal(Array.from({length:21},(_,i)=>[s*.104,-.97+.034*Math.cos(i*TAU/20),
      1.45+.034*Math.sin(i*TAU/20)]),.004);
    const rein=[[s*.108,-.97,1.417],[s*.16,-.927,1.16],[s*.197,-.856,.87],
      [s*.206,-.817,.715],[s*.207,-.769,.58],[s*.201,-.724,.451],
      [s*.191,-.676,.326],[s*.15,-.609,.156],[s*.104,-.57,.035],
      [s*.098,-.577,-.07],[s*.133,-.80,-.175],[s*.148,-1.04,-.251]];
    strap(rein,[s*.65,-.65,.13],.0095);
    const fold=rein.slice(0,3).map(([x,y,z])=>[x+.003*s,y+.002,z]);
    strap(fold,[s*.65,-.65,.13],.008,saddle);
    for(const f of [.21,.36]){
      const p=add(fold[1],sub(fold[2],fold[1]),f);
      const keeper=(u,v)=>add(add(p,[s*.707,-.707,0],u),[s*.707,.707,0],v);
      strap([keeper(-.012,-.004),keeper(-.012,.006),keeper(.012,.006),keeper(.012,-.004)],
        [0,0,1],.005);
    }
  }

  // Locks have a gently convex face and taper to individual wisps.
  const crest=z=>{
    const i=neck.findIndex(row=>row[0]>=z);
    const [a,h]=neck[i-1],[b,k]=neck[i];
    return h+(k-h)*(z-a)/(b-a);
  };
  const steps=Array.from({length:compact?7:14},(_,i)=>i/(compact?6:13));
  function lock(curve,side,width,col,seed) {
    surface(steps,compact?3:5,(t,j)=>{
      const u=compact?j-1:(j-2)/2;
      const w=width*(.59+.47*Math.sin(4.1*t))*(1-.96*t**5);
      const p=add(curve(t),side,u*w);
      p[1]+=(1-u*u)*w*.15;
      return [p,col,(.94-.17*u*u)*(.78+.29*Math.sin(3*t)),0,t*t,u*.5+seed,t];
    },1,false);
  }
  // A dark undercoat fills the parting, lighter guard hairs catch the sun.
  surface(Array.from({length:22},(_,i)=>1.067-i*.051),12,(z,a)=>
    [[.011+.034*Math.sin(a),crest(z)+.032*Math.cos(a),z],5,.88],1);
  for(let i=0;i<87;i++) {
    const z=1.065-(i%45)*.023+rng()*.013, y=crest(z);
    const length=.146+.096*rng(), wave=rng()*.016+.005;
    const height=.049+(i>=45?.015:0)+rng()*.012;
    const reach=.185+rng()*.095;
    lock(t=>[.164*t-.025+wave*Math.sin(8*t),
      y-.047+height*1.72*Math.sin(Math.PI*t**.72)-length*t*t,
      z-reach*t**1.42+.009*Math.sin(9*t)],
      [0,.38,1],i>=45?.006+rng()*.011:.038,5+i%5,rng()*3);
  }
  // Shorter wisps escape the parting on the near side.
  for(let i=0;i<47;i++) {
    const z=1.023-i*.021+rng()*.044, y=crest(z);
    const length=.027+.039*rng(), drift=.121+.099*rng();
    const rise=.018+.015*rng(), reach=.031+.024*rng();
    lock(t=>[.004-reach*Math.sin(1.85*t),y+.006+rise*Math.sin(Math.PI*t)-length*t*t,
      z-drift*t**.89],[0,.35,1],.0008+rng()*.0027,6+i%4,rng()*4);
  }
  for(let i=0;i<34;i++) {
    const x=(rng()-.5)*.072, h=.057+.028*rng(), phase=TAU*rng();
    lock(t=>[x+.019*Math.sin(4.4*t)-.035*t*t+.004*Math.cos(9*t+phase),
      -.426+h*Math.sin(Math.PI*t)-.008*t,1.071+.244*t],
      [1,0,0],.005+rng()*.011,5+i%5,rng()*4);
  }
  if(counts) counts.basic=used/13;
  if(extra){
    // Fine tufts follow the cartilage, unlike the loose hairs on the crest.
    const tufts=[0,.32,.61,.84,1];
    for(const s of [-1,1]) for(let i=0;i<38;i++){
      const t=.17+.61*rng(),u=(rng()-.5)*.052;
      const length=.012+.026*rng(),curl=(rng()-.5)*.013;
      surface(tufts,2,(a,j)=>{
        const q=t+a*length/.224;
        const x=.071+.043*q+u*(1-.45*q)+a*curl;
        return [[s*x+(j-.5)*.0014*(1-.96*a),-.451+(.224-.006*s)*q,
          1.153+.071*q-.019-.019*Math.sin(a*2.08)],5+i%5,.92+.27*a,s*q*q,0,i*.11,a];
      },1,false);
    }
    // A narrow second layer breaks up the outline of the mane without
    // repeating the full five-column surface of the underlying locks.
    for(let i=0;i<66;i++){
      const z=.24+.831*rng(), y=crest(z),f=.032+.063*rng(),w=.001+.002*rng();
      surface(tufts,2,(a,j)=>[[.14*a-.016+(j-.5)*w*(1-.95*a),
        y-.014+f*Math.sin(a*3.2)-.131*a*a,z-.172*a+.008*Math.sin(a*7+i)],
        5+i%5,.8+.32*a,0,a*a,.51*i+j*.28,a],1,false);
    }
  }
  return data.subarray(0,used);
}

export function earFlick(t) {
  const cycle=Math.floor(t/6),p=t-6*cycle-1.2-1.1*Math.sin(2.37*cycle);
  if(p<0 || p>.64) return 0;
  const a=p/.64;
  return .047*Math.sin(Math.PI*a)**2*(1-.48*a)*(Math.sin(cycle*8.1+1)>0?1:-1);
}

export function horse(gl,program,commands=gl) {
  const {p,u}=program(vertex,fragment);
  const vao=gl.createVertexArray(), counts={},data=model(true,counts);
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  for(let i=0;i<4;i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,i===3?4:3,gl.FLOAT,false,52,12*i);
  }
  let previous;
  const count=data.length/13;
  const basic=counts.basic;
  return ({x,y,z,yaw,mapRoute,pitch,stride,pace,detailed,coat=COATS[0].id},fx,fy,origin,still,flick,lighting,seconds=0)=>{
    const movement=still?0:pace;
    const extension=Math.max(0,movement-2);
    const longStride=Math.min(1,Math.max(0,movement-1));
    const trot=Math.min(1,movement)-longStride;
    gl.useProgram(p);
    if(previous!==coat) {
      const c=COATS.find(item=>item.id===coat)??COATS[0];
      const colours=[c.body,c.crest,c.face,c.muzzle,c.tip,...c.mane,
        0x392016,0xd5a451,0x49291d,0xab7161];
      gl.uniform3fv(u['palette[0]'],colours.flatMap(v=>[(v>>16)/255,(v>>8&255)/255,(v&255)/255]));
      gl.uniform1f(u.dapple,c.dapple);
      previous=coat;
    }
    lighting(u);
    gl.uniform3f(u.eye,x,y,z);
    gl.uniform3fv(u.shadowOrigin,origin);
    gl.uniform2f(u.lens,fx,fy);
    const bearing=mapRoute?.heading??yaw;
    gl.uniform2f(u.heading,Math.cos(bearing),Math.sin(bearing));
    gl.uniform2f(u.gaze,Math.cos(bearing-yaw),Math.sin(bearing-yaw));
    gl.uniform2f(u.tilt,Math.cos(pitch),Math.sin(pitch));
    gl.uniform1f(u.flick,still?0:flick);
    const fine=detailed && !still;
    const t=fine?seconds:0;
    const breath=fine?.005*Math.sin(t*1.41+.14*Math.sin(.71*t)):0;
    gl.uniform3f(u.carriage,fine?.032*Math.max(0,Math.sin(t*1.37))**5:0,
      fine?.039*Math.max(0,Math.sin(t*1.12-1))**6:0,breath+.007*longStride*Math.sin(2*stride-.82));
    gl.uniform2f(u.wind,.09*trot+.24*longStride+.76*extension+(fine?.024:0),2*stride+.12*Math.sin(1.4*t));
    gl.uniform2f(u.swing,(.012*(movement-extension)+.003*extension)*Math.sin(stride),
      .014*trot*Math.sin(2*stride)+(.036*longStride+.011*extension)*Math.sin(stride-.6));
    gl.bindVertexArray(vao);
    commands.drawArrays(gl.TRIANGLES,0,detailed?count:basic);
    gl.bindVertexArray(null);
  };
}
