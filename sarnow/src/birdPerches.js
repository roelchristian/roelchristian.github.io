import {quad,surface} from './mesh.js';

// Opposing boughs over open ground. Use the actual planting coordinates
// and keep the feet on the top edge even after the foliage has fallen.
export const perches=new Map();
export function perch(key,side,x,y,z,h,r,dx,dz) {
  const span=Math.min(4.95,r*1.22),jog=.18*Math.sin(x*7+z);
  const p=(u,v,w)=>[x+span*(u*dx-w*dz),y+.72+v,z+span*(u*dz+w*dx)];
  const a=p(0,-.72,0),b=p(.41,-.22,jog),c=p(.86,0,0),d=p(1.08,0,0);
  // A triangular section with a level upper ridge along the last span.
  function limb(from,to,w,t) {
    const edge=([x,y,z],r,s)=>[x-r*s*dz,y+r*(s?-.52:1),z+r*s*dx];
    for(const [u,v] of [[-1,0],[0,1],[1,-1]]) quad(
      edge(from,w,u),edge(from,w,v),edge(to,t,v),edge(to,t,u),u===1?0x47372a:0x614e39);
  }
  surface(39);
  limb(a,b,h*.008,.067);
  limb(b,c,.067,.026);
  limb(c,d,.026,.026);
  limb(d,p(1.19,.14,-.05),.026,.004);
  limb(b,p(.79,.54,jog+.16),.049,.009);
  limb(c,p(1.07,-.095,.16),.018,.003);
  surface(0);
  const [px,py,pz]=p(.974,.026,0);
  if(!perches.has(key)) perches.set(key,[]);
  perches.get(key)[side<0?0:1]={x:px,y:py,z:pz};
}
