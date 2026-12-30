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
    quad([u,h,v],[u+w/n-.013,h,v],[u+w/n-.013,h,v+d/m-.013],[u,h,v+d/m-.013],tint(c,.97+.045*sin(i+j*6.24)));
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
    surface(0);
    box(x,y,z,w,top,d,service?0xead4ad:s.h<2?clay:stone);
    box(x,y+top-.077,z,w+.052,.09,d+.052,service?shadow:cream);
    if(service) {
      box(x,y+.14,z,w+.043,.17,d+.043,shadow);
      if(b.partition) continue;
      const side=w<d?1:0,n=Math.floor(Math.max(w,d)/2.7);
      for(let i=0;i<n;i++) {
        const u=((i+.5)/n-.5),a=x+(side?0:u*w),v=z+(side?u*d:0);
        const block=(offset,h,length,height,thick,c)=>box(a+(side?0:offset),y+h,v+(side?offset:0),
          side?thick:length,height,side?length:thick,c);
        block(0,.95,1.39,1.95,.24,cream);
        surface(2,57);
        block(0,1.06,1.21,1.74,.26,0x73908e);
        surface(0);
        block(0,1.05,.065,1.79,.29,cream);
        for(const h of [1.57,2.18]) block(0,h,1.25,.05,.29,cream);
        block(0,.87,1.52,.12,.48,stone);
        if(s.key==='gardener') for(const k of [-1,1]) block(k*.88,1,.37,1.85,.23,iron);
      }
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
    if(service) block(0,head,0,opening,s.h-head,.21,0xebd4ad);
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
function boiler({x,z,w,d},y) {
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
  ring(x,y+3.26,z,.26,1.05,.26,coal,12);
  for(const a of [-1,1]) {
    ring(x+a*.88,y+1.92,z+1.11,.088,1.73,.088,iron,8);
    for(const h of [2.53,3.46]) ring(x+a*.88,y+h,z+1.11,.116,.075,.116,brass,8);
  }
  box(x,y+3.57,z+1.11,3.45,.15,.15,iron);
  const at=(i,r)=>[x+r*cos(i*TAU/18),y+2.42+r*sin(i*TAU/18),z+.91];
  for(let i=0;i<18;i++) {
    tri(at(i,.216),at(i+1,.216),at(0,0),cream);
    quad(at(i,.216),at(i+1,.216),at(i+1,.26),at(i,.26),brass);
  }
  rod([x,y+2.42,z+.93],[x+.103,y+2.557,z+.93],.012,coal);
}
function furniture(b,y,rand) {
  const {x,z,w,d,kind}=b;
  if(kind==='boiler') boiler(b,y);
  if(kind==='coal') {
    box(x,y,z,w,.57,d,shadow);
    for(let j=0;j<145;j++) {
      const a=rand()-.5,c=rand()-.5;
      const p=[x+a*(w-.23),y+.57,z+c*(d-.23)];
      const h=.09+.53*(1-2*Math.max(Math.abs(a),Math.abs(c)))+.17*rand();
      ring(...p,.128,h,.061,tint(coal,.58+rand()),5);
    }
  }
  if(kind==='shelf'||kind==='cupboard') {
    const along=w>d;
    for(const k of [-1,1]) box(x+(along?k*(w/2-.04):0),y,z+(along?0:k*(d/2-.04)),along?.08:w,2.09,along?d:.08,shadow);
    for(let j=0;j<5;j++) box(x,y+.08+j*.48,z,w,.065,d,oak);
    if(kind==='cupboard') {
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
      for(let i=0;i<3;i++) pot(x+.85,y+.82+i*.067,z,.166);
      rod([x-.52,y+.94,z],[x-.63,y+1.13,z+.11],.011,oak);
      ring(x+.45,y+.82,z+.21,.093,.065,.064,brass,8);
      surface(0,59);ring(x+.45,y+.885,z+.21,.052,.23,.049,cream,8);surface(0);
    }
  }
}
export function buildGardenRooms(terrain) {
  const rand=randomStream(189523);
  structure(terrain);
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
