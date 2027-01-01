import {westLandShelter} from './westLandPlan.js';
import {westInside} from './westHousePlan.js';
import {benchBoards} from './benchBoards.js';
import {roundBlocked,sheltered} from './gardenRounds.js';
// South and west of the palace, in metres. Fixed items reserve their
// footprints at every quality. Small portable things follow the garden day.
import {croquet} from './playLawn.js';
import {highSeat,woodSeat,southWicket} from './parkWalks.js';
import {box,quad,tri,ring,tint,surface} from './mesh.js';
import {register} from './exteriorDetail.js';
import {gardenSurface} from './gardenYear.js';
import {officeLevels} from './economyWorksPlan.js';

const oak=0x956d45,bark=0x60462f,green=0x385949,blue=0x325377,cream=0xf2e6cd,
  brass=0xb38b51,stone=0xd6c5a4,grey=0x95856e,signs=[-1,1],pi=Math.PI;
const fixture=(kind,[x,z],angle,w=1.96,d=.57)=>({kind,x,z,angle,w,d,c:Math.cos(angle),s:Math.sin(angle)});
const lawnEdge=croquet[0]+croquet[2]/2;
const hut=fixture('shelter',[135,830],pi+.03,3.38,2.16);
const oakHut=fixture('shelter',[228.8,1253],-.75,3.38,2.16);
const retreat=fixture('shelter',[-258,530],.92,3.38,2.16);
export const parkFixtures=[
  retreat,fixture('prospect',[-135,290],2.77,3.3,.9),
  fixture('prospect',[-388,323],2.45,3.3,.9),
  fixture('landing',[-14,297],Math.PI),fixture('landing',[13,299],Math.PI),
  fixture('wood',[414,439],-1.02),fixture('wood',[230,423],-.77),
  fixture('picnic',[180,638],.16,2.5,1.98),
  fixture('wood',[177,637.5],.16),fixture('wood',[-49,742],.08),
  fixture('prospect',highSeat,0,3.3,.9),
  fixture('wood',woodSeat,-.216),
  hut,fixture('brook',[-112,765],-pi/2),
  fixture('office',[-66,-318],-.5),
  fixture('mounting',[91,-248],.87,1.33,.69),
  fixture('deer',[279,175],2.82),
  fixture('landing',[6,294],pi+.32),

  fixture('croquet',[lawnEdge+1.5,croquet[1]-1.4],-1.44,.54,.57),
  fixture('croquet',[lawnEdge+1.39,croquet[1]-.39],-1.74,.54,.57),
  fixture('gallery',[-272.93,-5.7],1.37,.54,.57),
  fixture('gallery',[-272.95,-4.7],1.76,.54,.57),
  oakHut,fixture('wood',[183,-71],-pi/2),fixture('deer',[410,215],-1.98)
];

export function parkAmenityBlocked(x,z,mounted=false){
  if(roundBlocked(x,z,mounted))return true;
  if(z< -320||z>1257||x< -392||x>418)return false;
  const pad=mounted?.58:.25;
  for(const f of parkFixtures){
    const dx=x-f.x,dz=z-f.z;
    if(Math.abs(dx)>3||Math.abs(dz)>3)continue;
    const u=Math.abs(dx*f.c+dz*f.s),v=dz*f.c-dx*f.s;
    if(f.kind==='shelter'){
      if(u<1.69+pad&&Math.abs(v)<1.08+pad&&(mounted||v>.38-pad||u>1.5-pad))return true;
    }else if(f.kind==='prospect'){
      if(u<1.65+pad&&Math.abs(v+.165*u*u)<.42+pad)return true;
    }else if(u<f.w/2+pad&&Math.abs(v)<f.d/2+pad)return true;
  }
  return false;
}
import {underNorthShelter} from './northShelter.js';
export function parkSheltered({x,z,aerial}){
  if(!aerial && ((x>129 && x<153 && z> -377 && z< -331) ||
     (x>138 && x<144 && z>=-331 && z< -318)))return true;
  if(aerial)return false;
  if(z>640 && z<1570 && (westLandShelter(x,z)||westInside(x,z)))return true;
  if(underNorthShelter(x,z)||sheltered(x,z))return true;
  for(const f of [hut,oakHut,retreat]){
    const a=x-f.x,b=z-f.z;
    if(Math.abs(a*f.c+b*f.s)<1.57 && Math.abs(b*f.c-a*f.s)<1.04)return true;
  }
  return false;
}

// Six low risers from the last oak board to the bank promenade. The
// gravel is rendered about five centimetres above the survey surface.
const foot=627.75,run=.82,count=6;
const tread=(i,g)=>.62+(i+1)*(g(190,foot+count*run)+.052-.62)/count;
export function coveSteps(x,z,terrain){
  if(Math.abs(x-190)>.86||z<=foot||z>=foot+count*run)return null;
  return tread(Math.floor((z-foot)/run),terrain);
}
function frame({x,z,c,s,angle},g,y=g(x,z)){
  const p=(u,h,v)=>[x+c*u-s*v,y+h,z+s*u+c*v];
  const b=(u,h,v,w,r,d,col)=>box(...p(u,h,v),w,r,d,col,angle);
  function post(u,v,h,r,col){
    const [X,,Z]=p(u,0,v),low=g(X,Z)-y-.22;
    b(u,low,v,r,h-low,r,col);
  }
  return {p,b,post};
}
function prospect({p,b}){
  const edge=(i,r,h)=>{
    const t=(i-5)*.108;
    return p(r*Math.sin(t),h,r*Math.cos(t)-3);
  };
  surface(16);
  const profile=[[2.65,-.53],[2.65,.36],[2.59,.36],[2.59,.47],[3.13,.47],
    [3.17,.9],[3.13,.9],[3.13,.99],[3.43,.99],[3.43,.9],[3.39,.9],[3.39,-.53]];
  for(let i=0;i<10;i++)for(let k=1;k<profile.length;k++){
    const a=profile[k-1],d=profile[k];
    quad(edge(i,...a),edge(i+1,...a),edge(i+1,...d),edge(i,...d),
      tint(k===1||k===11?grey:k===4||k===8?0xeadec5:stone,1-.024*(i%3)));
  }
  for(const s of signs){
    const [x,y,z]=p(1.56*s,-.5,-.446);
    box(x,y,z,.26,1.21,.83,stone,-s*.54);
    box(x,y+1.21,z,.31,.079,.87,0xe4d4b7,-s*.54);
  }
  register(p(0,.56,0),2.5,()=>{
    surface(16);
    for(const side of signs)for(const t of [.4,.81,1.22])
      b(side*t,.487,Math.sqrt(3.14**2-t*t)-3,.015,.39,.019,grey);
  });
}
function bench({p,b,post},kind){
  const chair=kind==='croquet'||kind==='gallery',end=chair?.2:.83,w=chair?.52:1.87;
  const rustic=kind==='wood'||kind==='brook'||kind==='deer',paint=rustic?bark:green;
  surface(24);
  for(const u of [-end,end]){
    post(u,.21,.99,.064,paint);post(u,-.2,.42,.062,paint);
    b(u,.347,0,.071,.065,.53,paint);
  }
  if(chair){
    for(const i of [-1,0,1])b(0,.412,i*.155,w,.043,.15,tint(oak,1+i*.06));
    for(const h of [.64,.82])b(0,h,.172,w,.115,.041,paint);
    gardenSurface(24,'reading');
    b(0,.455,0,.45,.043,.35,kind==='gallery'?cream:0x8e4432);
  }else{
    const board=benchBoards(p,end,rustic?0x55412c:brass,true);
    for(const i of [-1,0,1])board(.455,i*.155,w,.15,.043,tint(oak,1+i*.06));
    for(const h of [.6975,.8775])board(h,.137,w,.115,.041,paint,-1);
  }
  register(p(0,.5,0),1.45,()=>{
    surface(24);
    b(0,.17,.21,2*end,.05,.04,paint);
    for(const u of [-end,end]){
      b(u,.42,-.2,.045,.23,.049,paint);
      b(u,.65,0,.081,.043,.55,oak);
      if(chair)for(const h of [.69,.87])b(u,h,.145,.023,.021,.016,brass);
    }
  });
}
function shelter({p,b,post}){
  surface(24);
  for(const u of [-1.59,1.59]){
    for(const v of [-.96,.96])post(u,v,2.22,.16,bark);
    b(u,-.36,0,.105,1.47,2,oak);
    b(u,2.14,0,.18,.15,2.48,bark);
    tri(p(u,2.22,-1.27),p(u,2.22,1.27),p(u,2.93,0),oak);
    b(u*.78,-.34,.64,.13,.76,.51,bark);
  }
  b(0,-.38,1,3.25,2.62,.09,0x795639);
  b(0,.413,.64,2.98,.073,.51,oak);
  b(0,.81,.86,3.08,.15,.094,oak);
  for(const s of signs){
    const strip=(h,k)=>[p(-1.94,h,0),p(1.94,h,0),p(1.94,k,1.41*s),p(-1.94,k,1.41*s)];
    quad(...strip(2.96,2.19),0x534736);quad(...strip(2.88,2.11),0x8d684a);
    b(0,2.1,s*1.395,3.9,.098,.067,bark);
  }
  b(0,2.93,0,3.94,.084,.15,bark);
  register(p(0,1.41,0),3.1,()=>{
    surface(24);
    for(let i=-7;i<=7;i++)b(i*.194,-.19,.944,.028,2.42,.03,bark);
    for(const s of signs)for(let i=1;i<6;i++){
      const f=i/6;
      b(0,2.946-.77*f,1.41*s*f,3.9,.03,.041,0x413625);
    }
  });
}

// At the old Seehaus table and in one diagonal bay of the summer-house.
// Plates and reading matter come in on wet days, as does the croquet set.
function tray(x,y,z,book){
  gardenSurface(24,'reading');
  const b=(u,h,v,w,k,d,col)=>box(x+u,y+h,z+v,w,k,d,col);
  b(0,0,0,.57,.023,.37,0x704534);
  for(const u of [-.15,.15]){
    ring(x+u,y+.023,z-.061,.065,.012,.088,cream,8);
    ring(x+u,y+.035,z-.061,.03,.07,.055,cream,8);
    ring(x+u,y+.105,z-.061,.047,.002,.047,0x4b3120,8);
  }
  ring(x,y+.023,z+.08,.066,.151,.044,cream,9);
  ring(x,y+.174,z+.08,.055,.035,.022,blue,9);
  if(book){
    b(0,-.001,.311,.32,.034,.201,0x73352a);
    for(const u of [-.077,.077])b(u,.033,.31,.146,.007,.19,cream);
  }
  register([x,y,z],.68,()=>{
    gardenSurface(24,'reading');
    for(const s of signs){
      b(s*.212,.068,-.061,.043,.029,.018,cream);
      b(0,.023,s*.182,.562,.022,.013,brass);
      if(book)for(let i=0;i<8;i++)b(s*.077,.041,.245+i*.018,.112,.001,.003,0x715842);
    }
    b(.077,.102,.08,.08,.038,.032,cream);
    b(.117,.128,.08,.031,.046,.035,blue);
    for(const h of [.063,.142])b(-.081,h,.08,.071,.019,.017,blue);
    b(-.115,.063,.08,.017,.09,.016,blue);
  });
}
function cove(g){
  surface(16);
  for(let i=0;i<count;i++){
    const y=tread(i,g),z=foot+run*(i+.5);
    box(190,y-.295,z,1.77,.295,run, i%2?stone:0xc7b79c);
    box(190,y-.068,z-run*.5+.042,1.81,.07,.119,0xe1d1b5);
  }
  // A single handrail on the north side, clear of the skiff and bollards.
  surface(24);
  const rail=i=>[189.16,tread(i,g)+.86,foot+run*(i+.5)];
  for(const i of [0,2,5]){const [x,y,z]=rail(i);box(x,y-1.13,z,.087,1.16,.087,bark);}
  for(const side of signs){
    const p=(i,h)=>{const [x,y,z]=rail(i);return [x+side*.053,y+h,z];};
    quad(p(0,0),p(5,0),p(5,-.078),p(0,-.078),oak);
  }
  for(const h of [0,-.078]){
    const pt=(i,s)=>{const [x,y,z]=rail(i);return [x+s*.053,y+h,z];};
    quad(pt(0,1),pt(0,-1),pt(5,-1),pt(5,1),oak);
  }
  const x=181,z=631,y=g(x,z)+.039;
  gardenSurface(24,'reading');
  const p=(u,v,h=0)=>[x+u,g(x+u,z+v)+.03+h,z+v];
  for(let i=0;i<10;i++){
    const u=-1+i*.2;
    quad(p(u,-.62),p(u+.2,-.62),p(u+.2,.62),p(u,.62),i%2?0x914e3b:0xb66d53);
  }
  for(const v of [-.51,.51])quad(p(-1,v,.004),p(1,v,.004),p(1,v+.035,.004),p(-1,v+.035,.004),cream);
  box(x-.59,y,z+.14,.51,.32,.34,0xb18853);
  box(x-.59,y+.32,z+.14,.54,.053,.37,oak);
  for(const a of [-.73,-.45])box(x+a,y+.37,z+.14,.047,.014,.37,bark);
  ring(x+.32,y,z,.13,.036,.18,cream,8);
  register([x,y,z],1.6,()=>{
    gardenSurface(24,'reading');
    for(let i=1;i<7;i++)box(x-.59,y+.046*i,z+.14,.524,.012,.352,oak);
    for(let j=0;j<6;j++){
      const a=j*pi/3;
      ring(x+.32+.092*Math.sin(a),y+.036,z+.092*Math.cos(a),.039,.069,.029,j%3?0xa94d32:0xb3a050,6);
    }
    for(const u of [-.71,-.47])box(x+u,y+.381,z+.14,.023,.105,.027,bark);
    box(x-.59,y+.482,z+.14,.26,.028,.027,bark);
  });
  // A turn of dry hemp laid over the north head of the existing stage.
  surface(0);
  for(const r of [.17,.205,.24]){
    const pt=(i,h)=>[188.21+r*Math.cos(i*pi/6),.581+h,612.47+r*Math.sin(i*pi/6)];
    for(let i=0;i<12;i++)quad(pt(i,0),pt(i+1,0),pt(i+1,.036),pt(i,.036),0xba9357);
  }
}
function fernery(g){
  // The shade lies on the return from the little footbridge. Ferns grow
  // in pockets of earth between old stumps, not on the crossing itself.
  for(let j=0;j<9;j++){
    const x=-114.5+.88*j,z=761.9+.55*Math.sin(j*1.8),y=g(x,z);
    surface(39);
    if(j%3===0)ring(x,y-.15,z,.32,.49,.19,bark,7);
    const leaf=(k,f,w)=>{
      const a=j*2.34+k*2.4,r=f*(.72+.13*Math.sin(a));
      return [x+Math.sin(a)*r+Math.cos(a)*w,y+.06+f*(1.91-1.53*f),z+Math.cos(a)*r-Math.sin(a)*w];
    };
    surface(74);
    for(let k=0;k<7;k++){
      const colour=tint(0x58743b,1+.12*Math.sin(k+j));
      for(const s of signs)tri(leaf(k,0,0),leaf(k,.51,.1*s),leaf(k,1,0),colour);
    }
    register([x,y+.4,z],1.4,()=>{
      surface(74);
      for(let k=0;k<7;k++)for(let i=1;i<7;i++)for(const s of signs){
        const f=i*.117;
        tri(leaf(k,f,0),leaf(k,f+.11,0),leaf(k,f+.17,s*(.19-.086*f)),0x76904a);
      }
    });
  }
}
function meadowTools(g){
  // A wooden hay rake is left beside the second mowing for the two
  // days when the swath lies drying. The shaft follows the turf.
  gardenSurface(24,'swath1');
  const p=(u,v,h)=>[8+u,g(8+u,-359+v)+h,-359+v];
  quad(p(-.02,0,.039),p(.02,0,.039),p(.02,1.72,.039),p(-.02,1.72,.039),oak);
  quad(p(0,0,.015),p(0,0,.058),p(0,1.72,.058),p(0,1.72,.015),oak);
  box(...p(0,0,.026),.79,.055,.055,bark);
  for(let i=-6;i<=6;i++)box(...p(i*.059,0,.065),.018,.102,.02,oak);
}
function countingRoom(g){
  // The existing archive and desk retain their full collision envelopes.
  // A lockable two-door press stands on the south room's plan drawers.
  const {floor}=officeLevels(g),x=-42.81,y=floor+1.02,z=-311.45;
  surface(24);
  box(x,y,z,1.3,1.13,.52,bark);
  box(x,y+1.13,z,1.37,.067,.57,0x795036);
  for(const s of signs){
    box(x+.31*s,y+.044,z-.284,.59,1.02,.051,oak);
    box(x+.31*s,y+.1,z-.315,.47,.89,.023,0x795238);
    box(x+.076*s,y+.49,z-.345,.04,.044,.055,brass);
  }
  // Folded letter, sealing wafer and pen case by the existing open ledger.
  const X=-59.98,Z=-318.35,Y=floor+.829;
  box(X-.52,Y,Z+.146,.238,.009,.154,cream,.11);
  ring(X-.52,Y+.009,Z+.146,.016,.005,.016,0x942f20,7);
}
import {buildInletWalk} from './inletWalk.js';
export function buildParkAmenities(terrain){
  buildInletWalk(terrain);
  for(const f of parkFixtures){
    const local=frame(f,terrain);
    if(f.kind==='mounting'){
      surface(16);
      for(let i=0;i<3;i++){
        local.b((i-1)*.43,-.24,0,.427,.41+.18*i,.65,grey);
        local.b((i-1)*.43,.17+.18*i,0,.43,.049,.68,stone);
      }
    }else if(f.kind==='picnic'){
      const {b,post,p}=local;
      surface(24);
      for(const side of signs){
        for(const v of [-.32,.32])post(side*.91,v,.75,.105,bark);
        for(const u of [-.95,.95])post(u,side*.83,.44,.095,bark);
        b(0,.43,side*.83,2.42,.06,.29,oak);
        b(0,.60,side*.31,2.11,.12,.065,bark);
      }
      for(let i=-2;i<=2;i++)b(0,.75,i*.18,2.5,.06,.175,tint(oak,1+i*.04));
      register(p(0,.8,0),1.6,()=>{
        surface(24);
        for(const side of signs)for(const v of [-.32,.32])
          b(side*.91,.81,v,.026,.006,.026,brass);
      });
    }else if(f.kind==='prospect')prospect(local);
    else if(f.kind==='shelter')shelter(local);
    else bench(local,f.kind);
  }
  // The open wicket folds back on the existing split-oak rail.
  const [x,z]=southWicket;
  surface(24);
  for(const side of signs){
    const a=x-side*.13846,b=z+side*1.8,y=terrain(a,b);
    box(a,y-.24,b,.19,1.6,.19,bark);
    box(a,y+1.36,b,.245,.066,.245,oak);
    for(const h of [.34,.94])box(a+.108,y+h,b,.044,.102,.245,green);
  }
  for(let i=0;i<10;i++){
    const a=x+.13846+i*.026+.19,b=z-1.8-i*.342;
    box(a,terrain(a,b)+.18,b,.07,.97,.13,oak);
  }
  cove(terrain);
  fernery(terrain);
  countingRoom(terrain);
  meadowTools(terrain);
  surface(0);
}
