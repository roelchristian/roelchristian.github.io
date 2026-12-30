// Keep surfaces in their original order, including coplanar paint and
// gilding. Start with the twelve triangles of a box and coalesce adjacent
// work only while the bounds still fit a small piece of furniture.
export function indoorRanges({xyz,count},base=0,length=count) {
  const runs=[],groups=[];
  for(let start=0;start<length;start+=36) {
    const end=Math.min(length,start+36);
    let l=Infinity,b=Infinity,n=Infinity,r=-Infinity,t=-Infinity,f=-Infinity;
    for(let j=(base+start)*5;j<(base+end)*5;j+=5) {
      const x=xyz[j],y=xyz[j+1],z=xyz[j+2];
      l=Math.min(l,x);r=Math.max(r,x);
      b=Math.min(b,y);t=Math.max(t,y);
      n=Math.min(n,z);f=Math.max(f,z);
    }
    const prev=runs[runs.length-1];
    if(prev && end-prev.start<=576 && Math.max(prev.r,r)-Math.min(prev.l,l)<1.65 &&
      Math.max(prev.f,f)-Math.min(prev.n,n)<1.65 && Math.max(prev.t,t)-Math.min(prev.b,b)<2.4) {
      prev.l=Math.min(prev.l,l);prev.r=Math.max(prev.r,r);
      prev.b=Math.min(prev.b,b);prev.t=Math.max(prev.t,t);
      prev.n=Math.min(prev.n,n);prev.f=Math.max(prev.f,f);
      prev.end=end;
    } else runs.push({l,r,b,t,n,f,start,end});
  }
  // A second, coarser test avoids walking every small run in other rooms.
  for(let start=0;start<runs.length;start+=16) {
    const end=Math.min(runs.length,start+16);
    const g={...runs[start],start,end};
    for(let i=start+1;i<end;i++) {
      const v=runs[i];
      g.l=Math.min(g.l,v.l);g.r=Math.max(g.r,v.r);
      g.b=Math.min(g.b,v.b);g.t=Math.max(g.t,v.t);
      g.n=Math.min(g.n,v.n);g.f=Math.max(g.f,v.f);
    }
    groups.push(g);
  }
  return {runs,groups};
}

// Reuse the same range lists for every room. Drivers without multi-draw
// can cheaply bridge small gaps by drawing a few extra hidden triangles.
export function indoorDrawer(gl,commands=gl) {
  let first=new Int32Array(256),counts=new Int32Array(256);
  const gap=commands.arrays?0:3*288;
  return ({vao,runs,groups},visible)=>{
    if(runs.length>first.length) {
      first=new Int32Array(runs.length);
      counts=new Int32Array(runs.length);
    }
    let n=0,end=-1;
    for(const group of groups) {
      if(!visible(group)) continue;
      for(let i=group.start;i<group.end;i++) {
        const run=runs[i];
        if(!visible(run)) continue;
        if(!n || run.start>end+gap) first[n++]=run.start;
        end=run.end;
        counts[n-1]=end-first[n-1];
      }
    }
    if(!n) return;
    gl.bindVertexArray(vao);
    if(n>1 && commands.arrays) commands.arrays(gl.TRIANGLES,first,counts,n);
    else for(let i=0;i<n;i++) commands.drawArrays(gl.TRIANGLES,first[i],counts[i]);
  };
}

export function wallVisibility(camera,seen,partitions) {
  const {x,y,z}=camera,near=[];
  for(const w of partitions) {
    if(y<w.b-.35 || y>w.t+.35) continue;
    const p=w.across?x:z,q=w.across?z:x;
    const distance=Math.abs(w.plane-p);
    if(distance<.65 || distance>12 || q<w.low-10 || q>w.high+10) continue;
    near.push({w,p,q,distance,lo:(w.low-q)/distance,hi:(w.high-q)/distance,
      sill:(w.b-y)/distance,head:(w.t-y)/distance});
  }
  return box=>{
    if(!seen(box)) return false;
    for(const {w,p,q,distance,lo,hi,sill,head} of near) {
      const l=w.across?box.l:box.n,r=w.across?box.r:box.f;
      const min=w.plane>p?l-p:p-r;
      if(min<distance+.04) continue;
      const max=w.plane>p?r-p:p-l;
      // Test the four sides of the projected wall against the worst
      // corner of the box. Retain every partially hidden object.
      if((w.across?box.n:box.l)-q<=lo*(lo>0?max:min) ||
         (w.across?box.f:box.r)-q>=hi*(hi>0?min:max)) continue;
      if(box.b-y>sill*(sill>0?max:min) && box.t-y<head*(head>0?min:max)) return false;
    }
    return true;
  };
}

// Small interiors share the same visibility tests. Only the inner walls
// are uninterrupted masonry. Outer walls can contain window openings.
export function servicePartitions(plan,bottom) {
  const walls=[];
  for(const {e,s,w,d} of plan.walls) {
    if(w===.45 || d===.45) continue;
    const across=d<w,x=plan.north+s,z=plan.west-e;
    const mid=across?z:x,radius=Math.max(w,d)/2-.04;
    if(radius>.04) walls.push({across,plane:across?x:z,low:mid-radius,high:mid+radius,
      b:bottom+.04,t:bottom+plan.height-.04});
  }
  return walls;
}
