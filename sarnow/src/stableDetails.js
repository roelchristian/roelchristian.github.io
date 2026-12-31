// Plates XXIV and XXIX. The stable doors open south into the yard.
// Opposite, the coach house has three bays. The joinery, tack and cart
// are interpretations of the uses given on the plan.
import {ring,quad,tri,TAU,tint,randomStream,surface} from './mesh.js';
import {register} from './exteriorDetail.js';
import {yardLamp} from './yardDetails.js';

const iron=0x343631, oak=0x875830, ash=0xc49560, stone=0xc5b39c;
const chalk=0xf5e4c2, brass=0xc59a55, pine=0x415749, glass=0x384a4c;
const brick=0xa46649, leather=0x573423, lead=0x505351;
export const stableLots=[
  [78,-144.3,2.17,6.15],    // waggon and shafts
  [75.2,-98,1.25,1.12],      // stone mounting steps
  [73,-117,.28,4.9],         // hitching rail
  [72.9,-125,.28,3.75],
  [107.6,-113.5,1.25,1.15],  // pail and water barrel
  [70.2,-107.2,1.28,1.24]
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

function doubleDoor(f,u,height,coach,rnd) {
  const {p,block}=f,w=coach?2.38:1.48,h=height-(coach?1.24:1.06),rise=coach?.52:.37;
  const colour=coach?pine:0x70503a;
  block(u,-.21,.14,2*w+.17,.25,.37,stone);
  block(u,.04,.085,2*w+.29,h+.03,.16,0x39291d);
  for(const s of [-1,1]) {
    const a=u+s*(w+.11);
    block(a,.03,.09,.26,h+.02,.21,brick);
    block(a,-.39,.1,.39,.84,.35,stone);
    block(a,h-.17,.09,.36,.2,.28,chalk);
    const x=u+s*w/2;
    // Vertical boards, separate top and bottom leaves in the stables.
    // One solid leaf backs the bevelled boards. The concealed sides
    // and backs of individual boards need no geometry.
    surface(25);
    for(let j=0;j<9;j++) {
      const l=u+s*(j*w/9+.006),r=u+s*((j+1)*w/9-.006);
      const col=tint(colour,.89+.19*rnd());
      quad(p(l,.04,.191),p(l,h-.04,.191),p(r,h-.04,.191),p(r,.04,.191),col);
      quad(p(l,.04,.191),p(l,h-.04,.191),p(l-s*.01,h-.04,.164),p(l-s*.01,.04,.164),tint(col,.79));
    }
    surface(0);
    block(x,.09,.2,w-.04,.11,.046,colour);
    block(x,h-.18,.2,w-.04,.11,.046,colour);
    block(u+s*.061,.04,.2,.087,h-.08,.05,colour);
    const middle=coach?h/2:1.34;
    if(!coach) {
      block(x,middle-.13,.2,w-.023,.19,.042,oak);
      block(x,middle,.222,w-.025,.025,.022,iron);
      block(x,middle+.37,.203,w*.72,h-middle-.86,.061,0x281f1b);
      for(let k=-4;k<=4;k++)
        block(x+k*w*.073,middle+.33,.243,.028,h-middle-.78,.038,iron);
      block(x,middle+.31,.24,w*.77,.08,.091,ash);
    }else{
      for(const a of [-1,1]) {
        block(x+a*.52,h-.91,.2,.86,.59,.033,glass);
        for(let k=-1;k<=1;k++)block(x+a*.52+.425*k,h-.92,.22,.042,.61,.04,ash);
        for(const k of [-1,1])block(x+a*.52,h-.64+.297*k,.22,.9,.042,.04,ash);
      }
    }
    strap(f,u+s*(w-.1),.23,u+s*.1,coach?h-1.06:middle-.17,.23,.102,tint(colour,1.35));
    for(const dy of coach?[.32,h-1.09,h-.23]:[.27,middle-.19,middle+.17,h-.27]) {
      block(a-s*w*.17,dy,.247,w*.48,.07,.042,iron);
      for(const k of [.08,.29]) block(a-s*w*k,dy+.009,.27,.039,.05,.022,0x918571);
      block(a-s*.045,dy-.064,.226,.071,.203,.069,iron);
    }
    block(u+s*.17,1.09,.247,.12,.17,.06,iron);
    loop(f,u+s*.17,1.09,.292,.048,.072,.021,brass);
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

function range(x,z,length,depth,h,n,coach,terrain,frame,rnd) {
  const angle=coach?Math.PI/2:-Math.PI/2;
  const y=terrain(x,z), f=frame(x+(coach?-1:1)*depth/2,y,z,angle);
  const {block,p,bay}=f, pitch=length/n;
  for(const s of [-1,1]) yardLamp(f,s*(pitch/2-(coach?0:1.55)),coach?2.79:2.6,0,1);
  for(let i=0;i<n;i++) {
    const u=(i+.5-n/2)*pitch;
    doubleDoor(f,u,h,coach,rnd);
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
    for(let i=0;i<6;i++) block(a,.42+i*.49,.069,i%2?.59:.42,.42,.113,stone);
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
  const x=78,z=-143.1;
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

export function buildStableDetails(tree,terrain,frame) {
  const rnd=randomStream(1889);
  range(61,-94.2,22,14,4.25,3,false,terrain,frame,rnd);
  range(61,-131.5,44,14,4.85,5,false,terrain,frame,rnd);
  range(119,-135,44,19,4.9,3,true,terrain,frame,rnd);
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
    if(x===73) block(.57,1.211,0,1.18,.024,.28,pine);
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
    if(x===73) for(const s of [-1,1]) {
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
  const step=frame(75.2,terrain(75.2,-98),-98);
  for(let i=0;i<3;i++)step.block(0,-.22,(1-i)*.36,1.23,.45+i*.22,.36,stone);
  for(let i=0;i<3;i++) {
    const y=.233+i*.22,z=(1-i)*.36;
    for(let j=0;j<26;j++) {
      const a=(rnd()-.5)*.89,b=z+.012+.127*rnd();
      tri(step.p(a,y,b),step.p(a+.08,y,b+.007),step.p(a+.023,y,b-.056),
        j%4?0x9f907c:0xd1bfa2);
    }
  }
  for(const [x,z] of stableLots.slice(4)) {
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
    const glaze=coach?0x856044:0xa3774c;
    for(let i=0;i<13;i++) {
      const t=s*(.14+rng()*(half-.38));
      tri(p(u+t,.205,.196),p(u+t+.042,.205,.196),p(u+t+.013,.247+rng()*.163,.196),glaze);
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
      const x=u+s*.17;
      for(let j=0;j<22;j++) {
        const a=x+s*(r()-.22)*.131,b=1.055+.111*r();
        tri(p(a,b,.199),p(a+.012,b+.054,.199),p(a+.021,b-.081,.199),j%3?0x92683f:0x4c392a);
      }
      for(let i=0;i<9;i++) {
        const a=u+s*(half-.23-.32*r());
        tri(p(a,.268,.2),p(a+.015,.268,.2),p(a+.022,.175,.2),0x7c4b30);
      }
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
