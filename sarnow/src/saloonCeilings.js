// Relief measured down from the plaster. Keep the centre open for the
// existing chandelier cups, including the two large compass roses.
import {quad,tri,TAU,surface} from './mesh.js';

const ivory=0xffefd3,gold=0xbe9554,ochre=0x987142,cream=0xead8b6;
const celadon=0xb4cbbb,slate=0x94afbb;

function panel(p,w,d,paint,grand=false,hole=.68){
  surface(0,3);
  const cut=Math.min(w,d)*.27;
  function outline(i,h){
    const a=w-i,b=d-i,k=cut-.58*i;
    return [[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k],[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k]]
      .map(([x,z])=>p(x,z,h));
  }
  function strip(a,b,c){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      quad(a[i],a[j],b[j],b[i],c);
    }
  }
  // Chamfered frame, with a narrow gilt lip below the coloured fascia.
  let edge=outline(0,0);
  for(const [i,h,c] of [[.063,.052,cream],[.106,.065,gold],[.23,.065,paint],
    [.27,.095,ivory],[.302,.095,gold],[.37,0,cream]]){
    const next=outline(i,h);
    strip(edge,next,c);
    edge=next;
  }
  // Fold the leaves along their midribs so the two faces catch different light.
  function leaf(x,z,a,length,width,c){
    const u=Math.cos(a),v=Math.sin(a);
    const at=(r,t,h)=>p(x+length*r*u-width*t*v,z+length*r*v+width*t*u,h);
    const root=at(0,0,.004),tip=at(1,0,.004),rib=at(.42,0,.082);
    for(const side of [-1,1]){
      const outer=at(.4,side,.023);
      tri(root,outer,rib,c);
      tri(rib,outer,tip,c);
    }
  }
  const rx=w*.67,rz=d*.67,n=grand?48:24;
  function ellipse(a,b,h){
    return Array.from({length:n},(_,i)=>p(a*Math.cos(i*TAU/n),b*Math.sin(i*TAU/n),h));
  }
  edge=ellipse(rx,rz,0);
  for(const [i,h,c] of [[.065,.062,ochre],[.13,.078,ivory],[.17,.064,gold],[.22,0,cream]]){
    const next=ellipse(rx-i,rz-i,h);
    strip(edge,next,c);
    edge=next;
  }
  // Radiating palmettes in the four spandrels.
  for(const a of [-1,1])for(const b of [-1,1]){
    const angle=Math.atan2(-b*d,-a*w),size=Math.min(w,d);
    for(let j=-2;j<=2;j++)
      leaf(a*(w-cut*.5-.31),b*(d-cut*.5-.31),angle+j*.34,
        size*(.285-.047*Math.abs(j)),size*.039,j===0?gold:j%2?ivory:paint);
  }
  if(grand){
    for(let i=0;i<n;i++){
      const a=i*TAU/n;
      leaf((rx+.04)*Math.cos(a),(rz+.04)*Math.sin(a),a,i%2?.36:.58,.107,i%2?gold:ivory);
    }
  }else{
    const r=Math.min(rx,rz)-.31;
    for(let i=0;i<16;i++){
      const a=i*TAU/16;
      leaf(hole*Math.cos(a),hole*Math.sin(a),a,(r-hole)*(i%2?.73:1),r*.11,i%2?gold:paint);
    }
  }
}

export function stateCeiling({p}){
  for(const sign of [-1,1]){
    panel((x,z,h)=>p(x,sign*5.43+z,5.6-h),6.54,5.15,celadon,true);
    panel((x,z,h)=>p(x,sign*13.45+z,5.6-h),6.54,2.54,celadon,false,.025);
  }
}

export function privateCeiling({p}){
  // The lamp is a metre north of the room centre, above the coffee table.
  panel((x,z,h)=>p(x,z,5.6-h),3.46,2.11,slate,false,.24);
  for(let i=-3;i<=3;i++){
    const diamond=(r,h)=>[[r,0],[0,r],[-r,0],[0,-r]].map(([x,z])=>p(i*.95+x,3.14+z,5.6-h));
    quad(...diamond(.46,.014),gold);
    quad(...diamond(.398,.026),slate);
    quad(...diamond(.295,.042),ivory);
  }
}

export function pavilionCeiling(x,y,z,id){
  const [w,d,colour]={
    '81':[2.93,3.56,slate], '82':[1.67,3.47,celadon],
    N107:[3.52,4.37,slate], '87':[2.32,2.56,0xe2b6a1]
  }[id];
  panel((u,v,h)=>[x+u,y-.048-h,z+v],w,d,colour,false,id==='82'?.5:.67);
}
