import {sapling,spacing} from './woodland.js';
// Keep the surveyed planting positions. Only the little terminal shoots
// and the sward are instanced, using the landscape shader's stem transform.
import {localMesh,treeWind,tri,quad,tint,surface,randomStream,TAU} from './mesh.js';
import {grassWind,flowerWind} from './herbs.js';
import {spray} from './canopy.js';

const cells=new Map(),cell=x=>Math.floor(x/12);
const key=(i,j)=>i*65536+j;
export function clearPlants(){ cells.clear(); }
function plant(name,x,y,z,size) {
  const id=key(cell(x),cell(z));
  let patch=cells.get(id);
  if(!patch) cells.set(id,patch=new Map());
  let points=patch.get(name);
  if(!points) patch.set(name,points=[]);
  points.push(x,y,z,size);
}
export function sward(x,y,z,h) {
  if(h<.11) plant('lawn',x,y,z,h/.075);
  else plant('grass',x,y,z,Math.min(1.65,h/.29));
}
export function shoot(kind,p,h) {
  plant(kind,...p,Math.min(1.38,h/15));
}

const {sin,cos}=Math;
const step=([x,y,z],a,r,h)=>[x+r*cos(a),y+h,z+r*sin(a)];
export function boxSprig(x,y,z,size=1) {plant('box',x,y,z,size);}
export function bush(x,y,z,h) {plant('bush',x,y,z,Math.min(h,1.8));}
export function flowers(x,y,z,h,kind) {
  plant(['daisy','cornflower','buttercup'][kind%3],x,y,z,h);
}

// Box leaves occur in opposite pairs, with the next pair at right angles.
// The uncut sprays of deciduous shrubs have longer arching internodes.
function leafyShoot(clipped) {
  const rand=randomStream(clipped?714:913);
  const root=[0,clipped?-.065:0,0];
  for(let j=0;j<(clipped?3:6);j++) {
    const a=2.4*j,r=(clipped?.115:.51)*(.48+rand()*.6);
    const h=(clipped?.14:1.13)*(.54+.48*rand());
    const point=t=>step(root,a,r*t*t,h*t*(1.37-.37*t));
    let p=root;
    for(let i=1;i<=4;i++) {
      const t=i/4,q=point(t),width=(clipped?.004:.019)*(1.23-t);
      surface(clipped?34:39);
      tri(step(p,a+1.57,width,0),step(p,a+1.57,-width,0),q,0x56472e);
      surface(clipped?34:72+j%5);
      for(const s of [-1,1]) {
        const angle=a+i*1.57+.3*rand()+(s===1?0:Math.PI);
        const size=(clipped?.043:.147)*(.71+.46*rand());
        const tip=step(q,angle,size,size*(.7*t-.24));
        const centre=step(q,angle,.55*size,.34*size*t);
        const c=tint(clipped?0x68863f:0x637b36,.58+.64*t+.21*rand());
        for(const side of [-1,1]) {
          const edge=step(centre,angle+side*1.57,size*.37,-.11*size);
          tri(q,edge,tip,tint(c,.65),tint(c,1+.17*side),tint(c,1.23));
        }
      }
      p=q;
    }
  }
}

// Several stems grow from one crown. The calyx, ray florets and raised
// disc share a seasonal tag so bare stalks do not outlast the flowers.
function flowerClump(kind) {
  const blue=kind==='cornflower',gold=kind==='buttercup';
  const colour=blue?0x6274d5:gold?0xffc629:0xfff8dd;
  const rays=blue?8:gold?5:11;
  flowerWind(blue?93:92,0);
  for(let j=0;j<4;j++) {
    const a=j*2.4,d=.08+.046*j,h=(gold?.39:blue?.62:.5)*(.74+.12*j);
    const root=step([0,-.04,0],a,d*.37,0),head=step(root,a,d,h);
    for(const t of [a,a+1.57]) tri(step(root,t,-.007,0),step(root,t,.007,0),head,0x435929,0x67853d,0x98a555);
    for(let k=1;k<=3;k++) {
      const u=k*.19,p=step(root,a,d*u,h*u),t=a+k*2.4;
      tri(p,step(p,t+.36,.073,.04),step(p,t,.134,.055),0x466128,0x779341,0x99af52);
    }
    const r=gold?.031:.043;
    const petal=(t,w,l,y)=>step(step(head,t,r*l,r*(y+.25*l*sin(t+a))),t+1.57,r*w,0);
    for(let k=0;k<rays;k++) {
      const t=a+k*TAU/rays,w=gold?.48:blue?.28:.2;
      const l=petal(t,-w,.79,.08),b=petal(t,w,.79,.08);
      tri(head,l,b,tint(colour,.69),colour,colour);
      tri(l,b,petal(t,0,1.05,blue?.5:gold?.38:.03),colour);
      tri(petal(t,0,.32,.12),petal(t+TAU/rays,0,.32,.12),step(head,0,0,.011),
        blue?0x353368:0xcd7915,blue?0x433d79:0xe6a21f,blue?0x8984cb:0xffda47);
    }
  }
}

// Two narrowing sections and a free tip. The dark basal sheaths are
// interspersed with folded rosettes and a few ripening panicles.
export function grassFan(x=0,y=0,z=0,seed=1832,mown=false) {
  const rand=randomStream(seed),root=[x,y,z];
  grassWind(3,y);
  for(let i=0;i<(mown?13:16);i++) {
    const a=i*2.4+rand()*.6,h=(mown?.21:1)*(.14+.23*rand()),r=(mown?.27:1)*(.04+.25*rand());
    const base=step(root,a,.15*rand(),mown?-.009:-.035);
    const col=tint(0x839143,.71+.38*rand()),w=.004+.007*rand();
    const edge=(t,s)=>step(step(base,a,r*t*t,h*t*(1.58-.58*t)),a+1.57,s*w*(1-.72*t),0);
    const l=edge(.47,-1),b=edge(.47,1),u=edge(.79,-1),v=edge(.79,1);
    quad(edge(0,-1),edge(0,1),b,l,tint(col,.68));
    tri(l,b,u,col);tri(u,b,v,col,col,tint(col,1.19));
    tri(u,v,edge(1,0),col,col,tint(col,1.38));
  }
  // Outlying blades spread the tussock over the soil between crowns.
  for(let j=0;j<26;j++) {
    const a=j*2.4,b=step(root,a,(mown?.31:.38)*Math.sqrt(rand()),-.024);
    const t=a+.78*rand(),h=(mown?.091:.31)*(.44+.65*rand());
    tri(step(b,t+1.57,.014,0),step(b,t+1.57,-.014,0),step(b,t,h*.66,h),
      0x415027,0x647735,j%3?0x9da953:0xbcb567);
  }
  if(mown) return;
  grassWind(72,y);
  for(let j=0;j<6;j++) {
    const a=j*2.4,d=.08+.12*rand(),p=step(root,a,d*.54,.083);
    const tip=step(root,a,d,.067+.07*rand());
    for(const s of [-1,1]) tri(root,step(p,a+s*1.57,.034,-.019),tip,
      0x394a20,s<0?0x647933:0x799042,0x97a85c);
  }
  const head=step(root,1.75,.12,.39);
  tri([x-.006,y,z],[x+.006,y,z],head,0x586c27,0x586c27,0xb09e55);
  for(let j=0;j<5;j++) {
    const p=step(head,1.75,j*.006,j*.022);
    tri(p,step(p,j*2.4,.043-.005*j,.048),step(p,1.75,.009,.047),0x938337,0xd8c486,0xc3ad60);
  }
}

// A crooked extension with a three-sided taper. Fine laterals remain
// when their terminal leaf sprays drop in autumn.
export function branchFan(name,root=[0,0,0],angle=0,scale=1,threshold=94) {
  const fir=name==='fir'||name==='spruce',pendant=name==='willow'||name==='pollard';
  const oak=name==='oak',bark=oak?0x554231:0x65543f;
  const green=fir?0x385b3f:pendant?0x85964f:oak?0x5c7032:0x617b39;
  surface(39);
  for(let j=0;j<3;j++) {
    const a=angle+j*2.31,r=scale*(.75+.19*cos(4*j));
    const rise=pendant?-1.32:fir?-.24:oak?.38:name==='hornbeam'?.97:.65;
    const mid=step(root,a,r*.57,r*rise*.35);
    const end=step(mid,a+.42*sin(j+1),r*.58,r*rise*.65);
    const edge=(p,i,w)=>step(p,a+1.57,scale*w*cos(i*TAU/3),scale*w*sin(i*TAU/3));
    for(let i=0;i<3;i++) {
      const l=edge(mid,i,.017),b=edge(mid,i+1,.017);
      quad(edge(root,i,.033),edge(root,i+1,.033),b,l,bark);
      tri(l,b,end,bark);
    }
    for(const s of [-1,1]) {
      const t=a+s*.92,tip=step(mid,t,r*.6,r*rise*(s>0?.42:.83));
      for(const u of [t,t+1.57]) tri(step(mid,u,.017,0),step(mid,u,-.017,0),tip,bark);
      const spur=step(tip,t-.5*s,r*.29,r*rise*.35);
      tri(step(tip,t,.011,0),step(tip,t,-.011,0),spur,bark);
      spray(...tip,r*.86,r*(pendant?1.22:.63),tint(green,1+.12*s),t, fir?1.12:.47*s,fir?1:pendant?2:0,threshold);
    }
  }
}

export function botanicalRender(gl,upload,commands,terrain,woodlandDetail) {
  const models=new Map();
  const blooms=['daisy','buttercup','cornflower'];
  // Separate pools keep a bank of flowers from displacing the hedge.
  const layers=new Map();
  function layer(name,range,limit,branch=false) {
    layers.set(name,{range,limit,branch,bins:Array.from({length:12},()=>[])});
  }
  layer('grass',30,320);
  layer('lawn',22,300);
  layer('box',33,380);
  layer('bush',42,82);
  for(const name of blooms) layer(name,38,44);
  let lastX=Infinity,lastZ=Infinity;
  function model(name) {
    const limit=layers.get(name)?.limit??104;
    const b=localMesh(()=>{
      if(name==='box'||name==='bush') treeWind('hazel',0,1,()=>leafyShoot(name==='box'));
      else if(blooms.includes(name)) flowerClump(name);
      else if(name==='lawn') grassFan(0,0,0,2871,true);
      else if(name==='grass') grassFan();
      else if(name.startsWith('wood:')) woodlandDetail(name.slice(5));
      else treeWind(name,-8,15,()=>branchFan(name));
    });
    upload(b);
    b.points=new Float32Array(limit*4);
    b.instances=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,b.instances);
    gl.bufferData(gl.ARRAY_BUFFER,b.points.byteLength,gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribDivisor(3,1);
    gl.vertexAttribPointer(3,4,gl.FLOAT,false,16,0);
    b.used=0;
    models.set(name,b);
    return b;
  }
  let woodI,woodJ;
  function woods(x,z) {
    const a=Math.floor(x/spacing),b=Math.floor(z/spacing);
    if(a===woodI && b===woodJ) return;
    woodI=a;woodJ=b;
    for(const [name,m] of models) if(name.startsWith('wood:')) m.used=0;
    for(let i=a-3;i<=a+3;i++) for(let j=b-3;j<=b+3;j++) {
      const t=sapling(i,j);
      if(!t) continue;
      const name='wood:'+t.species,m=models.get(name)??model(name);
      m.points[m.used++]=t.x;
      m.points[m.used++]=terrain(t.x,t.z);
      m.points[m.used++]=t.z;
      m.points[m.used++]=-t.scale;
    }
  }
  return (x,z)=>{
    // Reuse batches while looking around. Scale out the outer ring
    // before retiring instances, with a hard ceiling even in dense stands.
    if((x-lastX)**2+(z-lastZ)**2>.09) {
      lastX=x;lastZ=z;
      for(const [name,b] of models) if(!name.startsWith('wood:')) b.used=0;
      woods(x,z);
      for(const {bins} of layers.values()) for(const bin of bins) bin.length=0;
      // Keep a single upper bound even where several colonies overlap.
      let remaining=84000,shoots=0;
      for(const b of models.values()) remaining-=b.used/4*b.count/3;
      for(let i=cell(x-52);i<=cell(x+52);i++) for(let j=cell(z-52);j<=cell(z+52);j++) {
        const patch=cells.get(key(i,j));
        if(!patch) continue;
        for(const [name,points] of patch) {
          if(!layers.has(name)) layer(name,52,104,true);
          const {bins,range}=layers.get(name);
          for(let k=0;k<points.length;k+=4) {
            const dx=x-points[k],dz=z-points[k+2],d=dx*dx+dz*dz;
            if(d>=range*range) continue;
            const f=Math.sqrt(d)/range,t=Math.min(1,(1-f)*2.7);
            bins[Math.min(11,Math.floor(f*12))].push(points[k],points[k+1],points[k+2],-points[k+3]*t*t*(3-2*t));
          }
        }
      }
      for(let i=0;i<12;i++) for(const [name,{bins,branch}] of layers) {
        const bin=bins[i];
        if(!bin.length) continue;
        if(branch && shoots>=320) continue;
        const b=models.get(name)??model(name);
        const n=Math.min(bin.length,b.points.length-b.used,branch?(320-shoots)*4:Infinity,
          4*Math.floor(remaining*3/b.count));
        remaining-=n/4*b.count/3;
        for(let k=0;k<n;k++) b.points[b.used++]=bin[k];
        if(branch) shoots+=n/4;
      }
      for(const b of models.values()) if(b.used) {
        gl.bindBuffer(gl.ARRAY_BUFFER,b.instances);
        gl.bufferSubData(gl.ARRAY_BUFFER,0,b.points,0,b.used);
      }
    }
    for(const b of models.values()) if(b.used) {
      gl.bindVertexArray(b.vao);
      commands.drawArraysInstanced(gl.TRIANGLES,0,b.count,b.used/4);
    }
  };
}
