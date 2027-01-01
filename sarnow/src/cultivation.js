// Close arable detail. Keep a rolling set of small, world-anchored tiles
// around the walker or horse, independent of the size of the holdings.
import {holdingPlots} from './holdingPlan.js';
import {bereznicaPlots,fieldHay} from './bereznicaPlan.js';
import {inFarmyard} from './grounds.js';
import {cropStrips,woods,meadows,park} from './landPlan.js';
import {outCentres} from './outfarmPlan.js';
import {inside,pathIndex} from './groundcover.js';
import {localMesh,randomStream,surface,tri,TAU} from './mesh.js';

function bounds(points) {
  const x=points.map(p=>p[0]),z=points.map(p=>p[1]);
  return {points,l:Math.min(...x),r:Math.max(...x),n:Math.min(...z),f:Math.max(...z)};
}
const plots=cropStrips().reverse().map(p=>({...p,...bounds(p.points),
  c:Math.cos(p.angle),s:Math.sin(p.angle)}));
// Reuse the bounded crop tiles in both renderers. Each outfield baulk
// is shared with its neighbour, keeping 1.7 m clear on either side.
const cropKind={oats:0,rye:1,wheat:1,barley:3,potatoes:2,clover:2,flax:2};
for(const {points,crop,slope} of [...bereznicaPlots,
    ...holdingPlots.filter(p=>!p.legacy&&p.kind==='arable')]){
  if(crop==='hay'||crop==='pasture')continue;
  const c=1/Math.hypot(1,slope),edges=points.map(([a,b],i)=>{
    const [u,v]=points[(i+1)%points.length],dx=u-a,dz=v-b;
    return {a,b,dx,dz,inv:1/(dx*dx+dz*dz||1)};
  });
  plots.push({...bounds(points),c,s:slope*c,edges,kind:cropKind[crop]??0});
}
// Key by the tile centre and include a margin for the entire view radius.
// This bounds the per-frame search to nearby strips even on a long gallop.
const neighbours=new Map(),empty=[];
const cellKey=(i,j)=>1024*i+j;
for(const p of plots){
  for(let i=Math.floor((p.l-26)/128);i<=Math.floor((p.r+26)/128);i++)
    for(let j=Math.floor((p.n-26)/128);j<=Math.floor((p.f+26)/128);j++){
      const key=cellKey(i,j);
      if(!neighbours.has(key))neighbours.set(key,[]);
      neighbours.get(key).push(p);
    }
}
const nearby=(x,z)=>neighbours.get(cellKey(Math.floor(x/128),Math.floor(z/128)))||empty;
const excluded=[park,...woods,...meadows].map(bounds);
function contains(p,x,z) {
  return x>=p.l && x<=p.r && z>=p.n && z<=p.f && inside(p.points,x,z);
}
function intersects(p,x,z,r) {
  return x+r>p.l && x-r<p.r && z+r>p.n && z-r<p.f;
}

// Early grain, later grain and broad-leaved crops in the same painter's
// order as landMask. Never carry a row across a boundary or a wheel track.
export function cropAt(x,z,road,near=nearby(x,z)) {
  const p=near.find(p=>contains(p,x,z));
  return cropWithin(p,x,z,road);
}
function cropWithin(p,x,z,road,interior=false) {
  if(!p || road(x,z) || inFarmyard(x,z))return -1;
  if(p.edges){
    if(!interior && besideEdge(p.edges,x,z,1.7))return -1;
    for(const [a,b] of fieldHay)if(Math.abs(x-a)<3&&Math.abs(z-b)<3)return -1;
    return p.kind;
  }
  if(excluded.some(q=>contains(q,x,z)) ||
      outCentres.some(([a,b])=>Math.abs(x-a)<54 && Math.abs(z-b)<74)) return -1;
  const u=(x-p.x)*p.c+(z-p.z)*p.s;
  const strip=p.strips.find(k=>u>k.a+k.baulk+.2 && u<k.a+k.w-.35);
  if(!strip) return -1;
  const diff=parseInt(strip.colour.slice(1,3),16)-parseInt(strip.colour.slice(3,5),16);
  return diff<=0?2:diff>25?3:diff>20?1:0;
}

function besideEdge(edges,x,z,r){
  for(const {a,b,dx,dz,inv} of edges){
    const u=x-a,v=z-b,t=Math.max(0,Math.min(1,(u*dx+v*dz)*inv));
    if((u-t*dx)**2+(v-t*dz)**2<r*r)return true;
  }
  return false;
}

const width=8,spacing=.42;
export function fieldTile(i,j,terrain,road) {
  const x=i*width,z=j*width,near=nearby(x+4,z+4).filter(p=>intersects(p,x+4,z+4,4));
  if(!near.length) return null;
  const rng=randomStream((Math.imul(i,40391)^Math.imul(j,91537))>>>0);
  const plants=[],heights=new Float32Array(9);
  for(let a=0;a<3;a++) for(let b=0;b<3;b++) heights[a+3*b]=terrain(x+a*4,z+b*4);
  // Interpolate the local seedbed. Only nine height samples per tile.
  function height(u,v) {
    const a=Math.floor(u),b=Math.floor(v),k=a+b*3;
    u-=a;v-=b;
    return (1-v)*((1-u)*heights[k]+u*heights[k+1])+v*((1-u)*heights[k+3]+u*heights[k+4]);
  }
  for(const p of near) {
    // An 8 m square fits inside a 5.66 m disc. Away from a baulk,
    // test the whole tile once instead of all edges at every plant.
    const interior=p.edges&&!besideEdge(p.edges,x+4,z+4,5.66+1.7);
    if(interior&&!contains(p,x+4,z+4))continue;
    const {c,s}=p,across=(x+4)*c+(z+4)*s,along=(z+4)*c-(x+4)*s;
    for(let a=Math.floor((across-6)/spacing);a*spacing<across+6;a++) {
      for(let b=Math.floor((along-6)/.32);b*.32<along+6;b++) {
        // Seed by row and station, so plants either side of a tile edge
        // agree on the slight meander of the drill.
        const v=b*.32+.09*Math.sin(a*18.2+b*11.1);
        const u=a*spacing-.16*Math.sin(v*.086+a*spacing*.03)+.062*Math.cos(b*4.3+a);
        const X=u*c-v*s,Z=u*s+v*c;
        if(X<x||X>=x+width||Z<z||Z>=z+width || (!interior&&!contains(p,X,Z))) continue;
        if(near.length>1 && near.find(q=>contains(q,X,Z))!==p) continue;
        const crop=cropWithin(p,X,Z,road,interior);
        if(crop<0 || rng()<.054 || (Math.cos(u*TAU/6)>.965 && rng()<.6)) continue;
        plants.push(X,height((X-x)*.25,(Z-z)*.25),Z,10+crop+.01+.98*rng());
      }
    }
  }
  return {x:x+4,z:z+4,y:heights[4],roots:new Float32Array(plants)};
}

// Four fine culms with bent ears, tapering leaves and shaded bases.
// The vertex program shortens and spreads the leaves on root crops.
function tuft() {
  surface(0);
  for(let i=0;i<4;i++) {
    const t=i*2.4,u=Math.cos(t),v=Math.sin(t),h=.87+.12*Math.sin(t);
    const at=(r,y,w)=>[r*u-w*v,y*h,r*v+w*u];
    const a=at(.06,-.12,-.021),b=at(.06,-.12,.021),tip=at(.15,.86,0);
    tri(a,b,tip,0x75632a,0x99843d,0xdcb955);
    tri(at(.085,.24,0),at(.19,.51,.045),at(.31,.66,-.01),0x988440,0xcbac55,0xb8a14a);
    tri(at(.13,.57,0),at(.049,.68,-.026),at(-.08,.77,.02),0x968337,0xd4ae51,0xa99241);
    const top=at(.202,1.04,0),e=at(.161,.921,.022),f=at(.161,.921,-.022);
    tri(at(.146,.80,0),e,f,0xab8036,0xe3bd61,0xc99c48);
    tri(e,top,f,0xe2b85e,0xf7dc8a,0xd4a847);
  }
}

export function cropRenderer(gl,upload,terrain,commands) {
  const model=localMesh(tuft),road=pathIndex(),tiles=new Map();
  const buffer=gl.createBuffer(),roots=new Float32Array(4*17000);
  upload(model);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,roots.byteLength,gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(3);
  gl.vertexAttribDivisor(3,1);
  gl.vertexAttribPointer(3,4,gl.FLOAT,false,16,0);
  gl.bindVertexArray(null);
  let ix,iz;
  return (x,z,day,visible)=>{
    if(day<88 || day>304 || !nearby(x,z).some(p=>intersects(p,x,z,25))) return;
    const a=Math.floor(x/width),b=Math.floor(z/width);
    if(a!==ix || b!==iz) {
      ix=a;iz=b;
      for(const [key,t] of tiles)
        if(Math.abs(t.i-a)>3||Math.abs(t.j-b)>3) tiles.delete(key);
    }
    let count=0;
    for(let i=a-3;i<=a+3;i++) for(let j=b-3;j<=b+3;j++) {
      if((8*i+4-x)**2+(8*j+4-z)**2>25**2) continue;
      const key=i*1024+j;
      if(!tiles.has(key)) tiles.set(key,{i,j,tile:fieldTile(i,j,terrain,road)});
      const t=tiles.get(key).tile;
      if(!t || !visible(t,7) || !t.roots.length || count+t.roots.length>roots.length) continue;
      roots.set(t.roots,count);
      count+=t.roots.length;
    }
    if(!count) return;
    gl.bindVertexArray(model.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER,0,roots,0,count);
    commands.drawArraysInstanced(gl.TRIANGLES,0,model.count,count/4);
  };
}

// The CPU renderer uses a shorter radius and three strokes per clump.
// Use the same roots, lane exclusions and calendar as the instanced mesh.
export function softwareCrops(terrain) {
  const road=pathIndex(),tiles=new Map();
  const ramp=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  return (camera,day,breeze,ambient,project,p,buffer,rgb)=>{
    const {x,z,yaw}=camera;
    if(day<89 || day>294 || !nearby(x,z).some(q=>intersects(q,x,z,12))) return;
    const ix=Math.floor(x/width),iz=Math.floor(z/width);
    for(const [key,t] of tiles)
      if(Math.abs(ix-t.i)>2 || Math.abs(iz-t.j)>2) tiles.delete(key);
    const s=Math.sin(yaw),c=Math.cos(yaw);
    for(let i=ix-2;i<=ix+2;i++) for(let j=iz-2;j<=iz+2;j++) {
      const dx=i*8+4-x,dz=j*8+4-z;
      if(dx*dx+dz*dz>225 || dx*s-dz*c< -6) continue;
      const key=i*1024+j;
      if(!tiles.has(key)) tiles.set(key,{i,j,tile:fieldTile(i,j,terrain,road)});
      const tile=tiles.get(key).tile;
      if(!tile) continue;
      const r=tile.roots;
      for(let n=0;n<r.length;n+=4) {
        const X=r[n],Y=r[n+1],Z=r[n+2],a=X-x,b=Z-z,d2=a*a+b*b;
        if(d2>81 || a*s-b*c<-.2) continue;
        const code=Math.floor(r[n+3]),seed=r[n+3]-code,leaf=code===12;
        const age=day-(code===13?6.63:code===11?.98:0);
        const cut=leaf?ramp((day-249)/30):ramp((age-201)/4);
        const ripe=leaf?0:ramp((age-153+5*seed)/43);
        const h=(leaf?.48*(1-cut):1.03-.87*cut)*ramp((age-88)/64)*(1-ramp((age-263)/24))
          *(.79+.34*seed)*(1-ramp((d2-19)/62));
        if(h<.009) continue;
        const sway=h*breeze[2]*(.08+.09*Math.sin(3.85*breeze[3]-1.43*X+.98*Z));
        const tip=X+sway*breeze[0],end=Z+sway*breeze[1],shade=.7+.28*seed;
        const green=rgb((85+128*ripe)*ambient[0]*shade,(121+53*ripe)*ambient[1]*shade,55*ambient[2]*shade);
        const gold=rgb((114+134*ripe)*ambient[0]*shade,(148+61*ripe)*ambient[1]*shade,84*ambient[2]*shade);
        for(let k=-1;k<=1;k++) {
          const l=(k-.28)*.118,u=(k+.28)*.118,t=k*.17+.12*(seed-.5);
          project(0,X+l*c,Y-.10,Z+l*s);
          project(3,X+u*c,Y-.10,Z+u*s);
          project(6,tip+t*c,Y+h*(k===0?1:.78),end+t*s);
          buffer.draw(p,k===0?gold:green);
        }
      }
    }
  };
}
