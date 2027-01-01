import {hoofTrack} from './ridingFittings.js';
import {paddockRound} from "./ridingRoutes.js";
// The east end of the stable passage faces the school's west doors.
// Everything structural is static. Ironwork and small joinery are local details.
import {box,ring,hip,quad,surface,tint,randomStream} from './mesh.js';
import {register} from './exteriorDetail.js';
import {terrain} from './estate.js';
import {horse} from './studRooms.js';
import {arena,fieldFurniture,ridingRails,schoolHorses,schoolTroughs,passagePosts} from './ridingGroundsPlan.js';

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
    register([x,y+.5,z],2,()=>{
      for(const s of [-1,1]){
        for(const v of [-1,1])box(x+s*.563,y+.04,z+v,.024,.53,.065,iron);
        box(x+s*.56,y+.49,z,.037,.064,3.14,iron);
      }
      for(let i=0;i<12;i++)
        box(x+.26*Math.sin(i*7),y+.648,z+i*.22-1.23,.011,.003,.16,i%3?0x839993:0xacb8a2,.15);
    });
    roughGrass(x,z,1.12,2.2);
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
  hoofTrack(93,y+.072,-355,15.5,30.5,5.8,0xb3936e);
  openGates();
  fences();
  exerciseTrack();
  for(const item of fieldFurniture)fieldStation(...item);
  passage();
  turnout();
  surface(0);
}

function fieldStation(kind,x,z,w,d){
  const y=terrain(x,z);
  const B=(u,h,v,a,b,c,colour)=>box(x+u,y+h,z+v,a,b,c,colour);
  const sides=[-1,1],brass=0xbf9751;
  if(kind==='block'){
    for(let i=0;i<3;i++){
      B(0,-.16,.7-i*.7,w,.37+i*.21,.7,sandstone);
      B(0,.21+i*.21,.7-i*.7,w,.06,.7,lime);
    }
  }else if(kind==='shelter'){
    B(0,-.35,0,w,.54,d,sandstone);
    B(0,.19,0,w,.1,d,oak);
    for(const s of sides){
      for(const t of sides){
        B(s*1.52,.29,t*2.6,.18,2.68,.18,pine);
        B(s*1.52,2.7,t*2.6,.31,.21,.31,lime);
      }
      B(0,.29,s*2.6,3,.82,.09,pine);
      B(0,1.11,s*2.6,3,.1,.16,lime);
      B(s*1.52,2.91,0,.23,.17,d,lime);
      B(.96,.29,s*1.65,.52,.47,.14,oak);
    }
    B(0,4.12,0,.11,.083,2.6,iron);
    for(const s of sides){
      ring(x,y+4.13,z+s*1.21,.09,.38,.014,brass,8);
      B(0,2.91,s*2.6,3.04,.17,.21,pine);
    }
    B(1.52,.29,0,.1,2.62,5.2,pine);
    B(.96,.76,0,.61,.09,4.45,oak);
    B(.03,1.01,0,.69,.09,1.68,oak);
    for(const s of sides)B(.03,.29,s*.64,.54,.72,.1,oak);
    surface(42);hip(x,y+3.08,z,w+.46,d+.45,1.05,.08,2.5,0x535f5b);surface(0);
    register([x,y+1.5,z],3.6,()=>{
      // Boarded soffit, painted fretwork and a leather writing slope.
      for(let i=-6;i<=6;i++)B(i*.24,3.03,0,.235,.05,5.6,oak);
      for(const s of sides){
        B(s*1.52,2.84,0,.25,.07,5.61,pine);
        for(let j=-4;j<=4;j++)B(j*.292,.37,s*2.66,.048,.74,.046,lime);
        for(const t of sides){
          B(t*1.52,.29,s*2.6,.26,.18,.26,iron);
          B(t*1.52,2.61,s*2.6,.23,.09,.23,brass);
          for(const f of [-.055,.055]){
            const p=(u,h)=>[x+t*1.52+f,y+h,z+s*(2.6-u)];
            quad(p(0,2.07),p(0,2.3),p(.61,2.91),p(.84,2.91),pine);
          }
        }
      }
      B(0,1.1,0,.61,.017,1.43,0x64352a);
      for(let i=-8;i<=8;i++)B(1.45,.29,i*.29,.068,2.62,.045,oak);
      for(const s of sides){
        B(.95,.85,s*1.42,.54,.085,1.14,0x803f33);
        B(-.04,1.117,s*.13,.34,.018,.25,lime);
      }
      B(.14,1.117,.54,.12,.12,.12,iron);
      B(.14,1.237,.54,.076,.04,.076,brass);
    },()=>{
      for(const side of sides){
        for(let i=0;i<7;i++)B(.073-i*.038,1.135,side*.13,.003,.002,.16+.025*Math.sin(i),0x76614b);
        B(-.04,1.135,side*.21,.31,.002,.004,0x874737);
      }
      box(x, y+1.117,z-.43,.32,.013,.014,iron,.26);
      for(let i=0;i<6;i++)B(1.386,1.43,i*.15-.375,.06,.42,.024,oak);
      B(1.416,1.8,0,.124,.05,1,oak);
    });
  }else if(kind==='poles'){
    for(const s of sides){
      B(0,-.21,2.1*s,.17,1.95,.17,pine);
      B(0,1.74,2.1*s,.22,.09,.22,lime);
      B(0,-.09,2.1*s,1.29,.23,.29,oak);
      for(let i=0;i<4;i++)B(0,.28+i*.33,2.1*s,.97,.09,.12,iron);
    }
    for(let i=0;i<4;i++){
      const u=i%2?.31:-.31,h=.37+.33*i;
      B(u,h,0,.14,.14,d,lime);
      for(let j=-2;j<=2;j++)B(u,h,j*1.18,.148,.148,.57,i%2?0x963f32:pine);
    }
  }else{
    for(const s of sides){
      B(s*1.74,-.43,0,.19,2.72,.19,oak);
      B(0,.51,.57*s,3.65,.35,.12,oak);
      B(0,1.39,.57*s,3.65,.1,.12,oak);
    }
    roughGrass(x,z,2.42,1.52);
    B(0,.43,0,3.57,.11,1.21,oak);
    B(0,2.13,0,3.75,.1,.14,oak);
    B(0,.54,0,3.4,.81,1.04,0xb59654);
    hip(x,y+1.35,z,3.4,1.04,.37,2.7,.39,0xd4b877);
    hip(x,y+2.23,z,w,d,.55,3.6,.07,0x625446);
    register([x,y+1,z],2.7,()=>{
      for(const s of sides)for(let i=-6;i<=6;i++)B(i*.25,.82,s*.57,.065,.6,.09,oak);
    },()=>{
      const rnd=randomStream(455+x);
      for(let i=0;i<85;i++){
        const u=x+3.2*rnd()-1.6,v=z+(i%2?1:-1)*.521,h=y+1.02+rnd()*.32;
        quad([u,h,v],[u+.014,h,v],[u+.14,h-.21,v+(v-z)*.35],[u+.126,h-.21,v+(v-z)*.35],i%3?0xe0bd71:0x907035);
      }
    });
  }
}

// Paired leaves hooked back against the outside of the schooling fence.
function openGates(){
  for(const across of [true,false])for(const s of [-1,1])for(const t of [-1,1]){
    const x=93+(across?t*3:s*17.5),z=-355+(across?s*32.5:t*3),y=terrain(x,z);
    const p=(u,h,d)=>across?[x+t*u,y+h,z+s*d]:[x+s*d,y+h,z+t*u];
    const b=(u,h,d,w,H,D,c)=>box(...p(u,h,d),across?w:D,H,across?D:w,c);
    for(const u of [0,2.8])b(u,.23,.173,.112,1.14,.091,pine);
    for(const h of [.29,.76,1.23])b(1.4,h,.173,2.8,.097,.078,pine);
    register(p(1.4,.77,.17),1.8,()=>{
      for(const d of [.13,.216])quad(p(0,.29,d),p(0,.4,d),p(2.8,1.32,d),p(2.8,1.21,d),oak);
      for(const h of [.31,1.23]){
        b(.23,h,.227,.61,.067,.028,iron);
        b(0,h-.04,.144,.073,.14,.21,iron);
      }
      b(2.73,.78,.22,.29,.062,.052,0xb6995d);
    });
  }
}

function roughGrass(x,z,w,d){
  register([x,terrain(x,z),z],Math.hypot(w,d)+.6,()=>{
    const rnd=randomStream(x*15);
    for(let i=0;i<52;i++){
      const a=i*2.4,u=x+w*Math.cos(a)*(.88+.22*rnd()),v=z+d*Math.sin(a)*(.88+.22*rnd());
      const h=terrain(u,v)-.025;
      for(const s of [-1,1]){
        const k=h+.13+.24*rnd();
        quad([u-.04,h,v],[u+.04,h,v],[u+.08*s,k,v+.085*s],[u+.08*s-.014,k,v+.085*s],i%3?0x818047:0xa69c59);
      }
    }
  });
}

// Mown strip with continuous joins. Sample each edge independently on
// the slope. The schooling circles are lighter scuffs in the sand.
function exerciseTrack(){
  let last;
  const path=paddockRound,n=path.length-1;
  for(let i=0;i<=n;i++){
    const [x,z]=path[i],[a,b]=path[(i+n-1)%n],[c,d]=path[(i+1)%n];
    const k=1.44/Math.hypot(c-a,d-b);
    const row=[-1,1].map(s=>{
      const u=x+s*k*(d-b),v=z-s*k*(c-a);
      return [u,terrain(u,v)+.046,v];
    });
    if(last)quad(last[0],row[0],row[1],last[1],0x92935f);
    last=row;
  }
  surface(5);
  const y=terrain(93,-355)+.069;
  for(const side of [-1,1]){
    const P=(i,r)=>[93+r*Math.sin(i*Math.PI/24),y,-355+side*12+r*Math.cos(i*Math.PI/24)];
    for(let i=0;i<48;i++)quad(P(i,11.55),P(i+1,11.55),P(i+1,12.45),P(i,12.45),0xb99a72);
  }
  surface(0);
}
