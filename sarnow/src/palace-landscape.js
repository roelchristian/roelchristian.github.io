import {gardenSurface} from './gardenYear.js';
import {roots,shoot,sward} from './botany.js';
import {courtGrade,courtOval} from './palaceThresholds.js';
import {grassWind,flowerWind} from './herbs.js';
import {perch} from './birdPerches.js';
import {plume} from './estateTrees.js';
import {treeWind,winterBoughs,TAU,quad,tri,ring,tint,surface,randomStream} from './mesh.js';
import {terrain,trees} from './estate.js';

const centre=courtOval.z, turf=0x89964a, gravel=0xdac5a6;
const {sin,cos}=Math;

// Plate XVIII. Keep the centre of the five-metre drive on the same ellipse
// as the map. A shallow crown falls away to two worn tracks and a cut sod.
function carriageSweep(rand) {
  const count=144, gap=3;
  const section=[
    // Offset from the drive centre, height over grade, finish, colour.
    [-3.5,.043,38,turf],[-2.63,.045,38,0x788340],[-2.55,.027,36,0x7c6543],
    [-2.4,.03,35,0xc3ad8d],[-1.2,.042,35,gravel],[-.94,.04,35,0xd6c1a2],
    [-.66,.034,35,0xceba9d],[-.46,.048,35,0xd6c2a3],[.52,.058,35,gravel],
    [.72,.045,35,0xd4bfa1],[.99,.036,35,0xcfba9a],[1.22,.043,35,0xd8c4a5],
    [2.4,.028,35,gravel],[2.55,.024,35,0xc3ad8d],[2.62,.047,36,0x846c45],
    [2.75,.05,38,0x75803a],[3.75,-.008,38,turf]
  ];
  const rows=Array.from({length:count},(_,i)=>{
    const a=i*TAU/count, shoulder=(rand()-.5)*.105;
    const drift=.078*sin(a*5)+.054*sin(a*7)+.045*(rand()-.5);
    return section.map(([r,h])=>{
      const d=r+(Math.abs(r)>2?shoulder:drift);
      const x=(courtOval.rx+d)*sin(a),z=centre+(courtOval.rz+d)*cos(a);
      return [x,terrain(x,z)+h,z];
    });
  });
  for(let i=0;i<count;i++) {
    const a=rows[i],b=rows[(i+1)%count];
    const gate=i>=count/2-gap && i<count/2+gap;
    // Run the gravel right up to the limestone apron.
    const apron=i<10 || i>=count-10;
    for(let j=0;j<section.length-1;j++) {
      if((gate||apron) && j>=13) break;
      const [,,finish,col]=section[j];
      surface(finish);
      // The near track widens where a carriage stands before the door.
      const stop=apron && j>=4 && j<=12 ? Math.max(0,1-Math.abs(a[j][0])/8) : 0;
      const wear=stop*(j===5||j===10?.135:.057);
      quad(a[j],b[j],b[j+1],a[j+1],tint(col,.99+.02*rand()-wear));
    }
    if(apron) {
      const returnAt=p=>[p[0],courtGrade+.044,-24.35];
      surface(35);
      const tone=tint(gravel,.94+.035*cos(i*2.27));
      quad(a[13],b[13],returnAt(b[13]),returnAt(a[13]),tone,tone,gravel,gravel);
    }
    surface(38);
    tri(a[0],b[0],[0,courtGrade+.055,centre],turf);
  }
  // The throat and turf share vertices with the drive. Turn in between
  // the gate plinths, then follow the fall down to the stable lane.
  for(let i=-gap;i<gap;i++) {
    const a=rows[count/2+i],b=rows[count/2+i+1];
    let l=a[13],r=b[13];
    surface(35);
    for(const [z,width,h] of [[-70.2,3.16,.034],[-71.3,3.08,.038],[-73,3,.023],[-74,3,-.045]]) {
      const point=k=>{
        const x=-width*k/gap;
        return [x,terrain(x,z)+h,z];
      };
      const p=point(i),q=point(i+1);
      quad(l,r,q,p,gravel);
      l=p;r=q;
    }
  }
}

// Narrow, jointed limestone runnels collect the drip from the long
// eaves. Mitre the turns at the two angles of the court.
function runnels(side,rand) {
  surface(16);
  const route=[[8.48,-24.5,0,-1],[13,-24.5,1,-1],[13,-22,1,-1],
               [48,-22,-1,-1],[48,-61,-1,0]];
  for(let i=1;i<route.length;i++) {
    const a=route[i-1],b=route[i],n=Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/.71);
    const point=(t,d,h)=>{
      const mix=(j,k)=>a[j]+d*a[k]+t*(b[j]-a[j]+d*(b[k]-a[k]));
      const x=side*mix(0,2),z=mix(1,3);
      return [x,terrain(x,z)+h,z];
    };
    for(let j=0;j<n;j++) {
      const left=j/n,right=(j+.98)/n,next=(j+1)/n;
      const col=tint(0xbaab91,.88+.13*rand());
      const profile=[[-.04,.055],[.39,.016],[.58,.043],[.63,-.002]];
      for(let m=1;m<profile.length;m++) {
        const p=t=>point(t,...profile[m-1]),q=t=>point(t,...profile[m]);
        // Darken damp lengths under the northern return and near drain mouths.
        const damp=(side<0?.948:1)*(j%11===0?.87:1);
        quad(p(left),p(right),q(right),q(left),tint(col,damp*(m===2?.78:1)));
        quad(p(right),p(next),q(next),q(right),0x80715e);
      }
    }
  }
}

// Closed, lobed masses carry the shadows beneath the individual leaves.
function tuft(rand,x,y,z,r,h,col,n=7) {
  const t=rand()*TAU;
  const row=(v,k)=>Array.from({length:n},(_,i)=>{
    const a=t+i*TAU/n+.48*v,d=r*k*(.78+.4*rand());
    return [x+d*sin(a),y+h*(v+.28*rand()-.14),z+d*cos(a)];
  });
  const low=row(-.38,.96),high=row(.49,.88);
  for(let i=0;i<n;i++) {
    const j=(i+1)%n;
    tri(low[i],low[j],[x,y-h,z],tint(col,.64));
    quad(low[i],low[j],high[j],high[i],tint(col,.8+.34*rand()));
    tri(high[i],high[j],[x,y+h,z],tint(col,1+.22*rand()));
  }
}

function leaflet(x,y,z,a,r,lift,col) {
  const u=r*sin(a),v=r*cos(a);
  const mid=[x+u*.52,y+lift*.57+.019,z+v*.52];
  const tip=[x+u,y+lift,z+v], base=[x,y,z];
  for(const k of [-.29,.29])
    tri(base,[mid[0]-k*v,mid[1],mid[2]+k*u],tip,k<0?col:tint(col,.84));
}

// An open outer whorl, rolled inner petals and a deeper centre. The
// flower tilts outwards on its cane so the colour shows from the drive.
function rose(x,y,z,a,r,col) {
  surface(33);
  const point=(v,k,h)=>{
    const u=r*k*sin(v),d=r*k*cos(v);
    return [x+u,y+r*h-.55*(u*sin(a)+d*cos(a)),z+d];
  };
  for(let j=0;j<5;j++) {
    const t=a+j*TAU/5;
    const l=point(t-.76,.83,.06),m=point(t,1,.35),p=point(t+.76,.83,.06);
    const base=point(t,0,-.7);
    tri(base,l,m,tint(col,.84));
    tri(base,m,p,col);
    const inner=point(t+.59,.53,.68),heart=point(t,0,.26);
    tri(l,m,heart,tint(col,1.23));
    tri(m,p,heart,tint(col,1.08));
    tri(base,p,heart,tint(col,.73));
    tri(heart,point(t,.48,.45),inner,tint(col,.81));
    tri(heart,inner,point(t+TAU/5,.48,.45),tint(col,1.19));
  }
}

function roseBush(rand,x,z,size,col) {
  surface(36);
  // Follow the camber of the turf. The edge of the planting hole falls
  // into the grass rather than leaving a raised, flat disc of earth.
  const soil=(a,r)=>{
    const u=x+r*size*sin(a),v=z+r*size*cos(a);
    return [u,courtGrade+.068+.077*Math.hypot(u,(v-centre)/.74)/6.55+.06*(.75-r),v];
  };
  const edge=i=>soil(TAU*i/21,.85+.073*cos(i*TAU*8/21));
  for(let j=0;j<21;j++) tri(soil(0,0),edge(j),edge(j+1),0x60462e);
  const y=courtGrade+.075;
  // Bare pruned canes above an earthing-up of the stock in winter.
  surface(0);
  for(let i=0;i<9;i++) {
    const a=i*2.4, dx=.29*size*sin(a),dz=.29*size*cos(a);
    const heel=[x+.17*dx,y,z+.17*dz],fork=[x+dx,y+.32+.08*sin(i),z+dz];
    bough(heel,fork,.021,.013,0x654638,4);
    bough(fork,[x+1.33*dx,y+.56+.05*cos(i),z+1.41*dz],.013,.007,0x754639,3);
  }
  gardenSurface(36,'frost');
  ring(x,y-.015,z,.52,.217,.176,0x67513b,10);
  gardenSurface(3,'boughs');
  tuft(rand,x,y+.265,z,.57*size,.27,0x425829,10);
  for(let j=0;j<10;j++) {
    const t=j*2.4,r=size*(.24+.37*rand());
    tuft(rand,x+r*sin(t),y+.27+.2*rand()-.18*r,z+r*cos(t),.249*size,.19,0x50662b,6);
  }
  for(let j=0;j<47;j++) {
    const a=j*2.4,r=.91*size*Math.sqrt(rand());
    const u=x+r*sin(a),v=z+r*cos(a),h=y+.71+.24*rand()-.42*r;
    gardenSurface(3,'boughs');
    const stem=[x+r*.4*sin(a),y+.17,z+r*.4*cos(a)];
    tri(stem,[u-.012,h,v-.013],[u+.012,h,v+.013],0x475328);
    for(let k=0;k<6;k++) {
      const p=.12+k*.103;
      leaflet(u+(stem[0]-u)*p,h+(stem[1]-h)*p,v+(stem[2]-v)*p,a+k*2.39,
        .106+rand()*.11,.11*rand()-.04,tint(0x627e34,.62+.6*rand()));
    }
    if(j%2===0) rose(u,h,v,a,.053+.034*rand(),tint(col,.87+.26*rand()));
  }
}

function ovalBed(rand) {
  const count=112;
  const point=(a,r,h)=>[r*sin(a),courtGrade+h,centre+.74*r*cos(a)];
  // A hand-set limestone edging with a narrow joint and a weathered arris.
  const profile=[[7.21,.012],[7.21,.112],[7.19,.133],[7.02,.133],[7.02,.04]];
  const box=[[7.11,.115],[7.05,.293],[6.95,.371],[6.57,.38],[6.47,.306],[6.43,.092]];
  const leaves=Array.from({length:count},(_,i)=>{
    const d=.047*(rand()-.5),h=.038*(rand()-.5);
    return box.map(([r,y])=>point(i*TAU/count,r+d,y+h));
  });
  for(let i=0;i<count;i++) {
    const a=i*TAU/count,b=(i+1)*TAU/count;
    const left=leaves[i],right=leaves[(i+1)%count];
    const stone=tint(0xc7b896,.89+.15*rand());
    surface(16);
    for(let j=0;j<profile.length-1;j++) {
      const p=t=>point(t,...profile[j]),q=t=>point(t,...profile[j+1]);
      quad(p(a),p(b-.0018),q(b-.0018),q(a),stone);
      quad(p(b-.0018),p(b),q(b),q(b-.0018),0x8d7a5d);
    }
    surface(34);
    for(let j=0;j<left.length-1;j++)
      quad(left[j],right[j],right[j+1],left[j+1],
        tint([0x435528,0x61732c,0x748332,0x657432,0x455727][j],.91+.17*rand()));
    surface(38);
    tri(point(a,6.55,.145),point(b,6.55,.145),[0,courtGrade+.068,centre],0x899040);
    surface(3);
    for(let j=0;j<9;j++) {
      const t=a+(b-a)*rand(),r=6.58+.44*rand();
      leaflet(...point(t,r,.34),t+rand()*TAU,.052+.045*rand(),.065*rand()+.02,
        tint(0x829038,.72+.59*rand()));
    }
  }
  const colours=[0x812339,0xf5e7c4,0xf9eccf,0x8a1a32,0x841d36,0xffefd0];
  for(let i=0;i<12;i++) {
    const a=(i+.5)*TAU/12;
    roseBush(rand,4.93*sin(a),centre+3.45*cos(a),.91+.13*rand(),colours[i%6]);
  }
  roseBush(rand,0,centre,1.14,0x7e1730);
}

// Short, overlapping fans of grass. The blade tips catch more light than
// their bases. Use the same subpixel culling as the other fine foliage.
function grass(rand,x,y,z,h,col,n=4) {
  sward(x,y,z,h);
  grassWind(3,y);
  const a=TAU*rand();
  for(let j=0;j<n;j++) {
    const t=a+j*2.4,u=sin(t),v=cos(t),s=.009+.012*rand();
    const d=h*rand(), b=x+d*u, c=z+d*v;
    const tip=[b+.62*d*u+.014,y+h*(.48+.63*rand()),c+.62*d*v];
    tri([b-s*v,y-.015,c+s*u],[b+s*v,y-.015,c-s*u],tip,
      tint(col,.66),tint(col,.81),tint(col,1.07+.31*rand()));
  }
}

// Cut close in the open, longer in the shade and where the mower turns
// against the limestone. The central turf slopes from 55 to 43 mm.
function courtLawns(rand) {
  for(let i=0;i<1230;i++) {
    const t=rand()*TAU,edge=rand();
    const r=edge<.33?1-rand()*.047:Math.sqrt(rand());
    const x=(courtOval.rx-2.71)*r*sin(t),z=centre+(courtOval.rz-2.72)*r*cos(t);
    const bed=Math.hypot(x,(z-centre)/.74);
    if(bed<7.31) continue;
    const high=edge<.33 || bed<7.66;
    grass(rand,x,courtGrade+.055-.012*r,z,(high?.069:.043)*(.56+.64*rand()),
      tint(high?0x78873c:0x94a552,.87+.23*rand()));
  }
  for(const sign of [-1,1]) {
    for(let j=0;j<125;j++) {
      const x=sign*(5+40.6*rand()),z=-63.5+39.8*rand();
      if(Math.hypot(x/(courtOval.rx+4.05),(z-centre)/(courtOval.rz+4.1))<1 || Math.abs(x)<11 && z> -30) continue;
      const h=.037+.059*rand();
      const col=tint(0x7d903f,.81+.31*rand());
      const y=terrain(x,z);
      for(let i=0;i<6;i++) grass(rand,x+.52*(rand()-.5),y,z+.52*(rand()-.5),h,col);
    }
    // A few low rosettes and daisies survive in the uncut strips.
    for(let i=0;i<62;i++) {
      const t=rand()*TAU;
      const x=sign*(26.3+18.9*rand()),z=-62+37.6*rand();
      const base=terrain(x,z),y=base+.061+.052*rand();
      grass(rand,x,base,z,.088,0x718439,7);
      flowerWind(92,base);
      tri([x-.006,base,z],[x+.006,base,z],[x,y,z+.018],0x778244);
      for(let j=0;j<5;j++) {
        const a=t+j*TAU/5;
        const petal=k=>[x+.035*sin(a+k),y+.015*rand(),z+.018+.035*cos(a+k)];
        tri([x,y,z+.018],petal(-.47),petal(.47),0xe4b446,0xfff7df,0xedeaca);
      }
    }
  }
}

// Between the roses, small drifts of silver foliage with lavender spikes.
// The plants remain below the height of the outer row of roses.
function underplant(rand) {
  for(let j=0;j<12;j++) {
    const a=j*TAU/12;
    for(let i=0;i<6;i++) {
      const t=a+(rand()-.5)*.18,r=3.31+1.96*rand();
      const x=r*sin(t),z=centre+.71*r*cos(t),y=courtGrade+.06+.012*r;
      surface(3);
      for(let k=0;k<9;k++) {
        const b=t+k*2.4;
        leaflet(x,y,z,b,.14+.23*rand(),.11+.16*rand(),tint(0x9aa485,.71+.39*rand()));
      }
      flowerWind(93,y);
      for(let k=0;k<4;k++) {
        const u=x+.15*sin(t+2.4*k),v=z+.15*cos(t+2.4*k),h=y+.27+.23*rand();
        const tip=[u,h,v];
        tri([x-.012,y,z],[x+.012,y,z+.014],tip,0x63754c);
        for(const [dx,dz] of [[.024,0],[0,.024]]) {
          tri([u-dx,h-.113,v-dz],[u+dx,h-.113,v+dz],tip,0x69598d,0x897ab2,0xc1b5de);
        }
      }
    }
  }
}

function bough(p,q,w,r,col) {
  const edge=([x,y,z],i,d)=>[x+d*sin(i*TAU/5),y,z+d*cos(i*TAU/5)];
  for(let i=0;i<5;i++) quad(edge(p,i,w),edge(p,i+1,w),edge(q,i+1,r),edge(q,i,r),col);
}

// Break the silhouette with downward sprays rising at the tips. All the
// sprays on a lime shed at the same time as its main crown.
function spray(rand,x,y,z,a,r,col) {
  const u=sin(a),v=cos(a);
  const at=(d,h,w)=>[x+r*(d*u-w*v),y+r*h,z+r*(d*v+w*u)];
  const joint=at(.98,-.3,.03);
  const left=at(.82,-.21,-.23),right=at(.78,-.14,.24);
  const stem=at(.45,.05,0);
  tri(stem,left,joint,col,tint(col,.88),tint(col,.67));
  tri(stem,joint,right,col,tint(col,.7),tint(col,.81));
  for(let j=0;j<5;j++) {
    const t=a+(j-2)*.85,d=.12+.12*rand();
    leaflet(...(j===0?left:j===4?right:joint),t,d,d*(rand()-.57),tint(col,.86+.5*rand()));
  }
}

// The two short rows on XVIII are kept below the eaves. The crowns are
// open underneath, with a compact core and smaller sprays at the extremities.
function lime(rand,x,z,h,open=false) {
  const y=terrain(x,z);
  treeWind('lime',y,h,()=>growLime(rand,x,y,z,h,open));
}
function growLime(rand,x,y,z,h,open) {
  const r=h*(open?.337:.29),trunk=h*.022;
  const detail=randomStream(Math.round(x*913+z*1217));
  const hue=tint(open?0x587535:0x607b36,.91+.14*detail());
  trees.push([x,z,.55]);
  if(open) perch(z< -45?'courtGate':'court',x,x,y+2.02,z,h,r,-Math.sign(x),0);
  surface(36);
  // The turf fades into bare earth beneath each stool.
  for(let i=0;i<20;i++) {
    const edge=j=>[x+.93*sin(j*TAU/20),y+.007,z+.93*cos(j*TAU/20)];
    tri([x,y+.044,z],edge(i),edge(i+1),0x483627,0x726338,0x726338);
  }
  for(let i=0;i<55;i++) {
    const a=detail()*TAU,d=.86+.81*detail();
    grass(detail,x+d*sin(a),y,z+d*cos(a),.075+.11*detail(),0x697831,5);
  }
  // Surface roots and small clumps of ground cover in the shade.
  for(let j=0;j<8;j++) {
    const t=j*TAU/8+.31*rand();
    const p=(a,d,h)=>[x+sin(a)*d,y+h,z+cos(a)*d];
    surface(39);
    const tip=p(t,.52+rand()*.24,.033);
    for(const k of [-1,1]) tri(p(t,.12,.45),p(t+k*.45,.23,.02),tip,0x544431);
    surface(3);
    const base=p(t+.31,.43+rand()*.36,.023);
    for(let k=0;k<12;k++)
      leaflet(...base,k*2.4,.14+.16*rand(),.045+.17*rand(),tint(0x647736,.68+.53*rand()));
  }
  surface(39);
  ring(x,y,z,trunk*1.65,.43,trunk,0x544431,10);
  ring(x,y+.43,z,trunk,h*.54,trunk*.58,0x60503c,10);
  roots(x,y,z,trunk);
  const leaves=winterBoughs(x,y,z,h*.87,r*.81,true);
  plume([x,y+.66*h,z],detail()*TAU,r*1.79,h*.7,tint(hue,.84),leaves);
  for(let i=0;i<21;i++) {
    const a=i*2.4,v=(i+rand())/21;
    const d=r*(.67+.25*rand())*Math.sqrt(1-(v-.39)**2*2.17);
    const u=x+d*sin(a),w=z+d*cos(a),k=y+h*(.397+.522*v);
    if(i<7) {
      const b=[x,y+h*(.254+.076*v),z];
      const fork=[u,k,w];
      const elbow=[x+.53*d*sin(a+.23),b[1]+.38*(k-b[1]),z+.53*d*cos(a+.23)];
      surface(39);
      bough(b,elbow,trunk*.57,trunk*.31,0x51402c);
      shoot('lime',fork,h,Math.PI/2-a,y,leaves);
      bough(elbow,fork,trunk*.31,.019,0x67553e);
      surface(leaves);
    }
    const col=tint(hue,.7+.27*v+.19*rand());
    const radius=r*(.3+.23*rand());
    plume([u,k,w],a,2.24*radius,h*(.218+.14*rand()),col,leaves);
    // Lower whorls hang loose below the crown. Avoid a straight cut
    // across the underside when looking up from the carriage drive.
    if(open && i<13) {
      for(let j=0;j<8;j++) {
        const t=a+j*2.4,d=radius*(.28+.39*detail());
        const foot=[u+d*sin(t),k-h*(.069+.026*detail()),w+d*cos(t)];
        for(let b=-1;b<=1;b++) leaflet(...foot,t+b*.93,.19+.16*detail(),
          -.08-.19*detail(),tint(col,.81+.42*detail()));
      }
    }
    for(let j=0;j<(open?5:2);j++) {
      const t=a+3.6*detail()-1.8;
      spray(detail,u,k+radius*(detail()-.47),w,t,radius*(.91+.38*detail()),col);
    }
    for(let j=0;j<8;j++) {
      const t=a+3*rand()-1.5,q=radius*.72;
      leaflet(u+q*sin(t),k+.66*(rand()-.5),w+q*cos(t),t,.22+rand()*.16,
        rand()*.36-.32,tint(col,.82+.6*rand()));
    }
  }
}

export function buildPalaceLandscape() {
  const rand=randomStream(1879);
  carriageSweep(rand);
  ovalBed(rand);
  underplant(randomStream(3819));
  courtLawns(randomStream(47238));
  for(const sign of [-1,1]) {
    runnels(sign,rand);
    for(const z of [-35.5,-43.5,-51.5,-59.5]) lime(rand,sign*39,z,6.6+rand()*.72);
  }
  // Two pairs on the flanking lawns frame the approach in both directions.
  // Keep the whole sweep, its gate throat and the five central bays open.
  for(const side of [-1,1]) {
    lime(rand,side*26.8,-33.2,8.65+rand()*.55,true);
    lime(rand,side*26.8,-58.5,7.92+rand()*.73,true);
  }
  surface(0);
}
