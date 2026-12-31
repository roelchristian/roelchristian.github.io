import {count} from './southCount.js';
import {countess} from './southCountess.js';
import {familyPresses} from './northFamily.js';
import {jozef} from './northJozef.js';
import {fittings as loftFittings} from './atticPlan.js';
import {atticRise} from './backStairPlan.js';
import {faience} from './blueSalon.js';
import {office,study} from './countFine.js';
// Fit small hardware to the same survey and hinges as the base joinery.
// Locations remain in world metres until the palace shader applies its lift.
import {quad,tri,ring,surface,TAU,localMesh} from './mesh.js';
import {sash,projection,innerSetback} from './palaceSash.js';
import {palaceFloor} from './palaceThresholds.js';
import {storey} from './palaceStairs.js';
import {firstPlan} from './palaceFirst.js';
import {groundPlan} from './palacePlan.js';
import {indoorRanges} from './indoorMesh.js';
import {archivePress,archiveSites} from './northGround.js';
import {readingTables} from './library.js';

const inward={E:[-1,0],W:[1,0],N:[0,1],S:[0,-1]}, signs=[-1,1];
const umber=0x755734, brass=0xb38d54, light=0xe3c992;
function screw(p,u,y,t,r,slope) {
  const at=(a,k,h)=>p(u+r*k*Math.cos(a),y+r*k*Math.sin(a),t+h);
  for(let i=0;i<8;i++) {
    const a=i*TAU/8,b=a+TAU/8;
    quad(at(a,1,0),at(b,1,0),at(b,.73,.002),at(a,.73,.002),i<4?light:umber);
    tri(at(a,.73,.002),at(b,.73,.002),p(u,y,t+.002),brass);
  }
  const slot=(x,z)=>p(u+r*(x*Math.cos(slope)-z*Math.sin(slope)),
    y+r*(x*Math.sin(slope)+z*Math.cos(slope)),t+.0027);
  quad(slot(-.72,-.1),slot(.72,-.1),slot(.72,.1),slot(-.72,.1),0x4d371e);
}
function casement(site,upper,max) {
  const [e,s,side,w]=site, [a,b]=inward[side],{sill,jamb,rows,rise}=sash(site,upper);
  const setback=innerSetback-projection(e,s,side)-.09;
  const p=(u,y,t)=>[s+a*u+b*(setback+t),palaceFloor+(upper?storey:0)+y,-11-e+b*u-a*(setback+t)];
  const latch=sill+Math.min(1.04,(jamb-sill)*.47);
  surface(69,3);
  for(const sign of signs) {
    screw(p,.009,latch+sign*.068,.168,.008,sign*1.33);
    for(const y of [sill+.19,jamb-.29]) {
      const x=sign*(w/2-.047);
      const turn=(h,r,k,q,c)=>ring(...p(x,y+h,.151),r,k,q,c,max?12:7);
      turn(-.006,.009,.112,.009,brass);
      for(const h of [0,.046,.096]) turn(h,.012,.006,.012,umber);
      turn(.106,.012,.011,.004,light);
      if(max) {
        turn(.117,.004,.009,.008,brass);
        turn(.126,.008,.007,.001,light);
      }
    }
    // Ovolo strips return along the meeting stile.
    surface(113,3);
    for(const u of [.043,w/2-.065]) {
      const x=u*sign,dx=(u===.043?1:-1)*sign;
      quad(p(x,sill+.067,.133),p(x,jamb-.067,.133),p(x+.012*dx,jamb-.067,.106),p(x+.012*dx,sill+.067,.106),0xd7c59f);
    }
    for(let i=1;i<rows;i++) {
      const y=sill+(jamb-sill)*i/rows;
      for(const k of signs) {
        const h=y+(k>0?(i===3&&!rise?.091:.031):0);
        quad(p(.045*sign,h,.114),p((w/2-.066)*sign,h,.114),
          p((w/2-.066)*sign,h+.009*k,.098),p(.045*sign,h+.009*k,.098),k>0?0xf1e6c7:0xbaaa8d);
      }
    }
    surface(69,3);
  }
  if(max) {
    for(const h of [sill+.033,jamb-.034]) for(const x of signs)
      screw(p,x*(w/2-.094),h,.129,.007,h*x*3.);
    for(const x of [-.097,.021])
      ring(...p(x,latch-.019,.221),.016,.037,.013,brass,12);
  }
}

function table([e,s,w,d],max) {
  const p=(x,z,y)=>[s+z,palaceFloor+y-(s> -20?.074:0),-11-e-x];
  surface(69,3);
  for(const side of signs) {
    const x=side*(w/2-.145);
    for(let k=-1;k<=1;k++) {
      const z=k*(d-.48)/3;
      const front=(u,y,t)=>p(x+side*(.073+t),z+u,.678+y);
      // Escutcheons behind the two ends of each swing handle.
      for(const j of signs) {
        const at=(a,r,h)=>front(.069*j+.024*r*Math.cos(a),.009+.033*r*Math.sin(a),h);
        const n=max?18:10;
        for(let i=0;i<n;i++) {
          const a=i*TAU/n,b=(i+1)*TAU/n;
          quad(at(a,1,.001),at(b,1,.001),at(b,.78,.005),at(a,.78,.005),i<n/2?light:umber);
          tri(at(a,.78,.005),at(b,.78,.005),at(0,0,.005),brass);
        }
        if(max) for(const sign of signs)
          screw(front,.069*j,.009+sign*.019,.005,.004,2*j+k+.5*sign);
      }
      // Boxwood line let into each drawer front.
      surface(61,3);
      const half=(d-.48)/6-.024;
      for(const j of signs) {
        const y=j*.041;
        quad(front(-half,y,.001),front(half,y,.001),front(half,y+.003,.001),front(-half,y+.003,.001),0xb58a54);
        quad(front(half*j,-.041,.001),front(half*j,.044,.001),
          front((half-.003)*j,.044,.001),front((half-.003)*j,-.041,.001),0xb58a54);
      }
      surface(69,3);
    }
    for(const j of signs) {
      const z=j*(d/2-.145);
      for(const y of [.508,.546]) ring(...p(x,z,y),.098,.007,.098,brass,16);
    }
  }
}

function lustre(x,max) {
  const z=-4.77;
  surface(69,3);
  // Cut beads join the outer candle cups to the lower sprays of glass.
  for(const [n,r,h] of [[12,1.04,3.64],[8,.61,4.22]]) {
    const drop=(i,t)=>[x+r*Math.sin(TAU*(i+t)/n),palaceFloor+storey+h-.07-.22*Math.sin(Math.PI*t),z-r*Math.cos(TAU*(i+t)/n)];
    for(let i=0;i<n;i++) for(let j=0;j<6;j++) {
      const a=drop(i,j/6),b=drop(i,(j+1)/6);
      const m=a.map((v,k)=>(v+b[k])*.5);
      const [dx,,dz]=b.map((v,k)=>v-a[k]);
      const L=Math.hypot(dx,dz),R=.021;
      const edge=t=>[m[0]+R*dz/L*Math.sin(t),m[1]+R*Math.cos(t),m[2]-R*dx/L*Math.sin(t)];
      const cuts=max?8:4;
      for(let k=0;k<cuts;k++) {
        const u=edge(k*TAU/cuts),v=edge((k+1)*TAU/cuts);
        tri(a,u,v,k%2?0xacbcbc:0xfcf8e5);
        tri(b,v,u,k%2?0xe5f4ef:0xafc6cf);
      }
      if(max && j%2) ring(...a,.012,.025,.015,light,8);
    }
  }
}

// Recessed brass label holders on the end panels of the double press.
function pressHardware(max) {
  const {e,s,w}=archivePress;
  // Dovetails in the two sorting trays, with flush brass pulls.
  for(const x of [-.66,-.19]) for(const side of signs) {
    const point=(u,y,t)=>[s+side*(.254+t),palaceFloor+y,-11-e-x-u];
    surface(61,3);
    for(const sign of signs) for(const h of [1.452,1.469]) {
      const q=(u,k)=>point(sign*(.19+u),h+k,.001);
      quad(q(0,0),q(.018,-.002),q(.018,.009),q(0,.007),0x986341);
    }
    surface(69,3);
    const edge=(a,b,t)=>point(a,1.463+b,t);
    quad(edge(-.049,-.012,.001),edge(.049,-.012,.001),edge(.049,.012,.001),edge(-.049,.012,.001),umber);
    quad(edge(-.032,0,.002),edge(.032,0,.002),edge(.032,.007,.009),edge(-.032,.007,.009),brass);
    if(max) for(const sign of signs) screw(point,sign*.041,1.463,.002,.004,side*x*6);
  }
  surface(69,3);
  for(const side of signs) for(const z of signs) {
    const p=(u,y,t)=>[s+z*.185+u,palaceFloor+1.034+y,-11-e-side*(w/2+.002+t)];
    const face=(x,y,a,b,t,col)=>quad(p(x,y,t),p(a,y,t),p(a,b,t),p(x,b,t),col);
    face(-.103,-.047,.103,.047,0,umber);
    face(-.1,-.044,.1,.044,.001,brass);
    face(-.073,-.032,.073,.032,.002,0xead7ae);
    for(let k=-1;k<=1;k++) face(-.05,.014*k,.036+.009*k,.014*k+.003,.003,0x564031);
    if(max) {
      for(const x of signs) screw(p,x*.087,0,.002,.007,side*z*x);
      face(-.075,-.036,.075,-.032,.004,light);
      face(-.075,.032,.075,.036,.004,light);
    }
  }
}

export function craftSites() {
  const list=[];
  for(const {windows,upper} of [groundPlan,firstPlan]) for(const site of windows) {
    const [e,s,side,w]=site,[a,b]=inward[side],offset=innerSetback-projection(e,s,side)+.08;
    const {sill,jamb}=sash(site,upper),y=palaceFloor+(upper?storey:0);
    list.push({x:s+b*offset,y:y+(sill+jamb)/2,z:-11-e-a*offset,
      r:Math.hypot(w/2,(jamb-sill)/2)+.18,build:max=>casement(site,upper,max)});
  }
  for(const t of readingTables)
    list.push({x:t[1],y:palaceFloor+.6,z:-11-t[0],r:2,build:max=>table(t,max)});
  for(const x of [-5.43,5.43])
    list.push({x,y:palaceFloor+storey+3.7,z:-4.77,r:1.3,build:max=>lustre(x,max)});
  list.push({x:archivePress.s,y:palaceFloor+1.034,z:-11-archivePress.e,r:1.08,build:pressHardware});
  // Blue Room. Keep the nameboard screws, key blocks and wrest pins in
  // one culled draw. The entire instrument remains in the base mesh.
  list.push({x:15.30,y:palaceFloor+.83,z:-6.98,r:1.42,build(max){
    const p=(u,y,t)=>[15.30-u,palaceFloor+y,-6.98-t];
    surface(69,3);
    for(const side of signs) {
      for(const y of [.819,.857]) screw(p,.125*side,y,.951,.0036,y*side*9);
      screw(p,.594*side,.74,1.115,.007,side*.84);
      const x=.594*side;
      for(const k of signs) {
        const edge=(u,z)=>p(x+u*side,.778,1.026+z*k);
        quad(edge(-.034,0),edge(0,.055),edge(.034,0),edge(0,.048),light);
      }
    }
    if(max) {
      // Raised collars on the staggered wrest pins, behind the music desk.
      for(let i=0;i<78;i++) {
        const n=i<9?1:i<27?2:3;
        for(let k=0;k<n;k++) {
          const x=(i-38.5)*.0153+(k-(n-1)/2)*.0042;
          const t=.709+k*.023+(i%2)*.011;
          const at=(u,v)=>p(x+u,.826,t+v);
          quad(at(-.002,-.002),at(.002,-.002),at(.002,.002),at(-.002,.002),light);
        }
      }
    }
  }});
  list.push({x:16.371,y:palaceFloor+2.094,z:-8.973,r:1.03,
    build:max=>faience((u,t,h)=>[16.371+u,palaceFloor+h,-8.973+t],max)});
  return list;
}

// Dimensions and orientation come from the original joiner's placement.
export function familyHardware() {
  return [...count.presses,...countess.presses,...familyPresses,...jozef.presses].map(({p,w})=>{
    const [x,y,z]=p(0,1.14,0);
    return {x,y,z,r:Math.hypot(w/2,1.11),reach:3.5,build(max) {
      surface(69,3);
      const n=Math.max(2,Math.round(w/.58)), span=(w-.14)/n;
      for(let i=0;i<n;i++) {
        const u=(i+.5-n/2)*span,side=i%2?-1:1;
        const latch=u+side*.34*span,edge=u-side*(span/2-.025);
        // Pierced escutcheon below the pull, a pair of strap hinges.
        const at=(a,b,t=.019)=>p(latch+a,.982+b,t);
        for(let j=0;j<12;j++) {
          const point=k=>at(.025*Math.cos(k*TAU/12),.046*Math.sin(k*TAU/12));
          tri(point(j),point(j+1),at(0,0,.022),j<6?light:brass);
        }
        quad(at(-.006,-.021,.024),at(.006,-.021,.024),at(.003,.011,.024),at(-.003,.011,.024),0x362218);
        const pin=a=>p(edge+side*a[0],a[1],.005);
        for(const h of [.41,1.86]) {
          quad(pin([-.021,h-.033]),pin([.035,h-.022]),pin([.035,h+.022]),pin([-.021,h+.033]),brass);
          ring(...p(edge-side*.021,h-.036,.005),.009,.072,.009,brass,8);
          if(max) for(const dy of [-.015,.015]) screw(p,edge,h+dy,.006,.006,h+dy*20);
        }
        if(max) screw(p,latch,1.082,.063,.008,i+.7);
      }
      surface(0);
    }};
  });
}

// Close work on the court consoles. Keep the cap and the tray in
// the ordinary mesh so that no silhouette changes on approach.
function courtConsole(side,max) {
  const p=(u,z,h)=>[side*3.29-u,palaceFloor+h,-12.91-z];
  const metal=0xae8042, gilt=0xe1bb75;
  surface(69,3);
  for(const s of signs) {
    for(let i=0;i<12;i++) {
      const y=1.36+i*.163;
      const tip=p(s*.906,-.147,y+.117),root=p(s*.906,-.149,y);
      for(const k of signs) {
        const ridge=p(s*.906,-.132,y+.052),edge=p(s*.906+k*.029,-.151,y+.049);
        tri(root,ridge,edge,k>0?metal:gilt);
        tri(tip,ridge,edge,k>0?gilt:metal);
      }
    }
    // Pierced brass gallery around the wax socket and a charred wick.
    const at=(i,r,h)=>p(s*.707+r*Math.cos(i*TAU/18),.02+r*Math.sin(i*TAU/18),h);
    for(let i=0;i<18;i++){
      quad(at(i,.088,1.322),at(i+1,.088,1.322),at(i+1,.088,1.337),at(i,.088,1.337),gilt);
      if(max && i%2) tri(at(i,.088,1.337),at(i+1,.088,1.337),at(i+.5,.086,1.357),metal);
    }
    ring(...p(s*.707,.02,1.586),.003,.012,.002,0x382c22,5);
  }
  surface(0,3);
  // Three visiting cards, each lying at its own angle on the salver.
  for(let i=0;i<3;i++){
    const a=side*[.26,-.18,.06][i],c=Math.cos(a),s=Math.sin(a);
    const at=(u,v,h)=>p(-.075+i*.053+u*c-v*s,.028+i*.026+u*s+v*c,.992+.002*i+h);
    const strip=(w,z,d,h,col)=>quad(at(-w,z,h),at(w,z,h),at(w,z+d,h),at(-w,z+d,h),col);
    strip(.053,-.03,.06,0,i===1?0xd6c2a4:0xf4ebd3);
    strip(.033,-.002,.0025,.0007,0x514132);
    if(max) strip(.019,.009,.0014,.0007,0x746350);
  }
  surface(0);
}

export function roomCraft(gl,upload,draw) {
  const sites=craftSites(),resident=new Map(),active=[];
  // Keep close metalwork and the mirror fittings out of distant room packs.
  const floor=palaceFloor+atticRise;
  for(const [kind,e,s,w,d,k] of loftFittings) {
    const glass=kind==='toilet';
    if(!glass&&kind!=='trunk'&&kind!=='chest') continue;
    const p=(u,y,t)=>[s+t,floor+y,-11-e-u];
    sites.push({x:s,y:floor+.74,z:-11-e,r:1,reach:3,build(max){
      surface(0,3);
      if(glass) {
        const face=(x,y,t)=>p(x,y,t*k);
        const at=(x,y)=>face(x,y,-.060);
        quad(at(.39,1.074),at(.39,1.104),at(.503,1.17),at(.557,1.17),0xc4d1c7);
        for(const i of signs) {
          screw(face,.486+i*.121,1.018,-.074,.009,i*.53);
          if(max) screw(face,.486+i*.121,.837,-.074,.006,i*.8);
        }
        for(const y of [.869,.882]) ring(...p(.136,y,-.071*k),.115,.005,.115,0x475875,16);
      } else {
        const t=d/2+.024;
        for(const i of signs) {
          screw(p,i*.038,.569,t,.009,.74*i);
          screw(p,i*.038,.449,t,.009,.23*i);
          if(max) for(const y of [.075,.496,.591]) screw(p,i*w*.34,y,t,.008,y*6);
        }
        const at=(x,y)=>p(x,y,t);
        quad(at(-.009,.5),at(.009,.5),at(.005,.525),at(-.005,.525),0x31251c);
        screw(p,0,.53,t,.012,1.55);
      }
      surface(0);
    }});
  }
  sites.push(...familyHardware());
  for(const side of signs) sites.push({x:side*3.29,y:palaceFloor+2.21,z:-12.91,
    r:1.68,reach:4,build:max=>courtConsole(side,max)});
  sites.push(...archiveSites.map(site=>({...site,reach:5})));
  // Separate batches for the court offices and the lake-side study and cabinet.
  sites.push({x:15,y:palaceFloor+1.4,z:-16,r:6.2,build:office.build},
    {x:29.2,y:palaceFloor+1.4,z:-3.4,r:3.7,build:study.build});
  return (camera,visible)=>{
    if(!camera.detailed || !camera.inPalace) return;
    const max=!!camera.max;
    active.length=0;
    for(const site of sites) {
      const {x,y,z,r}=site;
      const d2=(camera.x-x)**2+(camera.y-y)**2+(camera.z-z)**2;
      const reach=site.reach ? site.reach+(max?2:0) : max?15:10;
      if(d2>(r+reach)**2 || !visible({l:x-r,r:x+r,n:z-r,f:z+r,b:y-r,t:y+r})) continue;
      site.d2=d2;
      active.push(site);
    }
    active.sort((a,b)=>a.d2-b.d2);
    function release(site) {
      const part=resident.get(site);
      gl.deleteVertexArray(part.vao);
      upload.release?.(part.buffer);
      gl.deleteBuffer(part.buffer);
      resident.delete(site);
    }
    for(let i=0;i<Math.min(max?18:12,active.length);i++) {
      const site=active[i];
      let part=resident.get(site);
      if(!part || part.max!==max) {
        if(part) release(site);
        part=localMesh(()=>site.build(max));
        Object.assign(part,indoorRanges(part.data),{max});
        upload(part);
      }
      resident.delete(site);
      resident.set(site,part);
      draw(part,visible);
    }
    while(resident.size>32) release(resident.keys().next().value);
  };
}


