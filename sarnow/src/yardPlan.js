// The service interiors use a separate level datum. In plan the estate axes
// are unchanged, so the same rectangles serve the map, joinery and walk.
import {studPlans} from './studPlan.js';
import {folwarkPlans} from './folwarkPlan.js';

export const yardPlans=new Map();
export const yardDoors=[];
export function opening(p,[side,offset,width]) {
  const sign=side[1]==='+'?1:-1;
  const dx=side[0]==='x'?sign:0,dz=dx?0:sign;
  const x=p.x+(dx?dx*p.w/2:offset),z=p.z+(dz?dz*p.d/2:offset);
  return {x,z,dx,dz,width,side,service:p.id,label:p.label};
}
for(const p of [...studPlans,...folwarkPlans]) {
  yardPlans.set(p.id,p);
  for(const door of p.doors) yardDoors.push(opening(p,door));
}
export function yardStep(p,x,z,c) {
  x-=p.x; z-=p.z;
  if(Math.abs(x)>p.w/2-.56 || Math.abs(z)>p.d/2-.56) return false;
  let items=p.items,next;
  if(p.loft){
    const {start,end,width,rise}=p.loft;
    const previous=c?.serviceRise||0;
    next=previous>rise/2?rise:0;
    if(z>start-.2&&z<end+.2&&Math.abs(x)<width/2+.23){
      if(Math.abs(x)>width/2-.23)return false;
      next=rise*Math.max(0,Math.min(1,(z-start)/(end-start)));
    }
    if(Math.abs(previous-next)>.28)return false;
    if(next===rise)items=p.loft.items;
  }
  for(const [,a,b,w,d] of items)
    if(Math.abs(a-x)<w/2+.21 && Math.abs(b-z)<d/2+.21) return false;
  if(c&&p.loft&&next!==(c.serviceRise||0))c.serviceRise=next;
  return true;
}
export function yardRoom(p,c) {
  const x=c.x-p.x,z=c.z-p.z;
  if(p.loft&&c.serviceRise>=p.loft.rise/2)return z< -20?'Seed and flour':'Grain bins';
  return p.rooms.find(([,a,b,w,d])=>Math.abs(a-x)<=w/2&&Math.abs(b-z)<=d/2)?.[0]??p.label;
}
export function yardMap(p,ctx,c,camera) {
  ctx.translate(camera.z-p.z,p.x-camera.x);
  function rect(x,z,w,d) { ctx.fillRect(-z-d/2,x-w/2,d,w); }
  ctx.fillStyle=c.wall; rect(0,0,p.w,p.d);
  ctx.fillStyle=c.halo; rect(0,0,p.w-.64,p.d-.64);
  ctx.fillStyle=c.stone;
  const upper=p.loft&&camera.serviceRise>=p.loft.rise/2;
  for(const [,x,z,w,d] of upper?p.loft.items:p.items) rect(x,z,w,d);
  if(p.loft){
    const {width,start,end}=p.loft;
    ctx.fillStyle=c.route;
    for(let j=0;j<24;j++)rect(0,start+(end-start)*(j+.5)/24,width,.25);
    if(upper)return;
  }
  for(const [bays,tint] of [[p.windows,c.halo],[p.doors,c.route]]) {
    ctx.fillStyle=tint;
    for(const bay of bays) {
      const {x,z,dx,dz,width}=opening(p,bay);
      const t=bays===p.windows?.14:.42;
      rect(x-p.x-dx*.16,z-p.z-dz*.16,dx?t:width,dz?t:width);
    }
  }
}

// Interior links look along the working aisles. Natural arrivals through
// the yard doors always face straight in from the chosen threshold.
export const yardViews=new Map([
  ['stable',[-.45,-.7,.18,-.105]], ['carriage',[.28,5,-.22,-.09]],
  ['workhorses',[5,-.2,-1.54,-.08]], ['harness',[.7,2.35,-.68,-.14]],
  ['coach',[-4.13,2,.69,-.125]], ['granary',[1,1,-.46,-.135]],
  ['forge',[5.24,-10.62,-1.03,-.17]], ['glass',[.14,1,-.035,-.16]],
  ['barn',[0,0,1.33,-.09]], ['eastBarn',[.45,2,.11,-.12]],
  ['laundry',[.55,1,-.24,-.16]],
  ...[1,2,3,4].map(i=>['cottage'+i,[.32,-2.96,-.38,-.2]])
]);
