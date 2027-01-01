import {gardenSurface} from './gardenYear.js';
import {roots,shoot} from './botany.js';
// Open-grown trees on the two sides of the lime drive. Keep the centre
// of the lower lawn open from the mill fork to the bend above the house.
import {eastLawn} from './parkPlanting.js';
import {estateTree,plume} from './estateTrees.js';
import {terrain,trees} from './estate.js';
import {treeWind,TAU,randomStream,quad,tri,tint,ring,surface} from './mesh.js';

const oak={bark:0x544534,leaf:0x536931,spread:.49,girth:.031,arms:15};
const beech={bark:0x787468,leaf:0x48612f,spread:.38,girth:.024,arms:11};
const copper={...beech,leaf:0x673c38};
const birch={bark:0xd5cdb7,leaf:0x839443,spread:.21,girth:.013,arms:8};
// Set the veteran copper beech on the outside of the east lawn bend,
// clear of the winter gallery and the service path behind the glass.
const copperAtTurn=[-279,151];
const planting=[
  [copper,43,-111,21],[oak,61,-132,19],[oak,85,-144,17],
  // The broadest crowns shade the two seats, set back from the gravel.
  [oak,-280.9,108.8,18],[oak,-212.7,-94.8,20],
  [beech,-324,139,20],[beech,-321,143,13],
  [birch,-301,168,15],[birch,-302.3,171.5,18],[birch,-308.8,172.3,13],[birch,-303.5,178.2,16],
  // Gate slope, mill lane and the long rise outside the double files.
  [oak,-422,7,18],[birch,-403,65,14],[birch,-410,68,16],[birch,-406,73,11],
  [birch,-420,-97,17],[birch,-425,-95,13],[birch,-417,-103,16],
  [beech,-365,-187,23],[beech,-375,-193,16],
  // The high sweep and the turn down to the east lawn.
  [oak,-276,-143,19],[copper,-229,-188,21],[beech,-180,-28,15],[copper,...copperAtTurn,17],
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
  const split=x===173&&z===628;
  if(split) {
    // Splintered heartwood on the broken leader above a live side crown.
    const rim=section(stem(.73),phase,w*.32,6);
    for(let j=0;j<6;j++){
      const p=rim[j],q=rim[(j+1)%6],tip=offset(leader,phase+j,.09,j%2?.3:1.12);
      tri(p,q,tip,j%2?0x826848:0xbd9e74);
    }
  }else foliage(stem(.78),phase,r*.65,h*.25,hue);
  for(let i=0;i<kind.arms;i++) {
    const f=(i+rand())/kind.arms,a=phase+i*2.4;
    const reach=r*(.62+.31*rand())*Math.sqrt(1-.84*f*f);
    const rise=h*((old?.19:.25)+.085*rand());
    const start=stem(f*.62),bend=offset(start,a+.51*(rand()-.5),reach*.52,rise*(silver?.73:.31));
    const end=offset(start,a,reach,rise);
    if(split&&f>.64)continue;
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
// The beech pair and the copper beech now stand below the north garden.
// Their map marks share the positions of the root ridges and trunks.
export const veteranTrees=[
  ['lime',-319,-135],['oak',123,195],['copper',...copperAtTurn],
  ['willow',-288,435],['beech',-324,139],['pollard',-480,240],
  ['pear',-178,148],['split',173,628]
].map(([kind,x,z])=>({kind,x,z}));

// Timber crutches support the same bowed limb at summer and leaf fall.
// The head of each prop is forked around the joint. Its foot alone
// occupies the ground, outside both gravel and wheel margins.
function supportedLimb(x,z,pear) {
  const y=terrain(x,z),a=pear?Math.PI:.87,d=pear?1.78:4.3,h=pear?2.15:3.61;
  const along=(r,v)=>[x+cos(a)*r,y+v,z+sin(a)*r];
  const limb=(p,q,r,s,col)=>{
    const t=Math.atan2(q[2]-p[2],q[0]-p[0]);
    const tilt=Math.atan2(Math.hypot(q[0]-p[0],q[2]-p[2]),q[1]-p[1]);
    join(section(p,t,r,5,tilt),section(q,t,s,5,tilt),col);
  };
  const k=pear?.43:1,fork=along(0,h*.81),p=along(d,h),bud=along(1.38*d,h+.95*k);
  surface(39);
  limb(fork,p,.259*k,.126*k,0x514330);
  limb(p,bud,.133*k,.023*k,0x514330);
  const [u,,v]=along(.95*d,0),head=along(d,h-.27*k);
  trees.push([u,v,.39,'fixture']);
  surface(61);
  limb([u,terrain(u,v)-.19,v],head,.104*k,.078*k,0x8c7452);
  const wood=0x857252;
  for(const side of [-1,1])limb(head,offset(p,a+side*1.57,.18*k,.02),.066*k,.04*k,wood);
  if(pear){
    // A few fruits on short pedicels carried by the propped lateral.
    for(const t of [.58,.74,.88,1.08]){
      const root=t<=1?along(t*d,h*(.81+.19*t)):along(t*d,h+.95*k*(t-1)/.38);
      const [X,H,Z]=root;
      gardenSurface(0,'lateCrop');
      ring(X,H-.156,Z,.009,.156,.008,wood,4);
      ring(X,H-.24,Z,.052,.09,.019,0xbdb052,6);
      ring(X,H-.285,Z,.025,.045,.052,0x9e913b,6);
    }
  }else{
    // A dark cavity and a rolled rim face the approaching carriage.
    const at=(t,r,k)=>offset(offset([x,y+1.68,z],a+Math.PI,k,1.07*r*sin(t)),a+1.57,.41*r*cos(t),0);
    surface(39);
    for(let j=0;j<10;j++){
      const t=TAU*j/10,u=t+TAU/10;
      quad(at(t,1,.68),at(u,1,.68),at(u,.77,.9),at(t,.77,.9),tint(0x716049,1+.2*sin(t*3)));
      tri(at(t,.77,.9),at(u,.77,.9),at(0,0,.86),0x2c231e);
    }
  }
}
function veterans(){
  for(const {kind,x,z} of veteranTrees){
    const y=terrain(x,z);
    if(kind==='oak')specimen(oak,x,z,21);
    else if(kind==='split')specimen(oak,x,z,18.5);
    else if(kind==='beech') {
      // Root ridges travel across the slope before sinking into leaf mould.
      surface(39);
      for(let i=0;i<7;i++){
        const a=i*2.4,foot=[x,y,z],m=offset(foot,a,1.28,0),e=offset(foot,a+.13,2.8,0);
        m[1]=terrain(m[0],m[2]);e[1]=terrain(e[0],e[2])-.054;
        const knee=offset(m,a,0,.193),root=offset(foot,a,0,.715);
        for(const side of [-1,1]){
          const shoulder=offset(m,a+side*1.57,.22,-.073);
          tri(root,shoulder,knee,0x756552,0x514537,0x877565);
          tri(knee,shoulder,e,0x847362,0x695749,0x60503f);
        }
      }
    }else if(kind!=='copper'){
      const [h,w]=kind==='pear'?[6.2,.25]:kind==='lime'?[21,.84]:kind==='pollard'?[8.4,.37]:[15.5,.52];
      estateTree(x,y,z,h,w,kind,kind==='lime');
      trees.push([x,z,(kind==='pollard'?1.6:1)*w+.37]);
      if(kind==='lime'||kind==='pear')supportedLimb(x,z,kind==='pear');
    }
  }
}

export function buildParkSpecimens() {
  veterans();
  // The old limes mark the meadow below the labyrinth, leaving the
  // long flower beds and the approach to the east lawn in the clear.
  for(const [x,z,h] of [[-282,168,16],[-272,178,14],[-264,180,17],[-279,184,15]]) {
    estateTree(x,terrain(x,z),z,h,h*.026,'lime',true);
    trees.push([x,z,.82]);
  }
  specimen(copper,-132,127,16);
  for(const tree of planting) specimen(...tree);
  // XLI garden margins. A copper beech marks the turn into the
  // carriage sweep. The paired groups on the lawn frame the island.
  for(const [kind,u,v,h] of [
    [copper,-25,-34,16.7],[birch,-29,-27,12],[birch,-32,-25,15],
    [beech,26,-32,15],[birch,20,-43,12],[birch,24,-41,9],
    [oak,-34,23,16],[birch,-29,30,13.4],[birch,-27,32,10.5],
    [beech,26,42,15.4],[birch,33,39,12.8],[birch,35,42,14.2]
  ]) specimen(kind,...eastLawn(u,v),h);
  // Two unequal groups on the outer shoulders of the lawn.
  for(const [x,z,h] of [[-369,-54,21],[-376,-60,14],[-365,-63,17],
      [-263,157,18],[-267,164,12],[-253,-192,20]]) {
    estateTree(x,terrain(x,z),z,h,h*.019,'spruce',true);
    trees.push([x,z,h*.019+.37]);
  }
  surface(0);
}
