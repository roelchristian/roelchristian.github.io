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
class Vertices {
  constructor() {
    this.count=0;
    this.grow(96);
  }
  grow(size) {
    const bytes = new Uint8Array(size*20);
    if(this.bytes) bytes.set(this.bytes);
    this.bytes=bytes;
    this.xyz=new Float32Array(bytes.buffer);
  }
  put(x,y,z,n,col,kind) {
    if(this.count*20===this.bytes.length) this.grow(this.count*2);
    const v=this.count++*5, k=v*4;
    this.xyz[v]=x; this.xyz[v+1]=y; this.xyz[v+2]=z;
    for(let i=0;i<3;i++) this.bytes[k+12+i]=Math.round(n[i]*127);
    this.bytes[k+15]=room;
    this.bytes[k+16]=col>>16; this.bytes[k+17]=col>>8;
    this.bytes[k+18]=col; this.bytes[k+19]=kind;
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
