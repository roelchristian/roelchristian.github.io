// Three connected lawns between the glass range and the spring. Short
// groups mask the junctions while keeping the long windows on water open.
import {terrain,trees,fall} from './estate.js';
import {grassWind} from './herbs.js';
import {fromHill} from './grounds.js';
import {reserve} from './parkGroves.js';
import {estateTree,plume} from './estateTrees.js';
import {bush,flowers,sward} from './botany.js';
import {randomStream,surface,treeWind,TAU,tri,tint} from './mesh.js';

const drifts=[
  // Northern garden, beech lawn, shaded approach to the spring
  [-73,100,16,7,-.32,8,'maple'],[-25,105,9,6,.66,4,'cherry'],
  [-83,133,15,9,.57,8,'beech'],[-61,159,13,7,1.2,6,'hornbeam'],
  [-24,164,16,7,1.45,6,'beech'],[-83,182,20,9,.94,9,'lime'],
  [-68,209,10,7,-.23,4,'beech'],[-37,234,13,9,-.68,6,'hornbeam'],
  // Flanks of the Seehaus lawn. Leave the main arch open.
  [-165,168,21,12,1.04,10,'beech'],[-153,198,15,7,.82,6,'maple'],
  [-87,243,9,14,.37,5,'cherry'],[-162,260,22,11,-.8,9,'oak'],
  // Southern lawns. Two bays of open meadow below the chapel.
  [66,92,17,9,-.19,8,'oak'],[48,116,13,8,.54,6,'hornbeam'],
  [103,107,15,8,-.92,7,'beech'],[36,161,22,10,.96,10,'beech'],
  [82,164,16,8,-.31,7,'maple'],[73,215,21,11,.51,9,'lime'],
  [137,198,21,8,1.16,9,'oak'],[104,252,24,9,-.38,10,'oak'],
  [46,279,15,11,-.9,7,'alder']
];

// Distances perpendicular to the prospect, including room for a full crown.
export function openProspect(x,z) {
  if(Math.abs(x+9*fall(174,307,z))<17) return true;
  if(Math.abs(x+39+.052*z)<12.5) return true;
  const [u,v]=fromHill(x,z);
  if(v>10 && Math.abs(u+.223*(v-12.8))<19) return true;
  if(x>0 && z<200 && Math.abs(x-111*z/189)<14) return true;
  return x>0 && z>172 && Math.abs(x-111)<14;
}

export function buildPleasureGround() {
  const {put,clear}=reserve();
  for(const [cx,cz,rx,rz,turn,count,kind] of drifts) {
    const rand=randomStream(186613+cx*117+cz),c=Math.cos(turn),s=Math.sin(turn);
    for(let i=0,n=0;i<count*10 && n<count;i++) {
      const t=TAU*rand(),r=Math.sqrt(rand()),u=r*rx*Math.cos(t),v=r*rz*Math.sin(t);
      const x=cx+c*u-s*v,z=cz+s*u+c*v;
      if(openProspect(x,z)||!clear(x,z)||z<90)continue;
      const old=n===0 && kind!=='cherry',height=old?20+4*rand():(kind==='cherry'?8:11)+rand()*6-3*r;
      const tree=n%4===3?'hornbeam':n%5===2?'maple':kind;
      const width=height*(old?.031:.019);
      estateTree(x,terrain(x,z),z,height,width,tree,old);
      trees.push([x,z,width+.37]); put(x,z,x,z,old?6:4.3);
      n++;
    }
    // Offset the skirts from the stems. Intermittent flowers and fine
    // leaves use existing nearby instances on the higher tiers.
    const edge=turn+(cx<0?0:Math.PI);
    for(let i=0;i<24;i++) {
      const a=edge+.089*i+.2*rand(),b=.76+.38*rand(),u=rx*b*Math.cos(a),v=rz*b*Math.sin(a);
      const x=cx+c*u-s*v,z=cz+s*u+c*v;
      if(!clear(x,z)||openProspect(x,z)||z<89)continue;
      const y=terrain(x,z),h=.8+rand()*1.54;
      bush(x,y,z,h);
      treeWind('hazel',y,h,()=>{
        surface(39);
        for(let j=-1;j<=1;j++) {
          const dx=j*h*.34;
          tri([x-.061,y-.12,z-.04],[x+.06,y-.12,z+.04],[x+dx,y+h*.81,z+.2*j],0x684f35);
        }
        plume([x,y+h*.61,z],a,h*1.75,h*1.18,tint(0x56713c,.8+.3*rand()),71+i%7,3);
      });
      for(let j=0;j<5;j++){
        const p=x+Math.sin(a+j)*1.3,q=z+Math.cos(a+j)*1.3,Y=terrain(p,q);
        sward(p,Y,q,.16+rand()*.21);
        if(i%3===0)flowers(p,Y,q,.4+rand()*.45,j%3);
      }
    }
  }
  meadowFlowers(clear);
  surface(0);
}

// Linked hay bays. The hand-cut grass beside the axial promenade extends
// beyond the trees before it merges with the long grass of the park.
export function hayColour(x,z,col) {
  if(x< -182 || x>233 || z<86 || z>320)return col;
  const margin=Math.min(x+182,233-x,z-86,320-z,Math.abs(x+9*fall(174,307,z))-6);
  const h=fall(0,16,margin);
  const shadow=Math.sin(x*.075+z*.029+1.21*Math.cos(.066*z));
  const blade=Math.cos(.089*z-.077*x)+.34*Math.sin(x*.21+.134*z);
  const depth=hayDepth(x,z);
  const dry=h*(Math.max(0,.59*blade+.54*shadow)+.86*depth);
  // Cool, uneven turf beneath the deciduous groups. Blend each margin
  // independently of the camera so the shadow does not follow the eye.
  let skirt=0;
  for(const [a,b,rx,rz,turn] of drifts) {
    const dx=x-a,dz=z-b;
    if(Math.abs(dx)>rx*1.4 || Math.abs(dz)>rx*1.4)continue;
    const c=Math.cos(turn),s=Math.sin(turn);
    const u=(dx*c+dz*s)/rx,v=(dz*c-dx*s)/rz;
    skirt=Math.max(skirt,1-.63*(u*u+v*v));
  }
  const shade=h*(Math.max(0,.74*shadow-.56*blade)+.84*skirt);
  return col+65536*Math.round(17*dry-22*shade)+256*Math.round(6*dry-13*shade)+Math.round(4*dry-4*shade);
}

// Leave tongues of long grass on the outer slopes. The scythe follows
// the ground beneath the trees, leaving a generous verge on the walks.
// Centres, half lengths and widths are in metres, angles in radians.
const hayBanks=[
  [-19,128,12,3.5,1.14],[-32,151,10,3,.34],[-58,147,11,4,1.26],
  [-12,176,18,3.4,1.73],[-45,183,9,3,.55],[-56,218,12,4,.97],
  [-25,211,10,3,.28],[-101,196,16,4,1.91],[-144,193,13,3.6,1.36],
  [17,115,12,3.5,.95],[31,134,14,5,.5],[22,155,17,6,1.18],
  [12,192,14,3.7,1.86],[28,207,10,4,.35],[52,225,21,5,1.21],
  [6,243,14,3,1.69],[29,263,13,5,.44],[69,120,14,4,1.16],
  [82,149,17,4,.14],[90,191,19,6,1.47],[119,225,18,5,2.12]
].map(([x,z,a,b,angle])=>({x,z,a,b,c:Math.cos(angle),s:Math.sin(angle)}));

export function hayDepth(x,z) {
  if(z<95 || z>286 || x< -162 || x>142)return 0;
  let depth=0;
  for(const p of hayBanks) {
    const dx=x-p.x,dz=z-p.z;
    if(Math.abs(dx)>p.a+2 || Math.abs(dz)>p.a+2)continue;
    const u=(p.c*dx+p.s*dz)/p.a,v=(p.c*dz-p.s*dx)/p.b;
    const d=1-u*u-v*v;
    if(d>depth)depth=d;
  }
  return depth;
}

// Fine nodding seed heads catch light at the top of the sward. Group
// them in uneven handfuls, with the daisies nearest the cut turf.
function meadowFlowers(clear) {
  for(const {x,z,a,b,c,s} of hayBanks) {
    const rng=randomStream(187506+x*153+z);
    for(let n=0;n<32;n++){
      const t=rng()*TAU,r=Math.sqrt(rng()),u=a*r*Math.cos(t),v=b*r*Math.sin(t);
      const X=x+c*u-s*v,Z=z+s*u+c*v;
      if(!clear(X,Z))continue;
      const y=terrain(X,Z),h=(.22+.31*rng())*(1-.43*r*r);
      sward(X,y,Z,h);
      if(n%5===1)flowers(X,y,Z,.53+.29*rng(),r>.62?0:2);
      const stem=tint(0x89904a,.82+.25*rng());
      const spike=tint(n%4?0xc2af6c:0x998052,.89+.14*rng());
      grassWind(71,y);
      for(let j=0;j<5;j++){
        const turn=j*2.4+t,C=Math.cos(turn),S=Math.sin(turn);
        const f=X+C*.12,g=Z+S*.12,H=h*(.72+.38*rng());
        const tip=[f+C*.12+.07,y+H,g+S*.12];
        const p=[f-S*.017,y-.085,g+C*.017],q=[f+S*.017,y-.085,g-C*.017];
        tri(p,q,tip,0x41572e,stem,stem);
        const [i,k,l]=tip;
        if(j%2===0) {
          tri([i-S*.014,k-.032,l+C*.014],[i+S*.014,k-.032,l-C*.014],
              [i+C*.054+.025,k+.068,l+S*.054],stem,spike,spike);
        }
        const mid=[f+C*.045,y+H*.46,g+S*.045];
        tri(p,mid,[f+C*.22,y+H*.63,g+S*.22],0x445324,stem,tint(stem,1.18));
      }
    }
  }
}
