import {winterBoughs,localMesh,quad,tri,ring,tint,surface,TAU} from './mesh.js';
import {spacing,sapling} from './woodland.js';
import {woodedPatch,valleyLimit} from './forestPlan.js';

// The near and distant crowns share the same stem, colour and height.
// The lower whorls of the fir leave room for a horse under the branches.
function tree(fir,level) {
  const close=level===0, far=level===2;
  const colour=fir?0x355434:0x617938;
  surface(39);
  if(!far) {
    ring(0,-1.6,0,.4,12,.18,fir?0x614934:0x746552,close?8:4);
    if(close) {
      ring(0,-.55,0,.61,1.55,.33,0x554831,7);
      for(let j=0;j<6;j++) {
        const t=j*2.4,c=Math.cos(t),s=Math.sin(t),y=4+j*.76;
        const tip=[c*3.12,y+(fir?1.2:3.4),s*3.12];
        const a=[-.16*s,y,.16*c],b=[.16*s,y,-.16*c],d=[0,y+.54,0];
        tri(a,b,tip,0x443929);tri(b,d,tip,0x645342);tri(d,a,tip,0x594635);
      }
    }
  }
  // Match the phenology of a stem across all three viewing distances.
  if(!fir && !far) winterBoughs(0,0,0,20,5.1,close);
  surface(fir?69:94);
  function crown(x,z,y,r,h,col,n,twist) {
    const rim=(k,v,offset)=>Array.from({length:n},(_,i)=>{
      const a=twist+i*TAU/n+offset,radius=r*k*(1+.115*Math.sin(7*a+v));
      return [x+radius*Math.sin(a),y+v*h+.55*Math.sin(a*4.2),z+radius*Math.cos(a)];
    });
    const a=rim(1,fir?.14:.36,0),b=close&&!fir?rim(.81,.78,.45):null;
    const foot=[x,y,z],tip=[x+.32,y+h,z-.18];
    for(let i=0;i<n;i++) {
      const j=(i+1)%n;
      tri(foot,a[j],a[i],tint(col,.66));
      if(b) quad(a[i],a[j],b[j],b[i],tint(col,.94+.08*Math.sin(i)));
      tri((b||a)[i],(b||a)[j],tip,tint(col,1.05+.09*Math.cos(i)));
    }
  }
  if(far) crown(0,0,2,10.4,fir?23:18,colour,5,0);
  else if(fir) {
    crown(0,0,4.6,4.3,close?10:20,colour,close?10:6,0);
    if(close) {
      crown(0,0,8.4,3.8,11,0x3d6038,9,.4);
      crown(0,0,13.1,3.1,9,0x496936,8,1);
      crown(0,0,17,2.1,8.1,0x52763e,7,.3);
    }
  } else {
    crown(0,0,6,5.1,14,colour,close?9:6,0);
    if(close) for(let i=0;i<4;i++)
      crown(2.9*Math.cos(i*1.6),2.9*Math.sin(i*1.6),5.9+i*.78,2.9,7+i*.52,
        [0x4a672c,0x597333,0x627937,0x6c803b][i],6,i);
  }
  if(close) {
    surface(3);
    // Low hazel and fern clumps at the foot of individual stems.
    crown(1.05,-.76,-.46,1.45,fir?1.35:1.94,0x526329,6,.3);
    crown(-.5,-.93,-.38,1.02,1.14,0x71833d,5,1.1);
  }
}

const cells=16,size=cells*spacing;
const cell=x=>Math.floor(x/size);
const id=(i,j)=>i*100+j;

// Index the outer wood and detached copses once, independently of either
// the moving camera or the centre used for the current shadow map.
function indexWoods() {
  const woods=new Map();
  for(let i=cell(-valleyLimit);i<=cell(valleyLimit);i++) {
    for(let j=cell(-valleyLimit);j<=cell(valleyLimit);j++) {
      const x=(i+.5)*size,z=(j+.5)*size;
      if(woodedPatch(x,z,size/Math.SQRT2)) woods.set(id(i,j),{i,j,x,z});
    }
  }
  return woods;
}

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
  const models=[false,true].map(fir=>[0,1,2].map(level=>{
    const block=localMesh(()=>tree(fir,level));
    upload(block);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribDivisor(3,1);
    return block;
  }));
  const woods=indexWoods(),resident=new Set();
  function plant(p) {
    const stems=[[],[]];
    for(let a=0;a<cells;a++) for(let b=0;b<cells;b++) {
      const t=sapling(p.i*cells+a,p.j*cells+b);
      if(t) stems[+t.fir].push(t.x,terrain(t.x,t.z),t.z,-t.scale);
    }
    p.counts=stems.map(a=>a.length/4);
    if(!p.counts[0] && !p.counts[1]) return;
    stagger(stems[0],id(p.i,p.j));
    stagger(stems[1],id(p.i,p.j)+1895);
    p.buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,p.buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(stems[0].concat(stems[1])),gl.STATIC_DRAW);
    resident.add(p);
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
    lastI=a; lastJ=b;
    dirty=false;
    for(const p of resident) if(Math.abs(p.i-a)>17 || Math.abs(p.j-b)>17) {
      gl.deleteBuffer(p.buffer);
      p.counts=p.buffer=null;
      resident.delete(p);
    }
    patches=[];
    for(let i=a-15;i<=a+15;i++) for(let j=b-15;j<=b+15;j++) {
      const p=woods.get(id(i,j));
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
    for(let k=0;k<2;k++) {
      const n=p.counts[k],offset=k*p.counts[0];
      if(!n) continue;
      const near=Math.round(n*close),medium=Math.round(n*full);
      const first=Math.ceil(medium/4),end=Math.round(Math.ceil(n/4)*horizon);
      if(near) instances(models[k][0],offset,near);
      if(medium>near) instances(models[k][1],offset+near,medium-near);
      if(end>first) instances(models[k][2],offset+4*first,end-first,4);
    }
  }

  return (x,z,visible)=>{
    if(!visible) {
      // A shadow map is cached. Complete its small local ring immediately,
      // without recentering or evicting the rider's wider working set.
      const a=cell(x),b=cell(z);
      for(let i=a-3;i<=a+3;i++) for(let j=b-3;j<=b+3;j++) {
        const p=woods.get(id(i,j));
        if(!p) continue;
        const d=Math.hypot(p.x-x,p.z-z);
        if(d>300) continue;
        if(!p.counts) plant(p);
        if(p.buffer) draw(p,d,true);
      }
      return;
    }
    refresh(x,z);
    let changed=false;
    for(const p of patches) {
      const d=Math.hypot(p.x-x,p.z-z);
      if(d>=1520 || !visible(p)) continue;
      if(!p.counts && d<200) plant(p);
      if(!p.counts) {
        if(!p.wanted) { p.wanted=true; changed=true; }
      } else if(p.buffer) draw(p,d,false);
    }
    if(changed) {
      queue=queue.slice(cursor).sort((p,q)=>Number(q.wanted)-Number(p.wanted));
      cursor=0;
    }
    schedule();
  };
}
