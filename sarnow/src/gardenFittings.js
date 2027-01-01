// Coordinates are in the same survey frame as the garden walks. The map
// uses these centres too. Small removable items follow the citrus calendar.
import {box,quad,ring,tri,surface,TAU,tint,randomStream} from './mesh.js';
import {register} from './exteriorDetail.js';
import {trees,terrain} from './estate.js';
import {palaceFloor} from './palaceThresholds.js';
import {lift} from './gradeField.js';
import {gardenBenches} from './parkSeats.js';
import {lantern} from './illumination.js';

export const gardenFittings={
  exedrae:[[-45,144.5],[45,144.5]],trellis:[88,175.5],cross:[69,142],beech:[-78,130],
  seats:gardenBenches,forecourt:[0,308],
  lamps:[[-3.12,309.4],[3.12,309.4],[82.33,153.8],[85.67,153.8]]
};
const {sin,cos}=Math;
const stone=0xd4c3a5,edge=0xe6d9bd,base=0xa89576,oak=0x856243,iron=0x294941,
  sage=0x527364,gilt=0xb99b5c,cream=0xf3e4c4,blue=0x577792;
const block=(x,z,r)=>trees.push([x,z,r,'fixture']);

// A patch of rolled gravel follows the actual triangles of the meadow.
// The fine edging sinks into the turf at the outer lip of the landing.
function gravel(g,x,z,a,b,kerb=false) {
  const n=kerb?32:16,steps=kerb?5:2;
  let row;
  for(let i=0;i<=steps;i++){
    const next=[];
    for(let j=0;j<n;j++){
      const f=i/steps,t=j*TAU/n,u=x+a*f*cos(t),v=z+b*f*sin(t);
      next.push([u,g(u,v)+.046,v]);
    }
    if(i){
      surface(5);
      for(let j=0;j<n;j++){
        const k=(j+1)%n;
        if(i===1)tri(row[0],next[j],next[k],0xd8c5a5);
        else quad(row[j],next[j],next[k],row[k],0xd8c5a5);
      }
    }
    row=next;
  }
  if(!kerb)return;
  surface(16);
  const lip=row.map(([u,,v])=>{
    const p=x+(u-x)*1.052,q=z+(v-z)*1.052;
    return [p,g(p,q)+.058,q];
  });
  for(let j=0;j<n;j++){
    const k=(j+1)%n;
    if(Math.abs(row[j][0]+row[k][0]-2*x)<4.6)continue;
    quad(row[j],lip[j],lip[k],row[k],j%3?stone:base);
    const low=([u,y,v])=>[u,y-.22,v];
    quad(lip[j],lip[k],low(lip[k]),low(lip[j]),base);
  }
}

// The level seats and the courses of the arc make allowance for the
// survey displacement applied by both renderers after meshing.
function exedra(g,x,z) {
  const h=g(x,z)+lift(x,z)+.07,s=Math.sign(x);
  const point=(t,r,y)=>{
    const u=x+s*r*cos(t),v=z+r*sin(t);
    return [u,h+y-lift(u,v),v];
  };
  const n=16;
  surface(16);
  for(let i=0;i<2*n;i++){
    const a=i*Math.PI/n,b=(i+1)*Math.PI/n;
    tri(point(0,0,0),point(a,3.06,0),point(b,3.06,0),i%3?stone:0xccba9f);
    quad(point(a,3.06,0),point(b,3.06,0),point(b,3.38,0),point(a,3.38,0),edge);
    quad(point(a,3.38,0),point(b,3.38,0),point(b,3.38,-.31),point(a,3.38,-.31),base);
  }
  // A low wing at each end leaves the view between the two bays clear.
  for(let i=0;i<n;i++){
    const a=(i/n-.5)*2.82,b=((i+1)/n-.5)*2.82;
    const strip=(r,y,q,w,c)=>quad(point(a,r,y),point(b,r,y),point(b,q,w),point(a,q,w),c);
    surface(16);
    strip(2.28,0,2.28,.39,base);
    strip(2.28,.39,2.14,.39,stone);
    strip(2.14,.39,2.14,.497,edge);
    strip(2.14,.497,2.8,.497,i%3?edge:stone);
    strip(2.8,.497,2.8,.87,stone);
    strip(2.8,.87,3.05,.87,edge);
    // Individually clipped crowns, tapering at the two entrances.
    const height=1.19+.47*sin((i+.5)*Math.PI/n);
    surface(34);
    strip(3,-.24,3.13,height,0x48663b);
    strip(3.13,height,3.61,height+.035,tint(0x608248,.94+.08*cos(i*13)));
    strip(3.61,height+.035,3.77,-.26,0x415938);
    const [u,,v]=point((a+b)/2,2.94,0);
    block(u,v,1.01);
  }
  for(const t of [-1.41,1.41]){
    const [u,y,v]=point(t,2.5,0);
    surface(16);
    box(u,y,v,.85,.75,.32,stone,t*s);
    box(u,y+.75,v,.92,.09,.39,edge,t*s);
    surface(34);
    quad(point(t,3,-.24),point(t,3.13,1.24),point(t,3.61,1.27),point(t,3.77,-.26),0x4d6c3e);
  }
  register([x,h-lift(x,z),z],4,()=>{
    surface(16);
    for(let i=-7;i<=7;i++){
      const t=i*2.82/n;
      quad(point(t-.002,2.14,.5),point(t+.002,2.14,.5),point(t+.002,2.8,.5),point(t-.002,2.8,.5),base);
      quad(point(t-.002,2.796,.5),point(t+.002,2.796,.5),point(t+.002,2.796,.87),point(t-.002,2.796,.87),base);
    }
  });
}

function beechSeat(g,x,z){
  const h=g(x,z)+lift(x,z),n=14;
  const p=(i,r,y)=>{
    const a=i*TAU/n,u=x+r*cos(a),v=z+r*sin(a);
    return [u,h+y-lift(u,v),v];
  };
  surface(24);
  for(let i=0;i<n;i++){
    for(const r of [1.26,1.43,1.6]){
      const a=i+.012,b=i+.988;
      quad(p(a,r,.47),p(b,r,.47),p(b,r+.16,.47),p(a,r+.16,.47),i%3?0x957150:oak);
    }
    quad(p(i,1.76,.47),p(i+1,1.76,.47),p(i+1,1.76,.395),p(i,1.76,.395),oak);
    for(const y of [.63,.8])
      quad(p(i,1.26,y),p(i+1,1.26,y),p(i+1,1.24,y+.127),p(i,1.24,y+.127),oak);
    for(const r of [1.23,1.67]){
      const [u,y,v]=p(i,r,0),bottom=g(u,v)-.115;
      box(u,bottom,v,.079,y-bottom+(r<1.5?.96:.439),.085,0x5e452f,i*TAU/n);
    }
  }
  block(x,z,1.99);
}

// Bed each foot separately, keeping the slats horizontal on the slope.
function bench(g,x,z,a,paint=false){
  const y=g(x,z)+.048,h=y+lift(x,z);
  const local=(u,v)=>[x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a)];
  const plank=(u,v,b,w,t,d,c)=>{
    const [p,q]=local(u,v);
    box(p,h+b-lift(p,q),q,w,t,d,c,a);
  };
  surface(paint?0:24);
  for(const side of [-1,1]){
    const u=side*.9;
    for(const v of [-.198,.198]){
      const [p,q]=local(u,v),foot=g(p,q)-.22;
      box(p,foot,q,.089,h-lift(p,q)-foot+(v<0?.99:.392),.087,paint?iron:0x61422f,a);
    }
    plank(u,0,.35,.102,.068,.57,paint?iron:oak);
    plank(u,.18,.41,.061,.245,.064,paint?iron:oak);
    plank(u,0,.655,.103,.048,.59,paint?sage:oak);
  }
  for(let j=-1;j<=1;j++){
    plank(0,.169*j,.417,2.04,.045,.158,paint?sage:0x986e4d);
    plank(0,-.22,.74+j*.145,2.02,.114,.046,paint?sage:oak);
    const [u,v]=local(.78*j,0);
    block(u,v,.59);
  }
  register([x,y+.5,z],1.35,()=>{
    surface(0);
    for(const s of [-1,1])for(const j of [-1,0,1]){
      const [u,v]=local(.9*s,.169*j);
      ring(u,h+.463-lift(u,v),v,.014,.006,.013,paint?gilt:iron,5);
    }
  });
}

function lamp(x,z,y,tall){
  surface(16);
  if(tall){
    box(x,y-.32,z,.82,.55,.82,base);
    box(x,y+.23,z,.68,.82,.68,stone);
    box(x,y+1.05,z,.83,.103,.83,edge);
    block(x,z,.74);
    y+=1.153;
  }
  surface(0);
  ring(x,y,z,.19,.081,.14,iron,8);
  ring(x,y+.08,z,.078,.59,.051,iron,8);
  ring(x,y+.67,z,.072,.09,.175,gilt,8);
  box(x,y+.76,z,.42,.052,.42,iron);
  surface(2,lantern([x,y+1.036,z],.25));
  box(x,y+.812,z,.356,.45,.356,0xe4d7af);
  surface(0);
  for(const u of [-.18,.18])for(const v of [-.18,.18])
    box(x+u,y+.81,z+v,.031,.46,.031,iron);
  box(x,y+1.26,z,.47,.053,.47,iron);
  ring(x,y+1.313,z,.325,.15,.074,iron,4);
  ring(x,y+1.46,z,.069,.132,.014,gilt,7);
}

// A three-sided seat with an open lake front. Separate the creepers
// from the winter lattice so the fixed joinery survives the first frost.
function trellis(g,x,z) {
  const h=g(x,z)+lift(x,z),rnd=randomStream(188518);
  const p=(u,v,b)=>[x+u,h+b-lift(x+u,z+v),z+v];
  gravel(g,x,z,2.5,1.78);
  bench(g,x,z-.48,0,true);
  surface(0);
  // Mortised upright battens back the seat. Close the narrow gaps at
  // either end, leaving the full front of the arbour open to walkers.
  for(let i=-4;i<=4;i++){
    const u=i*.38;
    quad(p(u-.02,-.998,.2),p(u+.02,-.998,.2),p(u+.02,-.998,2.32),p(u-.02,-.998,2.32),iron);
  }
  for(const s of [-1,1]){
    surface(0);
    for(const f of [-1,1]){
      const u=x+1.85*s,v=z+f,b=g(u,v)-.15;
      box(u,b,v,.117,h-lift(u,v)+2.51-b,.117,iron);
      box(...p(s*1.85,f,2.42),.22,.106,.22,gilt);
      block(u,v,.38);
    }
    box(...p(s*1.85,0,2.31),.125,.131,2.56,iron);
    box(...p(0,s,2.31),4.16,.14,.098,iron);
    for(let i=0;i<6;i++){
      const y=i*.34+.37;
      box(...p(s*1.85,0,y),.046,.032,2,sage);
      box(...p(0,-1,y),3.7,.032,.046,sage);
    }
    block(x+1.85*s,z,.67);
    block(x+1.34*s,z-1,.47);
    for(let i=-2;i<=2;i++){
      const v=i*.35;
      quad(p(1.85*s,v-.02,.2),p(1.85*s,v+.02,.2),p(1.85*s,v+.02,2.32),p(1.85*s,v-.02,2.32),iron);
    }
    // Rose and honeysuckle trained across the two end screens.
    for(let i=0;i<24;i++){
      const t=i/23,u=s*(1.84+.09*sin(t*13)),v=.72*sin(12*t+s),b=.24+t*2.21;
      const a=p(u,v,b);
      surface(39);
      tri(p(u,v-.023,b),p(u,v+.023,b),p(s*(1.84+.09*sin(t*13+.56)),.72*sin(12*t+s+.522),b+.105),oak);
      surface(74);
      for(let j=0;j<3;j++){
        const d=j*2.4+i*.21;
        tri(a,p(u+.15*cos(d),v+.24*sin(d),b+.16),p(u+.22*cos(d+.8),v+.2*sin(d+.7),b+.06),tint(0x476c36,.78+.38*rnd()));
      }
      if(i%2===0)continue;
      surface(33,8+i%6);
      const col=s<0?0xce7d75:0xf7e1ac;
      for(let j=0;j<4;j++){
        const d=j*1.57,r=.085;
        tri(p(u+.06,v,b),p(u,v+r*cos(d),b+r*sin(d)),p(u,v-r*sin(d),b+r*cos(d)),col);
      }
    }
  }
  for(const u of [-.75,0,.75])block(x+u,z-1,.43);
  surface(0);
  for(let i=-6;i<=6;i++){
    const u=i*.3;
    quad(p(u-.035,-1.24,2.46),p(u+.035,-1.24,2.46),p(u+.035,1.24,2.46),p(u-.035,1.24,2.46),sage);
    quad(p(u+.035,-1.24,2.37),p(u+.035,-1.24,2.46),p(u+.035,1.24,2.46),p(u+.035,1.24,2.37),iron);
    if(Math.abs(i)<4)continue;
    surface(74);
    for(let j=0;j<7;j++){
      const v=j*.31-.93;
      tri(p(u-.22,v-.27,2.5),p(u+.2,v-.13,2.58),p(u,v+.36,2.49),tint(0x537e42,.79+.32*rnd()));
    }
    surface(0);
  }
}

// Keep the central four metres of the terrace open. Painted iron X-frames
// and removable canvas are stored in winter with the original table sets.
function terraceGroup(x,shade) {
  const h=palaceFloor,z=7.06;
  surface(102);
  for(const s of [-1,1]){
    const u=x+1.03*s,a=.71*s;
    const p=(b,y,v)=>[u+b*cos(a)-v*sin(a),h+y,z-.24+b*sin(a)+v*cos(a)];
    for(const f of [-1,1]){
      const e=f*.232;
      for(const d of [-1,1]){
        quad(p(e-.018,0,.22*d),p(e+.018,0,.22*d),p(e+.018,.45,-.22*d),p(e-.018,.45,-.22*d),iron);
        quad(p(e,0,.22*d-.019),p(e,0,.22*d+.019),p(e,.45,-.22*d+.019),p(e,.45,-.22*d-.019),iron);
      }
      quad(p(e-.018,.44,-.207),p(e+.018,.44,-.207),p(e+.018,.97,-.33),p(e-.018,.97,-.33),iron);
      box(...p(e,.21,0),.047,.044,.045,gilt,a);
    }
    box(...p(0,.446,0),.516,.031,.447,sage,a);
    for(let j=0;j<3;j++)box(...p(0,.642+j*.109,-.26-j*.026),.516,.082,.032,sage,a);
    trees.push([u,z-.24,.55,true]);
  }
  ring(x,h,z,.294,.071,.145,iron,8);
  ring(x,h+.071,z,.065,.61,.044,iron,7);
  ring(x,h+.68,z,.46,.044,.46,iron,14);
  ring(x,h+.724,z,.445,.016,.445,cream,14);
  trees.push([x,z,.7,true]);
  if(!shade)return;
  for(const side of [-1,1]){
    const u=x+side*1.82;
    box(u,h,5.58,.063,2.78,.063,iron);
    box(u,h,8.49,.063,2.34,.063,iron);
    for(const v of [5.58,8.49])trees.push([u,v,.33,true]);
  }
  for(let j=0;j<17;j++){
    const u=x-1.955+j*.23,col=j%2?blue:cream;
    const q=(d,t,sag=0)=>[u+d,h+2.784-.44*t-.079*sin(Math.PI*t)-sag,5.56+2.95*t];
    for(let i=0;i<3;i++)quad(q(0,i/3),q(.23,i/3),q(.23,(i+1)/3),q(0,(i+1)/3),col);
    quad(q(0,1),q(.23,1),q(.23,1,.133),q(0,1,.133),col);
    tri(q(0,1,.133),q(.23,1,.133),q(.115,1,.185),col);
  }
  for(const [v,b] of [[5.58,2.74],[8.49,2.295]])box(x,h+b,v,3.89,.047,.047,iron);
}

export function buildGardenFittings(g=terrain) {
  const {exedrae,trellis:arbour,cross,beech,seats,forecourt,lamps}=gardenFittings;
  for(const [x,z] of exedrae)exedra(g,x,z);
  for(const s of [-1,1]){
    terraceGroup(s*15.9,false);
    terraceGroup(s*25.2,true);
  }
  beechSeat(g,...beech);
  trellis(g,...arbour);
  for(const [i,[x,z]] of seats.entries()){
    // Ground and map share a flared gravel bay at each seat.
    bench(g,x,z,[-.09,-Math.PI/2,-.22,-.55][i],i>1);
  }
  const [x,z]=cross,y=g(x,z);
  surface(16);
  box(x,y-.17,z,.97,.39,.97,base);
  box(x,y+.22,z,.73,.5,.73,stone);
  box(x,y+.72,z,.82,.09,.82,edge);
  box(x,y+.81,z,.216,1.66,.225,stone);
  box(x,y+1.82,z,.239,.211,1.04,stone);
  block(x,z,.78);
  gravel(g,...forecourt,4.4,3.5,true);
  for(const [u,v] of lamps){
    const tall=v>300;
    lamp(u,v,tall?g(u,v)+.05:terrain(84,150)+.806,tall);
  }
  surface(0);
}
