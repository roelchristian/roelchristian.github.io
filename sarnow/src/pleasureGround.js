// Three connected lawns between the glass range and the spring. Short
// groups mask the junctions while keeping the long windows on water open.
import {sweptGarden,cutEdge} from './groundcover.js';
import {terrain,trees,fall} from './estate.js';
import {register} from './exteriorDetail.js';
import {fern} from './parkFlora.js';
import {gardenSurface} from './gardenYear.js';
import {grassWind} from './herbs.js';
import {fromHill} from './grounds.js';
import {allParkSeats} from './parkSeats.js';
import {reserve} from './parkGroves.js';
import {estateTree,plume} from './estateTrees.js';
import {bush,flowers,sward} from './botany.js';
import {randomStream,surface,treeWind,TAU,tri,tint,ring} from './mesh.js';

const drifts=[
  // Northern garden, beech lawn, shaded approach to the spring
  [-73,100,16,7,-.32,8,'maple'],[-25,105,9,6,.66,4,'cherry'],
  [-83,133,15,9,.57,8,'beech'],[-61,159,13,7,1.2,6,'hornbeam'],
  [-24,164,16,7,1.45,6,'beech'],[-83,182,20,9,.94,9,'lime'],
  [-68,209,10,7,-.23,4,'beech'],[-37,234,13,9,-.68,6,'hornbeam'],
  // Flanks of the eastern lawn. Leave the main arch open.
  [-161,231,14,7,.27,5,'beech'],[-90,214,7,10,.82,4,'maple'],
  [-87,243,9,14,.37,5,'cherry'],[-162,260,22,11,-.8,9,'oak'],
  // Southern lawns. Two bays of open meadow below the chapel.
  [57,115,11,7,-.19,8,'oak'],[48,116,13,8,.54,6,'hornbeam'],
  [135,170,10,7,-.92,7,'beech'],[36,161,22,10,.96,10,'beech'],
  [105,175,12,7,-.31,7,'maple'],[73,215,21,11,.51,9,'lime'],
  [137,198,21,8,1.16,9,'oak'],[104,252,24,9,-.38,10,'oak'],
  [46,279,15,11,-.9,7,'alder']
];

// Distances perpendicular to the prospect, including room for a full crown.
export function openProspect(x,z) {
  if(Math.abs(x)<17) return true;
  if(Math.abs(x+39+.052*z)<12.5) return true;
  const [u,v]=fromHill(x,z);
  if(v>10 && v<355 && Math.abs(u)<19) return true;
  if(z>176 && z<400 && Math.abs(x+139-(z-176)*41/254.5)<19)return true;
  if(x>0 && z<200 && Math.abs(x-111*z/189)<14) return true;
  if(z>242 && z<312 && x>40 && x<120){
    // The southern seat looks obliquely through the edge of the oak
    // group. Reserve room for a mature crown along the forward ray.
    const {x:a,z:b,s,c}=allParkSeats.at(-1),u=x-a,w=z-b;
    if(w*c-u*s>0 && Math.abs(u*c+w*s)<9)return true;
  }
  return x>0 && z>172 && Math.abs(x-111)<14;
}

// Short curved runs, set out by hand behind the mown verges. The
// north stair is flanked by evergreen foliage even after leaf fall.
// The copper beech and the old limes already stand on the upper lawn.
const borders=[
  // First and last plant, count, habit, height, summer leaves, blossom.
  [-177,102,-183,105,5,'rhododendron',1.32,0x38543e,0xb26084],
  [-175,109,-170,106,4,'rhododendron',1.08,0x435f49,0xefcdc2],
  [-164,101,-158,104,5,'hazel',1.56,0x774340],
  [-84,109,-81,113,4,'hazel',1.23,0x78534a],
  [-74,112,-76,118,5,'rhododendron',1.38,0x395c46,0xc57c95],
  [-64,140,-70,144,5,'rhododendron',1.21,0x395849,0xf1d7cf],
  [-86,140,-92,138,4,'hazel',1.48,0x69403c],
  [57,139,60,147,6,'lilac',1.9,0x527442,0xa481c2],
  [60,152,56,155,4,'mockOrange',1.64,0x5d783d,0xfff6df],
  [68,161,73,164,5,'peony',.75,0x406142,0xc95570],
  [76,164,79,161,4,'lilac',1.66,0x61783d,0xceabd1],
  [83,175,78,180,5,'peony',.68,0x476436,0xf3cec5],
  [68,176,64,180,5,'mockOrange',1.54,0x52743b,0xfff8e9],
  [55,170,58,176,5,'lilac',1.85,0x4d7140,0xaa8bbf]
];

function shrubBorder(g,put) {
  for(const [a,b,u,v,n,kind,height,leaf,col] of borders){
    const rng=randomStream(186007+937*a+71*b);
    const lilac=kind==='lilac',evergreen=kind==='rhododendron',peony=kind==='peony';
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,x=a+(u-a)*t+.8*(rng()-.5),z=b+(v-b)*t+.8*(rng()-.5);
      const h=height*(.63+.32*Math.sin(Math.PI*t)+.2*rng());
      if(openProspect(x,z))continue;
      const y=g(x,z),green=tint(leaf,.84+.27*rng());
      put(x,z,x,z,h*.71+.9);
      if(!evergreen)bush(x,y,z,h*.9);
      treeWind('hazel',y,h,()=>{
        surface(peony?71:39);
        for(let j=0;j<3;j++){
          const k=x+2.4*j;
          tri([x-.04,y-.14,z],[x+.04,y-.14,z+.03],
            [x+.27*h*Math.cos(k),y+.81*h,z+.27*h*Math.sin(k)],peony?0x415632:0x634d3a);
        }
        plume([x,y+.52*h,z],x,1.62*h,1.11*h,green,evergreen?69:71,3);
        if(!col)return;
        // Short racemes in May. The broad peony heads follow in June.
        surface(peony?33:249,peony?1+i:0);
        for(let j=0;j<8;j++){
          const p=j*2.4+z,r=(.12+.39*rng())*h;
          const X=x+r*Math.cos(p),Z=z+r*Math.sin(p),Y=y+.98*h-.48*r;
          const radius=kind==='mockOrange'?.063:.104,tip=lilac?.27:.12;
          const hue=tint(col,.9+.18*rng());
          for(let k=0;k<2;k++){
            const q=p+k*1.57,dx=radius*Math.cos(q),dz=radius*Math.sin(q);
            tri([X-dx,Y,Z-dz],[X+dx,Y,Z+dz],[X+dx*.31,Y+tip,Z+dz*.31],
              tint(hue,.7),hue,tint(hue,1.18));
          }
        }
      });
    }
  }
}

// These plants vanish with the first flush of leaves. Keep the broad
// views clear and the drifts on the lawn side of the gravel throughout.
function springBanks(g){
  for(const [x,z,a,b] of [[-165,107,3,1.25],[-121,122,5,2],[-79,115,4,2],
    [-62,126,3,6],[-80,138,5,2],[-68,160,6,2]]){
    const rng=randomStream(188512+x*79+z);
    surface(246);
    for(let i=0;i<30;i++){
      const t=TAU*rng(),r=Math.sqrt(rng());
      const u=x+a*r*Math.cos(t),v=z+b*r*Math.sin(t),y=g(u,v);
      const h=.16+.12*rng(),p=[u+.04,y+h,v],c=i%5===0?0xf4edd7:0x949dd5;
      tri([u-.03,y-.055,v-.01],[u+.03,y-.055,v+.01],p,0x496136);
      tri([u,y+.01,v],[u+.048,y+.05,v],[u+.11,y+h*.92,v+.04],0x688340);
      tri([u-.032,y+h+.07,v],[u+.109,y+h+.06,v],p,c,c,0x735d94);
      tri([p[0],y+h+.052,v-.06],[p[0],y+h+.062,v+.06],p,c);
    }
    // Fronds only resolve at walking distance on the detailed renderer.
    const feet=[-1,1].map(s=>{
      const u=x+s*a*.52,v=z+b*.25;
      return [u,g(u,v),v];
    });
    register([x,g(x,z),z],Math.max(a,b)+1,()=>{
      const rand=randomStream(188218+z);
      for(const foot of feet)fern(...foot,rand);
      surface(0);
    });
  }
}

// Drops of yellow appear beneath the arching sprays of the laburnum.
function laburnum(x,y,z,h){
  const rng=randomStream(1871+x);
  trees.push([x,z,.54]);
  treeWind('maple',y,h,()=>{
    surface(39);
    ring(x,y-.3,z,.15,h*.77,.049,0x625034,5);
    for(let i=0;i<9;i++){
      const a=2.4*i,c=Math.cos(a),s=Math.sin(a),r=2.05-i*.125;
      const b=y+1.38+i*.29,p=[x+c*r,b+1.18,z+s*r];
      surface(39);
      tri([x-.08*s,b,z+.08*c],[x+.08*s,b,z-.08*c],p,0x715940);
      plume(p,a,2.45,2.1,tint(0x799041,.84+.23*rng()),73);
      surface(249);
      for(let j=0;j<6;j++){
        const q=a+j*2.4,u=p[0]+.8*Math.cos(q),v=p[2]+.8*Math.sin(q),Y=p[1]-.39-.19*rng();
        const tip=[u+.024,Y-.24-.17*rng(),v+.04];
        tri([u-.07,Y,v],[u+.07,Y,v],tip,0xffe777,0xecc139,0xd49c23);
        tri([u,Y,v-.065],[u,Y,v+.065],tip,0xffe67b,0xeac633,0xd8aa22);
      }
    }
  });
}

export function buildPleasureGround(g=terrain) {
  const {put,clear}=reserve();
  // Keep the clipped courts, the lateral seats and the existing
  // collection free of self-sown trees and long grass.
  for(const x of [-36,-24,-12,0,12,24,36])put(x,107,x,143,8);
  for(const x of [-45,45])put(x,144.5,x,144.5,5.9);
  put(-75,116,-75,116,8);
  put(-88,155,-88,155,5);
  shrubBorder(g,put);
  springBanks(g);
  for(const [x,z,kind,h] of [[-66,124,'lime',14],[-86,121,'maple',9],
    [62,131,'cherry',7],[65,146,'laburnum',5.6],[57,163,'cherry',6.4]]){
    if(openProspect(x,z)||!clear(x,z))continue;
    const y=g(x,z);
    if(kind==='laburnum')laburnum(x,y,z,h);
    else {
      estateTree(x,y,z,h,h*.024,kind);
      trees.push([x,z,h*.024+.37]);
      if(kind==='lime')treeWind('lime',y,h,()=>{
        for(let i=0;i<5;i++){
          const t=i*2.4;
          plume([x+2.6*Math.cos(t),y+h*(.48+i*.08),z+2.6*Math.sin(t)],t,5,3.3,0x95a572,74);
        }
      });
    }
    put(x,z,x,z,6);
  }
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
      if(!clear(x,z)||openProspect(x,z)||z<89 || (x>59 && x<95 && z>120 && z<146))continue;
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
  meadowFlowers((x,z)=>Math.abs(x)>cutEdge(z)+.75 && !sweptGarden(x,z) && clear(x,z));
  surface(0);
}

// Precompute the rotated masks once for all terrain samples.
const shadeMasks=drifts.map(([x,z,a,b,t])=>({x,z,a,b,c:Math.cos(t),s:Math.sin(t)}));

// Linked hay bays. The hand-cut grass beside the axial promenade extends
// beyond the trees before it merges with the long grass of the park.
export function hayColour(x,z,col) {
  if(x< -182 || x>233 || z<86 || z>320)return col;
  const margin=Math.min(x+182,233-x,z-86,320-z,Math.abs(x)-6,
    Math.max(Math.abs(x)-42,z-146));
  if(margin<=0)return col;
  const h=fall(0,16,margin);
  const shadow=Math.sin(x*.075+z*.029+1.21*Math.cos(.066*z));
  const blade=Math.cos(.089*z-.077*x)+.34*Math.sin(x*.21+.134*z);
  const depth=hayDepth(x,z);
  const dry=h*(Math.max(0,.59*blade+.54*shadow)+.86*depth);
  // Cool, uneven turf beneath the deciduous groups. Blend each margin
  // independently of the camera so the shadow does not follow the eye.
  let skirt=0;
  for(const p of shadeMasks) {
    const dx=x-p.x,dz=z-p.z;
    if(Math.abs(dx)>p.a*1.4 || Math.abs(dz)>p.a*1.4)continue;
    const u=(dx*p.c+dz*p.s)/p.a,v=(dz*p.c-dx*p.s)/p.b;
    skirt=Math.max(skirt,1-.63*(u*u+v*v));
  }
  const shade=h*(Math.max(0,.74*shadow-.56*blade)+.84*skirt);
  return col+65536*Math.round(17*dry-22*shade)+256*Math.round(6*dry-13*shade)+Math.round(4*dry-4*shade);
}

// Leave tongues of long grass on the outer slopes. The scythe follows
// the ground beneath the trees, leaving a generous verge on the walks.
// Centres, half lengths and widths are in metres, angles in radians.
const hayBanks=[
  // First cut on the sunny shoulder below the south return.
  [22,228,10,4,1.4],[74,233,11,4,.39],[132,226,11,4,1.17],
  [145,230,13,4,1.14],[154,228,12,4,1.6],[121,229,10,3,.4],
  // The wider bay and the tongue of turf above the landing.
  [37,261,11,4,1.12],[25,269,13,4,1.79],[76,256,12,4,1.36],
  [89,268,12,4,.42],[112,248,10,3,1.18],[139,260,16,5,1.4],[154,265,13,4,1.19],
  // Last cut beyond the spring, clear of the Seehaus prospect.
  [-24,228,10,3,.55],[-25,245,12,4,.28],[-69,236,12,4,1.13],
  [-41,258,14,4,1.64],[-93,258,13,4,-.34],[-80,270,14,4,.31],
  [-153,250,12,3.6,1.14],[-25,277,8,3,.4]
].map(([x,z,a,b,angle])=>({x,z,a,b,c:Math.cos(angle),s:Math.sin(angle)}));

export function hayDepth(x,z) {
  if(z<214 || z>286 || x< -166 || x>166 || Math.abs(x)<cutEdge(z)+.75 || sweptGarden(x,z))return 0;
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

// Dry one strip at a time. Lay a handful of stems on the actual
// ground, obliquely to the sweep of the scythe. The third day they
// are gathered into low cocks beyond the closely mown lawns.
function swath(x,z,c,s,lot,clear){
  const u=x+c*.8-s*.18,v=z+s*.8+c*.18;
  if(!clear(u,v))return;
  const y=terrain(x,z),h=terrain(u,v);
  gardenSurface(24,'swath'+lot);
  for(let j=-1;j<=1;j++){
    const d=.078*j;
    tri([x-s*d,y+.025,z+c*d],[x-s*(d+.15),y+.081,z+c*(d+.15)],
      [u+.14*j*c,h+.053,v+.14*j*s],0x93824c,0xd7bc7b,0xb3a259);
  }
}

function cock(x,z,lot,clear){
  if(openProspect(x,z))return false;
  const y=terrain(x,z),points=[];
  for(let i=0;i<8;i++){
    const a=TAU*i/8,r=.49+.061*Math.sin(5*a);
    const u=x+r*Math.cos(a),v=z+r*Math.sin(a);
    if(!clear(u,v))return false;
    const h=terrain(u,v);
    if(Math.abs(h-y)>.16)return false;
    points.push([[u,h-.085,v],[x+.76*(u-x),y+.37+.03*Math.cos(3*a),z+.76*(v-z)]]);
  }
  gardenSurface(24,'cock'+lot);
  for(let j=0;j<8;j++) {
    const [p,q]=points[j],[r,t]=points[(j+1)%8],k=tint(0xb09655,.87+.17*Math.sin(1.7*j));
    tri(p,q,r,0x847142,k,0x796132);
    tri(q,t,r,k,0xc3a864,0x856e3e);
    tri(q,t,[x+.093,y+.66,z-.045],k,0xbc9e62,0xd5be79);
    tri(q,[x+1.04*(p[0]-x),p[1]+.15,z+1.04*(p[2]-z)],t,0x9d8042,0xcab070,0xc5aa64);
  }
  return true;
}

// Fine nodding seed heads catch light at the top of the sward. Group
// them in uneven handfuls, with the daisies nearest the cut turf.
function meadowFlowers(clear) {
  for(const {x,z,a,b,c,s} of hayBanks) {
    // The sunny lawns are cut first, the far side of the spring last.
    const lot=x<0?2:z<240?0:1;
    let gathered=false;
    const rng=randomStream(187506+x*153+z);
    for(let n=0;n<32;n++){
      const t=rng()*TAU,r=Math.sqrt(rng()),u=a*r*Math.cos(t),v=b*r*Math.sin(t);
      const X=x+c*u-s*v,Z=z+s*u+c*v;
      if(!clear(X,Z))continue;
      const y=terrain(X,Z),h=(.22+.31*rng())*(1-.43*r*r);
      sward(X,y,Z,.071);
      if(n%5===1)flowers(X,y,Z,.32+.18*rng(),r>.62?0:2);
      if(n%3===0)swath(X,Z,c,s,lot,clear);
      if(!gathered)gathered=cock(X,Z,lot,clear);
      const stem=tint(0x89904a,.82+.25*rng());
      const spike=tint(n%4?0xc2af6c:0x998052,.89+.14*rng());
      grassWind(71,y);
      // Stubble stays under the taller crop. Fresh, lower shoots
      // in spring and after the cut have no seed heads.
      tri([X-.035,y-.07,Z],[X+.035,y-.07,Z],[X+.041,y+.108,Z+.032],0x6b713e,0x777737,0xc4b378);
      gardenSurface(3,'second'+lot);
      for(const sign of [-1,1])
        tri([X-.05,y-.062,Z],[X+.05,y-.062,Z],[X+sign*.108,y+h*.55,Z+.1*sign],0x526632,0x6e813b,0x96a855);
      gardenSurface(3,'hay'+lot);
      for(let j=0;j<3;j++){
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
