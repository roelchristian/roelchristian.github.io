// The old sandstone drum is carried up to the gallery. All four floors,
// stair treads and walking positions share the same local metre grid.
import {CASTLE} from './castlePlan.js';
import {refractor} from './castleScope.js';
import {box,ring,quad,tri,TAU,tint,surface,randomStream} from './mesh.js';
import {inscription} from './lettering.js';
import {carveBasRelief} from './sarnRelief.js';

const {x:X,y:Y,z:Z}=CASTLE;
const PI=Math.PI, cos=Math.cos, sin=Math.sin;
const oak=0x795137, walnut=0x513524,stone=0xb6a385,lime=0xddd0b2,iron=0x363a3a,
  brass=0xc5a15c,red=0x773b32,paper=0xe6d8b6, baize=0x374f43, slate=0x49504f;
const p=(x,y,z)=>[X+x,Y+y,Z+z];
const B=(x,y,z,...args)=>box(...p(x,y,z),...args);
const C=(x,y,z,...args)=>ring(...p(x,y,z),...args);
const radial=(a,y,r)=>p(r*cos(a),y,r*sin(a));
const fixtures=[
  [[-2.73,0,.74,2.18],[0,-2.7,1.65,.72],[1.84,-1.96,.75,.74]],
  [[0,-2.52,1.72,.83],[0,-1.55,.66,.7],[-2.55,-.19,.83,2.08],
    [2.77,-.26,.48,1.36],[-1.86,-2.05,.68,.68]],
  [[0,-2.56,1.85,.75],[-2.84,0,.5,.61],[2.69,-.22,.7,1.53]],
  [[0,-2.75,1.52,.66]]
];
export function castleStep(camera,x,z,mounted=false) {
  const a=x-X,b=z-Z;
  if(Math.abs(a)>6 || Math.abs(b)>6) return null;
  const r=Math.hypot(a,b),level=camera?.inCastle?camera.castleLevel:0;
  if(mounted) return r<5.65?false:null;
  if(r>=5.25 && !level) {
    if(camera) camera.inCastle=false;
    return null;
  }
  if(level===3) {
    // Signed extent against the eight faces of the lantern.
    const wall=Math.max(Math.abs(a),Math.abs(b),(.70710678)*(Math.abs(a)+Math.abs(b)));
    if(r>4.76 || r<.64 || wall>3.10 && wall<3.76 && Math.abs(b)>.65) return false;
  } else if(r>3.07 && (level || a<0 || Math.abs(b)>.48)) return false;
  if(Math.abs(a)<1.53 && b>.79 && b<3.39) return false;
  for(const [u,v,w,d] of fixtures[level])
    if(Math.abs(a-u)<.20+w/2 && Math.abs(b-v)<.20+d/2) return false;
  if(camera) {
    camera.inCastle=r<5.04;
    camera.castleLevel=level;
  }
  return true;
}

// Wind round the end of the newel. The first and last five treads
// are straight. A flight always stops on the next landing.
function winding(i,r=.79) {
  const angle=PI*Math.max(0,Math.min(1,(i-5)/10));
  return [cos(angle)*r,1.94+sin(angle)*r-.2*Math.max(0,5-i,i-15),angle];
}
export function enterCastleStair(c,dx,dz) {
  if(!c.inCastle || dz<=Math.hypot(dx,dz)*.48 || c.z>Z+.79 || c.z+dz<=Z+.79) return false;
  const u=c.x+dx-X,down=u<0;
  if(Math.abs(Math.abs(u)-.79)>.55 || (down?c.castleLevel===0:c.castleLevel===3)) return false;
  const {x,y,z,yaw,pitch}=c;
  c.stair={castle:true,down,time:0,from:{x,y,z,yaw,pitch}};
  return true;
}
export function walkCastleStair(c,dt,eye,skip=false) {
  const s=c.stair;
  const t=skip?1:Math.min(1,(s.time+=dt)/3.65);
  const walk=Math.max(0,Math.min(1,(t-.1)/.8)),f=s.down?1-walk:walk;
  const [a,b,angle]=winding(f*20);
  const y=Y+eye+4*(c.castleLevel+(s.down?f-1:f));
  const yaw=angle+(s.down?0:PI),pitch=s.down?-.56:.12;
  const k=t<.1?1-10*t:Math.max(0,10*t-9), blend=k*k*(3-2*k);
  const end=t<.1?s.from:{x:X+a,y,z:Z+.37,yaw:0,pitch:-.19};
  const diff=end.yaw-yaw;
  Object.assign(c,{x:X+a+(end.x-X-a)*blend,z:Z+b+(end.z-Z-b)*blend,
    y:y+(end.y-y)*blend,yaw:yaw+Math.atan2(sin(diff),cos(diff))*blend,
    pitch:pitch+(end.pitch-pitch)*blend});
  if(t===1) {
    c.castleLevel+=s.down?-1:1;
    c.stair=null;
  }
}

function staircase(h) {
  surface(17);
  const at=(i,r,y)=>{
    const [x,z]=winding(i,r);
    return p(x,h+y,z);
  };
  for(let i=0;i<20;i++) {
    const y=(i+1)*.2;
    const tread=v=>[at(i,.22,v),at(i,1.36,v),at(i+1,1.36,v),at(i+1,.22,v)];
    const top=tread(y),bottom=tread(y-.2);
    quad(...top,tint(oak,i%2?1.07:.98));
    quad(...bottom,walnut);
    for(let j=0;j<3;j++) quad(top[j],bottom[j],bottom[j+1],top[j+1],j===0?oak:walnut);
    for(const r of [.25,1.31]) {
      if(r===.25 && i%2===1) continue;
      const n=i+(r===.25?2:1);
      const rail=(j,k)=>at(j,r+k,.2*j+1.04);
      quad(rail(i,-.04),rail(n,-.04),rail(n,.04),rail(i,.04),oak);
      for(const k of [-.04,.04]) quad(rail(i,k),rail(n,k),at(n,r+k,.2*n+.97),at(i,r+k,.2*i+.97),walnut);
      ring(...at(i,r,y-.10),.025,.94,.025,iron,5);
    }
  }
  C(0,h,1.94,.23,4,.23,walnut,10);
  B(0,h,1.43,.45,4,1.04,walnut);
  for(const s of [-1,1]) {
    B(1.33*s,h,.95,.10,4,.10,oak);
    B(.23*s,h,.93,.08,4,.08,oak);
  }
}

function floor(h,r) {
  const upper=h>.1;
  surface(upper?17:16);
  // Break the floor into planks, with the trimmers either side of the well.
  const edge=x=>Math.sqrt(Math.max(0,r*r-x*x));
  const cuts=[-r,-1.36,1.36,r];
  for(let j=0;j<3;j++) for(let i=0;i<12;i++) {
    const dx=(cuts[j+1]-cuts[j])/12;
    const x=cuts[j]+i*dx,u=x+dx;
    const z=t=>upper && j===1?.94:edge(t);
    const panel=y=>[p(x,y,-edge(x)),p(u,y,-edge(u)),p(u,y,z(u)),p(x,y,z(x))];
    const top=panel(h),base=panel(h-.19);
    quad(...top,tint(upper?oak:stone,1-(i%3)*.045));
    if(upper) {
      quad(...base,h===4?lime:walnut);
      for(let k=1;k<4;k+=2) quad(top[k],top[(k+1)%4],base[(k+1)%4],base[k],walnut);
    }
  }
  if(upper) {
    // Rear edge of the stairwell follows the same winders as the stair.
    // The outside gallery continues in an unbroken ring behind it.
    const edgePoint=(k,outer)=>{
      const a=k*PI/20,x=1.36*cos(a);
      return [x,outer?edge(x):1.94+1.36*sin(a)];
    };
    for(let i=0;i<20;i++) {
      const cover=(j,k,v)=>{const [x,z]=edgePoint(j,k);return p(x,v,z);};
      for(const y of [h,h-.19])
        quad(cover(i,false,y),cover(i,true,y),cover(i+1,true,y),cover(i+1,false,y),y===h?oak:walnut);
      for(const outer of [true,false])
        quad(cover(i,outer,h),cover(i+1,outer,h),cover(i+1,outer,h-.19),cover(i,outer,h-.19),walnut);
    }
  }
  if(upper) for(const x of [-1.36,1.36]) B(x,h-.21,2.05,.10,.21,2.22,walnut);
  if(h===12) {
    // Guard the unused half of the opening at the head of the last flight.
    for(const x of [-1.36,.24,1.36]) {
      B(x,h,1.43,.066,.91,.064,iron);
      B(x,h,.95,.091,1,.091,walnut);
      B(x,h+.91,1.45,.082,.073,1.06,oak);
    }
    B(.8,h+.91,.95,1.21,.073,.077,oak);
    for(let i=0;i<=5;i++) B(.32+i*.18,h,.95,.025,.95,.032,iron);
    for(let i=0;i<12;i++) {
      const a=i*PI/12;
      const post=(k,y,r)=>p(r*cos(k),h+y,1.94+r*sin(k));
      B(1.355*cos(a),h,1.94+1.355*sin(a),.045,.95,.045,iron);
      const b=a+PI/12;
      quad(post(a,.98,1.31),post(a,.98,1.4),post(b,.98,1.4),post(b,.98,1.31),oak);
      for(const r of [1.31,1.4])
        quad(post(a,.98,r),post(a,.91,r),post(b,.91,r),post(b,.98,r),walnut);
    }
  }
}

function drum() {
  const rand=randomStream(1805);
  const rad=TAU/32;
  surface(16);
  for(let i=0;i<32;i++) {
    const a=i*rad,b=a+rad;
    const field=(r,y)=>[radial(a,y,r),radial(b,y,r)];
    for(let level=0;level<3;level++) {
      // Set the upper north light a bay off the axis of the regulator.
      const shifted=level===2 && i>=13 && i<=17 ? i+2 : i;
      const side=Math.round(shifted/8)%4;
      const opening=shifted%8===0 || shifted%8===7;
      const h=level*4,door=!level && !side,light=opening && (side!==1 || level===2);
      const sill=h+(door?0:level?1.05:1.71),lintel=h+(door?2.76:level?2.98:2.65);

      const strip=(r,l,t,col)=>{
        const [A,B]=field(r,l),[D,C]=field(r,t);
        quad(A,B,C,D,col);
      };
      const face=(l,t)=>{
        if(t<=l) return;
        strip(5,l,t,0x867c6c);
        strip(3.33,l,t,level?lime:0xa7987f);
        // Each facing stone uses the same plane as its bay. Stagger the
        // joints within each course instead of assembling solid boxes.
        const rows=Math.max(1,Math.round((t-l)/.33)),dh=(t-l)/rows;
        for(let j=0;j<rows;j++) {
          const y=l+j*dh;
          const pt=(k,v)=>p(5.016*(cos(a)*(1-k)+cos(b)*k),v,5.016*(sin(a)*(1-k)+sin(b)*k));
          const split=rand()<.36?.32+.38*rand():1;
          for(const [u,v] of split===1?[[0,1]]:[[0,split],[split,1]]) {
            const lo=u+.012,hi=v-.012;
            quad(pt(lo,y+.012),pt(hi,y+.019),pt(hi-.007,y+dh-.013),pt(lo+.016,y+dh-.009),
              tint(y<.9?0x968b74:stone,.84+rand()*.26));
          }
        }
      };
      if(!light) face(h,h+4);
      else {
        face(h,sill);face(lintel,h+4);
        for(const y of [sill,lintel]) quad(radial(a,y,3.33),radial(b,y,3.33),radial(b,y,5),radial(a,y,5),stone);
        const e=shifted%8===0?b:a;
        quad(radial(e,sill,3.33),radial(e,sill,5),radial(e,lintel,5),radial(e,lintel,3.33),stone);
        if(!door && shifted%8===0) {
          const angle=side*PI/2-(level===2 && side===2?PI/8:0);
          const beam=(q,y,w,height,col)=>B(4.57*cos(angle)-q*sin(angle),y,4.57*sin(angle)+q*cos(angle),
            .095,height,w,col,angle);
          for(const q of [-.86,0,.86]) beam(q,sill,.068,lintel-sill,walnut);
          for(const y of [sill,(sill+lintel)/2,lintel-.05]) beam(0,y,1.82,.055,oak);
          for(const k of [-.42,.42]) beam(k,sill,.026,lintel-sill,iron);
        }
      }
    }
    // The lower vault springs from the inside face, clear of the stair.
    if(i<4 || i>=12) {
      for(let j=0;j<5;j++) {
        const vault=k=>field(2.28+1.09*cos(k*PI/10),2.98+.82*sin(k*PI/10));
        const [u,v]=vault(j),[w,t]=vault(j+1);
        quad(u,v,t,w,tint(stone,.96+.04*(i%2)));
      }
    }
    for(const [h,k,r,s] of [[-.44,0,5.16,5.16],[11.55,11.8,5,5.16],[11.8,12,5.16,5.16],[12,11.965,5.16,4.5]])
      quad(radial(a,h,r),radial(b,h,r),radial(b,k,s),radial(a,k,s),stone);
  }
  // Carry the telescope platform on paired oak beams resting in the drum.
  surface(17);
  for(const z of [-.49,.49]) B(0,11.50,z,6.66,.32,.24,walnut);
  surface(16);
  // Recut portal with an open, iron-strapped door inside the deep reveal.
  for(const s of [-1,1]) for(let j=0;j<6;j++)
    B(4.97,j*.4,1.08*s,.28,.39,.31,tint(stone,1+.06*(j%2)));
  for(let i=0;i<11;i++) {
    const key=(k,r,x=5.124)=>p(x,2.32+.46*r*sin(k*PI/11),r*cos(k*PI/11));
    quad(key(i,.93),key(i+1,.93),key(i+1,.93,4.79),key(i,.93,4.79),stone);
    quad(key(i,1.26),key(i+1,1.26),key(i+1,1.26,4.79),key(i,1.26,4.79),stone);
    quad(key(i,.93),key(i+1,.93),key(i+1,1.26),key(i,1.26),tint(lime,1-.07*(i%3)));
  }
  for(let i=0;i<9;i++) B(3.47+i*.17,0,.75,.166,2.41,.09,tint(oak,1-.05*(i%3)));
  for(const y of [.24,1.15,2.15]) {
    B(4.16,y,.694,1.51,.087,.032,iron);
    for(let i=0;i<5;i++) B(3.50+.32*i,y+.043,.666,.027,.027,.034,0x242223);
  }
  B(3.57,.88,.666,.13,.26,.086,iron);
  B(3.57,1.024,.58,.14,.031,.092,brass);
  B(5,2.99,0,.27,.95,1.49,lime);
  B(5.02,3.91,0,.37,.09,1.65,stone);
  carveBasRelief((u,v,d)=>p(5.142+d*.001,3.60+v*.00037,-u*.00037),stone);
  inscription('MDCCCV',(u,v)=>p(5.145,3.079+v*.017,-u*.017),walnut);
}

// Shuttered oak lantern. The two halves of the shallow metal roof leave
// the meridian open, with the movable panels parked against the seams.
function lantern() {
  const R=3.42, half=R*Math.tan(PI/8);
  surface(17);
  for(let i=0;i<8;i++) {
    const a=i*PI/4,door=i%4===0;
    const piece=(q,y,r,w,h,d,col)=>B(r*cos(a)-q*sin(a),12+y,r*sin(a)+q*cos(a),d,h,w,col,a);
    piece(-half,0,R,.19,3.79,.22,walnut);
    piece(0,3.43,R,2*half,.30,.23,oak);
    piece(0,3.69,R,2*half+.21,.14,.46,walnut);
    if(!door) {
      piece(0,0,R,2*half,.86,.13,0xa59572);
      for(let k=-4;k<=4;k++) piece(k*.29,.06,R+.082,.025,.79,.035,oak);
      piece(0,.82,R,2*half,.115,.31,oak);
      piece(0,0,R,2*half,.15,.20,walnut);
    }
    for(const s of [-1,1]) {
      piece(.92*s,0,R,.124,3.48,.19,oak);
      piece(1.15*s,door?0:.91,R+.115,.43,door?3.39:2.49,.095,0x4b5b4c);
      for(const y of [1.11,3.15]) piece(1.15*s,y,R+.17,.43,.068,.034,iron);
    }
    if(i!==0) piece(0,2.9,R,1.88,.077,.12,oak);
  }
  // Two pitched roof planes, cropped at the diagonal corners.
  surface(0);
  for(const s of [-1,1]) {
    const roof=(x,z)=>p(x,17.25-.373*Math.abs(z),z*s);
    const rows=[[.69,3.89],[1.61,3.89],[3.89,1.61]];
    for(let j=0;j<2;j++) {
      const [a,b]=rows[j],[c,d]=rows[j+1];
      quad(roof(-b,a),roof(b,a),roof(d,c),roof(-d,c),slate);
    }
    for(let j=-6;j<=6;j++) {
      const x=j*.57,k=Math.min(3.89,5.50-Math.abs(x));
      const seam=(u,v)=>{const q=roof(u,v);q[1]+=.027;return q;};
      quad(seam(x-.02,.69),seam(x+.02,.69),seam(x+.02,k),seam(x-.02,k),0x737a74);
    }
    B(0,16.87,s*.69,7.8,.17,.084,iron);
    const panel=(x,z)=>{const v=roof(x,z);v[1]+=.11;return v;};
    quad(panel(-3.86,.79),panel(3.86,.79),panel(3.86,1.49),panel(-3.86,1.49),0x697474);
    for(const x of [-3.57,-1.45,1.45,3.57]) B(x,15.67,1.1*s,.115,1.23,.115,oak);
  }
  // Lightning conductor on the northern ridge, with the lead clear of the slit.
  C(-3.41,16.94,-1.13,.034,1.54,.016,iron,7);
  C(-3.41,18.31,-1.13,.062,.074,.052,brass,7);
  // Light wrought balusters and a double handrail.
  for(let i=0;i<72;i++) {
    const a=i*TAU/72,b=(i+1)*TAU/72;
    B(5*cos(a),12,5*sin(a),.036,1.05,.036,iron,a);
    if(i%3===0) {
      C(5*cos(a),13.02,5*sin(a),.073,.115,.031,brass,6);
      B(5*cos(a),11.98,5*sin(a),.075,.19,.075,iron,a);
    }
    for(const y of [12.16,12.98]) {
      quad(radial(a,y,5),radial(b,y,5),radial(b,y+.064,5),radial(a,y+.064,5),iron);
      quad(radial(a,y+.064,4.96),radial(b,y+.064,4.96),radial(b,y+.064,5.04),radial(a,y+.064,5.04),iron);
    }
  }
}

function table(x,y,z,w,d) {
  surface(17);
  B(x,y+.71,z,w,.074,d,oak);
  B(x,y+.57,z,w-.1,.14,d-.13,walnut);
  for(const i of [-1,1]) for(const j of [-1,1]) {
    const a=x+i*(w/2-.087),b=z+j*(d/2-.087);
    C(a,y,b,.033,.61,.055,walnut,6);
    B(a,y+.08,b,.095,.047,.095,oak);
  }
  for(const k of [-.23,.23]) B(x+k*w,y+.62,z+d/2-.035,.05,.04,.09,brass);
}
function record(x,y,z) {
  B(x,y,z,.53,.027,.33,red);
  for(const s of [-1,1]) {
    B(x+s*.127,y+.024,z,.241,.017,.306,paper);
    for(let j=-4;j<5;j++) B(x+s*.128,y+.041,z+.03*j,.182-(j%3)*.015,.002,.004,walnut);
  }
}
function lamp(x,y,z) {
  surface(18);
  for(const [v,r,d,t,c] of [[0,.11,.038,.097,brass],[.038,.055,.14,.024,brass],
    [.178,.061,.025,.065,iron],[.203,.054,.13,.08,paper],[.333,.08,.082,.04,paper],
    [.415,.043,.101,.042,paper],[.295,.168,.128,.09,baize]])
    C(x,y+v,z,r,d,t,c,10);
  surface(17);
}
function stores() {
  surface(17);
  for(const x of [-2.98,-2.49]) for(const z of [-1,1]) B(x,0,z,.094,1.29,.095,walnut);
  for(let i=0;i<4;i++) for(let j=-3;j<4;j++) {
    const y=.153+i*.238,z=.27*j+(i%2)*.058;
    B(-2.72,y-.11,z,.71,.21,.235,tint(oak,1+.05*j));
    B(-2.355,y-.094,z,.024,.19,.202,tint(stone,1-.05*i));
  }
  B(0,0,-2.71,1.66,.76,.69,walnut);
  B(0,.76,-2.71,1.73,.095,.75,oak);
  for(const x of [-.62,.62]) B(x,.038,-2.347,.077,.78,.05,iron);
  B(0,.66,-2.313,.108,.15,.051,brass);
  for(let i=0;i<4;i++) {
    const x=-.58+i*.32;
    B(x,.853,-2.82,.047,1.53,.05,oak);
    B(x,.86,-2.81,.17,.27,.09,iron);
    B(x,2.37,-2.82,.23,.06,.071,walnut);
  }
  B(-.10,1.76,-2.784,1.59,.073,.095,walnut);
  for(const [y,r,h,t,c] of [[0,.33,.93,.34,oak],[.06,.34,.075,.344,iron],
    [.79,.353,.074,.355,iron],[.93,.32,.024,.32,walnut]]) C(1.84,y,-1.96,r,h,t,c,12);
  lamp(1.84,.96,-1.96);
}

function cabinet() {
  table(0,4,-2.52,1.72,.83);
  B(0,4.785,-2.49,1.2,.012,.64,baize);
  record(.07,4.8,-2.45);
  lamp(-.65,4.785,-2.63);
  C(.54,4.80,-2.5,.07,.088,.055,iron,8);
  // Leather elbow chair, horsehair daybed and the iron stove.
  for(const s of [-1,1]) {
    for(const z of [-1.81,-1.29]) B(.272*s,4,z,.055,.69,.055,walnut);
    B(.272*s,4.68,-1.55,.085,.068,.65,oak);
    B(-2.54,4,.83*s-.19,.83,.69,.083,walnut);
    B(-2.54,4.42,.635*s-.19,.69,.205,.239,0xa69168);
  }
  B(0,4.36,-1.55,.66,.12,.6,red);
  B(0,4.48,-1.25,.66,.55,.12,red);
  B(-2.54,4.23,-.19,.85,.081,1.79,walnut);
  B(-2.54,4.31,-.19,.81,.16,1.57,baize);
  B(-2.54,4.47,-.56,.84,.081,.55,red);
  surface(18);
  for(const [v,r,d,t] of [[0,.35,.12,.35],[.12,.26,.91,.27],[1.03,.315,.074,.315],[1.104,.087,2.73,.087]])
    C(-1.86,4+v,-2.05,r,d,t,iron,12);
  B(-1.86,4.28,-1.782,.26,.46,.076,0x262324);
  B(-1.79,4.51,-1.725,.064,.05,.061,brass);
  surface(17);
  B(2.87,4,-.26,.32,2.09,1.36,walnut);
  for(let j=0;j<5;j++) {
    B(2.79,4.21+j*.35,-.26,.48,.061,1.36,oak);
    for(let k=0;k<13-j;k++) {
      const z=-.83+.095*k,h=.22+.022*((k+2*j)%4);
      B(2.68,4.271+j*.35,z,.21,h,.09,[red,baize,walnut,oak][(k+j)%4]);
      B(2.57,4.246+j*.35+h,z,.016,.014,.087,brass);
    }
  }
  for(const q of [-.63,0,.63]) B(2.51,4.2,-.26+q,.051,1.83,.052,oak);
  B(2.76,6.03,-.26,.58,.13,1.43,walnut);
  for(const z of [-.54,.07]) B(2.48,5.22,z,.012,.018,.44,0xb7b8a8,-.11);
}

// Charts mounted in walnut frames on the dry, splayed bays.
function chart(y,a) {
  const point=(u,v,d=0)=>p((3.16-d)*cos(a)-u*sin(a),y+v,(3.16-d)*sin(a)+u*cos(a));
  box(...point(0,-.49),.082,.98,1.61,walnut,a);
  box(...point(0,-.442,.043),.021,.89,1.52,paper,a);
  const rand=randomStream(1789);
  for(const s of [-1,1]) {
    const circle=(j,r)=>point(s*.37+r*cos(j*PI/12),r*sin(j*PI/12),.067);
    for(let j=0;j<24;j++) {
      quad(circle(j,.32),circle(j,.337),circle(j+1,.337),circle(j+1,.32),walnut);
      tri(circle(j,0),circle(j,.321),circle(j+1,.321),0x455763);
      const u=s*.37+.28*(rand()*2-1),v=(2*rand()-1)*.27;
      if((u-s*.37)**2+v*v>.086) continue;
      const d=.006+rand()*.009;
      quad(point(u-d,v,.074),point(u,v+d,.074),point(u+d,v,.074),point(u,v-d,.074),lime);
    }
    for(const j of [-1,1]) box(...point(.37*s,-.004+j*.154,.076),.009,.009,.54,0x948465,a);
    box(...point(.37*s,-.32,.076),.011,.64,.009,0x948465,a);
  }
}
function instruments() {
  table(0,8,-2.56,1.85,.75);
  // Surveyor's circumferentor and a divided brass quadrant.
  surface(18);
  C(.59,8.785,-2.53,.122,.14,.089,brass,10);
  C(.59,8.925,-2.53,.17,.04,.17,brass,18);
  C(.59,8.965,-2.53,.137,.012,.137,paper,18);
  B(.59,8.979,-2.53,.017,.013,.23,iron,.39);
  B(-.27,8.79,-2.61,.84,.054,.25,walnut);
  const q=(i,r)=>p(-.63+sin(i*PI/48)*r,9.58-cos(i*PI/48)*r,-2.576);
  for(let i=0;i<24;i++) {
    quad(q(i,.66),q(i,.735),q(i+1,.735),q(i+1,.66),brass);
    quad(q(i,.736),q(i,i%4?.711:.67),q(i+.13,i%4?.711:.67),q(i+.13,.736),walnut);
  }
  B(-.63,8.836,-2.58,.046,.771,.031,brass);
  B(-.268,9.56,-2.58,.777,.048,.031,brass);
  B(-.48,9.25,-2.62,.75,.041,.029,oak,-.08);
  // Regulator with pendulum, dial and unequal hands.
  surface(17);
  B(-2.84,8,0,.45,2.15,.57,walnut);
  for(const v of [0,.21,1.47,2.15]) B(-2.84,8+v,0,.51,.07,.64,oak);
  B(-2.601,8.23,0,.035,1.24,.4,0x292526);
  B(-2.567,8.43,0,.023,1.05,.021,brass);
  const dial=(u,v,r,i)=>p(-2.55+u,v+sin(i*TAU/48)*r,cos(i*TAU/48)*r);
  for(const [v,r,col] of [[9.844,.245,paper],[8.47,.12,brass]]) for(let i=0;i<48;i++) {
    tri(dial(0,v,r,i),dial(0,v,r,i+1),dial(0,v,0,0),col);
    if(v>9 && i%4===0) quad(dial(.005,v,.22,i),dial(.005,v,.18,i),dial(.005,v,.18,i+.45),dial(.005,v,.22,i+.45),iron);
  }
  B(-2.527,9.84,.075,.027,.02,.18,iron);
  B(-2.527,9.78,0,.027,.13,.02,iron);
  // Two thermometers flanking a long mercury barometer.
  B(2.72,8,-.22,.64,.81,1.53,oak);
  for(const j of [-1,0,1]) {
    const z=-.22+j*.39,h=j?.7:1.09;
    B(2.86,8.81,z,.185,h+.16,.24,walnut);
    B(2.76,8.91,z,.034,h,.124,paper);
    B(2.727,8.91,z,.034,h*(j?.65:.92),.026,j?red:slate);
    for(let k=0;k<13;k++) B(2.724,8.91+k*h/13,z+.041,.021,.012,.04,iron);
  }
  B(2.56,8.812,-.22,.29,.053,1.33,walnut);
  B(2.56,8.867,-.22,.24,.015,1.26,baize);
  B(2.56,8.881,-.22,.095,.017,1.09,0x212a24);
}

export function buildCastleTower() {
  drum();
  floor(.025,3.45);
  for(let i=1;i<=3;i++) {
    floor(i*4,i===3?5.04:3.47);
    staircase((i-1)*4);
  }
  lantern();
  stores();
  cabinet();
  chart(5.78,-PI/4);
  chart(9.81,-3*PI/4);
  instruments();
  table(0,12,-2.75,1.52,.66);
  record(.14,12.79,-2.66);
  lamp(-.48,12.79,-2.74);
  refractor(X,Y+12,Z);
  surface(0);
}

export function castleMap(ctx,c,camera) {
  const level=camera.castleLevel??0;
  ctx.translate(camera.z-Z,X-camera.x);
  ctx.rotate(PI/2);
  const disc=(r,col)=>{
    ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();
  };
  disc(5.08,c.wall);
  if(level===3) {
    disc(4.97,c.halo);
    for(const [radius,col] of [[3.8,c.wall],[3.53,c.halo]]) {
      ctx.beginPath();
      for(let i=0;i<8;i++) {
        const a=(i+.5)*PI/4;
        ctx.lineTo(radius*cos(a),radius*sin(a));
      }
      ctx.closePath();ctx.fillStyle=col;ctx.fill();
    }
    disc(.46,c.stone);
  } else disc(3.33,c.halo);
  ctx.fillStyle=c.route;
  if(!level) ctx.fillRect(3.16,-.7,1.92,1.4);
  if(level===3) for(const s of [-1,1]) ctx.fillRect(s*3.4-.25,-.82,.5,1.64);
  ctx.strokeStyle=c.route;ctx.lineWidth=.082;
  for(let i=0;i<=20;i++) {
    const [x,z]=winding(i,.23),[a,b]=winding(i,1.32);
    ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(a,b);ctx.stroke();
  }
  ctx.fillStyle=c.stone;
  for(const [x,z,w,d] of fixtures[level]) ctx.fillRect(x-w/2,z-d/2,w,d);
}
