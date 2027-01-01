import * as m from './mesh.js';
import {stryjPlaces,stryjWoods,railNear,railwayLines,railwayStops,dniester as river} from './lembergLine.js';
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
          if(path===railwayLines[0] && p.z< -14900){
            band(-9,-.015,9,-.015,verge);
            for(const side of [-1,1]){
              const plot=Math.floor(p.dist/(side<0?154:229));
              const meadow=p.dist<5400 || p.dist>18700;
              band(side*9,-.015,side*110,-.015,
                (meadow?[0x89934f,0x92994f,0x889748]:[0xa19759,0x95994f,0xa8a163])[plot%3]);
            }
          }else band(-110,-.015,110,-.015,verge);
          for(const side of [-1,1]){
            const apron=path===railwayLines[0] && p.z< -14900;
            const h=apron?-14:10+9*Math.sin(p.dist/510+side);
            const a=side*110,b=side*395;
            m.quad(prev(a,-.015),prev(b,path===railwayLines[0] && line[i-1].z< -14900?-14:10+9*Math.sin(line[i-1].dist/510+side)),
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
  stryjCountry();
  bridge();
  for(const s of railwayStops)buildLembergStation(m,s);
  m.surface(0);
}

// A shallow scenic apron underneath the railway. Keep the 95 m walking
// limit, station platforms and all track levels independent of this mesh.
function stryjCountry(){
  const line=railwayLines[0],step=400,rnd=m.randomStream(188509);
  const rows=[],colours=[0x929553,0x969952,0x8d944f,0xa39a5c,0x879354];
  let i=0;
  for(let e=14400;e<=36400;e+=step){
    while(i+1<line.length && -line[i+1].z<e)i++;
    const p=line[i],row=[];
    for(let x=3600;x<=16800;x+=step){
      const d=Math.abs(x-p.x),rise=Math.min(1,Math.max(0,(d-750)/2100));
      const relief=e<26600?rise*(13+11*Math.sin(x/750+e/1050)):rise*2;
      row.push([x,p.y-6+relief+rnd()*1.4,-e]);
    }
    rows.push(row);
  }
  m.surface(1);
  for(let j=1;j<rows.length;j++)for(let k=1;k<rows[j].length;k++){
    const a=rows[j-1],b=rows[j];
    const c=colours[Math.floor(rnd()*5)];
    m.tri(a[k-1],a[k],b[k],c,c,c,1024);
    m.tri(a[k-1],b[k],b[k-1],c,c,c,1024);
  }
  // Same diagonal as mesh.quad, so even isolated roofs sit on the grade.
  function ground(x,z){
    const u=(x-3600)/step,v=(-z-14400)/step,k=Math.floor(u),j=Math.floor(v);
    const a=rows[j],b=rows[j+1],s=u-k,t=v-j;
    return (1-Math.max(s,t))*a[k][1]+Math.min(s,t)*b[k+1][1]+
      Math.abs(s-t)*(s>t?a[k+1][1]:b[k][1]);
  }
  function grove(x,z,r){
    const h=ground(x,z);
    m.surface(1);
    m.ring(x,h-2,z,r,9+r*.28,r*.51,0x536939,r<20?4:5,1,true);
  }
  for(const [x,z,a,b] of stryjWoods){
    for(let k=0;k<14;k++){
      const theta=k*2.4,r=Math.sqrt((k+.5)/14);
      const X=x+a*r*Math.sin(theta),Z=z+b*r*Math.cos(theta);
      if(!railNear(X,Z))grove(X,Z,34+42*rnd());
    }
  }
  for(const {x,z,length,width,angle,name} of stryjPlaces){
    const town=name==='Stryj',count=town?32:Math.round(length/58);
    for(let k=0;k<count;k++){
      const u=length*((k+.5)*2/count-1);
      const v=(k%2?1:-1)*width*(.21+.62*rnd())*Math.sqrt(1-(u/length)**2);
      const X=x+u*Math.sin(angle)+v*Math.cos(angle),Z=z-u*Math.cos(angle)+v*Math.sin(angle);
      if(railNear(X,Z)||line.some(p=>(p.x-X)**2+(p.z-Z)**2<250**2))continue;
      const y=ground(X,Z),w=town?14:7,d=town?23:13,h=town?7:3.1;
      m.surface(0);
      m.box(X,y-.8,Z,w,h+.8,d,k%3?0xcab895:0xa08a69);
      m.hip(X,y+h,Z,w+1,d+1,3,.3,d-4,town?0x834f3b:k%3?0x867252:0x5c5142);
      if(!town && k%2)grove(X+16,Z,7);
    }
  }
  // Sparse groups at the field edges keep the view legible at rail level.
  for(let j=20;j<line.length-30;j+=8){
    const p=line[j],side=rnd()<.5?-1:1;
    for(let k=0;k<3;k++){
      const x=p.x+side*(310+45*rnd()),z=p.z+24*k;
      if(z< -14500 && !railNear(x,z))grove(x,z,8+rnd()*8);
    }
  }
}
