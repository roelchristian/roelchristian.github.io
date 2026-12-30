import {windMargin} from './wind.js';
// Retain the authored vertex stream for near views. For distant work, an
// optional index buffer lets each run stop at its last resolvable detail.
// A single camera uses the same thresholds whether on foot or in the saddle.
const stride=768*3;
const weights=new Float32Array(stride/3);
const order=new Uint16Array(stride/3);

function edge(p,a,b) {
  return (p[a]-p[b])**2+(p[a+1]-p[b+1])**2+(p[a+2]-p[b+2])**2;
}
function importance(p,i,kind) {
  // Never perforate the ground, roads, windows, roof planes or water.
  if(kind===1 || kind===2 || kind===5 || kind===7 || kind===11 || kind===12 ||
     kind===14 || kind===15 || kind===20 || kind===26 || kind===30 ||
     kind===35 || kind===37 || kind===38 || kind===40 || kind===42 ||
     kind===44 || kind===53 || kind===54 || kind===56 || kind===68) return Infinity;
  const j=i+5,k=i+10;
  const longest=Math.max(edge(p,i,j),edge(p,i,k),edge(p,j,k));
  // Project fine blades, twigs and sprays by their width as well as length.
  const spray=kind===3 || kind===39 || kind===92 || kind===93 || kind===102;
  const size=spray?Math.sqrt(Math.min(edge(p,i,j),edge(p,i,k),edge(p,j,k))*longest):longest;
  if(size>=(spray?4:1)) return Infinity;
  // Stable subpixel variation prevents identical repetitions of a moulding
  // or a bed of flowers from disappearing together. No frame-time noise.
  const hash=Math.imul(i+1,0x9e3779b1)>>>0;
  return Math.sqrt(size)*(.89+.32*hash/4294967296);
}

export function prepareDetail({xyz,bytes,count},indexed=true) {
  let indices,used=0;
  const runs=[];
  for(let start=0;start<count;start+=stride) {
    const end=Math.min(count,start+stride);
    let l=Infinity,b=Infinity,n=Infinity,r=-Infinity,t=-Infinity,f=-Infinity;
    let fine=0;
    for(let j=start;j<end;j++) {
      const x=xyz[j*5],y=xyz[j*5+1],z=xyz[j*5+2],kind=bytes[j*20+19];
      // Include the moving wheel, gate leaves and garden wickets in every pose.
      const pad=kind===250?1.5:kind===6?10:kind===8||kind===9?7:kind>=80&&kind<=87?4:windMargin(kind,bytes[j*20+15]);
      l=Math.min(l,x-pad); b=Math.min(b,y-pad); n=Math.min(n,z-pad);
      r=Math.max(r,x+pad); t=Math.max(t,y+pad); f=Math.max(f,z+pad);
      if(indexed && j%3===0) {
        const id=(j-start)/3;
        order[id]=id;
        weights[id]=importance(xyz,5*j,kind);
        if(weights[id]<Infinity) fine++;
      }
    }
    const run={start,end,l,b,n,r,t,f,offset:used,limits:null};
    runs.push(run);
    if(fine<16) continue;
    indices??=count<65535?new Uint16Array(count):new Uint32Array(count);
    const ids=order.subarray(0,(end-start)/3);
    ids.sort((a,b)=>weights[b]-weights[a]);
    run.limits=new Float32Array(fine);
    for(let j=0;j<ids.length;j++) {
      const id=ids[j],a=start+3*id;
      indices[used++]=a;indices[used++]=a+1;indices[used++]=a+2;
      if(j>=ids.length-fine) run.limits[ids.length-j-1]=weights[id];
    }
  }
  return {runs,indices:indices?.subarray(0,used)};
}

// Measure from the nearest face, never the centre. A camera near the edge
// of a block therefore receives full detail even at the widest field of view.
export function trimCount(run,eye,scale) {
  const limits=run.limits;
  if(!limits || !eye) return 0;
  const dx=Math.max(run.l-eye[0],0,eye[0]-run.r);
  const dy=Math.max(run.b-eye[1],0,eye[1]-run.t);
  const dz=Math.max(run.n-eye[2],0,eye[2]-run.f);
  const d=Math.sqrt(dx*dx+dy*dy+dz*dz);
  if(d<=30) return 0;
  // Ease in over 70 metres (more than four seconds at full gallop).
  const u=Math.min(1,(d-30)/70),threshold=d*scale*u*u*(3-2*u);
  if(threshold<=limits[0]) return 0;
  let lo=0,hi=limits.length;
  while(lo<hi) {
    const mid=(lo+hi)>>1;
    if(limits[mid]<threshold) lo=mid+1;
    else hi=mid;
  }
  return 3*lo;
}
