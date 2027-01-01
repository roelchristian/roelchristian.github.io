function plane([x,y,z],eye,offset,rise) {
  const k=x*eye[0]+y*eye[1]+z*eye[2]-offset-.015+(rise===undefined?0:y*rise-Math.max(0,6*y));
  return a=>x*(x>0?a.r:a.l)+y*(y>0?a.t:a.b)+z*(z>0?a.f:a.n)>=k;
}
export function viewTest(eye,forward,right,up,fx,fy,rise) {
  const side=(v,s)=>plane(forward.map((p,i)=>p+s*v[i]),eye,0,rise);
  const front=plane(forward,eye,-.119,rise),l=side(right,fx),r=side(right,-fx),b=side(up,fy),t=side(up,-fy);
  return a=>front(a)&&l(a)&&r(a)&&b(a)&&t(a);
}
export function sunTest(eye,[x,y,z]) {
  const length=Math.hypot(x,z),u=z/length,w=-x/length;
  const pair=(a,b,c,size)=>{
    const p=plane([a,b,c],eye,size),q=plane([-a,-b,-c],eye,size);
    return v=>p(v)&&q(v);
  };
  const a=pair(u,0,w,126),b=pair(y*w,z*u-x*w,-y*u,109),c=pair(x,y,z,220);
  return v=>a(v)&&b(v)&&c(v);
}

// Obtain lower bounds from rendered meadow triangles, not a second terrain
// sampler. Every vertex contributes to every 32 m square its face touches.
// The palace interrupts the continuous meadow, so exclude its entire site.
export function horizonGrid() {
  const width=256,half=width/2;
  const tile=x=>Math.floor(x/32)+half;
  const floors=new Float32Array(width*width).fill(Infinity);
  function include({xyz,bytes,count}) {
    for(let j=0;j<count;j+=3) {
      if(bytes[20*j+19]!==1) continue;
      const i=j*5;
      const l=tile(Math.min(xyz[i],xyz[i+5],xyz[i+10])),r=tile(Math.max(xyz[i],xyz[i+5],xyz[i+10]));
      const n=tile(Math.min(xyz[i+2],xyz[i+7],xyz[i+12])),f=tile(Math.max(xyz[i+2],xyz[i+7],xyz[i+12]));
      const bottom=Math.min(xyz[i+1],xyz[i+6],xyz[i+11]);
      for(let z=n;z<=f;z++) for(let x=l;x<=r;x++) {
        if(x<0 || z<0 || x>=width || z>=width || x>=half-2 && x<=half+1 && z>=half-2 && z<=half) continue;
        const k=z*width+x;
        if(bottom<floors[k]) floors[k]=bottom;
      }
    }
  }
  function visibleFrom([x,y,z],seen,padding=0) {
    return box=>{
      if(!seen(box)) return false;
      const dx=box.l>x?box.l-x:box.r<x?box.r-x:0;
      const dz=box.n>z?box.n-z:box.f<z?box.f-z:0;
      const across=Math.abs(dx)>Math.abs(dz);
      const near=Math.abs(across?dx:dz);
      if(near<105) return true;
      const sign=Math.sign(across?dx:dz),p=across?x:z,q=across?z:x;
      const far=near+(across?box.r-box.l:box.f-box.n);
      const a=(across?box.n:box.l)-q,b=(across?box.f:box.r)-q;
      const low=a/(a<0?near:far),high=b/(b>0?near:far);
      const slope=(box.t-y)/(box.t>y?near:far);
      for(let d=56;d<near-12;d*=2) {
        const row=tile(p+sign*d);
        const first=tile(q+d*low-.5),last=tile(q+d*high+.5);
        if(row<0 || row>=width || first<0 || last>=width || last-first>20) continue;
        const top=y+d*slope+1+padding;
        let covered=true;
        for(let i=first;i<=last;i++) {
          const h=floors[across?width*i+row:width*row+i];
          if(h===Infinity || h<=top) {covered=false;break;}
        }
        if(covered) return false;
      }
      return true;
    };
  }
  return {include,visibleFrom};
}

// Infer occluders only from full plaster rectangles. A fanlight, a window,
// a gap at an entrance, or a diagonal infill never contributes a screen.
export function masonryScreens({xyz,bytes,count},screens) {
  for(let j=0;j+6<=count;j+=3) {
    if(bytes[j*20+19]!==12 || bytes[j*20+79]!==12) continue;
    const i=j*5;
    const across=xyz[i]===xyz[i+5],p=i+(across?0:2),q=i+(across?2:0);
    if(xyz[p]!==xyz[p+5] || xyz[p]!==xyz[p+10] || xyz[p]!==xyz[p+25]) continue;
    const b=xyz[i+1],t=xyz[i+11],lo=Math.min(xyz[q],xyz[q+5]),hi=Math.max(xyz[q],xyz[q+5]);
    if(t-b<2 || hi-lo<1 || b!==xyz[i+6] || t!==xyz[i+26] ||
       xyz[q]!==xyz[q+25] || xyz[q+5]!==xyz[q+10]) continue;
    if(xyz[i]!==xyz[i+15] || xyz[i+1]!==xyz[i+16] || xyz[i+2]!==xyz[i+17] ||
       xyz[i+10]!==xyz[i+20] || xyz[i+11]!==xyz[i+21] || xyz[i+12]!==xyz[i+22]) continue;
    screens.push({across,plane:xyz[p],low:lo+.05,high:hi-.05,b:b+.05,t:t-.05});
  }
}

// Project the entire swept volume into the saved light frame. Test other
// casters against that same rectangle, including those behind the visitor.
export function shadowPatch(origin,[x,y,z],size,sites){
  const length=Math.hypot(x,z);
  if(length<.0001 || !sites.length) return;
  const u=z/length,w=-x/length;
  const axes=[[u,0,w],[y*w,z*u-x*w,-y*u]];
  const bounds=axes.map(([a,b,c],i)=>{
    const scale=size/(i?218:252);
    let low=size,high=0;
    for(const [px,py,pz,radius] of sites){
      const centre=(px-origin[0])*a+(py-origin[1])*b+(pz-origin[2])*c;
      low=Math.min(low,Math.floor(size/2+(centre-radius)*scale)-2);
      high=Math.max(high,Math.ceil(size/2+(centre+radius)*scale)+2);
    }
    low=Math.max(0,low);high=Math.min(size,high);
    return {low,span:high-low,first:plane([a,b,c],origin,(size/2-low)/scale),
      last:plane([-a,-b,-c],origin,(high-size/2)/scale)};
  });
  const [p,q]=bounds;
  if(p.span<=0 || q.span<=0 || p.span*q.span>size*size*.5) return;
  return {rect:[p.low,q.low,p.span,q.span],test:box=>p.first(box)&&p.last(box)&&q.first(box)&&q.last(box)};
}
