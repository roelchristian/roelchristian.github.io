import * as mesh from './mesh.js';
import {furnishFire} from './fireCraft.js';
import {firePlan,sameSpace} from './firePlan.js';
import {firing} from './firing.js';

function stack([x,y,z,h=3.85]) {
  const w=h<3.8?.58:1.14;
  mesh.box(x,y-h,z,w,h-.4,.66,0xc6b39a);
  mesh.box(x,y-.44,z,w+.13,.13,.79,0x82776b);
  for(const u of w>1?[-.26,.26]:[0]){
    mesh.ring(x+u,y-.31,z,.16,.27,.14,0x985d43,8);
    mesh.ring(x+u,y-.04,z,.18,.04,.18,0x57443c,8);
  }
}

function screen() {
  mesh.box(0,0,0,1,1,.03,0x644132);
  mesh.box(0,.05,.017,.92,.90,.008,0x704141);
  for(const u of [-.46,.46])mesh.box(u,-.05,0,.04,.07,.13,0x483228);
  for(const u of [-.3,0,.3]) for(const y of [.3,.7])
    mesh.quad([u-.12,y,.023],[u,y+.14,.023],[u+.12,y,.023],[u,y-.14,.023],0xd0af74);
}
function flame(phase,material=254) {
  for(let j=-3;j<=3;j++) {
    const x=j*.125, t=phase*Math.PI/4+j*3.7;
    const h=(1-.13*Math.abs(j))*(.73+.24*Math.sin(t)),z=.035*Math.cos(t);
    const tip=[x+.077*Math.cos(t),h,z-.04];
    const a=[x-.083,0,z],b=[x+.088,0,z],c=[x+.04,h*.36,z+.04];
    mesh.surface(0);
    mesh.tri(a,c,tip,0xbb2902,0xff8605,0x711300);
    mesh.tri(c,b,tip,0xffa216,0xe84d0c,0x791602);
    mesh.surface(material);
    mesh.tri(a,b,c,0xffbc48);
    mesh.tri(a,b,[x,h*.21,z-.094],0xff5e09);
  }
  mesh.surface(0);
  mesh.box(0,-.034,0,.89,.047,.083,0xab2806);
}
function vents(material=254) {
  mesh.surface(material,120);
  for(let j=-2;j<=2;j++)mesh.box(j*.124,-.5,0,.029,1,.002,0x9f2405);
}

// All motion shares eight small flame meshes. Only the transform and
// choice of silhouette change. No geometry is streamed per flicker.
export function fireView(terrain,prepare,release) {
  const {fires,stacks}=firePlan(terrain);
  const cache=new Map(),m=new Float32Array(16);
  let bytes=0,active=false,pending=false;
  const fixed=build=>prepare(mesh.localMesh(build));
  const shapes=Array.from({length:8},(_,i)=>fixed(()=>flame(i)));
  const oven=Array.from({length:4},(_,i)=>fixed(()=>flame(i*2,62)));
  const serviceSlots=fixed(()=>vents(62)),slots=fixed(vents),cover=fixed(screen),hand=fixed(()=>mesh.box(0,0,0,.007,1,.003,0x292322));
  const roofs=fixed(()=>stacks.forEach(stack));
  function pose(f,h,d,w,t,angle=0) {
    const a=Math.sin(angle),b=Math.cos(angle);
    m[0]=w*b*f.dz;m[1]=-w*a;m[2]=-w*b*f.dx;
    m[4]=t*a*f.dz;m[5]=t*b;m[6]=-t*a*f.dx;
    m[8]=f.dx;m[10]=f.dz;m[12]=f.x+d*f.dx;m[13]=f.y+h;m[14]=f.z+d*f.dz;m[15]=1;
    return m;
  }
  function paint(c,seen,hour,w,seconds,still,draw) {
    active=pending=false;
    let builds=0;
    if(!c.inPalace && !c.service && !c.inSee && stacks.some(([x,,z])=>
        c.scope || (x-c.x)**2+(z-c.z)**2<900**2)) draw(roofs,null);
    for(const f of fires) {
      if(f.kind==='insert'|| !sameSpace(c,f))continue;
      const d2=(f.x-c.x)**2+(f.z-c.z)**2;
      if(d2>36**2 || !seen(f.bounds))continue;
      const detail=!!c.detailed && d2<(c.max?19:12)**2;
      const grate=f.kind==='grate', open=f.kind==='open';
      const h=Math.min(1.4,.72*f.width);
      if(!grate) {
        const key=f.id*2+Number(detail);
        let item=cache.get(key);
        if(!item) {
          if(builds++>=3){pending=true;continue;}
          const block=mesh.localMesh(()=>furnishFire(mesh,f,detail));
          const size=block.data.count*20;
          while(cache.size && (cache.size>=48 || bytes+size>2400000)) {
            const [id,old]=cache.entries().next().value;
            cache.delete(id);bytes-=old.size;release(old.model);
          }
          item={model:prepare(block),size};bytes+=size;
        }
        cache.delete(key);cache.set(key,item);
        draw(item.model,null);
        if(detail && open && f.use==='family'){
          draw(hand,pose(f,h+.24,.369,1,.067,hour*Math.PI/6));
          draw(hand,pose(f,h+.24,.373,1,.096,hour*2*Math.PI));
        }
      }
      const heat=firing(f,hour,w);
      if(heat<.045) {
        if(open && f.palace && w.day>=134 && w.day<275 && w.temp>=16)
          draw(cover,pose(f,.058,.585,.64*f.width,h*.86));
        continue;
      }
      if((c.x-f.x)*f.dx+(c.z-f.z)*f.dz<0)continue;
      const tick=Math.floor((still?0:seconds)*12+42*f.seed);
      if(open || grate) {
        active ||= d2<18**2;
        const height=(grate?.36:.55)*(.15+.85*heat)*(.92+.08*Math.sin(tick*2.4));
        draw(f.service?oven[tick&3]:shapes[tick&7],pose(f,grate?0:.22,grate?0:.31,f.width*.45,height));
      } else if(d2<10**2) {
        const sill=f.kind==='tile'?.41:f.kind==='iron'?.36:.39;
        draw(f.service?serviceSlots:slots,pose(f,sill,f.depth+.007,Math.min(.42,f.width*.64),.077*heat));
      }
    }
  }
  return {paint,due:(still,elapsed)=>pending || active && !still && elapsed>=1/12};
}
