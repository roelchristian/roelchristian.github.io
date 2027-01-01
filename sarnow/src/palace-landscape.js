import {courtWalks} from './grounds.js';
import {gardenSurface} from './gardenYear.js';
import {roots,shoot,sward} from './botany.js';
import {courtGrade,courtOval,courtGateZ,court} from './palaceThresholds.js';
import {grassWind,flowerWind} from './herbs.js';
import {perch} from './birdPerches.js';
import {plume} from './estateTrees.js';
import {treeWind,winterBoughs,TAU,box,quad,tri,ring,tint,surface,randomStream} from './mesh.js';
import {terrain,trees} from './estate.js';
import {buildCourtLawn} from './courtLawn.js';

const gravel=0xdecaaa;
const {sin,cos}=Math;

// The worn turning circle and the gravel on both sides of it share one
// mesh. Add rays to the four corners so the outer boundary stays square.
// The narrow variations in height give the wheels a shallow rut even in
// the software renderer. The portico flags finish 44 mm above grade.
function carriageSweep(rand) {
  const {rx,rz,z,width}=courtOval;
  const edges=[courtGateZ,court.z],half=width/2,verge=46;
  const angles=Array.from({length:128},(_,i)=>i*TAU/128);
  for(const x of [-verge,verge]) for(const v of edges)
    angles.push((Math.atan2(x/rx,(v-z)/rz)+TAU)%TAU);
  angles.sort((a,b)=>a-b);
  const profile=[[-half,.025,1],[-1.15,.032,.99],[-.82,.026,.935],[-.48,.034,.99],
    [0,.037,1],[.49,.034,.99],[.82,.026,.935],[1.17,.032,.99],[half,.025,1]];
  const rows=angles.map(a=>{
    const dx=rx*sin(a),dz=rz*cos(a);
    const k=Math.min(verge/Math.abs(dx),((dz>0?edges[1]:edges[0])-z)/dz);
    const drift=.08*sin(a*5)+.04*sin(a*7)+.04*(rand()-.5);
    const row=profile.map(([off,y,t])=>{
      const r=off+(Math.abs(off)>2?0:drift);
      return [[(rx+r)*sin(a),courtGrade+y,z+(rz+r)*cos(a)],tint(gravel,t+.013*(rand()-.5))];
    });
    row.push([[dx*k,courtGrade+.022,z+dz*k],gravel]);
    return row;
  });
  surface(35);
  for(let i=0;i<rows.length;i++) {
    const a=rows[i],b=rows[(i+1)%rows.length];
    tri(a[0][0],b[0][0],[0,courtGrade+.027,z],gravel);
    for(let j=0;j<a.length-1;j++) {
      tri(a[j][0],b[j][0],b[j+1][0],a[j][1],b[j][1],b[j+1][1]);
      tri(a[j][0],b[j+1][0],a[j+1][0],a[j][1],b[j+1][1],a[j+1][1]);
    }
  }
  // Bury the lip of the threshold in the avenue surface.
  for(const x of [-3.5,0]) {
    const edge=(u,v,y)=>[u,terrain(u,v)+y,v];
    quad(edge(x,courtGateZ,.022),edge(x+3.5,courtGateZ,.022),edge(x+3.5,courtGateZ-1,-.01),edge(x,courtGateZ-1,-.01),gravel);
  }
}

// The lime promenades have their own fine limestone surface. Two shallow
// falls shed rain into the turf. Reuse the court materials and mesh batches.
const ivory=0xeee1c7;
function promenade(path) {
  const [axis,start]=path[0],side=Math.sign(axis);
  const station=(x,z,h)=>[x,terrain(x,z)+h,z];
  const paving=courtGateZ-6, count=Math.ceil((paving-start)/2);
  // Subdivide the surveyed segments, retaining every turn of the outer
  // walk. The centreline is shared with the route and minimap.
  const centre=z=>{
    const i=path.findIndex(([,v])=>v>=z);
    if(i<=0)return axis;
    const [x,a]=path[i-1],[u,b]=path[i];
    return x+(u-x)*(z-a)/(b-a);
  };
  const levels=Array.from({length:count},(_,i)=>start+(paving-start)*(i+1)/count);
  for(const [,z] of path)if(z>start && z<paving && !levels.includes(z))levels.push(z);
  levels.sort((a,b)=>a-b);
  const row=z=>[-1.3,-1.19,0,1.19,1.3].map((d,j)=>station(centre(z)+d,z,z===paving?.044:(j===2?.059:.04)));
  let prev=row(start);
  for(const [i,z] of levels.entries()) {
    const next=row(z);
    surface(35);
    for(const k of [1,2])quad(prev[k],next[k],next[k+1],prev[k+1],ivory);
    surface(16);
    for(const k of [0,3]) {
      const d=courtGateZ+19-(prev[0][2]+z)/2;
      const recess=(side<0?k===0:k===3) && (Math.abs(d-92)<=2 || Math.abs(d-164)<=2);
      if(recess)surface(35);
      quad(prev[k],next[k],next[k+1],prev[k+1],recess?ivory:tint(0xcebfa6,1+.025*sin(i*5+k)));
      if(recess)surface(16);
    }
    prev=next;
  }
  // Short comb strokes left beside the kerbs, swept clear at the gates.
  surface(35);
  for(let i=0;i<17;i++){
    const z=start+3+i*8, x=axis+(i%2?1:-1)*.91;
    for(let j=0;j<4;j++){
      const a=x+j*.045;
      tri(station(a,z,.056),station(a+.035,z+.7,.057),station(a+.02,z,.056),0xded1b9);
    }
  }
  gardenSurface(0,'autumn');
  const scatter=randomStream(1885+axis);
  for(let i=0;i<84;i++){
    const x=axis+(i%2?1:-1)*(1.34+scatter()*.85),z=start+scatter()*136;
    const v=station(x,z,.035);
    tri([x-.07,v[1],z],[x+.03,v[1]+.03,z+.075],[x+.067,v[1],z-.03],
      [0xb69542,0xa57631,0xc6a447][i%3]);
  }
  // Broad staggered slabs taper between the open leaves. Finish one
  // metre inside the wicket where the first quadrant starts.
  surface(16);
  const slab=(v,f)=>{
    const width=1.3-.4*Math.min(1,v/6);
    return station(centre(paving+v)+width*f,paving+v,.044);
  };
  for(let i=0;i<10;i++) {
    const joints=i%2?[-1,-.5,.5,1]:[-1,0,1];
    const a=i*.7,b=a+.7;
    for(let j=1;j<joints.length;j++) {
      const l=joints[j-1],r=joints[j],u=r-.012;
      quad(slab(a,l),slab(b-.012,l),slab(b-.012,u),slab(a,u),tint(0xe4d6bc,1+.026*sin(4*i+j)));
      quad(slab(a,u),slab(b-.012,u),slab(b-.012,r),slab(a,r),0x988f7b);
    }
    quad(slab(b-.012,-1),slab(b,-1),slab(b,1),slab(b-.012,1),0xa49b86);
  }
  for(const d of [92,164]) {
    const z=courtGateZ+19-d, round=d===92, r=round?2.5:1.5;
    const p=(u,v,h=.04)=>station(side*u,z+v,h);
    surface(35);
    const end=round?23:25.25;
    for(const u of [19.8,(19.8+end)/2]) {
      const v=u+(end-19.8)/2;
      quad(p(u,-r),p(u,r),p(v,r),p(v,-r),ivory);
    }
    if(round) {
      const arc=(i,r,h)=>p(23+r*sin(i*Math.PI/12),r*cos(i*Math.PI/12),h);
      for(let i=0;i<12;i++) {
        surface(35);
        tri(p(23,0),arc(i,r),arc(i+1,r),ivory);
        surface(34);
        const hedge=(j,k)=>arc(j,...[[r,0],[r+.05,.99],[r+.56,.99],[r+.61,0]][k]);
        for(let k=0;k<3;k++)quad(hedge(i,k),hedge(i+1,k),hedge(i+1,k+1),hedge(i,k+1),
          [0x384c28,0x536632,0x324327][k]);
      }
    } else {
      surface(34);
      box(side*25.52,terrain(side*25.52,z)-.12,z,.54,1.14,3,0x41572c);
    }
    // Green timber slats on cast-iron standards, one older stone seat.
    const y=terrain(side*24.5,z)+.04,stone=side<0 && round;
    const seat=(u,h,v,w,b,l,c)=>box(side*(24.5+u),y+h,z+v,w,b,l,c);
    surface(stone?16:0);
    for(const v of [-.78,.78]) {
      if(stone)seat(0,-.12,v,.43,.48,.24,0xbfb49e);
      else {
        for(const u of [-.19,.19])seat(u,-.12,v,.062,u>0?1.05:.78,.065,0x252e29);
        seat(0,.38,v,.56,.05,.08,0x252e29);
        seat(0,.66,v,.47,.044,.065,0x354538);
      }
    }
    if(stone) {
      seat(0,.36,0,.61,.11,2.18,0xddd1b7);
      seat(.25,.47,0,.11,.48,2.12,0xcec2ac);
    } else {
      for(let j=0;j<4;j++)seat(-.205+.133*j,.43,0,.12,.045,2.04,0x304b3a);
      for(let j=0;j<3;j++)seat(.135,.57+j*.13,0,.043,.11,2.04,j===2?0x49604a:0x324e3b);
    }
  }
}

// The gravel mesh covers the terrain path mask. Dress the swept walks
// with finer gravel here, blending the edges into the court. Only the
// stretch between the wicket and the side cross-walk needs a new surface.
function wicketWalk(path) {
  surface(35);
  let previous;
  const turn=path.findIndex(([,z])=>z>=courtGateZ+1);
  for(let i=turn;i<path.length-1;i++) {
    const [x,z]=path[i],[a,b]=path[i-1],[u,v]=path[i+1];
    const incoming=Math.hypot(x-a,z-b),outgoing=Math.hypot(u-x,v-z);
    const dx=(x-a)/incoming+(u-x)/outgoing,dz=(z-b)/incoming+(v-z)/outgoing;
    const scale=1/Math.hypot(dx,dz);
    const row=[-.9,-.68,.68,.9].map(d=>[x+dz*d*scale,courtGrade+.044,z-dx*d*scale]);
    if(previous) {
      const fine=0xead8b9;
      for(let k=0;k<3;k++) {
        const left=k===0?gravel:fine,right=k===2?gravel:fine;
        tri(previous[k],row[k],row[k+1],left,left,right);
        tri(previous[k],row[k+1],previous[k+1],left,right,right);
      }
    }
    previous=row;
    if(i>turn && a===x && x===u)break; // straight again at the cross-walk
  }
}

// Narrow, jointed limestone runnels collect the drip from the long
// eaves. Mitre the turns at the two angles of the court.
function runnels(side,rand) {
  surface(16);
  const route=[[8.48,court.z,0,-1],[13,court.z,1,-1],[13,-42,1,-1],
               [52,-42,-1,-1],[52,-77,-1,0]];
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

// A low, clipped box edge and a dark loam ribbon on each side of the
// court. The gap in both borders leaves room for the north cross-walk.
function edging(side,lo,hi,rand) {
  const point=(u,v,h)=>[side*u,terrain(side*u,v)+h,v];
  const band=(x,w,h,col)=>{
    const n=Math.ceil((hi-lo)/2);
    for(let i=0;i<n;i++) {
      const a=lo+(hi-lo)*i/n,b=lo+(hi-lo)*(i+1)/n;
      quad(point(x,a,h),point(x+w,a,h),point(x+w,b,h),point(x,b,h),col);
    }
  };
  surface(38);
  band(44,3.2,.012,0x849747);
  surface(36);
  band(45,2.08,.043,0x654c35);
  surface(34);
  for(const u of [45,46.82]) {
    let prev;
    const n=Math.ceil(hi-lo);
    for(let i=0;i<=n;i++) {
      const v=lo+(hi-lo)*i/n,h=.217+.028*rand();
      const row=[point(u,v,.026),point(u+.04,v,h),point(u+.22,v,h),point(u+.26,v,.026)];
      if(prev) for(let j=0;j<3;j++) quad(prev[j],row[j],row[j+1],prev[j+1],
        tint([0x53632e,0x70813c,0x485527][j],.94+.09*rand()));
      if(!i || i===n)quad(...row,0x56632a);
      prev=row;
    }
  }
  const n=Math.floor((hi-lo)/.85);
  for(let j=0;j<n;j++) {
    const x=side*(46.04+.12*sin(j)),z=lo+(hi-lo)*(j+.5)/n,y=terrain(x,z)+.052;
    const col=[0x952a46,0xffead0,0xbc5b62,0xfff2d4][Math.floor(j/4)%4];
    gardenSurface(3,'boughs');
    tuft(rand,x,y+.2,z,.46,.19,0x576d35,6);
    for(let i=0;i<3;i++) {
      const a=i*2.4+j,t=x+.255*sin(a),v=z+.27*cos(a),h=y+.39+.15*rand();
      flowerWind(92,y);
      tri([x-.03,y,z],[x+.03,y,z+.02],[t,h,v],0x577133);
      for(let k=0;k<3;k++)leaflet(t,h-.115,v,a+2.4*k,.19,.04,0x6b8338);
      if(!i) rose(t,h,v,a,.096,col);
      else {
        flowerWind(93,y);
        tuft(rand,t,h,v,.087,.059,col,4);
      }
    }
    // Silver leaves at the foot of the roses.
    gardenSurface(3,'boughs');
    for(const d of [-.59,.59]) for(let k=0;k<5;k++)
      leaflet(x+d,y+.09,z,j+k*2.4,.25,.17+.1*rand(),tint(0x96aa82,.8+.27*rand()));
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

// The two inner rows are kept below the eaves. The crowns are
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
  if(open) perch(z<courtOval.z?'courtGate':'court',x,x,y+2.02,z,h,r,-Math.sign(x),0);
  surface(36);
  // The turf fades into bare earth beneath each stool.
  for(let i=0;i<20;i++) {
    const edge=j=>[x+.93*sin(j*TAU/20),y+.007,z+.93*cos(j*TAU/20)];
    tri([x,y+.044,z],edge(i),edge(i+1),0x483627,0x726338,0x726338);
  }
  for(let i=0;i<18;i++) {
    const a=detail()*TAU,d=.86+.81*detail();
    grass(detail,x+d*sin(a),y,z+d*cos(a),.075+.11*detail(),0x697831,5);
  }
  // Surface roots and small clumps of ground cover in the shade.
  for(let j=0;j<4;j++) {
    const t=j*TAU/4+.31*rand();
    const p=(a,d,h)=>[x+sin(a)*d,y+h,z+cos(a)*d];
    surface(39);
    const tip=p(t,.52+rand()*.24,.033);
    for(const k of [-1,1]) tri(p(t,.12,.45),p(t+k*.45,.23,.02),tip,0x544431);
    surface(3);
    const base=p(t+.31,.43+rand()*.36,.023);
    for(let k=0;k<5;k++)
      leaflet(...base,k*2.4,.14+.16*rand(),.045+.17*rand(),tint(0x647736,.68+.53*rand()));
  }
  surface(39);
  ring(x,y,z,trunk*1.65,.43,trunk,0x544431,10);
  ring(x,y+.43,z,trunk,h*.54,trunk*.58,0x60503c,10);
  roots(x,y,z,trunk);
  const leaves=winterBoughs(x,y,z,h*.87,r*.81,true);
  plume([x,y+.66*h,z],detail()*TAU,r*1.79,h*.7,tint(hue,.84),leaves);
  for(let i=0;i<14;i++) {
    const a=i*2.4,v=(i+rand())/14;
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
    if(open && i<5) {
      for(let j=0;j<4;j++) {
        const t=a+j*2.4,d=radius*(.28+.39*detail());
        const foot=[u+d*sin(t),k-h*(.069+.026*detail()),w+d*cos(t)];
        for(let b=-1;b<=1;b++) leaflet(...foot,t+b*.93,.19+.16*detail(),
          -.08-.19*detail(),tint(col,.81+.42*detail()));
      }
    }
    for(let j=0;j<(open?3:1);j++) {
      const t=a+3.6*detail()-1.8;
      spray(detail,u,k+radius*(detail()-.47),w,t,radius*(.91+.38*detail()),col);
    }
    for(let j=0;j<4;j++) {
      const t=a+3*rand()-1.5,q=radius*.72;
      leaflet(u+q*sin(t),k+.66*(rand()-.5),w+q*cos(t),t,.22+rand()*.16,
        rand()*.36-.32,tint(col,.82+.6*rand()));
    }
  }
}

export function buildPalaceLandscape() {
  const rand=randomStream(1879);
  carriageSweep(rand);
  // Buff gravel and worn wheel lines. Match the existing gate lip and
  // feather the far end into the turning drive.
  surface(35);
  let previous;
  const tone=[.86,1,.99,.89,.99,1,.99,.89,.99,1,.86];
  for(let i=0;i<=91;i++){
    const z=courtGateZ-Math.min(181,2*i),w=.09*sin(.55*i)+.055*cos(.83*i);
    const row=[-3.5,-3.26,-.96,-.79,-.62,0,.62,.79,.96,3.26,3.5].map((a,j)=>{
      const x=a+(Math.abs(a)<1?w:0);
      const h=i===0?.023:i===91?-.025:.044-(j===3||j===7?.011:0);
      return [[x,terrain(x,z)+h,z],tint(gravel,tone[j]+.019*sin(j*3+i*.45))];
    });
    if(previous)for(let j=0;j<row.length-1;j++){
      const [a,b,c,d]=[row[j],previous[j],previous[j+1],row[j+1]];
      tri(a[0],b[0],c[0],a[1],b[1],c[1]);
      tri(a[0],c[0],d[0],a[1],c[1],d[1]);
    }
    previous=row;
  }
  for(const path of courtWalks) { promenade(path); wicketWalk(path); }
  buildCourtLawn();
  for(const side of [-1,1]) {
    runnels(side,rand);
    edging(side,-87,-83,rand);
    edging(side,-78,-47.5,rand);
    for(const z of [-50,-55,-60,-65,-70,-75,-85])
      lime(rand,side*49,z,7.25+rand()*.65,z===-50 || z===-75);
  }
  surface(0);
}
