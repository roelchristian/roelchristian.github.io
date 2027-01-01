// Register in the survey's own local frames. Only the WebGL exterior
// build collects these recipes. Interiors and shadow builds never add any.
import {finishSteps,deferredGeometry,localMesh,quad,tri,tint,surface,TAU} from './mesh.js';
import {palette as C} from './palacePalette.js';

let collecting;
export function collectExteriors(build) {
  return finishSteps(exteriorSteps(build));
}
export function* exteriorSteps(build) {
  const cells=new Map();
  collecting=cells;
  try {
    const steps=build();
    if(steps?.next) yield* steps;
  } finally {collecting=null;}
  return [...cells.values()];
}
export function register([x,y,z],radius,build,finish) {
  if(!collecting) return;
  const key=Math.floor(x/16)*65536+Math.floor(z/16);
  let cell=collecting.get(key);
  if(!cell) {
    cell={l:Infinity,r:-Infinity,b:Infinity,t:-Infinity,n:Infinity,f:-Infinity,parts:[],finish:[]};
    collecting.set(key,cell);
  }
  cell.l=Math.min(cell.l,x-radius);cell.r=Math.max(cell.r,x+radius);
  cell.b=Math.min(cell.b,y-radius);cell.t=Math.max(cell.t,y+radius);
  cell.n=Math.min(cell.n,z-radius);cell.f=Math.max(cell.f,z+radius);
  cell.parts.push(deferredGeometry(build));
  if(finish) cell.finish.push(deferredGeometry(finish));
}

// Limit the amount of work on the first frame after a map jump. Keep
// frequently used fronts on the GPU, even when turning away briefly.
export function exteriorPass(cells,gl,upload,draw) {
  const resident=new Map(),visible=[];
  let bytes=0;
  function remove(cell,block) {
    gl.deleteVertexArray(block.vao);
    gl.deleteBuffer(block.buffer);
    upload.release?.(block.buffer);
    resident.delete(cell);
    bytes-=block.bytes;
  }
  function ornaments(eye,seen,bonus=0,max=false) {
    const policy=ornamentBudget(max);
    const radius=policy.range;
    // Charge the whole upload, including optional courses that are not
    // drawn in this frame. Walk in proximity order, so a busy street
    // always keeps the details immediately under the observer's eye.
    let visibleBytes=0;
    visible.length=0;
    for(const c of cells) {
      const dx=Math.max(0,c.l-eye[0],eye[0]-c.r),dz=Math.max(0,c.n-eye[2],eye[2]-c.f);
      const dy=Math.max(0,c.b-eye[1],eye[1]-c.t);
      c.distance=dx*dx+dz*dz+dy*dy;
      if(c.distance<radius*radius && seen(c)) visible.push(c);
    }
    visible.sort((a,b)=>a.distance-b.distance);
    let built=0,pending=false,credit=0;
    for(let i=0;i<Math.min(visible.length,policy.visible);i++) {
      const c=visible[i];
      if(visibleBytes+(c.bytes||0)>policy.bytes) continue;
      let b=resident.get(c);
      if(!b) {
        if(built>=2) {pending=true;continue;}
        // Put complete pieces at the end of the same buffer. Changing
        // the budget only changes the draw length, never the upload.
        const ends=[];
        b=localMesh(()=>{for(const part of c.parts) part();},data=>{
          ends.push(data.count);
          for(const part of c.finish) {
            part();
            ends.push(data.count);
          }
        });
        built++;
        c.bytes=b.bytes=b.data.count*20;
        if(visibleBytes+c.bytes>policy.bytes) continue;
        while(resident.size>=policy.resident || bytes+b.bytes>policy.bytes)
          remove(...resident.entries().next().value);
        b.ends=ends;
        upload(b);
        bytes+=b.bytes;
      }
      visibleBytes+=b.bytes;
      resident.delete(c);
      resident.set(c,b);
      const base=b.ends[0];
      credit+=base*bonus;
      b.count=base;
      if(credit>0) {
        for(const end of b.ends) {
          if(end-base>credit) break;
          b.count=end;
        }
        credit-=b.count-base;
      }
      draw(b);
    }
    while(resident.size>policy.resident || bytes>policy.bytes) {
      remove(...resident.entries().next().value);
    }
    return pending;
  }
  return Object.defineProperties(ornaments,{
    bytes:{get:()=>bytes}, cells:{get:()=>resident.size},
    clear:{value:()=>{for(const [c,b] of resident) remove(c,b);}}
  });
}

const normalCache=Object.freeze({range:90,visible:48,resident:72,bytes:24*1024*1024});
const largeCache=Object.freeze({range:103,visible:72,resident:112,bytes:40*1024*1024});
export function ornamentBudget(max=false) {return max?largeCache:normalCache;}

// Leave the back of each bead embedded in the surrounding frame.
// Close the returns on projecting ledges, corbels and rafter ends.
function bead(p,x,y,w,h,back,front,col) {
  const a=x-w/2,b=x+w/2,t=y+h;
  quad(p(a,y,front),p(b,y,front),p(b,t,front),p(a,t,front),col);
  if(w>h || w>.12 || front-back>.07) {
    quad(p(a,t,back),p(b,t,back),p(b,t,front),p(a,t,front),tint(col,1.09));
    quad(p(a,y,back),p(b,y,back),p(b,y,front),p(a,y,front),tint(col,.54));
  }
  if(w<=h || front-back>.07) for(const s of [a,b])
    quad(p(s,y,back),p(s,t,back),p(s,t,front),p(s,y,front),tint(col,.72));
}
function boss(p,x,y,z,r,col,n=8) {
  const rim=(i,k,d)=>p(x+r*k*Math.cos(i*TAU/n),y+r*k*Math.sin(i*TAU/n),z+r*d);
  for(let i=0;i<n;i++) tri(rim(i,1,0),rim(i+1,1,0),p(x,y,z+r*.48),col);
}
export function patera(p,x,y,z,r,col) {
  for(let i=0;i<8;i++) {
    const point=(a,k,t)=>p(x+r*k*Math.cos(a),y+r*k*Math.sin(a),z+t*r);
    const a=i*TAU/8,foot=point(a,.14,.07),tip=point(a,1,0),ridge=point(a,.63,.32);
    for(const s of [-1,1]) {
      const edge=point(a+s*.36,.65,.032);
      tri(foot,edge,ridge,tint(col,.78));tri(ridge,edge,tip,col);
    }
  }
  boss(p,x,y,z+r*.09,r*.24,col);
}

export function palaceWindow(p,u,v,foot,w,y,rise,rows,door,ornate,upper,clear=w,sashOffset=0) {
  if(!collecting) return;
  register(p(u,(y+v)/2,0),4,()=>{
    const r=w/2,top=y+rise;
    surface(16);
    // Ovolo and hollow beside the existing stepped architrave.
    for(const s of [-1,1]) {
      bead(p,u+s*(r+.165),v,.036,y-v,.205,.239,C.ivory);
      bead(p,u+s*(r+.086),v,.024,y-v,.202,.218,C.plinth);
    }
    if(rise) {
      const arc=(a,d,t)=>p(u+(r+d)*Math.cos(a),y+(rise+d)*Math.sin(a),t);
      for(let i=0;i<14;i++) {
        const a=i*Math.PI/14,b=(i+1)*Math.PI/14;
        quad(arc(a,.146,.215),arc(a,.165,.247),arc(b,.165,.247),arc(b,.146,.215),C.ivory);
        quad(arc(a,.165,.247),arc(a,.187,.216),arc(b,.187,.216),arc(b,.165,.247),C.stone);
        if(i%2) quad(arc(a-.009,.067,.216),arc(a+.009,.067,.216),
          arc(a+.009,.146,.216),arc(a-.009,.146,.216),C.plinth);
      }
    } else {
      bead(p,u,y+.188,w+.59,.034,.29,.358,C.ivory);
      if(ornate) patera(p,u,y+.454,.244,.133,C.ivory);
    }
    if(rise || !upper) patera(p,u,top+.245,.352,.123,C.stone);
    if(door) return;
    // Dark underside and paired corbels below the projecting sill.
    bead(p,u,v-.139,w+.54,.037,.28,.398,C.plinth);
    for(const s of [-1,1]) {
      const x=u+s*(r-.1);
      for(const [off,h,t,c] of [[-.35,.13,.175,C.stone],[-.22,.08,.283,C.ivory],[-.163,.035,.331,C.stone]])
        bead(p,x,v+off,.223,h,.033,t,c);
    }
    const frame=sashOffset?(a,b,d)=>p(a,b,d+sashOffset):p;
    bead(frame,u,foot,.056,y-foot,.109,.151,C.frame);
    for(const s of [-1,1]) bead(frame,u+s*clear/4,foot,.023,y-foot,.091,.122,C.frame);
    for(let i=1;i<rows;i++)
      bead(frame,u,foot+(y-foot)*i/rows,w,.029,.09,.123,C.frame);
    surface(18);
    for(const s of [-1,1]) for(const j of [.13,.76])
      bead(frame,u+s*(r-.046),foot+j*(y-foot),.034,.137,.108,.146,0x807251);
  },()=>{
    // Narrow struck beds across the jamb stones, mitred at the raised
    // outer fillet. A shaded joint and a catching edge share each cut.
    surface(16);
    const n=Math.max(2,Math.round((y-v)/.52));
    for(const s of [-1,1]) {
      const x=u+s*(w/2+.118);
      for(let j=1;j<n;j++) {
        const h=v+(y-v)*j/n;
        quad(p(x-.05,h-.009,.214),p(x+.05,h-.009,.214),
          p(x+.05,h,.218),p(x-.05,h,.218),tint(C.plinth,.72));
        quad(p(x-.05,h,.218),p(x+.05,h,.218),
          p(x+.05,h+.009,.213),p(x-.05,h+.009,.213),C.ivory);
      }
      if(!door) boss(p,u+s*(w/2-.10),v-.286,.176,.061,C.ivory);
    }
  });
}

export function cornice(p,width,count) {
  if(!collecting) return;
  for(let i=0;i<count;i++) {
    const pitch=width/count,u=((i+.5)/count-.5)*width;
    register(p(u,11.47,.38),pitch,()=>{
      surface(16);
      bead(p,u,11.275,.195,.19,.145,.335,C.ivory);
      bead(p,u,11.493,pitch,.042,.342,.412,C.ivory);
      bead(p,u,11.668,pitch,.029,.435,.483,C.stone);
      bead(p,u,11.721,pitch,.036,.455,.538,C.ivory);
      bead(p,u,11.256,.21,.042,.164,.313,C.stone);
      bead(p,u,11.417,.23,.042,.299,.367,C.ivory);
    },()=>{
      surface(16);
      // Small projecting drops beneath the dentil bed.
      for(const s of [-1,1]) bead(p,u+s*.059,11.365,.061,.052,.277,.339,C.stone);
    });
  }
}
export function capital(p,u) {
  if(!collecting) return;
  register(p(u,10.62,.35),1,()=>{
    surface(16);
    bead(p,u,10.51,.71,.051,.312,.41,C.stone);
    bead(p,u,10.739,.758,.039,.361,.427,C.ivory);
    for(const s of [-1,1]) patera(p,u+s*.279,10.688,.382,.064,C.stone);
    for(let k=-2;k<=2;k++) {
      const x=u+k*.093;
      tri(p(x-.041,10.54,.35),p(x+.041,10.54,.35),p(x,10.34,.362),C.stone);
      tri(p(x,10.34,.362),p(x,10.54,.401),p(x+.041,10.54,.35),C.ivory);
    }
  });
}

// Horizontal joints and small nails are laid out in leaf coordinates.
// The portal renderer supplies the same hinge matrix as for the oak.
export function leafDetail(span,court,terrace) {
  const p=(x,y,z)=>[x,y,z],u=span/2;
  surface(17);
  const panels=court?[[.22,.69],[1.17,.69],[2.12,1.32]]:
    terrace?[[.218,.762]]:[[.235,.704],[1.132,1.49]];
  const z=court?.071:terrace?.1:.071,w=court?span*.71:terrace?span-.39:span-.22;
  for(const [y,h] of panels) {
    for(const s of [-1,1]) bead(p,u+s*w/2,y+.053,.022,h-.106,z-.025,z,0x996440);
    for(const b of [y+.042,y+h-.064]) bead(p,u,b,w+.022,.022,z-.023,z,0x966342);
    if(court) patera(p,u,y+h/2,.06,Math.min(h*.19,.171),0x97603b);
  }
  surface(18);
  for(const h of [.31,1.51,terrace?2.85:court?3.23:2.47]) {
    const t=court?.045:terrace?.051:.046;
    bead(p,.063,h,.089,.118,t-.018,t,0x69513b);
    for(const j of [.026,.088]) boss(p,.063,h+j,t+.001,.012,0xc19758,6);
  }
}

// The folds stand proud of the sheet. Stop each run at the diagonal
// hip where the slope narrows, and give the ridge a short clearance.
export function seams(point,start,end,run,rise,halfRidge,hipStart=0) {
  if(!collecting) return;
  const half=(end-start)/2,mid=(start+end)/2;
  for(let i=Math.ceil(start/.59-.5);i*.59+.295<end-.05;i++) {
    const u=(i+.5)*.59;
    const fraction=(half-Math.abs(u-mid))/(half-halfRidge);
    const stop=Math.min(.994,hipStart+(1-hipStart)*fraction)-.004;
    if(stop<.02) continue;
    register(point(u,rise*stop/2,run*stop/2),Math.hypot(run,rise)*stop*.52+.2,()=>{
      surface(11);
      const q=(dx,t,h)=>point(u+dx,t*rise+h,t*run);
      for(const s of [-1,1]) quad(q(s*.024,0,.004),q(s*.024,stop,.004),
        q(0,stop,.064),q(0,0,.064),s<0?0x475456:0x879494);
    },()=>{
      surface(11);
      const q=(dx,t,h)=>point(u+dx,t*rise+h,t*run);
      quad(q(-.031,0,.006),q(0,0,.074),q(0,stop,.074),q(-.031,stop,.006),0x566465);
    });
  }
}

export function dormerTrim(pt) {
  register(pt(0,1,0),2,()=>{
    surface(16);
    patera(pt,0,1.965,.012,.139,C.ivory);
    for(const s of [-1,1]) {
      bead(pt,s*.788,.16,.053,1.42,.13,.182,C.ivory);
      bead(pt,s*.565,.16,.047,1.4,.04,.102,C.frame);
    }
    bead(pt,0,.005,1.93,.04,.181,.239,C.plinth);
    // Narrow fillet below the rake and a shadow at the mitre.
    for(const s of [-1,1]) {
      const edge=(x,h,d)=>pt(s*x,2.3-.5688*x+h,d);
      quad(edge(0,-.057,.071),edge(.902,-.057,.071),edge(.902,-.026,.092),edge(0,-.026,.092),C.stone);
      quad(edge(0,-.026,.092),edge(.902,-.026,.092),edge(.902,0,.106),edge(0,0,.106),C.ivory);
    }
  });
}

// The window frame follows the wall even on the short return. Leave
// the centre open, including any curtains or closed shutters behind it.
export function casement(p,w,h,frame,depth=.106) {
  register(p(0,h/2,0),Math.max(w,h)+.4,()=>{
    surface(52);
    for(const s of [-1,1]) {
      bead(p,s*(w/2+.039),-.041,.061,h+.109,depth-.065,depth+.018,frame);
      bead(p,s*(w/2+.085),-.061,.024,h+.155,.019,depth-.006,tint(frame,.69));
      for(const y of [.19,h-.23]) {
        surface(0);
        bead(p,s*(w/2+.056),y,.028,.097,depth+.009,depth+.039,0x45392d);
        surface(52);
      }
    }
    bead(p,0,h+.025,w+.254,.064,.025,depth+.06,frame);
    bead(p,0,-.054,w+.223,.042,.028,depth+.03,tint(frame,.81));
  },()=>{
    surface(52);
    bead(p,0,h+.089,w+.32,.032,depth+.015,depth+.092,tint(frame,1.12));
    for(const s of [-1,1]) {
      const x=s*(w/2+.039);
      bead(p,x,-.127,.081,.071,depth-.016,depth+.046,tint(frame,.83));
      boss(p,x,h+.054,depth+.061,.021,tint(frame,.64),6);
    }
  });
}
export function shutterStraps(p,w,h) {
  register(p(0,h/2,0),h,()=>{
    surface(52);
    for(const s of [-1,1]) bead(p,w*s*.41,.012,.035,h-.024,0,.012,0x554632);
    surface(0);
    for(const y of [h*.13+.042,h*.82+.042])
      for(const s of [-1,1]) boss(p,w*s*.36,y,.026,.019,0x302b24,6);
  });
}
export function thresholdTrim(p,w,h,depth,timber,barn=false) {
  register(p(0,h/2,0),Math.max(h,w),()=>{
    surface(52);
    for(const s of [-1,1]) {
      bead(p,s*(w/2+.032),.02,.054,h,.05,depth+.057,tint(timber,1.26));
      bead(p,s*(w/2+.079),.02,.027,h,.046,depth+.016,tint(timber,.7));
    }
    bead(p,0,h+.04,w+.31,.06,.095,depth+.104,timber);
    surface(0);
    const length=barn?w*.28:.26;
    for(const s of barn?[-1,1]:[-1]) for(const y of [.204,h-.245]) {
      const x=s*(w/2-length/2);
      bead(p,x,y,length,.052,depth-.018,depth+.01,0x39332b);
      for(const i of [-1,0,1]) boss(p,x+i*.37*length,y+.026,depth+.011,.014,0x766a51,6);
    }
  },()=>{
    surface(52);
    bead(p,0,h+.1,w+.41,.047,depth+.051,depth+.135,tint(timber,1.16));
    for(const s of [-1,1]) {
      const x=s*(w/2+.032);
      boss(p,x,h+.071,depth+.106,.026,0x48382c);
      bead(p,x,.04,.093,.19,depth+.022,depth+.073,tint(timber,.71));
    }
  });
}
export function villageRoof(p,w,d,h,rise,ridge,thickness,thatch,colour) {
  if(!collecting) return;
  // Rafter tails, rolled ridge joints and short, uneven sheaves at the drip.
  for(const s of [-1,1]) {
    const n=Math.ceil(w/.72);
    for(let i=0;i<n;i++) {
      const u=w*((i+.5)/n-.5);
      register(p(u,h,s*d/2),1,()=>{
        surface(52);
        const at=(x,y,z)=>p(u+x,h-thickness+y,s*(d/2+z));
        bead(at,0,-.104,.116,.133,-.73,-.067,0x735139);
        if(!thatch) return;
        surface(53);
        for(let j=0;j<9;j++) {
          const x=((j+.5)/9-.5)*w/n;
          const y=-.035-.081*Math.abs(Math.sin(i*37+j*5.4));
          tri(at(x-.036,thickness*.78,.006),at(x+.036,thickness*.78,.006),
            at(x+.022,y,.048),tint(colour,.64+.22*Math.sin(i+j)));
        }
      },()=>{
        surface(52);
        const at=(x,y,z)=>p(u+x,h-thickness+y,s*(d/2+z));
        bead(at,0,-.147,.087,.046,-.24,-.086,0x60422e);
      });
    }
  }
  const n=Math.max(1,Math.ceil(2*ridge/(thatch?.61:.38)));
  for(let i=0;i<n;i++) {
    const x=ridge*(2*(i+.5)/n-1);
    register(p(x,h+rise,0),1,()=>{
      surface(thatch?52:54);
      const radius=thatch?.262:.145;
      const q=(a,t)=>p(x+t,h+rise+radius*(Math.cos(a)-.33),radius*Math.sin(a));
      for(let j=-3;j<3;j++) quad(q(j*.52,-.022),q(j*.52,.022),q((j+1)*.52,.022),
        q((j+1)*.52,-.022),tint(colour,thatch?.54:.76));
    });
  }
}

// Recut the court archivolt in radial joints. The short return of
// each stone is visible in the oblique view beneath the balcony.
export function porchCarving(p) {
  register(p(0,3.76,1),4,()=>{
    surface(16);
    const arch=(a,r,z)=>p((1.525+r)*Math.cos(a),3.65+(1.20+r)*Math.sin(a),z);
    for(let i=0;i<19;i++) {
      if(i===9) continue;
      const a=i*Math.PI/19+.005,b=(i+1)*Math.PI/19-.005;
      quad(arch(a,.124,.372),arch(a,.19,.383),arch(b,.19,.383),arch(b,.124,.372),C.ivory);
      quad(arch(a,.19,.383),arch(a,.211,.356),arch(b,.211,.356),arch(b,.19,.383),C.stone);
      quad(arch(a,.1,.365),arch(a,.201,.376),arch(a-.009,.201,.376),arch(a-.009,.1,.365),C.plinth);
    }
    patera(p,0,5.047,.505,.133,C.ivory);
    // A small bead-and-reel band over the paired porch columns.
    for(let j=-13;j<=13;j++) {
      const x=j*.225;
      boss(p,x,5.674,1.945,.055,C.ivory);
      if(j<13) bead(p,x+.1125,5.651,.078,.046,1.933,1.974,C.stone);
    }
    for(const s of [-1,1]) for(const u of [2.025,2.66]) {
      for(const y of [4.857,5.036]) {
        const radius=y<5?.231:.244;
        const q=(i,h,r)=>p(s*u+r*Math.cos(i*TAU/20),y+h,1+r*Math.sin(i*TAU/20));
        for(let i=0;i<20;i++) {
          quad(q(i,-.021,radius-.018),q(i,0,radius),q(i+1,0,radius),q(i+1,-.021,radius-.018),C.stone);
          quad(q(i,0,radius),q(i,.021,radius-.011),q(i+1,.021,radius-.011),q(i+1,0,radius),C.ivory);
        }
      }
    }
  });
}

// The software scene is built once and has no proximity pass.
export function roomCell(point,radius,build){
  if(collecting)register(point,radius,()=>build(true));
  else build(false);
}
