import {winterBoughs,localMesh,quad,tri,ring,tint,surface,TAU} from './mesh.js';
import {spacing,sapling} from './woodland.js';
import {valleyCore,toEdge} from './valleyPlan.js';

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

// Stream only visible 112 m patches. Each tree needs four floats. Distant
// stands draw every fourth tree as a broader crown behind the nearer ones.
export function forestRender(gl,upload,terrain) {
  const models=[false,true].map(fir=>[0,1,2].map(level=>{
    const block=localMesh(()=>tree(fir,level));
    upload(block);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribDivisor(3,1);
    return block;
  }));
  const cells=16,size=cells*spacing,cache=new Map();
  function plant(i,j) {
    const stems=[[],[]];
    for(let a=0;a<cells;a++) for(let b=0;b<cells;b++) {
      const t=sapling(i*cells+a,j*cells+b);
      if(t) stems[+t.fir].push(t.x,terrain(t.x,t.z),t.z,-t.scale);
    }
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(stems[0].concat(stems[1])),gl.STATIC_DRAW);
    return {buffer,counts:stems.map(a=>a.length/4)};
  }
  let patches=[],lastI,lastJ;
  function refresh(x,z) {
    const a=Math.floor(x/size),b=Math.floor(z/size);
    if(a===lastI && b===lastJ) return;
    lastI=a;lastJ=b;
    patches=[];
    for(const [id,p] of cache) if(Math.abs(p.i-a)>15 || Math.abs(p.j-b)>15) {
      gl.deleteBuffer(p.buffer);
      cache.delete(id);
    }
    if(Math.max(Math.abs(x),Math.abs(z))<valleyCore-1580) return;
    for(let i=a-14;i<=a+14;i++) for(let j=b-14;j<=b+14;j++) {
      const u=(i+.5)*size,v=(j+.5)*size;
      if(Math.max(Math.abs(u),Math.abs(v))<valleyCore-size/2 || toEdge(u,v)<-80) continue;
      patches.push({i,j,x:u,z:v,y:terrain(u,v)+12,order:(i-a)**2+(j-b)**2});
    }
    // Near crowns hide most of the more distant trees at eye level.
    patches.sort((p,q)=>p.order-q.order);
  }
  return (x,z,visible)=>{
    refresh(x,z);
    for(const p of patches) {
      const dist=Math.hypot(p.x-x,p.z-z);
      if(dist>(visible?1430:300) || visible && !visible(p)) continue;
      const id=p.i*100+p.j;
      let stand=cache.get(id);
      if(!stand) {
        stand={...plant(p.i,p.j),i:p.i,j:p.j};
        cache.set(id,stand);
      }
      const {counts,buffer}=stand,level=dist<(visible?230:135)?0:dist<620?1:2,step=level===2?4:1;
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      for(let k=0;k<2;k++) if(counts[k]) {
        const model=models[k][level];
        gl.bindVertexArray(model.vao);
        gl.vertexAttribPointer(3,4,gl.FLOAT,false,16*step,k*counts[0]*16);
        gl.drawArraysInstanced(gl.TRIANGLES,0,model.count,Math.ceil(counts[k]/step));
      }
    }
  };
}
