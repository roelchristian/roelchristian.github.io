import {gardenSurface} from './gardenYear.js';
import {register} from './exteriorDetail.js';
import {yardWall,yardHead,gardenWalk} from './estateJoinery.js';
// The two galleries share the collection with the summer parterre.
// The internal arrangement of the working houses is conjectural.
import {box,quad,tri,ring,TAU,surface,tint,randomStream} from './mesh.js';
import {houses,walls,doors,fittings,yardKinds,palm,tropical} from './glassPlan.js';
import {citrus} from './garden-detail.js';
const iron=0x29463f,verdigris=0x65867b,brass=0xc39a52,oak=0x96633e,shadow=0x5b402d;
const stone=0xceb994,clay=0xae5f42,cream=0xf5e4c5,coal=0x282a2b;
const {sin,cos}=Math;
const point=([x,y,z],a,r,h,t=0)=>[x+cos(a)*r-sin(a)*t,y+h,z+sin(a)*r+cos(a)*t];
function rod(p,q,r,c) {
  // Crossed ribbons, including the horizontal pipes and vine wires.
  const sideways=Math.abs(p[1]-q[1])>Math.hypot(p[0]-q[0],p[2]-q[2]);
  const a=Math.atan2(q[2]-p[2],q[0]-p[0]);
  const e=(p,s)=>point(p,a,sideways?r*s:0,sideways?0:r*s);
  quad(e(p,-1),e(p,1),e(q,1),e(q,-1),c);
  quad(point(p,a,0,0,-r),point(p,a,0,0,r),point(q,a,0,0,r),point(q,a,0,0,-r),tint(c,.83));
}
function floor(s,y) {
  const {x,z,w,d,key,lift}=s,large=lift===.36;
  surface(0);
  box(x,y-.74,z,w,.74+lift,d,large?stone:0x98806a);
  const h=y+lift+.004;
  const tile=large?.66:s.h<2?.78:.55;
  const n=Math.ceil(w/tile),m=Math.ceil(d/tile);
  // Fired paving with a dark double border in the public rooms.
  for(let i=0;i<n;i++) for(let j=0;j<m;j++) {
    const rim=Math.min(i,n-1-i,j,m-1-j);
    const c=large?(rim===1?iron:rim===2?0xad6547:(i+j)%2?0xc9b99c:0xe5d5b7):
      key==='gardener'?0xb67150:0x976649;
    const u=x-w/2+w*i/n,v=z-d/2+d*j/m;
    const fuel=key==='store'||key==='stove';
    const dust=fuel?Math.exp(-Math.pow((v-z-(key==='store'?-.72:1.48))/.77,2)):0;
    const tone=fuel?tint(0x826859,.83+.1*sin(i*7+j*2.6)-.32*dust):c;
    quad([u,h,v],[u+w/n-.013,h,v],[u+w/n-.013,h,v+d/m-.013],[u,h,v+d/m-.013],tint(tone,.97+.045*sin(i+j*6.24)));
  }
  if(!large) return;
  // Cast-iron heating grilles along the walk.
  for(const k of [-1,1]) {
    const u=x+k*(key==='palm'?1.48:1.24);
    box(u,h,z,.19,.008,d-.6,coal);
    for(let j=-d/2+.32;j<d/2-.3;j+=.1) {
      const a=h+.01,v=z+j;
      quad([u-.09,a,v],[u+.09,a,v],[u+.09,a,v+.031],[u-.09,a,v+.031],verdigris);
    }
  }
  if(key==='palm') {
    ring(x,h+.018,z,1.34,.014,1.34,iron,48);
    ring(x,h+.032,z,1.24,.01,1.24,cream,48);
    const p=(i,r)=>point([x,h+.044,z],i*TAU/16,r,0);
    for(let i=0;i<16;i++) tri(p(i,i%2?.81:1.16),p(i+.5,.32),p(i-.5,.32),i%2?clay:verdigris);
    ring(x,h+.043,z,.32,.008,.32,brass,24);
  }
}
function structure(terrain) {
  for(const s of houses) floor(s,terrain(s.x,s.z));
  for(const b of walls) {
    const {x,z,w,d,site:s}=b,service=yardKinds.includes(s.key);
    const y=terrain(s.x,s.z),top=service?s.h-.2:s.h<2?.51:.84;
    if(service && !b.partition) {
      yardWall(b,y);
      continue;
    }
    surface(0);
    box(x,y,z,w,top,d,service?0xead4ad:s.h<2?clay:stone);
    box(x,y+top-.077,z,w+.052,.09,d+.052,service?shadow:cream);
    if(service) {
      box(x,y+.14,z,w+.043,.17,d+.043,shadow);
    } else if(s.h>2) {
      for(const h of [.51,.69]) {
        const along=w>d;
        const u=x-Math.sign(x-s.x)*(along?0:.24),v=z-Math.sign(z-s.z)*(along?.24:0);
        box(u,y+h,v,along?w:.093,.095,along?.093:d,iron);
      }
    }
  }
  for(const b of doors) {
    const {site:s,x,z,axis,opening,side}=b;
    const y=terrain(s.x,s.z),a=axis==='x',service=yardKinds.includes(s.key);
    const head=service?2.71:s.h<2?2.46:(s.key==='palm'||s.key==='saloon')&&!b.inside?5.16:3.6;
    const block=(u,h,v,w,l,d,c)=>box(x+(a?v*side:u),y+h,z+(a?u:v*side),a?d:w,l,a?w:d,c);
    if(service) yardHead(b,y,head);
    block(0,head-.1,0,opening+.2,.13,.25,service?shadow:iron);
    block(0,0,0,opening,s.lift,.29,stone);
    if(s.key==='saloon' && axis==='x' && side<0) {
      block(0,0,.44,5.08,.36,.88,stone);
      block(0,0,1.07,5.08,.24,.38,stone);
      block(0,0,1.45,5.08,.12,.38,stone);
    } else if(!b.inside && s.key!=='saloon') {
      const steps=s.lift===.36?3:1;
      for(let i=0;i<steps;i++) block(0,0,.17+i*.34,opening+.22,s.lift*(steps-i)/(steps+1),.39,stone);
    }
    for(const k of [-1,1]) {
      const edge=k*opening/2;
      block(edge,.03,0,.12,head-.08,.24,service?shadow:iron);
      if(!b.inside) continue;
      const len=opening/2;
      block(edge,s.lift,-len/2,.085,.53,len,service?oak:verdigris);
      if(service) block(edge,s.lift+.52,-len/2,.073,head-s.lift-.65,len,oak);
      for(const v of [-len,-len*.5,0]) block(edge,s.lift,v,.068,head-s.lift-.1,.071,iron);
      for(const h of [s.lift+.52,head*.62,head-.16]) block(edge,h,-len/2,.074,.064,len,iron);
      block(edge,1.21,-len+.11,.21,.126,.094,brass);
      if(service && s.key!=='gardener') {
        for(let n=1;n<6;n++) block(edge-k*.039,s.lift+.013,-n*len/6,.01,head-s.lift-.132,.008,shadow);
        for(const h of [.44,1.91]) {
          block(edge-k*.048,h,-len*.45,.02,.058,len*.87,coal);
          for(let i=1;i<5;i++) block(edge-k*.064,h+.015,-i*.15,.016,.027,.026,0x807766);
        }
      }
    }
  }
}
function pot(x,y,z,r) {
  // Omit buried caps. At bench scale the rim only needs seven facets.
  if(r<=.22){
    ring(x,y,z,r*.65,r*1.22,r,clay,7,1,false);
    ring(x,y+r*1.22,z,r*1.06,r*.18,r*1.06,0xd6885e,7,1,false);
    const q=i=>point([x,y+r*1.4,z],i*TAU/7,r*1.06,0);
    for(let i=1;i<6;i++)tri(q(0),q(i),q(i+1),0x473625);
    return;
  }
  ring(x,y,z,r*.65,r*1.28,r,clay,10);
  ring(x,y+1.19*r,z,r*1.06,r*.21,r*1.06,0xd6885e,10);
  ring(x,y+r*1.4,z,r*.9,.008,r*.9,0x473625,10);
}
function rosette(p,r,rand) {
  const t=TAU*rand();
  for(let i=0;i<12;i++) {
    const a=t+i*2.4,l=r*(.54+.52*rand()),h=(1-i/14)*r;
    if(r<.48 && i%3===2)continue;
    const m=point(p,a,l*.52,h*.87+.16*r),q=point(p,a,l,h*.84);
    for(const k of [-1,1]) {
      const c=tint(i%2?0x517643:0x355f45,k<0?.83:1.12);
      const b=point(p,a,l*.42,h*.73+.089*r,k*.17*l);
      tri(p,b,m,c);tri(m,b,q,tint(c,1.11));
    }
  }
}
// A short, pleated fan and a tall pinnate palm alternate around the dome.
// Both lean towards its light. Keep the outermost leaves below the drum.
function fan(p,a,slope,size,colour) {
  const foot=point(p,a,.78*size,.74*size*slope);
  rod(p,foot,.027,0x85844a);
  const v=(j,t,lift=0)=>{
    const angle=(j-10)*.107;
    return point(foot,a,size*t*cos(angle),size*t*(slope-.63*t-.27*Math.abs(angle)+lift),
      size*t*sin(angle));
  };
  for(let j=0;j<20;j++) {
    const l=.67+.18*cos((j-10)*.23),tip=v(j+.44,1+.059*sin(31*j+a),-.049);
    const A=v(j,l),B=v(j+.5,l,.076),C=v(j+1,l);
    tri(foot,A,B,colour);tri(foot,B,C,tint(colour,.68));
    tri(A,B,tip,tint(colour,1.14));tri(B,C,tip,tint(colour,.84));
  }
}

function fern(p,a,r,c) {
  const stem=t=>point(p,a,t*r,r*t*(1.8-1.33*t));
  for(let i=0;i<8;i++) {
    const t=i/8,m=stem(t),q=stem(t+.125);
    rod(m,q,.008,0x778143);
    if(!i) continue;
    for(const k of [-1,1]) {
      const u=.169*r*sin(2.98*t+.37);
      const b=point(m,a,.096*r,.025,k*u*.61),tip=point(m,a,.152*r,-.054,k*u);
      tri(m,b,tip,c);tri(b,q,tip,tint(c,.76));
    }
  }
}

// Broad leaves unfurl from a sheathing base. A few margins split along
// a lateral vein on the old, lower blades.
function broadLeafClump(p,angle,scale,rand) {
  for(let i=0;i<9;i++) {
    const a=angle+2.4*i,span=scale*(.34+i*.079),rise=scale*(1.52-.091*i+.2*rand());
    const c=tint(i%3?0x315e38:0x47743e,1.17-.023*i+.13*rand());
    const base=point(p,a,.22*span,.62*rise);
    rod(p,base,.023*scale,0x758446);
    const blade=(t,k)=>point(base,a,t*span,rise*t*(1.23-.68*t)-Math.abs(k)*.065*scale*sin(t*3.14),
      k*scale*(.017+.169*sin(t*3.12)));
    for(let j=0;j<7;j++) {
      const t=j/7,v=(j+1)/7;
      for(const side of [-1,1]) {
        const split=i>=5 && (i+j+side)%4===0 && j<6;
        quad(blade(t,0),blade(t,side),blade(v-(split?.027:0),side),blade(v,0),side>0?c:tint(c,.82));
      }
      rod(blade(t,0),blade(v,0),.007,0x93a85b);
    }
  }
}

// A second tier at the shady back of each bed. Croziers turn over
// towards the outside of a rough fibrous stem, below the palms' crowns.
function treeFern({x,z,variant},y) {
  const a=x+Math.sign(x-tropical.x)*1.12,b=z+Math.sign(z-tropical.z)*.81;
  const h=variant?2.24:2.73;
  ring(a,y+.46,b,.19,h,.093,0x503d2b,7);
  for(let i=0;i<9;i++) {
    const angle=i*2.4,p=[a,y+.46+h,b];
    const r=1.03+.24*sin(i*7.51);
    const at=t=>point(p,angle,r*t,r*t*(2.6-2.92*t+.085*i));
    rod(point(p,angle,.07,-.31),point(p,angle,.20,-.145),.047,0x836644);
    for(let j=0;j<6;j++){
      const t=j/6,m=at(t),n=at(t+1/6);
      rod(m,n,.014,0x829757);
      if(!j)continue;
      for(const k of [-1,1]){
        const blade=point(m,angle,.135,.038,k*.223*sin(t*3.05));
        tri(m,n,blade,k>0?0x377346:0x569651);
      }
    }
  }
}

// Hang the western collection from the actual iron ties six metres
// either side of the middle bay. Keep the citrus runners unobstructed.
function baskets(site,floor) {
  for(const sign of [-1,1]) for(const end of [-1,1]) {
    const x=site.x+sign*4.52,z=site.z+end*6;
    const y=floor+(sign===end?2.93:3.32);
    const hook=[x,floor+5.55,z];
    if(sign===-1)box(site.x,floor+5.53,z,site.w,.09,.08,iron);
    surface(0);
    ring(x,y,z,.155,.207,.31,0x965a3d,11);
    ring(x,y+.192,z,.325,.048,.325,0xa87349,11);
    for(let j=0;j<3;j++) rod(point([x,y+.228,z],TAU*j/3,.302,0),hook,.009,iron);
    const p=[x,y+.23,z];
    rosette(p,.54,randomStream(Math.round(z*71+x)));
    for(let i=0;i<6;i++) {
      const a=i*2.4;
      let prev=p;
      for(let j=0;j<7;j++) {
        const t=j/6,q=point(p,a,.39+.085*sin(j+i),.09-t*(.41+.05*i),.048*sin(j*2+i));
        rod(prev,q,.007,0x586838);
        for(const k of [-1,1]) tri(q,point(q,a,.08,-.025,.08*k),point(q,a,.018,-.147,.12*k),k<0?0x608348:0x427645);
        prev=q;
      }
    }
  }
}

function collectionBed(b,y) {
  treeFern(b,y);
  const {x,z,variant}=b,dx=Math.sign(tropical.x-x),dz=Math.sign(tropical.z-z);
  const rng=randomStream(Math.round(z*881+x*51));
  for(const k of [-1,1]) {
    const p=[x+dx*(k<0?1.08:-.97),y+.463,z+dz*(k<0?-.92:1.18)];
    broadLeafClump(p,k*1.38,k<0?1.21:.96,rng);
  }
  for(const k of [-1,1]) {
    box(x+k*2.323,y+.176,z,.018,.096,4.62,0xb29d7e);
    box(x,y+.176,z+k*2.323,4.62,.096,.018,0xb29d7e);
    for(let j=-3;j<=3;j++) {
      box(x+k*2.347,y+.318,z+j*.66,.03,.133,.011,0xb7ab93);
      box(x+j*.66,y+.318,z+k*2.347,.011,.133,.03,0xb7ab93);
    }
  }
  // Enamel plant label on a slender iron stake facing the cross walk.
  const X=x+dx*1.98,Z=z+dz*1.51;
  ring(X,y+.46,Z,.013,.472,.013,iron,6);
  const face=(u,v,r=0)=>[X+dx*(.065-.11*v+r),y+.864+.113*v,Z+u];
  quad(face(-.149,0),face(.149,0),face(.149,1),face(-.149,1),0x253c36);
  for(let j=0;j<2;j++) for(let i=0;i<(variant?4:3);i++) {
    const u=-.11+.057*i,v=.33+.34*j;
    quad(face(u,v,.002),face(u+.044,v,.002),face(u+.044,v+.054,.002),face(u,v+.054,.002),cream);
  }
}

function collectionFinish(b,y) {
  const {x,z,kind,variant}=b;
  const rng=randomStream(Math.round(x*119+z*1027));
  if(kind==='palm') {
    surface(0);
    for(let i=0;i<9;i++) {
      const a=i*2.4,p=point([x,y+.469,z],a,1.69+.23*rng(),0);
      for(let j=0;j<3;j++) fern(p,a-.85+j*.91,.48+.43*rng(),tint(0x639448,.64+.49*rng()));
    }
    // Old petiole bases form overlapping diamonds on the lower stem.
    const h=variant?10.15+.27*sin(z):5.51+.37*cos(x),a=Math.atan2(tropical.z-z,tropical.x-x);
    for(let j=1;j<14;j++) for(let i=0;i<11;i++) {
      const t=j*.029,phi=(i+j*.5)*TAU/11;
      const q=(v,du,r)=>{
        const u=t+v,base=point([x,y+.46,z],a,(variant?1.27:.58)*u*u,h*u,.083*sin(4*u));
        return point(base,phi+du,.24-.101*u+.196*Math.exp(-u*19)+r,0);
      };
      const c=tint(0x785133,.88+.27*rng());
      tri(q(-.017,0,.002),q(0,-.27,.003),q(.01,0,.038),c);
      tri(q(-.017,0,.002),q(0,.27,.003),q(.01,0,.038),tint(c,1.24));
    }
  } else if(kind==='tub') {
    // Both seasonal arrangements occupy the same oak runners.
    surface(101);
    for(let i=0;i<18;i++) {
      const a=i*TAU/18;
      const edge=(r,t,h)=>point([x,y+.16,z],a,r,h,t);
      quad(edge(.375,0,.083),edge(.375,.008,.083),edge(.443,.008,.882),edge(.443,0,.882),0x34413b);
      if(i%3===0) for(const h of [.694,.865]) {
        const r=h>.8?.463:.443;
        quad(edge(r,-.012,h),edge(r,.012,h),edge(r,.012,h+.017),edge(r,-.012,h+.017),0x927e52);
      }
    }
    surface(107);
    for(let i=0;i<9;i++) {
      const p=point([x,y+1.06,z],i*2.4,.049,.021);
      rod(p,point(p,i*2.4,.14+.12*rng(),-.023),.014,0x71583e);
    }
    surface(102);
    for(let i=0;i<5;i++) fern([x,y+.883,z],i*2.4,.46+.17*rng(),0x497844);
  } else if(kind==='stage') {
    surface(0);
    for(let i=0;i<8;i++) {
      const X=x-variant*.473,Z=z-b.d/2+.29+i*.565;
      for(let j=0;j<3;j++) fern([X,y+.753,Z],variant>0?2.45+.69*j:-.7+.69*j,.34+.13*rng(),0x548048);
    }
  }
  surface(0);
}

function palmBed({x,z,w,d,variant},y,rand) {
  const a0=Math.atan2(tropical.z-z,tropical.x-x),h=variant?10.15+.27*sin(z):5.51+.37*cos(x);
  box(x,y,z,w,.39,d,stone);
  box(x,y+.073,z,w+.04,.084,d+.04,0x9c886c);
  box(x,y+.32,z,w+.07,.13,d+.07,cream);
  box(x,y+.45,z,w-.27,.018,d-.27,0x493726);
  for(let i=0;i<16;i++) {
    const a=i*2.4,p=point([x,y+.46,z],a,.68+rand()*1.15,0);
    if(i%3) rosette(p,.36+.45*rand(),rand);
    else for(let j=0;j<5;j++) fern(p,a+j*2.4,.62+.4*rand(),0x426135);
  }
  const axis=t=>point([x,y+.46,z],a0,(variant?1.27:.58)*t*t,h*t,.083*sin(4*t));
  const bark=(i,t,r)=>point(axis(t),TAU*i/12,r,0);
  const turns=variant?32:24;
  for(let j=0;j<turns;j++) {
    const t=j/turns,r=.24-.101*t+.196*Math.exp(-t*19)+.058*t**7;
    for(let i=0;i<12;i++) {
      const c=tint(variant?0x826341:0x80674f,.83+.15*sin(i*7+j*2.43));
      for(const [a,b,R,S,col] of [[0,.84,r,r-.027,c],[.84,1,r-.027,r-.004,tint(c,1.24)]])
        quad(bark(i,(j+a)/turns,R),bark(i+1,(j+a)/turns,R),
          bark(i+1,(j+b)/turns,S),bark(i,(j+b)/turns,S),col);
    }
  }
  for(let i=0;i<11;i++) {
    const a=i*2.4;
    rod(point(axis(.018),a,.222,.147),point(axis(0),a,.49+.32*rand(),.003),.048,shadow);
    const end=point(axis(.971),a,.277,.26*rand());
    rod(axis(.925+i*.004),end,.061,0x846841);
  }
  const p=axis(1);
  for(let i=0;i<(variant?21:17);i++) {
    const a=i*2.4+.23*rand(),c=tint(variant?0x356642:0x53724a,1.25-i*.017+.18*rand());
    if(!variant) {
      fan(p,a,1.43-.101*i,1.04+.19*rand(),c);
      continue;
    }
    const r=1.32+i*.084,up=3.32-i*.147;
    const at=t=>point(p,a,r*t,t*(up+1.87-3.45*t),.097*sin(t*4+i)*t);
    for(let j=0;j<17;j++) {
      const q=at(j/17),v=at((j+1)/17);
      rod(q,v,.042-.0022*j,0x839049);
      if(j<2) continue;
      for(const k of [-1,1]) {
        const l=sin((j-.4)*.184)*(.61+.22*rand());
        const mid=point(q,a,l*.26,.023,k*l*.54);
        const tip=point(q,a,l*.54,-l*(.32+.24*rand()),k*l);
        const fold=point(mid,a,.073,.023);
        tri(q,mid,tip,c);tri(q,fold,tip,tint(c,.74));
        tri(q,v,fold,tint(c,.92));tri(mid,fold,tip,tint(c,1.11));
      }
    }
  }
}
function bench(x,y,z,w,d,h,seat=false,side=1) {
  for(const a of [-1,1]) for(const b of [-1,1])
    box(x+a*(w/2-.099),y,z+b*(d/2-.099),.086,h,.086,seat?iron:shadow);
  for(let i=0;i<5;i++) box(x+w*(i-2)/5,y+h-.067,z,w/5-.012,.067,d,seat?verdigris:oak);
  if(seat) {
    for(let i=0;i<3;i++) box(x+side*(w/2-.08),y+h+.18+i*.148,z,.077,.121,d,verdigris);
    for(const a of [-1,1]) box(x+side*(w/2-.08),y+h,z+a*(d/2-.1),.076,.56,.089,iron);
  }
}
function stage({x,z,w,d,variant:k,site},y,rand) {
  const flowerHouse=site.key==='warm' || site.key==='wing' && site.z>palm.z;
  bench(x,y,z,w,d,.74);
  box(x+k*.25,y+.74,z,.42,.33,d,shadow);
  for(const side of [-1,1]) for(let i=0;i<Math.floor(d/.57);i++) {
    const u=x+side*k*.25,v=z-d*.5+.34+i*.57,h=y+(side>0?1.07:.74);
    pot(u,h,v,.178);
    const size=.31+.14*rand();
    if((site.key==='wing'||site.key==='cool'||site.key==='warm') && side<0 && (i===2||i===4||i===6)){
      // One cool bench of camellias, one of warm-house orchids. Keep
      // the random stream for all the surrounding pots unchanged.
      const seed=rand();
      for(let j=0;j<12;j++)rand();
      const base=[u,h+.25,v],H=i===6?.37:.66+.14*seed;
      const top=point(base,seed*TAU,.066,H);
      rod(base,top,.013,0x6c4b31);
      for(let j=0;j<10;j++){
        const a=j*2.4+seed,t=flowerHouse?.035*j:.26+j*.068;
        const mid=base.map((v,n)=>v+t*(top[n]-v));
        const span=size*(flowerHouse?.72:.39)*(1-.04*j);
        const tip=point(mid,a,span,flowerHouse?-.073:.047);
        for(const side of [1,-1])
          tri(mid,point(mid,a,span*.59,.065,side*span*.25),tip,side<0?0x234c2b:0x3b6544);
      }
      // A pruned specimen is held over in each run of three.
      if(i===6)continue;
      gardenSurface(3,flowerHouse?'earlyCrop':'frameWinter');
      for(let k=0;k<3;k++){
        const head=point(top,k*2.4,.04,-.081*k);
        const colour=flowerHouse?(k%2?0xd28db3:0xf2dbca):i===2?0xc34457:0xffeddb;
        for(let j=0;j<7;j++){
          const a=j*TAU/7,L=flowerHouse?.103:.073;
          tri(head,point(head,a,L,.038,.027),point(head,a+.64,L*.81,.006,-.016),
            0xe6ab46,colour,tint(colour,.87));
        }
      }
      surface(0);
      continue;
    }
    rosette([u,h+.25,v],size,rand);
    if(i%3 && !(flowerHouse && i%3===1)) continue;
    const a=[u,h+.24,v],b=[u+.07,h+.83,v+.04];
    rod(a,b,.012,0x46542a);
    for(let j=0;j<8;j++) {
      const p=point(b,j*2.4,.063,.045*sin(j*3));
      tri(b,point(p,j*2.4,.046,.078,.052),point(p,j*2.4,.057,.052,-.05),flowerHouse?(i%2?0xad6192:0xf3bb82):i%2?0xcb4150:cream);
    }
  }
}
function summerPot(x,y,z,rand) {
  surface(102);
  box(x,y+.13,z,.96,.09,.96,oak);
  pot(x,y+.22,z,.47);
  const base=[x,y+.88,z];
  for(let i=0;i<3;i++) rosette(point(base,i*2.1,.17,.085*i),.53+.21*rand(),rand);
  if(Math.abs(z-palm.z)%7>3) {
    for(let i=0;i<5;i++) {
      const p=point(base,i*2.4,.31,.71+.26*rand());
      rod(base,p,.016,0x42623b);
      for(let j=0;j<15;j++) {
        const a=j*2.4,b=point(p,a,.123,.107*sin(j*4.1));
        const c=tint(x<palm.x?0xe7b9ba:0xd8d2eb,.84+.22*rand());
        for(let k=0;k<4;k++) tri(b,point(b,k*1.57,.069,.04,.046),point(b,k*1.57,.069,.04,-.046),c);
      }
    }
  }
  surface(0);
}
// The exposed end of a cast-iron heating run. Socket bands, brackets
// and a return bend keep the pipe clear of the damp soil.
function borderHeat(x,y,z,d) {
  const v=(i,t,h,r)=>[x+r*cos(i*TAU/8),y+h+r*sin(i*TAU/8),z+t];
  function pipe(a,b,h,r,c) {
    for(let i=0;i<8;i++) quad(v(i,a,h,r),v(i+1,a,h,r),v(i+1,b,h,r),v(i,b,h,r),c);
  }
  const l=d/2-.11;
  for(const h of [.399,.537]) {
    pipe(-l,l,h,.045,0x3e4944);
    for(const t of [-l+.105,0,l-.105]) pipe(t-.034,t+.034,h,.055,0x68685b);
  }
  for(const k of [-1,1]) {
    ring(x,y+.355,z+k*l,.052,.229,.052,iron,8);
    box(x,y+.307,z+k*(l-.44),.134,.079,.112,0x79604b);
  }
}

// The same dormant wood supports the seasonal foliage and fruit.
function fruitFinish({kind,x,z,variant:k},y,extra) {
  surface(0);
  const u=x-k*.84,grape=kind==='vine';
  const random=randomStream(1384+Math.round(z*100+x));
  for(let j=0;j<4;j++) for(const s of [-1,1]) {
    const v=z+(j-1.5)*1.79;
    for(let i=0;i<3;i++) {
      const t=.21+i*.31,X=u-k*.047,Z=v+t*s*.74,Y=y+.96+t*1.21;
      surface(0);
      // Soft ties around the trained leader. Short laterals carry the buds.
      const a=[u,Y-.02,Z],b=[u+k*.082,Y+.054,Z+s*.253];
      rod(a,b,.013,0x775034);
      rod([u-.04,Y-.044,Z],[u+.04,Y+.031,Z],.011,0xb59463);
      if(!extra) {
        surface(103);
        for(let q=0;q<2;q++) {
          const A=q?a:b,angle=random()*TAU;
          const c=tint(grape?0x537a38:0x51773b,.85+.3*random());
          const at=(r,l)=>point(A,angle,r,-r*.43+Math.abs(l)*.28,l);
          // A lobed lamina for the vine, a long folded blade for the peach.
          for(const side of [-1,1]) {
            if(grape) {
              const L=at(.088,.128*side),M=at(.11,.065*side),T=at(.184,.089*side);
              tri(A,at(.025,.084*side),L,c);
              tri(A,L,M,tint(c,.83));
              tri(A,M,T,c);
              tri(A,T,at(.216,0),tint(c,.93));
            } else quad(A,at(.081,.035*side),at(.148,.028*side),at(.209,0),side<0?c:tint(c,.79));
          }
        }
      } else if(grape) {
        // Tendrils grip the training wire; they disappear at leaf fall.
        surface(103);
        const at=t=>[X+.029*cos(t),Y+.023*sin(t),Z+s*.014*t];
        for(let n=0;n<8;n++) rod(at(n*1.2),at((n+1)*1.2),.004,0x85904c);
      } else {
        surface(105);
        const at=t=>[u-k*(.05+.057*cos(t)),Y+.048*sin(t),Z+.005*sin(2*t)];
        for(let n=-2;n<2;n++) rod(at(n*.59),at((n+1)*.59),.0027,0xd77b44);
      }
    }
  }
  surface(0);
}

function fruitBed({kind,x,z,w,d,variant:k},y,rand) {
  const grape=kind==='vine',u=x-k*.84;
  box(x,y,z,w,.29,d,clay);box(x,y+.29,z,w-.19,.018,d-.18,0x483220);
  borderHeat(x+k*.84,y,z,d);
  // Coping bricks and the narrow fall of the path to its channel.
  box(x-k*(w/2-.044),y+.289,z,.116,.055,d,0xb87751);
  for(let i=-9;i<=9;i++)
    box(x-k*(w/2-.044),y+.29,z+i*.38,.12,.056,.009,0xe0b892);
  box(x-k*(w/2+.054),y,z,.102,.012,d,0x594f41);
  for(let i=-12;i<=12;i++)
    box(x-k*(w/2+.054),y+.012,z+i*.291,.094,.009,.024,iron);
  for(const end of [-1,1]) {
    box(u,y+.3,z+end*d*.49,.074,1.89,.076,oak);
    box(u,y+1.01,z+end*d*.49,.129,.18,.115,0x806848);
    box(u-k*.067,y+1.034,z+end*d*.49,.013,.127,.107,cream);
    for(let n=0;n<3;n++) box(u-k*.075,y+1.066+n*.025,z+end*d*.49,.004,.005,n===1?.078:.049,shadow);
  }
  for(let i=0;i<5;i++) box(u,y+.74+i*.342,z,.012,.014,d,iron);
  for(let j=0;j<4;j++) {
    const v=z+(j-1.5)*1.79;
    const p=[u+k*.49,y+.31,v],q=[u,y+.96,v];
    rod(p,q,.051,shadow);
    for(const s of [-1,1]) {
      const end=[u,y+2.089,v+s*.74];
      rod(q,end,.033,shadow);
      if(grape) {
        // Spurs along a tied cordon.
        rod([u,y+1.24,v+s*.184],[u,y+1.37,v+s*.82],.022,oak);
        for(const r of [.37,.56,.77]) rod([u,y+1.2+r*.21,v+s*r],
          [u-k*.044,y+1.54+.13*cos(j+r*16),v+s*(r+.055)],.012,shadow);
      } else {
        // Peach fans renew from low laterals, with the centre kept open.
        const elbow=[u,y+1.083,v+s*.392];
        rod(q,elbow,.029,shadow);
        rod(elbow,[u,y+1.47,v+s*.869],.019,oak);
        rod(elbow,[u,y+1.797,v+s*.798],.015,oak);
        rod([u,y+1.47,v+s*.335],[u,y+2.018,v+s*.158],.014,shadow);
      }
      surface(103);
      for(let i=0;i<16;i++) {
        const t=rand(),a=[u,y+.94+1.15*t,v+s*t*.74];
        const b=point(a,TAU*rand(),.15+rand()*.14,.071+.068*sin(i+j));
        const c=tint(grape?0x527335:0x4c7640,.77+.45*rand());
        for(const sign of [-1,1]) tri(a,[u+sign*(grape?.14:.061),a[1]+.114,a[2]+s*.089],b,sign<0?c:tint(c,.79));
      }
      surface(grape?104:105);
      for(let i=0;i<3;i++) {
        const t=.21+i*.31,vv=v+t*s*.74,h=y+.96+t*1.21;
        if(grape) {
          const c=j%2?0x63476e:0xb1b45c;
          for(let a=0;a<10;a++) {
            const [xx,yy,zz]=point([u-k*.08,h,vv],a*2.4,.071-.005*a,-a*.023);
            const col=tint(c,.9+.25*rand());
            const equator=i=>point([xx,yy,zz],i*TAU/4,.045,0);
            for(let i=0;i<4;i++) {
              tri(equator(i),equator(i+1),[xx,yy+.047,zz],col);
              tri(equator(i),equator(i+1),[xx,yy-.046,zz],tint(col,.76));
            }
          }
        } else {
          ring(u-k*.05,h-.061,vv,.018,.027,.054,0xc8613f,6,1,false);
          ring(u-k*.05,h-.034,vv,.054,.051,.059,0xf89748,6,1,false);
          ring(u-k*.05,h+.017,vv,.059,.029,.032,0xffbb72,6);
        }
      }
      surface(0);
    }
  }
}
// The bunker in the stokehouse opens towards the fires. Across the yard
// the lower removable boards face the through passage instead.
function bunker({x,z,w,d,site},y) {
  const side=site.key==='store'?1:-1;
  const p=(u,h,v)=>[x+u,y+h,z+side*v];
  const a=w/2-.073,b=d/2-.07;
  const rand=randomStream(side+1846);
  surface(0);
  for(let i=0;i<6;i++) {
    const c=tint(0x69503b,.82+.29*rand());
    box(...p(0,.015+i*.181,-b),2*a,.174,.076,c);
    if(i<3) box(...p(0,.015+i*.181,b),2*a,.174,.08,c);
    for(const k of [-1,1]) box(...p(k*a,.015+i*.181,0),.069,.174,2*b,c);
  }
  for(const k of [-1,1]) for(const v of [-b,b]) {
    box(...p(k*a,0,v),.127,1.17,.125,shadow);
    for(const h of [.15,.91]) box(...p(k*a,h,v),.14,.076,.137,coal);
  }
  for(const k of [-1,1]) {
    box(...p(k*a*.56,0,b+.038),.074,.59,.041,iron);
    for(const h of [.11,.29,.47]) box(...p(k*a*.56,h,b+.06),.037,.034,.017,0x8d7758);
  }
  // Scoured front lip, iron shoes and the two unused board grooves.
  box(...p(0,.55,b),2*a-.11,.012,.075,0xa78356);
  for(const k of [-1,1]) {
    box(...p(k*a,0,b),.139,.181,.134,0x45413c);
    box(...p(k*(a-.067),.564,b),.009,.536,.044,0x382b20);
  }
  // A continuous broken surface beneath the larger pieces. The low
  // hollow behind the front board is where the shovel has been working.
  const height=(u,v)=>.44+.48*(1-v)/2+.49*(1-u*u)*(1-v*v)
    -.19*Math.exp(-12*((u-.29)**2+(v-.55)**2))+.048*sin(12*u+4*v)*cos(9*v);
  const pos=(u,v,h)=>p(u*(a-.019),height(u,v)+h,v*(b-.019));
  const rows=Array.from({length:11},(_,j)=>Array.from({length:19},(_,i)=>
    pos(i/9-1,j/5-1,rand()*.071)));
  for(let j=0;j<10;j++) for(let i=0;i<18;i++) {
    const q=rows[j],r=rows[j+1];
    tri(q[i],q[i+1],r[i],tint(coal,.51+.51*rand()));
    tri(q[i+1],r[i+1],r[i],tint(coal,.52+.47*rand()));
  }
  function lumps(n,scale,seed) {
    const rng=randomStream(seed);
    surface(0);
    for(let i=0;i<n;i++) {
      const u=rng()*1.83-.915,v=rng()*1.64-.82,r=scale*(.48+.52*rng());
      const [X,Y,Z]=pos(u,v,.018),angle=TAU*rng();
      const tip=[X+.24*r,Y+1.15*r,Z-.21*r],c=tint(0x303237,.55+.72*rng());
      const edge=Array.from({length:5},(_,k)=>{
        const t=angle+TAU*k/5;
        return [X+r*cos(t),Y+r*(rng()*.49-.16),Z+.81*r*sin(t)];
      });
      for(let k=0;k<5;k++) {
        const l=edge[k],m=edge[(k+1)%5];
        tri(l,m,tip,tint(c,k===1?1.37:.9));
        tri(m,l,[X,Y-r,Z],tint(c,.68));
      }
    }
  }
  lumps(123,.139,124);
  register([x,y+.74,z],2.45,()=>lumps(192,.083,396),()=>lumps(137,.062,713));
  // Spilled slack stays below the walking surface tolerance.
  for(let i=0;i<89;i++) {
    const u=(rand()-.5)*w*.92,v=b+.074+.64*rand()**3,r=.008+.038*rand();
    tri(p(u-r,0,v),p(u+r,0,v-.011),p(u+.007,.016,v+r),tint(coal,.7+rand()));
  }
}

// Galvanised pails with a rolled lip, hollow mouths and wire bails.
function pail(x,y,z,s) {
  const p=(i,h,r)=>[x+s*r*cos(i*TAU/12),y+s*h,z+s*r*sin(i*TAU/12)];
  for(let i=0;i<12;i++) {
    quad(p(i,0,.128),p(i+1,0,.128),p(i+1,.273,.177),p(i,.273,.177),0x666a65);
    quad(p(i,.273,.177),p(i+1,.273,.177),p(i+1,.286,.179),p(i,.286,.179),0xaaa48e);
    quad(p(i,.286,.179),p(i+1,.286,.179),p(i+1,.279,.161),p(i,.279,.161),0x817e70);
    quad(p(i,.279,.161),p(i+1,.279,.161),p(i+1,.01,.122),p(i,.01,.122),0x414542);
    tri(p(i,.01,.122),p(i+1,.01,.122),p(0,.01,0),coal);
  }
  const bail=t=>[x+.179*s*cos(t),y+s*(.244+.164*sin(t)),z];
  for(let i=0;i<8;i++) rod(bail(i*TAU/16),bail((i+1)*TAU/16),.008,iron);
}

// A rolled sheet-iron hod. The mouth rises towards the pouring lip.
function hod(x,y,z,hand) {
  const p=(i,h,r)=> {
    const a=TAU*i/16,u=hand*cos(a);
    return [x+r*.207*u+.053*hand*h,y+h*(.29+.094*cos(a)),z+r*.145*sin(a)];
  };
  for(let i=0;i<16;i++) {
    const band=(h,r,H,R,c)=>quad(p(i,h,r),p(i+1,h,r),p(i+1,H,R),p(i,H,R),c);
    band(0,.69,.06,.72,0x777668);
    band(.06,.72,1,1,0x3d4342);
    band(1,1,1.035,1.014,0x878373);
    band(1.035,1.014,1.023,.959,0xaca490);
    band(1.023,.959,.055,.655,0x242523);
    tri(p(i,.055,.655),p(i+1,.055,.655),[x,y+.017,z],coal);
  }
  for(const sign of [-1,1]) {
    rod([x,y+.204,z+sign*.131],[x,y+.334,z+sign*.095],.011,iron);
    ring(x,y+.175,z+sign*.127,.018,.044,.018,0x766752,7);
  }
  rod([x,y+.334,z-.095],[x,y+.334,z+.095],.021,shadow);
}

// The wire bottom sits just inside a bent ash hoop.
function riddle(x,y,z) {
  const at=(i,r,h)=>[x+r*sin(i*TAU/22),y+h,z+r*cos(i*TAU/22)];
  for(let i=0;i<22;i++) {
    const band=(r,h,R,H,c)=>quad(at(i,r,h),at(i+1,r,h),at(i+1,R,H),at(i,R,H),c);
    band(.222,0,.239,.139,oak);
    band(.239,.139,.227,.139,0xbf9565);
    band(.227,.139,.211,0,shadow);
    band(.224,.011,.226,.029,iron);
  }
  for(let i=-9;i<=9;i++) {
    const t=i*.022,l=Math.sqrt(.214**2-t*t);
    quad([x+t,y+.019,z-l],[x+t+.004,y+.019,z-l],[x+t+.004,y+.019,z+l],[x+t,y+.019,z+l],iron);
    quad([x-l,y+.021,z+t],[x+l,y+.021,z+t],[x+l,y+.021,z+t+.004],[x-l,y+.021,z+t+.004],iron);
  }
}

// Round sections and socket joints on the heating mains.
function mainPipe(x,y,z,length,r,c) {
  const v=(i,u)=>[x+u,y+r*cos(i*TAU/12),z+r*sin(i*TAU/12)];
  for(let i=0;i<12;i++) {
    quad(v(i,0),v(i+1,0),v(i+1,length),v(i,length),c);
    for(const u of [0,length]) tri(v(i,u),v(i+1,u),[x+u,y,z],c);
  }
}

function draught(x,y,z,setting) {
  // A rotating hit-and-miss damper in the ash door.
  const p=(t,r,h)=>[x+cos(t)*r,y+sin(t)*r,z+h];
  for(let i=0;i<32;i++) {
    const a=i*TAU/32,b=(i+1)*TAU/32;
    tri(p(a,.139,0),p(b,.139,0),p(0,0,0),0x171717);
    quad(p(a,.139,0),p(b,.139,0),p(b,.124,.012),p(a,.124,.012),0x716555);
    if(i%8<4) quad(p(a+setting,.12,.01),p(b+setting,.12,.01),
      p(b+setting,.028,.01),p(a+setting,.028,.01),0x50504b);
  }
  box(x,y-.022,z+.015,.046,.044,.034,brass);
  rod(p(setting,.014,.027),p(setting,.105,.065),.011,brass);
}

// Individual firebrick joints, blackened above the firing door.
function fireFront(x,y,face) {
  for(let j=0;j<10;j++) {
    const h=y+.26+j*.165,offset=j%2?.19:0;
    for(let i=-4;i<4;i++) {
      const a=Math.max(-1.14,i*.38+offset),b=Math.min(1.14,(i+1)*.38+offset);
      if(b-a<.02) continue;
      const soot=Math.exp(-2.8*(a+b)**2)*Math.max(0,1-Math.abs(j-7)*.29);
      const c=tint(0x9c523b,.91+.091*sin(i*68+j*11)-.51*soot);
      const p=(u,v)=>[x+u,h+v,face-.044];
      quad(p(a,.002),p(b-.013,.002),p(b-.013,.146),p(a,.146),c);
    }
  }
  for(const sign of [-1,1]) {
    box(x+.48*sign,y+.312,face+.012,.053,.055,.179,iron);
    box(x+.48*sign,y+.316,face+.105,.089,.055,.025,0x675845);
  }
  mainPipe(x-.49,y+.34,face+.11,.98,.019,iron);
}

function fuelRack({x,z},y) {
  const rng=randomStream(1864);
  for(let j=0;j<4;j++) {
    const h=y+.145+j*.48;
    if(j===0) {
      hod(x-1.25,h,z,-1);
      hod(x-.67,h,z+.024,1);
      pail(x-.105,h,z,.94);
    } else if(j===1) {
      riddle(x-1.28,h,z);
      riddle(x-1.28,h+.14,z);
      pail(x-.729,h,z,.82);
      // Firebricks for relining the firebox.
      for(let i=0;i<3;i++) for(let k=0;k<4;k++)
        box(x-.39+i*.258,h+k*.074,z-.066+.024*sin(k+i),.248,.073,.134,tint(0xca9564,.82+.21*rng()));
    } else if(j===2) {
      for(let i=0;i<3;i++) pail(x-1.25+i*.432,h,z+.047*cos(i*4),.98-i*.093);
    } else {
      // Rolled hessian sacks, bound with cord, beside the wood.
      for(let i=0;i<3;i++) {
        const H=h+.11+(i===2?.174:0),Z=z+(i===2?0:i*.219-.109);
        mainPipe(x-1.38+i*.029,H,Z,.81,.106,0xa78b60);
        for(const k of [0,.48]) mainPipe(x-1.2+k,H,Z,.023,.111,shadow);
      }
    }
    for(let k=0;k<3+j;k++) for(let n=0;n<3;n++) {
      const X=x+1.44-k*.146,Z=z-.215+.048*rng(),Y=h+.105*n;
      const c=tint(oak,.65+.41*rng());
      box(X,Y,Z+.19,.139,.103,.38,c);
      box(X,Y+.006,Z,.114,.088,.004,tint(0xc49863,.86+.25*rng()));
    }
  }
  // Flat coal shovel and long poker laid on the top shelf.
  for(const k of [-1,1]) {
    rod([x-1.34,y+2.097,z+.13*k],[x+1.02,y+2.097,z+.13*k],.024,k<0?oak:iron);
    box(x+1.17,y+2.072,z+.13*k,.38,.026,k<0?.215:.036,coal);
  }
  for(const k of [-1,1]) box(x+1.17,y+2.098,z-.13+k*.101,.38,.059,.013,iron);
}

function boilerFittings({x,z,d,site},y) {
  const face=z+d*.5;
  const off=x-site.x;
  fireFront(x,y,face);
  draught(x,y+.655,face+.105,.57+off*.104);
  // Gauge spindle, raised bezel and independently set dial hands.
  const dial=(t,r,l)=>[x+r*sin(t),y+2.42+r*cos(t),z+l];
  rod([x,y+2.42,z+.81],[x,y+2.42,z+.911],.082,iron);
  const angle=.51+off*.121;
  rod(dial(angle,-.042,.931),dial(angle,.171,.931),.012,coal);
  for(const h of [.45,.94]) {
    for(const k of [-1,1]) {
      box(x-.69,y+h+.2+k*.137,face+.091,.26,.055,.057,0x4a4940);
      ring(x-.795,y+h+.15+k*.137,face+.102,.038,.116,.038,coal,7);
    }
  }
  // Branch flues turn into the common uptake below the chimney.
  if(off) {
    box(x-off/2,y+3.89,z,Math.abs(off),.391,.46,coal);
    for(const u of [.18,.78]) box(x-off*u,y+3.868,z,.091,.438,.51,0x474847);
  }
  const X=x+.88,Z=z+1.29,H=y+2.19;
  rod([X,H,Z-.21],[X,H,Z],.03,brass);
  const wheel=(a,r)=>[X+r*cos(a),H+r*sin(a),Z];
  for(let i=0;i<16;i++) {
    const a=i*TAU/16;
    rod(wheel(a,.178),wheel(a+TAU/16,.178),.018,0x773e2d);
    if(i%4===0) rod(wheel(a,0),wheel(a,.178),.013,iron);
  }
  register([x,y+1.83,z+.32],2.35,()=>{
    surface(0);
    for(let i=0;i<36;i++) {
      const a=i*TAU/36,b=a+TAU/36;
      quad(dial(a,.219,.912),dial(b,.219,.912),dial(b,.232,.928),dial(a,.232,.928),brass);
      if(i>21&&i<33) continue;
      const r=i%3?.176:.153;
      quad(dial(a,r,.915),dial(a+.023,r,.915),dial(a+.023,.201,.915),dial(a,.201,.915),i===10?clay:coal);
    }
    for(const h of [2.02,2.9]) for(let i=0;i<22;i++) {
      const a=i*TAU/22;
      ring(x+.869*cos(a),y+h-.023,z+.869*sin(a),.024,.046,.022,0x876942,6);
    }
    for(let i=0;i<9;i++) for(const sign of [-1,1]) {
      for(let j=0;j<6;j++) {
        const v=z-1.57+.548*j+(i%2)*.23;
        const X=x+sign*1.142;
        quad([X,y+.37+.165*i,v],[X,y+.37+.165*i,v+.014],
          [X,y+.525+.165*i,v+.014],[X,y+.525+.165*i,v],0xba8565);
      }
    }
  });
}
// Direct-acting service pump on the south boiler plinth. A steam
// cylinder drives a smaller plunger, with check valves either side.
// The air vessel damps the strokes before the main turns down through
// the brick casing. The supply is independent of the domestic tank.
function pressurePump(x,y,z) {
  const g=0x344e3f,metal=0x424a49;
  box(x,y,z,1.52,.074,.37,metal);
  for(const side of [-1,1]) {
    const u=x+side*.448,r=side<0?.149:.108;
    box(u,y+.074,z,.34,.121,.134,g);
    mainPipe(u-.225,y+.275,z,.45,r,g);
    for(const k of [-1,1]) mainPipe(u+k*.222-.025,y+.275,z,.05,r+.018,metal);
  }
  mainPipe(x-.256,y+.275,z,.512,.034,brass);
  rod([x-.51,y+.275,z],[x-.51,y+.275,z-.94],.035,metal);
  ring(x-.51,y+.36,z,.045,.154,.045,brass,8);
  box(x-.51,y+.51,z,.204,.029,.029,iron);
  for(const k of [-1,1]){
    const u=x+.448+k*.135;
    ring(u,y+.26,z,.044,.177,.044,metal,8);
    ring(u,y+.431,z,.078,.049,.078,brass,8);
    rod([u,y+.458,z],[u,y+.458,z+.23],.036,metal);
    ring(u,y-.1,z+.23,.033,.56,.033,iron,8);
  }
  ring(x+.583,y+.48,z,.092,.379,.092,g,10);
  ring(x+.583,y+.859,z,.092,.071,.019,brass,10);
}

function boiler(b,y) {
  const {x,z,w,d,site}=b;
  box(x,y,z,w,.26,d,coal);
  box(x,y+.26,z,w-.12,1.58,d-.1,0x934d36);
  for(let i=0;i<9;i++) box(x,y+.36+.165*i,z,w-.1,.019,d-.082,0xc48c64);
  box(x,y+1.82,z,w,.116,d,iron);
  const face=z+d*.5;
  for(const h of [.45,.94]) {
    box(x,y+h,face,1.49,.42,.125,iron);
    box(x,y+h+.05,face+.074,1.29,.31,.049,coal);
    box(x+.53,y+h+.19,face+.116,.31,.06,.09,brass);
  }
  surface(106);
  for(let i=-5;i<=5;i++) box(x+i*.081,y+1.08,face+.107,.026,.142,.016,0xe06926);
  surface(0);
  ring(x,y+1.93,z,.85,1.11,.85,iron,20);
  for(const h of [1.98,2.86]) ring(x,y+h,z,.87,.078,.87,brass,20);
  ring(x,y+3.04,z,.52,.22,.26,iron,12);
  ring(x,y+3.26,z,.26,x===site.x?1.05:.82,.26,coal,12);
  for(const a of [-1,1]) {
    ring(x+a*.88,y+1.92,z+1.11,.088,1.73,.088,iron,8);
    for(const h of [2.53,3.46]) ring(x+a*.88,y+h,z+1.11,.116,.075,.116,brass,8);
  }
  // Feed and return cross the battery, then pass through the south wall.
  const end=x-site.x>3 ? .795 : 0;
  for(const [h,v] of [[3.57,1.11],[3.22,-1.11]]) {
    mainPipe(x-1.725,y+h,z+v,3.45+end,.087,iron);
    for(const k of [-1,1]) mainPipe(x+k*1.34-.048,y+h,z+v,.096,.119,0x52534b);
    if(end) mainPipe(x+2.34,y+h,z+v,.105,.162,0x45433e);
    if(x<site.x-3) ring(x-1.697,y+h-.064,z+v,.098,.13,.098,0x48443b,10);
  }
  ring(x,y+1.92,z-1.11,.079,1.31,.079,iron,10);
  box(x,y+2.15,z-.9,.14,.129,.49,iron);
  ring(x,y+3.01,z-1.11,.112,.066,.112,brass,10);
  for(const k of [-1,1]) {
    box(x+k*.88,y+3.54,z+1.11,.169,.09,.169,iron);
    box(x+k*.88,y+2.03,z+.75,.126,.133,.75,iron);
    mainPipe(x+(k<0?-.88:.49),y+2.096,z+.412,.39,.067,iron);
  }
  const at=(i,r)=>[x+r*cos(i*TAU/18),y+2.42+r*sin(i*TAU/18),z+.91];
  for(let i=0;i<18;i++) {
    tri(at(i,.216),at(i+1,.216),at(0,0),cream);
    quad(at(i,.216),at(i+1,.216),at(i+1,.26),at(i,.26),brass);
  }
  if(end) pressurePump(x,y+1.936,z+1.46);
  boilerFittings(b,y);
}
// Tin watering can with a separate rose and an open filling neck.
function wateringCan(x,y,z) {
  const tin=0x73847d;
  ring(x,y,z,.171,.32,.168,tin,16);
  for(const h of [.008,.234,.31]) ring(x,y+h,z,.177,.015,.177,0x425952,16);
  ring(x,y+.326,z,.104,.006,.104,0x22342e,14);
  const handle=t=>[x+.142*cos(t),y+.317+.167*sin(t),z];
  const ear=t=>[x-.155-.128*sin(t),y+.159+.118*cos(t),z];
  for(let i=0;i<10;i++) for(const arc of [handle,ear])
    rod(arc(TAU*i/20),arc(TAU*(i+1)/20),.012,tin);
  const p=(i,u,r)=>[x+.114+.417*u-.63*r*cos(i*TAU/10),y+.058+.343*u+.77*r*cos(i*TAU/10),z+r*sin(i*TAU/10)];
  for(let i=0;i<10;i++) {
    quad(p(i,0,.043),p(i+1,0,.043),p(i+1,1,.02),p(i,1,.02),tin);
    quad(p(i,1,.02),p(i+1,1,.02),p(i+1,1.13,.074),p(i,1.13,.074),iron);
    tri(p(i,1.13,.074),p(i+1,1.13,.074),p(0,1.14,0),brass);
  }
  rod([x+.13,y+.271,z],[x+.398,y+.291,z],.009,iron);
}

function nurseryBench(x,y,z) {
  const rand=randomStream(1887);
  wateringCan(x+.74,y,z-.048);
  // Open flats with damp compost, hazel labels and pairs of cotyledons.
  for(const k of [-1,1]) {
    const Z=z+.253*k;
    box(x-.177,y,Z,.81,.105,.392,shadow);
    box(x-.177,y+.105,Z,.79,.011,.375,0x34261c);
    for(const i of [-1,1]) {
      box(x-.177+i*.408,y,Z,.022,.15,.428,oak);
      box(x-.177,y,Z+i*.205,.81,.15,.022,0xaf794b);
    }
    for(let j=0;j<6;j++) {
      const X=x-.481+j*.122;
      if(j%2===0) {
        box(X,y+.11,Z-.148,.044,.159,.009,0xe4c393);
        for(let n=0;n<3;n++) box(X,y+.222+.011*n,Z-.142,.029,.002,.002,shadow);
      }
      for(let n=0;n<3;n++) {
        if(rand()<.14) continue;
        const v=Z-.09+n*.086,h=y+.141+.07*rand(),a=rand()*TAU;
        rod([X,y+.114,v],[X,h,v],.003,0x718634);
        for(const sign of [-1,1]) {
          const q=(r,t)=>point([X,h,v],a,r*sign,.43*r,t);
          quad(q(0,0),q(.028,.012),q(.051,0),q(.024,-.014),sign<0?0x79923f:0x486933);
        }
      }
    }
  }
  for(let j=0;j<3;j++) pot(x-1.155+j*.021,y+.064*j,z-.17,.137);
  // Trowel with folded shoulders and ferrule.
  mainPipe(x-1.29,y+.029,z+.215,.209,.028,shadow);
  mainPipe(x-1.085,y+.029,z+.215,.042,.023,brass);
  for(const s of [-1,1]) quad([x-1.044,y+.024,z+.215],[x-.977,y+.048,z+.215+s*.066],
    [x-.776,y+.037,z+.215+s*.044],[x-.691,y+.005,z+.215],0x7c8078);
  for(let i=0;i<44;i++) {
    const X=x-.722+.25*rand(),Z=z-.43+.85*rand();
    if(X<x-.603) tri([X,y+.003,Z],[X+.009,y+.007,Z],[X,y+.003,Z+.014],shadow);
  }
}

function household({x,z,w,d,kind,site},y) {
  if(kind==='cupboard') {
    box(x,y+2.065,z,w+.043,.077,d+.075,shadow);
    for(const k of [-1,1]) {
      for(const h of [.225,1.19]) {
        box(x+w/2,y+h,z+k*d/4,.038,.732,d*.5-.116,shadow);
        box(x+w/2+.022,y+h+.039,z+k*d/4,.031,.655,d*.5-.19,0x885931);
      }
      for(const h of [.341,1.73]) box(x+w/2+.034,y+h,z+k*(d/2-.04),.042,.092,.091,iron);
    }
  }
  if(kind==='bed') {
    for(const s of [-1,1]) {
      for(const k of [-1,1]) {
        const h=k<0?1.086:.773;
        ring(x+k*1.021,y,z+s*.587,.044,h,.044,shadow,8);
        ring(x+k*1.021,y+h,z+s*.587,.067,.058,.041,oak,8);
      }
      box(x+.37,y+.425,z+s*.638,1.47,.298,.021,0x853f32);
      for(const h of [.467,.514]) box(x+.37,y+h,z+s*.652,1.47,.016,.006,0xd6a878);
    }
    for(let i=0;i<3;i++) box(x-.26+i*.053,y+.74,z,.02,.006,d-.01,0xd5af86);
    box(x-.48,y+.665,z,.23,.074,d-.014,0xf1e1c7);
    for(let i=-4;i<=4;i++) box(x+.413,y+.741,z+i*.137,1.22,.003,.006,0xa0654a);
    box(x+1.016,y+.34,z,.063,.332,d-.03,oak);
  }
  if(kind==='range') {
    for(let i=-3;i<=3;i++) box(x+.163,y+.94,z+i*.224,.012,1.742,.009,0xacc1a4);
    for(const h of [2.72,3.28,3.82]) ring(x-.23,y+h,z,.216,.047,.216,0x46504a,12);
    ring(x+.31,y+1.19,z+.28,.057,.033,.04,shadow,10);
    const handle=t=>[x+.31,y+1.092+.234*sin(t),z+.28+.201*cos(t)];
    for(let i=0;i<10;i++) rod(handle(i*TAU/20),handle((i+1)*TAU/20),.014,coal);
    ring(x+.337,y+.913,z-.351,.219,.019,.219,0x54524a,14);
    ring(x+.337,y+.932,z-.351,.148,.011,.148,coal,14);
    box(x+.645,y+.053,z,.042,.127,.628,0x494e49);
    for(let i=-4;i<=4;i++) box(x+.668,y+.077,z+.059*i,.01,.07,.029,0x181b1a);
  }
  if(kind==='table') {
    for(const s of [-1,1]) {
      box(x,y+.63,z+s*.545,1.32,.207,.016,0xe3d5b6);
      for(const k of [-1,1]) box(x+k*.56,y+.631,z+s*.555,.032,.201,.006,0x964638);
      ring(x+s*.81,y+.82,z+.367,.057,.134,.066,0xddd1b3,10);
      ring(x+s*.81,y+.954,z+.367,.054,.003,.054,0x63371b,10);
      box(x+s*1.033,y+.822,z,.014,.009,.248,0x807c6d);
      ring(x+s*1.033,y+.823,z-.123,.028,.009,.032,0x9d9784,8);
    }
  }
  if(kind==='desk' && z<site.z-3) {
    // A ruled planting book and a box of folded seed packets.
    for(const a of [-.045,.136,.246]) box(x+a,y+.873,z,.003,.002,.419,0x963a2b);
    box(x-1.014,y+.82,z,.497,.048,.355,shadow);
    for(const k of [-1,1]) {
      box(x-1.014+k*.239,y+.863,z,.022,.123,.354,oak);
      box(x-1.014,y+.863,z+k*.167,.452,.098,.023,oak);
    }
    const rand=randomStream(1895);
    for(let i=0;i<2;i++) for(let j=0;j<8;j++) {
      const u=x-1.12+i*.216,v=z-.132+j*.035,h=y+1.023+.087*rand();
      const q=(a,b)=>[u+a,y+.865+(h-y-.865)*b,v-.026*b];
      quad(q(-.092,0),q(.092,0),q(.092,1),q(-.092,1),j%3?cream:0xd5c6a4);
      tri(q(-.092,1),q(.092,1),[u,h-.064,v+.005],0xccae83);
    }
  }
}

// Plastered ceilings beneath the ventilated loft and a timber chair rail.
function cottage(s,y) {
  const {x,z,w,d}=s;
  box(x,y+3.57,z,w-.23,.083,d-.22,0xe3d5bc);
  for(let i=-4;i<=4;i++) box(x,y+3.414,z+i*1.52,w-.22,.158,.139,0x78533c);
  for(const b of walls.filter(b=>b.site===s)) {
    const across=b.w>b.d;
    for(const h of [.159,.915]) {
      const size=h<.2?.127:.041;
      box(b.x,y+h,b.z,b.w+(across?0:.054),size,b.d+(across?.054:0),h<.2?shadow:oak);
    }
    if(b.partition) box(b.x,y+2.64,b.z,b.w+.036,.072,b.d+.036,oak);
  }
  // A continuous lintel above each of the four open internal doorways.
  for(const side of [-1,1]) for(const [v,span] of [[-3.8,1.4],[1.01,1.66]]) {
    const X=x+side*1.07;
    box(X,y+2.64,z+v,.163,.931,span,0xe2cfae);
    box(X,y+2.572,z+v,.235,.092,span+.147,oak);
    for(const k of [-1,1]) box(X,y+.14,z+v+k*(span/2-.029),.22,2.437,.063,oak);
  }
}

function furniture(b,y,rand) {
  const {x,z,w,d,kind}=b;
  if(b.site.key==='gardener'||b.site.key==='lodging') household(b,y);
  if(kind==='boiler') boiler(b,y);
  if(kind==='coal') bunker(b,y);
  if(kind==='shelf'||kind==='cupboard') {
    const along=w>d;
    for(const k of [-1,1]) box(x+(along?k*(w/2-.04):0),y,z+(along?0:k*(d/2-.04)),along?.08:w,2.09,along?d:.08,shadow);
    for(let j=0;j<5;j++) box(x,y+.08+j*.48,z,w,.065,d,oak);
    if(b.site.key==='store') fuelRack(b,y);
    else if(kind==='cupboard') {
      for(const k of [-1,1]) {
        box(x,y+.1,z+k*d*.25,w-.03,1.96,d*.5-.027,oak);
        box(x+w/2,y+1.12,z+k*.099,.086,.08,.068,brass);
      }
    } else for(let i=0;i<4;i++) for(let j=-2;j<=2;j++) {
      if(b.site.key==='gardener' && i===0 && j===0) {
        pail(x,y+.145,z,.88);
        continue;
      }
      if(b.site.key==='gardener' && i===2 && j>=0) {
        const a=z+j*d*.178;
        for(let n=0;n<2;n++) {
          const h=y+1.105+n*.167;
          box(x,h,a,w-.024,.161,d*.158,shadow);
          box(x,h+.018,a,w+.012,.125,d*.158-.023,oak);
          for(const k of [-1,1]) {
            box(x+k*(w/2+.01),h+.045,a,.014,.071,.184,brass);
            box(x+k*(w/2+.02),h+.057,a,.008,.047,.158,cream);
          }
        }
        continue;
      }
      const u=x+(along?j*w*.178:0),v=z+(along?0:j*d*.178);
      for(let n=0;n<2+(i+j)%2;n++) pot(u,y+.145+i*.48+n*.072,v,.129);
    }
  }
  if(kind==='bed') {
    bench(x,y,z,w,d,.42);
    box(x,y+.42,z,w,.24,d,cream);
    box(x-.8,y+.66,z,.44,.126,d-.28,0xfff5de);
    box(x+.37,y+.66,z,1.47,.08,d,0x97554a);
    box(x-.99,y,z,.12,1.03,d,shadow);
  }
  if(kind==='range') {
    box(x,y,z,w,.91,d,coal);
    box(x-.24,y+.91,z,w*.62,1.79,d,0x637d67);
    for(let j=0;j<9;j++) box(x-.24,y+1.02+j*.19,z,w*.65,.024,d+.03,0x98a783);
    ring(x-.23,y+2.7,z,.19,2.3,.19,iron,10);
    box(x+w*.5,y+.24,z,.09,.45,.91,iron);
    box(x+w*.5+.057,y+.46,z+.19,.08,.08,.31,brass);
    ring(x+.31,y+.91,z+.28,.23,.23,.19,iron,12);
    ring(x+.31,y+1.14,z+.28,.21,.05,.05,brass,12);
  }
  if(kind==='table'||kind==='desk') {
    bench(x,y,z,w,kind==='desk'?d:1.1,.82);
    if(kind==='desk' && b.site.key==='gardener' && z>b.site.z-3)
      return nurseryBench(x,y+.82,z);
    if(kind==='table') {
      for(const k of [-1,1]) bench(x,y,z+k*.92,w,.46,.46);
      box(x,y+.825,z,1.32,.018,1.14,0xefe4d1);
      for(const k of [-1,1]) {
        box(x+k*.56,y+.844,z,.032,.004,1.14,0xaa4742);
        ring(x+k*.83,y+.83,z,.154,.03,.163,cream,16);
      }
      ring(x,y+.82,z,.126,.22,.27,cream,16);
      for(let i=0;i<5;i++) ring(x+.11*sin(i),y+1.042,z+.11*cos(i),.075,.09,.045,0xc28831,8);
    } else {
      box(x,y+.821,z,.77,.042,.49,shadow);
      box(x,y+.864,z,.74,.008,.45,cream);
      for(let j=-4;j<=4;j++) box(x,y+.874,z+j*.045,.57,.002,.005,shadow);
      ring(x-.52,y+.82,z,.064,.12,.049,iron,10);
      if(b.site.key==='stove') {
        pail(x+1.21,y+.82,z,.88);
        box(x+.762,y+.82,z,.27,.061,.392,0x653323);
        box(x+.758,y+.83,z,.269,.04,.397,cream);
        for(const h of [.04,.34]) box(x+.762,y+.883,z+h-.19,.205,.002,.005,brass);
      } else for(let i=0;i<3;i++) pot(x+.85,y+.82+i*.067,z,.166);
      rod([x-.52,y+.94,z],[x-.63,y+1.13,z+.11],.011,oak);
      ring(x+.45,y+.82,z+.21,.093,.065,.064,brass,8);
      surface(0,59);ring(x+.45,y+.885,z+.21,.052,.23,.049,cream,8);surface(0);
    }
  }
}
export function buildGardenRooms(terrain) {
  const rand=randomStream(189523);
  structure(terrain);
  const home=houses.find(s=>s.key==='gardener');
  cottage(home,terrain(home.x,home.z));
  gardenWalk(home,terrain);
  for(const s of houses) if(s.key==='lodging'||s.key==='potting'){
    const y=terrain(s.x,s.z);
    const beam=s.h-.57;
    box(s.x,y+beam,s.z,s.w-.22,.08,s.d-.22,0xe8dabe);
    for(let v=1.45;v<s.d;v+=2.4)box(s.x,y+beam-.16,s.z-s.d/2+v,s.w-.2,.16,.14,shadow);
    if(s.key==='lodging')for(const v of [-3.4,4.25]){
      box(s.x,y+2.64,s.z+v,1.56,beam-2.64,.16,0xead4ad);
      box(s.x,y+2.54,s.z+v,1.65,.1,.2,oak);
      for(const k of [-1,1]) box(s.x+k*.78,y+.14,s.z+v,.08,2.4,.2,shadow);
    }
  }
  for(const site of houses) if(site.key==='wing' && site.z>palm.z) baskets(site,terrain(site.x,site.z));
  for(const b of fittings) {
    const {kind,x,z,w,d,site:s}=b;
    const y=terrain(s.x,s.z)+s.lift+.008;
    surface(0);
    switch(kind) {
      case 'palm': palmBed(b,y,randomStream(Math.round(x*271+z*903))); collectionBed(b,y); break;
      case 'tub':
        // Oak runners remain in the galleries when the tubs go outside.
        for(const k of [-1,1]) box(x+k*.29,y,z,.14,.13,1.06,shadow);
        citrus(x,y+.16,z,b.variant,rand,true);
        summerPot(x,y,z,rand);
        break;
      case 'laurel': case 'parlour': case 'camellias': case 'pool': display(b,y,rand); break;
      case 'pineapple': case 'flowers': case 'propagation': case 'nursery': crophouse(b,y,rand); break;
      case 'seed': case 'truck': case 'locker': case 'work': gardenShop(b,y,rand); break;
      case 'seat': bench(x,y,z,w,d,.49,true,b.variant||1); break;
      case 'stage': stage(b,y,rand); break;
      case 'vine': case 'peach': fruitBed(b,y,rand); break;
      default: furniture(b,y,rand);
    }
  }
  surface(0);
}

// Collected separately from the permanent shell and the transparent pass.
export function gardenCloseWork(terrain) {
  for(const b of fittings) {
    const {site,x,z,kind}=b,y=terrain(site.x,site.z)+site.lift+.008;
    if(site.key==='palm' && kind==='palm' || site.key==='wing' && (kind==='tub'||kind==='stage'))
      register([x,y+1.4,z],kind==='palm'?3.6:kind==='stage'?2.7:1.6,()=>collectionFinish(b,y));
    if(kind==='vine'||kind==='peach')
      register([x,y+1.25,z],3.89,()=>fruitFinish(b,y,false),()=>fruitFinish(b,y,true));
  }
}

// The saloon keeps both axes open. The quieter end compartments of the
// palm house contain a low stone pool and a collection of flowering shrubs.
function display({x,z,kind,w,d},y,rand){
  if(kind==='parlour'){
    ring(x,y,z,.4,.074,.34,iron,12);
    ring(x,y+.074,z,.1,.657,.051,oak,10);
    ring(x,y+.713,z,.69,.065,.69,shadow,24);
    ring(x,y+.778,z,.66,.02,.66,cream,24);
    box(x-.14,y+.8,z+.14,.38,.04,.26,0x624537);
    box(x-.14,y+.81,z+.14,.37,.024,.264,cream);
    for(const k of [-1,1]){
      ring(x+.26,y+.8,z+.24*k,.11,.022,.11,cream,10);
      ring(x+.26,y+.822,z+.24*k,.047,.094,.073,cream,10);
      ring(x+.26,y+.917,z+.24*k,.061,.004,.061,shadow,10);
    }
    return;
  }
  if(kind==='laurel'){
    pot(x,y,z,.52);
    ring(x,y+.72,z,.074,1,.048,oak,9);
    for(let j=0;j<7;j++){
      const [a,b,c]=point([x,y+1.57,z],j*2.4,.29,j*.112);
      ring(a,b,c,.24,.28,.397,tint(0x3d6538,.85+.36*rand()),7);
      ring(a,b+.28,c,.397,.22,.073,0x5b783d,7);
    }
    return;
  }
  box(x,y,z,w,.35,d,stone);
  box(x,y+.35,z,w+.07,.11,d+.07,cream);
  box(x,y+.46,z,w-.21,.022,d-.21,kind==='pool'?0x467879:0x48341c);
  for(let i=0;i<9;i++){
    const a=i*TAU/9;
    const p=point([x,y+.482,z],a,.91,0);
    if(kind==='pool'){
      const [X,H,Z]=p;
      ring(X,H,Z,.24,.14+rand()*.225,.14,tint(0x897f6a,rand()*.33+.7),6);
      for(let j=-1;j<=1;j++)fern(p,a+j*.74,.51,0x3a763a);
    } else {
      const tip=point(p,a,.12,.68+.51*rand());
      rod(p,tip,.029,shadow);
      for(let j=0;j<13;j++){
        const q=point(tip,j*2.4,.33,-.48+.042*j);
        tri(tip,q,point(q,j*2.4,.16,.08,.22),j%2?0x245731:0x52783d);
      }
      for(let j=0;j<9;j++)tri(tip,point(tip,j*.7,.17,.055),point(tip,j*.7,.078,.12,.11),i%3?0xd87875:cream);
    }
  }
  if(kind==='pool'){
    for(let i=0;i<6;i++){
      const p=point([x,y+.483,z],i*2.4,.4+i*.036,0);
      ring(...p,.151,.012,.143,0x74944c,8);
    }
    ring(x,y+.482,z,.109,.13,.058,brass,9);
    rod([x,y+.61,z],[x,y+.87,z],.016,0xbdd8ca);
  }
}

// Chase the four younger crops down the side benches with one shared
// lightweight leaf silhouette. Keep the trellised fruit on masonry beds.
function crophouse({kind,x,z,w,d,variant:k},y,rand){
  const pine=kind==='pineapple',tray=kind==='propagation';
  const h=pine?.43:.73;
  borderHeat(x+k*.86,y,z,d);
  if(pine) box(x,y,z,w,h,d,clay);
  else bench(x,y,z,w,d,h);
  for(let i=0;i<8;i++){
    const Z=z+(i-3.5)*.89;
    box(x,y+h,Z,w-.18,.102,.85,oak);
    box(x,y+h+.102,Z,w-.26,.014,.79,0x473025);
    const count=tray?6:2;
    for(let j=0;j<count;j++){
      const X=x+1.54*((j+.5)/count-.5),p=[X,y+h+.116,Z];
      const a=rand()*TAU;
      if(kind==='nursery') {
        pot(...p,.21);p[1]+=.294;
      }
      const H=tray?.08:pine?.22:.34+.24*rand();
      const top=point(p,a,0,H);
      rod(p,top,tray?.008:.017,0x5a7742);
      for(let n=0;n<(tray?3:pine?11:7);n++){
        const t=a+n*2.4,r=tray?.104:pine?.41:.276;
        const q=point(p,t,r,H*(pine?1.8:.81)+.074*sin(n*2));
        for(const k of [-1,1])tri(p,point(p,t,.5*r,H*1.14,.24*k*r),q,n%2?0x547540:0x7f944f);
      }
      if(pine && i%2===j){
        ring(...top,.088,.19,.124,0xb58a33,7);
        ring(X,top[1]+.19,Z,.124,.106,.059,0xd7ac4b,7);
        for(let k=0;k<6;k++)tri([X,top[1]+.29,Z],point(top,k,.11,.51),point(top,k,.07,.33,.06),0x4d7539);
      }
      if(kind==='flowers'){
        const bloom=point(top,a,.08,.27);
        rod(top,bloom,.009,0x507136);
        for(let k=0;k<7;k++)tri(bloom,point(bloom,k,.126,.08),point(bloom,k,.063,.086,.086),[0xbe545a,0xf4ede2,0xc990ac][i%3]);
      }
    }
    box(x-k*.8,y+h+.1,Z-.29,.024,.19,.088,cream);
  }
}

function gardenShop({x,z,kind,w,d,variant:k,site},y,rand) {
  if(kind==='locker'){
    box(x,y,z,w,.54,d,oak);
    box(x,y+.54,z,w+.054,.076,d+.02,shadow);
    for(const a of [-1,1])box(x,y,z+a*.58,w+.024,.584,.064,iron);
    box(x-w/2-.014,y+.41,z,.03,.17,.1,brass);
  }else if(kind==='seed'){
    box(x,y,z,w,2.08,d,shadow);
    // The drawer fronts remain at every tier. Their pulls and paper
    // labels are only a few pixels wide until the room is entered.
    const side=x<site.x?1:-1,a=x+side*w*.5;
    for(let j=0;j<11;j++)for(let i=0;i<6;i++){
      const Z=z+d*(j-5)/11,H=y+.075+i*.33,r=d/22-.013;
      const p=(v,h)=>[a+side*.044,H+h,Z+v];
      quad(p(-r,0),p(r,0),p(r,.304),p(-r,.304),tint(oak,.85+.27*rand()));
    }
    register([x,y+1,z],d*.53+1,()=>{
      surface(0);
      for(let j=0;j<11;j++)for(let i=0;i<6;i++){
        const Z=z+d*(j-5)/11,H=y+.075+i*.33;
        box(a,H+.14,Z,.105,.1,.22,cream);
        box(a,H+.055,Z,.146,.036,.16,brass);
      }
    });
  }else if(kind==='truck'){
    for(const t of [-1,1]){
      box(x+t*.43,y+.53,z,.088,.11,d,oak);
      for(const v of [-1,1]){
        const a=x+t*.55,b=z+v*.69;
        ring(a,y+.28,b,.05,.193,.05,iron,6);
        for(let j=0;j<12;j++){
          const p=j=>[a,y+.29+.29*sin(j*TAU/12),b+.29*cos(j*TAU/12)];
          rod(p(j),p(j+1),.031,iron);
          if(j%2===0)rod([a,y+.29,b],p(j),.018,oak);
        }
      }
    }
    for(let j=-4;j<=4;j++)box(x,y+.64,z+.202*j,1.3,.083,.193,oak);
    for(const v of [-1,1])box(x,y+.263,z+v*.69,1.17,.064,.088,iron);
  }else{
    bench(x,y,z,w,d,.85);
    for(let j=0;j<6;j++){
      const Z=z+(j-2.5)*.54;
      if(j===0) wateringCan(x,y+.85,Z);
      else if(j===5)riddle(x,y+.85,Z);
      else for(let n=0;n<3;n++)pot(x+k*.21,y+.85+n*.087,Z,.19);
    }
  }
}
