// Plates XVI and XVIII share a six-metre drive. Measure planting intervals
// along it, independently of the number of vertices used to survey a bend.
import {grassWind,flowerWind} from './herbs.js';
import {perch} from './birdPerches.js';
import {estateTree,plume} from './estateTrees.js';
import {limeDrive} from './parkroads.js';
import {roads} from './grounds.js';
import {gateX} from './parkGate.js';
import {terrain,trees} from './estate.js';
import {treeWind,randomStream,ring,tri,quad,tint,surface,TAU} from './mesh.js';

function alignment() {
  const line=[...limeDrive,...roads[0][0].slice(1)];
  const spans=[];
  let run=0;
  for(let i=1;i<line.length;i++) {
    let [x,z]=line[i-1];
    const [a,b]=line[i];
    if(a<=gateX) continue;
    if(x<gateX) {
      z+=(b-z)*(gateX-x)/(a-x);
      x=gateX;
    }
    const length=Math.hypot(a-x,b-z);
    if(!length) continue;
    spans.push({x,z,u:(a-x)/length,v:(b-z)/length,run,length});
    run+=length;
  }
  return {spans,run};
}

// Pack the distance from the centreline beside the existing shadow mask.
// At 32 cm per sample the interpolated distance resolves narrow wheel marks
// even on the steepest ground, without laying a second mesh over the turf.
export const driveSheet=[-490,-390,512];
export function markDrive(data,size) {
  const [left,top,width]=driveSheet, k=size/width;
  for(const {x,z,u,v,length,run} of alignment().spans) {
    const a=x+length*u,b=z+length*v;
    const i0=Math.floor((Math.min(x,a)-left-5)*k),i1=Math.ceil((Math.max(x,a)-left+5)*k);
    const j0=Math.floor((Math.min(z,b)-top-5)*k),j1=Math.ceil((Math.max(z,b)-top+5)*k);
    for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++) {
      const dx=left+(i+.5)/k-x,dz=top+(j+.5)/k-z;
      const d=Math.max(0,Math.min(length,u*dx+v*dz));
      // A coachman does not keep the axle dead on the survey line.
      const t=run+d,drift=.123*sin(t*.23)+.079*sin(.52*t)+.058*sin(.079*t);
      const value=255-Math.round(51*Math.hypot(dx-d*u+v*drift,dz-d*v-u*drift));
      const p=2*(j*size+i)+1;
      if(value>data[p]) data[p]=value;
    }
  }
}

const {sin,cos}=Math;
function avenueTree(x,z,h,rand,chestnut) {
  const y=terrain(x,z);
  return treeWind(chestnut?'chestnut':'lime',y,h,()=>growAvenueTree(x,y,z,h,rand,chestnut));
}
function growAvenueTree(x,y,z,h,rand,chestnut) {
  const r=h*((chestnut?.36:.275)+.073*rand()),w=h*(.019+rand()*.009);
  const hue=chestnut?tint(0x486830,.84+.29*rand()):[0x637836,0x73833a,0x576f31,0x657b38,0x596f36][Math.floor(rand()*5)];
  const bark=tint(chestnut?0x50392d:0x594b3c,.82+.32*rand());
  const phase=TAU*rand(),lean=h*(rand()-.5)*.099;
  trees.push([x,z,.37+w]);
  surface(39);
  // Fluted foot, a slight lean and a fork above carriage height.
  const foot=[x,y-.31,z],base=[x,y+.31+rand()*.26,z];
  const fork=[x+lean*cos(phase),y+h*(.22+.07*rand()),z+lean*sin(phase)];
  function limb(p,q,a,b,n) {
    const edge=(v,t,r)=>[v[0]+r*cos(t),v[1],v[2]+r*sin(t)];
    for(let i=0;i<n;i++) {
      const t=phase+TAU*i/n,s=t+TAU/n;
      quad(edge(p,t,a),edge(p,s,a),edge(q,s,b),edge(q,t,b),tint(bark,.88+.2*rand()));
    }
  }
  limb(foot,base,1.48*w,w,9);
  limb(base,fork,w,.72*w,9);
  limb(fork,[x,y+h*.83,z],w*.72,.035,6);
  for(let i=0;i<7;i++) {
    const t=phase+i*2.4,d=w*(1.75+rand()*1.1),u=cos(t),v=sin(t);
    const tip=[x+d*u,terrain(x+d*u,z+d*v)-.09,z+d*v];
    const root=[x+w*u*.8,y+w*(.59+rand()*1.14),z+w*v*.8];
    for(const s of [-1,1]) tri(root,[x+w*(u-.6*s*v),y-.12,z+w*(v+.6*s*u)],tip,bark);
  }
  // Young replacements have a short chestnut stake and a dark tie.
  if(h<9) {
    ring(x+.24,y-.18,z,.047,2.03,.042,0x886a48,6);
    ring(x+.09,y+1.58,z,.235,.07,.235,0x504331,8,.69);
  }
  const leaves=70+Math.floor(randomStream(Math.round(x*9973+z*871))()*10);
  plume([x,y+.71*h,z],phase,r*1.61,h*.66,hue,leaves);
  // A lime narrows to a high leader. Horse chestnut scaffolds sweep
  // outwards before turning up, ending in a broad, rounded dome.
  for(let i=0;i<15;i++) {
    const f=(i+rand()*.71)/15,t=phase+i*2.4;
    const d=r*(.65+.25*rand())*(1-(chestnut?.38:.67)*f*f);
    const level=h*((chestnut?.43:.41)+f*.45);
    const tip=[x+d*cos(t),y+level,z+d*sin(t)];
    const col=tint(hue,.74+.23*f+.23*rand());
    surface(39);
    const start=fork.map((v,k)=>v+([x,y+h*.83,z][k]-v)*f*.64);
    const elbow=[start[0]+d*.57*cos(t+.24),start[1]+(tip[1]-start[1])*(chestnut?.15:.38),start[2]+d*.57*sin(t+.24)];
    limb(start,elbow,w*(.48-.25*f),w*.22,4);
    limb(elbow,tip,w*.22,.026,4);
    const width=r*(.84+.29*rand())*(1-.23*f);
    const height=h*((chestnut?.28:.32)+.088*rand())*(1-.19*f);
    plume(tip,t+1.57,width,height,col,leaves);
    // Cream panicles stand upright on last year's shoots. Keep them
    // on the margins, where they catch the light in May.
    if(chestnut && h>10) {
      surface(249);
      for(let j=0;j<5;j++) {
        const a=t+(j-2)*.62,u=tip[0]+width*.35*cos(a),v=tip[2]+width*.35*sin(a);
        const y=tip[1]+height*(.11+.16*sin(i+4*j)),top=[u+.037*cos(t),y+.24+.062*cos(3*i+j),v];
        for(const b of [a,a+1.57]) {
          const dx=.063*cos(b),dz=.063*sin(b);
          tri([u-dx,y,v-dz],[u+dx,y,v+dz],top,0xc4b57c,0xffefdb,0xfff8dc);
        }
      }
      surface(39);
    }
    // The fine twigs follow the same silhouette in summer and winter.
    for(const s of [-1,1]) {
      const p=[tip[0]+width*.24*cos(t+s*.98),tip[1]+height*.24,tip[2]+width*.24*sin(t+s*.98)];
      tri(elbow,[elbow[0]+w*.09,elbow[1]+w*.13,elbow[2]+w*.12],p,bark);
    }
    if(i<9) for(const s of [-1,1]) {
      const a=t+s*1.18;
      const p=[tip[0]+width*.39*cos(a),tip[1]-height*(chestnut?.19:.28),tip[2]+width*.39*sin(a)];
      tri(elbow,[elbow[0]+w*.09,elbow[1]+w*.21,elbow[2]+w*.12],p,bark);
      plume(p,a,width*.54,height*.59,tint(col,.92),leaves);
    }
  }
  // Occasional basal shoots spring from the stool under older limes.
  if(!chestnut && h>12 && rand()<.44) {
    const angle=TAU*rand();
    for(let i=0;i<5;i++) {
      const a=angle+.34*i,d=w*(1.24+rand());
      const u=x+d*cos(a),v=z+d*sin(a),b=terrain(u,v);
      plume([u,b+.31,v],a,.54+rand()*.43,.59+rand()*.71,tint(hue,.87+rand()*.24),leaves);
    }
  }
  surface(0);
  return fork;
}

// Shorter mowing towards the house. The shoulders carry broken patches of
// grass, with a few pale flower heads and more straw on the upper banks.
function verge(point,run,occupied) {
  const rand=randomStream(184105);
  for(const side of [-1,1]) for(let d=12;d<run-14;d+=1.1+rand()*4.2) {
    const [a,b]=point(d,side*5.75);
    if(occupied(a,b)) continue;
    const width=rand()*1.95+.42,off=3.46+rand()**2*2.48;
    const long=d<run-65, height=(long?.16:.08)+rand()*(long?.27:.12);
    const bloom=long && off>3.85 && rand()<.26;
    const hue=rand()<.35?0x9e9c4d:0x727f36;
    for(let i=0;i<width*6;i++) {
      const [x,z]=point(d+(rand()-.5)*width*1.8,side*(off+.62*(rand()-.5)));
      const y=terrain(x,z),h=height*(.46+rand()*.72);
      grassWind(3,y);
      for(let j=0;j<5;j++) {
        const t=TAU*rand(),u=cos(t),v=sin(t),s=.034+rand()*.043;
        const r=h*(.24+.63*rand());
        tri([x-u*s,y-.11,z-v*s],[x+u*s,y-.11,z+v*s],
          [x-v*r,y+h*(.57+rand()*.55),z+u*r],tint(hue,.74+rand()*.49));
      }
      if(bloom && rand()<.36) {
        flowerWind(93,y);
        const tip=[x+.065,y+h+.14,z+.014];
        tri([x-.014,y-.09,z],[x+.014,y-.09,z+.016],tip,0x767c39);
        for(let j=0;j<4;j++) {
          const t=j*TAU/4;
          tri(tip,[tip[0]+.061*cos(t),tip[1]+.027,tip[2]+.061*sin(t)],
            [tip[0]-.061*sin(t),tip[1]+.027,tip[2]+.061*cos(t)],0xe5ddac);
        }
      }
    }
  }
  surface(0);
}

// Leave the court lawn open between the two groups on the inside of
// the bend and the deeper belt along the stable wall. Distances are in
// survey metres (south, west, height). Keep the row generator independent.
function frameCourt(occupied) {
  const inside=[[-53,-132,16],[-50,-128,13,1],[-51,-124,19],
    [-33,-105,16],[-39,-109,17],[-31,-99,12]];
  const stableSide=[[-25,-172,17],[-17,-169,19],[-10,-175,15],[-4,-165,19,-1],
    [2,-159,16],[8,-164,14],[9,-151,18],[17,-145,16],[11,-141,15],
    [22,-135,17],[21,-120,18],[24,-114,16],[18,-106,15],[18,-98,12],[19,-91,11]];
  for(const group of [inside,stableSide]) for(const [x,z,h,side] of group) {
    if(occupied(x,z)) continue;
    const fork=avenueTree(x,z,h,randomStream(1777+x+13*z),x>0);
    // The last pair of perches looks across the bend from the new groups.
    if(side) perch('driveBend',side,...fork,h,h*.266,.6*side,-.8*side);
    if(group===inside) continue;
    // Hazel below the high forks screens the service yard at saddle height.
    for(let j=0;j<5;j++) {
      const u=x-2+2*sin(j*1.24),v=z+2.8*cos(j*1.24);
      if(!occupied(u,v)) estateTree(u,terrain(u,v),v,3.65+1.6*sin(3.6*j+x),.065,'hazel');
    }
  }
}

// Fir and spruce hold their needles through the bare season. Set the
// tallest trees back towards the yards and let shorter, low-branched
// spruces break up the view beneath them. Leave the court lawn clear.
export function stableGrove(occupied) {
  const belt=[
    [-63,-183,10],[-59,-186,12],[-56,-182,8],[-53,-189,9],[-51,-185,13],
    [-48,-181,10],[-47,-187,9],[-44,-185,11],[-42,-189,8],[-40,-184,10],
    [-29,-187,9],[-35,-186,13],[-19,-185,11],[-41,-183,8],[-12,-183,10],
    [-32,-182,12],[-24,-182,13],[-6,-181,7],[-38,-179,10],[-16,-179,14],
    [-28,-178,11],[-9,-178,9],[-21,-177,10],[-34,-176,7],[3,-172,12],
    [-11,-171,13],[-5,-171,9],[-20,-171,6],[-1,-168,14],[-14,-167,8],
    [6,-166,11],[-8,-165,7],[14,-165,12],[1,-164,9],[9,-161,13],
    [26,-161,9],[16,-161,9],[-2,-160,9],[21,-160,11],[13,-158,10],
    [29,-157,8],[18,-156,11],[3,-155,8],[12,-155,7],[24,-154,12],
    [7,-153,6],[14,-152,14],[21,-149,12],[11,-148,10],[25,-148,10],
    [29,-147,10],[20,-144,8],[24,-143,12],[14,-143,7],[16,-141,10],
    [20,-139,14],[29,-138,11],[15,-137,8],[26,-136,9],[19,-132,10],
    [26,-130,13],[23,-125,10],[27,-125,10],[17,-124,9],[26,-120,12],
    [18,-118,8],[23,-117,7],[26,-116,9],[27,-112,10],[20,-112,9],
    [17,-111,8],[25,-109,8],[24,-105,12],[31,-103,9],[19,-102,7],
    [24,-101,9],[15,-101,6],[31,-99,12],[24,-97,11],[19,-95,8],
    [16,-94,7],[31.5,-90,11],[23.5,-88,9],[20,-87,6],[31,-87,8],
    [23.5,-84,7]
  ];
  for(const [x,z,h] of belt) {
    if(occupied(x,z) || trees.some(([u,v])=>Math.hypot(x-u,z-v)<2.4)) continue;
    const w=.021*h;
    trees.push([x,z,.37+w]);
    estateTree(x,terrain(x,z),z,h,w,h>11 && x%2!==0?'fir':'spruce',true);
  }
}

// The footpath divides two clumps below the fork. Keep the high backs
// towards the village. The low edge hides the windows at the bend but
// leaves a sliver of the hipped roof above it before the lawn opens.
function roofGlimpse(occupied) {
  const groups=[
    [-89,-106,9],[-88,-110,12],[-86,-105,10],[-82,-109,11],
    [-84,-117,11],[-83,-113,13],[-79,-119,12],[-77,-115,10],
    [-76,-145,9],[-72,-141,11],[-76,-137,10],[-71,-134,12],
    [-81,-126,12],[-79,-132,14],[-77,-124,11],[-75,-129,10],
    [-72,-124,13],[-70,-128,11],[-68,-122,10],[-66,-126,12],
    [-65,-120,10],[-62,-123,9],[-60,-118,10],[-57,-114,8],
    [-49,-133,6.15],[-46,-130,6.3],[-45,-126,7.05],[-43,-123,6.7],
    [-41,-126,7.1],[-40,-121,7.7],[-37,-123,7.1],[-36,-119,7.6],
    [-33,-118,6.8],[-34,-112,6.4],[-30,-113,6.7],
    [-34,-124,6.3],[-32.5,-120.5,5.9],[-28,-117,4.7]
  ];
  for(const [x,z,h] of groups) {
    if(occupied(x,z) || trees.some(([u,v])=>Math.hypot(x-u,z-v)<2.4)) continue;
    const w=.019*h;
    trees.push([x,z,.37+w]);
    estateTree(x,terrain(x,z),z,h,w,h>9?'fir':'spruce',true);
    const u=x-1.1,v=z-2;
    if(!occupied(u,v)) estateTree(u,terrain(u,v),v,Math.min(5.6,h*.82),.072,'hazel',true);
  }
}

export function buildAvenue(occupied) {
  const {spans,run}=alignment(),rand=randomStream(189504);
  const insideEnd=run-139,outerEnd=run-64;
  function point(d,offset=0) {
    const s=spans.find(s=>d<=s.run+s.length)??spans.at(-1);
    return [s.x+s.u*(d-s.run)-s.v*offset,s.z+s.v*(d-s.run)+s.u*offset];
  }
  function row(d,side,outer) {
    const off=outer?14.7:6.85;
    const [x,z]=point(d+(rand()-.5)*1.62,side*(off+(rand()-.5)*.79));
    if(occupied(x,z) || trees.some(([u,v])=>Math.hypot(x-u,z-v)<4.35)) return;
    const young=rand()<.055;
    const h=young?5.6+rand()*2.6:14.5+rand()*4.7+(outer?.8:0);
    const [fx,fy,fz]=avenueTree(x,z,h,randomStream(Math.floor(rand()*4294967296)),outer);
    if(!outer && !young && d<=insideEnd && d%82<11) {
      const [a,b]=point(d),length=Math.hypot(a-x,b-z);
      perch('drive'+Math.round(d),side,fx,fy,fz,h,h*.266,(a-x)/length,(b-z)/length);
    }
  }
  verge(point,run,occupied);
  // Distances back from the turning circle. Release the inside (right)
  // file first so the south wing appears before the central pavilion.
  for(let d=19;d<outerEnd;d+=10.6+rand()*1.55) {
    for(const side of [-1,1]) {
      if(side>0 && d>insideEnd) continue;
      row(d,side,false);
      if(d<314 || (d>419 && d<484) || (side>0 && d<380)) row(d,side,true);
    }
  }
  frameCourt(occupied);
  roofGlimpse(occupied);
}
