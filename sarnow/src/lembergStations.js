// Replaceable wayside buildings, not measured reconstructions. All distances
// are metres, with u along the line and v positive to the traveller's right.
import {inscription} from './lettering.js';

const sizes={
  // facade length, depth, platform half-length, number of window bays
  halt:[7.8,5.2,15,3], station:[14,7.6,26,5],
  junction:[24,8.8,42,9], capital:[40,9.4,55,15]
};
const stone=0x978b78, ashlar=0xead9b8, pine=0x885f42, oak=0x533b2a,
  olive=0x304739, glass=0x38494c, iron=0x373b39, brick=0x894832;

// Map envelope only. Avoid clipping the running line at oblique angles by
// testing collisions in building coordinates instead of using this box.
export function stationFootprint({x,z,dx,dz,kind}){
  const [w,d]=sizes[kind],a=Math.abs(dx),b=Math.abs(dz);
  return [x-10*dz,z+10*dx,w*a+d*b,w*b+d*a];
}
export function stationBlocked({x,z,dx,dz,kind},px,pz){
  const [w,d]=sizes[kind],a=px-x,b=pz-z;
  return Math.abs(a*dx+b*dz)<w/2+.4 && Math.abs(b*dx-a*dz-10)<d/2+.4;
}

// Small enamel boards. The shared lettering font lacks Ż, so add its dot
// separately. Letter spacing stays even at both very short and long names.
function nameboard(m,label,point){
  const name=label.toUpperCase().replace(/-/g,'–').replace(/[^A-Z0-9 ŁÓŚŃĘŹŻ–]/g,'');
  const pitch=Math.min(.35,6.5/name.length);
  m.surface(0);
  [...name].forEach((ch,i)=>{
    const x=(i-(name.length-1)/2)*pitch;
    const pt=(u,v)=>point(x+u*pitch*.104,v*.032);
    inscription(ch==='Ż'?'Z':ch,pt,ashlar,8.3,true);
    if(ch==='Ż')m.quad(pt(-.8,9.7),pt(.8,9.7),pt(.8,11.3),pt(-.8,11.3),ashlar);
  });
}

export function buildLembergStation(m,s){
  const {x,z,y,dx,dz,kind,label}=s;
  const [width,depth,span,bays]=sizes[kind],angle=Math.atan2(dz,dx);
  const halt=kind==='halt',city=kind==='capital',large=city||kind==='junction';
  const at=(u,h,v)=>[x+u*dx-v*dz,y+h,z+u*dz+v*dx];
  const beam=(u,h,v,w,H,d,c)=>m.box(...at(u,h,v),w,H,d,c,angle);
  const face=10-depth/2;
  const sides=[-1,1];
  const panel=(u,h,v,w,H,c)=>m.quad(at(u-w/2,h,v),at(u+w/2,h,v),
    at(u+w/2,h+H,v),at(u-w/2,h+H,v),c);

  // Low gravel platform with a stone coping, set clear of the loading gauge.
  m.surface(16);
  beam(0,-.3,(2.05+face)/2,2*span,.53,face-2.05,0xb6a787);
  beam(0,-.28,2.09,2*span,.54,.28,stone);
  beam(0,-.38,10,width+.26,.78,depth+.26,stone);
  const baysWide=width/bays;
  function range(u,n,floors,wall){
    const w=n*baysWide,H=floors===2?7.7:halt?3.9:4.3;
    const ridge=H+depth*.29;
    m.surface(halt?25:30);
    beam(u,.4,10,w,H-.4,depth,wall);
    m.surface(25);
    beam(u,H-.18,10,w+.15,.19,depth+.39,halt?oak:ashlar);
    if(floors===2)beam(u,4.04,10,w+.1,.2,depth+.25,ashlar);
    for(const side of sides){
      const v=10+side*depth/2,end=u+side*w/2;
      m.surface(halt?25:30);
      m.tri(at(end,H,face),at(end,ridge,10),at(end,H,20-face),wall);
      m.surface(42);
      const e=u-w/2-.42,f=u+w/2+.42;
      m.quad(at(e,H-.16,v+side*.55),at(f,H-.16,v+side*.55),
        at(f,ridge,10),at(e,ridge,10),halt?0x56463b:city?0x535551:brick);
      // Shallow reveals are single faces, rather than window-sized solids.
      for(let i=0;i<n;i++){
        const a=u+(i-(n-1)/2)*baysWide;
        for(let k=0;k<floors;k++){
          const door=!k && i===(n-1)/2;
          const h=door?.36:1.08+k*3.9,height=door?2.41:1.63;
          m.surface(25);
          panel(a,h-.09,v+side*.035,1.49,height+.2,halt?oak:ashlar);
          m.surface(door?25:56);
          panel(a,h,v+side*.065,1.21,height,door?olive:glass);
          m.surface(25);
          panel(a,h,v+side*.1,.067,height,door?oak:ashlar);
          panel(a,h+height-.45,v+side*.105,1.22,.07,ashlar);
          if(door)beam(a,.03,v+side*.27,1.72,.31,.54,stone);
        }
      }
    }
    m.surface(16);
    beam(u+w*.27,ridge-1,10,.54,1.92,.62,brick);
    beam(u+w*.27,ridge+.92,10,.68,.15,.76,stone);
  }
  if(large){
    const centre=city?5:3,wing=(bays-centre)/2;
    for(const side of sides)range(side*(centre+wing)*baysWide/2,wing,1,0xd8b687);
    range(0,centre,2,city?0xe5cc9e:0xe1bb81);
  }else range(0,bays,1,halt?pine:0xe0bc8c);
  m.surface(25);
  beam(0,2.94,face-.12,Math.min(7,Math.max(2.4,label.length*.35+.45)),.67,.21,olive);
  nameboard(m,label,(a,b)=>at(-a,3.1+b,face-.26));
  // Timber canopy, brackets and lamp standards on the larger platforms.
  if(!halt){
    const extent=width*.48;
    m.surface(42);
    m.quad(at(-extent,3.81,face),at(extent,3.81,face),
      at(extent,3.45,2.92),at(-extent,3.45,2.92),0x47524c);
    m.surface(25);
    beam(0,3.29,3,extent*2,.18,.19,olive);
    const count=city?8:large?6:4;
    for(let i=0;i<count;i++){
      const a=(2*i/(count-1)-1)*(extent-.45);
      beam(a,.22,3.1,.15,3.12,.15,olive);
      beam(a,3.05,3.1,.36,.24,.32,olive);
    }
  }
  m.surface(18);
  for(const side of sides){
    const a=side*(width/2+2);
    beam(a,.23,4.35,.115,2.7,.115,iron);
    beam(a,2.93,4.35,.31,.45,.31,0xe4cf9c);
    beam(a,3.38,4.35,.45,.1,.45,iron);
  }
  m.surface(0);
}
