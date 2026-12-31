import * as m from './mesh.js';
import {railwayLines,railwayStops,dniester as river} from './lembergLine.js';
import {buildLembergStation} from './lembergStations.js';

function section(p){
  return (d,h)=>[p.x-p.dz*d,p.y+h,p.z+p.dx*d];
}
function bridge(){
  const at=section(river),angle=Math.atan2(river.dz,river.dx);
  function beam(u,v,h,w,d,H,c){
    const [x,y,z]=at(v,h);
    m.box(x+u*river.dx,y,z+u*river.dz,w,H,d,c,angle);
  }
  m.surface(16);
  for(let i=-3;i<=3;i++){
    const end=Math.abs(i)===3;
    beam(i*26,0,-7,3,6,6,0x807868);
    beam(i*26,0,-1.1,3.3,6.4,.4,0xb7ab94);
    if(end)beam(i*26,0,-.8,3,6,.78,0x867360);
  }
  m.surface(25);
  beam(0,0,-.36,156,4.2,.38,0x604936);
  m.surface(18);
  for(const side of [-1,1]){
    beam(0,side*1.52,-.76,156,.24,.58,0x453f39);
    for(const h of [.42,1.1])beam(0,side*2,h,156,.1,.07,0x393633);
    for(let i=-39;i<=39;i++)beam(2*i,side*2,0,.09,.09,1.16,0x413e39);
  }
  m.surface(0);
  beam(0,0,-5.7,124,730,.1,0x527478);
}
export function buildLemberg(){
  for(const path of railwayLines){
    // The Stryj mileage ends at the station centre. Carry the yard track
    // and ground beyond the entire platform and walkable end of the strip.
    const end=path.at(-1);
    const line=end.id===5?[...path,...[30,60,95,140,190,240,290].map(u=>({
      ...end,id:0,x:end.x+u*end.dx,z:end.z+u*end.dz,dist:end.dist+u
    }))]:path;
    let prev;
    for(let i=0;i<line.length;i++){
      const p=line[i],at=section(p);
      if(prev){
        const band=(a,h,b,k,c)=>m.quad(prev(a,h),prev(b,k),at(b,k),at(a,h),c);
        const channel=line===railwayLines[1]&&Math.abs((line[i-1].dist+p.dist)/2-river.dist)<78;
        m.surface(1);
        const field=0x89934f,verge=0x858946;
        if(channel){
          band(-340,-7,340,-7,0x74654e);
        }else{
          // Low-cost land strip. The outside hills are scenery. Only the
          // inner 95 metres either side of the railway can be walked.
          band(-110,-.015,110,-.015,verge);
          for(const side of [-1,1]){
            const h=10+9*Math.sin(p.dist/510+side);
            const a=side*110,b=side*395;
            m.quad(prev(a,-.015),prev(b,10+9*Math.sin(line[i-1].dist/510+side)),
              at(b,h),at(a,-.015),Math.floor(p.dist/340)%3?field:0x999854);
          }
        }
        m.surface(16);
        band(-1.85,.074,1.85,.074,0x665e53);
        for(const side of [-1,1]){
          if(!channel)band(1.85*side,.074,2.54*side,-.44,0x766955);
          m.surface(18);
          band(.718*side,.21,.786*side,.21,0x847e72);
          band(.718*side,.21,.718*side,.068,0x433d36);
          m.surface(16);
        }
        if(channel||railwayStops.some(s=>Math.abs(s.x-p.x)+Math.abs(s.z-p.z)<105)){
          m.surface(25);
          const a=line[i-1],d=p.dist-a.dist;
          for(let u=Math.ceil(a.dist/.82)*.82;u<p.dist;u+=.82){
            const t=(u-a.dist)/d;
            const x=a.x+(p.x-a.x)*t,z=a.z+(p.z-a.z)*t,y=a.y+(p.y-a.y)*t+.11;
            const dx=(p.x-a.x)/d,dz=(p.z-a.z)/d;
            const corner=(u,v)=>[x+dx*u-dz*v,y,z+dz*u+dx*v];
            m.quad(corner(-.12,-1.27),corner(-.12,1.27),corner(.12,1.27),corner(.12,-1.27),0x544333);
          }
        }
      }
      prev=at;
    }
    // Cover the rounded walking limit at the end of the Lwów yard.
    if(path===railwayLines[1]){
      const far=section({...end,x:end.x+200*end.dx,z:end.z+200*end.dz});
      m.surface(1);
      m.quad(prev(-110,-.015),prev(110,-.015),far(110,-.015),far(-110,-.015),0x858946);
    }
  }
  bridge();
  for(const s of railwayStops)buildLembergStation(m,s);
  m.surface(0);
}
