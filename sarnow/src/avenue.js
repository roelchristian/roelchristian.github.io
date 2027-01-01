import {roots,shoot,sward} from './botany.js';
// The six-metre park drive widens at the turn. Measure planting intervals
// along it, independently of the number of vertices used to survey a bend.
import {grassWind,flowerWind} from './herbs.js';
import {perch} from './birdPerches.js';
import {estateTree,plume} from './estateTrees.js';
import {limeDrive} from './parkroads.js';
import {courtGateZ,courtYewCentres,courtLimeRows,courtLimeDistances,courtLimes} from './palaceThresholds.js';
import {roads} from './grounds.js';
import {gateX} from './parkGate.js';
import {terrain,trees,treeWithin} from './estate.js';
import {sideLimb,twigSpray,crownForks,treeWind,randomStream,ring,tri,quad,tint,surface,TAU} from './mesh.js';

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
function growAvenueTree(x,y,z,h,rand,chestnut,formal=false,age) {
  // Separate the surviving old limes from ordinary mature trees and
  // the staked replacements. Keep a separate stream for each renewal.
  const veteran=age==='veteran' || !chestnut && h>15 && x< -150 && Math.sin(67*x+17*z)>.66;
  const inner=age && Math.abs(x)===courtLimeRows[0];
  const r=Math.min(inner?7.35:Infinity,h*((chestnut?.36:.275)+.073*rand())*(veteran?1.18:1));
  const w=h*(.019+rand()*.009)*(veteran?1.56:1);
  const hue=chestnut?tint(0x486830,.84+.29*rand()):[0x637836,0x73833a,0x576f31,0x657b38,0x596f36][Math.floor(rand()*5)];
  const bark=tint(chestnut?0x50392d:0x594b3c,.82+.32*rand());
  const phase=TAU*rand(),lean=h*(rand()-.5)*.099;
  trees.push([x,z,.37+w]);
  roots(x,y,z,w);
  surface(39);
  // Fluted foot, a slight lean and a fork above carriage height.
  const foot=[x,y-.31,z],base=[x,y+.31+rand()*.26,z];
  const split=age && h>12 ? (inner?4.5:3.25)+1.5*rand() : h*(.22+.07*rand());
  const fork=[x+lean*cos(phase),y+split,z+lean*sin(phase)];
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
  crownForks(chestnut?"chestnut":"lime",fork,[x,y+h*.83,z],phase,h,w,bark,!formal);
  for(let i=0;i<7;i++) {
    const t=phase+i*2.4,d=Math.min(age?2.32:Infinity,w*(1.75+rand()*1.1)),u=cos(t),v=sin(t);
    const tip=[x+d*u,terrain(x+d*u,z+d*v)-.09,z+d*v];
    const root=[x+w*u*.8,y+w*(.59+rand()*1.14),z+w*v*.8];
    for(const s of [-1,1]) tri(root,[x+w*(u-.6*s*v),y-.12,z+w*(v+.6*s*u)],tip,bark);
  }
  if(veteran) {
    // Second leader, old pruning scar with a rolled lip and narrow
    // radial checks on the old exposed wood.
    const a=phase+1.1,u=cos(a),v=sin(a);
    const crotch=age?fork:[x+w*.5*u,y+h*.187,z+w*.5*v];
    const limbEnd=[x+u*r*.65,y+h*.57,z+v*r*.65];
    limb(crotch,limbEnd,.66*w,.19*w,6);
    const scar=(b,d,k)=>[x+u*w*k-v*w*d,y+1.65+w*b,z+v*w*k+u*w*d];
    const edge=(t,r,k)=>scar(r*sin(t),.77*r*cos(t),k);
    for(let j=0;j<10;j++){
      const b=j*TAU/10,e=b+TAU/10;
      quad(edge(b,.56,.84),edge(e,.56,.84),edge(e,.39,1.04),edge(b,.39,1.04),tint(bark,1.24));
      tri(edge(b,.39,1.04),edge(e,.39,1.04),scar(0,0,.98),j%3?0x49352a:0x372a23);
    }
    if(age && !inner) {
      // A scattering of leathery ivy leaves along the outward root flare.
      surface(34);
      for(let i=0;i<14;i++) {
        const a=i*2.4,u=x+Math.sign(x)*(1.32+.37*sin(3*a)),v=z+.76*cos(a);
        const b=terrain(u,v)+.06,r=.095+.036*cos(a);
        quad([u-r,b,v],[u,b+.044,v+r],[u+r,b,v],[u,b-.022,v-r],i%2?0x39502b:0x435a2c);
      }
      surface(39);
    }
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
  const sprays=age==='new'?5:age==='young'?7:formal?8:15;
  for(let i=0;i<sprays;i++) {
    const f=(i+rand()*.71)/sprays,t=phase+i*2.4;
    const d=r*(.65+.25*rand())*(1-(chestnut?.38:.67)*f*f);
    const level=h*((chestnut?.43:.41)+f*.45)-(age && !inner && h>12?1.2*(1-f):0);
    const tip=[x+d*cos(t),y+level,z+d*sin(t)];
    const col=tint(hue,.74+.23*f+.23*rand());
    surface(39);
    const start=fork.map((v,k)=>v+([x,y+h*.83,z][k]-v)*f*.64);
    const elbow=[start[0]+d*.57*cos(t+.24),start[1]+(tip[1]-start[1])*(chestnut?.15:.38),start[2]+d*.57*sin(t+.24)];
    limb(start,elbow,w*(.48-.25*f),w*.22,4);
    shoot(chestnut?'chestnut':'lime',tip,h,t,y,leaves);
    limb(elbow,tip,w*.22,.026,4);
    if(!formal) twigSpray(chestnut?'chestnut':'lime',tip,t,h*(.105+.033*sin(3*t)),.026,bark,i<11);
    const width=r*(.84+.29*rand())*(1-.23*f);
    const height=h*((chestnut?.28:.32)+.088*rand())*(1-.19*f);
    plume(tip,t+1.57,width,height,col,leaves);
    // Repeated avenue trees keep their full trunk and scaffold. Avoid
    // generating thousands of fine twig forks in the four straight rows.
    // Short hanging cymes and the persistent pale bracts share the summer
    // fruit calendar. Restrict them to the lower, outward-facing sprays.
    if(age && h>12 && i<3) {
      surface(104);
      for(let j=-1;j<=1;j++) {
        const a=t+j*.54,u=tip[0]+width*.32*cos(a),v=tip[2]+width*.32*sin(a);
        const b=tip[1]-height*(.24+.065*cos(i+j));
        const end=[u+.078*cos(a),b-.21,v+.078*sin(a)];
        tri([u-.036,b,v-.028],[u+.036,b,v+.028],end,0xc4c169);
        tri(end,[u-.041,b-.245,v+.058],[u+.105,b-.295,v-.033],0xebe0a0);
      }
    }
    if(formal) continue;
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
      const joint=elbow.map((v,k)=>v+(.37+s*.12)*(tip[k]-v));
      if(i<6 || (i<10 && s<0))sideLimb(chestnut?'chestnut':'lime',joint,p,w*.103,bark,t+s*.98);
      else {
        const dx=w*.09*sin(t+s*.98),dz=-w*.09*cos(t+s*.98);
        tri([joint[0]-dx,joint[1],joint[2]-dz],[joint[0]+dx,joint[1],joint[2]+dz],p,bark);
      }
      twigSpray(chestnut?'chestnut':'lime',p,t+s*.98,h*.073,w*.045,bark);
    }
    if(i<9) for(const s of [-1,1]) {
      const a=t+s*1.18;
      const p=[tip[0]+width*.39*cos(a),tip[1]-height*(chestnut?.19:.28),tip[2]+width*.39*sin(a)];
      tri(elbow,[elbow[0]+w*.09,elbow[1]+w*.21,elbow[2]+w*.12],p,bark);
      twigSpray(chestnut?'chestnut':'lime',p,a,h*.103,w*.055,bark);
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
    const width=rand()*1.95+.42,off=(d<run-260?3.46:4.02)+rand()**2*2.48;
    const long=d<run-210, height=(long?.16:.08)+rand()*(long?.27:.12);
    const bloom=long && off>3.85 && rand()<.26;
    const hue=rand()<.35?0x9e9c4d:0x727f36;
    for(let i=0;i<width*6;i++) {
      const [x,z]=point(d+(rand()-.5)*width*1.8,side*(off+.62*(rand()-.5)));
      const y=terrain(x,z),h=height*(.46+rand()*.72);
      sward(x,y,z,h);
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

// Six low yew panels leave clear intervals along the grille. Follow
// the sloping lawn with a battered face and a narrow bevel at the cut.
function courtYew(x) {
  const z=courtGateZ-1.525,datum=terrain(x,z);
  surface(34);
  const profile=u=>[[-.575,-.11],[-.51,.48],[-.43,.56],[.43,.56],[.51,.48],[.575,-.11]]
    .map(([v,h])=>[x+u,(h>0?datum:terrain(x+u,z+v))+h,z+v]);
  let a=profile(-2);
  const end=p=>{
    quad(p[0],p[1],p[4],p[5],0x314225);
    quad(p[1],p[2],p[3],p[4],0x42542b);
  };
  end(a.slice().reverse());
  for(let i=1;i<=4;i++) {
    const b=profile(i-2);
    for(let j=0;j<5;j++)
      quad(a[j],a[j+1],b[j+1],b[j],j===2?0x475d31:j===1||j===3?0x40552a:0x304225);
    a=b;
  }
  end(a);
  surface(0);
}

// Reuse the early woodland flower calendar in both renderers. Snowdrops
// nod from a bent stem, while the occasional crocus opens upwards.
function bulbs(x,y,z,rand) {
  surface(246);
  const species=rand(),drop=species<.44,h=drop?.19+.05*rand():.115;
  if(species>.69) {
    const violet=species>.84;
    const heart=[x,y+h,z];
    tri([x-.01,y-.02,z],[x+.01,y-.02,z],heart,0x557734);
    for(let k=0;k<5;k++) {
      const a=k*TAU/5;
      tri(heart,[x+.063*cos(a),y+h+.032,z+.063*sin(a)],
        [x+.063*cos(a+1.2),y+h+.04,z+.063*sin(a+1.2)],violet?0x7357ab:0xfff8e0);
    }
    return;
  }
  const tip=[x+.038,y+h,z],head=[x+.078,y+h-.025,z];
  tri([x-.012,y-.05,z-.01],[x+.012,y-.05,z+.01],tip,0x597344);
  if(drop) tri(tip,[x+.03,y+h-.022,z],head,0x678454);
  const [u,b,v]=drop?head:tip;
  for(let i=0;i<3;i++) {
    const a=TAU*i/3,r=drop?.034:.049,t=b+(drop?-.063:.06);
    tri([u,b,v],[u+r*cos(a),t,v+r*sin(a)],
      [u+r*cos(a+1.85),t,v+r*sin(a+1.85)],drop?0xf4f4df:0xbda7cf);
  }
}

// Leave the drive and the final 64 m closely shorn. Only the outer
// stools carry longer grass. Keep the walking surface clear on both sides.
function limeGrass(side,z,i) {
  const rand=randomStream(23441+111*i+side);
  for(const outer of [false,true]) for(let j=0;j<(outer?8:4);j++) {
    const x=side*(outer?courtLimeRows[1]+.62+rand()*1.48:courtLimeRows[0]-2.4+rand()*1.7);
    const v=z+(rand()-.5)*(outer?2.6:5.8),y=terrain(x,v),h=outer?.16+rand()*.15:.055+rand()*.035;
    sward(x,y,v,h);
    grassWind(3,y);
    for(let k=0;k<3;k++) {
      const a=TAU*rand(),u=cos(a),w=sin(a);
      tri([x-.044*u,y-.07,v-.044*w],[x+.044*u,y-.07,v+.044*w],
        [x-.1*w,y+h*(.63+.37*rand()),v+.1*u],outer?0x7a883e:0x70813e);
    }
    if(outer && i%3!==0 && j%3===0) bulbs(x,y,v,rand);
  }
  surface(0);
}

// The first four survivors mark the end of the bend. Draw the clumps
// back beyond both promenades and let the grass open up towards the gates.
function frameCourt(occupied) {
  for(const {x,z,h,age} of courtLimes) {
    const side=Math.sign(x),distance=courtGateZ-z,y=terrain(x,z);
    const rand=randomStream(187504+1171*x+7919*((distance-16)/8));
    const fork=treeWind('lime',y,h,()=>growAvenueTree(x,y,z,h,rand,false,true,age));
    if(Math.abs(x)===courtLimeRows[0] && distance===courtLimeDistances.at(-1))
      perch('driveBend',side,...fork,h,h*.266,-side,0);
  }
  for(const [x,z,h,kind] of [
    [-30,-297,13,'hornbeam'],[-35,-293,17,'beech'],[-29,-291,4,'yew'],
    [32,-298,16,'beech'],[28,-294,12,'hornbeam'],[34,-292,4.5,'yew']
  ]) {
    if(occupied(x,z) || treeWithin(x,z,3.5)) continue;
    const y=terrain(x,z),w=.02*h;
    trees.push([x,z,.37+w]);
    if(kind==='yew') treeWind(kind,y,h,()=>{
      surface(39);
      ring(x,y-.13,z,w,h*.8,.04,0x473327,5);
      for(let i=0;i<3;i++) plume([x,y+h*(.26+.22*i),z],i*2.4,4.6-.7*i,h*.59,0x314628,69,1);
      surface(0);
    });
    else estateTree(x,y,z,h,w,kind);
  }
}

export {stableGrove} from './stableGrove.js';

// Low evergreen shoulders veil the lower windows outside the open
// forecourt. A second stand on the inside of the bend breaks the view
// from the old meadow road and backs the northern file of limes.
function roofGlimpse(occupied) {
  const groups=[
    [-89,-106,9],[-88,-110,12],[-86,-105,10],[-82,-109,11],
    [-84,-117,11],[-83,-113,13],[-79,-119,12],[-77,-115,10],
    [-76,-145,9],[-72,-141,11],[-76,-137,10],[-71,-134,12],
    [-81,-126,12],[-79,-132,14],[-77,-124,11],[-75,-129,10],
    [-72,-124,13],[-70,-128,11],[-68,-122,10],[-66,-126,12],
    [-65,-120,10],[-62,-123,9],[-60,-118,10],[-57,-114,8],
    [-59,-215,13],[-53,-218,15],[-48,-220,10],[-57,-225,12],
    [-50,-229,14],[-45,-234,11],[-53,-238,10],[-46,-244,8],
    [-52,-262,12],[-47,-266,13],[-41,-265,8],[-44,-272,10],
    [-38,-276,7],[-43,-281,9],[-37,-286,6],[-34,-280,5]
  ];
  for(const [x,z,h] of groups) {
    if(occupied(x,z) || treeWithin(x,z,2.4)) continue;
    const w=.019*h;
    trees.push([x,z,.37+w]);
    estateTree(x,terrain(x,z),z,h,w,h>9?'fir':'spruce',true);
    const u=x-1.1,v=z-2;
    if(!occupied(u,v)) estateTree(u,terrain(u,v),v,Math.min(5.6,h*.82),.072,'hazel',true);
  }
}

export function buildAvenue(occupied) {
  const {spans,run}=alignment(),rand=randomStream(189504);
  const insideEnd=run-272,outerEnd=run-248;
  function point(d,offset=0) {
    const s=spans.find(s=>d<=s.run+s.length)??spans.at(-1);
    return [s.x+s.u*(d-s.run)-s.v*offset,s.z+s.v*(d-s.run)+s.u*offset];
  }
  // Choose pairs from mature trees that survived the drive and gate
  // clearances. A gap on one side should not leave a stray flight perch.
  let lastPair=-65;
  function row(d,side,outer) {
    const off=outer?14.7:6.85;
    const [x,z]=point(d+(rand()-.5)*1.62,side*(off+(rand()-.5)*.79));
    // With x south and z west, positive offsets face the meadow.
    // Reserve a second brief opening onto the roof of the north tower.
    if(side>0 && ((x> -396 && x< -245) || (x> -205 && x< -166)))return;
    if(occupied(x,z) || treeWithin(x,z,4.35)) return;
    // A short run beside the old lime has been replanted together.
    // Preserve the random draw and the perches on the older trees.
    const young=d>70 && (rand()<.055||(!outer&&side<0&&d>189&&d<222));
    const h=young?5.6+rand()*2.6:14.5+rand()*4.7+(outer?.8:0);
    const [fx,fy,fz]=avenueTree(x,z,h,randomStream(Math.floor(rand()*4294967296)),outer||d<70);
    if(!outer && !young && d<=insideEnd && d-lastPair>=65) {
      const [a,b]=point(d),length=Math.hypot(a-x,b-z);
      return [side,fx,fy,fz,h,h*.266,(a-x)/length,(b-z)/length];
    }
  }
  verge(point,run,occupied);
  // Release both files before the formal avenue. The outer walk
  // ends beside the last bend, well short of the first paired limes.
  for(let d=19;d<outerEnd;d+=10.6+rand()*1.55) {
    const pair=[];
    for(const side of [-1,1]) {
      if(side>0 && d>insideEnd) continue;
      const branch=row(d,side,false);
      if(branch)pair.push(branch);
      if(d<135 || (d>414 && d<520) || (side<0 && d<285)) row(d,side,true);
    }
    if(pair.length===2){
      for(const branch of pair)perch('drive'+Math.round(d),...branch);
      lastPair=d;
    }
  }
  // The paired chestnuts begin beyond the new stable turn. The crown
  // uses the same compact scaffold as the court limes on small screens.
  const seeds=randomStream(188512);
  for(let i=0;i<4;i++)for(const side of [-1,1]){
    const x=62+9*i,z=-255+side*8,h=14.5+1.3*seeds(),y=terrain(x,z);
    if(occupied(x,z) || treeWithin(x,z,4.35))continue;
    treeWind('chestnut',y,h,()=>growAvenueTree(x,y,z,h,seeds,true,true));
  }
  frameCourt(occupied);
  for(const side of [-1,1]) {
    for(const u of courtYewCentres) courtYew(side*u);
    for(const distance of courtLimeDistances) limeGrass(side,courtGateZ-distance,distance);
  }
  roofGlimpse(occupied);
}
