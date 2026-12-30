// Static, flat-shaded triangles. Group by location so a walk past the
// façade need not draw the woods beyond the lake, or vice versa.
export const batches = new Map();
export const TAU = Math.PI * 2;
export function randomStream(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}
export const tint = (c,f) => [16,8,0].reduce((v,s)=>v*256+Math.min(255,Math.round((c>>s&255)*f)),0);
export const unit = v => {
  const k = 1 / (Math.hypot(...v) || 1);
  return v.map(a=>a*k);
};
export const cross = ([a,b,c],[d,e,f]) => [b*f-c*e,c*d-a*f,a*e-b*d];

// Interleave position (3 floats), normal (3 signed bytes + room ID)
// and colour/material (4 bytes). Grow only populated cells.
// Keep the public typed arrays enumerable for structuredClone and worker
// transfers. The writer appends to bounded pages and packs only on demand.
const views={
  bytes:{enumerable:true,get(){return this.pack().bytes;}},
  xyz:{enumerable:true,get(){return this.pack().xyz;}}
};
function page(size) {
  const bytes=new Uint8Array(size*20);
  return {bytes,xyz:new Float32Array(bytes.buffer)};
}
class Vertices {
  #tail=page(96);
  #pages;
  #start=0;
  constructor() {
    this.count=0;
    Object.defineProperties(this,views);
  }
  pack() {
    if(this.#pages) {
      const all=page(this.count);
      let offset=0;
      for(const bytes of this.#pages) {
        all.bytes.set(bytes,offset);
        offset+=bytes.length;
      }
      all.bytes.set(this.#tail.bytes.subarray(0,all.bytes.length-offset),offset);
      this.#pages=undefined;
      this.#tail=all;
      this.#start=0;
    }
    return this.#tail;
  }
  put(x,y,z,n,col,kind) {
    if((this.count-this.#start)*20===this.#tail.bytes.length) {
      (this.#pages??=[]).push(this.#tail.bytes);
      this.#start=this.count;
      this.#tail=page(Math.min(3072,this.count));
    }
    const {xyz,bytes}=this.#tail;
    const v=(this.count++-this.#start)*5, k=v*4;
    xyz[v]=x; xyz[v+1]=y; xyz[v+2]=z;
    for(let i=0;i<3;i++) bytes[k+12+i]=Math.round(n[i]*127);
    bytes[k+15]=room;
    bytes[k+16]=col>>16; bytes[k+17]=col>>8;
    bytes[k+18]=col; bytes[k+19]=kind;
  }
}

let material = 0, room = 0;
export function surface(id,light=0) { material=id; room=light; }

// Moving parts have their own local coordinates, independent of terrain cells.
let target;
export function localMesh(build) {
  const previous=target, paint=material, light=room;
  target={x:0,z:0,radius:0,data:new Vertices()};
  surface(0);
  try {
    build();
    return target;
  } finally {
    target=previous;
    surface(paint,light);
  }
}

export function tri(a,b,c,color,colorB=color,colorC=color) {
  const size=Math.max(Math.abs(a[0]),Math.abs(a[2]))<220 || (a[0]< -395 && a[0]> -960 && Math.abs(a[2])<410)?64:256;
  const i=Math.floor(a[0]/size), j=Math.floor(a[2]/size);
  const id=size*100000+i*1000+j;
  let block = target ?? batches.get(id);
  if (!block) {
    block = {x:size*(i+.5),z:size*(j+.5), data:new Vertices(), radius:0};
    batches.set(id,block);
  }
  const normal = unit(cross([b[0]-a[0],b[1]-a[1],b[2]-a[2]],
                            [c[0]-a[0],c[1]-a[1],c[2]-a[2]]));
  for (const point of [a,b,c]) {
    const [x,y,z]=point;
    block.radius=Math.max(block.radius,(x-block.x)**2+(y-15)**2+(z-block.z)**2);
    block.data.put(x,y,z,normal,point===a?color:point===b?colorB:colorC,material);
  }
}
export function quad(a,b,c,d,col) {
  tri(a,b,c,col); tri(a,c,d,col);
}
export function box(x,y,z,w,h,d,col,angle=0) {
  const u=Math.cos(angle), v=Math.sin(angle);
  const p=(i,j)=>[x+(u*w*i-v*d*j)/2,y,z+(v*w*i+u*d*j)/2];
  const base=[p(-1,-1),p(1,-1),p(1,1),p(-1,1)];
  const top=base.map(([a,b,c])=>[a,b+h,c]);
  quad(...top,col); quad(...base,col);
  for(let i=0;i<4;i++) {
    const j=(i+1)%4;
    quad(base[i],base[j],top[j],top[i],col);
  }
}
export function ring(x,y,z,r,h,rt,col,n=12,rz=1) {
  const point=(a,r,t)=>[x+r*Math.cos(a),y+t,z+r*rz*Math.sin(a)];
  for(let i=0;i<n;i++) {
    const a=i*TAU/n,b=(i+1)*TAU/n;
    const u=point(a,rt,h),v=point(b,rt,h);
    quad(point(a,r,0),point(b,r,0),v,u,col);
    if(rt) tri(u,v,[x,y+h,z],col);
  }
}
export function hip(x,y,z,w,d,h,topW,topD,col) {
  const corners=(w,d,h)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,y+h,z+b*d/2]);
  const e=corners(w,d,0),r=corners(topW,topD,h);
  for(let i=0;i<4;i++) {
    const j=(i+1)%4;
    quad(e[i],e[j],r[j],r[i],col);
  }
  if(topW*topD) quad(...r,col);
}

// Each deciduous tree has its own leafing and shedding threshold (70–79).
// Use a separate random stream so the estate layout never depends on date.
export function winterBoughs(x,y,z,h,r,detail=false) {
  const rand=randomStream(Math.round(x*9973+z*871));
  const kind=70+Math.floor(10*rand());
  surface(39);
  const phase=TAU*rand(),count=detail?13:5;
  const point=(a,d,v)=>[x+r*d*Math.cos(a),y+h*v,z+r*d*Math.sin(a)];
  function twig(p,q,w,a) {
    const u=Math.cos(a)*w*h,v=Math.sin(a)*w*h;
    tri([p[0]-u,p[1],p[2]-v],[p[0]+u,p[1],p[2]+v],q,0x594835);
  }
  for(let i=0;i<count;i++) {
    const a=phase+i*2.4,f=(i+rand())/count;
    const height=.52+.43*f,spread=(.77+.32*rand())*Math.sqrt(1-f*f);
    const start=point(a,0,.26+f*.27);
    const fork=point(a,spread*.53,height-.15);
    const end=point(a+.21,spread,height);
    if(!detail) {
      twig(start,end,.014,a+1.57);
      twig(start,end,.011,a);
      twig(start.map((v,k)=>(v+end[k])*.5),point(a-.47,spread*.8,height+.04),.006,a+1);
      continue;
    }
    const mid=start.map((v,k)=>(v+fork[k])*.5);
    for(const t of [a,a+1.57]) {
      twig(start,fork,.012,t);
      twig(mid,end,.007,t);
    }
    for(const s of [-1,1]) {
      const elbow=point(a+.36*s,spread*.77,height-.059+rand()*.058);
      const tip=point(a+.51*s,spread*.95,height+.065);
      twig(fork,elbow,.005,a+s);
      twig(elbow,tip,.003,a);
      twig(elbow,point(a+.21*s,spread*1.1,height+.02),.003,a+1.6);
      twig(mid,point(a+.58*s,spread*.54,height+.025),.004,a+s);
    }
  }
  surface(kind);
  return kind;
}

// The signed room byte is unused on exterior foliage. Negative values
// select an atlas tile. The two low colour bits give exact corner UVs
// without widening the vertex stream, including in the shadow pass.
export function leafQuad(a,b,c,d,colour,tile,kind,flip) {
  const paint=material,light=room;
  surface(kind,-1-tile);
  const left=(colour&~3)+flip,right=left^1;
  tri(a,b,c,left,right,right+2);
  tri(a,c,d,left,right+2,left+2);
  surface(paint,light);
}
