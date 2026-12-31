// Sample a full stride independently of frame time. The cross slope keeps
// diagonal movement from turning an impassable bank into a staircase.
export function footing(height,x,z,u,v) {
  const y=height(x,z), run=.52;
  const along=(height(x+u*run,z+v*run)-y)/run;
  const cross=(height(x-v*.3,z+u*.3)-height(x+v*.3,z-u*.3))/.6;
  if(Math.hypot(along,cross)>.70) return 0;
  const up=Math.max(0,along-.018),down=Math.max(0,-along-.065);
  return Math.exp(-2.45*up-2.95*down*down-1.45*cross*cross);
}

// Both renderers build these stones. Ignore shingle and deduplicate rebuilds.
const cells=new Map();
export function registerStone(x,z,w,d,c,s,h) {
  if(h<.09)return;
  const r=w+.3;
  for(let i=Math.floor((x-r)/4);i<=Math.floor((x+r)/4);i++)
    for(let j=Math.floor((z-r)/4);j<=Math.floor((z+r)/4);j++){
      const k=i*65536+j;
      if(!cells.has(k))cells.set(k,[]);
      const list=cells.get(k);
      if(!list.some(p=>p.x===x && p.z===z))list.push({x,z,w,d,c,s,h});
    }
}
export function stoneRise(x,z) {
  const list=cells.get(Math.floor(x/4)*65536+Math.floor(z/4));
  let rise=0;
  if(list)for(const p of list) {
    const a=x-p.x,b=z-p.z;
    const r=Math.hypot((a*p.c+b*p.s)/(p.w+.23),(b*p.c-a*p.s)/(p.d+.23));
    if(r<1)rise=Math.max(rise,p.h*(1-r*r));
  }
  return rise;
}

// Check every other collision, including water, then require a clear landing.
export function crossing(x,z,u,v,item,clear,height) {
  const y=height(x,z);
  let inside=false,exit=0,last=y;
  for(let i=1;i<=34;i++) {
    const d=i*.06,a=x+u*d,b=z+v*d,h=height(a,b);
    if(Math.abs(h-last)>.095 || Math.abs(h-y)>.24 || stoneRise(a,b)>.14)return;
    last=h;
    if(!clear(a,b)) {
      if(exit || !clear(a,b,false,item))return;
      inside=true;
    } else if(inside) {
      if(!exit)exit=d;
      if(d-exit>=.18) {
        if(Math.abs(h-y)>.21 || !clear(a-v*.14,b+u*.14) || !clear(a+v*.14,b-u*.14))return;
        return {item,x,z,u,v,d,time:0,duration:item.step?.72:.68,step:item.step};
      }
    }
  }
}
