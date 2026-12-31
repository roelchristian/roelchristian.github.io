// Each horse has eight affine transforms. The vertex material selects a
// transform and the unused room byte blends the neck and tail at the roots.
// Three rows per transform keeps nine horses within WebGL 2's minimum
// vertex uniform budget. The software path reads the very same rows.
export const firstJoint=128, joints=8, maxHorses=9;
const stride=12*joints;
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);

function hash(i) {
  i=Math.imul(i^(i>>>16),0x7feb352d);
  i=Math.imul(i^(i>>>15),0x846ca68b);
  return ((i^(i>>>16))>>>0)/4294967296;
}

// Each channel owns a different clock. Within each interval, vary the
// onset, direction, excursion and length, leaving a quiet gap at each end.
function gesture(t,seed,period,duration,hold,signed=false) {
  const phase=t/(period*(.84+.34*hash(seed)))+hash(seed+1);
  const cycle=Math.floor(phase),key=seed+Math.imul(18313,cycle);
  const span=duration*(.8+.4*hash(key+3));
  const u=((phase-cycle)*period-(period-span)*hash(key+4))/span;
  if(u<=0 || u>=1) return 0;
  const peak=(signed && hash(key+6)<.5?-1:1)*(.62+.38*hash(key+5));
  return peak*smooth(u/(.4*(1-hold)))*smooth((1-u)/(.6*(1-hold)));
}

// Compose a rotation about a point in the resting animal with its parent
// transform. The three rows also accept a small non-uniform scale.
function joint(out,k,pivot,rx,ry,rz,parent=-1,sx=1,sy=1,sz=1) {
  const [x,y,z]=pivot;
  const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);
  const A=c*e*sx,B=(d*b*e-a*f)*sy,C=(d*a*e+b*f)*sz;
  const D=c*f*sx,E=(d*b*f+a*e)*sy,F=(d*a*f-b*e)*sz;
  const G=-d*sx,H=c*b*sy,I=c*a*sz;
  for(let i=0;i<3;i++) {
    const r=k+4*i,p=parent+4*i;
    const u=parent<0?Number(i===0):out[p],v=parent<0?Number(i===1):out[p+1],w=parent<0?Number(i===2):out[p+2];
    out[r]=u*A+v*D+w*G;
    out[r+1]=u*B+v*E+w*H;
    out[r+2]=u*C+v*F+w*I;
    out[r+3]=(parent<0?0:out[p+3])+(u-out[r])*x+(v-out[r+1])*y+(w-out[r+2])*z;
  }
}

export function bindStud(data,rigs) {
  if(!rigs.length) return;
  if(rigs.length>maxHorses) throw new RangeError('Stable exceeds the joint palette');
  const {bytes,xyz,count}=data;
  for(let i=0;i<count;i++) {
    const tag=bytes[i*20+19]-firstJoint;
    if(tag<0) continue;
    const rig=rigs[tag>>3],part=tag%joints;
    const y=(xyz[5*i+1]-rig.base)/rig.height;
    // The lower edge of the neck stays embedded in the shoulders. The
    // loose hair follows the dock with an increasing lag towards the tip.
    const weight=part===1?smooth((y-1.16)/.66):part===7?smooth((1.15-y)/.82):1;
    bytes[20*i+15]=Math.round(127*weight);
  }
}

export function poseStud(rigs,t,still,seen,out) {
  let visible=false;
  for(let i=0;i<rigs.length;i++) {
    const r=rigs[i],k=i*stride;
    if(still || !seen(r.bounds)) {
      out.fill(0,k,k+stride);
      for(let j=k;j<k+stride;j+=12) out[j]=out[j+5]=out[j+10]=1;
      continue;
    }
    visible=true;
    const s=r.seed,phase=hash(s)*6.283;
    const cycle=t*(1.06+.61*hash(s+9))+phase+.12*Math.sin(.39*t+phase);
    const breath=.89*Math.sin(cycle)+.11*Math.sin(2*cycle-.65);
    const shift=gesture(t,s+239,16,6.2,.38,true);
    const look=gesture(t,s+17,7.7,3.9,.28,true);
    const dip=gesture(t,s+41,10.4,3.65,.22);
    const nod=gesture(t,s+53,5.4,1.14,.08,true);
    const turn=.033*shift+.167*look+.026*Math.sin(t*.84+phase);
    const lower=.017*Math.abs(shift)+.072*dip+.012*breath+.016*nod;
    // World forward is either signed X or signed Z. Hooves stay planted.
    const {dx,dz}=r;
    joint(out,k,r.ribs,.012*dx*shift,0,-.012*dz*shift,-1,1+Math.abs(dz)*.019*breath,1+.009*breath,1+Math.abs(dx)*.019*breath);
    joint(out,k+12,r.shoulder,dz*lower,turn,-dx*lower);
    const flex=.064*dip+.042*nod+.013*breath+.019*gesture(t-.13,s+53,5.4,1.14,.08,true);
    joint(out,k+24,r.poll,dz*flex,look*.087,-dx*flex,k+12);
    for(let j=0;j<2;j++) {
      const ear=gesture(t,s+77+37*j,3.9+j*.39,.83,.13)+.48*gesture(t,s+131+j,8.3,2.3,.42);
      const flick=-.71*ear+.074*Math.sin(1.8*t+phase+2*j);
      const side=(2*j-1)*(.38*ear+.08*look);
      joint(out,k+36+j*12,r.ears[j],dz*flick+Math.abs(dx)*side,side,-dx*flick-Math.abs(dz)*side,k+24);
    }
    const blink=Math.max(gesture(t,s+161,5.3,.265,.05),gesture(t-.32,s+161,5.3,.19,.04)*Math.max(0,Math.sin(t*.27+phase)));
    joint(out,k+60,r.eye,0,0,0,k+24,1,1-Math.min(.94,blink*1.42),1);
    const sweep=gesture(t,s+173,8.5,1.31,.03,true);
    const lag=gesture(t-.19,s+173,8.5,1.31,.03,true);
    const arc=.27*sweep+.026*Math.sin(t*1.9+phase),lift=.18*Math.abs(sweep);
    joint(out,k+72,r.dock,dx*arc-dz*lift,0,dz*arc+dx*lift);
    const wave=.51*lag-.34*sweep;
    joint(out,k+84,r.switch,dx*wave,0,dz*wave,k+72);
  }
  return visible;
}
export const poseBuffer=()=>new Float32Array(stride*maxHorses);

// Keep a moving muzzle or tail in the draw list when the resting mesh is
// just outside the field of view. Do not enlarge the surrounding furniture.
export function padStud(ranges,bytes) {
  for(const run of ranges.runs) {
    let pad=0;
    for(let i=run.start;i<run.end;i++) {
      const tag=bytes[i*20+19]-firstJoint;
      if(tag>=0) pad=Math.max(pad,tag%joints===0?.02:tag%joints===7?.83:.57);
    }
    if(!pad) continue;
    run.l-=pad;run.r+=pad;run.n-=pad;run.f+=pad;run.b-=pad;run.t+=pad;
  }
  for(const g of ranges.groups??[]) for(let i=g.start;i<g.end;i++) {
    const v=ranges.runs[i];
    g.l=Math.min(g.l,v.l);g.r=Math.max(g.r,v.r);g.n=Math.min(g.n,v.n);
    g.f=Math.max(g.f,v.f);g.b=Math.min(g.b,v.b);g.t=Math.max(g.t,v.t);
  }
}

// Row-major affine transform with an optional second transform at the dock.
export function studPoint(rows,tag,weight,x,y,z,p) {
  const k=(tag-firstJoint)*12,tail=(tag-firstJoint)%joints===7;
  for(let i=0;i<3;i++) {
    const a=k+i*4,b=a-12;
    const v=rows[a]*x+rows[a+1]*y+rows[a+2]*z+rows[a+3];
    const rest=tail?rows[b]*x+rows[b+1]*y+rows[b+2]*z+rows[b+3]:i===0?x:i===1?y:z;
    p[i]=rest+weight*(v-rest);
  }
}
