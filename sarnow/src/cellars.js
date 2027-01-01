import {pump} from './waterworks.js';
import {palaceFloor} from './palaceThresholds.js';
import {box,quad,randomStream,ring,surface,tint,tri,TAU} from './mesh.js';
import {cellarPlan,cellarHeight,fittings} from './cellarPlan.js';
import {cellarRise} from './backStairPlan.js';
import {stairWells} from './palaceStairs.js';

const oak=0x93613a,pine=0xb88c57,iron=0x47433a,brass=0xc58d45;
const base=palaceFloor+cellarRise,low=base-.36,soffit=palaceFloor-.42;
const point=(e,s,y)=>[s,y,-11-e];
const block=(e,s,y,w,d,h,c)=>box(...point(e,s,y),d,h,w,c);
const turn=(e,s,y,r,h,t,c,n=8)=>ring(...point(e,s,y),r,h,t,c,n);
const use=id=>surface(id,3);
function slab(l,t,r,b,y,c) {
  quad(point(l,t,y),point(r,t,y),point(r,b,y),point(l,b,y),c);
}

function shell() {
  use(14);
  slab(-12,-10,13,10,low,0xb09b81);
  for(const sign of [-1,1]) {
    const n=sign<0?2:3, tread=.34, first=48-n*tread/2;
    slab(-9,10*sign,10,first*sign,low,0xa9987d);
    slab(-12,(first+tread*n)*sign,14.19,62*sign,base,0xa79983);
    for(let i=0;i<n;i++) {
      const edge=(first+i*tread)*sign,h=(i+1)*.36/n;
      block(0,edge+tread*sign/2,low,1.94,tread,h,0xb4a48c);
      block(0,edge,low+h-.042,1.91,.059,.044,0xd3bc99);
    }
  }
  use(112);
  for(const [l,t,r,b] of cellarPlan.walls)
    block((l+r)/2,(t+b)/2,low-.03,r-l,b-t,soffit-low+.03,0xbead93);
  // A continuous backing behind the vaults. The stairwell margins
  // meet the stair builder's shaft lining at the ground-floor soffit.
  const [west,,east]=stairWells[1];
  slab(-12,-36.4,14.19,36.4,soffit,0x928473);
  for(const sign of [-1,1]) {
    slab(-12,36.4*sign,west,41.16*sign,soffit,0x928473);
    slab(east,36.4*sign,14.19,41.16*sign,soffit,0x928473);
  }
  for(const opening of cellarPlan.openings) arch(...opening);
  for(const pane of cellarPlan.windows) grille(...pane);
}

// Shallow segmental arches with a deep reveal and dressed voussoirs.
function arch(e,s,axis,w,d) {
  const y=palaceFloor+cellarHeight(s),r=w/2;
  const p=(u,v,h)=>axis==='E'?point(e+u,s+v,h):point(e+v,s+u,h);
  const curve=(u,k=0)=>y+1.98+.30*(1-u*u)+k;
  for(let i=0;i<9;i++) {
    const a=i*2/9-1,b=(i+1)*2/9-1;
    const at=(u,v,k=0)=>p((r+k*.46)*u,v,curve(u,k));
    use(112);
    quad(at(a,-d/2),at(b,-d/2),at(b,d/2),at(a,d/2),0x97846c);
    for(const side of [-1,1]) {
      const z=side*d/2,lip=z+side*.009;
      quad(at(a,z),at(b,z),p(r*b,z,soffit),p(r*a,z,soffit),0xbead93);
      use(0);
      const h=i===4?.245:.174;
      quad(at(a,lip),at(b,lip),at(b,lip,h),at(a,lip,h),i===4?0xd0b38f:i%2?0xb09572:0xa48769);
    }
  }
}

function grille(e,s,side,w) {
  const y=palaceFloor+cellarHeight(s)+1.92,wide=side==='N'||side==='S';
  const sign=side==='N'||side==='W'?1:-1;
  const depth=wide&&e>5?.84:1.16;
  const pane=(x,h,t,b,k,d,c)=>wide?
    block(e+x,s+sign*(depth+t),y+h,b,d,k,c):block(e+sign*(depth+t),s+x,y+h,d,b,k,c);
  use(0);
  pane(0,-.07,.025,w+.22,.55,.06,0x74624d);
  use(66);
  pane(0,0,.059,w,.43,.012,0xabc4c0);
  use(0);
  pane(0,-.09,.085,w+.28,.09,.22,0xd2bea0);
  for(let i=-2;i<=2;i++) pane(i*w*.19,0,.077,.026,.44,.03,iron);
  pane(0,.19,.092,w,.034,.03,iron);
}

// Barrels run across the house. At the central four bays, intersect
// two barrels on their diagonals to form the groins shown on XXXIV.
function vault(l,t,r,b,cross=false,along=false) {
  const e=(l+r)/2,s=(t+b)/2,hw=(r-l)/2,hd=(b-t)/2;
  const spring=palaceFloor+cellarHeight(s)+2.37;
  use(112);
  for(let i=0;i<12;i++) {
    const a=i*Math.PI/12,beta=(i+1)*Math.PI/12;
    const p=(angle,z,length=1,flip=along,offset=0)=>{
      const u=Math.cos(angle),v=z*length;
      return point(e+hw*(flip?u:v),s+hd*(flip?v:u),spring+(21.38-spring)*Math.sin(angle)+offset);
    };
    if(cross) {
      for(const flip of [false,true]) for(const sign of [-1,1]) {
        const edge=(x,k)=>p(x,sign,k?Math.abs(Math.cos(x)):1,flip);
        const c=flip?0xa7967e:0xb3a288;
        if(i===0) tri(edge(a,0),edge(beta,0),edge(beta,1),c);
        else if(i===11) tri(edge(a,0),edge(beta,0),edge(a,1),c);
        else quad(edge(a,0),edge(beta,0),edge(beta,1),edge(a,1),c);
      }
    } else {
      quad(p(a,-1),p(a,1),p(beta,1),p(beta,-1),0xb29c7d);
      const length=along?hd:hw;
      // A band of exposed brick around each transverse arch.
      const n=Math.max(1,Math.round(2*length/4.5));
      for(let j=0;j<n;j++) {
        const mid=2*(j+.5)/n-1;
        const edge=(x,k)=>p(x,mid+k*.129/length,1,along,-.025);
        quad(edge(a,-1),edge(a,1),edge(beta,1),edge(beta,-1),i%2?0x9e684a:0x925d42);
      }
    }
  }
}

function lantern(e,s) {
  use(0);
  block(e,s,20.6,.022,.022,.89,iron);
  turn(e,s,20.51,.184,.114,.06,iron,6);
  turn(e,s,20.19,.062,.066,.153,iron,6);
  turn(e,s,20.25,.153,.026,.153,brass,6);
  use(100);
  turn(e,s,20.276,.136,.234,.153,0xffda8b,6);
  use(0);
  for(let i=0;i<6;i++) {
    const u=Math.sin(i*TAU/6),v=Math.cos(i*TAU/6);
    const p=(t,h)=>point(e+v*.154-u*t,s+u*.154+v*t,20.27+h);
    quad(p(-.012,0),p(.012,0),p(.012,.25),p(-.012,.25),iron);
  }
}

export function buildCellars() {
  shell();
  vault(-.905,-54.14,.905,54.14,false,true);
  for(const r of [-1,1]) {
    for(const [s,u,w,d] of [[10.45,19.37,-7.85,8.85],[20.27,27.49,-7.85,8.85],[28.46,37.54,-7.85,8.85],[38.46,47.48,-7.85,8.85],[48.51,53.66,-10.85,13.04]]) {
      vault(w,r*s,-1.81,r*u);
      vault(1.81,r*s,d,r*u);
    }
    vault(-10.85,r*4.85,-1.81,r*9.55,true);
    vault(1.81,r*4.85,11.85,r*9.55);
    vault(-10.85,r*56.39,-1.78,r*60.85);
    vault(-.94,r*56.39,4.58,r*60.85);
    vault(-10.85,r*54.56,13.04,r*55.97);
    for(const e of [-6,1.6,11.75]) lantern(e,r*59);
    for(const e of [-5.6,5.6,11.2]) lantern(e,r*55.2);
    for(const e of r<0?[-5.5,4,9.6]:[-8.6,-4,4,9.6]) lantern(e,r*51);
    for(const e of [-5.5,5.5]) for(const s of [14.5,23.5,33,43]) lantern(e,r*s);
    lantern(-5.5,r*7);
    lantern(4.2,r*7);
  }
  lantern(8.7,7);
  vault(-8.715,-3.95,-1.81,3.95,true);
  vault(1.81,-3.95,11.85,3.95,true);
  for(let i=-5;i<=5;i++) lantern(0,7*i+(Math.abs(i)===5?Math.sign(i)*.2:0));
  for(const e of [-5.5,5.5]) lantern(e,0);
  for(const [kind,e,s,w,d] of fittings) furnish(kind,e,s,w,d,palaceFloor+cellarHeight(s));
  surface(0);
}

// Hooped oak tuns on paired sleepers. Stave colour and end grain differ.
function tun(e,s,y) {
  for(const sign of [-1,1]) block(e+sign*.33,s,y,.17,1.35,.16,0x61422e);
  const profile=[[.16,.56],[.22,.59],[.27,.60],[.55,.653],[.595,.66],
    [.91,.684],[1.22,.66],[1.265,.653],[1.53,.6],[1.58,.59],[1.64,.56]];
  const p=(i,[h,r])=>point(e+r*Math.cos(i*TAU/14),s+r*Math.sin(i*TAU/14),y+h);
  use(61);
  for(let i=0;i<14;i++) {
    const wood=tint(oak,.74+((i*17+Math.round(Math.abs(s)*10))%11)*.041);
    for(let j=1;j<profile.length;j++) {
      const a=profile[j-1],b=profile[j];
      quad(p(i,a),p(i,b),p(i+1,b),p(i+1,a),[2,4,7,9].includes(j)?iron:wood);
    }
    tri(p(i,profile[10]),p(i+1,profile[10]),point(e,s,y+1.64),pine);
  }
  for(const a of [-1,1]) block(e+a*.239,s,y+1.64,.084,.93,.038,0x6d482c);
  turn(e,s,y+1.64,.071,.045,.064,0x765333);
  const sign=e< -5?1:-1;
  use(69);
  block(e+sign*.72,s,y+.53,.21,.061,.068,brass);
  turn(e+sign*.79,s,y+.452,.034,.218,.034,brass);
  block(e+sign*.79,s,y+.67,.046,.154,.029,brass);
  // Small numbered stock tickets pinned above the taps.
  use(0);
  const ticket=(v,h,b,t,c)=>block(e+sign*.685,s+v,y+h,.014,b,t,c);
  ticket(0,.985,.25,.165,0xd5be8b);
  block(e+sign*.699,s,y+1.125,.019,.021,.021,iron);
  const count=1+Math.floor(Math.abs(s)%4);
  for(let i=0;i<count;i++) block(e+sign*.694,s+(i-(count-1)/2)*.039,y+1.023,.009,.012,.074,0x513a28);
}

function bottle(e,s,y,c,label=false) {
  turn(e,s,y,.054,.213,.054,c,6);
  turn(e,s,y+.213,.054,.056,.024,c,6);
  turn(e,s,y+.269,.024,.068,.024,c,6);
  if(label) {
    turn(e,s,y+.065,.055,.098,.055,0xcbbc95,6);
    turn(e,s,y+.322,.027,.033,.027,0x7e3025,6);
  }
}

// Only the shoulders and necks project from the dark recesses of each bin.
function bin(x,s,h,step,d,sign,i,j,rand) {
  const front=s+sign*(d/2-.093);
  block(x,s-sign*.042,h,step-.09,d-.107,.388,0x28231c);
  const wax=[0x993d2e,0xc68c46,0x6b2621,0xab9570][(i+3*j)%4];
  const count=4+Math.floor(rand()*3);
  const reserve=Math.abs(s)<4;
  const upper=rand()<(reserve?.29:.69)?0:Math.floor(rand()*count);
  for(let k=0;k<count+upper;k++) {
    const top=k>=count;
    const e=x+(top?k-count-2:k-2.5)*.172,dy=h+(top?.249:.1),z=front+.03*sign*rand();
    const p=(a,r,l)=>point(e+Math.cos(a)*r,z+sign*l,dy+Math.sin(a)*r);
    // The deep reserve bins show the full neck. The shallower side
    // racks have just the last taper and seal proud of the backing.
    const end=reserve?.14:.11;
    for(let l=0;l<5;l++) {
      const a=l*TAU/5,b=(l+1)*TAU/5;
      const shoulder=reserve?.069:end;
      quad(p(a,.083,0),p(b,.083,0),p(b,.033,shoulder),p(a,.033,shoulder),0x3f492c);
      if(reserve) quad(p(a,.033,.069),p(b,.033,.069),p(b,.033,end),p(a,.033,end),0x313622);
      if(l>0&&l<4) tri(p(0,.033,end),p(a,.033,end),p(b,.033,end),wax);
    }
  }
  block(x,s+sign*d*.5,h-.055,.206,.014,.064,0xd8be8c);
  block(x,s+sign*(d*.5+.009),h-.031,.125,.009,.012,0x6d4930);
}
function rack(kind,e,s,w,d,y) {
  const rand=randomStream(Math.round(s*1000+e*57));
  const wine=kind==='wine'||kind==='reserve';
  const bays=Math.ceil(w/1.35),step=w/bays;
  use(61);
  for(let i=0;i<=bays;i++) block(e-w/2+i*step,s,y,.076,d,wine?2.08:1.91,oak);
  if(wine) block(e,s,y+2.08,w+.08,d+.05,.085,oak);
  for(let j=0;j<4;j++) {
    const h=y+.21+j*.49;
    use(61);
    block(e,s,h-.055,w,d,.055,pine);
    use(0);
    for(let i=0;i<bays;i++) {
      const x=e-w/2+step*(i+.5);
      if(wine) {
        // Stacked bottles lie with their necks towards the aisle.
        const sign=Math.abs(s)>4.4&&Math.abs(s)<7.2?Math.sign(s):-Math.sign(s);
        bin(x,s,h,step,d,sign,i,j,rand);
      } else if(kind==='lamps') {
        if((i+j)%3===1) {
          for(const a of [-1,1]) {
            turn(x+a*.101,s,h,.071,.14,.083,0xd4c9af,6);
            turn(x+a*.101,s,h+.14,.083,.065,.046,0xd4c9af,6);
            turn(x+a*.101,s,h+.205,.046,.126,.046,0xbfb39d,6);
          }
          continue;
        }
        turn(x,s,h,.09,.1,.13,brass);
        turn(x,s,h+.1,.068,.22,.051,0xdccfb3);
        turn(x,s,h+.32,.105,.076,.04,iron);
      } else if(kind==='water') {
        const n=2+Math.floor(rand()*4);
        for(let k=0;k<n;k++) {
          const u=x+(k-2)*.171,v=s+.06*rand(),c=j%2?0x49716c:0x526243;
          turn(u,v,h,.065,.242,.064,c,5);
          turn(u,v,h+.242,.064,.094,.022,c,5);
          if(k===1) turn(u,v,h+.107,.066,.086,.066,0xd1c8a1,5);
        }
      } else if((kind==='house'&&rand()<.56)||(kind==='dry'&&rand()<.3)) {
        block(x,s,h,step*.79,d*.88,.32,tint(pine,.69+.31*rand()));
        for(const a of [-1,1]) block(x+a*step*.27,s,h,.034,d*.9,.32,0x644931);
        block(x,s,h+.32,step*.81,d*.91,.045,0x74442b);
      } else {
        turn(x,s,h,.196,.284,.217,rand()<.5?0x966247:0xc5a477,6);
        turn(x,s,h+.284,.217,.065,.11,0xe2cba0,6);
        turn(x,s,h+.349,.114,.044,.114,0x75513a,6);
      }
    }
  }
}
function furnish(kind,e,s,w,d,y) {
  use(61);
  const plank=(u,v,h,b,k,t,c)=>block(e+u,s+v,y+h,b,k,t,c);
  const rand=randomStream(Math.round((s+42)*1000+e*19));
  if(kind==='pump') return pump((x,z,h)=>point(e+x,s+z,y+h),
    (x,z,h,...args)=>block(e+x,s+z,y+h,...args),
    (x,z,h,...args)=>turn(e+x,s+z,y+h,...args));
  if(kind==='tun') return tun(e,s,y);
  if(kind==='case') {
    const stain=.78+.25*rand();
    for(let j=0;j<7;j++) plank(0,0,j*.17,w-.068,d-.073,.163,tint(pine,stain+.1*rand()));
    for(const side of [-1,1]) {
      for(const edge of [-1,1]) plank(side*(w/2-.034),edge*(d/2-.066),0,.068,.135,1.22,oak);
      for(const h of [.05,1.03]) plank(0,side*(d/2-.027),h,w-.08,.066,.111,oak);
      box(...point(e,s,y+1.19+side*.018),2.03,.035,.089,oak,side*.90);
    }
    plank(-w/2+.02,0,.57,.038,.42,.24,0xd7c59c);
    for(let i=0;i<3;i++) plank(-w/2,0,.62+i*.048,.011,i===2?.29:.21,.017,0x604230);
  } else if(kind==='wood') {
    for(const side of [-1,1]) plank(side*w/2,0,0,.126,d,1.76,oak);
    const face=Math.sign(s)*(Math.abs(s)<59?1:-1);
    plank(0,0,.05,w,d-.2,1.32,0x51301e);
    use(0);
    for(let j=0;j<7;j++) for(let i=0;i<Math.floor(w/.28)-1;i++) {
      const u=i*.28-w/2+.23+(j%2)*.116;
      const v=.42+.08*rand(),h=.17+j*.2+.024*rand();
      const skew=.08*rand()-.04,c=tint(pine,.71+.39*rand());
      const p=(x,k,t=v)=>point(e+u+x,s+face*t,y+h+k+skew*x*5);
      const a=p(-.128,-.07),b=p(.12,-.079),m=p(.128,.032),n=p(.015,.096),q=p(-.117,.063);
      quad(a,b,m,q,c);
      tri(m,n,q,c);
      quad(a,q,p(-.117,.063,.38),p(-.128,-.07,.38),0x674129);
      quad(b,m,p(.128,.032,.38),p(.12,-.079,.38),0x78482a);
      if(j===6) {
        quad(m,n,p(.015,.096,-.39),p(.128,.032,-.39),0x543422);
        quad(n,q,p(-.117,.063,-.39),p(.015,.096,-.39),0x815433);
      }
    }
  } else if(kind==='fruit'||kind==='roots') {
    const fruit=kind==='fruit',h=fruit?.69:.39;
    for(const a of [-1,1]) for(const b of [-1,1])
      plank(a*(w/2-.16),b*(d/2-.14),0,.114,.114,h,oak);
    plank(0,0,h-.24,w-.15,d-.14,.24,0x67432b);
    for(const side of [-1,1]) {
      for(const z of [-.224,-.108,.008]) plank(0,side*(d/2-.034),h+z,w,.066,.09,pine);
      plank(side*(w/2-.034),0,h-.22,.066,d,.318,oak);
    }
    for(let i=0;i<4;i++) {
      const x=e-w/2+(i+.5)*w/4;
      if(i<3) block(x+w/8,s,y+h,.042,d,.109,oak);
      if(fruit && (s===-18.52||s===-26.27)) {
        // Shallow slatted trays, stacked on runners with air between them.
        for(const side of [-1,1]) plank(x-e-w/8+.05,side*.412,h,.068,.067,1.04,oak);
        if(i===3) for(const side of [-1,1]) plank(w/2-.05,side*.412,h,.068,.067,1.04,oak);
        const span=w/4-.08;
        for(let j=0;j<2;j++) {
          const z=y+h+.46+j*.38;
          if(i===0) block(e,s,z-.056,w,d,.056,oak);
          if(j===1&&i===1) continue;
          block(x,s,z,span,.736,.03,pine);
          for(const side of [-1,1]) {
            block(x,s+side*.36,z,span,.044,.139,tint(pine,.83+.14*rand()));
            block(x+side*(span/2-.031),s,z,.061,.726,.179,oak);
          }
          block(x,s+.384,z+.031,.23,.014,.077,0xdbc59c);
        }
      }
      const col=fruit?[0xa7a14d,0xaa5036,0xc5a045,0x83934a][i]:i%2?0xa47648:0x894939;
      use(0);
      // Each crate has an uneven fill and a few fruit left on top.
      for(let j=-2;j<=2;j++) for(let k=-1;k<=1;k++) {
        if(rand()<.09) continue;
        const u=x+j*.194+.044*(rand()-.5),v=s+k*.215+.052*(rand()-.5);
        const r=.068+.037*rand(),c=tint(col,.76+.49*rand()),t=fruit?1:1.38;
        // A single skin from the straw to the crown, without internal caps.
        const rim=a=>point(u+r*Math.cos(a),v+r*Math.sin(a),y+h+r*t);
        const foot=a=>point(u+.056*Math.cos(a),v+.056*Math.sin(a),y+h);
        const crown=a=>point(u+.54*r*Math.cos(a),v+.54*r*Math.sin(a),y+h+r*(t+.63));
        for(let k=0;k<5;k++) {
          const a=k*TAU/5,b=(k+1)*TAU/5;
          quad(foot(a),foot(b),rim(b),rim(a),c);
          quad(rim(a),rim(b),crown(b),crown(a),tint(c,1.11));
          if(k>0&&k<4) tri(crown(0),crown(a),crown(b),tint(c,1.14));
        }
        if(fruit && k===0) block(u,v,y+h+1.63*r,.013,.014,.032,0x563e1e);
      }
    }
  } else if(['bench','tasting','cooper','lampBench'].includes(kind)) {
    for(const a of [-1,1]) {
      for(const b of [-1,1]) plank(a*(w/2-.13),b*(d/2-.13),0,.114,.114,.88,oak);
      plank(a*(w/2-.13),0,.21,.094,d-.14,.092,oak);
      plank(0,a*(d/2-.12),.73,w-.22,.06,.147,oak);
    }
    plank(0,0,.235,w-.18,.092,.078,0x6c4228);
    for(let i=-1;i<=1;i++) plank(0,i*d/3,.87,w,d/3-.007,.094,tint(pine,.91+.13*rand()));
    worktop(kind,e,s,y+.964);
  } else if(kind==='stool') {
    for(const a of [-1,1]) for(const b of [-1,1]) plank(a*.144,b*.144,0,.051,.051,.54,oak);
    turn(e,s,y+.54,.245,.062,.245,pine,10);
  } else if(kind==='pail') {
    bucket(e,s,y);
  } else if(kind==='demijohns') {
    for(const a of [-1,1]) {
      const x=e+a*.36,t=a<0?.86:1;
      use(0);
      use(114);
      turn(x,s,y,.215,.47*t,.308,0x9e733e,10);
      use(0);
      for(const h of [.06,.146,.24,.34,.432]) turn(x,s,y+h*t,.237+h*.2,.026,.24+h*.2,0xcf9b5e,10);
      turn(x,s,y+.47*t,.294,.248*t,.067,0x435136,10);
      turn(x,s,y+.718*t,.066,.139,.066,0x34432c);
      turn(x,s,y+.718*t+.139,.044,.05,.048,0xb68b52);
    }
  } else if(kind==='sacks'||kind==='hampers') {
    const n=Math.floor(w/.66);
    use(0);
    for(let i=0;i<n;i++) {
      const x=e+w*((i+.5)/n-.5),z=s+.18*(rand()-.5),t=.48+.24*rand();
      if(kind==='sacks') {
        const c=tint(0xb9a079,.85+.25*rand());
        turn(x,z,y,.238,t*.38,.331,c);
        turn(x,z,y+t*.38,.331,t*.62,.263,c);
        turn(x,z,y+t,.263,.162,.061,c);
        turn(x,z,y+t+.162,.062,.038,.058,0x67442c);
        turn(x,z,y+t+.2,.058,.078,.126,c,6);
      } else {
        use(114);
        turn(x,z,y,.242,t,.32,0x977046,10);
        use(0);
        for(let j=0;j<6;j++) {
          const r=.259+j*.016;
          turn(x,z,y+t*j/5,r,.035,r,0xc5985e,10);
        }
        turn(x,z,y+t+.036,.321,.042,.295,0xb68954,10);
        block(x,z,y+t+.078,.19,.039,.051,oak);
      }
    }
  } else if(kind==='chopping') {
    turn(e,s,y,.38,.52,.323,0x61432d,10);
    turn(e,s,y+.52,.323,.027,.315,0xc19562,10);
    use(0);
    plank(-.08,0,.547,.26,.062,.14,iron);
    plank(.27,0,.647,.64,.047,.043,pine);
    for(let i=0;i<15;i++) box(...point(e-.44+rand()*.89,s+.41+rand()*.1,y+.046*Math.floor(i/5)),.06,.046,.31,pine,.23*rand());
  } else if(kind==='rope') {
    for(let j=0;j<9;j++) {
      const r=.405+rand()*.048;
      const p=(a,t,h)=>point(e+Math.cos(a)*t,s+Math.sin(a)*t,y+h+j*.052);
      for(let i=0;i<12;i++) {
        const a=i*TAU/12,b=(i+1)*TAU/12;
        for(const t of [r,r-.068]) quad(p(a,t,0),p(b,t,0),p(b,t,.053),p(a,t,.053),0xa47a49);
        quad(p(a,r,.053),p(b,r,.053),p(b,r-.068,.053),p(a,r-.068,.053),0xcb9e63);
      }
    }
  } else if(kind==='slide') {
    // Incline and paired skids lead up to the shut delivery hatch.
    use(0);
    for(let i=0;i<10;i++) {
      plank(0,-1.26+i*.28,0,w,.28,(i+1)*.171,0x9b8874);
      plank(0,-1.28+i*.28,(i+1)*.171-.038,w,.294,.04,0xc3b092);
    }
    use(61);
    for(const a of [-1,1]) {
      const p=(x,z,h)=>point(e+a*.409+x,s+z,y+h);
      quad(p(-.089,-1.4,.218),p(.089,-1.4,.218),p(.089,1.4,1.928),p(-.089,1.4,1.928),oak);
      for(const u of [-.089,.089]) quad(p(u,-1.4,.218),p(u,-1.4,.122),p(u,1.4,1.832),p(u,1.4,1.928),0x603c23);
    }
    plank(0,1.35,1.71,1.74,.067,1.87,oak);
    for(const a of [-1,1]) plank(a*.89,1.291,1.71,.102,.13,1.413,0x68462c);
    use(0);
    for(const h of [1.93,2.69]) {
      plank(0,1.262,h,1.71,.046,.069,iron);
      for(const a of [-.76,-.46,.46,.76]) plank(a,1.233,h+.016,.036,.026,.036,brass);
    }
    plank(0,1.25,2.16,.127,.055,.22,iron);
    plank(0,1.205,2.27,.052,.077,.046,brass);
    hoop(e,s+1.179,y+2.21,.083,.018,brass);
    use(61);
    for(let i=-4;i<=4;i++) {
      const u=i*.186;
      plank(u,1.31,1.71,.177,.032,1.53+.31*Math.sqrt(1-u*u/.7),pine);
    }
  } else rack(kind,e,s,w,d,y);
}

// An iron-bound stave pail with a bowed bail.
function bucket(e,s,y) {
  use(61);
  turn(e,s,y,.153,.326,.208,oak,10);
  use(0);
  for(const h of [.051,.287]) turn(e,s,y+h,.164+h*.17,.026,.169+h*.17,iron,10);
  turn(e,s,y+.326,.187,.002,.187,0x39291b,10);
  const p=(i,r)=>point(e,s+r*Math.cos(i*Math.PI/8),y+.287+r*Math.sin(i*Math.PI/8));
  for(let i=0;i<8;i++) quad(p(i,.217),p(i,.202),p(i+1,.202),p(i+1,.217),iron);
}

function worktop(kind,e,s,y) {
  const board=(x,z,h,w,d,t,c)=>block(e+x,s+z,y+h,w,d,t,c);
  const glass=(x,z)=>bottle(e+x,s+z,y,0x36422d,true);
  const lamp=(x,z)=>{
    use(69);
    turn(x,z,y,.116,.054,.088,brass);
    turn(x,z,y+.054,.088,.091,.128,brass);
    turn(x,z,y+.145,.128,.059,.046,brass);
    use(0);
    turn(x,z,y+.204,.046,.096,.072,0xd8cfaf);
    turn(x,z,y+.3,.072,.079,.036,0xf3ead5);
    turn(x,z,y+.379,.036,.114,.037,0xd8cfaf);
  };
  use(0);
  if(kind==='cooper') {
    // Spare hoops, driving irons and a wooden maul on the wall rail.
    board(0,-.446,.945,2.3,.091,.137,oak);
    for(const x of [-.66,.09,.38,.77]) board(x,-.374,1.02,.041,.165,.043,iron);
    hoop(e-.66,s-.34,y+.696,.35,.035,iron);
    hoop(e-.66,s-.316,y+.76,.286,.028,0x685843);
    for(const x of [.09,.38,.77]) {
      board(x,-.333,.649,.034,.042,.397,iron);
      board(x,-.333,.547,.057,.053,.169,oak);
      board(x,-.333,1.041,x>.7?.32:.094,.084,x>.7?.117:.042,x>.7?pine:iron);
    }
    bucket(e-.79,s,y);
    board(.16,.08,0,.68,.055,.05,oak);
    board(.46,.08,0,.127,.31,.123,0x694023);
    for(let i=0;i<6;i++) board(-.33+i*.067,-.21,0,.055,.18,.033,pine);
    lamp(e+.89,s-.09);
  } else if(kind==='tasting') {
    board(.62,0,0,.73,.84,.012,0xd8ceb5);
    board(.62,.428,-.32,.73,.022,.332,0xd8ceb5);
    for(const x of [.37,.87]) board(x,.44,-.32,.016,.006,.332,0x8e4938);
    for(const x of [-.91,-.74,-.57]) glass(x,-.135);
    glass(-.63,.105);
    use(69);
    for(const x of [.49,.77]) {
      turn(e+x,s+.078,y+.012,.058,.008,.047,0xb7ae97);
      turn(e+x,s+.078,y+.02,.011,.091,.011,0xd1cbb0);
      turn(e+x,s+.078,y+.111,.026,.083,.059,0x8b3530);
      turn(e+x,s+.078,y+.194,.059,.035,.054,0xd4cbb0);
    }
    turn(e,s,y,.114,.176,.132,0xa39874);
    turn(e,s,y+.176,.132,.109,.039,0xc4bea3);
    turn(e,s,y+.285,.039,.135,.046,0xede1bb);
    turn(e,s,y+.42,.024,.053,.052,0xd2cba9);
  } else if(kind==='lampBench') {
    for(const v of [-.98,-.67,-.36]) lamp(e,s+v);
    turn(e,s+.63,y,.17,.36,.17,iron);
    turn(e,s+.63,y+.36,.17,.084,.043,iron);
    turn(e,s+.63,y+.444,.036,.139,.163,brass);
    for(let j=0;j<5;j++) board(.15,.12,j*.027,.31,.28,.025,0xd0bf98);
  } else if(s<0) {
    for(let i=0;i<11;i++) glass(1.1+(i%6)*.221,-.22+.196*Math.floor(i/6));
    board(-.62,0,0,1.08,.62,.11,0x795135);
    for(const a of [-1,1]) board(-.62+a*.36,0,.11,.073,.151,.79,oak);
    board(-.62,0,.826,.95,.19,.093,iron);
    turn(e-.62,s,y+.466,.038,.61,.038,iron);
    board(-.62,0,1.076,.74,.062,.064,oak);
    for(let j=0;j<6;j++) turn(e-.62,s,y+.51+j*.049,.049,.017,.049,brass);
    bottle(e-.62,s,y+.11,0x454933);
    turn(e+.53,s+.16,y,.198,.097,.251,0x916341);
    for(let j=0;j<14;j++) turn(e+.53+.157*Math.sin(j*2.4),s+.16+.16*Math.cos(j*2.4),y+.097,.025,.043,.025,pine,5);
    lamp(e-2.14,s-.28);
    bucket(e-1.68,s+.16,y);
  } else {
    // Key rail on the wall behind the clerk's stool.
    board(-.7,1.287,.51,1.48,.084,.516,0x6a4126);
    board(-.7,1.254,1.026,1.55,.164,.063,oak);
    for(let i=0;i<7;i++) {
      const x=-1.29+i*.197;
      board(x,1.237,.929,.107,.022,.037,0xd1be91);
      board(x,1.197,.868,.023,.119,.021,brass);
      if(i===2||i===5) continue;
      const c=i%2?brass:iron,z=.61+.029*(i%3);
      hoop(e+x,s+1.178,y+.842,.051,.012,c);
      board(x,1.178,z,.016,.016,.8-z,c);
      board(x-.02,1.178,z,.053,.021,.042,c);
    }
    // Stock book, ruled in two columns, ink and a brass beam balance.
    board(-.62,0,0,1.08,.62,.069,0x60402a);
    board(-.62,0,.069,.99,.566,.034,0xe5d5ae);
    board(-.62,0,.103,.014,.57,.004,oak);
    for(const side of [-1,1]) for(let j=0;j<10;j++) {
      const w=.2+.137*Math.abs(Math.sin(j*7+side));
      board(-.62+side*.23,-.214+j*.045,.103,w,.008,.003,0x7e6749);
    }
    turn(e+.092,s-.04,y,.076,.116,.059,0x293435);
    board(-.23,-.4,0,.34,.017,.02,0x493927);
    lamp(e-1.64,s+.21);
    use(69);
    turn(e+1.06,s,y,.201,.051,.162,brass);
    turn(e+1.06,s,y+.051,.031,.678,.027,brass);
    board(1.06,0,.643,1.14,.044,.044,brass);
    for(const a of [-1,1]) {
      const x=1.06+a*.48;
      turn(e+x,s,y+.203,.072,.077,.178,brass);
      for(const b of [-1,1]) board(x,b*.135,.28,.009,.009,.363,iron);
      board(x,0,.64,.022,.298,.017,iron);
      if(a<0) turn(e+x,s,y+.28,.052,.089,.04,iron);
    }
    for(let j=0;j<4;j++) turn(e+.6+j*.145,s-.34,y,.058,.069+j*.025,.049,brass);
  }
}

function hoop(e,s,y,r,t,c) {
  const p=(i,k)=>point(e+k*Math.cos(i*TAU/16),s,y+k*Math.sin(i*TAU/16));
  for(let i=0;i<16;i++) quad(p(i,r),p(i+1,r),p(i+1,r-t),p(i,r-t),c);
}
