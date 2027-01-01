// Both renderers receive the clipped silhouettes, paths, jets, theatre
// and winter branchwork. Smaller fittings use the estate ornament budget.
import {box,quad,tri,ring,tint,surface,TAU,treeWind,winterBoughs,randomStream} from './mesh.js';
import {plume} from './estateTrees.js';
import {boxSprig,flowers,roots,shoot} from './botany.js';
import {register} from './exteriorDetail.js';
import {gardenSurface} from './gardenYear.js';
import {lift} from './gradeField.js';
import {bosquetHedges,bosquetRooms,bosquetTrees,bosquetBenches,theatreRows,theatreX,borderStations} from './bosquetsPlan.js';

const {cos,sin,hypot}=Math;
const limestone=0xd9c9aa,shade=0xa7987c,bronze=0x4c6b60,gilt=0xc19f59;
const at=(x,z,a,r)=>[x+cos(a)*r,z+sin(a)*r];

// Leave a small shoulder and taper on the cuts. Long panels are sampled
// across the falling northern shoulder, including the base of the maze.
function panel(g,[x,z],[u,v],h,w,rand) {
  const d=hypot(u-x,v-z),dx=(z-v)/d*w*.5,dz=(u-x)/d*w*.5;
  const n=Math.ceil(d/3.5);
  surface(34);
  let last;
  for(let i=0;i<=n;i++){
    const a=x+(u-x)*i/n,b=z+(v-z)*i/n,y=g(a,b);
    const top=y+h+.038*rand(),colour=tint(0x39542c,.94+.12*rand());
    const p=(f,height)=>[a+f*dx,height,b+f*dz];
    const row=[p(-1,y-.38),p(-.91,top-.11),p(-.72,top),p(.72,top),p(.91,top-.11),p(1,y-.38)];
    if(last)for(let j=0;j<5;j++)
      quad(last[j],row[j],row[j+1],last[j+1],j===2?tint(colour,1.38):j===1||j===3?tint(colour,1.17):colour);
    if(!i||i===n){
      quad(row[0],row[1],row[4],row[5],colour);
      quad(row[1],row[2],row[3],row[4],tint(colour,1.14));
    }
    boxSprig(a,top,b,1.32);
    last=row;
  }
}
// Every tree retains its own leaf-fall date. The low regular heads of
// the transverse walk distinguish them from the less rigid interiors.
function lime(g,{x,z,h,r},rand){
  const y=g(x,z);
  if(h<3){
    surface(34);
    ring(x,y-.3,z,r*.92,h*.8,r*.76,0x304926,8,1,false);
    ring(x,y-.3+h*.8,z,r*.76,h*.2+.3,.08,0x496831,8);
    boxSprig(x,y+h,z,1.6);
    return;
  }
  const H=h*(.97+rand()*.057),a=rand()*TAU,col=tint(0x698242,.9+rand()*.2);
  treeWind('lime',y,H,()=>{
    surface(39);
    ring(x,y-.38,z,.24,H*.91,.06,0x605042,6,1,false);
    roots(x,y,z,.24);
    const leaf=winterBoughs(x,y,z,H,r);
    plume([x,y+H*.76,z],a,2.28*r,H*.57,col,leaf);
    for(let i=0;i<3;i++){
      const theta=a+i*TAU/3,[u,v]=at(x,z,theta,.49*r);
      plume([u,y+H*.58,v],theta+1.57,r*1.6,H*.51,tint(col,.92),leaf);
      shoot('lime',[u,y+H*.68,v],H,theta,y,leaf);
    }
  });
}

function stoneSeat(g,{x,z,angle}){
  const y=g(x,z);
  surface(16);
  for(const s of [-.92,.92]){
    const u=x+s*cos(angle),v=z+s*sin(angle);
    box(u,y-.27,v,.25,.67,.52,shade,angle);
    box(u,y+.32,v,.33,.08,.62,limestone,angle);
  }
  box(x,y+.4,z,2.4,.13,.64,limestone,angle);
}

// Horizontal water, including on the north foundation where the shader
// still adds the estate-wide displacement to every vertex.
function waterGarden(g,x,z){
  const y=g(x,z),level=y+lift(x,z),n=36;
  function p(i,r,h){
    const [a,b]=at(x,z,TAU*i/n,r);
    return [a,level+h-lift(a,b),b];
  }
  const profile=[[7,-.32],[7,.12],[6.8,.18],[6.72,.43],[6.84,.46],[6.84,.58],[6.25,.58],[6.25,.3]];
  for(let i=0;i<n;i++) {
    surface(16);
    for(let k=1;k<profile.length;k++){
      const a=profile[k-1],b=profile[k];
      quad(p(i,...a),p(i+1,...a),p(i+1,...b),p(i,...b),tint(k===3||k===5?shade:limestone,1+.044*sin(i*7.6)));
    }
    surface(20);
    tri(p(i,6.27,.42),p(i+1,6.27,.42),[x,y+.42,z],0x567f81);
  }
  surface(16);
  ring(x,y+.35,z,1.22,.28,1.18,shade,18);
  ring(x,y+.63,z,.86,.77,.47,limestone,16);
  surface(32);
  ring(x,y+1.4,z,.49,.47,1.63,bronze,20);
  ring(x,y+1.87,z,1.66,.11,1.66,bronze,20);
  ring(x,y+1.98,z,.19,.24,.1,gilt,10);
  surface(20);
  ring(x,y+1.98,z,1.57,.01,1.57,0x608681,20);
  surface(21);
  // The two gardens have different heads, with broad low sprays north.
  for(let j=0;j<8;j++){
    const a=TAU*j/8;
    function jet(t,s){
      const r=1.6+(x<0?3.6:2.6)*t;
      const h=1.96-1.55*t+(x<0?3.8:6.6)*t*(1-t);
      const u=x+cos(a)*r-sin(a)*s,v=z+sin(a)*r+cos(a)*s;
      return [u,level+h-lift(u,v),v];
    }
    for(let k=0;k<10;k++)quad(jet(k/10,-.05),jet(k/10,.05),jet((k+1)/10,.05),jet((k+1)/10,-.05),0xcfe6de);
  }
  register([x,y+1,z],8,()=>{
    for(let i=0;i<n;i++){
      surface(16);
      quad(p(i,6.26,.585),p(i+.07,6.26,.585),p(i+.07,6.83,.585),p(i,6.83,.585),shade);
      if(i%3===0){
        const [u,v]=at(x,z,TAU*i/n,.98);
        surface(32);
        ring(u,y+.64,v,.11,.32,.05,bronze,7);
        ring(u,y+.96,v,.08,.08,.02,gilt,7);
      }
    }
  });
}

function theatre(g){
  const x=theatreX,z=40.25,y=g(x,z);
  surface(24);
  box(x,y-.28,z,20,.84,4.7,0x846548);
  surface(16);
  box(x,y+.56,z,20.1,.16,4.78,limestone);
  for(const side of [-1,1]){
    // Gilded vases at the ends of the clipped wings.
    const a=x+side*9.3;
    for(const b of [39,41.9]){
      box(a,y+.71,b,.96,.93,.96,shade);
      box(a,y+1.64,b,1.17,.17,1.17,limestone);
      ring(a,y+1.81,b,.34,.22,.21,limestone,8);
      ring(a,y+2.03,b,.21,.62,.53,limestone,10);
      ring(a,y+2.65,b,.56,.13,.56,shade,10);
    }
  }
  for(const {line,r} of theatreRows){
    const h=.44+(r-9.3)*.09;
    let prev;
    for(const [u,v] of line){
      const p=(k,b)=>[u+k*(u-x)/r,y+b,v+k*(v-49.5)/r];
      const row=[p(-.46,-.21),p(-.46,h-.11),p(-.43,h),p(.43,h),p(.46,h-.11),p(.46,-.21)];
      if(prev)for(let j=0;j<5;j++){
        surface(j===0||j===4?34:24);
        quad(prev[j],row[j],row[j+1],prev[j+1],j===0||j===4?0x425e30:0xb59b6f);
      }
      if(!prev||u===line.at(-1)[0]){
        quad(row[0],row[1],row[4],row[5],0x415d30);
        quad(row[1],row[2],row[3],row[4],0xb59b6f);
      }
      prev=row;
    }
  }
  register([x,y+1,z],11,()=>{
    surface(24);
    for(let j=0;j<18;j++)box(x,y+.72,z-2.2+.26*j,17.5,.05,.24,tint(0xb09870,.95+.08*sin(11*j)));
    surface(18);
    for(const side of [-1,1])for(const b of [39,41.9])
      ring(x+side*9.3,y+2.68,b,.571,.036,.571,gilt,16);
  });
}

function flowerBorder(g,s){
  const rim=borderStations;
  let last;
  for(let i=0;i<=rim.length;i++){
    const [u,a]=rim[i%rim.length];
    function p(r,h){
      const x=s*(u+r*cos(a)),z=106+r*sin(a);
      return [x,g(x,z)+h,z];
    }
    const row=[p(7,-.19),p(6.91,.44),p(6.39,.44),p(6.28,.16),p(4,.16),p(3.98,.29),p(3.64,.29),p(3.61,-.12)];
    const petals=[p(6.16,.36),p(5.22,.51+.04*sin(i)),p(4.14,.36)];
    if(last){
      for(let j=0;j<7;j++){
        surface(j===3?36:34);
        quad(last.row[j],row[j],row[j+1],last.row[j+1],j===3?0x624733:0x415f32);
      }
      gardenSurface(3,'summer');
      for(let j=0;j<2;j++)quad(last.petals[j],petals[j],petals[j+1],last.petals[j+1],tint(s<0?0xe3d8b8:0xb35c58,.91+.11*sin(12*i+j)));
      const [x,y,z]=p(5.28,.35);
      flowers(x,y,z,.65,i%3);
      boxSprig(...row[1],1.12);
    }
    last={row,petals};
  }
}
export function buildBosquets(g){
  const rand=randomStream(1782);
  for(const {line,h,w} of bosquetHedges)panel(g,...line,h,w,rand);
  for(const tree of bosquetTrees)lime(g,tree,rand);
  for(const seat of bosquetBenches)stoneSeat(g,seat);
  for(const {x,z,kind} of bosquetRooms)if(kind==='fountain')waterGarden(g,x,z);
  theatre(g);
  for(const s of [-1,1])flowerBorder(g,s);
  surface(0);
}
