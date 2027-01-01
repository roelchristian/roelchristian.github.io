import {burns,burnAt,burnBridges,reedBridge,deckLevel,flowing} from './foothillWater.js';
import {ribbon} from './current.js';
import {localMesh,tri,box,quad,tint,surface,randomStream} from './mesh.js';

// Subdivide only edges which approach a wet thread. A shared midpoint
// has the same distance on both incident triangles. Leave the outer
// boundary of a patch on the coarse mesh used by its neighbour.
export function bankTile(corners,terrain,locked){
  const cache=new Map();
  const [a,b,c,d]=corners;
  const key=(x,z)=>x*16384+z;
  function midpoint(p,q){
    const dx=p[0]-q[0],dz=p[2]-q[2],len=dx*dx+dz*dz;
    if(len<=.66)return;
    const x=(p[0]+q[0])*.5,z=(p[2]+q[2])*.5,k=key(x,z);
    const boundary=(x===a[0]&&locked[0])||(x===b[0]&&locked[1])||
      (z===a[2]&&locked[2])||(z===c[2]&&locked[3]);
    if(boundary && len<64)return;
    let v=cache.get(k);
    if(v===undefined){
      const w=burnAt(x,z);
      v={edge:w?.edge??Infinity,bed:w?.bed??1};
      cache.set(k,v);
    }
    // Half the edge length is a conservative bound on the distance
    // to a channel intersecting this edge.
    if(v.edge>1+Math.sqrt(len)*.51 && len<64)return;
    if(!v.point){
      const base=p[3],mud=v.edge<.12?0x695941:v.edge<1?0x9b8967:0x75834c;
      v.point=[x,boundary?(p[1]+q[1])*.5:terrain(x,z),z,v.edge<4?tint(mud,1+.073*Math.sin(x*2.4+z*1.56)):base];
    }
    return v.point;
  }
  function face(p,q,r){
    const u=midpoint(p,q),v=midpoint(q,r),w=midpoint(r,p);
    if(u&&v&&w){face(p,u,w);face(u,q,v);face(w,v,r);face(u,v,w);}
    else if(u&&v){face(u,q,v);face(p,u,r);face(u,v,r);}
    else if(v&&w){face(v,r,w);face(q,v,p);face(v,w,p);}
    else if(u&&w){face(w,p,u);face(r,w,q);face(w,u,q);}
    else if(u){face(p,u,r);face(u,q,r);}
    else if(v){face(q,v,p);face(v,r,p);}
    else if(w){face(r,w,q);face(w,p,q);}
    else tri(p,q,r,p[3],q[3],r[3]);
  }
  face(a,b,c);face(a,c,d);
}
function water([line,width]){
  const flow=ribbon(false,width);
  for(let j=0;j<line.length;j++){
    const [x,z,y]=line[j],a=line[j-1]??line[j],b=line[j+1]??line[j];
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
    const dx=-Math.sin(angle),dz=Math.cos(angle),r=.5*width+.25;
    flow([x-r*dx,y+.019,z-r*dz],[x+r*dx,y+.019,z+r*dz],.22,width);
  }
}
export function buildFootbridges(){
  for(let i=0;i<3;i++)water(burns[i]);
  const rnd=randomStream(1876);
  for(const b of burnBridges){
    const [x,z,u,v,width,,half=10]=b;
    const grain=Math.atan2(v,u),edge=width/2-.085;
    const point=(s,t,h)=>[x+s*u-t*v,deckLevel(b,s)+h,z+s*v+t*u];
    const beam=(s,t,h,w,d,r,col)=>box(...point(s,t,h),w,r,d,col,grain);
    // Recess the two approach ramps into the graded earth. Broad
    // stone sills carry oak stringers and separate cross planks.
    surface(52);
    for(const side of [-1,1]){
      beam(side*(half-.74),0,-1.04,1.24,width+.28,.89,0x928672);
      beam(0,side*edge,-.36,2*half-1,.19,.29,0x634b33);
      const n=b===reedBridge?2:6;
      for(let j=0;j<=n;j++)beam((half-1.6)*(2*j/n-1),side*edge,-.22,.155,.155,1.19,0x644d34);
      for(const h of [.46,.88])beam(0,side*edge,h,2*half-2.9,.1,.095,0x806448);
    }
    surface(16);
    const n=b===reedBridge?26:64;
    for(let i=0;i<n;i++){
      const s=half*(2*i/n-1),t=s+2*half/n,r=width/2;
      quad(point(s,-r,0),point(s,r,0),point(t,r,0),point(t,-r,0),tint(0x927251,.83+.25*rnd()));
    }
  }
  surface(0);
}

// A dry rill costs no draw call. Cache a single small mesh per course
// and reuse it on the next freshet without rebuilding the estate.
export function seasonalPass(prepare){
  const runs=burns.slice(3).map(([line],j)=>{
    const x=line.map(p=>p[0]),z=line.map(p=>p[1]);
    return {id:j+3,box:{l:Math.min(...x)-2,r:Math.max(...x)+2,n:Math.min(...z)-2,f:Math.max(...z)+2,
      b:line.at(-1)[2]-.5,t:line[0][2]+.5}};
  });
  return (seen,draw)=>{
    for(const run of runs)if(flowing(run.id)&&seen(run.box)){
      run.mesh??=prepare(localMesh(()=>water(burns[run.id])));
      draw(run.mesh);
    }
  };
}
