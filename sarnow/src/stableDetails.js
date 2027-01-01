// Plates XXIV and XXIX. The stable doors open south into the yard.
// Opposite, the coach house has three bays. The joinery, tack and cart
// are interpretations of the uses given on the plan.
import {box,ring,quad,tri,TAU,tint,randomStream,surface} from './mesh.js';
import {register} from './exteriorDetail.js';
import {yardLamp} from './yardDetails.js';
import {studPlans} from './studPlan.js';

const iron=0x343631, oak=0x875830, ash=0xc49560, stone=0xc5b39c;
const chalk=0xf5e4c2, brass=0xc59a55, pine=0x415749, glass=0x384a4c;
const brick=0xa46649, leather=0x573423, lead=0x505351;
export const stableLots=[
  [242,-326.3,2.17,6.15],    // waggon and shafts
  [242.2,-277,1.25,1.12],      // stone mounting steps
  [242,-298,.28,4.9],         // hitching rail
  [241.9,-306,.28,3.75],
  [258.6,-294.5,1.25,1.15],  // pail and water barrel
  [240.2,-287.2,1.28,1.24],
  [257,-273,1.66,7.8],        // stone trough
  [244,-257,1.14,1.14], [252,-257,1.14,1.14],
  [244.34,-259.2,.12,3.55], [251.66,-259.2,.12,3.55]
];

// A narrow strip in the vertical plane of the door or wheel.
function strap(f,x,y,a,b,v,w,col) {
  const r=w/(2*Math.hypot(a-x,b-y)),dx=(b-y)*r,dy=(x-a)*r;
  quad(f.p(x-dx,y-dy,v),f.p(x+dx,y+dy,v),f.p(a+dx,b+dy,v),f.p(a-dx,b-dy,v),col);
}
function loop(f,x,y,v,w,h,thickness,col) {
  const pt=(i,d)=>f.p(x+(w+d)*Math.cos(i*TAU/20),y+(h+d)*Math.sin(i*TAU/20),v);
  for(let j=0;j<20;j++) quad(pt(j,0),pt(j+1,0),pt(j+1,thickness),pt(j,thickness),col);
}

function doubleDoor(f,u,height,coach) {
  const {p,block}=f,w=coach?2.38:1.48,h=height-(coach?1.24:1.06),rise=coach?.52:.37;

  block(u,-.21,.14,2*w+.17,.25,.37,stone);
  // The tall carriage stable has a fixed ventilator between the
  // moving leaves and the springing of the fanlight.
  if(!coach && h>3.3) {
    block(u,3.22,.074,2*w,h-3.22,.128,0x322c25);
    for(let i=0;i<4;i++) block(u,3.24+i*.126,.144,2*w,.058,.065,oak);
  }
  for(const s of [-1,1]) {
    const a=u+s*(w+.11);
    surface(37);
    block(a,.03,.09,.26,h+.02,.21,brick);
    surface(16);
    block(a,-.39,.1,.39,.84,.35,stone);
    block(a,h-.17,.09,.36,.2,.28,chalk);
    surface(0);
  }
  // Shallow segmental head with radial glazing bars and inset keystone.
  const arch=(i,r)=>p(u+Math.cos(i*Math.PI/18)*(w+r),h+(rise+r)*Math.sin(i*Math.PI/18),.153);
  for(let i=0;i<18;i++) {
    tri(p(u,h,.153),arch(i,0),arch(i+1,0),glass);
    quad(arch(i,0),arch(i+1,0),arch(i+1,.215),arch(i,.215),tint(brick,i%2?.94:1.08));
    if(i%3===0 && i) {
      const [x,y]=[w*Math.cos(i*Math.PI/18),rise*Math.sin(i*Math.PI/18)];
      strap(f,u,h,u+x,h+y,.167,.047,chalk);
    }
  }
  block(u,h-.038,.17,2*w,.067,.04,chalk);
  block(u,h+rise-.044,.17,.32,.29,.085,chalk);
}

function vent(f,u,h) {
  const {block,roof,p}=f;
  block(u,h-.54,0,1.63,.89,1.63,lead);
  block(u,h+.27,0,1.41,1.06,1.41,iron);
  for(const i of [-1,1]) for(const j of [-1,1]) block(u+i*.69,h+.26,j*.69,.14,1.16,.14,chalk);
  for(let j=0;j<5;j++) block(u,h+.31+j*.19,0,1.54,.086,1.54,pine);
  roof(u,h+1.33,0,2.01,2.01,.94,.2,.2,lead);
  ring(...p(u,h+2.26,0),.067,.33,.045,iron,6);
  ring(...p(u,h+2.57,0),.119,.17,.089,brass,7);
}

function range(x,z,length,depth,h,n,coach,terrain,frame) {
  const angle=coach?Math.PI/2:-Math.PI/2;
  const y=terrain(x,z), f=frame(x+(coach?-1:1)*depth/2,y,z,angle);
  const {block,p,bay}=f, pitch=length/n;
  for(const s of [-1,1]) yardLamp(f,s*(pitch/2-(coach?0:1.55)),coach?2.79:2.6,0,1);
  for(let i=0;i<n;i++) {
    const u=(i+.5-n/2)*pitch;
    doubleDoor(f,u,h,coach);
    // Flagged aprons fall away from the timber leaves. The slot of
    // the drain and its crossbars sit at the low end of each apron.
    const width=coach?4.85:3.15;
    const row=v=>{
      const level=s=>{
        const [a,,b]=p(u+s*width/2,0,v);
        return terrain(a,b)-y+.048;
      };
      const l=level(-1),r=level(1);
      return (a,t=0)=>p(u+a-width/2,l+(r-l)*a/width+t,v);
    };
    const top=row(.19),edge=row(1.46),end=row(1.62);
    surface(14);
    quad(top(0,.025),top(width,.025),edge(width),edge(0),stone);
    surface(0);
    quad(edge(0),edge(width),end(width),end(0),iron);
    for(let j=0;j<width-.05;j+=.108)
      quad(edge(j,.006),edge(j+.037,.006),end(j+.037,.006),end(j,.006),0x787269);
    wornEntry(p,u,width,coach,top,edge);
    if(i===n-1) continue;
    const a=u+pitch/2;
    for(const d of coach?[-1.68,1.68]:[0]) {
      bay(a+d,1.54,0,1.27,1.35,1);
      for(let k=-2;k<=2;k++)block(a+d+k*.231,1.54,.15,.025,1.37,.026,iron);
    }
    if(coach) continue;
    // Pegs with leather collars and the brass fittings on the hames.
    for(const d of [-1,1]) {
      const b=a+d*1.26;
      block(b,1.89,.14,.066,.079,.32,oak);
      if(i%2===0 && d===1) continue;
      loop(f,b,1.45,.269,.215,.445,.073,leather);
      loop(f,b,1.45,.277,.215,.445,.019,brass);
      for(const s of [-1,1]) {
        block(b+s*.238,1.38,.292,.048,.18,.04,brass);
        strap(f,b+s*.244,1.44,b+s*.145,.79,.28,.038,leather);
      }
    }
  }
  for(const s of [-1,1]) {
    const a=s*(length/2-.23);
    surface(16);
    for(let i=0;i<6;i++) block(a,.42+i*.49,.069,i%2?.59:.42,.42,.113,stone);
    surface(0);
    const b=a-s*.55;
    // A damp fan below the downpipe, with a few washed-out joints.
    for(let j=-5;j<=5;j++) {
      const t=b+j*.083,top=.44+(.53+.076*Math.cos(j*31))*(1-Math.abs(j)/6);
      tri(p(t,.412,.014),p(t+.121,.412,.014),p(t+.04,top,.014),j%2?0xb79673:0xbb9c79);
    }
    ring(...p(b,-.46,.31),.084,h+.23,.084,lead,6);
    block(b,h-.26,.28,.29,.23,.34,lead);
    for(const h of [.68,2,3.27]) block(b,h,.19,.21,.074,.46,iron);
  }
  block(0,h-.118,.51,length+.8,.13,.125,lead);
  if(!coach) for(const u of length>30?[-10,10]:[0]) vent(frame(x,y,z,angle),u,h+3.9);
}

// Axles run across the yard, with the shafts pointing towards the fork.
function wagon(terrain,frame) {
  const [x,centre]=stableLots[0],z=centre+1.2;
  // Bed the iron tyres into the gravel on the crossfall of the yard.
  const bed=Math.min(...[-1,1].flatMap(s=>[-1,1].map(t=>terrain(x+s*.875,z+t*1.06))));
  const {p,block}=frame(x,bed,z,-Math.PI/2);
  const beam=0x80472d,paint=0x435443;
  for(const [u,r] of [[-1.02,.692],[1.08,.521]]) {
    block(u,r-.067,0,.15,.134,1.9,iron);
    block(u,r,.0,.25,.81-r,1.22,beam);
    for(const s of [-1,1]) {
      const v=s*.875;
      const rim=(i,k,d)=>p(u+Math.cos(i*TAU/24)*k,r+Math.sin(i*TAU/24)*k,v+d);
      for(let i=0;i<24;i++) {
        for(const k of [r-.085,r])
          quad(rim(i,k,-.049),rim(i+1,k,-.049),rim(i+1,k,.049),rim(i,k,.049),k===r?iron:beam);
        for(const d of [-.05,.05]) {
          quad(rim(i,r-.085,d),rim(i+1,r-.085,d),rim(i+1,r,d),rim(i,r,d),beam);
          if(i%2===0) strap({p},u,r,u+Math.cos(i*TAU/24)*(r-.074),r+Math.sin(i*TAU/24)*(r-.074),v+d*.61,.052,oak);
        }
      }
      block(u,r-.107,v,.22,.214,.294,beam);
      block(u,r-.06,v+s*.156,.12,.12,.055,iron);
    }
  }
  for(let i=-3;i<=3;i++) block(0,.8,i*.197,3.34,.069,.19,ash);
  for(const s of [-1,1]) {
    block(2.61,.655,s*.504,3.2,.084,.073,oak);
    block(4.05,.651,s*.504,.165,.094,.078,iron);
    for(let j=0;j<4;j++) {
      block(0,.877+j*.148,s*.689,3.28,.134,.065,tint(paint,j%2?1:.92));
      block(s*1.59,.877+j*.148,0,.076,.134,1.32,oak);
    }
    for(let j=-2;j<=2;j++) block(j*.768,.71,s*.734,.092,.832,.053,beam);
    block(0,1.469,s*.701,3.46,.052,.1,ash);
    for(let k=0;k<3;k++) {
      const pt=p(-1.1+k*.57,.85,s*.27);
      ring(...pt,.238,.39,.262,0xcab380,7);
      ring(pt[0],pt[1]+.39,pt[2],.262,.18,.066,0xc0a16e,7);
      ring(pt[0],pt[1]+.57,pt[2],.061,.06,.092,0xd4bc89,6);
    }
  }
  block(1.16,1.51,0,.48,.087,1.58,ash);
}

// The carriage range carries a small clock between its ventilators.
// Both dials share the timber drum and the same pair of gilded hands.
function stableClock(frame,x,y,z) {
  const {block,roof}=frame(x,y,z);
  block(0,-.84,0,2.06,3.01,2.06,pine);
  for(const h of [.06,2.08]) block(0,h,0,2.32,.16,2.32,chalk);
  for(const i of [-1,1]) for(const j of [-1,1])
    block(i,.2,j,.16,1.9,.16,chalk);
  roof(0,2.24,0,2.58,2.58,1.16,.42,.42,lead);
  ring(x,y+3.39,z,.12,.55,.05,iron,6);
  ring(x,y+3.92,z,.13,.21,.09,brass,8);
  for(const side of [-1,1]) {
    const f=frame(x,y+1.15,z,side*Math.PI/2);
    const at=(a,r,v)=>f.p(Math.sin(a)*r,Math.cos(a)*r,v);
    for(let j=0;j<36;j++) {
      const a=j*TAU/36,b=(j+1)*TAU/36;
      tri(f.p(0,0,1.04),at(a,.79,1.04),at(b,.79,1.04),chalk);
      quad(at(a,.79,1.04),at(b,.79,1.04),at(b,.86,1.06),at(a,.86,1.06),brass);
      if(j%3===0) strap(f,.57*Math.sin(a),.57*Math.cos(a),.74*Math.sin(a),.74*Math.cos(a),1.05,.055,iron);
    }
    for(const [a,r] of [[-1,.41],[1.05,.6]])
      strap(f,0,0,r*Math.sin(a),r*Math.cos(a),1.06,.061,iron);
    f.block(0,-.05,1.07,.1,.1,.03,brass);
  }
}

// Both wrought-iron leaves stand open against the returns, well clear
// of the coach road. The outer pier replaces the ordinary wall cap.
function stableGate(terrain,frame) {
  for(const s of [-1,1]) {
    const x=248+4*s,z=-257,y=terrain(x,z);
    const {block,p}=frame(x,y,z,-Math.PI/2);
    surface(16);
    block(0,-.42,0,1.14,.93,1.14,stone);
    block(0,.51,0,.95,2.46,.95,chalk);
    for(const [h,w] of [[.51,1.1],[2.62,1.04],[2.81,1.23],[2.97,1.09]])
      block(0,h,0,w,.15,w,stone);
    ring(x,y+3.12,z,.32,.25,.19,stone,8);
    ring(x,y+3.37,z,.19,.32,.34,chalk,8);
    ring(x,y+3.69,z,.34,.29,.13,chalk,8);
    surface(0);
    for(const h of [.25,.51,1.69]) block(2.2,h,-s*.34,3.55,.076,.08,iron);
    for(let j=0;j<=18;j++) {
      const u=.46+3.49*j/18,h=1.91+.37*(j/18)**2;
      block(u,.25,-s*.34,.043,h-.25,.043,iron);
      if(j%2===0) ring(...p(u,h,-s*.34),.073,.17,.003,iron,4);
    }
  }
}

export function buildStableDetails(tree,terrain,frame) {
  const rnd=randomStream(1889);
  // The models and their open thresholds share a single survey.
  for(const {id,x,z,w,d,h,doors} of studPlans) {
    if(w>d)continue;
    const n=doors.filter(([face])=>face===doors[0][0]).length;
    range(x,z,d,w,h+.5,n,id==='coach',terrain,frame);
    if(id==='carriage')stableClock(frame,x,terrain(x,z)+8.75,z);
  }
  stableGate(terrain,frame);
  wagon(terrain,frame);
  for(const [x,z,w,d] of stableLots.slice(2,4)) {
    const y=terrain(x,z), {block,p}=frame(x,y,z,-Math.PI/2);
    for(const s of [-1,1]) {
      const u=s*(d/2-.11);
      block(u,-.26,0,.185,1.57,.185,oak);
      block(u,1.29,0,.204,.052,.204,iron);
      loop({p},u,.973,.129,.066,.066,.02,iron);
    }
    block(0,1.05,0,d,.153,.144,oak);
    if(x===stableLots[2][0]) block(.57,1.211,0,1.18,.024,.28,pine);
    railWear({p,block},d);
    // A lead shank hitched to the rail and the loose end coiled clear
    // of the path. The leather keeper sits over the horizontal bar.
    const tie=-d*.27;
    for(const a of [-.022,.022]) {
      block(tie+a,1.204,0,.039,.026,.19,leather);
      block(tie+a,1.014,.089,.039,.208,.027,leather);
    }
    block(tie,1.07,.112,.097,.054,.019,brass);
    for(let i=0;i<3;i++) loop({p},tie+.043*i,.704+.026*i,.113+i*.008,.146+i*.027,.316,.021,i===1?0x967143:0xad8956);
    strap({p},tie+.106,.992,tie+.45,.264,.139,.031,0x9e7847);
    // Folded woollen saddlecloth.
    if(x===stableLots[2][0]) for(const s of [-1,1]) {
      block(.57,.42,s*.106,1.18,.81,.045,pine);

      const fold=(i,b)=>p(.57+i*.049,b,s*(.147+.015*Math.cos(i*1.46)+.009*Math.sin(i*.52+b*4)));
      for(let i=-12;i<12;i++) {
        const hem=j=>.424+.018*Math.sin(j*.63);
        const col=tint(pine,.94+.18*Math.sin(i*1.46));
        quad(fold(i,hem(i)),fold(i+1,hem(i+1)),fold(i+1,1.212),fold(i,1.212),col);
        const line=(j,b)=>p(.57+j*.049,hem(j)+b,s*(.155+.015*Math.cos(j*1.46)+.009*Math.sin(j*.52+2)));
        quad(line(i,.068),line(i+1,.068),line(i+1,.102),line(i,.102),ash);
      }
    }
  }
  const [sx,sz]=stableLots[1],step=frame(sx,terrain(sx,sz),sz);
  for(let i=0;i<3;i++)step.block(0,-.22,(1-i)*.36,1.23,.45+i*.22,.36,stone);
  for(let i=0;i<3;i++) {
    const y=.233+i*.22,z=(1-i)*.36;
    for(let j=0;j<26;j++) {
      const a=(rnd()-.5)*.89,b=z+.012+.127*rnd();
      tri(step.p(a,y,b),step.p(a+.08,y,b+.007),step.p(a+.023,y,b-.056),
        j%4?0x9f907c:0xd1bfa2);
    }
  }
  for(const [x,z] of stableLots.slice(4,6)) {
    const y=terrain(x,z);
    ring(x,y-.14,z,.394,.68,.458,oak,12);
    ring(x,y+.54,z,.458,.55,.395,oak,12);
    ring(x,y+1.093,z,.352,.01,.352,0x4d625e);
    register([x,y+.7,z],1.3,()=>{
      for(let i=0;i<12;i++) {
        const a=i*TAU/12;
        const at=(b,r,t)=>[x+r*Math.cos(a+t),y+b,z+r*Math.sin(a+t)];
        for(const [b,r,h,R] of [[0,.41,.54,.462],[.54,.462,1.09,.399]])
          quad(at(b,r,0),at(b,r,.023),at(h,R,.023),at(h,R,0),0x503725);
        if(i%3===0) tri(at(1.09,.402,0),at(1.09,.402,.15),at(.59,.46,.046),0x67492f);
      }
    });
    for(const h of [.08,.28,.81,1.02]) {
      const r=.411+.067*Math.min(h,1.09-h)/.54;
      ring(x,y+h,z,r,.046,r,iron,12);
    }
  }
}

// All chipping is fixed to a particular leaf or flagstone. Interpolate
// the sloping aprons so hoof marks do not detach on the uphill side.
function wornEntry(p,u,w,coach,top,edge) {
  const [x,,z]=p(u,0,0),seed=Math.round(8191*x+509*z);
  const rng=randomStream(seed),half=w/2;
  const flag=(a,t,h=.006)=>{
    const A=top(a+half,.025),B=edge(a+half);
    return A.map((v,i)=>v+(B[i]-v)*t+(i===1?h:0));
  };
  surface(0);
  const n=Math.ceil(w/.76);
  for(let i=1;i<n;i++) {
    const a=w*i/n-half;
    quad(flag(a,0),flag(a+.014,0),flag(a+.014,1),flag(a,1),0x776a56);
  }
  for(const s of [-1,1]) {
    const a=s*(half-.058);
    for(let j=0;j<7;j++) {
      const b=.11+j*.042,delta=.024+.067*rng();
      tri(p(u+a,b,.279),p(u+a+s*delta,b+.024,.279),p(u+a-s*.05,b+.074,.279),0x948369);
    }
    if(coach) {
      const a=.895*s;
      for(let j=0;j<7;j++) {
        const b=j/7,t=a+(rng()-.5)*.042;
        quad(flag(t-.05,b),flag(t+.034,b),flag(t+.043,b+.13),flag(t-.042,b+.13),tint(0x968369,.92+.12*rng()));
      }
    } else {
      const a=s*(.19+.082*rng()),b=.45+.205*s;
      const toe=(i,r)=>flag(a+Math.sin(i*.45)*r,b+Math.cos(i*.45)*r,.008);
      for(let j=-5;j<5;j++) if(rng()>.19)
        quad(toe(j,.072),toe(j+1,.072),toe(j+1,.095),toe(j,.095),0x877358);
    }
  }
  register(p(u,1,.3),w*.68+1,()=>{
    const r=randomStream(seed+497);
    for(const s of [-1,1]) {
      for(let i=0;i<27;i++) {
        const t=s*(half-.09)*r(),b=.954-.14*r();
        tri(flag(t,b,.011),flag(t+.016,b,.011),flag(t+.111,b+.037,.017),i%4?0x9f854f:0x655741);
      }
    }
  });
}
function railWear({p,block},length) {
  const [x,,z]=p(0,0,0),rnd=randomStream(Math.round(x*2017-z*31));
  for(const s of [-1,1]) {
    const u=s*(length/2-.38);
    // Repeated turns of the lead rope burnish the rail.
    for(let j=0;j<16;j++) {
      const a=u+(rnd()-.5)*.295;
      quad(p(a,1.206,-.069),p(a+.014,1.206,-.069),p(a+.026,1.206,.072),p(a+.01,1.206,.072),
        j%3?0xb48a58:0x674226);
    }
    block(s*(length/2-.11),.036,0,.194,.129,.194,iron);
  }
}

// Hinge-local coordinates. Both hands use the same mesh. The renderer
// mirrors the horizontal axis and swings the complete leaf as one piece.
export function stableLeaf(w,h,coach,plain) {
  const colour=coach?pine:0x70503a,mid=1.34;
  const f={p:(x,y,z)=>[x,y,z]};
  const rand=randomStream(coach?1861:1889);
  surface(25);
  box(w/2,.018,0,w-.008,h-.018,.068,plain?colour:0x483323);
  if(!plain) for(let j=0;j<9;j++) {
    const l=w*j/9+.006,r=w*(j+1)/9-.006;
    quad([l,.026,.04],[r,.026,.04],[r,h-.02,.04],[l,h-.02,.04],tint(colour,.88+.22*rand()));
  }
  surface(0);
  if(coach) {
    for(const t of [.27,.73]) {
      box(w*t,h-.91,.053,.86,.59,.032,glass);
      if(!plain) {
        for(const i of [-1,0,1]) box(w*t+i*.425,h-.92,.077,.04,.61,.035,ash);
        for(const i of [-1,1]) box(w*t,h-.626+i*.297,.077,.89,.04,.036,ash);
      }
    }
  } else {
    box(w/2,mid-.13,.052,w-.023,.19,.042,oak);
    box(w/2,mid+.37,.053,w*.72,h-mid-.86,.061,0x281f1b);
    if(!plain) {
      for(let k=-4;k<=4;k++) box(w*(.5+k*.073),mid+.33,.091,.028,h-mid-.78,.038,iron);
      box(w/2,mid+.31,.094,w*.77,.08,.085,ash);
    }
  }
  if(plain) return;
  for(const y of [.065,h-.16]) box(w/2,y,.055,w-.025,.105,.046,colour);
  box(w-.052,.04,.059,.084,h-.07,.042,colour);
  strap(f,.08,.23,w-.09,coach?h-1.06:mid-.17,.069,.095,tint(colour,1.35));
  for(const y of coach?[.32,h-1.09,h-.23]:[.27,mid-.19,mid+.17,h-.27]) {
    box(w*.24,y,.087,w*.47,.07,.042,iron);
    for(const t of [.08,.29]) box(w*t,y+.009,.113,.039,.05,.022,0x918571);
  }
  for(const side of [-1,1]) {
    box(w-.17,1.09,side*.09,.12,.17,.06,iron);
    loop(f,w-.17,1.09,side*.124,.048,.072,.021,brass);
  }
  for(let i=0;i<13;i++) {
    const x=.14+rand()*(w-.38);
    tri([x,.205,.046],[x+.042,.205,.046],[x+.013,.247+rand()*.163,.046],coach?0x856044:0xa3774c);
  }
}
