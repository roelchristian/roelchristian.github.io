import {register} from './exteriorDetail.js';
import {inscription} from './lettering.js';
// The hill prospect has no connection with the stair on the island.
// In the terrace frame u points right and v back towards the bridleway.
import {ring,box,quad,tri,surface,TAU,tint,randomStream} from './mesh.js';
import {carveShield} from './sarnRelief.js';
import {mount,bearing} from './telescope.js';
import {BELWEDER} from './hillPlan.js';

const {x:X,z:Z,y,yaw}=BELWEDER;
const c=Math.cos(yaw),s=Math.sin(yaw),level=y+.04;
const point=(u,h,v)=>[X+c*u-s*v,level+h,Z+s*u+c*v];
const seats=[[-2.27,-.23,-.24],[2.26,.32,.19]];
const memorial=[-3.06,1.6,-1.26];
const radius=4.5, arc=(a,r,h)=>point(Math.sin(a)*r,h,-Math.cos(a)*r);

// Stand one metre out from the centre of the inscribed face.
export function obeliskView() {
  const [x,,z]=frame(memorial).p(0,0,1);
  return {x,z,yaw:yaw+memorial[2],pitch:-.82};
}

export function belwederFloor(x,z) {
  const dx=x-X,dz=z-Z;
  if(Math.abs(dx)>5 || Math.abs(dz)>5) return;
  const u=c*dx+s*dz,v=c*dz-s*dx;
  if(v<=0 ? dx*dx+dz*dz<=radius**2 : v<=2.4 && Math.abs(u)<=radius-.4*v) return level;
}

export function belwederBlocked(x,z,mounted=false) {
  const dx=x-X,dz=z-Z;
  if(Math.abs(dx)>6 || Math.abs(dz)>6) return false;
  const u=c*dx+s*dz,v=c*dz-s*dx,r=mounted?.48:.24;
  const d=Math.hypot(u,Math.min(0,v));
  if(Math.hypot(x-mount.x,z-mount.z)<.29+r) return true;
  if(v<.25+r && d>4.01-r && d<4.57+r) return true;
  if(Math.abs(u)<.65+r && v< -3.7-r && v> -4.5-r) return true;
  if(Math.hypot(u-memorial[0],v-memorial[1])<.51+r) return true;
  return seats.some(([a,b,t])=>{
    const l=u-a,k=v-b;
    return Math.abs(l*Math.cos(t)+k*Math.sin(t))<1+r &&
      Math.abs(k*Math.cos(t)-l*Math.sin(t))<.34+r;
  });
}

function frame([a,b,t]) {
  const co=Math.cos(t),si=Math.sin(t);
  const p=(u,h,v)=>point(a+co*u-si*v,h,b+si*u+co*v);
  const block=(u,h,v,w,k,d,col)=>box(...p(u,h,v),w,k,d,col,yaw+t);
  return {p,block};
}

const stone=0xbcae95,cap=0xd1c3aa,mortar=0x807667,iron=0x303d3a;
function terrace() {
  const random=randomStream(45764);
  const varied=(col,range=.18)=>tint(col,1+(random()-.5)*range);
  const segments=36,step=Math.PI/segments,angle=i=>step*i-Math.PI/2;
  const rear=(u,v,h)=>point(u*(radius-.4*v),h,v);
  // A bed of mortar remains visible through the narrow joints of the fan.
  quad(rear(-1,0,-.008),rear(1,0,-.008),rear(1,2.4,-.008),rear(-1,2.4,-.008),mortar);
  for(let j=0;j<4;j++) {
    const a=.6*j+.006,b=a+.588;
    for(let i=0;i<10;i++) {
      const l=i*.2-.998,r=l+.196;
      quad(rear(l,a,0),rear(r,a,0),rear(r,b,0),rear(l,b,0),varied(stone,.12));
    }
  }
  for(let i=0;i<segments;i++) {
    const a=angle(i),b=angle(i+1);
    tri(point(0,-.008,0),arc(a,radius,-.008),arc(b,radius,-.008),mortar);
    for(let k=0;k<6;k++) {
      const skip=[6,4,3,2,2,1][k];
      if(i%skip) continue;
      const r=.68*k+.006,R=r+.668,da=.006/(r+.34),end=angle(i+skip);
      // Follow the same 36 facets as the drum, even on the wider stones.
      const col=varied(stone,.12);
      for(let n=i;n<i+skip;n++) {
        const l=Math.max(a+da,angle(n)),t=Math.min(end-da,angle(n+1));
        quad(arc(l,r,0),arc(t,r,0),arc(t,R,0),arc(l,R,0),col);
      }
    }
    const face=(r,h,R,H,col)=>quad(arc(a,r,h),arc(b,r,h),arc(b,R,H),arc(a,R,H),col);
    face(4.5,-2.2,4.5,.68,mortar);
    face(4.09,-.01,4.09,.68,mortar);
    // Broken bond, with coarser rubble below the string course.
    for(let row=-7;row<4;row++) {
      const h=row*.164,offset=row%2?.5:0;
      const l=angle(Math.max(0,i-offset))+.001;
      const t=angle(i+1-offset)-.001;
      const ashlar=(lo,hi)=>{
        const R=4.51+.019*random(),col=varied(row<0?0x978f7b:stone,.24);
        quad(arc(lo,R,h),arc(hi,R,h),arc(hi,R,h+.154),arc(lo,R,h+.154),col);
        if(row>=0) quad(arc(lo,4.08,h),arc(hi,4.08,h),arc(hi,4.08,h+.154),arc(lo,4.08,h+.154),col);
      };
      ashlar(l,t);
      if(offset && i===segments-1) ashlar(t+.002,b);
    }
    face(4.03,0,4.03,.115,0xa49780);
    face(4.03,.115,4.1,.155,cap);
    face(4.04,.64,4.55,.64,mortar);
    face(4.04,.64,4.04,.69,0x998c74);
    face(4.55,.64,4.55,.69,0xa6977e);
    const col=varied(cap,.09);
    face(4.01,.69,4.01,.8,stone);
    face(4.01,.8,4.035,.825,cap);
    face(4.035,.825,4.54,.825,col);
    face(4.54,.825,4.565,.8,cap);
    face(4.565,.8,4.565,.69,stone);
    face(4.565,.69,4.01,.69,mortar);
  }
  for(const sign of [-1,1]) {
    const u=sign*4.29;
    box(...point(u,-.06,0),.52,.84,.4,stone,yaw);
    box(...point(u,.78,0),.61,.13,.5,cap,yaw);
  }
}

// Inlaid compass laid out in survey coordinates, independent of the
// terrace axis. True north here is -X. A dark fillet encloses the points.
function compass() {
  const at=(a,r,h=.004)=>[X-r*Math.cos(a),level+h,Z+r*Math.sin(a)];
  surface(16);
  for(let j=0;j<48;j++) {
    const a=j*TAU/48,b=(j+1)*TAU/48;
    tri(at(a,.58),at(b,.58),[X,level+.004,Z],0xb6a98e);
    quad(at(a,.57,.006),at(b,.57,.006),at(b,.603,.006),at(a,.603,.006),0x535951);
    quad(at(a,.603,.006),at(b,.603,.006),at(b,.626,.006),at(a,.626,.006),cap);
  }
  for(let j=0;j<16;j++){
    const a=j*TAU/16,r=j%2?.29:j%4?.411:.54;
    const tip=at(a,r,.009),centre=at(a,0,.009);
    tri(centre,at(a-.196,.126,.009),tip,j?0x51544c:0x873f2a);
    tri(centre,tip,at(a+.196,.126,.009),j?0xe2d2aa:0xb6724a);
  }
  surface(18);
  ring(X,level+.009,Z,.054,.004,.051,0xa78447,16);
  surface(16);
  for(let j=1;j<36;j++) {
    const a=j*Math.PI/36-Math.PI/2;
    quad(arc(a-.001,4.035,.827),arc(a+.001,4.035,.827),
      arc(a+.001,4.54,.827),arc(a-.001,4.54,.827),mortar);
  }
}

function fineStonework() {
  surface(16);
  for(let i=0;i<36;i++){
    const a=i*Math.PI/36-Math.PI/2,b=a+Math.PI/36;
    for(const [r,h,R,H,col] of [[4.04,.568,4.072,.545,0x998b73],[4.04,.568,4.04,.602,stone],
      [4.04,.602,4.08,.624,cap],[4.566,.592,4.519,.563,mortar],[4.566,.592,4.566,.63,stone],
      [4.566,.63,4.526,.646,cap]])
      quad(arc(a,r,h),arc(b,r,h),arc(b,R,H),arc(a,R,H),col);
    if(i%6===3) {
      const A=a+.006,B=b-.006;
      quad(arc(A,4.068,.192),arc(B,4.068,.192),arc(B,4.068,.51),arc(A,4.068,.51),0xb1a185);
      const petal=(t,r,h)=>arc((a+b)/2+Math.cos(t)*r/4.068,4.064-h,.35+Math.sin(t)*r);
      for(let j=0;j<16;j++){
        const v=j*TAU/16,w=(j+1)*TAU/16;
        tri(petal(v,j%2?.073:.133,0),petal(w,j%2?.133:.073,0),petal(0,0,.034),j%2?0xd1c3a7:0x998970);
      }
    }
  }
  surface(18);
  for(const site of seats) {
    const {p}=frame(site);
    for(const side of [-1,1]) for(let i=-2;i<=2;i++)
      ring(...p(.8*side,.46,i*.1),.012,.004,.009,0x927244,8);
  }
  surface(0);
}

function rimTooling() {
  surface(16);
  const rand=randomStream(184801);
  for(let i=0;i<36;i++) {
    const a=i*Math.PI/36-Math.PI/2;
    for(let j=0;j<20;j++){
      const t=a+(j+.5)*Math.PI/720,r=4.12+.11*rand();
      tri(arc(t-.00066,r,.827),arc(t+.00066,r,.827),
        arc(t+.0014,r+.13*rand()+.036,.827),tint(stone,.86+.27*rand()));
    }
  }
  surface(0);
}

function bench(site) {
  const {p,block}=frame(site);
  surface(17);
  for(let i=0;i<5;i++) block(0,.416,i*.1-.2,2,.044,.09,tint(0x906946,.92+.04*(i%3)));
  for(let i=0;i<3;i++) block(0,.56+i*.113,.22+i*.025,2,.096,.041,tint(0x805c3e,1+i*.055));
  surface(0);
  block(0,.214,0,1.64,.033,.033,iron);
  for(const end of [-.8,.8]) {
    // Cast cheek with two splayed feet, an open scroll and a curved arm.
    const bar=(v,h,V,H,w=.032)=>{
      const scale=.5*w/Math.hypot(V-v,H-h),a=(H-h)*scale,b=(v-V)*scale;
      const corners=[[v+a,h+b],[V+a,H+b],[V-a,H-b],[v-a,h-b]];
      const side=sign=>corners.map(([z,y])=>p(end+sign*.022,y,z));
      const l=side(-1),r=side(1);
      quad(...l,iron);quad(...r,iron);
      for(let k=0;k<4;k++) quad(l[k],r[k],r[(k+1)%4],l[(k+1)%4],iron);
    };
    for(const sign of [-1,1]) {
      const t=sign*.244;
      block(end,0,t,.085,.038,.098,iron);
      bar(t,.02,0,.234,.05);
      bar(0,.234,t,.4,.044);
    }
    block(end,.383,0,.06,.034,.54,iron);
    bar(.24,.4,.308,.902,.045);
    bar(-.17,.4,-.211,.598);
    bar(-.211,.598,-.149,.66);
    bar(-.149,.66,.26,.684,.043);
    for(let i=0;i<14;i++) {
      const scroll=n=>[.105+.086*Math.cos(n*TAU/14),.528+.086*Math.sin(n*TAU/14)];
      bar(...scroll(i),...scroll(i+1),.019);
    }
    for(let j=0;j<3;j++) block(end,.598+j*.113,.198+j*.025,.016,.016,.007,0xb09966);
  }
}

function stroke(p,x,y,X,Y,width,col) {
  const q=width*.5/Math.hypot(X-x,Y-y),a=(X-x)*q,b=(Y-y)*q;
  quad(p(x-b-a*.48,y+a-b*.48),p(X-b+a*.48,Y+a+b*.48),
       p(X+b+a*.48,Y-a+b*.48),p(x+b-a*.48,y-a-b*.48),col);
}
function capitals(p,text,u,h,size,col=0x433d30) {
  const k=size/9;
  const width=[...text].reduce((n,ch)=>n+(ch==='I'?4.5:ch===' '?4:8.5),-2.5);
  inscription(text,(x,y)=>p(u+x*k,h+y*k),col,width);
}

function obelisk() {
  const {p,block}=frame(memorial);
  const course=(h,r,H,R,col)=>{
    const corner=(i,r,h)=>p(i===0||i===3?-r:r,h,i<2?-r:r);
    for(let i=0;i<4;i++) {
      const j=(i+1)%4,a=corner(i,r,h),b=corner(j,r,h);
      if(R) quad(a,b,corner(j,R,H),corner(i,R,H),col);
      else tri(a,b,p(0,H,0),col);
    }
  };
  surface(16);
  block(0,-.03,0,.88,.14,.88,0x938772);
  course(.11,.44,.17,.38,stone);
  block(0,.17,0,.76,.102,.76,0xaa9b84);
  block(0,.272,0,.795,.042,.795,cap);
  course(.314,.3975,.377,.324,stone);
  course(.377,.324,1.455,.234,0xdacdb1);
  course(1.455,.234,1.65,0,0xbfb298);
  const face=(u,h,d=0)=>p(u,h,.324-(h-.377)*.09/1.078+d);
  carveShield((u,v,d)=>face(u*.00023,1.234+v*.00023,.00021*d+.001));
  surface(0);
  const cut=(u,h)=>face(u,h,.0017);
  // Ps. 103, 24. The date belongs to the stone, not the brass survey.
  capitals(cut,'QVAM MAGNIFICATA',0,.986,.034);
  capitals(cut,'SVNT OPERA TVA',0,.92,.034);
  capitals(cut,'DOMINE',0,.851,.042);
  capitals(cut,'OMNIA IN SAPIENTIA',0,.753,.034);
  capitals(cut,'FECISTI',0,.684,.039);
  for(const t of [-1,1]) stroke(cut,t*.024,.614,t*.122,.614,.0038,0x877248);
  quad(cut(-.012,.614),cut(0,.626),cut(.012,.614),cut(0,.602),0x877248);
  capitals(cut,'MDCCCXLVIII',0,.502,.036,0x695535);
}

function brass() {
  // The normal of the plaque leans back towards the reader. All bearings
  // use the actual world axes (north = −x, east = −z) and plan distances.
  const p=(u,v,d=0)=>point(u,.975+v*.46+d,-4.04-v);
  const edge=(u,v,U,V)=>quad(p(u,v),p(U,V),p(U,V,-.035),p(u,v,-.035),0x80603c);
  surface(16);
  box(...point(0,.82,-4.122),1.06,.077,.34,stone,yaw);
  surface(18);
  edge(-.574,-.246,.574,-.246);
  edge(.574,-.246,.574,.246);
  edge(.574,.246,-.574,.246);
  edge(-.574,.246,-.574,-.246);
  quad(p(-.574,-.246),p(.574,-.246),p(.574,.246),p(-.574,.246),0xc3a358);
  surface(0);
  const q=(u,v)=>p(u,v,.002),ink=0x403720;
  const rule=(a,b,x,z,w=.003)=>stroke(q,a,b,x,z,w,ink);
  for(const t of [-1,1]) {
    rule(-.553,t*.225,.553,t*.225);
    rule(t*.553,-.225,t*.553,.225);
    for(const j of [-1,1]) {
      const x=t*.534,z=j*.207;
      quad(q(x-.009,z),q(x,z+.009),q(x+.009,z),q(x,z-.009),0x786038);
    }
  }
  const bearing=(dx,dz,r)=>{
    const k=r/Math.hypot(dx,dz);
    return [-.303+k*(c*dx+s*dz),k*(s*dx-c*dz)];
  };
  const ray=(a,r)=>bearing(-Math.cos(a),-Math.sin(a),r);
  for(let i=0;i<48;i++) {
    const a=TAU*i/48;
    rule(...ray(a,.132),...ray(a+TAU/48,.132));
    rule(...ray(a,.132),...ray(a,i%3?.141:.15));
    if(i%6) continue;
    const tip=ray(a,i%12?.079:.127),l=ray(a-.45,.047),r=ray(a+.45,.047);
    tri(q(...l),q(...tip),q(-.303,0),ink);
    tri(q(...r),q(...tip),q(-.303,0),0x8e743f);
    if(!(i%12)) {
      // Palace and village now straddle north. Keep the N clear of both pointers.
      const [x,z]=ray(a,i?.177:.193);
      capitals(q,'NESW'[i/12],x,z-.016,.031,ink);
    }
  }
  rule(-.06,-.19,-.06,.19);
  const sites=[['WYSPA',-98,450],['PAŁAC',0,0],['WIEŚ',-687,-102]];
  for(const [i,[name,x,z]] of sites.entries()) {
    const dx=x-X,dz=z-Z,h=.115-i*.134;
    const [a,b]=bearing(dx,dz,.14),[u,v]=bearing(dx,dz,.171);
    tri(q(a-.004,b),q(a+.004,b),q(u,v),ink);
    capitals(q,name,.094,h,.04,ink);
    capitals(q,Math.round(Math.hypot(dx,dz)/10)*10+' M',.365,h,.04,ink);
  }
}

// Turned brass tube on a bolted cast-iron pedestal. The two trunnions
// carry a yoke above the azimuth collar. Positive length faces the house.
function buildTelescope() {
  const {x,y,z}=mount,{yaw,pitch}=bearing(0);
  const gold=0xbb924d,bright=0xe1c27a,black=0x26302d;
  const foot=y-1.56;
  surface(0);
  for(const [h,r,H,R,col] of [
    [0,.242,.046,.242,black],[.046,.239,.052,.155,0x525343],
    [.098,.155,.09,.097,black],[.188,.097,.91,.063,0x38423b],
    [1.098,.065,.13,.11,black],[1.228,.11,.035,.112,gold],
    [1.263,.108,.048,.086,black],[1.311,.086,.057,.084,bright]
  ]) ring(x,foot+h,z,r,H,R,col,16);
  for(let i=0;i<6;i++) {
    const a=i*TAU/6;
    ring(x+.198*Math.cos(a),foot+.049,z+.198*Math.sin(a),.018,.03,.018,0x645d49,6);
  }
  const right=[Math.cos(yaw),0,Math.sin(yaw)];
  const aim=[right[2]*Math.cos(pitch),Math.sin(pitch),-right[0]*Math.cos(pitch)];
  const up=[-right[2]*Math.sin(pitch),Math.cos(pitch),right[0]*Math.sin(pitch)];
  const p=(d,u,v)=>[x+d*aim[0]+u*right[0]+v*up[0],y+d*aim[1]+v*up[1],z+d*aim[2]+u*right[2]+v*up[2]];
  function turn(axis,start,end,r,R,col,n=20) {
    const at=(a,r,d)=>axis?p(r*Math.sin(a),d,r*Math.cos(a)):p(d,r*Math.cos(a),r*Math.sin(a));
    for(let i=0;i<n;i++) {
      const a=i*TAU/n,b=(i+1)*TAU/n;
      quad(at(a,r,start),at(b,r,start),at(b,R,end),at(a,R,end),tint(col,.9+.14*Math.cos(a*2)));
      tri(at(a,R,end),at(b,R,end),at(0,0,end),col);
      tri(at(a,r,start),at(b,r,start),at(0,0,start),col);
    }
  }
  for(const side of [-1,1]) {
    const u=side*.098;
    box(x+right[0]*u,y-.21,z+right[2]*u,.037,.216,.11,gold,yaw);
    turn(1,.074*side,.13*side,.056,.056,gold);
    turn(1,.13*side,.146*side,.044,.041,black,12);
    turn(1,.146*side,.157*side,.023,.019,bright,8);
  }
  box(x,y-.24,z,.24,.046,.11,bright,yaw);
  register([x,y-.67,z],1.14,()=>{
    surface(18);
    for(const a of [-1,1]) {
      for(let j=0;j<24;j++) {
        const t=j*TAU/24,h=.147*a;
        const tick=(r,w)=>p(r*Math.cos(t+w),h,r*Math.sin(t+w));
        const r=j%3?.035:.029;
        quad(tick(r,-.021),tick(.04,-.021),tick(.04,.021),tick(r,.021),bright);
      }
      turn(1,.158*a,.182*a,.017,.015,gold,12);
    }
    for(let j=0;j<12;j++){
      const t=j*TAU/12;
      const rib=(r,k,h)=>[x+r*Math.cos(t+k),foot+h,z+r*Math.sin(t+k)];
      for(const side of [-1,1])
        quad(rib(.097,side*.089,.191),rib(.104,0,.191),rib(.07,0,1.092),rib(.063,side*.089,1.092),0x465447);
    }
    for(let j=0;j<9;j++) turn(0,-.385+j*.012,-.382+j*.012,.058,.058,0x94703b,16);
    surface(0);
  });
  surface(18);
  for(const section of [
    [-.62,-.579,.034,.033,black],[-.579,-.532,.031,.031,bright],
    [-.532,-.42,.026,.036,gold],[-.422,-.394,.052,.052,black],
    [-.394,-.273,.049,.056,bright],[-.273,-.23,.064,.064,0x8d682e],
    [-.23,.5,.061,.077,gold],[.5,.56,.083,.085,bright],
    [.56,.664,.084,.09,gold],[.664,.687,.095,.095,bright],
    [-.622,-.62,.023,.023,0x182825],[.687,.689,.081,.081,0x192526],
    [.689,.69,.071,.071,0x365e61]
  ]) turn(0,...section);
  for(const d of [-.53,-.35,-.313,-.23,-.066,.066,.454,.494,.56,.627]) {
    const r=d<-.4?.036:d<-.24?.058:d<.25?.074:d<.55?.082:.092;
    turn(0,d,d+.012,r,r,0x83632e);
    turn(0,d+.012,d+.018,r+.001,r+.001,bright);
  }
  surface(0);
}

export function buildBelweder() {
  surface(16);
  terrace();
  compass();
  register([X,level,Z],5.32,fineStonework,rimTooling);
  seats.forEach(bench);
  brass();
  obelisk();
  buildTelescope();
  surface(0);
}
