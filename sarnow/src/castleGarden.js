// The cut verges give way to rough grass, then to the shade of the
// curtains. Plant by the foot of the surviving stone, leaving the gaps open.
import {CASTLE,ruinWalls,postern,summitClearance} from './castlePlan.js';
import {BELWEDER,hillDistance} from './hillPlan.js';
import {summitTurn} from './hillWalk.js';
import {terrain} from './estate.js';
import {register} from './exteriorDetail.js';
import {spray} from './canopy.js';
import {fern,flower} from './parkFlora.js';
import {gardenSurface} from './gardenYear.js';
import {sedgeWind} from './herbs.js';
import {treeWind,randomStream,tri,quad,tint,surface,TAU} from './mesh.js';

const {x:X,z:Z}=CASTLE;
const {cos,sin,hypot}=Math;
function space(x,z,r) {
  const [u,v,a,b,t]=summitTurn;
  const dx=x-u,dz=z-v;
  return hypot((dx*cos(t)+dz*sin(t))/(a+r),(dz*cos(t)-dx*sin(t))/(b+r))>1 &&
    hypot(x-BELWEDER.x,z-BELWEDER.z)>4.65+r && hillDistance(x,z)>1.7+r &&
    hypot(x-X,z-Z)>5.18+r && summitClearance(x,z)>r &&
    !(x>X-19 && x<X-11.55 && Math.abs(z-Z-7)<2.15) &&
    !(Math.abs(x-X-postern.x)<2 && Math.abs(z-Z-postern.z)<postern.r+r);
}

// Interleaved bent leaves and old straw remain visible after the fern dies back.
function tussock(x,y,z,h,g) {
  sedgeWind(3,y);
  const phase=g()*TAU;
  for(let i=0;i<5;i++) {
    const a=phase+2.4*i,d=h*(.34+g()*.51),k=h*(.61+g()*.36);
    const p=(t,w,f)=>[x+d*t*cos(a)-h*w*sin(a),y+f,z+d*t*sin(a)+h*w*cos(a)];
    const green=tint(i===0?0x92814f:0x687b39,.69+.44*g());
    const l=p(.41,-.072,k*.78),r=p(.36,.084,k*.71);
    tri(p(0,0,-.10),l,r,tint(green,.72));
    tri(l,r,p(1,0,k*(.64+.48*g())),green);
  }
}

// Folded, evergreen leaves on a woody leader. The side shoot hangs
// back over the stem, short of the window reveal and the gate hinges.
function climber(x,z,side,height,seed) {
  const y=terrain(x,z),g=randomStream(seed);
  surface(0);
  function shoot(u,h,n,sign) {
    const stem=(v,k,d)=>[x+side*d,y+k,z+v];
    for(let i=0;i<n;i++) {
      const v=u+.069*(g()-.46),k=h+sign*height/20;
      quad(stem(u-.012,h,0),stem(u+.012,h,0),stem(v+.011,k,0),stem(v-.011,k,0),0x594634);
      const w=(i%2?1:-1)*(.116+g()*.134)*(1-.31*i/n);
      const p=(a,b,d)=>stem(v+a*w,k+b*Math.abs(w),d*Math.abs(w));
      const col=tint(0x405930,.69+.54*g());
      const base=p(0,0,0),mid=p(.51,-.28,.47),tip=p(1,-.93,.62);
      for(const s of [-1,1]) {
        const ear=p(.48+.23*s,-.26+.53*s,.29);
        tri(base,mid,ear,col);
        tri(ear,mid,tip,tint(col,s>0?1.18:.81));
      }
      if(sign>0 && (i===12 || i===18)) shoot(v,k,4+Math.floor(g()*6),-1);
      u=v;h=k;
    }
  }
  shoot(0,-.08,20,1);
}

// The canes remain in winter. Summer flowers sit at the elbow of each
// shoot, with a few hanging hips visible after leaf fall.
function briar(x,y,z,h,g) {
  const start=g()*TAU;
  for(let j=0;j<5;j++) {
    const t=start+2.4*j,u=cos(t),v=sin(t),k=h*(.71+.27*g());
    const p=(r,w,d)=>[x+k*(r*u-w*v),y+k*d,z+k*(r*v+w*u)];
    surface(0);
    const left=p(.24,-.013,.72),right=p(.24,.013,.72);
    quad(p(.02,-.022,-.23),p(.02,.022,-.23),right,left,0x654637);
    tri(left,right,p(.77,0,.59),0x815739);
    tri(p(.42,0,.67),p(.44,0,.68),p(.61,0,.81),0x725336);
    treeWind('hawthorn',y,k,()=>{
      for(let i=0;i<3;i++) {
        const c=p(.16+i*.18,.07*(i-1),.34+.32*sin(1.16*i));
        spray(...c,k*.68,k*.81,tint(0x425e32,.83+.42*g()),t+1.57+.39*i,.37+.43*i,0,71+i);
      }
    });
    if(j===1)continue;
    gardenSurface(0,'summer');
    const bloom=(angle,r,d)=>p(.61+(cos(angle)*.79+d*.6)*r,sin(angle)*r,.8+(d*.79-cos(angle)*.6)*r);
    const rose=j%2?0xefcee0:0xf9ecdd;
    for(let i=0;i<5;i++){
      const a=i*TAU/5;
      tri(bloom(a,0,0),bloom(a-.59,.065,.16),bloom(a+.59,.065,.16),0xd9a142,rose,rose);
    }
    gardenSurface(0,'autumn');
    const top=p(.63,0,.715),tip=p(.64,0,.614);
    for(let i=0;i<3;i++){
      const hip=a=>p(.64+.029*cos(a),.029*sin(a),.654);
      const a=hip(i*TAU/3),b=hip((i+1)*TAU/3);
      tri(top,a,b,0xbc4120);
      tri(tip,a,b,0x9f311b);
    }
  }
  surface(0);
}

function outerWalk() {
  const g=randomStream(186305);
  // The westward opening between the old apples remains clear from the
  // settle. Beyond the postern the lower bank falls away between two
  // loose groups of rose and thorn, with no planting across the gap.
  for(const [a,b,h] of [[-16.4,15.67,1.1],[-15.6,16.41,.78],[-9.15,15.18,.84],
    [-7.6,15.26,.65],[-1.1,18.4,.84],[3.4,19.78,1.18],[4.45,20.93,.69],
    [14.3,20.84,.96],[15.75,19.92,.71],[19.85,13.67,1.17],[20.64,12.61,.62],
    [11.45,2.15,.83],[12.6,2.35,.74],[-4.8,-6.08,.71]]) {
    const x=X+a,z=Z+b;
    if(space(x,z,h*.95))briar(x,terrain(x,z),z,h,g);
  }
  // The two ends of the parapet sit over short arcs of long grass.
  // At the summit only the flanks carry tall seed heads.
  for(const [angle,radius,span] of [[-1.41,6.48,.29],[-.9,8.82,.24],[.8,7.1,.22],[1.36,6.94,.32]]) {
    for(let i=0;i<18;i++) {
      const phase=2*g()-1,t=BELWEDER.yaw+angle+span*phase;
      const r=radius+1.68*(g()-.5),x=BELWEDER.x+r*sin(t),z=BELWEDER.z-r*cos(t);
      if(!space(x,z,.56))continue;
      const y=terrain(x,z);
      tussock(x,y,z,.21+.18*(1-phase*phase),g);
      if(i%4===0)flower(x,y,z,g,angle<0);
    }
  }
}

export function castleGarden() {
  outerWalk();
  // Short runs of oxeye and harebell recur round both forks of the walk.
  // Coordinates relative to the keep. The last two columns are radii.
  const g=randomStream(188504);
  for(const [a,b,u,v] of [
    [-12,-8.4,1.7,.94],[-9.5,-10.4,1.8,.76],[-4.2,-9.4,1.5,1.2],
    [-1.4,-13.7,1.65,.83],[2,-7.4,1.9,.82],[6.7,-10.8,2.1,.92],
    [10.9,-4.5,1.1,2.3],[-9.4,-4,1.38,2.6],[-10.3,2.5,2.6,.72],
    [4.2,11.3,1.8,.96],[-2.8,13.7,2.1,1.3],[10.2,13.6,1.54,.8]
  ]) {
    const bell=g()<.46;
    for(let i=0;i<15;i++) {
      const t=TAU*g(),r=Math.sqrt(g()),x=X+a+u*r*cos(t),z=Z+b+v*r*sin(t);
      if(!space(x,z,.39)) continue;
      const y=terrain(x,z);
      tussock(x,y,z,.15+.21*(1-r)+.13*g(),g);
      if(i%4===0) flower(x,y,z,g,bell);
    }
  }

  // Seed pockets spread along the lee side of a wall rather than forming
  // a continuous border. The broader elder shoots occupy the outer banks.
  for(const [a,b,c,d,w,h] of ruinWalls) {
    const l=hypot(c-a,d-b),dx=(c-a)/l,dz=(d-b)/l;
    for(let j=0;j<l;j+=2.58) {
      if(g()<.21) continue;
      const side=g()<.5?-1:1,m=Math.min(l-.2,j+.31+g()*1.32);
      const thicket=h>.95 && hypot(a,b)>16 && g()<.58;
      for(let i=0;i<5;i++) {
        const offset=side*(w*.5+.2+g()*.68),along=m+(g()-.5)*1.84;
        const x=X+a+dx*along-dz*offset,z=Z+b+dz*along+dx*offset;
        const tall=thicket && i<2;
        const size=(tall?.86:.43)*(.69+.56*g());
        if(!space(x,z,size+.06)) continue;
        const y=terrain(x,z);
        if(i>2) { tussock(x,y,z,size,g); continue; }
        treeWind(tall?'elder':'fern',y,size,()=>{
          for(let k=0;k<5;k++) {
            const t=k*2.4+g()*.55,tilt=(tall?.11:.52)+.65*g();
            const reach=.48*size*sin(tilt);
            spray(x-reach*sin(t),y+.47*size*cos(tilt),z+reach*cos(t),
              size*(tall?.85:.51),size*1.12,tint(tall?0x456336:0x567435,.74+.47*g()),t,tilt,0,71+(k%4));
          }
        });
        if(i===2 && j===0 && space(x,z,1)) {
          const seed=Math.floor(g()*1e7);
          register([x,y,z],1.35,()=>{fern(x,y,z,randomStream(seed));surface(0);});
        }
      }
    }
  }
  // Thorny suckers, bedstraw and fern fronds spread from the darker
  // footing into the grass in low, overlapping colonies.
  for(const [a,b,rx,rz,h] of [
    [-4,-8,1.88,.9,.56],[-1.6,-6.6,1.43,.81,.46],[6.4,-5.3,1,1.72,.69],
    [-10,-6.5,1.2,2.4,.64],[1.8,-12.3,2.25,.84,.54],[-10.8,13,2.4,.57,.52],
    [-16.9,10.63,1.25,.52,.73],[-8.5,13.2,1.05,.68,.59],[12.67,9.83,1.56,.79,.87],
    [13.54,14.35,1.45,1.26,.72],[16.61,13.15,.85,.82,.63],[10.2,15.7,1.26,.91,.58],
    [-4,22,1.67,.7,.63],[-2.3,17,1.28,2.3,.52],[3.2,22.5,2.1,1.1,.85]
  ]) {
    for(let i=0;i<21;i++) {
      const t=g()*TAU,r=Math.sqrt(g()),x=X+a+rx*r*cos(t),z=Z+b+rz*r*sin(t);
      const size=h*(1.08-.62*r)*(.8+.4*g());
      if(!space(x,z,size+.05)) continue;
      const y=terrain(x,z);
      treeWind(i%3?'fern':'elder',y,size,()=>{
        for(let j=0;j<4;j++) {
          const angle=t+j*2.4,reach=size*(.11+.21*g());
          spray(x-reach*sin(angle),y+.32*size,z+reach*cos(angle),
            .75*size,1.12*size,tint(i%3?0x687b36:0x506232,.74+.39*g()),angle,.38+.78*g(),0,71+j);
        }
      });
    }
  }
  climber(X-18.44,Z+10.48,1,2.68,713);
  climber(X+postern.x-.79,Z+postern.z-1.83,-1,1.86,215);
  climber(X-18.44,Z+10.19,1,3.51,81);
  climber(X-19.56,Z+13.25,-1,2.76,54);
  climber(X+postern.x-.79,Z+postern.z-2.06,-1,2.72,714);
  climber(X+postern.x+.79,Z+postern.z+1.92,1,2.21,884);
  surface(0);
}
