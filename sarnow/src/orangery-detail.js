// Scheme B, Plate III. Public ranges only. Shared door survey, individual
// panes in the transparent pass, finer joinery deferred to nearby cells.
import {box,quad,tri,ring,hip,surface,tint,randomStream} from './mesh.js';
import {register} from './exteriorDetail.js';
import {houses,walls,doors,palm,perron,landingDepth,landingHalf,perronLevel} from './glassPlan.js';
import {buildGardenRooms,gardenCloseWork} from './glassRooms.js';
import {terrain} from './estate.js';

const iron=0x27453f,sage=0x698478,bronze=0x797256,gold=0xb99a5a;
const stone=0xd9cdb6,light=0xece5d2,base=0xb0a38c,ochre=0xe3c38a,slate=0x536260;
const signs=[-1,1];
// Local u follows the wall, v measures relief towards the viewer.
function wall(x,y,z,angle) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const p=(u,h,v)=>[x+v*c-u*s,y+h,z+v*s+u*c];
  const block=(u,h,v,w,l,d,col)=>box(...p(u,h,v),d,l,w,col,angle);
  function bar(a,b,r,v,col) {
    const dx=b[0]-a[0],dy=b[1]-a[1],k=r/(2*Math.hypot(dx,dy));
    const edge=([u,h],q)=>p(u+q*dy*k,h-q*dx*k,v);
    quad(edge(a,1),edge(b,1),edge(b,-1),edge(a,-1),col);
  }
  function fan(u,h,w,r,v,n) {
    const arc=i=>[u+w*Math.cos(Math.PI*i/n),h+r*Math.sin(Math.PI*i/n)];
    for(let i=0;i<n;i++) {
      bar(arc(i),arc(i+1),.092,v,iron);
      if(i) bar([u,h],arc(i),.044,v,sage);
    }
    block(u,h-.06,v,w*2+.11,.12,.11,iron);
  }
  return {p,block,bar,fan};
}

// Large limestone flags with broken joints. Only the centre advances
// beyond the urns. The short side flights meet the gallery promenade.
function gardenLanding(y) {
  const {x,z,flight,tread}=perron;
  const rand=randomStream(14736),half=flight/2;
  const p=(u,v,l,offset=0)=>[x+v,y+perronLevel(v,l)+offset,z+u];
  surface(16);
  // Bedding remains visible through the fine joints between flags.
  for(let row=0;row<4;row++) {
    const v=row*landingDepth/4,w=(row+1)*landingDepth/4;
    const h=landingHalf;
    quad(p(-h,v,3,-.009),p(-h,w,3,-.009),p(h,w,3,-.009),p(h,v,3,-.009),base);
    for(let a=-h;a<h-.01;) {
      const b=Math.min(h,a+(a===-h && row%2?.575:1.15));
      const stain=Math.abs((a+b)/2)>3.4 && row>1;
      const shade=tint(stain?0xc8bfab:0xd7d0c0,.96+.069*rand());
      quad(p(a+.004,v+.004,3),p(a+.004,w-.004,3),p(b-.004,w-.004,3),p(b-.004,v+.004,3),shade);
      a=b;
    }
  }
  // Front faces of the two low cheeks below the vase plinths.
  for(const sign of [-1,1]) {
    const edge=(u,h)=>p(sign*u,landingDepth,3,-h);
    quad(edge(half,0),edge(landingHalf,0),edge(landingHalf,.39),edge(half,.39),0xb9ae97);
    box(x+landingDepth,y+.339,z+sign*(half+landingHalf)/2,.07,.071,landingHalf-half,0xd3c9b7);
  }
  function flightStones(sign,start,end,count) {
    const point=(a,d,l,h=0)=>sign?p(sign*(landingHalf+d),a,l,h):p(a,landingDepth+d,l,h);
    for(let i=0;i<3;i++) {
      const level=3-i,outer=i*tread,inner=outer-tread;
      const at=(a,d,h=0)=>point(a,d,level,h);
      if(i) quad(at(start,inner,-.009),at(start,outer,-.009),at(end,outer,-.009),at(end,inner,-.009),base);
      for(let j=0;j<count;j++) {
        const a=start+(end-start)*j/count,b=start+(end-start)*(j+1)/count;
        const shade=tint(0xd9d1bf,.975+.05*rand());
        if(i) quad(at(a+.004,inner),at(a+.004,outer),at(b-.004,outer),at(b-.004,inner),shade);
        // Small chamfer and a recessed shadow beneath the worn nosing.
        const wear=!sign && Math.abs((a+b)/2)<1.4?.016:.009;
        const strip=(d,h,e,k,c)=>quad(at(a,d,h),at(b,d,h),at(b,e,k),at(a,e,k),c);
        strip(outer,0,outer+.016,-wear,0xe6ddca);
        strip(outer+.016,-wear,outer+.016,-.045,shade);
        strip(outer+.016,-.045,outer,-.05,0x968b78);
        strip(outer,-.05,outer,-.13,tint(shade,.84));
      }
      if(i) for(const a of [start,end])
        quad(at(a,inner),at(a,outer),point(a,outer,0,-.01),point(a,inner,0,-.01),base);
    }
  }
  flightStones(0,-half,half,6);
  for(const sign of [-1,1]) flightStones(sign,0,landingDepth,4);
}

// Seven arched lights per wing. The spandrels and reveals are built
// around the actual openings so that the fanlights read from indoors.
function lightBay(face,u,span,glass,rand) {
  const {p,bar,block,fan}=face,r=1.16,spring=4.46,sill=.84;
  const arc=(i,d=0,v=0)=>p(u+Math.cos(i*Math.PI/12)*(r+d),spring+Math.sin(i*Math.PI/12)*(r+d),v);
  if(glass) {
    for(let i=0;i<12;i++) tri(p(u,spring,0),arc(i),arc(i+1),0x99b9b6);
    for(let k=0;k<4;k++){
      const h=sill+(spring-sill)*k/4,H=sill+(spring-sill)*(k+1)/4;
      quad(p(u-r,h,0),p(u+r,h,0),p(u+r,H,0),p(u-r,H,0),tint(0x96b9b6,.93+.1*rand()));
    }
    return;
  }
  for(const k of signs) {
    const width=span/2-r;
    block(u+k*(r+width/2),sill,0,width,spring-sill,.42,ochre);
    block(u+k*(r+.08),sill,.191,.16,spring-sill,.105,light);
    block(u+k*(r+.08),spring-.11,.204,.32,.15,.16,stone);
    for(const v of [-.21,.21]){
      const a=p(u+k*span/2,spring,v),b=p(u+k*span/2,6.55,v);
      const end=k>0?0:12;
      tri(a,b,arc(end,0,v),ochre);
      for(let j=0;j<6;j++) tri(b,arc(end+k*j,0,v),arc(end+k*(j+1),0,v),ochre);
      tri(b,p(u,6.55,v),arc(6,0,v),ochre);
    }
  }
  for(let j=0;j<12;j++){
    quad(arc(j,0,-.21),arc(j+1,0,-.21),arc(j+1,0,.21),arc(j,0,.21),base);
    quad(arc(j,0,.224),arc(j+1,0,.224),arc(j+1,.16,.224),arc(j,.16,.224),j%2?stone:light);
  }
  fan(u,spring,r,r,.04,8);
  block(u,spring+r-.08,.246,.32,.42,.18,light);
  block(u,sill-.12,.19,2.85,.15,.35,light);
  for(let k=-1;k<=1;k++)bar([u+k*.58,sill],[u+k*.58,spring],.05,.025,iron);
  for(let i=1;i<4;i++){
    const h=sill+(spring-sill)*i/4;
    bar([u-r,h],[u+r,h],.052,.035,iron);
  }
  register(p(u,3,0),3.6,()=>{
    surface(0);
    for(const k of signs){
      block(u+k*r,sill,-.041,.075,spring-sill,.12,sage);
      block(u+k*.58,sill,-.032,.038,spring-sill,.064,sage);
      for(const h of [1.15,3.94])block(u+k*1.09,h,-.078,.105,.145,.077,bronze);
    }
    for(let j=0;j<12;j++)
      quad(arc(j,0,-.224),arc(j+1,0,-.224),arc(j+1,.09,-.224),arc(j,.09,-.224),stone);
  });
}

function portico(face,front,glass){
  const {p,block,bar,fan}=face;
  if(glass) {
    quad(p(-2,5.16,0),p(2,5.16,0),p(2,6.55,0),p(-2,6.55,0),0x97b5b0);
    return;
  }
  fan(0,5.16,1.74,1.28,.045,12);
  for(let j=0;j<12;j++){
    const arc=i=>[1.74*Math.cos(i*Math.PI/12),5.16+1.28*Math.sin(i*Math.PI/12)];
    const [a,h]=arc(j),[b,v]=arc(j+1);
    for(const t of [-.205,.205])
      quad(p(a,h,t),p(b,v,t),p(b,6.55,t),p(a,6.55,t),ochre);
  }
  // Shallow central fan over the entrance leaf.
  for(const k of signs) {
    block(k*1.87,.36,0,.26,6.19,.42,stone);
    block(k*2,.84,.18,.18,5.72,.2,light);
    for(const u of [2.46,7.47]) {
      const d=front?1.13:.32;
      block(k*u,-.12,d,.87,.48,.87,base);
      ring(...p(k*u,.36,d),.35,.42,.28,stone,10);
      ring(...p(k*u,.78,d),.28,5.86,.235,light,10);
      ring(...p(k*u,6.64,d),.24,.29,.4,stone,10);
      block(k*u,6.93,d,.79,.26,.79,light);
    }
  }
  const v=front?1.56:.72;
  block(0,7.12,v/2,16.4,.52,v+.16,stone);
  block(0,7.59,v/2,16.7,.21,v+.32,light);
  for(const d of [v,-.2])tri(p(-8.23,7.8,d),p(8.23,7.8,d),p(0,11.35,d),ochre);
  for(const k of signs) {
    quad(p(k*8.35,7.8,v),p(0,11.35,v),p(0,11.35,-6.5),p(k*8.35,7.8,-6.5),slate);
    bar([k*8.35,7.8],[0,11.35],.23,v+.04,light);
    bar([k*6.71,8.16],[0,10.98],.1,v+.04,stone);
  }
  bar([-6.71,8.16],[6.71,8.16],.1,v+.04,stone);
  // Gilt bend on a carved escutcheon.
  const shield=(u,h,d=.07)=>p(u,9.49+h,v+d);
  quad(shield(-.68,0),shield(.68,0),shield(.56,-.97),shield(-.56,-.97),light);
  tri(shield(-.56,-.97),shield(.56,-.97),shield(0,-1.37),light);
  quad(shield(-.65,-.1,.1),shield(-.43,0,.1),shield(.56,-.8,.1),shield(.45,-1,.1),gold);
  block(0,9.57,v+.07,1.17,.13,.14,gold);
}

function orangery(glass,rand) {
  const {x,z,w}=palm,y=terrain(x,z);
  for(const k of signs){
    const face=wall(x+k*w/2,y,z,k===1?0:Math.PI);
    const {block}=face;
    for(const side of signs){
      if(k===1){
        for(let j=0;j<7;j++)lightBay(face,side*(10+j*4),4,glass,rand);
        for(let j=0;j<2;j++)lightBay(face,side*(3.5+j*3),3,glass,rand);
      } else if(!glass) {
        block(side*19,.84,0,34,5.71,.42,ochre);
        for(let j=0;j<8;j++)block(side*(7+j*4),.84,.22,.56,5.71,.15,stone);
      }
    }
    portico(face,k===1,glass);
    if(glass)continue;
    block(0,6.55,0,72, .74,.42,ochre);
    block(0,6.55,.19,72,.15,.24,light);
    block(0,7.07,0,72.5,.28,.79,light);
    block(0,7.32,0,72.8,.12,.93,base);
    for(const u of [-35.75,-8,8,35.75]){
      block(u,0,.22,.58,6.95,.23,light);
      for(const h of [.1,.47,6.32,6.81])block(u,h,.24,.79,.21,.4,stone);
      if(Math.abs(u)>30)ring(...face.p(u,.12,.53),.081,7.26,.081,iron,7);
    }
    for(const [distance,a] of [[36,1.1],[8,1.7]]){
      const end=wall(x,y,z+distance*k,k*Math.PI/2);
      for(const s of signs) {
        const t=(w/2-a)/2;
        end.block(s*(a+t),.84,0,2*t,6.51,.32,distance===36?ochre:light);
        end.block(s*(a+.11),.38,0,.21,3.29,.47,stone);
      }
      end.block(0,3.6,0,a*2,3.75,.32,light);
      end.block(0,3.62,.18,a*2+.68,.18,.31,stone);
      end.block(0,7.09,0,w+.7,.28,.73,light);
    }
  }
  if(glass)return;
  hip(x,y+7.35,z,w+.95,72.94,2.85,.24,62,slate);
  box(x,y+7.3,z,w,.12,72,light);
  box(x,y+10.16,z,.32,.15,62.3,iron);
  const bridge=perron.x-x-w/2;
  if(bridge>0)box(perron.x-bridge/2,y,z,bridge,.36,9.2,stone);
  gardenLanding(y);
}

// Three independent east–west barrel vaults. The centre flanks form the
// internal partitions as well as closing the gap above the lower wings.
function winterHouse(s,glass,rand) {
  const {x,z,w,d}=s,main=s.key==='palm',y=terrain(x,z);
  const radius=w/2,eave=main?7.35:5.4,crown=main?17.1:10.8;
  const n=main?28:18,m=main?10:8;
  const arc=(i,t,h=0)=>{
    const a=i*Math.PI/n;
    return [x+(radius+h)*Math.cos(a),y+eave+(crown-eave+h)*Math.sin(a),z+t];
  };
  for(let j=0;j<n;j++) {
    for(const k of signs) {
      const end=k*d/2;
      const basePoint=i=>[arc(i,end)[0],y+eave,z+end];
      if(glass){
        const a=basePoint(j),b=basePoint(j+1);
        if(j>0)tri(a,arc(j,end),arc(j+1,end),0x9ebcb8);
        if(j<n-1)tri(a,arc(j+1,end),b,0x98b4b1);
      } else {
        const {bar}=wall(x,y,z+end,k*Math.PI/2);
        const v=-k*radius*Math.cos(j*Math.PI/n),h=arc(j,end)[1]-y;
        if(j)bar([v,eave],[v,h],j%3?.049:.11,.03,iron);
        for(const l of [.25,.5,.75,1]){
          const point=i=>[-k*radius*Math.cos(i*Math.PI/n),eave+l*(crown-eave)*Math.sin(i*Math.PI/n)];
          bar(point(j),point(j+1),l===1?.15:.054,.032,sage);
        }
      }
    }
    if(glass){
      for(let i=0;i<m;i++){
        const a=d*(i/m-.5),b=d*((i+1)/m-.5);
        quad(arc(j,a),arc(j+1,a),arc(j+1,b),arc(j,b),tint(0x96b5b6,.945+.1*rand()));
      }
    } else {
      for(let i=0;i<=m;i++){
        const v=d*(i/m-.5);
        quad(arc(j,v-.058,.034),arc(j,v+.058,.034),arc(j+1,v+.058,.034),arc(j+1,v-.058,.034),iron);
        // Deep ribs remain visible looking up through the glass.
        quad(arc(j,v,.035),arc(j+1,v,.035),arc(j+1,v,-.19),arc(j,v,-.19),iron);
      }
      quad(arc(j-.024,-d/2,.021),arc(j-.024,d/2,.021),arc(j+.024,d/2,.021),arc(j+.024,-d/2,.021),sage);
    }
  }
  for(const b of walls)if(b.site===s){
    const span=Math.max(b.w,b.d),alongX=b.w>b.d;
    const p=(u,h)=>[b.x+(alongX?u:0),y+h,b.z+(alongX?0:u)];
    const count=Math.ceil(span/1.1);
    for(let i=0;i<count;i++){
      const a=span*(i/count-.5),v=span*((i+1)/count-.5);
      if(glass)quad(p(a,.84),p(v,.84),p(v,eave),p(a,eave),tint(0x93b5b3,.95+.09*rand()));
      else {
        const d=i%2?.061:.126;
        box(...p(a,.84),d,eave-.84,d,iron);
        if(!i)box(...p(span/2,.84),.126,eave-.84,.126,iron);
      }
    }
    if(!glass){
      const face=wall(b.x,y,b.z,alongX?Math.PI/2:0);
      for(let h=1.68;h<eave;h+=.84)face.bar([-span/2,h],[span/2,h],.058,.018,sage);
    }
  }
  for(const b of doors)if(b.site===s) {
    const head=main&&!b.inside?5.16:3.6,a=b.opening/2;
    const f=wall(b.x,y,b.z,b.axis==='z'?b.side*Math.PI/2:b.side===1?0:Math.PI);
    const {p,block,bar}=f;
    if(glass){
      quad(p(-a,head,0),p(a,head,0),p(a,eave,0),p(-a,eave,0),0x98b9b4);
      if(b.inside)for(const k of signs)quad(p(a*k,.88,0),p(a*k,.88,-a),p(a*k,head-.12,-a),p(a*k,head-.12,0),0x98b9b4);
      continue;
    }
    block(0,head,.02,2*a+.44,.133,.34,iron);
    for(const k of signs){
      block(k*(a+.06),.35,0,.155,eave-.35,.22,iron);
      block(k*(a+.06),.38,0,.26,.42,.31,sage);
      bar([k*(a+.29),head+.11],[0,head+1.29],.13,.12,iron);
      bar([k*a,head+.11],[0,head+1.07],.047,.135,bronze);
    }
    block(0,head,0,.088,eave-head,.088,sage);
  }
  if(glass)return;
  for(const k of signs){
    box(x,y+eave-.12,z+k*d/2,w+.26,.2,.27,iron);
    box(x+k*radius,y+eave-.12,z,.26,.2,d+.2,iron);
    box(x+k*radius,y+eave-.21,z,.29,.09,d+.18,bronze);
    for(const side of signs)box(x+k*radius,y+.21,z+side*d/2,.28,eave-.21,.28,iron);
  }
  if(!main)return;
  // Continuous roof monitor, weather cap and the two brass finials.
  box(x,y+16.84,z,6.18,.21,15.7,iron);
  box(x,y+17.05,z,5.9,.91,15.45,0x93aca2);
  for(const k of signs){
    for(let i=-7;i<=7;i++)box(x+2.96*k,y+17.03,z+i,.094,.97,.082,iron);
    for(let i=-3;i<=3;i++)box(x+i,y+17.03,z+7.73*k,.08,.98,.086,iron);
    ring(x,y+18.46,z+k*6.9,.072,.92,.031,bronze,6);
    ring(x,y+19.19,z+k*6.9,.143,.16,.04,gold,7);
  }
  hip(x,y+17.93,z,6.48,16.11,.57,4.87,14.5,sage);
}

function publicRanges(glass){
  const rand=randomStream(189523);
  surface(glass?22:0);
  orangery(glass,rand);
  surface(glass?22:0);
  for(const s of houses)if(['palm','warm','cool'].includes(s.key))winterHouse(s,glass,rand);
  if(glass)for(const b of doors)if(b.site===palm&&b.inside){
    const a=b.opening/2,y=terrain(palm.x,palm.z);
    for(const k of signs) {
      const p=(v,h)=>[b.x+k*a,y+h,b.z-v*b.side];
      quad(p(0,.88),p(a,.88),p(a,3.48),p(0,3.48),0x92b5b0);
    }
  }
}
export function buildGlass(){
  publicRanges(true);
}

export function buildOrangery(){
  publicRanges(false);
  surface(0);
  buildGardenRooms(terrain);
  gardenCloseWork(terrain);
}
