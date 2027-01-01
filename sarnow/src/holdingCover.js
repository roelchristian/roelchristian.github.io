// Metres south and west. Store the survey once, with a sparse lookup for
// the outer terrain mesh and the woodland clearings on both sides of a lane.
import {holdingPlots} from './holdingPlan.js';

const inks={rye:0xbcac65,wheat:0xb69d51,oats:0xb1a258,barley:0xad934c,
  potatoes:0x798845,clover:0x738d50,flax:0x84985b,hay:0x86a153,
  pasture:0x79924a,orchard:0x708447};
export function holdingInk(p){
  return inks[p.crop]??inks[p.kind]??0xb1a258;
}
const cells=new Map(),key=(i,j)=>i*1024+j;
export const holdingBounds=holdingPlots.map(plot=>{
  const xs=plot.points.map(p=>p[0]),zs=plot.points.map(p=>p[1]);
  const l=Math.min(...xs),r=Math.max(...xs),n=Math.min(...zs),f=Math.max(...zs);
  const box={plot,l,r,n,f};
  for(let i=Math.floor(l/128);i<=Math.floor(r/128);i++)
    for(let j=Math.floor(n/128);j<=Math.floor(f/128);j++){
      const k=key(i,j);
      if(!cells.has(k))cells.set(k,[]);
      cells.get(k).push(box);
    }
  return box;
});
export function holdingAt(x,z){
  const near=cells.get(key(Math.floor(x/128),Math.floor(z/128)));
  if(!near)return;
  for(const {plot,l,r,n,f} of near){
    if(x<l||x>r||z<n||z>f)continue;
    const p=plot.points;
    let inside=false;
    for(let i=0,j=p.length-1;i<p.length;j=i++){
      const a=p[i],b=p[j];
      if((a[1]>z)!==(b[1]>z)&&x<a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))inside=!inside;
    }
    if(inside)return plot;
  }
}
