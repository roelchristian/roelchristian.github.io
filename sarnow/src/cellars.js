import {box,quad,ring,surface,tint,tri,TAU} from './mesh.js';
import {cellarPlan,cellarHeight,fittings} from './cellarPlan.js';
import {cellarRise} from './backStairPlan.js';
import {stairWells} from './palaceStairs.js';

const oak=0x93613a,pine=0xb88c57,iron=0x47433a,brass=0xc58d45;
const base=22+cellarRise,low=base-.36,soffit=21.58;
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
    const n=sign<0?2:3, tread=.34, first=28-n*tread/2;
    slab(-9,10*sign,10,first*sign,low,0xa9987d);
    slab(-12,(first+tread*n)*sign,14.19,42*sign,base,0xa79983);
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
  const y=22+cellarHeight(s),r=w/2;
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
  const y=22+cellarHeight(s)+1.92,wide=side==='N'||side==='S';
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
  const spring=22+cellarHeight(s)+2.37;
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
  block(e,s,20.57,.019,.019,1.01,iron);
  turn(e,s,20.52,.161,.11,.046,iron,6);
  turn(e,s,20.23,.138,.046,.138,brass,6);
  use(100);
  turn(e,s,20.276,.13,.244,.148,0xffdb88,6);
  use(0);
  for(const u of [-1,1]) block(e+u*.13,s,20.27,.021,.021,.26,iron);
}

export function buildCellars() {
  shell();
  vault(-.905,-34.14,.905,34.14,false,true);
  for(const r of [-1,1]) {
    for(const [s,u,w,d] of [[10.45,19.37,-7.85,8.85],[20.27,27.49,-7.85,8.85],[28.51,33.66,-10.85,13.04]]) {
      vault(w,r*s,-1.81,r*u);
      vault(1.81,r*s,d,r*u);
    }
    vault(-10.85,r*4.85,-1.81,r*9.55,true);
    vault(1.81,r*4.85,11.85,r*9.55);
    vault(-10.85,r*36.39,-1.78,r*40.85);
    vault(-.94,r*36.39,4.58,r*40.85);
    vault(-10.85,r*34.56,13.04,r*35.97);
    lantern(11.75,r*39);
  }
  vault(-8.715,-3.95,-1.81,3.95,true);
  vault(1.81,-3.95,11.85,3.95,true);
  for(let i=-5;i<=5;i++) lantern(0,7*i);
  for(const s of [-31,-21,-14,-7,0,7,14,21,31]) for(const e of [-5.5,5.5])
    lantern(e===5.5&&s===7?4.95:e,s);
  for(const [kind,e,s,w,d] of fittings) furnish(kind,e,s,w,d,22+cellarHeight(s));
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
    const wood=tint(oak,.85+((i*17)%11)*.03);
    for(let j=1;j<profile.length;j++) {
      const a=profile[j-1],b=profile[j];
      quad(p(i,a),p(i,b),p(i+1,b),p(i+1,a),[2,4,7,9].includes(j)?iron:wood);
    }
    tri(p(i,profile[10]),p(i+1,profile[10]),point(e,s,y+1.64),pine);
  }
  block(e,s,y+1.64,.13,1.09,.055,0x6d482c);
  use(0);
  const sign=e< -5?1:-1;
  block(e+sign*.72,s,y+.53,.21,.061,.068,brass);
  block(e+sign*.79,s,y+.46,.05,.045,.21,brass);
}
function bottle(e,s,y,c) {
  turn(e,s,y,.063,.213,.063,c,5);
  turn(e,s,y+.213,.063,.056,.026,c,5);
  turn(e,s,y+.269,.026,.061,.026,0x66312a,5);
}
function rack(kind,e,s,w,d,y) {
  const wine=kind==='wine'||kind==='reserve';
  const bays=Math.ceil(w/1.35),step=w/bays;
  use(61);
  for(let i=0;i<=bays;i++) block(e-w/2+i*step,s,y,.076,d,1.91,oak);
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
        block(x,s,h,step-.093,d-.07,.31,0x343226);
        for(let k=-1;k<=1;k++) {
          const p=(u,r,z)=>point(x+k*.214+Math.cos(u)*r,s+sign*z,h+.16+Math.sin(u)*r);
          const col=(k+j+i)%3?0x485034:0x493129;
          for(let l=0;l<5;l++) {
            const a=l*TAU/5,b=(l+1)*TAU/5;
            quad(p(a,.078,d/2-.035),p(b,.078,d/2-.035),p(b,.035,d/2+.051),p(a,.035,d/2+.051),col);
            tri(p(a,.035,d/2+.051),p(b,.035,d/2+.051),p(0,0,d/2+.054),j===2?0xc9ae89:0x9f5441);
          }
        }
      } else if(kind==='lamps') {
        turn(x,s,h,.09,.1,.13,brass);
        turn(x,s,h+.1,.068,.22,.051,0xdccfb3);
        turn(x,s,h+.32,.105,.076,.04,iron);
      } else if(kind==='water') {
        for(let k=-1;k<=1;k++) bottle(x+k*.184,s,h,k%2?0x49716c:0x526243);
      } else if(kind==='house'||(i+j)%3===0) {
        block(x,s,h,step*.79,d*.88,.32,kind==='house'?0x986642:0xb8945b);
        block(x,s,h+.32,step*.81,d*.91,.045,0x74442b);
      } else {
        turn(x,s,h,.196,.284,.217,0xc5a477,6);
        turn(x,s,h+.284,.217,.065,.11,0xe2cba0,6);
        turn(x,s,h+.349,.114,.044,.114,0x75513a,6);
      }
    }
  }
}
function furnish(kind,e,s,w,d,y) {
  use(61);
  const plank=(u,v,h,b,k,t,c)=>block(e+u,s+v,y+h,b,k,t,c);
  if(kind==='tun') return tun(e,s,y);
  if(kind==='case') {
    plank(0,0,0,w-.04,d-.04,1.18,pine);
    for(const side of [-1,1]) {
      plank(0,side*(d/2-.03),0,w,.077,1.26,oak);
      plank(side*(w/2-.04),0,0,.086,d,.11,oak);
      plank(side*(w/2-.04),0,1.08,.086,d,.11,oak);
      box(...point(e,s,y+1.206+side*.018),2.03,.035,.089,oak,side*.90);
    }
    plank(-w/2,0,.57,.01,.42,.24,0xd7c59c);
  } else if(kind==='wood') {
    for(const side of [-1,1]) plank(side*w/2,0,0,.126,d,1.76,oak);
    plank(0,0,.05,w,d-.08,1.38,0x6a4028);
    for(let j=0;j<7;j++) for(let i=0;i<Math.floor(w/.28)-1;i++) {
      const u=i*.28-w/2+.23+(j%2)*.116;
      const v=-Math.sign(s)*(.466+.012*((j+i)%4));
      const h=.19+j*.20;
      const p=(x,k)=>point(e+u+x,s+v,y+h+k);
      quad(p(-.126,-.085),p(.11,-.081),p(.13,.071),p(-.09,.097),tint(pine,.78+.063*((i+3*j)%6)));
    }
  } else if(kind==='fruit'||kind==='roots') {
    const h=kind==='fruit'?.69:.39;
    plank(0,0,0,w-.15,d-.14,h,0x67432b);
    for(const side of [-1,1]) {
      plank(0,side*(d/2-.034),h-.17,w,.066,.253,pine);
      plank(side*(w/2-.034),0,h-.17,.066,d,.253,oak);
    }
    for(let i=0;i<4;i++) {
      const x=e-w/2+(i+.5)*w/4;
      block(x+w/8,s,y+h,.065,d,.11,oak);
      const col=kind==='fruit'?[0xa7a14d,0xaa5036,0xc5a045,0x83934a][i]:i%2?0xa47648:0x894939;
      for(let j=-2;j<=2;j++) for(const k of [-1,1])
        turn(x+j*.196+.024*k,s+k*.156,y+h,.129,.147+.028*Math.cos(j+k),.026,tint(col,1+.16*Math.sin(j+k)),4);
    }
  } else if(kind==='bench') {
    for(const a of [-1,1]) for(const b of [-1,1]) plank(a*(w/2-.15),b*.43,0,.124,.124,.87,oak);
    plank(0,0,.87,w,d,.094,pine);
    for(let i=0;i<8;i++) bottle(e+w*.29+i*.092,s+.125*(i%2),y+.964,0x405336);
    plank(-.62,0,.964,1.08,.62,.11,0x795135);
    if(s<0) {
      for(const a of [-1,1]) plank(-.62+a*.36,0,1.074,.073,.151,.79,oak);
      plank(-.62,0,1.79,.95,.19,.093,iron);
      turn(e-.62,s,y+1.43,.038,.61,.038,iron);
      plank(-.62,0,2.04,.74,.062,.064,oak);
      bottle(e-.62,s,y+1.074,0x454933);
    } else {
      plank(-.62,0,1.074,.76,.5,.029,0xe5d5ae);
      plank(-.62,0,1.103,.023,.51,.008,oak);
    }
  } else if(kind==='slide') {
    // Incline and paired skids lead up to the shut delivery hatch.
    for(let i=0;i<10;i++) plank(0,-1.26+i*.28,0,w,.28,(i+1)*.171,0x9b8874);
    for(const a of [-1,1]) {
      const p=(x,z,h)=>point(e+a*.409+x,s+z,y+h);
      quad(p(-.089,-1.4,.18),p(.089,-1.4,.18),p(.089,1.4,1.89),p(-.089,1.4,1.89),oak);
    }
    plank(0,1.35,1.71,1.74,.067,1.87,oak);
    for(const h of [1.91,3.14]) plank(0,1.298,h,1.71,.046,.069,iron);
    for(let i=-4;i<=4;i++) {
      const u=i*.186;
      plank(u,1.31,1.71,.177,.032,1.53+.31*Math.sqrt(1-u*u/.7),pine);
    }
  } else rack(kind,e,s,w,d,y);
}
