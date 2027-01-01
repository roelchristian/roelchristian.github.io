// Select a single local tangent plane. Index groups of survey stations once,
// retaining references to the original lines rather than copying their meshes.
export function riverSurvey(channels,burns,mill,regional,flowing) {
  const groups=[];
  function add(line,width,widths,burn,leat=false) {
    for(let start=0;start<line.length-1;start+=32) {
      const end=Math.min(start+32,line.length-1);
      let l=Infinity,r=-Infinity,n=Infinity,f=-Infinity;
      for(let i=start;i<=end;i++) {
        const [x,z]=line[i];
        l=Math.min(l,x);r=Math.max(r,x);n=Math.min(n,z);f=Math.max(f,z);
      }
      groups.push({line,start,end,l,r,n,f,width,widths,burn,leat});
    }
  }
  for(const [line,width,widths] of channels) add(line,width,widths);
  burns.forEach(([line,width],i)=>add(line,width,null,i));
  for(const line of mill) add(line,0,null,undefined,true);
  return (eye,seen)=>{
    const [x,y,z]=eye;
    let best=Infinity,plane;
    function span(a,b,radius,offset,transverse=false) {
      const dx=b[0]-a[0],dz=b[1]-a[1],dh=b[2]-a[2];
      const sq=dx*dx+dz*dz;
      if(!sq)return;
      const t=Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[1])*dz)/sq));
      const u=a[0]+t*dx,v=a[1]+t*dz,h=a[2]+t*dh+offset;
      const distance=Math.hypot(x-u,z-v);
      if(distance>58+radius || y<h-.3 || y>h+38)return;
      const score=Math.max(0,distance-radius)+.32*Math.abs(y-h);
      if(score>=best)return;
      if(!seen({l:Math.min(a[0],b[0])-radius,r:Math.max(a[0],b[0])+radius,
        n:Math.min(a[1],b[1])-radius,f:Math.max(a[1],b[1])+radius,
        b:Math.min(a[2],b[2])-.15,t:Math.max(a[2],b[2])+.15}))return;
      // Regional rows span the x axis. Elsewhere they cross the thalweg
      // at right angles. Avoid extending a steep spillway across a pool.
      const gx=transverse?0:dh*dx/sq,gz=transverse?dh/dz:dh*dz/sq;
      if(gx*gx+gz*gz>.16)return;
      const k=1/Math.hypot(gx,1,gz);
      const p=[-gx*k,k,-gz*k,(gx*u+gz*v-h)*k];
      if(height(p,eye)<.025)return;
      best=score;plane=p;
    }
    for(const g of groups) {
      if(x<g.l-72 || x>g.r+72 || z<g.n-72 || z>g.f+72 ||
         (g.burn!==undefined && !flowing(g.burn)))continue;
      for(let i=g.start;i<g.end;i++) {
        const a=g.line[i],b=g.line[i+1];
        const radius=g.leat?Math.max(a[3],b[3]):(g.widths?.[i]??g.width)*.5;
        span(a,b,radius+.8,g.leat?0:.015);
      }
    }
    if(z< -2270 && z> -17470) {
      const start=Math.max(2340,Math.floor(-z/8)*8-64);
      let a=regional(start);
      for(let e=start;e<Math.min(17400,64-z);e+=8) {
        const b=regional(e+8);
        span(a,b,a[3]+.8,.018,true);
        a=b;
      }
    }
    return plane;
  };
}
const dot=(p,v)=>p[0]*v[0]+p[1]*v[1]+p[2]*v[2];
const height=(p,v)=>dot(p,v)+p[3];
export function riverView(plane,position,forward,right,up,fx,fy,time) {
  const bounce=(v,d=dot(plane,v))=>v.map((a,i)=>a-2*d*plane[i]);
  return {plane,eye:bounce(position,height(plane,position)),forward:bounce(forward),
    right:bounce(right),up:bounce(up),fx,fy,time,position,look:forward};
}

export function refreshRiver(old,now,position,forward,fx,fy,rapid,small) {
  if(!old || old.fx!==fx || old.fy!==fy)return true;
  const d=Math.hypot(...position.map((v,i)=>v-old.position[i]));
  const turn=dot(forward,old.look);
  if(d>6 || turn<.86)return true;
  const interval=rapid?100:small?83:55;
  return now-old.time>=interval && (d>.08 || turn<.99996 || now-old.time>=300);
}
