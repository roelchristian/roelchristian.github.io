// Distinct understories at the woodland edge and the stream crossings.
// Keep the two long optical axes on the hill clear in every season.
import {terrain,trees,canStand} from './estate.js';
import {hillTree} from './hillLandscape.js';
import {BELWEDER,hillDistance} from './hillPlan.js';
import {hillStops} from './hillWalk.js';
import {CASTLE,summitClearance,castleClearing} from './castlePlan.js';
import {estateTree,plume} from './estateTrees.js';
import {reserve} from './parkGroves.js';
import {fern} from './parkFlora.js';
import {bush,sward} from './botany.js';
import {bank,bridges} from './waterways.js';
import {register} from './exteriorDetail.js';
import {randomStream,surface,treeWind,tint,tri,quad,TAU} from './mesh.js';
const {cos,sin,hypot}=Math;

function edge(x,z,h,kind,rand){
  const y=terrain(x,z),phase=rand()*TAU;
  const green=tint(kind==='dogwood'?0x436736:kind==='hawthorn'?0x516432:0x688041,.84+.34*rand());
  bush(x,y,z,h*.75);
  treeWind(kind,y,h,()=>{
    surface(39);
    const bark=kind==='dogwood'?0x783e32:0x604932;
    // Stools throw their shoots out sideways before they turn up
    // towards the light. Fork the exposed outer rods above the bend.
    for(let j=0;j<4;j++){
      const t=phase+2.4*j,w=.014+h*.006,c=cos(t),s=sin(t);
      const at=(r,b,d)=>[x+h*r*c-d*s,y+h*b,z+h*r*s+d*c];
      const l=at(.28,.23,-w),r=at(.28,.23,w);
      quad(at(0,-.12,-w*1.4),at(0,-.12,w*1.4),r,l,bark);
      tri(l,r,at(.37,.67,0),bark);
      if(j%2)tri(l,r,at(.46,.47,.095*h),tint(bark,1.11));
    }
    plume([x,y+.58*h,z],phase,h*1.87,h*1.08,green,72+Math.floor(6*rand()),3);
  });
  sward(x,y,z,.23+.15*rand());
}

// A narrow stand on the village side balances the old tree on the left.
// Restrict its height by the same envelope used on the two hill roads.
function brow(){
  const {x:X,z:Z,yaw}=BELWEDER,c=cos(yaw),s=sin(yaw);
  for(const [u,v,size,kind] of [[18,-7,13,'beech'],[22,-12,10,'hornbeam'],
    [19,1,8,'maple'],[23,-6,11,'lime'],[29,-11,13,'fir']]){
    const x=X+c*u-s*v,z=Z+s*u+c*v;
    if(castleClearing(x,z)||hillDistance(x,z)<4 || !canStand(x,z,true) ||
      trees.some(([a,b])=>Math.abs(x-a)<5 && hypot(x-a,z-b)<4.6))continue;
    const h=hillTree(x,z,size)[2];
    if(h<7)continue;
    const w=h*.024;
    estateTree(x,terrain(x,z),z,h,w,kind);
    trees.push([x,z,.37+w]);
  }
  const g=randomStream(187102);
  // Dwarf thorn at the outside of the old ditch, clear of the vault,
  // guard-room and postern. Leave open ground below the observation bay.
  for(const [a,b,r] of [[-30,11,4],[-19,24,3],[-8,30,3],[8,28,3],[21,6,2]]){
    for(let i=0;i<12;i++){
      const t=g()*TAU,d=r*Math.sqrt(g()),x=CASTLE.x+a+d*cos(t),z=CASTLE.z+b+d*sin(t);
      if(hillDistance(x,z)<4 || summitClearance(x,z)<2.2 || !canStand(x,z) ||
        Object.values(hillStops).some(p=>hypot(x-p.x,z-p.z)<3))continue;
      edge(x,z,.66+.91*g(),i%3?'hawthorn':'elder',g);
    }
  }
}

// Stretches of protective scrub on the far side of the hay glade.
// Shallow sedge and alder cover below the mill avoids the working yard.
function screens(){
  const {put,clear}=reserve();
  for(const [x,z,dx,dz,count,h,kind] of [
    [332,1462,4,18,21,2.6,'hawthorn'],[347,1481,14,4,17,2.4,'hazel'],
    [384,1487,17,-7,24,3.2,'hawthorn'],[399,1446,3,14,18,2.1,'hazel'],
    [-253,488,13,19,28,3.4,'dogwood'],[-173,571,11,15,25,2.7,'elder'],
    [-112,662,4,22,25,2.6,'dogwood'],[22,628,17,-9,27,3.6,'elder'],
    [126,601,20,-7,26,3.2,'dogwood'],[256,578,13,-7,16,2.4,'hazel']
  ]){
    const rand=randomStream(188210+37*x+z);
    for(let j=0;j<count;j++){
      const t=rand()*2-1,a=x+t*dx+rand()*4-2,b=z+t*dz+rand()*4-2;
      if(!clear(a,b))continue;
      edge(a,b,h*(.56+.43*rand()-.21*t*t),kind,rand);
      if(j%4 || kind==='hawthorn')continue;
      // A low skirt of fern colonies at the foot of the taller stools.
      // Separate their seed from the survey so that no tree moves.
      const seed=188216+j+319*x+z,frond=randomStream(seed);
      for(let k=0;k<5;k++){
        const along=(frond()-.5)*.16,offset=.034+.062*frond();
        const p=a+along*dx-offset*dz,q=b+along*dz+offset*dx;
        if(!clear(p,q))continue;
        const y=terrain(p,q);
        sward(p,y,q,.18+.19*frond());
        if(k===0) fern(p,y,q,randomStream(seed+43));
        else if(k%2)register([p,y,q],1.42,()=>fern(p,y,q,randomStream(seed+k)));
      }
    }
  }
  // An open spillway, a shaded footbridge, then the alder walk.
  for(const [id,side,kind] of [[0,1,'dogwood'],[4,-1,'hazel'],[5,1,'elder']]){
    const [x,z,u,v]=bridges[id],rand=randomStream(185009+id);
    for(const end of [-1,1]){
      for(let i=0;i<18;i++){
        const a=end*(8+rand()*6),b=side*(4+rand()*13),p=x+a*u-b*v,q=z+a*v+b*u;
        if(!clear(p,q) || bank(p,q)>13)continue;
        if(i<4 && id!==0){
          const h=8+rand()*6,w=.021*h;
          estateTree(p,terrain(p,q),q,h,w,'alder');
          trees.push([p,q,.37+w]);put(p,q,p,q,4);
        }else{
          edge(p,q,(id===0?.64:1.12)*(.6+rand()),kind,rand);
          if(i%4===0){
            const seed=Math.round(p*81+q*202),y=terrain(p,q);
            register([p,y,q],1.8,()=>fern(p,y,q,randomStream(seed)));
          }
        }
      }
    }
  }
}

// Chipped voussoirs fallen into the ditch under the broken curtain.
// Each block is bedded at one end; the crown retains a pale mortar seam.
function ditch(){
  const g=randomStream(177109);
  surface(16);
  for(const [a,b,turn] of [[-26.3,14,.62],[-14,24,.36],[-6,28.5,-.12],[11,24,-.52],[19.4,7,-1.02]]){
    for(let j=0;j<10;j++){
      const run=3*g()-1.5,off=g()*2;
      const x=CASTLE.x+a+run*cos(turn)-off*sin(turn),z=CASTLE.z+b+run*sin(turn)+off*cos(turn);
      if(summitClearance(x,z)<1 || hillDistance(x,z)<3.5 || !canStand(x,z))continue;
      const t=turn+g()-.5,r=.14+g()*.33,y=terrain(x,z),shade=tint(0xa69a82,.75+.35*g());
      const rim=[[-1,-.53],[.48,-.61],[.88,-.32],[1,.46],[-.8,.57]].map(([u,v])=>{
        const at=(s,h)=>[x+r*s*(u*cos(t)-v*sin(t)),y+r*(h+.16*u),z+r*s*(v*cos(t)+u*sin(t))];
        return [at(1,-.81),at(.92,.34+.17*g())];
      });
      for(let i=0;i<rim.length;i++){
        const [p,q]=rim[i],[m,n]=rim[(i+1)%rim.length];
        quad(p,q,n,m,tint(shade,.82+.19*g()));
        tri(n,q,[x,y+.5*r,z],i===1?0xc5b99e:shade);
      }
    }
  }
}
export function buildParkMargins(){
  brow();
  screens();
  ditch();
  surface(0);
}
