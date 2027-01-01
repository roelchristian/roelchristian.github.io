// The shell and the separately built room use the very same opening. Yard
// rooms retain their own vertical datum, including in the room worker.
import {serviceDoors,serviceBase,serviceGrade} from './servicePlan.js';
import {yardPlans} from './yardPlan.js';
import {filterTriangles,box,surface} from './mesh.js';

function leaf(d,terrain,inside=false) {
  const {service:id,width:w}=d, plan=yardPlans.get(id);
  const insideY=serviceBase(id,terrain);
  let height=2.18,style='oak';
  if(plan) {
    const top=plan.kind==='glass'?1.96:plan.h;
    height=Math.min(top-.14,w>4?4.12:w>2?3.18:2.37);
    if(!plan.kind && w>2) height=Math.min(height,plan.h-.45);
    // Keep the tall coach leaves below the glazed segmental head.
    if(id==='coach' && w>4) height=3.62;
    style=plan.kind==='glass'?'glass':id==='coach'||id==='harness'?'painted':'rustic';
  } else if(id==='mill'||id==='smith') {
    height=id==='mill'?2.62:2.5;
    style='rustic';
  } else if(id==='inn') {
    height=2.31;style='glass';
  } else if(id==='apothecary'||id==='office'||id==='halpern') style='painted';
  return {...d,width:w-.11,height:height-.037,style,insideY,
    y:inside?insideY:serviceGrade(id,terrain),single:w<1.36,outward:w>2};
}
export const serviceLeaves=terrain=>serviceDoors.map(d=>leaf(d,terrain));

export function yardShell(x,z,terrain,build) {
  for(const p of yardPlans.values())
    if(p.x===x && p.z===z) return openShell(p.id,terrain,build);
  return build();
}

// Subtract a rectangular passage from a solid façade, plinth and all
// their applied joinery together. Work only in builders for these houses.
// A triangle touching two doors is split against both. Coplanar remnants
// are retained on the jambs, never across the centre of the opening.
function cutter({x,y,z,dx,dz,width,height}) {
  const r=width/2,top=y+height,base=y+.009;
  const X=Math.abs(dz)*r+Math.abs(dx)*.79,Z=Math.abs(dx)*r+Math.abs(dz)*.79;
  const planes=[
    p=>p[1]-base,p=>top-p[1],
    p=>r+(p[0]-x)*dz-(p[2]-z)*dx,p=>r-(p[0]-x)*dz+(p[2]-z)*dx,
    p=>.79+(p[0]-x)*dx+(p[2]-z)*dz,p=>.55-(p[0]-x)*dx-(p[2]-z)*dz
  ];
  return {planes,l:x-X,r:x+X,n:z-Z,f:z+Z,top,base};
}
function split(poly,plane,outside) {
  const inside=[];
  let a=poly.at(-1),u=plane(a);
  for(const b of poly) {
    const v=plane(b);
    if((u<0)!==(v<0)) {
      const t=u/(u-v),p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
      outside.push(p);inside.push(p);
    }
    (v<0?outside:inside).push(b);
    a=b;u=v;
  }
  return inside;
}

export function openShell(id,terrain,build,inside=false) {
  const doors=serviceDoors.filter(d=>d.service===id).map(d=>leaf(d,terrain,inside));
  if(!doors.length) return build();
  const cuts=doors.map(cutter);
  const result=filterTriangles(emit=>function cut(a,b,c,col,B=col,C=col,size=0,start=0) {
    const lo=Math.min(a[1],b[1],c[1]),hi=Math.max(a[1],b[1],c[1]);
    const l=Math.min(a[0],b[0],c[0]),r=Math.max(a[0],b[0],c[0]);
    const n=Math.min(a[2],b[2],c[2]),f=Math.max(a[2],b[2],c[2]);
    for(let i=start;i<cuts.length;i++) {
      const d=cuts[i];
      if(hi<=d.base||lo>=d.top||l>=d.r||r<=d.l||n>=d.f||f<=d.n) continue;
      if(d.planes.some(p=>p(a)<=0&&p(b)<=0&&p(c)<=0)) continue;
      let poly=[a,b,c];
      for(const plane of d.planes) {
        const out=[];
        poly=split(poly,plane,out);
        for(let j=2;j<out.length;j++) cut(out[0],out[j-1],out[j],col,col,col,size,i+1);
        if(poly.length<3) break;
      }
      return;
    }
    emit(a,b,c,col,B,C,size);
  },build);
  // Line the reveal through the wall thickness, covering the cut edges
  // of the outside rendering and the inside plaster.
  if(!inside) {
    surface(61);
    for(const {x,y,z,dx,dz,width:w,height:h} of doors) {
      const angle=Math.atan2(-dx,dz),u=x-.18*dx,v=z-.18*dz;
      for(const s of [-1,1])
        box(u+s*dz*(w+.07)/2,y,v-s*dx*(w+.07)/2,.075,h,.57,0x674933,angle);
      box(u,y+h,v,w+.15,.076,.57,0x5e452e,angle);
      box(u,y-.034,v,w+.15,.053,.57,0xa2947e,angle);
    }
    surface(0);
  }
  return result;
}
