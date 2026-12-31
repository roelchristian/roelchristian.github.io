import {valleyRoads} from './valleyPlan.js';
import {regionRoutes,riverX,halfChannel} from './regionPlan.js';
import {outRoads} from './outfarmPlan.js';
import {sideRoads} from './liszniaPlan.js';
import {watercourse} from './valleyWater.js';
import {baseVegetation} from './frameBudget.js';
import {sapling,spacing} from './woodland.js';
// Keep the surveyed planting positions. Only the little terminal shoots
// and the sward are instanced, using the landscape shader's stem transform.
import {twigSpray,localMesh,treeWind,tri,quad,tint,surface,randomStream,TAU,unit,cross} from './mesh.js';
import {grassWind,flowerWind} from './herbs.js';
import {spray} from './canopy.js';

const cells=new Map(),cell=x=>Math.floor(x/12);
const key=(i,j)=>i*65536+j;
export function clearPlants(){ cells.clear(); }
function plant(name,x,y,z,size) {
  const id=key(cell(x),cell(z));
  let patch=cells.get(id);
  if(!patch) cells.set(id,patch=new Map());
  let points=patch.get(name);
  if(!points) patch.set(name,points=[]);
  points.push(x,y,z,size);
  return points;
}
export function sward(x,y,z,h) {
  if(h<.11) plant('lawn',x,y,z,h/.075);
  else plant('grass',x,y,z,Math.min(1.65,h/.29));
}
export function roots(x,y,z,w) {
  if(w>.09) plant('roots',x,y,z,Math.min(1.65,w/.35));
}
export function shoot(kind,p,h,angle,base,leaf=69) {
  // A second instance attribute ties the branch to the bearing, wind
  // gradient and exact date of leaf fall of its supporting tree.
  const points=plant(kind,...p,Math.min(1.45,h/14));
  points.push(angle,base,1/h,leaf);
}

const {sin,cos}=Math;
const step=([x,y,z],a,r,h)=>[x+r*cos(a),y+h,z+r*sin(a)];
export function boxSprig(x,y,z,size=1) {plant('box',x,y,z,size);}
export function bush(x,y,z,h) {plant('bush',x,y,z,Math.min(h,1.8));}
export function flowers(x,y,z,h,kind) {
  plant(['daisy','cornflower','buttercup'][kind%3],x,y,z,h);
}

// A raised midrib and two gently drooping margins, shared by the
// evergreen tubs and the longer leaves of untrimmed shrubs.
export function foldedLeaf(root,a,length,width,slope,colour) {
  const mid=step(root,a,length*.49,length*(.49*slope+.13));
  const tip=step(root,a,length,length*slope);
  for(const s of [-1,1]) {
    const edge=step(mid,a+s*1.57,length*width,-.096*length);
    const side=tint(colour,s<0?.8:1.06);
    tri(root,mid,edge,tint(side,.71),tint(side,1.12),side);
    tri(mid,tip,edge,tint(side,1.12),tint(side,1.19),side);
  }
}

// Box leaves occur in opposite pairs, with the next pair at right angles.
// The uncut sprays of deciduous shrubs have longer arching internodes.
function leafyShoot(clipped) {
  const rand=randomStream(clipped?714:913);
  const root=[0,clipped?-.065:0,0];
  for(let j=0;j<(clipped?3:6);j++) {
    const a=2.4*j,r=(clipped?.115:.51)*(.48+rand()*.6);
    const h=(clipped?.14:1.13)*(.54+.48*rand());
    const point=t=>step(root,a,r*t*t,h*t*(1.37-.37*t));
    let p=root;
    for(let i=1;i<=4;i++) {
      const t=i/4,q=point(t),width=(clipped?.004:.019)*(1.23-t);
      surface(clipped?34:39);
      tri(step(p,a+1.57,width,0),step(p,a+1.57,-width,0),q,0x56472e);
      surface(clipped?34:72+j%5);
      for(const s of [-1,1]) {
        const angle=a+i*1.57+.3*rand()+(s===1?0:Math.PI);
        const size=(clipped?.043:.147)*(.71+.46*rand());
        const tip=step(q,angle,size,size*(.7*t-.24));
        const centre=step(q,angle,.55*size,.34*size*t);
        const c=tint(clipped?0x68863f:0x637b36,.58+.64*t+.21*rand());
        for(const side of [-1,1]) {
          const edge=step(centre,angle+side*1.57,size*.37,-.11*size);
          tri(q,edge,tip,tint(c,.65),tint(c,1+.17*side),tint(c,1.23));
        }
      }
      if(!clipped && (i===2 || i===3)) {
        const t=a+(i===2?-1:1)*1.17;
        const fork=step(q,t,.18+.14*rand(),.09+.14*rand());
        surface(39);
        branch([q,fork],[.009,0],t,0x695333);
        surface(72+j%5);
        for(let k=-1;k<=1;k++)
          foldedLeaf(fork,t+k*1.16,.112+.044*rand(),.32,.53*rand()-.08,
            tint(0x61803b,.79+.45*rand()));
      } else if(clipped && i===4) {
        foldedLeaf(q,a,.039,.39,.49,0x7b9448);
      }
      p=q;
    }
  }
}

// Several stems grow from one crown. The calyx, ray florets and raised
// disc share a seasonal tag so bare stalks do not outlast the flowers.
function flowerClump(kind) {
  const blue=kind==='cornflower',gold=kind==='buttercup';
  const colour=blue?0x6274d5:gold?0xffc629:0xfff8dd;
  const rays=blue?8:gold?5:11;
  flowerWind(blue?93:92,0);
  for(let j=0;j<4;j++) {
    const a=j*2.4,d=.08+.046*j,h=(gold?.39:blue?.62:.5)*(.74+.12*j);
    const root=step([0,-.04,0],a,d*.37,0),head=step(root,a,d,h);
    for(const t of [a,a+1.57]) tri(step(root,t,-.007,0),step(root,t,.007,0),head,0x435929,0x67853d,0x98a555);
    for(let k=1;k<=3;k++) {
      const u=k*.19,p=step(root,a,d*u,h*u),t=a+k*2.4;
      tri(p,step(p,t+.36,.073,.04),step(p,t,.134,.055),0x466128,0x779341,0x99af52);
    }
    const r=gold?.031:.043;
    const petal=(t,w,l,y)=>step(step(head,t,r*l,r*(y+.25*l*sin(t+a))),t+1.57,r*w,0);
    for(let k=0;k<rays;k++) {
      // Narrow white rays, cupped gold petals and the flared tips of
      // cornflowers. Keep the disc and rim in the existing three faces.
      const t=a+k*TAU/rays,w=gold?.48:blue?.28:.2;
      const tilt=.067*sin(k*4.37+j),tone=tint(colour,.91+.09*cos(k*2.4+j));
      const l=petal(t,-w,.79,.08+tilt),b=petal(t,w,.79,.08-tilt);
      tri(head,l,b,tint(colour,.56),tint(tone,.83),tone);
      tri(l,b,petal(t,tilt,1.05+tilt,(blue?.5:gold?.38:.03)+tilt),tint(tone,.83),tone,tint(colour,1.18));
      tri(petal(t,0,.32,.12),petal(t+TAU/rays,0,.32,.12),step(head,0,0,.011),
        blue?0x353368:0xcd7915,blue?0x433d79:0xe6a21f,blue?0x8984cb:0xffda47);
    }
  }
}

// Two narrowing sections and a free tip. The dark basal sheaths are
// interspersed with folded rosettes and a few ripening panicles.
export function grassFan(x=0,y=0,z=0,seed=1832,mown=false) {
  const rand=randomStream(seed),root=[x,y,z];
  grassWind(3,y);
  for(let i=0;i<(mown?13:16);i++) {
    const a=i*2.4+rand()*.6,h=(mown?.21:1)*(.14+.23*rand()),r=(mown?.27:1)*(.04+.25*rand());
    const base=step(root,a,.15*rand(),mown?-.009:-.035);
    const col=tint(0x839143,.71+.38*rand()),w=.004+.007*rand();
    const edge=(t,s)=>step(step(base,a,r*t*t,h*t*(1.58-.58*t)),a+1.57,s*w*(1-.72*t),0);
    const l=edge(.47,-1),b=edge(.47,1),u=edge(.79,-1),v=edge(.79,1);
    quad(edge(0,-1),edge(0,1),b,l,tint(col,.68));
    tri(l,b,u,col);tri(u,b,v,col,col,tint(col,1.19));
    tri(u,v,edge(1,0),col,col,tint(col,1.38));
  }
  // Outlying blades spread the tussock over the soil between crowns.
  for(let j=0;j<26;j++) {
    const a=j*2.4,b=step(root,a,(mown?.31:.38)*Math.sqrt(rand()),-.024);
    const t=a+.78*rand(),h=(mown?.091:.31)*(.44+.65*rand());
    tri(step(b,t+1.57,.014,0),step(b,t+1.57,-.014,0),step(b,t,h*.66,h),
      0x415027,0x647735,j%3?0x9da953:0xbcb567);
  }
  if(mown) return;
  grassWind(72,y);
  for(let j=0;j<6;j++) {
    const a=j*2.4,d=.08+.12*rand(),p=step(root,a,d*.54,.083);
    const tip=step(root,a,d,.067+.07*rand());
    for(const s of [-1,1]) tri(root,step(p,a+s*1.57,.034,-.019),tip,
      0x394a20,s<0?0x647933:0x799042,0x97a85c);
  }
  const head=step(root,1.75,.12,.39);
  tri([x-.006,y,z],[x+.006,y,z],head,0x586c27,0x586c27,0xb09e55);
  for(let j=0;j<5;j++) {
    const p=step(head,1.75,j*.006,j*.022);
    tri(p,step(p,j*2.4,.043-.005*j,.048),step(p,1.75,.009,.047),0x938337,0xd8c486,0xc3ad60);
  }
}

// Carry a continuous triangular section through each bend. The transverse
// axes are perpendicular to the local tangent, even on pendant switches.
export function branch(points,widths,azimuth,bark) {
  const across=[-sin(azimuth),0,cos(azimuth)];
  let last;
  for(let j=0;j<points.length;j++) {
    const p=points[j],w=widths[j];
    if(!w) {
      for(let i=0;i<3;i++) tri(last[i],last[(i+1)%3],p,bark);
      break;
    }
    const before=points[Math.max(0,j-1)],after=points[Math.min(points.length-1,j+1)];
    const axis=unit(after.map((v,k)=>v-before[k]));
    const up=unit(cross(axis,across)),side=cross(up,axis);
    const ring=[];
    for(let i=0;i<3;i++) {
      const a=i*TAU/3+.16*j;
      ring.push(p.map((v,k)=>v+w*(up[k]*cos(a)+side[k]*sin(a))));
    }
    if(last) for(let i=0;i<3;i++) {
      const next=(i+1)%3;
      quad(last[i],last[next],ring[next],ring[i],tint(bark,i===1?.77:1.04));
    }
    last=ring;
  }
}

// Fold each blade along its midrib. Horse chestnut leaflets spread
// from one point, whereas willow leaves alternate down a hanging shoot.
function terminal(name,p,a,r,green,threshold) {
  const palm=name==='chestnut',silver=name==='birch';
  const droop=name==='willow'||name==='pollard';
  const count=palm?5:droop?4:3;
  surface(threshold);
  for(let j=0;j<count;j++) {
    const t=a+(palm?(j-2)*.61:j*2.39);
    const base=droop?step(p,a,.017*j,-.091*r*j):p;
    const len=(palm?.211:droop?.168:silver?.078:.129)*r*(.89+.17*cos(j*3.6));
    const lift=len*(droop?-1.06:.33*sin(t*2.8)-.18);
    const mid=step(base,t,len*.54,lift*.37+.105*len);
    const tip=step(base,t,len,lift);
    const width=len*(droop?.093:palm?.19:.35);
    // Oaks retain a visibly scalloped edge when looking up through the
    // lower tiers. The two half blades meet on one raised midrib.
    if(name==='oak' && j===0) {
      for(const side of [-1,1]) {
        const point=(u,w)=>step(step(base,t,u*len,lift*u+.08*len*sin(Math.PI*u)),
          t+side*1.57,width*w,-.08*w*len);
        let prev=base;
        for(const [u,w] of [[.26,.77],[.34,.48],[.54,1],[.61,.61],[.79,.74],[1,0]]) {
          const edge=point(u,w);
          tri(mid,prev,edge,tint(green,1.07),tint(green,.75+.31*u),tint(green,.87+.28*u+.09*side));
          prev=edge;
        }
      }
      continue;
    }
    for(const s of [-1,1]) {
      const edge=step(mid,t+s*1.57,width,-.109*len);
      const tone=tint(green,1+.18*s);
      tri(base,mid,edge,tint(green,.71),green,tone);
      tri(edge,mid,tip,tone,green,tint(green,1.29));
    }
  }
  surface(39);
}

// Small pointed buds and the short hanging clusters are confined to
// the existing near-camera branch instances. Foliage covers them in leaf.
function shootTip(name,p,a,scale) {
  const catkin=name==='alder'||name==='birch';
  const chestnut=name==='chestnut',slender=name==='beech'||name==='copper';
  const length=scale*(catkin?.068:slender?.032:chestnut?.027:.016);
  const width=scale*(catkin?.005:chestnut?.009:slender?.003:.004);
  const col=catkin?0x68482b:chestnut?0x713924:slender?0x91583b:0x66402c;
  const shoulder=step(p,a,length*.21,length*(catkin?-.38:.28));
  const tip=step(shoulder,a,length*(catkin?.09:.45),length*(catkin?-.62:.47));
  const rim=i=>step(shoulder,a+i*TAU/3,width,0);
  for(let i=0;i<3;i++){
    const u=rim(i),v=rim(i+1);
    tri(p,u,v,tint(col,.78));
    tri(u,tip,v,tint(col,1+.17*sin(a+i*2)));
  }
}

export function branchFan(name,root=[0,0,0],angle=0,scale=1,threshold=94) {
  const spruce=name==='spruce',fir=name==='fir'||spruce||name==='yew';
  const pendant=name==='willow'||name==='pollard',birch=name==='birch';
  const oak=name==='oak',steep=name==='hornbeam'||name==='pear';
  const bark=oak?0x53412e:birch?0x776954:name==='beech'?0x736c60:0x60503b;
  const green=fir?0x355a41:pendant?0x849953:oak?0x586e31:birch?0x839847:
    name==='chestnut'?0x47692e:name==='copper'?0x713e3a:0x63803b;
  const reach=scale*(oak?1.54:pendant?.83:steep?.88:1.21);
  const rise=pendant?-1.94:birch?-.76:spruce?-.49:fir?.06:oak?.36:steep?1.29:.65;
  surface(39);
  for(let j=0;j<3;j++) {
    const a=angle+(j-1)*(fir?.74:1.09),r=reach*(j===1?1.13:j===0?.87:.74);
    const crook=(j===0?-1:1)*(oak?.68:.32);
    const h=r*(rise+.12*sin(j*4.7+angle));
    const mid=step(root,a+crook,r*.42,h*(pendant?.13:oak?.19:.43));
    const fork=step(mid,a-crook*.8,r*.37,h*.31);
    const end=step(fork,a+.31,r*(pendant?.09:.33),h*(pendant?.64:.34));
    branch([root,mid,fork,end],[.047*scale,.031*scale,.018*scale,0],a,bark);
    // Keep the smaller spray on the fork, clear of the terminal sheet.
    const tile=fir?1:pendant?2:0;
    spray(...end,r*.91,r*(pendant?1.46:fir?.39:.74),green,a+1.57,fir?1.16:.36,tile,threshold);
    spray(...fork,r*.48,r*.44,tint(green,.94),a-.23,pendant?.13:.85+.16*sin(a),tile,threshold);
    for(const s of [-1,1]) {
      const t=a+s*(fir?1.35:.99),joint=s<0?mid:fork;
      const span=r*(fir?.69:pendant?.37:.61);
      const elbow=step(joint,t,span*.59,h*.16);
      const tip=step(elbow,t+s*.42,span*(pendant?.13:.46),h*(pendant?.65:.36));
      branch([joint,elbow,tip],[.022*scale,.012*scale,0],t,bark);
      const spur=step(elbow,t-s*1.24,span*.49,h*.26+.087*r);
      branch([elbow,spur],[.011*scale,0],t-s*1.24,bark);
      spray(...tip,r*.86,r*(pendant?1.33:fir?.47:.69),tint(green,1+.11*s),t,
        fir?1.17:pendant?.13:.53*s,tile,threshold);
      if(fir) {
        // Comb-like lateral sprays, with the lower spruce tips bent down.
        for(let k=0;k<4;k++) {
          const base=elbow.map((v,i)=>v+(tip[i]-v)*k*.25);
          const b=t+(k%2?1:-1)*1.06;
          const q=step(base,b,r*.25,r*(spruce?-.36:-.08));
          tri(step(base,t,.009,0),step(base,t,-.009,0),q,bark);
          spray(...q,r*.47,r*.3,tint(green,.88+.067*k),b,spruce?.31:1.27,1);
        }
      } else {
        twigSpray(name,tip,t,scale*.38,scale*.009,bark,true);
        twigSpray(name,spur,t-s*1.24,scale*.23,scale*.006,bark);
        if(!pendant && (s<0 || name==='chestnut'))shootTip(name,spur,t-s*1.24,scale);
        terminal(name,spur,t-s*1.24,scale,green,threshold);
        if(pendant) {
          const tail=step(tip,t,.068*r,-.49*scale);
          branch([tip,tail],[.009*scale,0],t,bark);
          terminal(name,tip,t,scale,green,threshold);
        }
      }
    }
  }
}

// Buttress ribs sweep down and split before disappearing into the soil.
// Width, turn and spacing vary with the trunk and its planting position.
export function rootFlare(w=.35,bark=0x534334) {
  surface(39);
  for(let i=0;i<7;i++) {
    const a=i*TAU/7+.21*cos(4*i),length=w*(2.35+.85*sin(3.7*i));
    const at=(r,h,b)=>step(step([0,0,0],a,r,h*w),a+1.57,b*w,0);
    const top=at(.69*w,2.58+.63*sin(i*3),0),knee=at(1.38*w,.55,.07);
    const toe=at(length,.075,.29*sin(i)),buried=at(length+.94*w,-.63,-.06);
    for(const s of [-1,1]) {
      const base=at(.71*w,-.54,s*.57),foot=at(1.49*w,-.29,s*.38);
      const outer=at(length,-.31,.29*sin(i)+s*.22);
      tri(base,top,knee,tint(bark,.76),bark,tint(bark,1.14));
      tri(base,knee,foot,bark);
      quad(foot,knee,toe,outer,tint(bark,1+.13*s));
      tri(toe,outer,buried,bark);
    }
    branch([knee,at(length*.94,.038,.72),at(length+.53*w,-.43,1.26)],[w*.18,w*.109,0],a,bark);
  }
}

// A 12 m index of the valley lanes. Seed only the neighbourhood in
// view, with stable positions as the observer crosses a cell boundary.
function vergeStream(terrain,layers) {
  const index=new Map(),cache=new Map();
  function trace([line,width],plant) {
    for(let i=1;i<line.length;i++) {
      const [x,z]=line[i-1],[a,b]=line[i],len=Math.hypot(a-x,b-z);
      if(len<.001) continue;
      const u=(a-x)/len,v=(b-z)/len,n=Math.ceil(len/12);
      for(let k=0;k<n;k++) {
        const length=len/n,X=x+u*k*length,Z=z+v*k*length;
        const id=key(cell(X+u*length*.5),cell(Z+v*length*.5));
        if(!index.has(id)) index.set(id,[]);
        index.get(id).push({x:X,z:Z,u,v,length,r:width*.5,plant});
      }
    }
  }
  for(const line of valleyRoads) trace(line,true);
  trace(regionRoutes[0],true);
  for(const line of [...sideRoads,...outRoads]) trace(line,false);
  function clear(x,z) {
    const a=cell(x),b=cell(z);
    for(let i=a-1;i<=a+1;i++) for(let j=b-1;j<=b+1;j++) {
      const lines=index.get(key(i,j));
      if(!lines) continue;
      for(const s of lines) {
        const dx=x-s.x,dz=z-s.z,t=Math.max(0,Math.min(s.length,dx*s.u+dz*s.v));
        if((dx-s.u*t)**2+(dz-s.v*t)**2<(s.r+.15)**2) return false;
      }
    }
    return true;
  }
  function populate(lines,id) {
    const rng=randomStream(id^0x2371),points=[];
    for(const {x,z,u,v,length,r,plant} of lines) {
      if(!plant) continue;
      for(const side of [-1,1]) for(let t=rng()*2;t<length;t+=1.3+2.1*rng()) {
        const along=x+t*u,west=z+t*v;
        // Leave village frontages, bridge decks, monastery entrance
        // and posting yards open, including the narrow approaches.
        if((Math.abs(along)<925 && Math.abs(west)<610) || west< -9860 ||
           Math.abs(west+3800)<22 || Math.abs(west+4500)<12 ||
           Math.abs(west+6320)<160 || Math.abs(west+8970)<22 || Math.abs(west+9600)<72) continue;
        if(west< -2250 ? Math.abs(along-riverX(west))<halfChannel(west)+9 :
          watercourse(along,west)?.edge<10) continue;
        const drift=.5+.5*sin(.29*along+.37*west+side*2.7);
        const size=.42+.52*drift+.28*rng();
        const bloom=rng()<.35*drift,kind=rng()<.6?'daisy':rng()<.5?'buttercup':'cornflower';
        const count=2+Math.floor(drift*4);
        for(let m=0;m<count;m++) {
          const offset=side*(r+(m===0?.19+.19*rng():.44+.95*rng()**2));
          const step=1.54*(rng()-.5);
          const X=along+step*u-offset*v,Z=west+step*v+offset*u;
          if(!clear(X,Z)) continue;
          const name=!m?'chips':bloom && m===2?kind:
            m===1 && size>.8?'plantain':'grass';
          const scale=!m?.6+.68*rng():size*(.64+.46*rng());
          points.push(name,X,terrain(X,Z)-.015,Z,scale);
        }
      }
    }
    return points;
  }
  return (x,z)=>{
    const a=cell(x),b=cell(z);
    for(const id of cache.keys()) {
      const i=Math.round(id/65536),j=id-i*65536;
      if(Math.abs(i-a)>2 || Math.abs(j-b)>2) cache.delete(id);
    }
    for(let i=a-2;i<=a+2;i++) for(let j=b-2;j<=b+2;j++) {
      const id=key(i,j),lines=index.get(id);
      if(!lines) continue;
      if(!cache.has(id)) cache.set(id,populate(lines,id));
      const p=cache.get(id);
      for(let k=0;k<p.length;k+=5) {
        const d=Math.hypot(p[k+1]-x,p[k+3]-z);
        if(d>=11) continue;
        const f=Math.min(1,(11-d)/6);
        layers.get(p[k]).bins[d<5?0:1+Math.floor(d/3)].push(p[k+1],p[k+2],p[k+3],-p[k+4]*f*f*(3-2*f));
      }
    }
  };
}

// Low rosettes of ribwort at the trodden edge. Their darker seed
// heads ride on bare, wiry stems above the surrounding grass.
function plantain() {
  grassWind(71,0);
  const root=[0,0,0];
  for(let j=0;j<9;j++) {
    const a=j*2.4;
    foldedLeaf(root,a,.19+.057*cos(a*2),.108,.41+.31*sin(a),j%2?0x78833c:0x566e2d);
  }
  for(let j=0;j<3;j++) {
    const a=2.4*j,h=.31+.055*j;
    const neck=step(root,a,.103,h),tip=step(neck,a,.018,.056);
    for(const b of [a,a+1.57]) {
      tri(step(root,b,.005,-.026),step(root,b,-.005,-.026),neck,0x646530);
      tri(step(neck,b,.012,0),step(neck,b,-.012,0),tip,0x593e24,0x977040,0xb39b67);
    }
  }
}

// Scattered, angular fragments of road metal, half buried in the verge.
function roadChips() {
  surface(16);
  const rng=randomStream(911);
  for(const colour of [0x93846c,0xb9ae9b,0x887866,0xc5b59c,0x77695e]) {
    const p=[.32*(rng()-.5),0,.32*(rng()-.5)],r=.024+.037*rng();
    const top=step(p,1.1,r*.25,.91*r),edge=i=>step(p,i*TAU/5,r*(.95+.27*sin(i*7.5)),-.39*r);
    for(let j=0;j<5;j++) tri(edge(j+1),edge(j),top,tint(colour,.64),tint(colour,.71),tint(colour,1.14));
  }
}

export function botanicalRender(gl,upload,commands,terrain,woodlandDetail) {
  const models=new Map();
  const blooms=['daisy','buttercup','cornflower'];
  // Separate pools keep a bank of flowers from displacing the hedge.
  const layers=new Map();
  function layer(name,range,limit,branch=false) {
    layers.set(name,{range,limit,branch,bins:Array.from({length:13},()=>[])});
  }
  layer('roots',27,40);
  layer('chips',11,44);
  layer('plantain',11,32);
  layer('grass',30,320);
  layer('lawn',22,300);
  layer('box',33,380);
  layer('bush',42,82);
  for(const name of blooms) layer(name,38,44);
  let lastX=Infinity,lastZ=Infinity,lastYaw=0,lastPitch=0,lastFov,lastLimit,lastMax;
  const bounds={};
  function model(name) {
    const layer=layers.get(name),limit=layer?layer.limit*4:169;
    const stride=layer?.branch?8:4;
    const b=localMesh(()=>{
      if(name==='roots') treeWind('oak',0,16,()=>rootFlare());
      else if(name==='box'||name==='bush') treeWind('hazel',0,1,()=>leafyShoot(name==='box'));
      else if(blooms.includes(name)) flowerClump(name);
      else if(name==='lawn') grassFan(0,0,0,2871,true);
      else if(name==='grass') grassFan();
      else if(name==='chips') roadChips();
      else if(name==='plantain') plantain();
      else if(name.startsWith('wood:')) woodlandDetail(name.slice(5));
      else if(name.startsWith('fine:')) woodlandDetail(name.slice(5),true);
      else treeWind(name==='copper'?'beech':name,-8,15,()=>branchFan(name));
    });
    upload(b);
    b.stride=stride;
    b.points=new Float32Array(limit*stride);
    b.instances=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,b.instances);
    gl.bufferData(gl.ARRAY_BUFFER,b.points.byteLength,gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribDivisor(3,1);
    gl.vertexAttribPointer(3,4,gl.FLOAT,false,stride*4,0);
    if(stride===8) {
      gl.enableVertexAttribArray(4);
      gl.vertexAttribDivisor(4,1);
      gl.vertexAttribPointer(4,4,gl.FLOAT,false,32,16);
    }
    b.used=0;
    models.set(name,b);
    return b;
  }
  const verge=vergeStream(terrain,layers);
  let woodI,woodJ;
  const nearby=[];
  function woods(x,z,limit,max,budget) {
    const a=Math.floor(x/spacing),b=Math.floor(z/spacing);
    // Keep surveyed stems independent of the field of view. Enter and
    // leave the detail ring individually, never by a whole row of trees.
    if(a!==woodI || b!==woodJ) {
      woodI=a;woodJ=b;
      nearby.length=0;
      for(let i=a-6;i<=a+6;i++) for(let j=b-6;j<=b+6;j++) {
        const t=sapling(i,j);
        if(!t) continue;
        t.y=terrain(t.x,t.z);
        nearby.push(t);
      }
    }
    const radius=Math.min(max?41:34,25+Math.max(0,limit-baseVegetation)/15000);
    for(const t of nearby) t.d=(x-t.x)**2+(z-t.z)**2;
    nearby.sort((p,q)=>p.d-q.d);
    let spent=0;
    for(const t of nearby) {
      if(t.d>radius*radius) break;
      // Fine branches share the parent tree's origin. Scaling a whole
      // secondary crown towards the ground during a fade would detach it.
      for(let layer=0;layer<2;layer++) {
        if(layer && (limit<105000 || t.d>(max?26:18)**2)) continue;
        const name=(layer?'fine:':'wood:')+t.species;
        const m=models.get(name)??model(name);
        if(spent+m.count/3>budget) continue;
        m.points[m.used++]=t.x;
        m.points[m.used++]=t.y;
        m.points[m.used++]=t.z;
        m.points[m.used++]=-t.scale;
        spent+=m.count/3;
      }
    }
    return spent;
  }
  return (x,z,seen,yaw=0,pitch=0,fov=0,limit=baseVegetation,max=false)=>{
    // Leave room beyond the field of view for motion between updates,
    // especially for the lower boughs directly over a rider's head.
    if((x-lastX)**2+(z-lastZ)**2>.09 || Math.abs(yaw-lastYaw)>.12 ||
       Math.abs(pitch-lastPitch)>.12 || lastFov!==fov || lastLimit!==limit || lastMax!==max) {
      lastLimit=limit;lastMax=max;
      lastX=x;lastZ=z;lastYaw=yaw;lastPitch=pitch;lastFov=fov;
      for(const b of models.values()) b.used=0;

      for(const {bins} of layers.values()) for(const bin of bins) bin.length=0;
      // Keep a single upper bound even where several colonies overlap.
      // Reserve the larger branch buffers once, but expose the extra
      // shoots only when the frame budget has grown.
      const perSpecies=Math.floor(104*limit/baseVegetation);
      const shootLimit=Math.floor(320*limit/baseVegetation);
      let remaining=limit,shoots=0;

      for(let i=cell(x-52);i<=cell(x+52);i++) for(let j=cell(z-52);j<=cell(z+52);j++) {
        const patch=cells.get(key(i,j));
        if(!patch) continue;
        for(const [name,points] of patch) {
          if(!layers.has(name)) layer(name,52,156,true);
          const {bins,range,branch}=layers.get(name);
          for(let k=0;k<points.length;k+=branch?8:4) {
            const dx=x-points[k],dz=z-points[k+2],d=dx*dx+dz*dz;
            if(d>=range*range) continue;
            const distance=Math.sqrt(d);
            if(seen && distance>(branch?12:4)) {
              const pad=(branch?5.8:2.4)+.22*distance;
              bounds.l=points[k]-pad;bounds.r=points[k]+pad;
              bounds.b=points[k+1]-pad;bounds.t=points[k+1]+pad;
              bounds.n=points[k+2]-pad;bounds.f=points[k+2]+pad;
              if(!seen(bounds)) continue;
            }
            const f=distance/range,t=Math.min(1,(1-f)*2.7);
            const bin=bins[!branch && d<25?0:1+Math.min(11,Math.floor(f*12))];
            bin.push(points[k],points[k+1],points[k+2],-points[k+3]*t*t*(3-2*t));
            if(branch) bin.push(points[k+4],points[k+5],points[k+6],points[k+7]);
          }
        }
      }
      verge(x,z);
      // Pay for nearby plants first. Woodland used to exhaust the
      // allowance before the nearest blade or flower could be drawn.
      // Reserve at most 30% for this pass; return unused space immediately.
      const reserve=Math.floor(limit*.30);
      for(let i=0;i<13;i++) {
        if(i===1) remaining-=woods(x,z,limit,max,remaining);
        for(const [name,{bins,branch}] of layers) {
          const bin=bins[i];
          if(!bin.length) continue;
          if(branch && shoots>=shootLimit) continue;
          const b=models.get(name)??model(name);
          const capacity=max?4:Math.min(3,Math.max(1,limit/126000));
          const available=Math.floor(layers.get(name).limit*capacity)*b.stride-b.used;
          const n=Math.min(bin.length,available,
            branch?Math.min(shootLimit-shoots,perSpecies-b.used/b.stride)*b.stride:Infinity,
            b.stride*Math.floor(Math.max(0,i?remaining:remaining-limit+reserve)*3/b.count));
          remaining-=n/b.stride*b.count/3;
          for(let k=0;k<n;k++) b.points[b.used++]=bin[k];
          if(branch) shoots+=n/b.stride;
          if(!i && n<bin.length) {
            const later=bins[1];
            for(let k=n;k<bin.length;k++) later.push(bin[k]);
          }
        }
      }
      for(const b of models.values()) if(b.used) {
        gl.bindBuffer(gl.ARRAY_BUFFER,b.instances);
        gl.bufferSubData(gl.ARRAY_BUFFER,0,b.points,0,b.used);
      }
    }
    for(const b of models.values()) if(b.used) {
      gl.bindVertexArray(b.vao);
      commands.drawArraysInstanced(gl.TRIANGLES,0,b.count,b.used/b.stride);
    }
  };
}
