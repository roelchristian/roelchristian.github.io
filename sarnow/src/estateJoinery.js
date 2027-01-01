import {register} from './exteriorDetail.js';
import {doors as gardenDoors} from './glassPlan.js';
// Garden yard and service court. In each elevation, u follows the wall,
// h is measured up from the site bench, v points out into the garden.
import {box,quad,ring,tri,surface,randomStream,tint} from './mesh.js';
import {roomAt} from './illumination.js';
import {hearth} from './hearths.js';

const ashlar=0xc9bca5, chalk=0xeee5d1, ledge=0xb6a892, slate=0x515d60;
const green=0x485c50, iron=0x34413f, zinc=0x586763, brick=0x9c6450;
const pair=[-1,1];

export function elevation(x,y,z,axis,side) {
  const across=axis==='x';
  const p=(u,h,v)=>[x+(across?v*side:u),y+h,z+(across?u:v*side)];
  const block=(u,h,v,w,l,d,col)=>box(...p(u,h,v),across?d:w,l,across?w:d,col);
  const panel=(u,h,v,w,l,col)=>quad(p(u-w/2,h,v),p(u+w/2,h,v),p(u+w/2,h+l,v),p(u-w/2,h+l,v),col);
  return {p,block,panel};
}

// Through the garden walls the casements sit inside a real opening.
// The annexe and chaplain's house have separate interior models, so
// their frames stand proud of the wall and enclose a shadowed rebate.
export function casement({p,block,panel},u,sill,w,h,shutters=false,depth=0,industrial=false) {
  const head=sill+h, v=depth+.027, sash=industrial?iron:0xe4dfce;
  const border=industrial?.09:.123;
  surface(16);
  for(const k of pair) {
    block(u+k*(w+border)/2,sill,.043,border,h,.104,industrial?ledge:chalk);
    block(u+k*(w/2-.018),sill,.021,.046,h,.091,0x8d8a7a);
  }
  block(u,sill-.122,.083,w+.41,.121,.336,ashlar);
  block(u,sill-.168,.022,w+.282,.046,.183,ledge);
  if(industrial) {
    surface(37);
    block(u,head,.035,w+.41,.248,.14,brick);
    surface(16);
    block(u,head+.248,.062,w+.495,.074,.179,ledge);
  }else{
    block(u,head,.035,w+.27,.159,.113,chalk);
    block(u,head+.159,.078,w+.45,.076,.209,ashlar);
  }
  surface(15,roomAt(p(u,sill,0),industrial?.18:.55));
  block(u,sill,v,w,h,.029,industrial?0x435151:0x414e51);
  surface(17);
  for(const k of pair) block(u+k*(w/2-.047),sill,v*.5,.079,h,.082+Math.abs(v),sash);
  block(u,sill,v,.066,h,.088,sash);
  for(const k of [0,1]) block(u,sill+k*(h-.061),v,w,.061,.077,sash);
  const rows=industrial?5:3;
  for(let i=1;i<rows;i++) block(u,sill+h*i/rows,v,w,.033,.057,sash);
  if(industrial || w>1.19)
    for(const k of pair) block(u+k*w/4,sill,v,.029,h,.054,sash);
  if(!shutters) {
    surface(0);
    return;
  }
  // Hinges on the wall side, a framed panel below the louvres.
  const half=w*.46;
  for(const k of pair) {
    const a=u+k*(w/2+border+half/2+.035);
    block(a,sill,.079,half,h,.064,green);
    panel(a,sill+.074,.114,half-.12,h-.148,0x303f38);
    panel(a,sill+.104,.12,half-.166,h*.32,0x566b59);
    for(let i=0;i<11;i++) {
      const t=sill+h*(.404+i*.048), r=(half-.108)/2;
      quad(p(a-r,t,.15),p(a+r,t,.15),p(a+r,t+.069,.115),p(a-r,t+.069,.115),0x637762);
    }
    for(const t of [.15,h-.21]) block(a-k*(half/2-.015),sill+t,.115,.071,.104,.061,iron);
    block(a,sill-.065,.164,.057,.15,.048,iron);
  }
  surface(0);
}

export function doorHood({block,p},width,h,deep,light=false) {
  const r=width/2+.116;
  surface(16);
  for(const k of pair) {
    block(r*k,.145,.088,.184,h-.145,.143,chalk);
    block(r*k,.04,.089,.241,.415,.212,ledge);
    block(r*k,h-.14,.109,.243,.14,.197,ashlar);
    if(deep) {
      block(r*k,h+.12,.31,.126,.134,.58,green);
      for(const s of pair) {
        const x=r*k+s*.052;
        tri(p(x,h-.311,.202),p(x,h+.12,.202),p(x,h+.12,.57),green);
      }
    }
  }
  block(0,h,.081,width+.451,.149,.125,chalk);
  block(0,h+.149,.117,width+.55,.092,.238,ashlar);
  if(deep) {
    surface(4);
    const w=r+.277;
    quad(p(-w,h+.42,0),p(w,h+.42,0),p(w,h+.261,.749),p(-w,h+.261,.749),slate);
    block(0,h+.211,.735,w*2,.076,.066,zinc);
  }
  if(light) {
    const u=-r-.315;
    surface(0);
    block(u,2.08,.168,.11,.32,.126,iron);
    block(u,2.36,.3,.055,.045,.36,iron);
    ring(...p(u,2.218,.42),.177,.147,.052,iron,8);
    // A shaded oil lamp follows the household schedule without a projected light.
    surface(2,49);
    block(u,1.923,.42,.204,.295,.204,0xdacca9);
    surface(0);
    for(const a of pair) for(const b of pair) block(u+a*.104,1.923,.42+b*.104,.018,.302,.018,iron);
    block(u,1.891,.42,.25,.043,.25,iron);
  }
  surface(0);
}

// Each casting drains the gutter above it. The lower shoe discharges
// out beyond the stone plinth. Keep all the clips close to the masonry.
export function rainPipe({p,block},u,h,overhang=.52) {
  surface(0);
  const v=.218;
  ring(...p(u,.171,v),.056,h-.72,.05,zinc,8);
  for(const t of [.23,h*.43,h-.69]) {
    block(u,t,v*.5,.069,.048,v,iron);
    ring(...p(u,t,v),.067,.056,.067,iron,8);
  }
  block(u,h-.558,v,.215,.253,.208,zinc);
  block(u,h-.34,v,.276,.063,.268,iron);
  block(u,h-.293,(v+overhang)/2,.109,.145,overhang-v+.13,zinc);
  block(u,.113,v+.059,.127,.108,.222,zinc);
  block(u,.126,v+.173,.089,.076,.012,0x262c28);
}

// Pear cordons trained against the limewash. The horizontal wires and
// woody arms remain in winter. New leaves are on the seasonal surface.
export function espalier({p,block},u,sign,rng) {
  surface(0);
  for(let i=0;i<4;i++) block(u,.61+i*.473,.157,1.024,.013,.014,iron);
  const shoot=(a,h,b,t,r)=>{
    const d=Math.hypot(b-a,t-h),dx=r*(t-h)/d,dy=r*(a-b)/d;
    quad(p(a-dx,h-dy,.184),p(a+dx,h+dy,.184),p(b+dx,t+dy,.184),p(b-dx,t-dy,.184),0x64513a);
  };
  shoot(u,-.08,u+.031*sign,2.27,.024);
  for(let i=0;i<4;i++) for(const k of pair) {
    const h=.61+i*.473, w=k*(.415+.08*rng());
    surface(0);
    shoot(u,h-.121,u+w*.33,h,.015);
    shoot(u+w*.33,h,u+w,h+.012,.012);
    for(let j=0;j<4;j++) {
      const a=u+w*(.25+.245*j),l=.17+.24*rng(),b=a+k*.09*rng();
      surface(0);
      shoot(a,h,b,h+l,.008);
      surface(93);
      for(let m=0;m<6;m++) {
        const f=m/6,x=a+(b-a)*f,z=h+f*l,r=(m%2?1:-1)*(.07+.055*rng());
        const root=p(x,z,.187),tip=p(x+r,z+.08,.215+rng()*.055);
        const c=tint(0x526d38,.85+.4*rng());
        tri(root,p(x+r*.78,z+.009,.22),tip,c);
        tri(root,p(x+r*.23,z+.082,.21),tip,tint(c,1.16));
      }
    }
  }
}

// The outer faces of the cottage have painted shutters, the inner faces
// have deep timber linings. Leave the existing pane and night light intact.
function cottageWindow({block,p},u,sill,width,h) {
  surface(0);
  for(const k of pair) {
    block(u+k*(width/2+.032),sill-.061,-.133,.08,h+.117,.071,0xb7946a);
    block(u+k*.043,sill+.82,-.073,.028,.166,.059,0xb79559);
    const a=u+k*(width/2+.123+width*.23+.035);
    for(const t of [.15,h-.21]) {
      block(a,sill+t,.235,.505,.034,.029,iron);
      for(const m of [-1,0,1]) block(a+m*.193,sill+t+.007,.252,.016,.018,.009,0xa19576);
    }
  }
  block(u,sill-.072,-.117,width+.21,.073,.255,0x996e47);
  block(u,sill+h,-.126,width+.15,.069,.066,0xc6a375);
  // Spring clips and the separate bevelled edge of the shutter panels.
  register(p(u,sill+h/2,0),1.75,()=>{
    surface(0);
    for(const k of pair) {
      const a=u+k*(width/2+.123+width*.23+.035);
      for(const t of [.114,.683])
        block(a,sill+t,.233,.43,.025,.032,0x779079);
      for(const m of pair)
        block(a+m*.203,sill+.126,.232,.023,.558,.032,0x657e68);
      block(a,sill-.074,.272,.069,.023,.044,iron);
      block(a,sill-.048,.292,.023,.096,.013,iron);
    }
  });
}

function cottageRoof(x,y,z,w,d,rise,ridge) {
  const a=(w+1)/2,b=(d+1)/2;
  surface(0);
  for(const i of pair) for(const j of pair) {
    const edge=(t,u,h)=>[x+i*(a*(1-t)+.06*t+u),y+rise*t+h,z+j*(b*(1-t)+ridge*t/2-u)];
    for(const s of pair)
      quad(edge(0,0,.073),edge(1,0,.073),edge(1,.067*s,.002),edge(0,.067*s,.002),s>0?0x616b6d:0x454e50);
  }
  // Narrow leading edges catch the light on the long slate slopes.
  for(const k of pair) {
    register([x+k*a*.5,y+rise*.5,z],b+.18,()=>{
      surface(0);
      for(let j=1;j<19;j++) {
        const t=j/19,l=b*(1-t)+ridge*t/2-.066;
        const v=(u,r,h)=>[x+k*(a*(1-r)+.06*r),y+r*rise+h,z+u];
        quad(v(-l,t,.009),v(l,t,.009),v(l,t+.003,.009),v(-l,t+.003,.009),0x384548);
      }
    });
    for(let i=-6;i<=6;i++) {
      box(x+k*(w/2+.213),y-.292,z+i,.394,.109,.099,0x73583f);
      box(x+k*(w/2+.313),y-.337,z+i,.149,.068,.078,0x866d50);
    }
  }
}

export function yardWall({site:s,x,z,w,d},y) {
  const axis=w<d?'x':'z',side=Math.sign(axis==='x'?x-s.x:z-s.z);
  const face=elevation(x,y,z,axis,side),{block,panel}=face;
  const garden=s.key==='gardener',store=s.key==='store',span=Math.max(w,d);
  const outside=elevation(x+(axis==='x'?side*.1:0),y,z+(axis==='z'?side*.1:0),axis,side);
  const top=s.h-.16, wall=garden?0xe1d3b4:store?0x9c6553:0xcaba9f;
  const n=store?(span>3?1:0):Math.max(1,Math.floor(span/(garden?3.15:2.8)));
  const lodging=s.key==='lodging', potting=s.key==='potting';
  const width=store?1.19:garden?1.24:potting?1.75:1.36;
  const sill=store?1.98:garden?1.024:1.18, h=store?.52:garden?1.93:potting?1.39:1.84;
  function masonry(u,w,b,t) {
    surface(store?37:30);
    block(u,b,0,w,t-b,.2,wall);
  }
  if(n) {
    let last=-span/2;
    for(let i=0;i<n;i++) {
      const u=span*((i+.5)/n-.5);
      masonry((last+u-width/2)/2,u-width/2-last,.42,top);
      masonry(u,width,.42,sill);
      masonry(u,width,sill+h,top);
      last=u+width/2;
      if(store) {
        surface(0);
        block(u,sill,0,width,h,.071,0x302d29);
        // Recessed air inlet with canted timber louvres and iron guards.
        for(let k=0;k<6;k++) {
          const h=sill+k*.087;
          quad(face.p(u-width/2,h+.078,.04),face.p(u+width/2,h+.078,.04),
            face.p(u+width/2,h,.142),face.p(u-width/2,h,.142),0x766750);
          block(u,h,.14,width,.016,.014,0x493b30);
        }
        for(const i of pair) {
          block(u+i*.607,sill-.036,.117,.07,h+.068,.084,0x554437);
          block(u+i*.29,sill,.16,.027,h,.026,iron);
        }
        surface(16);
        block(u,sill-.079,.061,1.41,.082,.295,ledge);
        surface(37);
        for(let j=-5;j<=5;j++)
          block(u+j*.124,sill+h+.014,.114,.116,.206,.044,j%3?0x884d3c:0x9f604a);
      }else{
        // The beds in the lodging get domestic sashes. Keep the broad iron
        // lights above the benches clear of the potting shed eaves.
        casement(outside,u,sill,width,h,garden,-.124,!garden&&!lodging);
        if(garden) {
          cottageWindow(face,u,sill,width,h);
          // Latticed vents to the loft above the inhabited rooms.
          surface(16);
          block(u,3.758,.111,.838,.463,.079,ashlar);
          panel(u,3.81,.157,.71,.35,0x353e37);
          for(let m=0;m<5;m++) block(u,3.83+m*.065,.168,.715,.039,.041,green);
        }
      }
    }
    masonry((last+span/2)/2,span/2-last,.42,top);
  }else masonry(0,span,.42,top);
  surface(16);
  block(0,-.41,0,span,.83,.295,ledge);
  block(0,.42,.026,span,.081,.254,ashlar);
  if(garden && axis==='z' && side>0) {
    const k=Math.sign(x-s.x);
    espalier(face,k*(span/2-.805),k,randomStream(k+1895));
  }
  surface(0);
}

export function yardHead({site:s,x,z,axis,side,opening},y,head) {
  const face=elevation(x,y,z,axis,side),{block}=face;
  const home=s.key==='gardener';
  surface(s.key==='store'?37:30);
  block(0,head,0,opening,s.h-head-.16,.2,home?0xe1d3b4:s.key==='store'?0x9c6553:0xcaba9f);
  if(home) {
    doorHood(face,opening,head,axis==='z',axis==='z' && side>0);
    surface(0);
    for(const sign of pair) {
      for(const n of [-1,0,1]) block(sign*(opening/2+.11)+n*.041,.53,.164,.018,1.986,.014,0xbca988);
      block(sign*(opening/2+.11),2.513,.185,.209,.057,.044,ledge);
    }
    if(axis==='z') {
      for(let n=-3;n<=3;n++) {
        const a=n*.297;
        quad(face.p(a,head+.445,.01),face.p(a+.02,head+.445,.01),
          face.p(a+.02,head+.273,.75),face.p(a,head+.273,.75),zinc);
      }
    }
    surface(15,57);
    block(0,head+.448,.109,opening*.79,.328,.032,0x53666a);
    surface(17);
    for(let k=-2;k<=2;k++) block(k*opening*.192,head+.445,.147,.035,.336,.04,chalk);
    for(const h of [head+.413,head+.776]) block(0,h,.14,opening*.84,.048,.066,chalk);
  }else{
    surface(16);
    block(0,head,.093,opening+.4,.21,.224,ashlar);
    block(0,head+.21,.107,opening+.5,.065,.264,ledge);
    surface(0);
    // Stone wheel guards and iron straps where the barrow clears the jambs.
    for(const k of pair) {
      const u=k*(opening/2+.17);
      block(u,.024,.196,.192,.413,.192,ledge);
      block(u,.437,.196,.208,.046,.208,iron);
      block(u,.483,.196,.161,.053,.151,ashlar);
      block(k*(opening/2+.046),.51,.127,.094,.54,.031,iron);
      for(const h of [.57,.97,2.28])
        block(k*(opening/2+.046),h,.152,.04,.043,.026,0x86735c);
    }
  }
  surface(0);
}

export function stack(x,y,z,h,wide=false,smoke=false) {
  const w=wide?1.02:.774;
  surface(37);
  box(x,y,z,w,h,.69,brick);
  for(const [dh,offset,height] of [[-.39,.049,.072],[-.19,.105,.19]])
    box(x,y+h+dh,z,w+offset,height,.69+offset,0x885141);
  surface(16);
  box(x,y+h,z,w+.197,.12,.908,ledge);
  surface(0);
  for(const k of (wide?pair:[0])) {
    const u=x+.224*k;
    ring(u,y+h+.12,z,.171,.41,.136,0x985f48,10);
    ring(u,y+h+.53,z,.157,.062,.158,0xb4785d,10);
    ring(u,y+h+.592,z,.109,.006,.109,0x3d3732,10);
    if(smoke && k<=0) hearth([u,y+h+.598,z]);
  }
}

// Hipped roofs, with a stone string below the eaves and a zinc gutter.
// The two long fronts take the downpipes, clear of the doors.
export function roofTrim(x,y,z,w,d,h,overhang=.5) {
  const long=w>d;
  for(const k of pair) {
    for(const axis of ['x','z']) {
      const across=axis==='x',span=across?d:w;
      const face=elevation(x+(across?k*w/2:0),y,z+(across?0:k*d/2),axis,k);
      const {block}=face;
      surface(16);
      block(0,h-.462,.046,span+.221,.097,.204,ashlar);
      block(0,h-.365,.071,span+.294,.188,.251,chalk);
      block(0,h-.22,.149,span+.53,.083,.302,ledge);
      surface(0);
      block(0,h-.172,overhang,span+2*overhang,.107,.122,zinc);
      block(0,h-.076,overhang+.041,span+2*overhang,.041,.068,iron);
      if(across!==long) for(const side of pair) rainPipe(face,side*(span/2-.38),h,overhang);
    }
  }
}

export function gardenRoof(kind,x,y,z,w,d,h,roof) {
  const home=kind==='gardener', store=kind==='store';
  const rise=Math.min(3.9,w*.34),ridge=d-w*.79;
  roof(0,h,0,d+1,w+1,rise,ridge,.12,store?0x655952:slate);
  roofTrim(x,y,z,w,d,h);
  box(x,y+h+rise-.04,z,.21,.129,ridge+.18,0x475151);
  if(store) return;
  if(kind==='lodging'||kind==='potting'){
    // The lodging range is set against the north wall of the common room.
    // The potting shed has no furnace of its own.
    if(kind==='lodging')stack(x-3.17,y+h-.2,z-1.87,2.57,false,true);
    for(const k of pair){
      const X=x+k*(w/2+.19);
      surface(61);
      for(let i=-d/2+.7;i<d/2-.3;i+=1.12)
        box(X,y+h-.27,z+i,.42,.11,.117,0x74543c);
      if(kind==='potting'){
        surface(0);
        // Each ridge vent has a zinc weathering strip over its louvres.
        for(const offset of [-9,-3,3,9]){
          if(k<0){
            box(x,y+h+rise-.27,z+offset,.86,.56,2.84,iron);
            box(x,y+h+rise+.29,z+offset,.99,.064,2.95,slate);
          }
          for(let j=0;j<3;j++)box(x+k*.432,y+h+rise+j*.098,z+offset,.078,.044,2.81,zinc);
        }
      }
    }
    surface(0);
    return;
  }
  if(home) {
    cottageRoof(x,y+h,z,w,d,rise,ridge);
    // Follow the range below, keeping the collar tight to the slates.
    const flue=x-4.74;
    stack(flue,y+h-.12,z-.68,2.82,false,true);
    surface(0);
    for(const k of pair) {
      const X=flue+k*.405;
      const H=y+h+rise*(X-x+(w+1)/2)/((w+1)/2-.06);
      box(X,H-.052,z-.68,.087,.207,.823,zinc);
    }
    // Broad eaves shelter the loft vents. Thin raised bands and
    // staggered returns at the corners bind the elevations together.
    surface(16);
    for(const t of [3.49,4.48]) for(const k of pair) {
      const c=t===3.49?ashlar:chalk;
      box(x+k*(w/2+.111),y+t,z,.092,.082,d+.314,c);
      box(x,y+t,z+k*(d/2+.111),w+.13,.082,.092,c);
    }
    for(const i of pair) for(const j of pair) {
      for(let n=0;n<10;n++) {
        const a=n%2?.334:.491,b=n%2?.491:.334;
        box(x+i*(w/2+.149-a/2),y+.504+n*.421,z+j*(d/2+.149-b/2),a,.401,b,n%3?0xddd1ba:0xd5c9b3);
      }
    }
  }else{
    // A taller common flue above the bank of boilers. Its shaft starts
    // inside the hip, below the roof plane even at the narrow end.
    stack(x,y+h,z-4.52,rise+2.35,true,true);
    surface(37);
    for(const a of pair) for(const b of pair)
      box(x+a*(w/2-.066),y+.474,z+b*(d/2-.066),.468,h-.94,.468,brick);
    surface(0);
    for(const k of pair) {
      box(x+k*.38,y+h+rise-.256,z+.62,.073,.674,3.83,iron);
      for(let i=0;i<5;i++) box(x+k*.45,y+h+rise+i*.091,z+.62,.118,.047,3.91,zinc);
    }
    box(x,y+h+rise+.41,z+.62,1.28,.093,4.22,slate);
  }
  surface(0);
}

// The flags linking both houses are laid with the surrounding walks.
export function gardenWalk(home,terrain) {
  const rng=randomStream(2611);
  const y=terrain(home.x,home.z),z=home.z+home.d/2;
  // A narrow bed below each espalier. Irises grow from fans of leaves.
  for(const k of pair) {
    const x=home.x+k*3.25;
    surface(36);
    box(x,y-.126,z+.45,4.12,.213,.708,0x5a4936);
    surface(37);
    for(let i=0;i<15;i++) box(x-1.96+i*.28,y-.07,z+.811,.271,.183,.105,0x99735a);
    for(const s of pair) box(x+s*2.066,y-.036,z+.445,.098,.15,.716,0x916d55);
    for(let i=0;i<27;i++) {
      const u=x+3.89*(rng()-.5),v=z+.26+.39*rng(),h=y+.089;
      surface(3);
      const a=rng()*Math.PI;
      for(let j=-3;j<=3;j++) {
        const t=a+j*.23,d=.099*j,dx=Math.sin(t),dz=Math.cos(t),l=.31+rng()*.26;
        const p=(r,b,w)=>[u+dx*r+w*dz,h+b,v+dz*r-w*dx];
        const c=tint(0x657951,.76+.45*rng());
        const tip=p(d,l-.34*Math.abs(d),0);
        quad(p(0,0,-.016),p(d*.38,l*.57,-.026),p(d*.38,l*.57,.026),p(0,0,.016),c);
        tri(p(d*.38,l*.57,-.026),tip,p(d*.38,l*.57,.026),tint(c,1.08));
      }
    }
  }
  workThresholds(terrain);
  surface(0);
}

// A short bed of worn brick at the forcing doors keeps barrow wheels
// off the soil. The service doors have coarser stone flags. Set the
// whole field on one backing rather than drawing six faces per paver.
function workThresholds(terrain) {
  const rng=randomStream(7183);
  for(const {x,z,site,axis,opening,side,inside} of gardenDoors) {
    const key=site.key,back=key==='saloon';
    if(inside || key==='wing' || back && side>0 ||
      key==='stove' && side>0 || key==='gardener' && axis==='z' && side<0) continue;
    const forcing=site.h<2;
    const width=back?5.08:opening+.17,depth=back?.66:forcing?.72:.86;
    const start=back?1.64:.365;
    const {p,block}=elevation(x,terrain(x,z),z,axis,side);
    surface(16);
    block(0,-.068,start+depth/2,width,.081,depth,0x706455);
    const rows=forcing?5:2,cols=forcing?6:back?8:3;
    const colour=forcing?0xaa7155:key==='store'||key==='stove'?0x918574:0xb7a88f;
    const gap=forcing?.004:.006;
    for(let j=0;j<rows;j++) {
      const v=start+j*depth/rows+gap,w=start+(j+1)*depth/rows-gap;
      for(let i=0;i<cols+j%2;i++) {
        const t=i-(j%2)*.5;
        const u=(Math.max(0,t)/cols-.5)*width+gap,r=(Math.min(cols,t+1)/cols-.5)*width-gap;
        const h=.017+.003*rng();
        quad(p(u,h,v),p(r,h,v),p(r,h,w),p(u,h,w),tint(colour,.85+.21*rng()));
      }
    }
  }
}
