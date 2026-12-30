import {roots,shoot} from './botany.js';
// Open-grown trees on the two sides of the lime drive. Keep the centre
// of the lower lawn open from the mill fork to the bend above the house.
import {toHill} from './grounds.js';
import {estateTree,plume} from './estateTrees.js';
import {terrain,trees} from './estate.js';
import {treeWind,TAU,randomStream,quad,tri,tint,surface} from './mesh.js';

const oak={bark:0x544534,leaf:0x536931,spread:.49,girth:.031,arms:15};
const beech={bark:0x787468,leaf:0x48612f,spread:.38,girth:.024,arms:11};
const copper={...beech,leaf:0x673c38};
const birch={bark:0xd5cdb7,leaf:0x839443,spread:.21,girth:.013,arms:8};
const planting=[
  // The broadest crowns shade the two seats, set back from the gravel.
  [oak,-280.9,108.8,18],[oak,-212.7,-94.8,20],
  [beech,-254,-7,20],[beech,-249.2,-3.8,13],
  [birch,-301,54,15],[birch,-302.3,57.5,18],[birch,-308.8,58.3,13],[birch,-303.5,64.2,16],
  // Gate slope, mill lane and the long rise outside the double files.
  [oak,-422,7,18],[birch,-403,65,14],[birch,-410,68,16],[birch,-406,73,11],
  [birch,-420,-97,17],[birch,-425,-95,13],[birch,-417,-103,16],
  [beech,-365,-187,23],[beech,-375,-193,16],
  // The high sweep and the turn down to the Seehaus.
  [oak,-276,-143,19],[copper,-229,-188,21],[beech,-192,-28,15],[copper,-169,29,17],
  [birch,-242,-158,16],[birch,-237,-156,11],[birch,-244,-151,18],
  [birch,-119,-5,16],[birch,-123,-2,13],[birch,-130,-1,15]
];
const {sin,cos}=Math;
const offset=([x,y,z],a,r,h)=>[x+r*cos(a),y+h,z+r*sin(a)];

// Carry the same cross section through the crook of each bough. The
// radial axis tilts up as the branch flattens out over the grass.
function section(p,a,r,n,tilt=0) {
  return Array.from({length:n},(_,i)=>{
    const t=TAU*i/n;
    return offset(offset(p,a+Math.PI/2,r*sin(t),0),a,r*cos(t)*cos(tilt),-r*cos(t)*sin(tilt));
  });
}
function join(a,b,col) {
  for(let i=0;i<a.length;i++) {
    const j=(i+1)%a.length;
    quad(a[i],a[j],b[j],b[i],tint(col,.94+.09*sin(i*2.4)));
  }
}

function specimen(kind,x,z,h) {
  const name=kind===oak?'oak':kind===birch?'birch':'beech';
  treeWind(name,terrain(x,z),h,()=>growSpecimen(kind,x,z,h));
}
function growSpecimen(kind,x,z,h) {
  const rand=randomStream(Math.round(9973*x+871*z)),phase=TAU*rand();
  const leaf=70+Math.floor(10*rand()),hue=tint(kind.leaf,.91+.16*rand());
  const silver=kind===birch,old=kind===oak;
  const w=h*kind.girth,r=h*kind.spread,bark=kind.bark;
  const base=[x,terrain(x,z),z],foot=offset(base,0,0,-.35);
  const fork=offset(base,phase,w*.54,h*(old?.18:.27));
  const leader=offset(fork,phase+.45,r*(silver?.36:.11),h*(old?.69:.61));
  const stem=f=>fork.map((c,i)=>c+(leader[i]-c)*f);
  trees.push([x,z,w+.37]);
  surface(39);
  roots(...base,w);
  const name=old?'oak':silver?'birch':kind===copper?'copper':'beech';
  const n=silver?6:9;
  const waist=section(offset(base,0,0,.63),phase,w,n),crotch=section(fork,phase,w*.73,n);
  const butt=section(foot,phase,w*1.42,n),root=silver?0x716451:bark;
  join(butt,waist,root);
  join(waist,crotch,bark);
  join(crotch,section(leader,phase,.035,n),bark);
  for(let i=0;i<n;i++) {
    const a=phase+TAU*i/n,d=w*(1.8+rand()*1.35),u=x+d*cos(a),v=z+d*sin(a);
    const tip=[u,terrain(u,v)-.14,v];
    for(const side of [-1,1]) tri(waist[i],butt[(i+n+side)%n],tip,root);
  }
  if(silver) {
    // Broken dark lenticels follow the actual faces of the leaning stem.
    for(let j=0;j<13;j++) {
      const i=Math.floor(rand()*n),k=(i+1)%n,f=rand()*.92;
      const mark=(i,t)=>offset(waist[i].map((c,m)=>c+(crotch[i][m]-c)*t),phase+TAU*i/n,.004,0);
      tri(mark(i,f),mark(k,f+.006),mark(i,f+.012+rand()*.025),0x4a4137);
    }
  }
  // One leafing threshold per tree. In winter each lobe leaves a fork
  // on its own supporting branch, including the drooping birch sprays.
  function foliage(p,a,width,height,col) {
    plume(p,a,width*2.23,height*2.1,col,leaf);
    for(let j=0;j<4;j++) {
      const t=a+j*2.4,tip=offset(p,t,width*.75,height*(silver?-.59:rand()-.48));
      plume(tip,t+1.57,width*.96,height*(silver?1.74:1.03),tint(col,.84+.26*rand()),leaf,silver?2:0);
    }
  }
  foliage(stem(.78),phase,r*.65,h*.25,hue);
  for(let i=0;i<kind.arms;i++) {
    const f=(i+rand())/kind.arms,a=phase+i*2.4;
    const reach=r*(.62+.31*rand())*Math.sqrt(1-.84*f*f);
    const rise=h*((old?.19:.25)+.085*rand());
    const start=stem(f*.62),bend=offset(start,a+.51*(rand()-.5),reach*.52,rise*(silver?.73:.31));
    const end=offset(start,a,reach,rise);
    shoot(name,end,h,a,base[1],leaf);
    const thick=w*(.46-.26*f),tilt=Math.atan2(reach,rise);
    const elbow=section(bend,a,thick*.54,4,tilt);
    const wood=silver?0x726857:bark;
    surface(39);
    join(section(start,a,thick,4,tilt),elbow,wood);
    join(elbow,section(end,a,.021,4,tilt),wood);
    const width=r*(.4+.19*rand()),height=h*((old?.12:.15)+.051*rand());
    for(const s of [-1,1]) {
      const tip=offset(end,a+s*1.22,width*.75,height*(silver?-.49:.61));
      const twig=section(bend,a+s*.61,thick*.29,3,tilt);
      for(let j=0;j<3;j++) tri(twig[j],twig[(j+1)%3],tip,wood);
    }
    foliage(end,a,width,height,tint(hue,.87+.26*rand()));
  }
}
export function buildParkSpecimens() {
  for(const tree of planting) specimen(...tree);
  // XLI garden margins. A copper beech marks the turn into the
  // carriage sweep. The paired groups on the lawn frame the island.
  for(const [kind,u,v,h] of [
    [copper,-25,-34,16.7],[birch,-29,-27,12],[birch,-32,-25,15],
    [beech,26,-32,15],[birch,20,-43,12],[birch,24,-41,9],
    [oak,-34,23,16],[birch,-29,30,13.4],[birch,-27,32,10.5],
    [beech,26,42,15.4],[birch,33,39,12.8],[birch,35,42,14.2]
  ]) specimen(kind,...toHill(u,v),h);
  // Two unequal groups on the outer shoulders of the lawn.
  for(const [x,z,h] of [[-369,-54,21],[-376,-60,14],[-365,-63,17],
      [-241,27,18],[-247,34,12],[-253,-192,20]]) {
    estateTree(x,terrain(x,z),z,h,h*.019,'spruce',true);
    trees.push([x,z,h*.019+.37]);
  }
  surface(0);
}
