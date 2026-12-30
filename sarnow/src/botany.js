import {sapling,spacing} from './woodland.js';
// Keep the surveyed planting positions. Only the little terminal shoots
// and the sward are instanced, using the landscape shader's stem transform.
import {localMesh,treeWind,tri,quad,tint,surface,randomStream,TAU} from './mesh.js';
import {grassWind} from './herbs.js';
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
  let lastX=Infinity,lastZ=Infinity;
  function model(name) {
    const limit=name==='lawn'?260:name==='grass'?340:104;
    const b=localMesh(()=>{
      if(name==='lawn') grassFan(0,0,0,2871,true);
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
      const nearby=[];
      for(let i=cell(x-38);i<=cell(x+38);i++) for(let j=cell(z-38);j<=cell(z+38);j++) {
        const patch=cells.get(key(i,j));
        if(patch) nearby.push({patch,d:(12*i+6-x)**2+(12*j+6-z)**2});
      }
      nearby.sort((a,b)=>a.d-b.d);
      let shoots=0,herbs=0;
      for(const {patch} of nearby) for(const [name,points] of patch) {
        const grass=name==='grass'||name==='lawn',range=name==='lawn'?12:grass?18:38;
        let b=models.get(name);
        for(let i=0;i<points.length;i+=4) {
          if((grass?herbs>=340:shoots>=260) || (b && b.used===b.points.length)) break;
          const dx=x-points[i],dz=z-points[i+2],d=dx*dx+dz*dz;
          if(d>=range*range) continue;
          b??=model(name);
          const t=Math.min(1,(1-Math.sqrt(d)/range)*2.3);
          for(let k=0;k<3;k++) b.points[b.used++]=points[i+k];
          b.points[b.used++]=-points[i+3]*t*t*(3-2*t);
          if(grass) herbs++; else shoots++;
        }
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
