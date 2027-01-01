import {featherMap} from './animalTextures.js';

// Measurements in metres. The articulated meshes use one body length as
// their unit, with +x to the right, +y up and +z towards the bill.
//                   trunk, span, half breadth, half depth, head radius, leg
const mallard=[.45,.93,.205,.176,.143,.13], goose=[.662,1.68,.218,.198,.118,.185];
const proportions={
  pigeon:[.238,.68,.21,.195,.152,.153],
  sparrow:[.098,.23,.196,.185,.187,.198],
  wagtail:[.108,.29,.155,.151,.157,.236],
  thrush:[.155,.364,.184,.186,.161,.23],
  pheasant:[.35,.81,.193,.196,.122,.251],
  coot:[.347,.73,.226,.204,.15,.156],
  heron:[.55,1.83,.156,.158,.105,.56],
  kingfisher:[.12,.258,.184,.171,.215,.113],

  drake:mallard,hen:mallard,duckling:[.12,.23,.243,.205,.2,.12],
  goose,grey:goose,wild:goose,swan:[1.045,2.34,.235,.208,.089,.164],
  blackbird:[.144,.37,.174,.178,.162,.226],crow:[.288,.94,.17,.17,.148,.205],
  rook:[.302,.965,.168,.167,.135,.195],jackdaw:[.222,.706,.177,.182,.147,.187],
  buzzard:[.366,1.32,.204,.185,.14,.2],stork:[.586,2.12,.176,.163,.092,.55],
  swallow:[.109,.34,.156,.145,.15,.135]
};
// Breast, back, head, wing coverts, primaries, inner wing, bill, feet.
const plumage={
  pigeon:[0xa79194,0x788692,0x485d62,0x949fab,0x353944,0xe8e9df,0x453e3a,0xd76050],
  sparrow:[0xd5c8ad,0x875f3d,0x775235,0x97623a,0x442e24,0xe8d5ae,0x39312a,0x906547],
  wagtail:[0xf3f0df,0x8a9097,0x262732,0x383a40,0x1c1c21,0xfffff0,0x1e2024,0x332c28],
  thrush:[0xdaba87,0x805737,0x876044,0x785737,0x4a392a,0xd8b778,0xb98748,0xa87250],
  pheasant:[0xaf5123,0x885329,0x155549,0xa98a67,0x735138,0xe7c07d,0xd3b578,0xa58761],
  coot:[0x414349,0x34353a,0x1b1d22,0x393a40,0x25262a,0x48474a,0xfffef3,0x748263],
  heron:[0xd2d6dc,0x828e98,0xe7e6e0,0x8c99a7,0x2c3540,0xb9c4ca,0xe3ac49,0x90784f],
  kingfisher:[0xe68123,0x15b1cf,0x147796,0x146690,0x154862,0x66d8e9,0x2d2727,0xc9401d],

  drake:[0x814432,0xa89e90,0x135744,0x99978f,0x413e3d,0x293f87,0xe7b640,0xe07628],
  hen:[0xaf8355,0x725038,0x936945,0x89623e,0x503c33,0x304688,0xb97133,0xd47529],
  duckling:[0xf2cc77,0x735030,0xe7b957,0x77532f,0x594136,0xb08144,0x5d412b,0x8c6036],
  swan:[0xf8f4e9,0xe3ded3,0xfffaee,0xfffcf4,0xe2e0da,0xeeeae4,0xed742f,0x353230],
  goose:[0xf8f5ec,0xe6e2da,0xfbf8ed,0xf3f1e8,0xd7d6d4,0xe1ddd3,0xf89737,0xe68a3d],
  grey:[0xd8d0bd,0x81796f,0x877f73,0x847a6e,0x554f47,0xa29b89,0xf39338,0xe88c40],
  wild:[0xb2a594,0x675f54,0x887b68,0x827869,0x3a3731,0xada696,0xe88956,0xd47c54],
  blackbird:[0x272829,0x1c2024,0x171a1c,0x343434,0x212226,0x302e2e,0xf6aa26,0x4c3428],
  crow:[0x303238,0x202125,0x16191c,0x2b303b,0x141721,0x3c414b,0x27262a,0x29252a],
  rook:[0x2b2930,0x24252c,0x20222a,0x303342,0x191921,0x22232b,0x999586,0x383339],
  jackdaw:[0x373942,0x292a31,0x69696b,0x373942,0x1b1b21,0x25252e,0x27272a,0x3b3941],
  buzzard:[0xb69c76,0x6f5037,0x6b4c36,0x856445,0x322920,0xe1cda4,0x4a382a,0xc08a34],
  stork:[0xf2eee1,0xfaf6e9,0xfffcf3,0xf8f6ef,0x191c22,0x22232a,0xc84922,0xaf4128],
  swallow:[0xf1dab4,0x1f3346,0x152236,0x233c57,0x182535,0x324a61,0x36322d,0x292326]
};
const ink=0x17151a, pearl=0xf3eee0;
const cache=new Map();

// Store shared vertices once. Every visible bird only transforms the
// indexed points, without creating arrays for individual triangles.
function model(kind,lod) {
  const [length,span,w,h,r,leg]=proportions[kind];
  const [breast,back,head,wing,tips,bar,bill,foot]=plumage[kind];
  const near=lod===0,far=lod===2,swan=kind==='swan',drake=kind==='drake';
  const stork=kind==='stork'||kind==='heron',soarer=stork || kind==='buzzard';
  const long=stork||swan||proportions[kind]===goose;
  const small=['wagtail','thrush','sparrow','pigeon','kingfisher','pheasant'].includes(kind)||kind==='rook'||kind==='jackdaw'||kind==='buzzard'||kind==='blackbird'||kind==='crow'||kind==='swallow';
  const fork=kind==='swallow', chick=kind==='duckling';
  const points=[],faces=[];
  const vertex=(x,y,z,X=0,Y=0,Z=0)=>{points.push(x,y,z,X,Y,Z);return points.length/6-1;};
  const tri=(a,b,c,col)=>faces.push(a*3,b*3,c*3,col);
  const quad=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col);};
  // Join successive cross sections of a breast, skull, or bill.
  function spindle(stations,n,colour) {
    let prev;
    for(let j=0;j<stations.length;j++) {
      const [z,y,rx,ry]=stations[j];
      const ring=[];
      for(let i=0;i<(rx?n:1);i++) {
        const a=i*2*Math.PI/n;
        ring.push(vertex(rx*Math.sin(a),y+ry*Math.cos(a),z));
      }
      if(prev) for(let i=0;i<n;i++) {
        const k=(i+1)%n,c=colour(j,Math.cos((i+.5)*2*Math.PI/n));
        if(prev.length===1) tri(prev[0],ring[i],ring[k],c);
        else if(!rx) tri(prev[i],ring[0],prev[k],c);
        else quad(prev[i],ring[i],ring[k],prev[k],c);
      }
      prev=ring;
    }
  }

  const tail=drake?0x23252a:small?tips:kind==='wild'||kind==='grey'?pearl:back;
  const rump=drake?0xc6c4b9:back;
  const tailLift=soarer?-.024:small?-.21:.15;
  spindle(far?[[-.56,tailLift,0,0],[0,0,w,h],[.5,.04,0,0]]:
    near?[[-.53,tailLift,0,0],[-.41,.072,.43*w,.42*h],[-.27,.03,.8*w,.75*h],
      [-.06,.008,w,h],[.142,.004,.99*w,1.04*h],[.311,.019,.828*w,.94*h],
      [.423,.045,.53*w,.68*h],[.473,.078,0,0]]:
    [[-.54,tailLift,0,0],[-.08,.012,w,h],[.25,.02,.95*w,h],[.48,.07,0,0]],
    near?9:far?4:6,(j,top)=>top>.27?back:drake&&j<(near?5:far?2:3)?rump:breast);
  const tailEnd=kind==='pheasant'?-1.74:kind==='wagtail'?-1.18:kind==='kingfisher'?-.55:small?(fork?-.96:-.91):-.575;
  const root=vertex(0,.025,-.24),notch=vertex(0,tailLift,fork?-.56:tailEnd-.023);
  for(const side of [-1,1]) {
    const edge=vertex(side*(soarer?.214:fork?.123:.089),tailLift,tailEnd);
    tri(root,edge,notch,tail);
    if(!far) {
      tri(root,edge,vertex(side*.126,small?-.087:.091,-.355),tail);
      if(drake) tri(vertex(side*.02,.14,-.46),vertex(side*.03,.21,-.485),vertex(side*.012,.20,-.449),ink);
    }
  }
  if(stork) for(const s of [-1,1]) {
    const hip=vertex(.068*s,-.094,-.18),toe=vertex(.074*s,-.096,-1.395);
    const a=vertex(.073*s,-.112,-.76),b=vertex(.077*s,-.083,-.76);
    if(near) {tri(hip,a,b,foot);tri(a,toe,b,foot);}
    else tri(hip,vertex(.067*s,-.13,-.18),toe,foot);
  }
  const trunk=points.length/6;

  // The folded wing is a curved shield. Its primary feathers fan out
  // beyond the wrist as the arm unfolds, with a separate outer stroke.
  const radius=span/(2*length);
  for(const s of [-1,1]) {
    const p=(x,y,z,u,v,t)=>vertex(s*x*w,y*h,z,s*radius*u,v,t);
    const shoulder=p(.56,.62,.185,.075,.075,.23),elbow=p(.47,.94,-.04,.36,.116,.195);
    const wrist=p(.54,swan?1.34:.98,-.29,.62,.09,fork?.22:.17);
    const tip=p(.33,swan?1.32:.81,-.5,1,0,fork?-.276:soarer?.09:small?-.026:-.04);
    const breastTip=p(.98,.43,.2,.084,.06,-.113);
    const joint=p(1.034,.29,-.071,.31,.097,-.103);
    const outer=p(.826,.48,-.254,.61,.089,soarer?-.19:-.068);
    const point=p(.907,-.05,-.194,.42,.028,soarer?-.39:-.314);
    const vane=p(.628,.264,-.36,.71,.029,fork?-.151:soarer?-.37:-.252);
    // Broad slotted primaries and a deep inner wing on the circling birds.
    if(soarer && !far) {
      for(let i=0;i<5;i++) {
        const spread=i*.089;
        const finger=p(.32+i*.074,.81-i*.06,-.522+i*.021,
          .956+.05*Math.sin(i*.89),.04+.017*i,.132-spread);
        tri(p(.54,.84,-.31,.719,.07,.166-spread),
          p(.62,.65,-.28,.741,.07,.036-spread),finger,tips);
      }
    }
    if(far) {
      tri(shoulder,wrist,point,wing);
      tri(wrist,tip,point,tips);
      continue;
    }
    quad(shoulder,elbow,joint,breastTip,wing);
    quad(elbow,wrist,outer,joint,wing);
    quad(joint,outer,vane,point,bar);
    tri(breastTip,joint,point,wing);
    tri(outer,wrist,tip,tips);
    tri(outer,tip,vane,tips);
    if(!near) continue;
    // Mallards have two pale bands bracketing the blue speculum.
    if(drake||kind==='hen') {
      quad(p(1.05,.318,-.085,.308,.11,-.105),p(.842,.492,-.25,.614,.097,-.068),
        p(.822,.465,-.266,.634,.09,-.098),p(1.045,.262,-.096,.321,.1,-.14),pearl);
      quad(p(.934,-.024,-.189,.406,.046,-.29),p(.669,.292,-.347,.705,.047,-.264),
        p(.624,.256,-.37,.725,.036,-.312),p(.921,-.057,-.204,.419,.041,-.322),pearl);
    }
    if(!soarer) for(let i=0;i<(fork?2:6);i++) {
      const t=i/6;
      const feather=p(.31+.385*t,.81-.34*t+(swan?.51-.21*t:0),-.522+.132*t,
        1-.264*t,-.009,fork?-.293+.2*t:-.074-.211*Math.sin(t*1.58));
      tri(p(.55+.22*t,.865-.221*t,-.27,.6,.097,.075),
          p(.578+.27*t,.706-.249*t,-.272,.65,.095,-.06),feather,i%2?tips:bar);
    }
    for(let j=0;j<5;j++) {
      const t=j*.044;
      tri(p(.992-1.16*t,.56+t,.045-t,.21+t,.118,.129),
          p(1.038-.82*t,.44+t,.03-t,.244+t,.121,.125),
          p(1.012-1.24*t,.335+t,-.071-t,.25+t,.11,-.044),j%2?wing:back);
    }
  }
  const wings=points.length/6;
  const neckR=stork?.05:swan?.048:long?.071:small?.104:chick?.128:.11;
  const neckH=swan?.795:long?.581:chick?.366:small?.255:.347;
  const neckZ=swan?.532:long?.47:small?.355:.402;
  const neckSegments=far?(long?2:1):near?(long?12:5):long?5:2;
  const sides=near?8:far?2:4;
  for(let j=0;j<=neckSegments;j++) {
    const t=j/neckSegments;
    const radius=neckR*(1+.55*(1-t)**4+.31*t**6);
    for(let i=0;i<sides;i++) {
      const angle=(i+(far?.218:.25))*Math.PI*2/sides;
      const k=vertex(radius*Math.cos(angle),radius*Math.sin(angle),t);
      if(!j || (far && i===1)) continue;
      const next=i+1===sides?k+1-sides:k+1;
      const colour=drake?(t<.35?breast:t<=.5?pearl:head):fork?0x9c492f:head;
      quad(k-sides,next-sides,next,k,colour);
    }
  }
  const neck=points.length/6;
  // Local head coordinates are relative to the end of the neck.
  spindle(near?[[-r,0,0,0],[-.67*r,.08*r,.719*r,.726*r],[0,.06*r,.887*r,.923*r],
    [.58*r,-.018*r,.75*r,.76*r],[.9*r,-.174*r,.42*r,.516*r],[r,-.185*r,0,0]]:
    [[-1.3*r,-.27*r,0,0],[0,0,r,r],[1.12*r,-.14*r,0,0]],near?8:far?3:5,()=>head);
  const reach=kind==='kingfisher'?2.58:stork?4.36:small?(kind==='crow'?1.98:1.74):swan?2.31:long?1.98:chick?1.42:1.84;
  const width=stork?.193:small?.24:long?.368:.402,thick=small?.21:long?.324:.162;
  if(far) tri(vertex(0,-.41*r,reach*r),vertex(-.24*r,-.49*r,.46*r),vertex(.24*r,.14*r,.48*r),bill);
  else spindle(near?[[.47*r,-.213*r,.42*r,.348*r],[.95*r,-.225*r,width*r,thick*r],
      [(reach-.17)*r,-.396*r,width*r*(small?.22:.897),.51*thick*r],[reach*r,-.41*r,0,0]]:
    [[.652*r,-.207*r,.43*r,.35*r],[reach*r,-.412*r,0,0]],
    near?6:4,(j,top)=>near&&swan&&j!==2?ink:top>0||small||chick?bill:0x935129);
  if(near) for(const s of [-1,1]) {
    const p=(x,y,z)=>vertex(x*r*s,y*r,z*r);
    if(swan) {
      quad(p(.89,.218,.21),p(.65,.376,.756),p(.44,-.137,1.03),p(.81,-.16,.42),ink);
      tri(p(.794,.095,.496),p(.495,.48,.864),p(.434,-.006,1.196),ink);
    }
    if(chick||kind==='hen') {
      tri(p(.49,.132,-.842),p(.911,.287,.015),p(.844,.273,.385),0x38281c);
      tri(p(.56,-.191,-.742),p(.923,-.087,.01),p(.825,-.099,.369),0xf1cf89);
    }
    // Slightly convex eye, iris and a pinpoint catchlight.
    const rim=p(.931,.139,.269);
    for(let i=0;i<7;i++) {
      const iris=(a,k)=>p(.855-.385*k*Math.cos(a),.139+k*Math.sin(a),.269+k*Math.cos(a));
      const a=i*2*Math.PI/7,b=(i+1)*2*Math.PI/7;
      tri(rim,iris(a,.135),iris(b,.135),ink);
      if(kind==='blackbird'||drake) quad(iris(a,.135),iris(b,.135),iris(b,.171),iris(a,.171),kind==='blackbird'?bill:0x9f773a);
    }
    tri(p(.936,.181,.274),p(.939,.148,.283),p(.933,.174,.315),pearl);
    if(!small) tri(p(width*.99,-.19,1.041),p(width*.965,-.193,1.218),p(width*1.01,-.247,1.095),ink);
  }
  if(near&&swan) spindle([[.49*r,.15*r,0,0],[.935*r,.23*r,.303*r,.302*r],
    [1.28*r,.033*r,0,0]],6,()=>ink);
  const skull=points.length/6;
  const beforeFeet=faces.length;
  if(!far) for(const side of [-1,1]) {
    const x=side*w*.447;
    const joint=vertex(x,.48*leg,-.127),heel=vertex(x,.012,-.011),hip=vertex(x,leg+h*.61,-.07);
    for(const sign of [-1,1]) {
      const k=vertex(x+sign*.024,.47*leg,-.136);
      tri(hip,k,joint,foot);
      tri(joint,k,heel,foot);
      if(near) {
        const edge=vertex(x+sign*.016,.011,-.021);
        tri(heel,edge,k,foot);
        tri(edge,heel,vertex(x+sign*.054,0,.117),foot);
        if(small) tri(heel,vertex(x+sign*.014,.006,-.018),vertex(x,.002,-.079),foot);
        else tri(heel,vertex(x+sign*.054,0,.117),vertex(x,0,.148),foot);
      }
    }
  }
  return {map:far?null:featherMap(points,trunk,wings,neck,kind),points:new Float32Array(points),faces:new Uint32Array(faces),out:new Float64Array(points.length/2),
    trunk,wings,neck,skull,beforeFeet,length,neckH,neckZ,small,long,swan,h,leg,sides,neckSegments};
}

// Local neck centreline: a double bend at rest, extended in flight,
// hooked towards the feathers when preening and down to the water to feed.
const mix=(a,b,t)=>a+(b-a)*t;
export function paintBird(b,lod,tri) {
  let levels=cache.get(b.kind);
  if(!levels) cache.set(b.kind,levels=[]);
  const m=levels[lod]??=model(b.kind,lod);
  const {points:p,faces,out:v,trunk,wings,neck,skull,beforeFeet,length,neckH,neckZ,
    small,long,swan,h,leg,sides,neckSegments}=m;
  const {x,y,z,yaw=0,pitch=0,bank=0,flight=0,flap=0,dip=0,preen=0,turn=0,stand=0,scale=1,step=0}=b;
  const size=length*scale,a=Math.cos(yaw)*size,d=Math.sin(yaw)*size;
  const cp=Math.cos(pitch),sp=Math.sin(pitch),cb=Math.cos(bank),sb=Math.sin(bank);
  // Orthonormal right, up and forward vectors, banked about the flight path.
  const rx=a*cb+d*sp*sb,ry=-size*sb*cp,rz=d*cb-a*sp*sb;
  const ux=a*sb-d*sp*cb,uy=size*cb*cp,uz=d*sb+a*sp*cb;
  const fx=d*cp,fy=size*sp,fz=-a*cp;
  const centre=mix(.063,h+leg,stand)*(1-flight);
  function put(i,u,t,q) {
    const k=i*3;
    v[k]=x+u*rx+t*ux+q*fx;
    v[k+1]=y+u*ry+t*uy+q*fy;
    v[k+2]=z+u*rz+t*uz+q*fz;
  }
  for(let i=0,end=flight?trunk:wings;i<end;i++) put(i,p[i*6],p[i*6+1]+centre,p[i*6+2]);
  if(flight) {
    const wide=b.kind==='stork'||b.kind==='buzzard';
    const arm=(wide?.51:small?1.03:.774)*Math.sin(flap)+.138;
    const hand=(wide?.68:small?1.17:.96)*Math.sin(flap-.44)+.066;
    const wrist=.62*proportions[b.kind][1]/(2*length);
    const innerX=Math.cos(arm),innerY=Math.sin(arm),outerX=Math.cos(hand),outerY=Math.sin(hand);
    for(let i=trunk;i<wings;i++) {
      const k=i*6;
      const reach=Math.abs(p[k+3]),u=Math.min(wrist,reach),t=reach-u;
      put(i,mix(p[k],Math.sign(p[k+3])*(u*innerX+t*outerX),flight),
        centre+mix(p[k+1],p[k+4]+u*innerY+t*outerY,flight),mix(p[k+2],p[k+5],flight));
    }
  }
  const grooming=preen*(1-flight),feeding=dip*(1-flight)*(1-grooming);
  // The side of the body stays fixed through a preening bout, even
  // when the idle head-turn oscillation crosses zero.
  const side=b.side<0?-1:1;
  const reach=mix(mix(mix(neckZ,swan?.895:long?.733:.567,feeding),.056,grooming),
    b.kind==='stork'?1.19:swan?1.042:long?.864:small?.413:.57,flight);
  const lift=mix(mix(mix(neckH,.042-centre,feeding),small?.244:.338,grooming),.149,flight);
  const bend=(swan?.097:long?.035:.009)*(1-feeding)*(1-flight);
  const arch=((swan?.31:long?.18:.09)*feeding+(swan?.34:long?.206:.087)*grooming);
  const lean=.163*side*grooming;
  const pivot=.251,base=.058;
  for(let j=0;j<=neckSegments;j++) {
    const t=j/neckSegments,u=Math.PI*t,v=2*u;
    const q=mix(pivot,reach,t)+bend*Math.sin(v)+grooming*.167*Math.sin(u);
    const y0=mix(base,lift,t)+arch*Math.sin(u);
    const q1=reach-pivot+bend*2*Math.PI*Math.cos(v)+grooming*.167*Math.PI*Math.cos(u);
    const y1=lift-base+arch*Math.PI*Math.cos(u);
    const inv=1/Math.max(.001,Math.sqrt(q1*q1+y1*y1));
    for(let i=wings+j*sides,end=i+sides;i<end;i++) {
      const delta=p[i*6+1]*inv;
      put(i,p[i*6]+t*lean,centre+y0+delta*q1,q-delta*y1);
    }
  }
  const angle=mix(turn,side*2.72,grooming);
  const nod=feeding*1.09+grooming*.591;
  const ct=Math.cos(angle),st=Math.sin(angle),cn=Math.cos(nod),sn=Math.sin(nod);
  for(let i=neck;i<skull;i++) {
    const k=i*6,u=p[k],height=p[k+1],front=p[k+2];
    const q=height*sn+front*cn;
    put(i,lean+u*ct+q*st,centre+lift+height*cn-front*sn,reach+q*ct-u*st);
  }
  const grounded=stand>.04&&flight<.95;
  if(grounded) for(let i=skull;i<p.length/6;i++) {
    const k=i*6;
    const stride=Math.sign(p[k])*Math.sin(step);
    const weight=Math.max(0,1-p[k+1]/(h+leg));
    put(i,p[k],centre+(p[k+1]-h-leg+.071*weight*Math.max(0,stride))*stand*(1-flight),
      p[k+2]+.124*weight*stride);
  }
  if(tri.indexed && m.map) return tri.indexed(v,faces,grounded?faces.length:beforeFeet,m.map);
  for(let j=0,end=grounded?faces.length:beforeFeet;j<end;j+=4) {
    const q=faces[j],r=faces[j+1],s=faces[j+2];
    tri(v[q],v[q+1],v[q+2],v[r],v[r+1],v[r+2],v[s],v[s+1],v[s+2],faces[j+3]);
  }
}
