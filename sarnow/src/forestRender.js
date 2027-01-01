import {woodlandCompute,sightPlanes,stemVisible} from './woodCompute.js';
import {branchFan,grassFan,rootFlare,branch,foldedLeaf} from './botany.js';
import {sideLimb,twigSpray,crownForks,treeWind,localMesh,quad,tri,ring,tint,surface,TAU} from './mesh.js';
import {spray} from './canopy.js';
import {spacing,sapling} from './woodland.js';
import {woodedPatch,valleyLimit,southLimit,eastLimit,northLimit} from './forestPlan.js';

// Dimensions at the median stem. Scale, turn and value are varied by
// instance, while the spacing of the branch tiers belongs to the species.
const trees={
  beech:   {h:22,r:5.3,base:7.2,w:.37,bark:0x79766a,leaf:0x516c34},
  oak:     {h:19,r:6.1,base:5.2,w:.43,bark:0x564737,leaf:0x647638},
  hornbeam:{h:15,r:3.7,base:4.6,w:.31,bark:0x706950,leaf:0x718541},
  alder:   {h:17,r:4.2,base:3.6,w:.32,bark:0x524235,leaf:0x475f36},
  birch:   {h:16,r:3.1,base:4.1,w:.21,bark:0xcac3af,leaf:0x87984c},
  fir:     {h:25,r:4.3,base:5.5,w:.35,bark:0x665340,leaf:0x36583c},
  spruce:  {h:26,r:3.8,base:3.5,w:.33,bark:0x665045,leaf:0x2d5038}
};
// Pack all broadleaves first so their distant silhouettes share a stride.
// Stools follow the conifers and are never counted as distant crowns.
const species=[...Object.keys(trees),'stump'];
const conifer=species.indexOf('fir');
const evergreen=name=>name==='fir'||name==='spruce';
const {cos,sin}=Math;
const step=([x,y,z],a,d,h)=>[x+d*cos(a),y+h,z+d*sin(a)];

// A taper aligned with the limb, including near-horizontal oak boughs.
// All of the forks survive the shedding of their own sprays in winter.
function limb(p,q,w,bark,tip=0) {
  const a=Math.atan2(q[2]-p[2],q[0]-p[0]);
  const t=Math.atan2(q[1]-p[1],Math.hypot(q[2]-p[2],q[0]-p[0]));
  function edge(point,r,i) {
    const angle=TAU*i/3;
    return step(step(point,a,-sin(t)*r*cos(angle),cos(t)*r*cos(angle)),a+TAU/4,r*sin(angle),0);
  }
  for(let i=0;i<3;i++) {
    const u=edge(p,w,i),v=edge(p,w,i+1);
    if(tip) {
      const end=edge(q,tip,i);
      tri(u,v,end,bark);
      tri(v,edge(q,tip,i+1),end,bark);
    } else tri(u,v,q,bark);
  }
}

function hazel() {
  const stool=[.86,-.34,-.36];
  for(let j=0;j<3;j++) {
    const a=j*2.4,tip=step(stool,a,.38+.095*j,2.2+.43*sin(a));
    limb(stool,tip,.052,0x675237);
    const fork=stool.map((v,k)=>v+.62*(tip[k]-v));
    limb(fork,step(tip,a+1.3,.43,-.26),.024,0x705c42);
    spray(...tip,1.35,1.67,tint(0x66803c,.89+.14*cos(a)),a,.42,3);
    spray(...fork,1.55,1.08,0x516938,a-1.3,.85,3);
  }
}

function deciduous(name,close) {
  const {h,r,base,w,bark,leaf}=trees[name];
  const oak=name==='oak', upright=name==='hornbeam'||name==='alder',birch=name==='birch';
  // Backlit gaps between lobes expose crossed sprays within the crown.
  for(let i=0;i<3;i++)
    spray(0,(h+base)/2,0,r*1.54,h-base+1,tint(leaf,.86+.06*i),i*2.1,.24*sin(i));
  if(close) limb([0,base,0],[.38,h-1,0],w*.8,bark);
  if(close)crownForks(name,[0,base,0],[.38,h-1,0],r,h,w,birch?0x624e41:bark,true);
  for(let j=0;j<9;j+=close?1:2) {
    if(close && (j===3 || j===7)) continue;
    const a=j*2.4+.19*cos(4*j),f=j/9;
    const spread=r*(.71+.08*sin(j*3.8))*Math.sqrt(1-.95*f*f);
    const rise=(h-base)*((upright?.36:oak?.19:.24)+.055*sin(a));
    const y=f*(h-base)*.64;
    const start=[close?.38*y/(h-1-base):0,base+y,0];
    const end=step(start,a,spread,rise);
    const width=r*(.87+.115*cos(j*3.1)),height=width*(upright?1.52:oak?.76:1.1);
    const tone=tint(leaf,.84+f*.29+.075*cos(3*a));
    spray(...end,width,height,tone,a+1.35,.54*sin(a));
    if(!close) {
      // Crossed triangular limbs retain a legible bare crown at 300 m.
      for(const t of [a,a+1.57]) tri(step(start,t,-.16,0),step(start,t,.16,0),end,bark);
      if(j===8) continue; // The leader needs no secondary fork.
      const joint=start.map((v,k)=>v+.55*(end[k]-v));
      tri(step(joint,a,.069,0),step(joint,a,-.069,0),
        step(end,a+1.2,r*.39,birch?-1.4:1.8),bark);
      continue;
    }
    // Oak forks out low in crooked elbows. Beech rises then levels out,
    // while hornbeam sends up a narrow fan of steep ascending branches.
    const bend=step(start,a+(oak?.46:.19)*cos(4*j),spread*.48,rise*(oak?.23:.66));
    const radius=w*(.56-.34*f);
    limb(start,bend,radius,bark,radius*.58);
    limb(bend,end,radius*.64,bark);
    const wood=birch?0x624e41:bark;
    twigSpray(name,end,a,r*(.37+.09*sin(a)),radius*.36,wood);
    if(!oak && j<3) {
      const joint=bend.map((v,k)=>v+.61*(end[k]-v));
      const tip=step(end,a+.41,spread*.32,rise*.24);
      limb(joint,tip,.23*radius,bark);
      limb(joint,step(tip,a-.62,.54,.46),.15*radius,bark);
      spray(...tip,width*.52,height*.46,tint(tone,1.07),a-.37,.72);
    }
    for(const side of [-1,1]) {
      const angle=a+side*1.04;
      const fork=step(end,angle,width*.26,height*(birch?-.34:side>0?.26:-.14));
      const joint=j<2 && side===(j%2?1:-1)
        ?sideLimb(name,bend,fork,.32*radius,wood,angle)
        :null;
      if(!joint)limb(bend,fork,.29*radius,bark);
      if(j<4) twigSpray(name,fork,angle,r*.29,radius*.23,wood);
      if(birch) twigSpray(name,bend.map((v,i)=>v+.78*(fork[i]-v)),angle+.61,r*.46,radius*.18,wood);
      const lateral=joint || bend.map((v,k)=>v+.71*(fork[k]-v));
      const sprayTip=step(fork,angle-.53*side,.7,.79);
      limb(lateral,sprayTip,.13*radius,bark);
      spray(...fork,width*.85,height*.78,tint(tone,1+.09*side),angle,side*.96);
    }
  }
  if(close && oak) treeWind('hazel',0,2.4,hazel);
}

function whorls(name,close) {
  const {h,r,base,bark,leaf}=trees[name],spruce=name==='spruce';
  // The spreading lower whorls have exposed wood beside the trunk.
  // Each storey turns independently and narrows towards the leader.
  const count=close?(spruce?8:7):5;
  for(let i=0;i<count;i++) {
    const f=i/count,y=base+(h-base)*f,a=i*2.17;
    const span=r*(1-(spruce?.96:.88)*f),tone=tint(leaf,.8+.42*f);
    spray(0,y+1.35,0,span*1.92,close?5.1:7.5,tone,a,.16,1);
    if(!close) {
      spray(0,y+1.28,0,span*1.85,7.25,tone,a+1.56,-.21,1);
      continue;
    }
    const arms=i===count-1?2:3-i%2;
    for(let j=0;j<arms;j++) {
      const angle=a+j*TAU/arms+.14*sin(i+j);
      const start=[0,y+.29*cos(angle),0];
      const tip=step(start,angle,span*(.87+.09*sin(i+3*j)),spruce?f*1.26-.8:.18+f*.84);
      if(i<3) limb(start,tip,.108-.064*f,bark);
      else tri(step(start,angle+1.57,.08,0),step(start,angle+1.57,-.08,0),tip,bark);
      const centre=step(start,angle,span*.59,spruce?-.47+f*.89:.35+f*.72);
      spray(...centre,span*1.19,span*.43+1.1,tint(tone,1+.12*cos(angle)),angle,spruce?.93:j%2?.49:-.64,1);
      if(i<3) spray(...tip,span*.64,span*.53,tint(tone,1.12),angle+1.47,1.11,1);
    }
  }
}

// Uneven buttress fluting merges the roots into the stem. A single
// continuous surface avoids a second cylinder through the root collar.
function buttress(w,top,tip,bark,name) {
  const n=evergreen(name)?6:8,oak=name==='oak',flute=oak?.65:name==='hornbeam'?.49:.34;
  const section=(i,y,r,shift=0)=>step([shift,y,0],i*TAU/n,r,0);
  for(let i=0;i<n;i++) {
    const foot=k=>section(k,-2.25,w*(1.26+flute*(k%2)));
    const waist=k=>section(k,.23+.12*sin(2*k*TAU/n),w*(1.1+flute*(k%2)));
    const neck=k=>section(k,1.33+.27*cos(2*k*TAU/n),w*(1+.043*(k%2)),w*.086);
    const shade=tint(bark,.81+.1*cos(i*TAU/5));
    quad(foot(i),foot(i+1),waist(i+1),waist(i),shade);
    quad(waist(i),waist(i+1),neck(i+1),neck(i),tint(bark,.92+.07*sin(i)));
    quad(neck(i),neck(i+1),section(i+1,top,tip),section(i,top,tip),bark);
    if(i%2) {
      const root=step([0,0,0],i*TAU/n,w*(2.65+.68*cos(i)),-.23);
      tri(waist(i),foot(i-1),root,shade);
      tri(waist(i),root,foot(i+1),shade);
    }
  }
}

function understorey(name) {
  const wet=name==='alder',count=evergreen(name)?3:wet?6:name==='hornbeam'?5:4;
  treeWind('fern',0,1,()=>{
    for(let j=0;j<count;j++) {
      const a=j*2.41+.23*count,d=.82+.68*(1+sin(3.6*j+count));
      const h=(wet?1.04:.76)+.26*sin(4*j),p=[d*cos(a),h*.31,d*sin(a)];
      const green=tint(evergreen(name)?0x567138:wet?0x637646:0x668138,.9+.16*cos(a));
      spray(...p,h*1.42,h*1.36,green,a+.27,.58,3);
      spray(...p,h*1.36,h*1.29,tint(green,.93),a+1.84,-.39,3);
    }
  });
}

function stool() {
  surface(39);
  ring(0,-.85,0,.49,1.24,.32,0x574533,7);
  ring(0,.39,0,.29,.012,.29,0xb18a56,7);
  ring(0,.403,0,.16,.006,.16,0x98734c,6);
  for(let i=0;i<4;i++) {
    const a=i*2.4;
    limb(step([0,.18,0],a,.23,0),step([0,-.13,0],a,.76,0),.16,0x574533);
  }
}

function tree(name,close) {
  const {h,w,base,bark}=trees[name];
  surface(39);
  const top=evergreen(name)?h:close?base+.32:h*.9;
  if(close) {
    buttress(w,top,evergreen(name)?.06:w*.72,bark,name);
    if(name==='alder') {
      for(let k=0;k<5;k++){
        const a=k*2.4;
        const heel=step([0,0,0],a,.6,.34);
        limb([0,1+.17*cos(a),0],heel,.125,bark,.092);
        limb(heel,step(heel,a+.24,.38,-.7),.092,bark,.056);
      }
    }
    understorey(name);
  } else ring(0,-2.25,0,w,top+2.25,.06,bark,3);
  if(evergreen(name)) whorls(name,close);
  else deciduous(name,close);
}

// A second, small instance stream follows the rider. Use the same
// rotation and scale as the parent stand, including its trunk lean.
export function woodlandDetail(name,fine=false) {
  if(name==='stump') {
    surface(39);
    for(let i=0;i<(fine?6:4);i++){
      const a=i*2.4+(fine?.4:0);
      if(fine) {
        const p=step([0,.42,0],a,.27,0);
        tri(p,step(p,a+.2,.03,.045),step(p,a+2,.04,0),0xcba16a);
      } else {
        const p=step([0,.024,0],a,.38,0);
        limb(p,step(p,a+.4,.54,-.031),.046,0x715335);
      }
    }
    return;
  }
  const {base,h,w,r,bark}=trees[name],fir=evergreen(name);
  if(fine) {
    // The extra boughs occupy the spaces between the coarser crown fans.
    // Both layers use the same lean, wind response and leaf-fall date.
    treeWind(name,0,h,()=>{
      for(let i=0;i<5;i++) {
        const y=base+.57+i*1.32,a=i*2.4-.15;
        const root=[fir?0:.38*(y-base)/(h-1-base),y,0];
        const elbow=step(root,a,r*.24,fir?-.13:.45);
        const knee=step(elbow,a+.4*cos(i),r*.26,fir?-.17:.13);
        const tip=step(knee,a-.31,r*.17,fir?.14:name==='hornbeam'?1.21:.48);
        surface(39);
        branch([root,elbow,knee,tip],[w*.19,w*.14,w*.09,w*.038],a,bark);
        for(const side of [-1,1]) {
          const b=a+side*1.16,p=step(knee,b,.51,.19*side);
          branch([knee,p],[w*.053,0],b,bark);
          spray(...p,.93,fir?.43:.88,tint(trees[name].leaf,1+.096*side),b,fir?1.28:.8*side,fir?1:0);
        }
        branchFan(name,tip,a,.71);
      }
    });
    // A ring of wood chips and fallen leaves hugs the root collar. Ground
    // litter uses a permanent material, independent of the active canopy.
    surface(39);
    for(let i=0;i<19;i++) {
      const a=i*2.4+.48*sin(i),d=w+.13+.46*(1+cos(i*1.7));
      const p=[d*cos(a),.012+.017*sin(i),d*sin(a)];
      if(i%4===0) {
        const elbow=step(p,a+1.46,.16,.027);
        branch([p,elbow,step(elbow,a+1.8,.19,-.049)],[.018,.012,0],a+1.46,bark);
      } else foldedLeaf(p,a+cos(i*2),.11+.046*sin(i*3.3),fir?.09:.33,-.12,tint(0x886138,.89+.19*cos(i)));
    }
    return;
  }
  treeWind(name,0,h,()=>{
    rootFlare(w,bark);
    surface(39);
    if(name==='birch') for(let j=0;j<16;j++) {
      const a=j*2.42,y=.58+.21*j,radius=w*(1.14-.1*y);
      const p=[0,y,0];
      tri(step(p,a-.56,radius,.06),step(p,a,radius+.012,-.03),step(p,a+.39,radius,.04),0x4f4a3e);
    }
    for(let i=0;i<(fir?4:3);i++) {
      const a=1.17+i*2.4,y=base+.78*i;
      const root=[fir?0:.38*(y-base)/(h-1-base),y,0];
      const elbow=step(root,a,.32*r,fir?-.24:name==='oak'?.13:.54);
      const tip=step(elbow,a+.49*cos(i*4),.36*r,fir?.08:name==='hornbeam'?1.6:.72);
      limb(root,elbow,w*.24,bark,w*.13);
      limb(elbow,tip,w*.13,bark,.026);
      branchFan(name,tip,a,.95);
    }
  });
  for(let i=0;i<3;i++) {
    const a=i*2.4+base,d=.71+i*.37;
    grassFan(d*cos(a),-.02,d*sin(a),137+i*489);
  }
}

// At the horizon a single crossed silhouette stands for four trees.
// Retain the distinction between broadleaves and the evergreen spires.
function distant(fir) {
  if(fir) {
    for(let i=0;i<4;i++) spray(0,8+4*i,0,17-3.35*i,12,tint(0x36583c,.85+.09*i),i*2.2,.12,1);
  } else {
    // Leaf cards disappear completely after shedding. Keep two offset
    // trunks and their outer forks in the existing four-stem batch.
    surface(39);
    for(const s of [-1,1]){
      const p=[s*3.6,0,s*1.9],tip=[s*4.5,16+s*1.8,s*2.6];
      const axis=t=>p.map((v,k)=>v+(tip[k]-v)*t);
      const a=s*1.17;
      tri(step(p,a,.53,-2),step(p,a,-.53,-2),tip,0x594d41);
      for(const j of [-1,1]){
        const q=axis(.44+.09*j);
        tri(step(q,a+1.57,.29,0),step(q,a+1.57,-.29,0),step(q,a,j*4,5.7),0x504739);
      }
    }
    for(let i=0;i<2;i++) spray(0,11,0,20,18,tint(0x587039,.86+.18*i),i*TAU/4,.2*sin(i));
  }
}

const cells=16,size=cells*spacing;
const cell=x=>Math.floor(x/size);
// The station and estate now span more than 100 rows. A collision
// between keys here used to move an entire stand to a different valley.
const id=(i,j)=>i*256+j;

// Stagger changes over individual stems, keeping the same distribution
// in either direction. Shuffle groups of four so the distant silhouettes
// are still the original every-fourth tree, at exactly the same position.
function stagger(points,seed) {
  const groups=Math.floor(points.length/16);
  for(let i=groups-1;i>0;i--) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const j=seed%(i+1);
    for(let k=0;k<16;k++) {
      const a=i*16+k,b=j*16+k,t=points[a];
      points[a]=points[b];
      points[b]=t;
    }
  }
}
function fraction(d,from,to) {
  const t=Math.max(0,Math.min(1,(to-d)/(to-from)));
  return t*t*(3-2*t);
}

export function forestRender(gl,upload,terrain,invalidate=()=>{},commands=gl) {
  function model(build) {
    const block=localMesh(build);
    upload(block);
    block.used=0;
    gl.enableVertexAttribArray(3);
    gl.vertexAttribDivisor(3,1);
    return block;
  }
  const models=[],streams=[];
  function load(k) {
    if(models[k]) return;
    const name=species[k];
    models[k]=name==='stump'?[model(stool)]:[true,false].map(close=>
      model(()=>treeWind(name,0,trees[name].h,()=>tree(name,close))));
    streams.push(...models[k]);
  }
  // Reserve the wet-ground trees, birches and cut stools for their first
  // patch. Occupied stands alone pay for these additional models.
  for(const k of [0,1,2,conifer]) load(k);
  const far=[false,true].map(fir=>model(()=>distant(fir)));
  streams.push(...far);
  const woods=new Map();
  // Include negative lookups in the same 35 × 35 working set as resident
  // stands. At 16² trees plus padding, at most 4,432 bytes of stems per
  // patch on each of CPU and GPU. Avoid indexing the entire region on load.
  function patch(i,j) {
    const x=(i+.5)*size,z=(j+.5)*size;
    if(z>valleyLimit+size || z< -eastLimit-size || x< -northLimit-size || x>southLimit+610) return;
    const key=id(i,j);
    let p=woods.get(key);
    if(!p) {
      const empty=!woodedPatch(x,z,size/Math.SQRT2);
      p={i,j,x,z,empty};
      woods.set(key,p);
    }
    return p.empty?null:p;
  }
  let revision=0;
  const compute=woodlandCompute(invalidate);
  gl.canvas?.addEventListener?.('webglcontextlost',compute.close,{once:true});
  function plant(p) {
    const stems={beech:[],oak:[],hornbeam:[],alder:[],birch:[],fir:[],spruce:[],stump:[]};
    for(let a=0;a<cells;a++) for(let b=0;b<cells;b++) {
      const t=sapling(p.i*cells+a,p.j*cells+b);
      if(t) stems[t.species].push(t.x,terrain(t.x,t.z),t.z,-t.scale);
    }
    p.counts=species.map(name=>stems[name].length/4);
    // Pad each group to four so the distant crowns can be read with
    // one 64-byte stride across all deciduous species.
    p.broad=0;
    for(const [k,name] of species.entries()) {
      stagger(stems[name],id(p.i,p.j)+1895*k);
      if(k<conifer) p.broad+=Math.ceil(p.counts[k]/4);
      if(p.counts[k]) load(k);
    }
    p.spire=Math.ceil(stems.fir.length/16)+Math.ceil(stems.spruce.length/16);
    const length=16*(p.broad+p.spire)+stems.stump.length;
    if(!length) return;
    const data=new Float32Array(length);
    let offset=0;
    for(const name of species) {
      data.set(stems[name],offset);
      offset+=16*Math.ceil(stems[name].length/16);
    }
    p.stems=data;
    revision++;
    p.buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,p.buffer);
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  }

  // Warm a full circle as well as the next several seconds of a gallop.
  // Turns never replace the queue. On a map jump, visible gaps after the
  // close ring take precedence and are filled even if the camera stops.
  let patches=[],queue=[],cursor=0,scheduled=false,lastI,lastJ;
  let dirty=false,lastRedraw=0;
  function schedule() {
    if(scheduled || cursor>=queue.length) return;
    scheduled=true;
    if(globalThis.requestIdleCallback) requestIdleCallback(fill,{timeout:40});
    else setTimeout(fill,8);
  }
  function fill(deadline) {
    scheduled=false;
    if(gl.isContextLost?.()) return;
    const end=performance.now()+1.6;
    do {
      if(cursor>=queue.length) break;
      const p=queue[cursor++];
      if(p.counts) continue;
      plant(p);
      if(p.wanted && p.buffer) dirty=true;
    } while(performance.now()<end && (!deadline || deadline.timeRemaining()>.5));
    // Coalesce redraws on static views. A normal ride is already drawing.
    const now=performance.now();
    if(dirty && (now-lastRedraw>=50 || !queue[cursor]?.wanted)) {
      dirty=false;
      lastRedraw=now;
      invalidate();
    }
    schedule();
  }
  function refresh(x,z) {
    const a=cell(x),b=cell(z);
    if(a===lastI && b===lastJ) return;
    lastI=a; lastJ=b; revision++;
    dirty=false;
    for(const [key,p] of woods) if(Math.abs(p.i-a)>17 || Math.abs(p.j-b)>17) {
      if(p.buffer) gl.deleteBuffer(p.buffer);
      p.counts=p.buffer=p.stems=null;
      woods.delete(key);
    }
    patches=[];
    for(let i=a-15;i<=a+15;i++) for(let j=b-15;j<=b+15;j++) {
      const p=patch(i,j);
      if(!p) continue;
      p.order=(p.x-x)**2+(p.z-z)**2;
      if(p.order>1680**2) continue;
      p.y??=terrain(p.x,p.z)+12;
      p.wanted=false;
      patches.push(p);
    }
    patches.sort((p,q)=>p.order-q.order);
    queue=patches.filter(p=>!p.counts);
    cursor=0;
  }

  function instances(model,offset,count,step=1) {
    gl.bindVertexArray(model.vao);
    gl.vertexAttribPointer(3,4,gl.FLOAT,false,16*step,16*offset);
    commands.drawArraysInstanced(gl.TRIANGLES,0,model.count,count);
  }
  function draw(p,d,shadow) {
    const close=shadow?fraction(d,110,160):fraction(d,180,280);
    const full=fraction(d,520,720),horizon=fraction(d,1340,1520);
    gl.bindBuffer(gl.ARRAY_BUFFER,p.buffer);
    if(!full) {
      const broad=Math.round(p.broad*horizon),fir=Math.round(p.spire*horizon);
      if(broad) instances(far[0],0,broad,4);
      if(fir) instances(far[1],4*p.broad,fir,4);
      return;
    }
    let offset=0;
    for(let k=0;k<species.length;k++) {
      const n=p.counts[k];
      if(!n) continue;
      const near=Math.round(n*close),medium=Math.round(n*full);
      const first=Math.ceil(medium/4),end=Math.ceil(n/4);
      if(near) instances(models[k][0],offset,near);
      if(species[k]==='stump') break;
      if(medium>near) instances(models[k][1],offset+near,medium-near);
      if(end>first) instances(far[+(k>=conifer)],offset+4*first,end-first,4);
      offset+=4*end;
    }
  }

  // Compact all patches into reusable instance streams. The stem order,
  // tilt and staggered silhouette changes are identical to the static path.
  // At most two calls per present species plus two shared distant crowns.
  function emit(model,data,start,n,stride,planes,mask,offset) {
    if(!n) return;
    const required=(model.used+n)*4;
    if(!model.list || model.list.length<required) {
      const next=new Float32Array(2**Math.ceil(Math.log2(Math.max(4096,required))));
      if(model.list) next.set(model.list);
      model.list=next;
    }
    const list=model.list;
    let k=model.used*4;
    for(let i=start;i<start+n*stride;i+=stride) {
      const j=i*4;
      if(planes && (offset!==undefined ? !mask[offset+i] : !stemVisible(planes,data,j))) continue;
      list[k++]=data[j]; list[k++]=data[j+1]; list[k++]=data[j+2]; list[k++]=data[j+3];
    }
    model.used=k/4;
  }
  function collect(p,d,planes,cache) {
    const close=fraction(d,180,280),full=fraction(d,520,720);
    const data=p.stems,base=cache?.offsets.get(p);
    if(!full) {
      const f=fraction(d,1340,1520);
      emit(far[0],data,0,Math.round(p.broad*f),4);
      emit(far[1],data,p.broad*4,Math.round(p.spire*f),4);
      return;
    }
    let offset=0;
    for(let k=0;k<species.length;k++) {
      const n=p.counts[k];
      if(!n) continue;
      const near=Math.round(n*close),medium=Math.round(n*full);
      if(species[k]==='stump') {
        emit(models[k][0],data,offset,near,1,planes,cache?.mask,base);
        break;
      }
      const first=Math.ceil(medium/4),end=Math.ceil(n/4);
      emit(models[k][0],data,offset,near,1,planes,cache?.mask,base);
      emit(models[k][1],data,offset+near,medium-near,1,planes,cache?.mask,base);
      emit(far[+(k>=conifer)],data,offset+4*first,end-first,4);
      offset+=4*end;
    }
  }
  let previous,previousRevision=-1;
  function flush(update) {
    for(const m of streams) {
      if(!m.used) continue;
      m.stream??=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,m.stream);
      if(update) {
        if(m.allocated!==m.list.byteLength) {
          m.allocated=m.list.byteLength;
          gl.bufferData(gl.ARRAY_BUFFER,m.allocated,gl.DYNAMIC_DRAW);
        }
        gl.bufferSubData(gl.ARRAY_BUFFER,0,m.list,0,4*m.used);
      }
      instances(m,0,m.used);
    }
  }
  function render(x,z,visible,view) {
    if(!visible) {
      // A shadow map is cached. Complete its small local ring immediately,
      // without recentering or evicting the rider's wider working set.
      const a=cell(x),b=cell(z);
      if(lastI===undefined || Math.abs(a-lastI)>14 || Math.abs(b-lastJ)>14) refresh(x,z);
      for(let i=a-3;i<=a+3;i++) for(let j=b-3;j<=b+3;j++) {
        const p=patch(i,j);
        if(!p) continue;
        const d=Math.hypot(p.x-x,p.z-z);
        if(d>300) continue;
        if(!p.counts) plant(p);
        if(p.buffer) draw(p,d,true);
      }
      return;
    }
    refresh(x,z);
    const planes=view && sightPlanes(view);
    if(planes) {
      if(previousRevision===revision && previous && planes.every((v,i)=>v===previous[i])) {
        flush(false);
        return;
      }
      for(const m of streams) m.used=0;
    }
    const cache=planes && compute.classify(planes,patches,revision);
    let changed=false;
    for(const p of patches) {
      const d=Math.hypot(p.x-x,p.z-z);
      if(d>=1520 || !visible(p)) continue;
      if(!p.counts && d<200) plant(p);
      if(!p.counts) {
        if(!p.wanted) { p.wanted=true; changed=true; }
      } else if(p.buffer) {
        if(planes) collect(p,d,planes,cache);
        else draw(p,d,false);
      }
    }
    if(changed) {
      queue=queue.slice(cursor).sort((p,q)=>Number(q.wanted)-Number(p.wanted));
      cursor=0;
    }
    if(planes) {
      flush(true);
      previous=planes;
      previousRevision=revision;
    }
    schedule();
  }
  // Reuse resident stem buffers only. Medium crowns keep the full stand
  // at its surveyed positions without touching the main view's instance lists.
  render.reflect=(x,z,seen)=>{
    for(const p of patches) {
      if(Math.abs(p.x-x)>158 || Math.abs(p.z-z)>158 || !p.buffer) continue;
      if(seen({l:p.x-67,r:p.x+67,n:p.z-67,f:p.z+67,b:p.y-96,t:p.y+96}))
        draw(p,300,false);
    }
  };
  return Object.defineProperty(render,'compute',{get:()=>compute.status});
}
