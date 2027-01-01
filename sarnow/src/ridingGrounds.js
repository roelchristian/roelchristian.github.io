// The east end of the stable passage faces the school's west doors.
// Everything structural is static. Ironwork and small joinery are local details.
import {box,hip,quad,surface,tint,randomStream} from './mesh.js';
import {register} from './exteriorDetail.js';
import {terrain} from './estate.js';
import {horse} from './studRooms.js';
import {arena,ridingRails,schoolHorses,schoolTroughs,passagePosts} from './ridingGroundsPlan.js';

const lime=0xe8d9b5,iron=0x353a33,pine=0x39594d,sandstone=0xb39f85,oak=0x806143;
function fences(){
  const corners=new Set();
  for(const [a,b,c,d] of ridingRails){
    const pale=a>=74,dx=c-a,dz=d-b,n=Math.ceil((dx+dz)/3.65);
    const colour=pale?lime:oak;
    let last;
    for(let i=0;i<=n;i++){
      const x=a+dx*i/n,z=b+dz*i/n,y=terrain(x,z);
      const end=i===0||i===n,key=x*1000+z;
      if(!end||!corners.has(key)){
        if(end)corners.add(key);
        const w=end?.25:.147;
        box(x,y-.22,z,w,end?1.74:1.57,w,end?pine:colour);
        if(end){
          box(x,y+1.52,z,.32,.09,.32,lime);
          hip(x,y+1.61,z,.31,.31,.14,.06,.06,pine);
          register([x,y+1,z],1,()=>{
            for(const h of [.26,1.13,1.44])box(x,y+h,z,.27,.07,.27,iron);
          });
        }
      }
      // Three faces per rail follow the surveyed fall between adjacent posts.
      if(last){
        const [u,v,t]=last,ex=dz?.043:0,ez=dx?.043:0;
        for(const h of (pale?[.33,.73,1.13]:[.55,1.12])){
          const p=[u-ex,v+h,t-ez],q=[x-ex,y+h,z-ez],r=[x+ex,y+h,z+ez],s=[u+ex,v+h,t+ez];
          const top=([l,k,m])=>[l,k+.119,m];
          quad(p,q,top(q),top(p),colour);
          quad(r,s,top(s),top(r),colour);
          quad(top(p),top(q),top(r),top(s),tint(colour,1.07));
        }
      }
      last=[x,y,z];
    }
  }
}

function passage(){
  const y=terrain(141,-331);
  for(const x of [138.25,143.75]){
    surface(16);
    box(x,y-.37,-324.5,.4,1.09,12.6,sandstone);
    box(x,y+.72,-324.5,.46,.115,12.6,lime);
    surface(0);
    for(const z of passagePosts){
      box(x,y+.835,z,.295,3.15,.295,pine);
      box(x,y+3.68,z,.425,.22,.425,lime);
      register([x,y+3.08,z],1.7,()=>{
        for(const s of [-1,1]){
          if(z+s<-331||z+s>-318)continue;
          for(const t of [-.06,.06])
            quad([x+t,y+2.6,z],[x+t,y+2.88,z],[x+t,y+3.97,z+s*1.09],[x+t,y+3.97,z+s*1.37],pine);
        }
        box(x,y+.85,z,.37,.18,.37,iron);
      });
    }
    box(x,y+3.9,-324.5,.32,.35,12.98,pine);
    box(x,y+4.25,-324.5,.44,.11,12.98,lime);
  }
  // The brass lanterns hang from the ties, well above a mounted head.
  for(const z of [-326.5,-322.5]){
    box(141,y+3.82,z,.04,.22,.04,iron);
    hip(141,y+3.68,z,.41,.41,.14,.087,.087,iron);
    box(141,y+3.25,z,.29,.43,.29,0xf3d59a);
    box(141,y+3.2,z,.37,.056,.37,pine);
    for(const s of [-1,1])for(const t of [-1,1])
      box(141+s*.147,y+3.25,z+t*.147,.026,.43,.026,iron);
  }
  for(const x of [138.25,143.75])for(const z of [-329,-324.5,-320.2]){
    for(const s of [-1,1])box(x,y+.77,z+s*.56,.076,.56,.081,oak);
    box(x,y+1.29,z,.12,.092,1.32,oak);
    // Brass ties face the passage. A folded saddle cloth dries on the rail.
    box(x,y+1.29,z,.32,.19,.18,iron);
    box(x,y+1.34,z,.45,.069,.09,0xc7a460);
    if(z===-324.5 || x<141){
      box(x,y+1.37,z,.26,.073,1.04,0x713e33);
      for(const side of [-1,1]){
        box(x+side*.116,y+.87,z,.038,.55,1.04,0x713e33);
        for(const h of [.94,1.02])box(x+side*.14,y+h,z,.015,.029,1.04,lime);
      }
    }
  }
  for(const z of passagePosts)box(141,y+4.04,z,6.61,.21,.22,oak);
  surface(42);
  hip(141,y+4.36,-324.5,6.9,13.2,1.41,.08,10.3,0x525d60);
  surface(0);
  box(141,y+5.74,-324.5,.19,.13,10.3,iron);
  box(141,y+4.28,-324.5,6.89,.08,13.2,oak);
  box(141,y-.18,-324.5,5.1,.22,13,0x9a8367);
}

function turnout(){
  for(const [x,z] of schoolTroughs){
    const y=terrain(x,z);
    surface(16);
    box(x,y-.22,z,1.12,.8,3.16,sandstone);
    for(const s of [-1,1]){
      box(x+.49*s,y+.58,z,.14,.16,3.16,lime);
      box(x,y+.58,z+1.51*s,.84,.16,.14,lime);
    }
    surface(0);
    box(x,y+.58,z,.84,.068,2.88,0x698380);
  }
  // Reuse the estate's horse model without allocating joint uniforms.
  for(const [x,z,a,coat] of schoolHorses){
    const s=Math.sin(a),c=Math.cos(a),base=terrain(x,z);
    let joint;
    function P(u,y,v){
      if(x===19&&joint>=1&&joint<=5){
        const angle=1.59*(joint===1?Math.max(0,Math.min(1,(y-1.18)/.66)):1);
        const dy=y-1.23,dv=v-1.04;
        y=1.23+dy*Math.cos(angle)-dv*Math.sin(angle);
        v=1.04+dy*Math.sin(angle)+dv*Math.cos(angle);
      }
      return [x+u*c+v*s,base+y-.065,z-u*s+v*c];
    }
    horse({P,motion:i=>{joint=i;}},coat,false,randomStream(918+x));
  }
}

export function buildRidingGrounds(){
  const [a,b,c,d]=arena,y=terrain(93,-355);
  surface(5);
  box(93,y-.22,-355,c-a,.28,d-b,0xc4a57b);
  // A darker worn circuit just inside the rails, with room to turn.
  for(const side of [-1,1]){
    box(93+side*15.5,y+.06,-355,1.73,.011,62.7,0xb3936e);
    box(93,y+.06,-355+side*30.5,29.27,.011,1.73,0xb3936e);
  }
  surface(0);
  fences();
  passage();
  turnout();
  surface(0);
}
