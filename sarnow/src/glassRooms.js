import {register} from './exteriorDetail.js';
import {yardWall,yardHead,gardenWalk} from './estateJoinery.js';
// The two galleries share the collection with the summer parterre.
// The internal arrangement of the working houses is conjectural.
import {box,quad,tri,ring,TAU,surface,tint,randomStream} from './mesh.js';
import {houses,walls,doors,fittings,yardKinds} from './glassPlan.js';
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
  const {x,z,w,d,key,lift}=s,large=key==='palm'||key==='wing';
  surface(0);
  box(x,y-.74,z,w,.74+lift,d,large?stone:0x98806a);
  const h=y+lift+.004;
  const tile=large?.58:.39;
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
    const head=service?2.71:s.h<2?2.46:s.key==='palm'&&!b.inside?5.16:3.6;
    const block=(u,h,v,w,l,d,c)=>box(x+(a?v*side:u),y+h,z+(a?u:v*side),a?d:w,l,a?w:d,c);
    if(service) yardHead(b,y,head);
    block(0,head-.1,0,opening+.2,.13,.25,service?shadow:iron);
    block(0,0,0,opening,s.lift,.29,stone);
    if(!b.inside && s.key!=='palm') {
      const steps=s.key==='wing'?3:1;
      for(let i=0;i<steps;i++) block(0,0,.17+i*.34,opening+.22,s.lift*(steps-i)/(steps+1),.39,stone);
    }
    for(const k of [-1,1]) {
      const edge=k*opening/2;
      block(edge,.03,0,.12,head-.08,.24,service?shadow:iron);
      // Both leaves stand open against the reveals.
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
  ring(x,y,z,r*.65,r*1.28,r,clay,10);
  ring(x,y+1.19*r,z,r*1.06,r*.21,r*1.06,0xd6885e,10);
  ring(x,y+r*1.4,z,r*.9,.008,r*.9,0x473625,10);
}
function rosette(p,r,rand) {
  const t=TAU*rand();
  for(let i=0;i<12;i++) {
    const a=t+i*2.4,l=r*(.54+.52*rand()),h=(1-i/14)*r;
    const m=point(p,a,l*.52,h*.87+.16*r),q=point(p,a,l,h*.84);
    for(const k of [-1,1]) {
      const c=tint(i%2?0x517643:0x355f45,k<0?.83:1.12);
      const b=point(p,a,l*.42,h*.73+.089*r,k*.17*l);
      tri(p,b,m,c);tri(m,b,q,tint(c,1.11));
    }
  }
}
function palmBed({x,z,w,d,variant},y,rand) {
  box(x,y,z,w,.39,d,stone);
  box(x,y+.32,z,w+.07,.13,d+.07,cream);
  box(x,y+.45,z,w-.27,.018,d-.27,0x493726);
  for(let i=0;i<19;i++) {
    const a=i*2.4;
    rosette(point([x,y+.46,z],a,.65+rand()*1.24,0),.55+.6*rand(),rand);
  }
  const h=variant?8.14:6.16;
  for(let i=0;i<28;i++) {
    const r=.25-i*.003;
    ring(x,y+.46+h*i/28,z,r,h/28,r-.032,i%2?0x755a3c:0x806a46,10);
  }
  const p=[x,y+h+.46,z];
  for(let i=0;i<19;i++) {
    const a=i*2.4+.25*rand(),r=1.32+i*.085,up=3.14-i*.14;
    const at=t=>point(p,a,r*t,t*(up+2.15-3.36*t));
    const c=tint(0x3b6741,.78+.52*rand());
    for(let j=0;j<14;j++) {
      const q=at(j/14),v=at((j+1)/14);
      rod(q,v,.039-.0021*j,0x78803c);
      if(j<2) continue;
      const l=Math.sin(j*.215)*.78;
      for(const k of [-1,1]) {
        const tip=point(q,a,l*.59,-l*(.32+.19*rand()),k*l);
        const mid=point(q,a,l*.31,.08,k*l*.49);
        tri(q,mid,tip,c);tri(v,mid,tip,tint(c,.8));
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
function stage({x,z,w,d,variant:k},y,rand) {
  bench(x,y,z,w,d,.74);
  box(x+k*.25,y+.74,z,.42,.33,d,shadow);
  for(const side of [-1,1]) for(let i=0;i<Math.floor(d/.57);i++) {
    const u=x+side*k*.25,v=z-d*.5+.34+i*.57,h=y+(side>0?1.07:.74);
    pot(u,h,v,.178);
    rosette([u,h+.25,v],.31+.14*rand(),rand);
    if(i%3) continue;
    const a=[u,h+.24,v],b=[u+.07,h+.83,v+.04];
    rod(a,b,.012,0x46542a);
    for(let j=0;j<8;j++) {
      const p=point(b,j*2.4,.063,.045*sin(j*3));
      tri(b,point(p,j*2.4,.046,.078,.052),point(p,j*2.4,.057,.052,-.05),i%2?0xcb4150:cream);
    }
  }
}
function summerPot(x,y,z,rand) {
  surface(102);
  box(x,y+.13,z,.96,.09,.96,oak);
  pot(x,y+.22,z,.47);
  const base=[x,y+.88,z];
  for(let i=0;i<3;i++) rosette(point(base,i*2.1,.17,.085*i),.53+.21*rand(),rand);
  if(Math.abs(z-49.5)%7>3) {
    for(let i=0;i<5;i++) {
      const p=point(base,i*2.4,.31,.71+.26*rand());
      rod(base,p,.016,0x42623b);
      for(let j=0;j<15;j++) {
        const a=j*2.4,b=point(p,a,.123,.107*sin(j*4.1));
        const c=tint(x< -54?0xe7b9ba:0xd8d2eb,.84+.22*rand());
        for(let k=0;k<4;k++) tri(b,point(b,k*1.57,.069,.04,.046),point(b,k*1.57,.069,.04,-.046),c);
      }
    }
  }
  surface(0);
}
function fruitBed({kind,x,z,w,d,variant:k},y,rand) {
  const grape=kind==='vine',u=x-k*.84;
  box(x,y,z,w,.29,d,clay);box(x,y+.29,z,w-.19,.018,d-.18,0x483220);
  for(let j=-1;j<=1;j++) box(x+k*.84,y+.33+j*.086,z,.08,.071,d,iron);
  for(const end of [-1,1]) box(u,y+.3,z+end*d*.49,.074,1.93,.076,oak);
  for(let i=0;i<5;i++) box(u,y+.74+i*.351,z,.019,.024,d,iron);
  for(let j=0;j<4;j++) {
    const v=z+(j-1.5)*1.79;
    const p=[u+k*.49,y+.31,v],q=[u,y+.96,v];
    rod(p,q,.051,shadow);
    for(const s of [-1,1]) {
      const end=[u,y+2.17,v+s*.74];
      rod(q,end,.033,shadow);
      rod([u,y+1.24,v+s*.17],[u,y+1.37,v+s*.82],.022,oak);
      surface(103);
      for(let i=0;i<16;i++) {
        const t=rand(),a=[u,y+.94+1.22*t,v+s*t*.74];
        const b=point(a,TAU*rand(),.15+rand()*.14,.14);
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
          ring(u-k*.05,h-.061,vv,.018,.027,.054,0xc8613f,8);
          ring(u-k*.05,h-.034,vv,.054,.051,.059,0xf89748,8);
          ring(u-k*.05,h+.017,vv,.059,.029,.032,0xffbb72,8);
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
  boilerFittings(b,y);
}
function furniture(b,y,rand) {
  const {x,z,w,d,kind}=b;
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
  gardenWalk(houses.find(s=>s.key==='gardener'),houses.find(s=>s.key==='wing' && s.z<49.5),terrain);
  for(const b of fittings) {
    const {kind,x,z,w,d,site:s}=b;
    const y=terrain(s.x,s.z)+s.lift+.008;
    surface(0);
    switch(kind) {
      case 'palm': palmBed(b,y,rand); break;
      case 'tub':
        // Oak runners remain in the galleries when the tubs go outside.
        for(const k of [-1,1]) box(x+k*.29,y,z,.14,.13,1.06,shadow);
        citrus(x,y+.16,z,b.variant,rand,true);
        summerPot(x,y,z,rand);
        break;
      case 'seat': bench(x,y,z,w,d,.49,true,b.variant||1); break;
      case 'stage': stage(b,y,rand); break;
      case 'vine': case 'peach': fruitBed(b,y,rand); break;
      default: furniture(b,y,rand);
    }
  }
  surface(0);
}
