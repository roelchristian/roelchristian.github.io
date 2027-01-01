import {buildMilestones} from './hillMilestones.js';
import {fern,flower} from './parkFlora.js';
import {bush,sward} from './botany.js';
import {spray} from './canopy.js';
import {treeWind} from './mesh.js';
import {castleClearing} from './castlePlan.js';
import {prospect} from './carpathians.js';
import {sedgeWind} from './herbs.js';
import {estateTree} from './estateTrees.js';
import {BELWEDER,bridleway,hillFootpath,hillDistance,southernPromenade,woodlandWalk,retreatCentres} from './hillPlan.js';
import {register} from './exteriorDetail.js';
import {ledges,along,flights,railLines,treadLevel} from './hillWalk.js';
import {terrain,trees,canStand,treeWithin} from './estate.js';
import {box,ring,quad,tri,randomStream,tint,surface,TAU} from './mesh.js';

const {x:X,z:Z,yaw}=BELWEDER;
const c=Math.cos(yaw),s=Math.sin(yaw);

// Leave a fan of high meadow below the parapet. Its edges are staggered,
// with the tallest growth confined to the two flanking spurs.
const south=Math.sin(prospect.yaw),west=-Math.cos(prospect.yaw);
function headroom(x,z) {
  // A second, narrower opening across the bridleway to the Beskids.
  const depth=south*(x-X)+west*(z-Z),side=Math.abs(west*(x-X)-south*(z-Z));
  if(depth>0 && depth<160 && side<7+.32*depth)
    return BELWEDER.y-2-.09*depth-terrain(x,z)+1.6*Math.max(0,side-5-.18*depth);
  const u=c*(x-X)+s*(z-Z),v=s*(x-X)-c*(z-Z);
  if(v<=0 || v>260 || Math.abs(u)>12+.76*v) return Infinity;
  return BELWEDER.y-2-.16*v-terrain(x,z)+Math.max(0,Math.abs(u)-8-.59*v)*.82;
}

// Move existing trees clear of the walks without changing the random
// stream for the rest of the valley.
export function hillTree(x,z,h) {
  if(oldGround(x,z)||hillDistance(x,z)<3.3) {
    // A second ring reaches beyond the broad clearing at the tea shelter.
    for(let i=0;i<28;i++) {
      const radius=i<14?5:10;
      const a=x+radius*Math.cos(2.4*i),b=z+radius*Math.sin(2.4*i);
      if(!oldGround(a,b)&&hillDistance(a,b)>3.4) { x=a; z=b; break; }
    }
  }
  return [x,z,Math.min(h,Math.max(2,headroom(x,z)))];
}

function handrail([x,z,u,v],i) {
  const y=terrain(x,z),h=terrain(u,v),n=Math.hypot(u-x,v-z);
  const dx=(z-v)*.055/n,dz=(u-x)*.055/n;
  const P=(a,b,k)=>[a+(k?dx:-dx),(a===x?y:h)+.94,b+(k?dz:-dz)];
  surface(17);
  const top=[P(x,z,0),P(u,v,0),P(u,v,1),P(x,z,1)];
  quad(...top,0x99734b);
  for(let i=0;i<4;i++) {
    const p=top[i],q=top[(i+1)%4];
    quad(p,q,[q[0],q[1]-.1,q[2]],[p[0],p[1]-.1,p[2]],0x66462e);
  }
  if(!i || railLines[i-1][2]!==x || railLines[i-1][3]!==z) ring(x,y-.3,z,.08,1.15,.064,0x694b34,6);
  ring(u,h-.3,v,.08,1.15,.064,0x694b34,6);
}

// Low, irregular clumps of woodrush and broad leaves on the cut banks.
// Deep roots keep them grounded where the survey triangles meet the slope.
function verge(x,z,rng,soil=terrain) {
  for(let j=0;j<3;j++) {
    const a=x+rng()*.61,b=z+rng()*.61,y=soil(a,b),size=.16+.37*rng();
    sedgeWind(3,y);
    const green=tint(j?0x647731:0x425c29,.88+rng()*.23);
    for(let k=0;k<7;k++) {
      const t=k*2.4+rng()*.42,dx=size*Math.cos(t),dz=size*Math.sin(t);
      const w=.08+.16*rng(),h=size*(.46+.52*rng());
      const l=[a+.5*dx-w*dz,y+h*.83,b+.5*dz+w*dx];
      const r=[a+.5*dx+w*dz,y+h*.65,b+.5*dz-w*dx];
      tri([a,y-.16,b],l,r,green);
      tri(l,r,[a+dx,y+h*(.62+.72*rng()),b+dz],tint(green,1.18));
    }
  }
  surface(0);
}
// Vertices on adjoining courses share a bedding angle. A recessed seam
// separates the weathered lip from the darker rock below it.
function rock(x,y,z,c,s,w,d,h,rng,large) {
  const n=large?10:6, colour=tint(large?0x998d79:0x9e9582,.81+.28*rng());
  const edge=Array.from({length:n},(_,i)=>{
    const a=(i+rng()*.42)*TAU/n,r=.81+.19*rng();
    return [w*r*Math.cos(a),d*r*Math.sin(a),rng()-.5];
  });
  const p=(u,v,l)=>[x+c*u-s*v,y+l+.096*u-.058*v,z+s*u+c*v];
  const beds=large?[[-1.7,1],[.33,.98],[.4,.87],[.43,.99],[.73,.92],[.78,.84],[.83,.88],[.98,.63]]
    :[[-1.2,1],[.52,.94],[.94,.56]];
  let last;
  for(const [t,k] of beds) {
    const row=edge.map(([a,b,f])=>p(a*k+.07*w*t,b*k+.055*d*t,
      t<0?-Math.max(.19,w*.81):h*(t+.13*f)));
    if(last) for(let i=0;i<n;i++) {
      const j=(i+1)%n;
      const shade=t===.43||t===.83?.59:t>.85?1.13:.87;
      quad(last[i],last[j],row[j],row[i],tint(colour,shade+.11*rng()));
    }
    last=row;
  }
  const peak=p(-.08*w,.17*d,h);
  for(let i=0;i<n;i++) tri(last[i],last[(i+1)%n],peak,tint(colour,1.04+.15*rng()));
}
function stone(x,z,r,h,rng,soil=terrain) {
  // Preserve the original woodland stream. Facet count cannot move trees.
  const a=rng()*TAU;
  for(let i=0;i<10;i++) rng();
  // The verges run into the same clearing as the terrace.
  if(Math.hypot(x-X,z-Z)<25+r)return;
  surface(248);
  rock(x,soil(x,z),z,Math.cos(a),Math.sin(a),r,r*.68,h,randomStream(Math.floor(a*1e8)),false);
  surface(0);
}
function outcrop({x,z,c,s,w,d,h},i) {
  // Keep the lower beds' original shapes after clearing the eight summit ledges.
  const y=terrain(x,z),seed=78341+(i+8)*103;
  surface(248);
  rock(x,y,z,c,s,w,d,h,randomStream(seed),true);
  const apron=(count,scale,offset)=>{
    const r=randomStream(seed+offset);
    surface(248);
    for(let j=0;j<count;j++){
      const t=r()*TAU,u=w*Math.cos(t)*(.77+r()*.48),v=d*Math.sin(t)*(.9+r()*.75);
      const a=x+c*u-s*v,b=z+s*u+c*v,size=scale*(.39+r()*.61);
      if(hillDistance(a,b)<2.2) continue;
      rock(a,terrain(a,b),b,c,s,size,size*(.46+r()*.34),size*(.31+.34*r()),r,false);
    }
    surface(0);
  };
  apron(6,.51,1);
  register([x,y,z],w+3,()=>apron(13,.22,2),()=>apron(12,.123,3));
  const g=randomStream(seed+4);
  for(const sign of [-1,1]) verge(x+sign*s*d-.24,z-sign*c*d-.3,g);
}
function fir(x,z,h,soil) {
  estateTree(x,soil(x,z),z,h,h*.019,'fir',hillDistance(x,z)<12);
  trees.push([x,z,.4+h*.02]);
}

import {buildLower,lowerBlocks} from './ruinsLower.js';
import {buildMiddle,middleBlocks,gateSite,springSite} from './ruinsMiddle.js';
import {buildUpper,upperBlocks,courtSite,towerSite} from './ruinsUpper.js';
import {ascentSites,indexAscent} from './hillWalk.js';

function oldGround(x,z) {
  return Math.abs(x-courtSite[0])<11 && Math.abs(z-courtSite[1])<10 ||
    Math.abs(x-towerSite[0])<7 && Math.abs(z-towerSite[1])<5 ||
    Math.abs(x-gateSite[0])<8 && Math.abs(z-gateSite[1])<8 ||
    Math.abs(x-springSite[0])<5 && Math.abs(z-springSite[1])<5;
}

// Space the verge by chainage, independently of the number of survey
// points. Each pass walks the segments once and keeps a fixed plant budget.
function roadside(line,count,seed,place){
  const jitter=randomStream(seed);
  let length=0;
  for(let i=1;i<line.length;i++)
    length+=Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]);
  const step=(length-27)/count,next=()=>step*(.12+.76*jitter());
  let pos=0,j=0,d=14+next();
  for(let i=1;i<line.length && j<count;i++){
    const [a,b]=line[i-1],dx=line[i][0]-a,dz=line[i][1]-b,len=Math.hypot(dx,dz);
    while(j<count && d<pos+len){
      const t=(d-pos)/len;
      place(a+t*dx,b+t*dz,dx/len,dz/len);
      d=14+(++j)*step+next();
    }
    pos+=len;
  }
}
export function buildHill(tree,soil=terrain) {
  ascentSites.length=0;
  const rng=randomStream(4651895);
  const tones=[0x4d6734,0x617939,0x697e3e,0x425d36,0x73843d];
  // Set the specimen back from the widened gravel at the castle fork.
  tree(X-6.8*c-3.1*s,Z-6.8*s+3.1*c,19,true,0x526e34);
  // Reserve the cart tracks and the turning place for the returning rider.
  function plant(x,z) {
    if(oldGround(x,z) || castleClearing(x,z) || x<360 || z< -376 || z>133 || hillDistance(x,z)<3.2 || Math.hypot(x-X,z-Z)<14) return;
    if(z< -331 && (x>848 || x<590)) return;
    const height=Math.min(10+rng()*14,headroom(x,z));
    if(height<5 || !canStand(x,z) || treeWithin(x,z,5)) return;
    if(rng()<.14) fir(x,z,height,soil);
    else tree(x,z,height,rng()<.025,tones[Math.floor(rng()*tones.length)]);
  }
  for(let i=0;i<450;i++) {
    const a=rng()*TAU,r=Math.sqrt(rng());
    plant(813+342*r*Math.cos(a),-93+236*r*Math.sin(a));
  }
  for(const line of [bridleway,hillFootpath]) {
    const ride=line===bridleway;
    roadside(line,ride?228:116,ride?4651:8972,(x,z,dx,dz)=>{
      const sign=rng()<.5?-1:1,r=sign*(4+rng()*9);
      plant(x-r*dz,z+r*dx);
      if(rng()<.6) {
        const edge=sign*((ride?2.24:1.35)+rng()*.87);
        const a=x-dz*edge,b=z+dx*edge;
        if(oldGround(a,b)||hillDistance(a,b)<(ride?2.16:1.25))return;
        for(let i=0;i<2;i++)stone(a+dx*i*.23,b+dz*i*.23,.08+.26*rng(),.04+.16*rng(),rng,soil);
      }
    });
  }
  surface(16);
  const repairs=randomStream(18943);
  for(const {treads,side} of flights) for(const [x,z,u,v] of treads) {
    const top=treadLevel(x,z,u,v,terrain);
    const rand=side?rng:repairs;
    const width=1.55+rand()*.12,col=tint(side?0xb2a38c:0x958979,.86+.21*rand()),a=Math.atan2(v,u);
    box(x,top-.33,z,.56,.33,width,col,a);
    // A rubbed nosing just below the walking plane.
    const lip=(t,k)=>[x-.284*u-v*t+.004*u*k,top-.027+.028*k,z-.284*v+u*t+.004*v*k];
    quad(lip(-width*.49,0),lip(width*.49,0),lip(width*.49,1),lip(-width*.49,1),tint(col,1.11));
  }
  railLines.forEach(handrail);
  surface(0);
  // Chipped fieldstone and tufts where the ends of the flags meet the bank.
  for(const {treads,side} of flights) {
    if(side) continue;
    const [x,z,c,s]=treads[0],sign=repairs()<.5?-1:1;
    for(let i=0;i<3;i++) {
      const d=sign*(.93+.26*repairs()),t=.35*i-.42;
      stone(x+c*t-s*d,z+s*t+c*d,.07+.09*repairs(),.04+.07*repairs(),repairs,soil);
    }
    verge(x-s*sign*1.28-.3,z+c*sign*1.28-.3,repairs,soil);
  }
  const growth=randomStream(1848);
  for(const [path,offset,count] of [[hillFootpath,1.47,108],[bridleway,2.44,128]]) {
    roadside(path,count,1848+count,(x,z,dx,dz)=>{
      const side=(growth()<.5?-1:1)*(offset+.88*growth());
      const a=x-dz*side-.3,b=z+dx*side-.3;
      if(!oldGround(a,b)&&hillDistance(a+.3,b+.3)>=offset-.04)verge(a,b,growth,soil);
    });
  }
  for(let i=0;i<52;i++) {
    const a=yaw+(growth()-.5)*4.8,r=5+7*growth();
    verge(X+r*Math.sin(a),Z-r*Math.cos(a),growth,soil);
  }
  ledges.forEach(outcrop);
  // Low thorn and hazel on the brows of the meadow. Preserve the open
  // hayfield down the middle, the cart clearances and both optical axes.
  const seed=randomStream(180509);
  for(const [a,b,yaw,span] of [
    [-51,4,.94,18],[-74,-16,.48,13],[-94,74,-.83,26],[-62,58,1.15,16],
    [-27,-45,-.24,14],[23,-56,.54,24],[56,-43,-.87,13],[77,11,.82,21],
    [42,84,-.53,19],[9,112,.28,29],[-125,-55,-.96,23]
  ]){
    const cs=Math.cos(yaw),sn=Math.sin(yaw);
    for(let j=0;j<18;j++){
      const u=(seed()-.5)*span,v=(seed()-.5)*5+1.8*Math.sin(.4*u);
      const x=X+a+cs*u-sn*v,z=Z+b+sn*u+cs*v;
      if(oldGround(x,z)||castleClearing(x,z)||hillDistance(x,z)<4.2||!canStand(x,z)) continue;
      const h=Math.min(headroom(x,z),(.78+1.72*seed())*(1-.91*Math.abs(u)/span));
      if(h<.72) continue;
      const y=soil(x,z);
      treeWind(j%3?'hawthorn':'hazel',y,h,()=>{
        for(let n=0;n<5;n++){
          const t=n*2.4+seed()*.6,r=.31*h;
          spray(x-r*Math.sin(t),y+.31*h,z+r*Math.cos(t),h*1.03,h*1.26,
            tint(j%3?0x616e35:0x45592c,.78+seed()*.45),t,.34+seed()*.73,0,74+n);
        }
      });
    }
  }
  surface(0);
  // Leave the brow below the parapet open to the palace and lake.
  buildMilestones(soil);
  promenadePlanting(tree);
  buildLower();
  buildMiddle(tree);
  buildUpper();
  indexAscent(lowerBlocks);
  const near=([x,z],[a,b])=>Math.hypot(x-a,z-b)<20;
  indexAscent(middleBlocks.filter(r=>near(r,gateSite)),gateSite,['Lower Gate','Brama Dolna','Unteres Tor']);
  indexAscent(middleBlocks.filter(r=>near(r,springSite)),springSite,['Castle Spring','Źródło Zamkowe','Burgquelle']);
  indexAscent(upperBlocks.filter(r=>near(r,courtSite)),courtSite,['Outer Bailey','Przedzamcze','Vorburg']);
  indexAscent(upperBlocks.filter(r=>!near(r,courtSite)));
  surface(0);
}

// Each group occupies just one side of a bend. The chainages are measured
// from the deer walk or from the parting of the bridleway. Leave the nearer
// bank bare at a prospect, even where the return limb passes just above it.
function promenadePlanting(tree) {
  const pasture=['oak','lime','cherry'], coppice=['beech','hornbeam','maple'];
  const hollow=['fir','beech','hornbeam'], ledge=['maple','cherry','hornbeam'];
  const groups=[
    [66,-1,pasture],[117,1,pasture],[154,-1,coppice],
    [31,1,coppice],[68,-1,hollow],[87,1,hollow],[128,1,coppice],
    [192,-1,ledge],[221,-1,hollow],[274,1,coppice],[361,1,coppice],
    [410,-1,ledge],[531,-1,coppice],[609,1,coppice],[661,-1,hollow],
    [728,-1,hollow],[788,1,coppice],[867,-1,hollow],[915,1,hollow],[979,-1,coppice],
    [1076,1,ledge],[1152,-1,coppice],[1214,1,coppice],[1308,-1,ledge],
    [1357,1,ledge],[1392,-1,ledge],[1411,1,ledge]
  ];
  for(const [index,[station,side,kinds]] of groups.entries()) {
    const path=index<3?southernPromenade:woodlandWalk;
    const rand=randomStream(654761+station*281+side);
    const [a,b,u,v]=along(path,station);
    const place=(t,d)=>[a+t*u-side*d*v,b+t*v+side*d*u];
    const dry=kinds===ledge||kinds===pasture;
    const open=(x,z,r)=>!oldGround(x,z) && hillDistance(x,z)>r && !castleClearing(x,z) &&
      Math.hypot(x-X,z-Z)>48 && !retreatCentres.some(([p,q])=>Math.hypot(x-p,z-q)<16);
    // An old standard, one younger tree behind it and an irregular fringe.
    // The fir groups close the hollow. Lighter maples pick out the last
    // ledges without obscuring the curtain wall on the final turn.
    for(let i=0;i<3;i++) {
      const [x,z]=place([0,-7,6][i]+rand()*3-1.5,[4.4,10,7][i]+rand()*2);
      if(!open(x,z,3.8)||treeWithin(x,z,4.5)||!canStand(x,z,true))continue;
      const h=Math.min(headroom(x,z),(kinds===ledge?10:17)-3*i+rand()*3);
      if(h>5)tree(x,z,h,false,0x647738,kinds[i]);
    }
    // Hazels beneath the beeches, flowering thorn on the exposed banks.
    // Low stools keep their bent stems when the leaves have fallen.
    for(let i=0;i<7;i++) {
      const t=(rand()-.5)*16,[x,z]=place(t,3.6+rand()*2.8);
      if(!open(x,z,3.2)||treeWithin(x,z,1.3)||!canStand(x,z))continue;
      const h=Math.min(headroom(x,z),(.86+rand()*.91)*(1-.061*Math.abs(t)));
      if(h<.6)continue;
      const y=terrain(x,z),kind=dry?'hawthorn':'hazel';
      bush(x,y,z,h*.68);
      treeWind(kind,y,h,()=>{
        surface(39);
        for(let k=0;k<4;k++) {
          const angle=2.4*k+rand(),dx=Math.cos(angle),dz=Math.sin(angle);
          const at=(r,w,f)=>[x+dx*r*h-dz*w,y+h*f,z+dz*r*h+dx*w];
          tri(at(0,-.041,-.11),at(0,.041,-.11),at(.36,0,.78),0x66553e);
          spray(...at(.28,0,.57),h*1.25,h,tint(dry?0x74873c:0x49672e,.87+rand()*.25),
            angle+1.57,.3,0,72+k);
        }
        if(dry)spray(x,y+.79*h,z,h,.55*h,0x819049,rand()*TAU,.57,4,76);
      });
    }
    // The verge follows the curve even when the upper trees stand back
    // from the turn. The smallest fronds are built only at close range.
    for(let i=0;i<10;i++) {
      const t=(rand()-.5)*24,[p,q,dx,dz]=along(path,station+t);
      const d=side*(1.78+rand()*.93),x=p-dz*d,z=q+dx*d;
      if(!open(x,z,1.7))continue;
      const y=terrain(x,z),seed=station*117+i;
      sward(x,y,z,.21+.21*rand());
      if(dry)flower(x,y,z,randomStream(seed),kinds===ledge);
      else if(i===0)fern(x,y,z,randomStream(seed));
      else if(i%2)register([x,y,z],1.5,()=>fern(x,y,z,randomStream(seed)));
    }
  }
  surface(0);
}
