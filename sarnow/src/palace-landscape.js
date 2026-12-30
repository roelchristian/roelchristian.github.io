import {winterBoughs,TAU,quad,tri,ring,tint,surface,randomStream} from './mesh.js';
import {terrain,trees} from './estate.js';

const centre=-45.2, turf=0x89964a, gravel=0xdac5a6;
const {sin,cos}=Math;

// Plate XVIII. Keep the centre of the five-metre drive on the same ellipse
// as the map. A shallow crown falls away to two worn tracks and a cut sod.
function carriageSweep(rand) {
  const count=144, gap=5;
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
      const x=(14.55+d)*sin(a),z=centre+(16.6+d)*cos(a);
      return [x,terrain(x,z)+h,z];
    });
  });
  for(let i=0;i<count;i++) {
    const a=rows[i],b=rows[(i+1)%count];
    const gate=i>=count/2-gap && i<count/2+gap;
    // Run the gravel right up to the foot of the steps.
    const apron=i<12 || i>=count-12;
    for(let j=0;j<section.length-1;j++) {
      if((gate||apron) && j>=13) break;
      const [,,finish,col]=section[j];
      surface(finish);
      quad(a[j],b[j],b[j+1],a[j+1],tint(col,.99+.02*rand()));
    }
    if(apron) {
      const returnAt=p=>[p[0],22.03,Math.abs(p[0])<=10?-24.35:-22];
      surface(35);
      quad(a[13],b[13],returnAt(b[13]),returnAt(a[13]),gravel);
    }
    surface(38);
    tri(a[0],b[0],[0,22.055,centre],turf);
  }
  // The throat and turf share vertices with the drive. Turn in between
  // the gate plinths, then follow the fall down to the stable lane.
  for(let i=-gap;i<gap;i++) {
    const a=rows[count/2+i],b=rows[count/2+i+1];
    let l=a[13],r=b[13];
    surface(35);
    for(const [z,width,h] of [[-65,3.16,.034],[-67,3.08,.038],[-69,3,.023],[-71,3,-.045]]) {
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
  const route=[[8.48,-24.5,0,-1],[10,-24.5,1,-1],[10,-22,1,-1],
               [28,-22,-1,-1],[28,-46,-1,0]];
  for(let i=1;i<route.length;i++) {
    const a=route[i-1],b=route[i],n=Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/.71);
    const point=(t,d,h)=>{
      const mix=(j,k)=>a[j]+d*a[k]+t*(b[j]-a[j]+d*(b[k]-a[k]));
      return [side*mix(0,2),22+h,mix(1,3)];
    };
    for(let j=0;j<n;j++) {
      const left=j/n,right=(j+.98)/n,next=(j+1)/n;
      const col=tint(0xbaab91,.88+.13*rand());
      const profile=[[-.04,.055],[.39,.016],[.58,.043],[.63,-.002]];
      for(let m=1;m<profile.length;m++) {
        const p=t=>point(t,...profile[m-1]),q=t=>point(t,...profile[m]);
        quad(p(left),p(right),q(right),q(left),m===2?tint(col,.78):col);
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
    return [u,22.068+.077*Math.hypot(u,(v-centre)/.74)/6.55+.06*(.75-r),v];
  };
  const edge=i=>soil(TAU*i/21,.85+.073*cos(i*TAU*8/21));
  for(let j=0;j<21;j++) tri(soil(0,0),edge(j),edge(j+1),0x60462e);
  surface(3);
  const y=22.075;
  tuft(rand,x,y+.265,z,.57*size,.27,0x425829,10);
  for(let j=0;j<10;j++) {
    const t=j*2.4,r=size*(.24+.37*rand());
    tuft(rand,x+r*sin(t),y+.27+.2*rand()-.18*r,z+r*cos(t),.249*size,.19,0x50662b,6);
  }
  for(let j=0;j<47;j++) {
    const a=j*2.4,r=.91*size*Math.sqrt(rand());
    const u=x+r*sin(a),v=z+r*cos(a),h=y+.71+.24*rand()-.42*r;
    surface(3);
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
  const point=(a,r,h)=>[r*sin(a),22+h,centre+.74*r*cos(a)];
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
    tri(point(a,6.55,.145),point(b,6.55,.145),[0,22.068,centre],0x899040);
    surface(3);
    for(let j=0;j<9;j++) {
      const t=a+(b-a)*rand(),r=6.58+.44*rand();
      leaflet(...point(t,r,.34),t+rand()*TAU,.052+.045*rand(),.065*rand()+.02,
        tint(0x829038,.72+.59*rand()));
    }
  }
  const colours=[0xbb3842,0xffeacc,0xe58186,0xcc4150,0xf4b1a0,0xed7775];
  for(let i=0;i<12;i++) {
    const a=(i+.5)*TAU/12;
    roseBush(rand,4.93*sin(a),centre+3.45*cos(a),.91+.13*rand(),colours[i%6]);
  }
  roseBush(rand,0,centre,1.14,0xb22d42);
}

// The two short rows on XVIII are kept below the eaves. The crowns are
// open underneath, with a compact core and smaller sprays at the extremities.
function lime(rand,x,z,h) {
  const y=terrain(x,z),r=h*.29;
  trees.push([x,z,.55]);
  surface(36);
  ring(x,y-.09,z,.95,.117,.87,0x665238,16);
  // Surface roots and small clumps of ground cover in the shade.
  for(let j=0;j<8;j++) {
    const t=j*TAU/8+.31*rand();
    const p=(a,d,h)=>[x+sin(a)*d,y+h,z+cos(a)*d];
    surface(0);
    const tip=p(t,.52+rand()*.24,.018);
    for(const k of [-1,1]) tri(p(t,.12,.45),p(t+k*.45,.23,.02),tip,0x544431);
    surface(3);
    const base=p(t+.31,.43+rand()*.36,.023);
    for(let k=0;k<12;k++)
      leaflet(...base,k*2.4,.14+.16*rand(),.045+.17*rand(),tint(0x647736,.68+.53*rand()));
  }
  surface(0);
  ring(x,y,z,.226,.43,.133,0x544431,9);
  ring(x,y+.43,z,.133,h*.53,.079,0x60503c,9);
  const leaves=winterBoughs(x,y,z,h,r,true);
  tuft(rand,x,y+.66*h,z,r*.89,h*.34,0x536b31,12);
  for(let i=0;i<21;i++) {
    const a=i*2.4,v=(i+rand())/21;
    const d=r*(.67+.25*rand())*Math.sqrt(1-(v-.39)**2*2.17);
    const u=x+d*sin(a),w=z+d*cos(a),k=y+h*(.397+.522*v);
    if(i<7) {
      const b=[x,y+h*(.254+.076*v),z];
      const fork=[u,k,w];
      surface(0);
      tri([x-.073,b[1],z],[x+.073,b[1],z],fork,0x51402c);
      tri([x,b[1],z-.073],[x,b[1],z+.073],fork,0x67553e);
      surface(leaves);
    }
    const col=tint(0x5f7b34,.7+.27*v+.19*rand());
    const radius=r*(.3+.23*rand());
    tuft(rand,u,k,w,radius,h*(.097+.068*rand()),col);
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
  for(const sign of [-1,1]) {
    runnels(sign,rand);
    for(const z of [-48.4,-52.7,-57,-61.3]) lime(rand,sign*25,z,6.6+rand()*.72);
  }
  surface(0);
}
