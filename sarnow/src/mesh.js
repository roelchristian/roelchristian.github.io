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
const cellLimit=55296;
export function uploadWorkspace(){
  // One cell at a time. The GL upload copies the active range synchronously.
  return {vertices:page(cellLimit),map:new Uint32Array(cellLimit),slots:new Uint32Array(32768)};
}
class Vertices {
  #tail=page(96);
  #pages;
  #start=0;
  constructor() {
    this.count=0;
    Object.defineProperties(this,views);
  }
  // The CPU rasteriser can consume the original pages independently.
  // Every page ends on a triangle boundary, even after a partial read.
  *pages() {
    if(this.#pages) for(const bytes of this.#pages)
      yield {bytes,count:bytes.length/20};
    const count=this.count-this.#start;
    if(count) yield {bytes:this.#tail.bytes.subarray(0,count*20),count};
  }
  // Use scratch storage only for an immediate upload. Keep ordinary reads,
  // worker transfers and queued districts independent of that storage.
  forUpload(work){
    if(!this.#pages || !work || this.count>cellLimit)return this;
    const {bytes,xyz}=this.pack(work.vertices);
    return {count:this.count,bytes:bytes.subarray(0,this.count*20),xyz:xyz.subarray(0,this.count*5)};
  }
  pack(scratch) {
    if(this.#pages) {
      const all=scratch??page(this.count);
      let offset=0;
      for(const bytes of this.#pages) {
        all.bytes.set(bytes,offset);
        offset+=bytes.length;
      }
      all.bytes.set(this.#tail.bytes.subarray(0,this.count*20-offset),offset);
      if(scratch)return all;
      this.#pages=undefined;
      this.#tail=all;
      this.#start=0;
    }
    return this.#tail;
  }
  // Pages always end on a face boundary. Reserve once per triangle and
  // keep the packed order of the three corners for both renderers.
  face(a,b,c,nx,ny,nz,ca,cb,cc,kind) {
    if((this.count-this.#start)*20===this.#tail.bytes.length) {
      (this.#pages??=[]).push(this.#tail.bytes);
      this.#start=this.count;
      this.#tail=page(Math.min(3072,this.count));
    }
    const {xyz,bytes}=this.#tail;
    let v=(this.count-this.#start)*5;
    this.count+=3;
    for(let i=0;i<3;i++,v+=5) {
      const p=i===0?a:i===1?b:c,k=v*4;
      const col=p===a?ca:p===b?cb:cc;
      xyz[v]=p[0]; xyz[v+1]=p[1]; xyz[v+2]=p[2];
      bytes[k+12]=nx; bytes[k+13]=ny; bytes[k+14]=nz;
      bytes[k+15]=herb || species ? plantTag(kind,p[1]) : room;
      bytes[k+16]=col>>16; bytes[k+17]=col>>8;
      bytes[k+18]=col; bytes[k+19]=kind;
    }
  }
}

let material = 0, room = 0;
export function surface(id,light=0) { material=id; room=light; herb=0; }

// Plant metadata lives in the existing signed room byte. A blade bends
// progressively along its length. Positive values are reserved for herbs
// on outdoor plant surfaces. A normal surface call ends that assignment.
let herb=0,base=0,scale=0,species=0,root=0,height=0;
export function windSurface(kind,group,y,h) {
  surface(kind);
  herb=1+(group-8)*31;
  base=y; scale=30/h;
}
// Related leaf shapes share the existing atlas and wind classes.
const groups={maple:3,cherry:5,hawthorn:7,dogwood:7,spindle:7,elder:7,yew:4,oak:1,walnut:1,beech:2,chestnut:2,lime:3,hornbeam:3,fir:4,spruce:4,
  alder:5,birch:5,apple:5,pear:5,willow:6,pollard:6,hazel:7};
// Atlas addresses are independent of the wind and leaf-fall groups.
// The low two bits of red and green hold column and row, respectively.
const plates={maple:4,cherry:11,hawthorn:4,dogwood:3,spindle:5,elder:10,yew:1,beech:0,fir:1,willow:2,hazel:3,oak:4,hornbeam:5,lime:6,chestnut:7,
  alder:8,pollard:9,walnut:10,apple:11,pear:12,spruce:13,birch:14,fern:15};
let plate;
export function treeWind(name,y,h,build) {
  const previous=species,foot=root,size=height,oldPlate=plate;
  plate=plates[name];
  herb=0;
  species=name==='fern'?groups.hazel:groups[name];root=y;height=h;
  try {return build();} finally {plate=oldPlate;species=previous;root=foot;height=size;}
}
// Negative codes 1–5 are still sprays. 6–125 carry a species/tile pair
// and one of ten flex levels. Avoid displacing the base of the trunk.
function plantTag(kind,y) {
  if(herb) return herb+Math.round(Math.min(30,Math.max(0,(y-base)*scale)));
  const blade=kind>=69 && kind<80 || kind===94;
  if(!blade && kind!==39 && kind!==249) return room;
  const profile=!blade || room===-1 ? species-1 : room===0 ? 11 : 5-room;
  const f=Math.min(1,Math.max(0,(y-root)/height));
  let bend=f*(.22+.78*f);
  // The ends of pendant willow switches are freer than their shoulders.
  if(room===-3) bend=.57+.38*(1-f);
  return -6-profile*10-Math.round(9*bend);
}
export function leafTile(tag) {
  if(tag>=-5) return -1-tag;
  return Math.max(0,Math.floor((-6-tag)/10)-6);
}

// Moving parts have their own local coordinates, independent of terrain cells.
// Limit temporary packing and indexing buffers for dense outdoor cells.
// 24 detail runs, 288 software runs and 18 full pages end together.
// Keep each cell in insertion order, including after a failed WebGL start.
let building=false;
// Both renderers use the same ordered stream. Synchronous callers (including
// later room exits) drain it immediately. Only startup yields to the browser.
export function finishSteps(steps) {
  let step;
  do { step=steps.next(); } while(!step.done);
  return step.value;
}
export async function loadSteps(steps,progress) {
  const slice=globalThis.navigator?.maxTouchPoints>0?9:32;
  // A single outstanding message avoids the minimum delay of nested
  // browser timers. Keep a timer fallback for restricted environments.
  let channel,resume;
  function nextTask(){
    if(typeof MessageChannel!=='undefined') {
      try {
        if(!channel){
          channel=new MessageChannel();
          channel.port1.onmessage=()=>resume();
        }
        const ready=new Promise(resolve=>{resume=resolve;});
        channel.port2.postMessage(0);
        return ready;
      } catch { /* Fall through to a timer. */ }
    }
    return new Promise(resolve=>setTimeout(resolve,0));
  }
  let start=performance.now(),turn=start,last=-1;
  try {
    for(;;) {
      const step=steps.next();
      if(step.done) return step.value;
      const value=Math.floor(step.value*10)/10;
      if(value>last) {
        progress('Loading the estate · '+value+'%');
        last=value;
      }
      if(performance.now()-start<slice) continue;
      // A long chain of boosted scheduler.yield continuations can starve
      // worker messages until the foliage timeout has already expired.
      // Periodically resume at ordinary priority, including on touch devices.
      const scheduler=globalThis.scheduler;
      if(scheduler?.yield && (!scheduler.postTask || performance.now()-turn<80)) await scheduler.yield();
      else {
        if(scheduler?.postTask) await scheduler.postTask(()=>{});
        else await nextTask();
        turn=performance.now();
      }
      start=performance.now();
    }
  } finally {
    channel?.port1.close();
    channel?.port2.close();
    steps.return();
  }
}
export function sceneBlocks(build) {
  return finishSteps(sceneSteps(build));
}
export function* sceneSteps(build) {
  building=true;
  try {
    const steps=build();
    if(steps?.next) yield* steps;
    const blocks=[];
    for(const block of batches.values()) {
      if(block.parts) {
        blocks.push(...block.parts);
        delete block.parts;
      }
      blocks.push(block);
    }
    return blocks;
  } finally {
    building=false;
    batches.clear();
  }
}

let target;
export function localMesh(build,append) {
  const previous=target, paint=material, light=room, tree=species, group=herb, foot=base, slope=scale;
  target={x:0,z:0,radius:0,data:new Vertices()};
  surface(0);species=0;
  try {
    build();
    if(append) append(target.data);
    return target;
  } finally {
    target=previous;
    surface(paint,light);
    species=tree;herb=group;base=foot;scale=slope;
  }
}

// Give a small, independently visible part of the estate its own batch.
// Standalone builders and local mesh inspections still see every triangle.
export function sceneLayer(layer,x,z,build) {
  if(!building || target) return build();
  const block=localMesh(()=>{
    target.x=x;
    target.z=z;
    build();
  });
  block.layer=layer;
  batches.set(Symbol(layer),block);
}

export function tri(a,b,c,color,colorB=color,colorC=color,cellSize=0) {
  const size=cellSize||(Math.max(Math.abs(a[0]),Math.abs(a[2]))<220 || (a[0]< -395 && a[0]> -960 && Math.abs(a[2])<410)?64:256);
  const i=Math.floor(a[0]/size), j=Math.floor(a[2]/size);
  const id=size*100000+i*1000+j;
  let block = target ?? batches.get(id);
  if (!block) {
    block = {x:size*(i+.5),z:size*(j+.5), data:new Vertices(), radius:0};
    batches.set(id,block);
  } else if(building && !target && block.data.count>=cellLimit) {
    const {x,z,radius,data}=block;
    (block.parts??=[]).push({x,z,radius,data});
    block.radius=0;
    block.data=new Vertices();
  }
  // Each face shares one normal. Keep the cross product and unit()'s
  // operation order, but avoid allocating vectors for every triangle.
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2];
  const vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  const k=1/(Math.hypot(nx,ny,nz)||1);
  const dx=Math.round(nx*k*127),dy=Math.round(ny*k*127),dz=Math.round(nz*k*127);
  const x=block.x,z=block.z;
  block.radius=Math.max(block.radius,
    (a[0]-x)**2+(a[1]-15)**2+(a[2]-z)**2,
    (b[0]-x)**2+(b[1]-15)**2+(b[2]-z)**2,
    (c[0]-x)**2+(c[1]-15)**2+(c[2]-z)**2);
  block.data.face(a,b,c,dx,dy,dz,color,colorB,colorC,material);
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
export function ring(x,y,z,r,h,rt,col,n=12,rz=1,cap=true) {
  const point=(a,r,t)=>[x+r*Math.cos(a),y+t,z+r*rz*Math.sin(a)];
  for(let i=0;i<n;i++) {
    const a=i*TAU/n,b=(i+1)*TAU/n;
    const u=point(a,rt,h),v=point(b,rt,h);
    quad(point(a,r,0),point(b,r,0),v,u,col);
    if(rt && cap) tri(u,v,[x,y+h,z],col);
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
  const paint=material,light=room,group=herb;
  surface(kind,-1-tile);
  const id=plate??(tile===4?plates.apple:tile);
  const left=(colour&0xfcfcfc)|((id&3)<<16)|((id>>2)<<8)|flip,right=left^1;
  tri(a,b,c,left,right,right+2);
  tri(a,c,d,left,right+2,left+2);
  surface(paint,light);herb=group;
}

// Dormant outer wood shares its parent's bark material and wind frame.
// Alternate the plane of the tapered ribbons around each axis so the
// silhouette also reads from below. No random draws from the planting plan.
export function twigSpray(name,p,a,length,w,bark,fine=false) {
  const hanging=name==='willow'||name==='birch',crooked=name==='oak'||name==='apple';
  const upright=name==='hornbeam'||name==='pear'||name==='pollard'||name==='alder';
  const phase=Math.sin(3.17*a+p[1]*1.27),side=phase<0?-1:1;
  const run=hanging?.32:upright?.45:crooked?.91:.73;
  const rise=hanging?-.91:upright?.91:crooked?.34:.67;
  function shoot(root,t,d,h,r,roll){
    const u=Math.cos(t),v=Math.sin(t),k=r*Math.sin(roll)/Math.hypot(d,h);
    const x=-v*r*Math.cos(roll)-u*h*k,y=d*k,z=u*r*Math.cos(roll)-v*h*k;
    const end=[root[0]+length*d*u,root[1]+length*h,root[2]+length*d*v];
    tri([root[0]-x,root[1]-y,root[2]-z],[root[0]+x,root[1]+y,root[2]+z],end,bark);
    return end;
  }
  const turn=a+phase*(crooked?.76:.35);
  const knee=shoot(p,turn,run*.57,rise*.51+.11*phase,w,.37*phase);
  const lead=shoot(knee,a-.43*side,run*.45,rise*.53,w*.57,1.16);
  const fork=shoot(knee,turn+1.04*side,run*.38,rise*.31+.12,w*.49,-.46);
  if(!fine)return;
  // Side shoots break at unequal intervals. Older fruit wood has short
  // upright spurs, while a willow continues down in long loose switches.
  const fruit=name==='apple'||name==='pear'||name==='cherry';
  const spacing=.39+.14*phase;
  const scale=fruit?.59:hanging?1.39:1;
  for(let j=0;j<3;j++){
    const sign=j%2?-side:side;
    const root=j===2?lead:knee.map((v,i)=>v+spacing*((j?fork:lead)[i]-v));
    const t=a+sign*(j===2?.33:1.04+.38*phase);
    const d=run*scale*(.25+.09*Math.sin(a+j*4));
    const h=hanging?-.35:fruit?.16:rise*.21+.12;
    const end=shoot(root,t,d,h,w*.31,j*1.27+.5);
    shoot(end,t-sign*.68,d*.53,h*.63,w*.16,-.94);
    if(j!==2)shoot(end,t+sign*.86,d*.39,h*.45,w*.14,.66);
  }
  const joint=p.map((v,i)=>v+.48*(knee[i]-v));
  const spur=shoot(joint,a-1.17*side,run*.46,rise*.45,w*.56,1.38);
  shoot(spur,a-.71*side,run*.23,rise*.23+.065,w*.28,-.65);
  shoot(fork,turn+.49*side,run*.18,rise*.26,w*.27,.86);
  shoot(knee,a-.98*side,run*.22,rise*.37-.08,w*.33,-.97);
}

// Short competing leaders emerge below the apex. Avoid the single
// exposed spike left by the tapered trunk when the upper leaves fall.
export function crownForks(name,base,top,a,h,w,col,rich) {
  const broad=name==='oak'||name==='apple'||name==='chestnut'||name==='willow';
  for(let j=0;j<(rich?5:3);j++){
    const t=a+2.4*j,f=.69+.055*j+.025*Math.sin(t);
    const p=base.map((v,i)=>v+(top[i]-v)*f);
    const d=h*(broad?.149:.087)*(.84+.22*Math.cos(t*3));
    const q=[p[0]+d*Math.cos(t),p[1]+(top[1]-p[1])*(.66+.24*Math.sin(t)),p[2]+d*Math.sin(t)];
    const u=w*(1-f)*.52*Math.sin(t),v=-w*(1-f)*.52*Math.cos(t);
    tri([p[0]-u,p[1],p[2]-v],[p[0]+u,p[1],p[2]+v],q,col);
    if(rich)twigSpray(name,q,t,h*.078,w*.059,col);
  }
}

// An offshoot with a flared collar and a continuous triangular section
// through the crook. Keep the fork on the same centreline as its wood.
export function sideLimb(name,p,q,r,bark,a) {
  const oak=name==='oak'||name==='apple',weeping=name==='willow'||name==='birch';
  const delta=q.map((v,i)=>v-p[i]),len=Math.hypot(...delta);
  const axis=unit(delta),side=unit(cross(axis,Math.abs(axis[1])>.96?[1,0,0]:[0,1,0]));
  const up=cross(side,axis),phase=Math.sin(a*4.31+p[0]*.81+p[2]*.41);
  const bend=p.map((v,i)=>v+delta[i]*(.44+.09*phase)+len*(
    side[i]*phase*(oak?.19:.092)+up[i]*(weeping?.15:oak?-.12:-.06)));
  const collar=p.map((v,i)=>v+(bend[i]-v)*Math.min(.31,3*r/len));
  const ring=(o,w)=>[0,1,2].map(j=>{
    const t=a+j*TAU/3;
    return o.map((v,i)=>v+w*(side[i]*Math.cos(t)+up[i]*Math.sin(t)));
  });
  const foot=ring(p,r*1.54),neck=ring(collar,r),joint=ring(bend,r*.63);
  for(let i=0;i<3;i++){
    const j=(i+1)%3;
    quad(foot[i],foot[j],neck[j],neck[i],tint(bark,i===1?.74:1.12));
    quad(neck[i],neck[j],joint[j],joint[i],bark);
    tri(joint[i],joint[j],q,bark);
  }
  const turn=a+(phase<0?-1:1)*(oak?1.26:.86);
  const reach=len*(weeping?.18:.42);
  const tip=[bend[0]+reach*Math.cos(turn),bend[1]+len*(weeping?-.51:.32+.13*phase),bend[2]+reach*Math.sin(turn)];
  tri(joint[0],joint[1],tip,bark);
  tri(joint[1],joint[2],tip,bark);
  twigSpray(name,tip,turn,len*.36,r*.28,bark);
  return bend;
}

// A scoped writer for building openings. Keep the hot path for the rest
// of the landscape free of tests against door positions.
export function filterTriangles(make,build) {
  const previous=tri;
  tri=make(previous);
  try {return build();} finally {tri=previous;}
}
const directTriangle=tri;
export function deferredGeometry(build) {
  if(!build || tri===directTriangle) return build;
  const writer=tri;
  return ()=>filterTriangles(()=>writer,build);
}
