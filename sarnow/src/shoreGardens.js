import {lawnOpening} from './parkPlanting.js';
import {bosquetClear} from './bosquetsPlan.js';
import {gardenSurface} from './gardenYear.js';
// Small plantations and exposed stone around the lake walks. Leave the
// entrances, the berths and the view from each seat over water open.
import {terrain,shore,onIsland,trees,canStand,fall} from './estate.js';
import {roads} from './grounds.js';
import {islandWalk} from './island.js';
import {rock} from './grottoCraft.js';
import {hall} from './seehalle.js';
import {estateTree,plume} from './estateTrees.js';
import {bush,sward,flowers,foldedLeaf} from './botany.js';
import {register} from './exteriorDetail.js';
import {sedgeWind} from './herbs.js';
import {fern} from './parkFlora.js';
import {randomStream,surface,treeWind,TAU,tri,quad,tint,box} from './mesh.js';

const {sin,cos,hypot}=Math;
// Tallest trees on the back of each shoulder. The palace and water
// openings of the summer-house are deliberately unequal in breadth.
const groups=[
  [166,97,10,5,6,'hornbeam'],[185,104,7,12,8,'beech'],[179,124,9,6,5,'oak'],
  [157,123,6,5,4,'hornbeam'],[98,193,7,6,4,'lime'],[124,179,7,9,6,'beech'],
  [131,203,11,8,6,'cherry'],[96,208,6,9,4,'hornbeam'],
  [-79,237,8,5,4,'hornbeam'],[-86,249,4,10,3,'fir'],[-41,261,5,9,4,'hornbeam'],
  [-43,299,7,8,5,'alder'],[-21,293,4,9,3,'willow'],[17,305,8,8,5,'lime'],
  [22,317,7,6,3,'alder'],[-83,465,10,9,8,'hornbeam'],[-77,446,5,8,5,'lime'],
  [-119,421,9,7,6,'alder'],[-71,480,6,6,4,'beech']
];

// Include the island path and the shallow curve of the main promenade
// which, unlike the smaller paths, is cut into the gravel material.
function margins(){
  const lines=[];
  for(const [line,width] of [...roads,[islandWalk,1.55]]){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[a,b]=line[i];
      if(Math.min(x,a)>210||Math.max(x,a)<-155||Math.min(z,b)>520||Math.max(z,b)<70)continue;
      const dx=a-x,dz=b-z;
      lines.push({x,z,dx,dz,inv:1/(dx*dx+dz*dz||1),w:width/2});
    }
  }
  return (x,z,r)=>{
    if(!bosquetClear(x,z,r))return false;
    if(z>127 && z<342 && Math.abs(x)<3+r)return false;
    if(z>393){
      if(!onIsland(x,z) || terrain(x,z)<.91 || hypot(x+98,z-450)<10+r)return false;
      if(z<451 && (Math.abs(x+98)<6 || Math.abs(x+98-(450-z)*.21)<7))return false;
      if(z<444 && Math.abs(x+98+(450-z)*.097)<6)return false;
    }else{
      if(z>266 && shore(x,z)<1.85)return false;
      if(z>282 && z<340 && (x> -49 && x< -8 && z>301 || x>8 && x<21 && z>308))return false;
      if(hypot(x-111,z-189)<5.5+r || hypot(x-172,z-111)<9.6+r)return false;
      if(hypot(x+27,z-255)<5.5 || (Math.abs(x+27)<3+r && z>257 && z<271))return false;
    }
    for(const s of lines){
      const u=x-s.x,v=z-s.z,t=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)*s.inv));
      if((u-t*s.dx)**2+(v-t*s.dz)**2<(s.w+r)**2)return false;
    }
    return true;
  };
}

// The spring is exposed at the foot of an oblique seam of limestone.
// The largest slabs use the same collision circles as broad tree bases.
function outcrops(free){
  const rand=randomStream(188226);
  surface(rock);
  for(const [x,z,size] of [[-31,253,1.48],[-33,254,1.4],[-34.3,255,1.1],[-35.7,256,.75],
      [-20.9,254,1.25],[-19.3,252,1.08],[-17.6,251,.8],[-22.9,250,1.47],
      [-26,248.5,1.52],[-31,248,1.1],[-23,246,.74],[-18.7,249,.57],[-37,257,.55]]){
    for(let k=0;k<5;k++){
      const r=k?size*(.09+.27*rand()):size,a=x+(k?rand()*3-1.5:0),b=z+(k?rand()*3-1.5:0);
      if(!free(a,b,r+.3))continue;
      const base=terrain(a,b),col=tint(0x837b68,.79+rand()*.35);
      if(r>.64)trees.push([a,b,.8*r+.17,'fixture']);
      const points=Array.from({length:7},(_,i)=>{
        const t=i*TAU/7+.11*rand(),scale=r*(.78+.29*rand()),u=cos(t)*scale,v=sin(t)*scale;
        return [[a+u,base-r*.62,b+v],[a+u*.74,base+r*(.28+rand()*.45)-.19*u+.1*v,b+v*.72]];
      });
      // A thin bed breaks back into the weathered face. Follow one
      // dipping plane through all seven facets, darkening the damp foot.
      const ledge=r>.64 && points.map(([p,q])=>{
        const dx=p[0]-a,dz=p[2]-b,h=base+.17*r-.19*dx+.1*dz;
        const at=(k,y)=>[a+dx*k,h+r*y,b+dz*k];
        return [at(.92,-.07),at(.83,0),at(.91,.04)];
      });
      const crown=[a-.25*r,base+r*(.62+.08*sin(a*2+b)),b];
      for(let i=0;i<7;i++){
        const j=(i+1)%7,[p,q]=points[i],[u,v]=points[j];
        const face=tint(col,.7+rand()*.4);
        if(ledge){
          const [l,m,n]=ledge[i],[L,M,N]=ledge[j];
          quad(p,u,L,l,tint(face,.73));
          quad(l,L,M,m,tint(face,.57));
          quad(m,M,N,n,tint(face,.42));
          quad(n,N,v,q,face);
        }else quad(p,u,v,q,face);
        const moss=rand()<.35;
        tri(q,v,crown,moss?0x647047:face,moss?0x758256:col,tint(col,1.09));
      }
      if(ledge){
        // Small hart's-tongue ferns grow from the exposed lip of the
        // joint itself. Their evergreen blades hang over the lower bed.
        const i=(Math.floor(Math.abs(x*4+z))%3)+1,root=ledge[i][2];
        surface(69);
        for(let j=0;j<5;j++)foldedLeaf(root,i*TAU/7+.58*(j-2),
          .24+.12*cos(j*2+b),.094,.54-.44*Math.abs(j-2),j%2?0x456025:0x647734);
        register(root,1.35,()=>fern(...root,randomStream(Math.round(a*133+b*371))));
        surface(rock);
      }
    }
  }
  surface(0);
}

// Interrupted fans of yellow flag on the damp shelf above the reed
// bed. Keep wide gaps between the drifts for the views from the walk.
function flags(free){
  const rand=randomStream(188261);
  for(const [x,z,angle] of [[-100,303,.52],[-65,328,-.54],[-42,307,-.56],
      [-19,307,.48],[22,322,-.22],[39,334,.74],[57,351,.66]]){
    for(let j=0;j<19;j++){
      const d=(rand()+rand()-1)*4.2;
      const a=x+d*cos(angle)+rand()-.5,b=z+d*sin(angle)+rand()-.81;
      if(!free(a,b,.78)||shore(a,b)>3.45)continue;
      const y=terrain(a,b),h=(1-.1*Math.abs(d))*(.54+.34*rand()),t=angle+.93*rand();
      const root=[a,y-.068,b];
      sedgeWind(72+j%4,y);
      for(let i=-2;i<=2;i++){
        const v=t+.19*sin(j+i),k=h*(1-.112*Math.abs(i));
        const at=(r,w)=>[a+.19*i*h*r*r*cos(v)-w*sin(v),y+k*r,b+.19*i*h*r*r*sin(v)+w*cos(v)];
        const p=at(.47,-.025),q=at(.47,.025),c=i%2?0x638039:0x50693d;
        tri(root,p,q,0x3d5125,c,c);
        tri(p,q,at(1,0),c,c,tint(c,1.32));
      }
      if(j%3)continue;
      const top=[a+.045,y+h*.86,b];
      // Keep the stem rigid with the falls. The broader leaf fans sway independently.
      surface(74);
      tri([a-.014,y-.04,b],[a+.014,y-.04,b],top,0x698336);
      // Three drooping falls and smaller standards. Yellow flags finish
      // before haying, leaving the leaf fans and spathes in place.
      surface(249);
      for(let k=0;k<3;k++) {
        const dir=t+k*TAU/3;
        const p=(r,w,h)=>[top[0]+r*cos(dir)-w*sin(dir),top[1]+h,b+r*sin(dir)+w*cos(dir)];
        const left=p(.043,-.02,.016),right=p(.043,.02,.016);
        tri(top,left,right,0xd28b20,0xffe466,0xffd14d);
        tri(left,right,p(.062,0,-.033),0xffd53b,0xf5bd2f,0xe6a51b);
        tri(top,p(.014,.011,.035),p(.019,-.007,.049),0xffdc56);
      }
      // Pale green spathes sit on the stem even after flowering.
      register(top,.34,()=>{
        surface(74);
        for(const s of [-1,1])foldedLeaf([a+.04,top[1]-.102,b],t+s,.077,.16,1.8,0x95a753);
      });
    }
  }
}

// Twining stems climb from the bank round the two landward corner posts.
function creepers(){
  for(const side of [-1,1]){
    const x=hall.x+side*5.36,z=hall.z+.13,y=hall.floor;
    const p=(i,w)=>[x+.16*sin(i*.62)+w,y-.28+i*.101,z+.16*cos(i*.62)];
    for(let i=0;i<33;i++){
      surface(0);
      quad(p(i,-.012),p(i,.012),p(i+1,.012),p(i+1,-.012),0x584333);
      const [a,b,c]=p(i,0),s=i%2?1:-1;
      surface(72+i%4);
      for(const k of [-1,1])tri([a,b,c],[a+.081*s,b+.068*k,c-.11],
        [a+.155*s,b+.01,c-.17],k>0?0x5f792c:0x476528);
    }
  }
}

// Sedge tussocks along the western feeder, interrupted by bare mud.
function shallows(){
  const rand=randomStream(18413);
  for(const [x,z] of [[-103,654],[-96,651],[-42,677],[-27,694],[17,689]]) {
    for(let j=-5;j<=5;j++){
      const u=x+j*.68+rand()*.31;
      let v=z+13;
      while(v>z-18 && shore(u,v)>.52)v-=.6;
      const y=terrain(u,v);
      if(y<-.12 || y>.21 || shore(u,v)>1.6)continue;
      sedgeWind(3,y);
      for(let i=0;i<7;i++){
        const a=i*2.4+j,r=.23+.26*rand(),h=.16+.4*rand(),c=i%3?0x68773d:0x86763c;
        tri([u-.035,y-.16,v],[u+.035,y-.16,v+.03],[u+r*cos(a),y+h,v+r*sin(a)],0x4c482b,c,tint(c,1.16));
      }
      if(j%3===0){
        gardenSurface(36,'lateCrop');
        tri([u-.01,y-.1,v],[u+.01,y-.1,v],[u+.04,y+.61,v+.014],0x766331);
        tri([u+.04,y+.59,v],[u+.027,y+.65,v+.01],[u+.07,y+.68,v],0x654525);
      }
    }
  }
}
export function buildShoreGardens(){
  const free=margins(),rand=randomStream(188216);
  const nearby=trees.filter(([x,z])=>x> -160 && x<220 && z>60 && z<510);
  outcrops(free);
  for(const [x,z,rx,rz,count,kind] of groups){
    for(let i=0,n=0;i<9*count && n<count;i++){
      const t=rand()*TAU,r=Math.sqrt(rand()),a=x+cos(t)*rx*r,b=z+sin(t)*rz*r;
      if(lawnOpening(a,b)||!free(a,b,2.4)||!canStand(a,b,true)||nearby.some(([u,v])=>(u-a)**2+(v-b)**2<17))continue;
      if(b<390 && Math.abs(a+39+.052*b)<9)continue;
      if(a>65 && b>158 && (Math.abs(a-111)<8 || b<189 && Math.abs(a-b*111/189)<8))continue;
      const h=(kind==='willow'?9:13)+rand()*6-r*3,w=h*.023;
      estateTree(a,terrain(a,b),b,h,w,kind);
      const trunk=[a,b,w+.37]; trees.push(trunk); nearby.push(trunk);
      n++;
    }
  }
  // Low stools at the margins hide the join of the ice mound and turf.
  for(const [x,z,rx,rz,h] of [[165,102,6,3,2.3],[176,101,7,4,2.1],[168,121,6,4,2.6],
    [182,116,4,6,2.3],[103,191,4,7,1.7],[119,195,4,5,1.9],[118,182,4,4,1.6],
    [-35,259,2,5,2.4],[-19,261,4,5,2.5],[-28,247,8,4,3.5],
    [-42,302,3,6,2.4],[-22,297,2,4,1.9],[23,310,4,3,1.9],
    [-83,457,5,9,2.1],[-118,422,8,3,2.2],[-79,474,7,4,1.6]]){
    for(let i=0;i<20;i++){
      const t=rand()*TAU,r=Math.sqrt(rand()),a=x+cos(t)*rx*r,b=z+sin(t)*rz*r;
      if(!free(a,b,1.1) || (lawnOpening(a,b) && hypot(a+27,b-255)>11))continue;
      const y=terrain(a,b),height=h*(1.18-.36*r)*(.54+.6*rand());
      bush(a,y,b,height);
      treeWind(i%3?'hazel':'elder',y,height,()=>{
        surface(39);
        for(let j=-1;j<=1;j++){
          const u=a+j*.42*height,v=b+.23*height*cos(i+j),Y=y+height*(.74-.12*Math.abs(j));
          tri([a-.04,y-.19,b],[a+.04,y-.19,b+.04],[u,Y,v],0x685639);
          plume([u,Y,v],t+j,height*1.1,height*.93,tint(0x526b32,.8+.38*rand()),72+i%6,3);
        }
      });
      sward(a,y,b,.24);
      if(i%3===0 && x>90)flowers(a,y,b,.65+rand()*.4,i%2);
      if(i===3 && x<0)fern(a,y,b,rand);
    }
  }
  shallows();
  flags(free);
  pointGarden();
  creepers();
  surface(0);
}

// Dress only the exposed toe. The veranda itself stands on stone piers.
function pointGarden(){
  surface(0);
  const edge=[[-26.2,332.8],[-25.2,336.1],[-23.1,338.2],[-20,339],[-16.8,338.2],[-14.2,336.4],[-12,333.1]];
  for(let i=1;i<edge.length;i++){
    const [x,z]=edge[i-1],[u,v]=edge[i],dx=u-x,dz=v-z;
    const length=hypot(dx,dz),angle=Math.atan2(dz,dx);
    for(let j=0;j<3;j++){
      const t=(j+.5)/3;
      box(x+dx*t,-.58,z+dz*t,length/3+.015,.94,.47,j===1?0xaea084:0xb7ac97,angle);
    }
    box(x+dx*.5,.36,z+dz*.5,length+.09,.12,.55,0xd5c6a9,angle);
  }
  // A high back screen thins to low stools at the moorings.
  for(const [x,z,h,kind] of [[-46,310,13,'alder'],[-43.8,313.2,9,'willow'],
    [-49.5,318,11,'alder'],[-53,321,8,'willow'],[-47.7,315,7,'alder'],
    [-42.9,307.6,10,'hornbeam'],[-38.8,300.8,12,'hornbeam'],[-29.9,305,9,'alder']]){
    if(trees.some(([u,v])=>(x-u)**2+(z-v)**2<6.25))continue;
    estateTree(x,terrain(x,z),z,h,.023*h,kind);
    trees.push([x,z,.37+.023*h]);
  }
  const rand=randomStream(895);
  for(const [x,z] of [[-46,315],[-49,321],[-43.3,312],[-29,310],[-16,315],[-12.8,325]]){
    for(let j=0;j<5;j++){
      const a=x+2.2*rand()-1.1,b=z+2.8*rand()-1.4,y=terrain(a,b);
      if(y<.26 || (a> -14.4 && a< -12 && b>318))continue;
      bush(a,y,b,.45+rand()*.72);
      if(j%2===0)register([a,y,b],1.6,()=>flowers(a,y,b,.76,j===2));
    }
  }
  surface(0);
  estateTree(18,terrain(18,314),314,12,.29,'willow');
  trees.push([18,314,.63]);
  for(const [x,z] of [[-10.2,312],[12.8,314]]){
    const y=terrain(x,z);
    for(const k of [-1,1]){
      box(x+k*.88,y-.36,z,.19,.82,.49,0x394e44);
      box(x+k*.88,y+.43,z-.23,.08,.56,.08,0x394e44);
      bush(x+k*1.84,terrain(x+k*1.84,z),z,.72);
    }
    for(let i=0;i<3;i++){
      box(x,y+.46,z+.18*i-.18,2.2,.054,.16,0xac8156);
      box(x,y+.64+i*.13,z-.24,2.2,.10,.05,0x365549);
    }
    register([x,y,z],3,()=>{
      for(const k of [-1,1])flowers(x+k*1.65,terrain(x+k*1.65,z+1),z+1,.68,k===1);
    });
  }
  surface(0);
}
