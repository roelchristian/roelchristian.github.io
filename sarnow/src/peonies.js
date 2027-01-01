import {palaceFloor} from "./palaceThresholds.js";
// The Countess's two borders on the terrace. All dimensions
// are metres. The soil, walking clearance and plan share the same ovals.
import {localMesh,randomStream,tri,quad,surface,tint,TAU} from './mesh.js';
const {cos,sin,sqrt}=Math;
const peonies=[-16,16].map(x=>({x,z:4.45,a:8.3,b:.79}));
// Paired ribbons of silver foliage, set forward to preserve the transverse
// walk and the turn from the terrace towards the chapel.
const scrollEnds=[-28,28].map(x=>({x,z:4.45,a:6.5,b:.79}));
export const borders=[...peonies,...scrollEnds];
export const peonyView={label:'Countess’s peonies',x:15.1,z:5.85,yaw:.81,pitch:-.65};

export function inBorder(x,z) {
  return z>3.25 && z<5.65 && borders.some(b=>
    ((x-b.x)/(b.a+.24))**2+((z-b.z)/(b.b+.24))**2<1);
}

export function buildBorders(terrain) {
  // Keep the outer beds on grade. The low courses share the existing
  // clipped box and leaf materials and require no extra plant instances.
  for(const {x,z,a,b} of scrollEnds) {
    const at=(t,r,h)=>{
      const u=x+a*r*cos(t),v=z+b*r*sin(t);
      return [u,palaceFloor+h,v];
    };
    const rows=[[1,-.045],[.99,.21,0x34472c],[.93,.285,0x5a7739],
      [.86,.26,0x48652d],[.81,.14,0x304329],[.61,.192,0x9da987],
      [.48,.17,0xb5bd99],[.37,.206,0x533c4c]];
    for(let i=0;i<40;i++) {
      const t=i*TAU/40,u=(i+1)*TAU/40;
      surface(34);
      for(let j=1;j<rows.length;j++) {
        const [r,h,c]=rows[j],[q,k]=rows[j-1];
        quad(at(t,q,k),at(u,q,k),at(u,r,h),at(t,r,h),tint(c,i%2?.98:1.02));
      }
      tri(at(t,.37,.206),at(u,.37,.206),at(0,0,.26),0x674855);
    }
    for(let i=-5;i<=5;i++) {
      const u=x+i*.38,y=palaceFloor+.164;
      crown((t,r,h)=>[u+r*cos(t),y+h,z+r*sin(t)],.26,.35,0x536d32,7);
    }
  }
  const rand=randomStream(1869);
  for(const {x,z,a,b} of peonies) {
    const y=palaceFloor;
    const at=(t,r,h)=>[x+a*r*cos(t),y+h,z+b*r*sin(t)];
    for(let i=0;i<96;i++) {
      const t=i*TAU/96,u=(i+1)*TAU/96;
      surface(36);
      tri([x,y+.113,z],at(t,.975,.113),at(u,.975,.113),0x553c29);
      // Narrow edge of cut turf around the cultivated earth.
      quad(at(t,.975,.113),at(u,.975,.113),at(u,1,.085),at(t,1,.085),tint(0x736040,.92+.16*rand()));
      quad(at(t,1,.085),at(u,1,.085),at(u,1,-.09),at(t,1,-.09),0x493321);
    }
    // Hazel stakes and tied, bowed withies for the heavier double flowers.
    // Lift these with the cut stems in autumn. Leave the ends of the
    // borders free where the younger, narrower clumps can stand alone.
    surface(92);
    for(const side of [-1,1]) {
      let last;
      for(let i=-4;i<=4;i++) {
        const u=i*1.46,v=side*.68*b*sqrt(1-(u/a)**2);
        const head=[x+u+.035*cos(i),y+.63+.054*sin(i*3.7+side*x),z+v];
        stem([x+u,y+.086,z+.9*v],offset(head,i,.004,.072),.013,x<0&&i>2?0xaf8961:0x94734d);
        if(last) {
          const mid=[(last[0]+head[0])/2,(last[1]+head[1])/2-.048,(head[2]+last[2])/2+side*.038];
          for(const [p,q] of [[last,mid],[mid,head]])
            quad(p,offset(p,0,0,.015),offset(q,0,0,.015),q,0x806141);
        }
        last=head;
      }
    }
    // Low folded zinc tally on the long-established division. Let the
    // stakes at the opposite end differ slightly where they were renewed.
    if(x>0) {
      const a=x-1.34,b=z+.91;
      surface(16);
      stem([a,y+.085,b],[a,y+.45,b-.034],.009,0x3b423a);
      const mark=(d,h,k=0)=>[a+d,y+.455+h,b-.034-.53*h+k];
      quad(mark(-.119,-.049),mark(.119,-.049),mark(.119,.049),mark(-.119,.049),0x9fa9a3);
      quad(mark(-.119,.049),mark(.119,.049),mark(.119,.052,-.016),mark(-.119,.052,-.016),0xc2c9bd);
      for(const [w,h] of [[.097,.013],[.045,-.014]])
        quad(mark(-w,h,.002),mark(w,h,.002),mark(w,h+.006,.002),mark(-w,h+.006,.002),0x4e554f);
    }
    surface(36);
    for(let i=0;i<490;i++) {
      const t=rand()*TAU,r=.964*sqrt(rand()),p=at(t,r,.114);
      const s=.009+.03*rand(),c=tint(0x6a4c34,.58+.83*rand());
      tri([p[0]-s,p[1],p[2]],[p[0]+s,p[1],p[2]-s*.5],[p[0],p[1]+s*.42,p[2]+s],c);
    }
  }
  surface(0);
}

const offset=([x,y,z],a,r,h,w=0)=>[x+r*cos(a)-w*sin(a),y+h,z+r*sin(a)+w*cos(a)];
function stem(p,q,r,c) {
  for(const a of [0,TAU/4])
    quad(offset(p,a,-r,0),offset(p,a,r,0),offset(q,a,r*.8,0),offset(q,a,-r*.8,0),c);
}

// A pinched midrib, slightly folded margins and a drooping, pointed tip.
function leaflet(p,a,l,lift,c,close) {
  const tip=offset(p,a,l,lift-.036);
  const mid=offset(p,a,l*.53,lift*.68+.023);
  for(const side of [-1,1]) {
    const flank=offset(p,a,l*.46,lift*.6+.007,side*l*.219);
    const col=side===1?c:tint(c,.8);
    if(!close) tri(p,flank,tip,col);
    else {
      const lip=offset(p,a,l*.76,lift*.86,side*l*.135);
      tri(p,flank,mid,tint(col,.82));
      tri(mid,flank,lip,col);
      tri(mid,lip,tip,tint(col,1.09));
    }
  }
}

function spray(p,a,hue,rand,close) {
  const q=offset(p,a,.093,.058),l=.181+.068*rand(),lift=.125*rand()-.05;
  stem(p,q,.0026,0x63803d);
  for(const side of [-1,0,1]) {
    const t=a+side*.89;
    leaflet(q,t,l*(side?.83:1.1),lift+(side?-.025:.022),hue,close);
    if(close && side) {
      const fork=offset(q,t,l*.25,lift*.22+.016);
      leaflet(fork,t+side*.56,l*.53,lift*.71-.032,tint(hue,.91),true);
    }
  }
}

// Point in a flower's own inclined plane, with the stem at its origin.
function axis([x,y,z],a,tilt,size) {
  const c=cos(tilt),s=sin(tilt),u=cos(a),v=sin(a);
  return (t,r,h,w=0)=>{
    const i=r*cos(t)-w*sin(t),j=r*sin(t)+w*cos(t),f=i*c+h*s;
    return [x+size*(u*f-v*j),y+size*(h*c-i*s),z+size*(v*f+u*j)];
  };
}
function crown(at,r,h,col,n) {
  for(let k=0;k<n;k++) {
    const t=k*TAU/n,u=(k+1)*TAU/n;
    const a=at(t,r,h*.52),b=at(u,r,h*.52);
    tri(a,b,at(0,0,0),tint(col,.77));
    tri(a,b,at(0,0,h),tint(col,k%2?.95:1.05));
  }
}

function blossom(at,delay,rand,close,openness) {
  // Phase is stored in the spare light byte of exterior vertices. Keep the
  // same opening date for bud, guard petals, centre and shed petals.
  surface(96,delay);
  crown(at,.026,.056,0xb9bc78,close?10:5);
  if(close) for(let j=0;j<5;j++) {
    const t=j*TAU/5;
    quad(at(t,0,0),at(t,.026,.021,-.014),at(t,.018,.049),at(t,.026,.021,.014),0x799143);
    tri(at(t,.018,.038,-.011),at(t,.018,.039,.012),at(t,.009,.057),0xfff8d7);
  }
  surface(97,delay);
  if(!close) {
    crown(at,.089,.089,0xfff9ec,8);
    surface(98,delay);
    crown((t,r,h)=>at(t,r,.056+h),.05,.051,0xfff9eb,6);
    return;
  }
  for(let j=0;j<6;j++) {
    const t=j*TAU/6;
    tri(at(t,.012,.004,-.013),at(t,.012,.004,.013),at(t,.051,.008),0x688144);
  }
  // Two ranks of broad guard petals surround a raised cushion of
  // progressively narrower, crimped petaloids. The lip rolls back at its edges.
  const tiers=[
    [8,.098,.043,.049],[10,.083,.067,.038],[12,.069,.085,.027],
    [14,.051,.094,.021],[12,.035,.099,.016],[8,.016,.101,.012]
  ];
  for(const [row,[n,r,h,w]] of tiers.entries()) {
    surface(row<2?97:98,delay);
    const phase=rand()*TAU;
    for(let i=0;i<n;i++) {
      const t=phase+(i+rand()*.32)*TAU/n,wide=w*(.88+.26*rand());
      const radius=r*(.87+.19*rand())*(1+openness);
      const top=h+(.5-rand())*.016-openness*r*1.3;
      const start=at(t,r*.19,row<2?.003:.028);
      const mid=at(t,radius*.88,top*.62);
      const lip=at(t,radius,top);
      const c=tint(row<2?0xfffcf6:0xfff9e9,.94+.085*rand());
      for(const side of [-1,1]) {
        const fold=at(t,radius*.66,top*.51,side*wide*.82);
        const corner=at(t,radius*.77,top-.006,side*wide);
        const curl=at(t,radius*(1.05+.09*rand()),top-.011,side*wide*.45);
        const peak=at(t,radius*(.92+.15*rand()),top+.005*rand(),side*wide*.52);
        tri(start,fold,mid,tint(c,.76));
        tri(mid,fold,corner,tint(c,.9));
        tri(mid,corner,curl,tint(c,.95));
        tri(curl,corner,peak,c);
        tri(curl,peak,lip,c);
        tri(mid,curl,lip,tint(c,.93));
      }
    }
  }
  crown(at,.013,.101,0xfff5d7,7);
}

export function clump(close) {
  const rand=randomStream(1856);
  for(let i=0;i<8;i++) {
    // Independent seeds keep silhouette, colour and timing across distances.
    const detail=randomStream(i+173);
    const a=i*2.4,spread=i===0?.025:.185+rand()*.11;
    const height=.946-spread*.59+rand()*.136;
    const root=offset([0,-.012,0],a,spread*.2,0);
    const elbow=offset(root,a,spread*.41,height*.59);
    const head=offset(root,a,spread*.8,height);
    const delay=[9,2,12,6,15,4,10,8][i];
    surface(95);
    stem(root,elbow,.0066,0x875337);
    const neck=elbow.map((v,k)=>v+.74*(head[k]-v));
    stem(elbow,neck,.005,0x688039);
    surface(100,delay); // deadhead back to the top leaf after flowering
    stem(neck,head,.004,0x688039);
    surface(95);
    for(let j=0;j<6;j++) {
      const f=.22+.127*j;
      const base=f<.59?root:elbow,tip=f<.59?elbow:head;
      const p=base.map((v,k)=>v+(tip[k]-v)*(f<.59?f/.59:(f-.59)/.41));
      const t=a+2.4*j+rand()*.42,hue=tint(0x487043,.61+.55*f+.16*rand());
      if(close || j%2) spray(p,t,hue,detail,close);
      if(close && (j===4 || j===2)) spray(p,t+2.83,hue,detail,true);
    }
    const at=axis(head,a+.43*rand(),spread*(.86+1.43*rand()),.86+.26*rand());
    blossom(at,delay,detail,close,rand()*.37-.21);
    if(close) {
      surface(99,delay);
      for(let k=0;k<4;k++) {
        const t=a+detail()*1.5-.75,p=offset([0,.004,0],t,.23+.24*detail(),0);
        const q=offset(p,t,.031,.008);
        for(const s of [-1,1]) quad(p,offset(p,t,.029,.001,.023*s),offset(p,t,.055,.006,.015*s),q,0xece2cc);
      }
    }
  }
}

// One shared pair of meshes for both beds. Group short stretches of border
// so that only the clumps within a few paces need individual petal folds.
export function peonyRenderer(gl,upload,terrain,commands=gl) {
  const models=[false,true].map(close=>{
    const block=localMesh(()=>clump(close));
    upload(block);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribDivisor(3,1);
    return block;
  });
  const rand=randomStream(1895),plants=[],groups=[];
  for(const {x,z,a,b} of peonies) {
    const y=palaceFloor+.113;
    for(let g=0;g<4;g++) {
      const first=plants.length;
      for(let j=0;j<5;j++) for(const s of [-1,1]) {
        const u=(g*5+j-9.5)*.78+s*.091+.08*(rand()-.5);
        const dz=s*(.44*b*sqrt(1-(u/a)**2)+.068*(rand()-.5));
        plants.push(x+u,y,z+dz,2+TAU*rand());
      }
      groups.push({x:x+(g-1.5)*3.9,z,y,first,count:(plants.length-first)/4});
    }
  }
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(plants),gl.STATIC_DRAW);
  function draw(model,first,count) {
    if(!count) return;
    gl.bindVertexArray(model.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.vertexAttribPointer(3,4,gl.FLOAT,false,16,first*4);
    commands.drawArraysInstanced(gl.TRIANGLES,0,model.count,count);
  }
  return (x,y,z,day,coarse=false,visible)=>{
    if(day<80 || day>305 || Math.abs(z-borders[0].z)>195) return;
    for(const g of groups) {
      const distance=Math.hypot(g.x-x,g.y-y,g.z-z);
      if(distance>195 || (visible && !visible(g,2.8))) continue;
      // Retain every close fold. Change one root at a time as a rider passes
      // a border, and thin the far silhouettes over the last thirty metres.
      const count=Math.min(g.count,Math.round(g.count*(195-distance)/30));
      const close=coarse?0:Math.max(0,Math.min(count,Math.round(count*(11-distance)/4)));
      draw(models[1],g.first,close);
      draw(models[0],g.first+4*close,count-close);
    }
  };
}
