// The old sandstone drum is carried up to the gallery. All six floors,
// stair treads and walking positions share the same local metre grid.
import {register} from './exteriorDetail.js';
import {CASTLE,towerFloors,observingFloor,observingLevel,lanternRadii} from './castlePlan.js';
import {guideStars} from './sky.js';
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
  [[0,-2.75,1.52,.66],[-2.02,-1.98,.86,.51],[2.02,-1.98,.86,.51]],
  [[0,-2.15,1.81,.71],[2.31,0,.55,1.25],[-2.31,0,.55,1.25]],
  [[0,-1.75,1.52,.66]]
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
  if(level>=3) {
    // Signed extent against the eight faces of the lantern.
    const wall=Math.max(Math.abs(a),Math.abs(b),(.70710678)*(Math.abs(a)+Math.abs(b)));
    if(level===3) {
      if(r>4.76 || wall>3.10 && wall<3.76 && Math.abs(b)>.65) return false;
    } else if(wall>lanternRadii[level-3]-.32 || (level===observingLevel && r<.62)) return false;
  } else if(r>3.07 && (level || a<0 || Math.abs(b)>.48)) return false;
  if(Math.abs(a)<1.36*flightScale(level)[0]+.17 && b>.79 && b<3.39) return false;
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
// Scale the well about its front trimmer. Reuse this transformation
// for the mesh, the camera on the winders and the floor plan.
const wide=[1,1],middle=[.79,.71],narrow=[.71,.50];
const flightScale=to=>to===5?narrow:to===4?middle:wide;
function winding(i,r=.79,to=1) {
  const [sx,sz]=flightScale(to);
  const angle=PI*Math.max(0,Math.min(1,(i-5)/10));
  return [cos(angle)*r*sx,.94+sz*(1+sin(angle)*r-.2*Math.max(0,5-i,i-15)),angle];
}
export function enterCastleStair(c,dx,dz) {
  if(!c.inCastle || dz<=Math.hypot(dx,dz)*.48 || c.z>Z+.79 || c.z+dz<=Z+.79) return false;
  const u=c.x+dx-X,down=u<0;
  const width=flightScale(c.castleLevel+(down?0:1))[0];
  if(Math.abs(Math.abs(u)/width-.79)>.55 || (down?c.castleLevel===0:c.castleLevel===observingLevel)) return false;
  const {x,y,z,yaw,pitch}=c;
  c.stair={castle:true,down,dx,dz,time:0,from:{x,y,z,yaw,pitch}};
  return true;
}
export function walkCastleStair(c,dt,eye,skip=false) {
  const s=c.stair;
  const t=skip?1:Math.min(1,(s.time+=dt)/3.65);
  const walk=Math.max(0,Math.min(1,(t-.1)/.8)),f=s.down?1-walk:walk;
  const to=c.castleLevel+(s.down?0:1);
  const [a,b,angle]=winding(f*20,.79,to);
  const y=Y+eye+towerFloors[to-1]+f*(towerFloors[to]-towerFloors[to-1]);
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

// Seen from the landing, the rising flight is on the left (+x).
// Fix the last plate to the handrail where the newel finishes.
function landingPlate(level) {
  const top=level===observingLevel;
  const x=top ? .24*flightScale(level)[0] : 0,y=towerFloors[level]+(top ? .94 : 1.43);
  const z=top ? .916 : .888;
  surface(18);
  B(x,y-.091,z+.016,.327,.182,.06,brass);
  const face=(u,v)=>p(x+u,y+v,z-.017);
  if(level) inscription(['','I','II','III','IV','V'][level],(u,v)=>face(-u*.01,v*.01-.045),walnut,14,true);
  for(const d of [-1,1]){
    if((d===1 && top)||(d===-1 && !level)) continue;
    const a=.118*d;
    const q=(i,j)=>face(a+i,j*d);
    tri(q(-.028,.018),q(.028,.018),q(0,.056),walnut);
    quad(q(-.009,-.049),q(.009,-.049),q(.009,.018),q(-.009,.018),walnut);
  }
  surface(17);
}
function staircase(to) {
  const h=towerFloors[to-1],rise=towerFloors[to]-h,step=rise/20;
  const [sx,sz]=flightScale(to);
  surface(17);
  const at=(i,r,y)=>{
    const [x,z]=winding(i,r,to);
    return p(x,h+y,z);
  };
  for(let i=0;i<20;i++) {
    const y=(i+1)*step;
    const tread=v=>[at(i,.22,v),at(i,1.36,v),at(i+1,1.36,v),at(i+1,.22,v)];
    const top=tread(y),bottom=tread(y-step);
    quad(...top,tint(oak,i%2?1.07:.98));
    quad(...bottom,walnut);
    for(let j=0;j<3;j++) quad(top[j],bottom[j],bottom[j+1],top[j+1],j===0?oak:walnut);
    for(const r of [.25,1.31]) {
      if(r===.25 && i%2===1) continue;
      const n=i+(r===.25?2:1);
      const rail=(j,k)=>at(j,r+k,step*j+1.04);
      quad(rail(i,-.04),rail(n,-.04),rail(n,.04),rail(i,.04),oak);
      for(const k of [-.04,.04]) quad(rail(i,k),rail(n,k),at(n,r+k,step*n+.97),at(i,r+k,step*i+.97),walnut);
      ring(...at(i,r,y-.10),.025,.94,.025,iron,5);
    }
  }
  C(0,h,.94+sz,.23*sx,rise,.23*sx,walnut,10);
  B(0,h,.94+.49*sz,.45*sx,rise,1.04*sz,walnut);
  for(const s of [-1,1]) {
    B(1.33*s*sx,h,.95,.10,rise,.10,oak);
    B(.23*s*sx,h,.93,.08,rise,.08,oak);
  }
}

function floor(level,r) {
  const h=level?towerFloors[level]:.025;
  const [sx,sz]=flightScale(level),half=1.36*sx;
  const upper=h>.1;
  surface(upper?17:16);
  // Break the floor into planks, with the trimmers either side of the well.
  const edge=x=>Math.sqrt(Math.max(0,r*r-x*x));
  const cuts=[-r,-half,half,r];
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
      const a=k*PI/20,x=half*cos(a);
      return [x,outer?edge(x):.94+sz*(1+1.36*sin(a))];
    };
    for(let i=0;i<20;i++) {
      const cover=(j,k,v)=>{const [x,z]=edgePoint(j,k);return p(x,v,z);};
      for(const y of [h,h-.19])
        quad(cover(i,false,y),cover(i,true,y),cover(i+1,true,y),cover(i+1,false,y),y===h?oak:walnut);
      for(const outer of [true,false])
        quad(cover(i,outer,h),cover(i+1,outer,h),cover(i+1,outer,h-.19),cover(i,outer,h-.19),walnut);
    }
  }
  if(upper) for(const x of [-half,half]) B(x,h-.21,.94+1.11*sz,.10,.21,2.22*sz,walnut);
  if(level===observingLevel) {
    const B=(x,v,z,w,k,d,col)=>box(...p(x*sx,v,.94+(z-.94)*sz),w*sx,k,d*sz,col);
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
      const post=(k,y,r)=>p(sx*r*cos(k),h+y,.94+sz*(1+r*sin(k)));
      B(1.355*cos(a),h,1.94+1.355*sin(a),.045,.95,.045,iron);
      const b=a+PI/12;
      quad(post(a,.98,1.31),post(a,.98,1.4),post(b,.98,1.4),post(b,.98,1.31),oak);
      for(const r of [1.31,1.4])
        quad(post(a,.98,r),post(a,.91,r),post(b,.91,r),post(b,.98,r),walnut);
    }
  }
}

// Reuse the actual openings as breaks in the courses. The stones run
// across the facets of the drum, avoiding long vertical joints. The
// upper, re-faced stage has closer beds and longer dressed stones.
function facing() {
  const rand=randomStream(1467),step=TAU/32;
  const palette=[0x98866f,0xa99a86,0xad9075,0xb6a38c,0xbaad99,0xa99981,0x998d7a];
  function range(lo,hi,start,stop,upper) {
    let y=lo;
    const x0=start*step,x1=stop*step;
    while(y<hi-.01) {
      let h=upper?.32+rand()*.084:.17+rand()*.16;
      if(y+h+.13>hi) h=hi-y;
      const lift=(x,v)=>Math.abs(v-lo)<.01 || Math.abs(v-hi)<.01?0:
        (.019*sin(13*x+v*7)+.011*cos(32*x-v*3.7))*(upper?.34:1);
      for(let a=x0;a<x1-.001;) {
        let end=a+(upper?.119+rand()*.079:.065+rand()*.111);
        if(end+.052>x1) end=x1;
        const left=a+.0018+.001*rand(),right=end-.0017-.001*rand();
        const r=5.036+.014*rand(),grain=upper?stone:palette[Math.floor(rand()*palette.length)];
        const u=y+lift(left,y),v=y+lift(right,y),w=y+h+lift(right,y+h),k=y+h+lift(left,y+h);
        const L=radial(left,u+.01,r),R=radial(right,v+.01,r),
          T=radial(right-.001*rand(),w-.011,r+.006*rand()),U=radial(left+.001*rand(),k-.01,r);
        const foot=y<.55+.25*sin(7*a),damp=foot || (y<1.74 && sin(5*a+1.6*y)+.6*cos(a*8)>1);
        const tone=tint(damp?0x857e5d:grain,(upper?.93:.89)+.18*rand()-(y>11.13?.14:0));
        if(!upper && rand()<.18) {
          const ridge=radial(.44*left+.56*right,(u+w)*.5,r+.012);
          tri(L,R,ridge,tint(tone,.93));
          tri(R,T,ridge,tint(tone,.92));
          tri(T,U,ridge,tint(tone,1.04));
          tri(U,L,ridge,tone);
        } else if(!upper && rand()<.39) {
          const D=radial(left+.016,k-.014,r),E=radial(left+.001,k-h*.28,r);
          quad(L,R,T,E,tone);
          tri(T,D,E,tint(tone,1.04));
        } else quad(L,R,T,U,tone);
        a=end;
      }
      y+=h;
    }
  }
  surface(16);
  range(0,1.71,1,31,false);
  range(1.71,2.65,1,15,false);
  range(1.71,2.65,17,23,false);
  range(1.71,2.65,25,31,false);
  range(2.65,2.76,1,31,false);
  range(2.76,5.05,0,32,false);
  for(const [a,b] of [[1,15],[17,23],[25,31]]) range(5.05,6.98,a,b,false);
  range(6.98,9.05,0,32,true);
  for(const [a,b] of [[1,7],[9,13],[15,23],[25,31]]) range(9.05,10.98,a,b,true);
  range(10.98,11.64,0,32,true);
}

// The recut lights have projecting weathered stone heads and sloping
// sills. Keep all opening leaves clear of the sightlines from the rooms.
function dressLight(angle,level,sill,lintel) {
  const at=(q,y,r)=>p(r*cos(angle)-q*sin(angle),y,r*sin(angle)+q*cos(angle));
  const trim=(q,y,r,w,h,d,col)=>box(...at(q,y,r),d,h,w,col,angle);
  surface(16);
  const frame=level?0xc0ae94:0xa39684;
  trim(0,sill-.19,4.97,2.35,.141,.47,frame);
  quad(at(-1.18,sill,4.59),at(1.18,sill,4.59),at(1.18,sill-.049,5.21),at(-1.18,sill-.049,5.21),tint(frame,1.11));
  trim(0,lintel,4.955,2.36,.236,.39,frame);
  if(level) trim(0,lintel+.227,5.026,2.49,.067,.372,stone);
  const n=level?5:3,h=(lintel-sill)/n;
  for(const s of [-1,1]) for(let i=0;i<n;i++) {
    const w=(i%2?.168:.241);
    trim(s*(.969+w*.5),sill+i*h,4.916,w,h-.009,.32,tint(frame,.90+(i%3)*.062));
  }
  surface(17);
  for(const q of [-.86,0,.86]) trim(q,sill,4.57,.068,lintel-sill,.095,walnut);
  for(const y of [sill,(sill+lintel)/2,lintel-.05]) trim(0,y,4.57,1.82,.055,.095,oak);
  for(const k of [-.42,.42]) trim(k,sill,4.57,.026,lintel-sill,.055,walnut);
  if(!level) {
    surface(0);
    for(let i=-2;i<=2;i++) trim(i*.35,sill,4.822,.031,lintel-sill,.036,iron);
    trim(0,sill+.5,4.806,1.92,.044,.063,iron);
  }
  register(at(0,(sill+lintel)*.5,4.86),2.1,()=>{
    surface(17);
    for(const q of [-.806,-.058,.058,.806]) trim(q,sill+.02,4.586,.033,lintel-sill-.047,.092,oak);
    for(const k of [-1,1]) {
      surface(0);
      for(const f of [.16,.82]) trim(.84*k,sill+f*(lintel-sill),4.624,.074,.096,.025,iron);
      surface(16);
      trim(.91*k,sill-.231,4.98,.24,.064,.32,tint(stone,.84));
      trim(k*1.144,sill,4.98,.043,lintel-sill,.19,tint(stone,.96));
    }
    for(let j=-3;j<=3;j++) {
      const x=j*.283;
      quad(at(x-.124,lintel+.011,5.16),at(x+.124,lintel+.011,5.16),
        at(x+.132+j*.027,lintel+.227,5.16),at(x-.132+j*.027,lintel+.227,5.16),tint(frame,.94+.044*(j%3)));
    }
    surface(0);
  });
  surface(16);
}

function drum() {
  facing();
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
        surface(51);
        strip(5,l,t,0x746e62);
        surface(16);
        strip(3.33,l,t,level?lime:0xa7987f);
      };
      if(!light) face(h,h+4);
      else {
        face(h,sill);face(lintel,h+4);
        for(const y of [sill,lintel]) quad(radial(a,y,3.33),radial(b,y,3.33),radial(b,y,5),radial(a,y,5),stone);
        const e=shifted%8===0?b:a;
        quad(radial(e,sill,3.33),radial(e,sill,5),radial(e,lintel,5),radial(e,lintel,3.33),stone);
        if(!door && shifted%8===0) {
          const angle=side*PI/2-(level===2 && side===2?PI/8:0);
          dressLight(angle,level,sill,lintel);
        }
      }
    }
    // Battered footing, a coping course and stepped brackets under the
    // gallery. The entrance is cut down flush through the old plinth.
    if(i>0 && i<31) {
      const rock=tint(0x827967,.91+.027*(i%7));
      quad(radial(a,-.07,5.211),radial(b,-.07,5.211),radial(b,.46,5.127),radial(a,.46,5.127),rock);
      quad(radial(a,.46,5.127),radial(b,.46,5.127),radial(b,.51,4.98),radial(a,.51,4.98),tint(rock,1.13));
    }
    if(i%2===0) {
      const q=a+rad*.5;
      B(5.005*cos(q),11.34,5.005*sin(q),.248,.25,.24,stone,q);
      B(5.07*cos(q),11.53,5.07*sin(q),.264,.118,.323,lime,q);
    }
    if(i%8===4) {
      const q=a+rad*.5;
      // Drain the gallery through lead-lined projecting spouts.
      for(const sign of [-1,1]) B(5.32*cos(q)-sign*.105*sin(q),11.85,
        5.32*sin(q)+sign*.105*cos(q),.74,.12,.038,slate,q);
      B(5.32*cos(q),11.825,5.32*sin(q),.74,.038,.248,0x36423f,q);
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
  B(5.035,2.674,0,.261,.293,.254,lime);
  B(4.712,.019,0,.72,.018,1.47,0x948570);
  surface(17);
  for(let i=0;i<9;i++) B(3.47+i*.17,0,.75,.166,2.41,.09,tint(oak,1-.05*(i%3)));
  surface(0);
  for(const y of [.24,1.15,2.15]) {
    B(4.16,y,.694,1.51,.087,.032,iron);
    for(let i=0;i<5;i++) B(3.50+.32*i,y+.043,.666,.027,.027,.034,0x242223);
  }
  B(3.57,.88,.666,.13,.26,.086,iron);
  B(3.57,1.024,.58,.14,.031,.092,brass);
  surface(16);
  B(5,2.99,0,.27,.95,1.49,lime);
  register(p(4.86,2.08,0),2.68,()=>{
    surface(16);
    // Moulded tablet, impost blocks and worn protective stops.
    for(const side of [-1,1]) {
      B(5.043,2.254,side*1.093,.288,.119,.427,lime);
      B(5.043,2.191,side*1.093,.255,.071,.365,stone);
      B(5.133,3.046,side*.681,.061,.824,.061,stone);
      B(4.99,.017,side*1.101,.363,.402,.376,0x968876);
      B(5.047,.413,side*1.101,.227,.059,.311,stone);
    }
    for(const y of [3.012,3.864]) B(5.133,y,0,.058,.054,1.435,stone);
    B(5.079,3.957,0,.314,.066,1.701,lime);
    surface(0);
    for(const y of [.32,2.17]) {
      B(3.485,y,.795,.178,.075,.19,iron);
      C(3.442,y-.046,.778,.047,.17,.044,iron,6);
    }
    // Small iron pull ring hanging from the latch.
    for(let i=0;i<12;i++) {
      const pt=(k,r)=>p(3.594+r*cos(k*PI/6),.955+r*sin(k*PI/6),.57);
      quad(pt(i,.062),pt(i+1,.062),pt(i+1,.08),pt(i,.08),iron);
    }
  });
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
    // Corner posts are mortised into the tie beam. Folded shutter
    // leaves sit against the cheeks, leaving the two doors unobstructed.
    for(const sign of [-1,1]) {
      piece(sign*1.363,3.21,R+.04,.185,.18,.319,walnut);
      piece(sign*1.363,3.374,R+.04,.246,.12,.383,oak);
    }
    register(p(R*cos(a),13.75,R*sin(a)),2.73,()=>{
      surface(17);
      const foot=door?.02:.94;
      for(const sign of [-1,1]) {
        const q=1.15*sign;
        for(const k of [-1,0,1]) piece(q+k*.107,foot,R+.167,.012,3.36-foot,.014,0x27352c);
        for(const y of [1.12,3.16]) {
          surface(0);
          piece(q+.18*sign,y-.044,R+.203,.042,.145,.057,iron);
          for(const k of [-1,1]) piece(q+k*.103,y+.013,R+.197,.036,.031,.026,0x9e895d);
          surface(17);
        }
      }
      surface(0);
    });
  }
  setback(3);
  upperFrame(4);
  setback(4);
  upperFrame(5);
  observingRoof();
  galleryRail();
}

// Low seamed metal aprons cover the shoulders between successive
// octagons. Their inner lips turn up against the upper sill.
function setback(level) {
  const y=towerFloors[level+1],outer=lanternRadii[level-3]+.26,inner=lanternRadii[level-2]+.06;
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    const at=(t,r,h)=>p(r*(cos(a)-t*sin(a)),y+h,r*(sin(a)+t*cos(a)));
    const k=Math.tan(PI/8);
    const band=(r,h,s,v,col)=>quad(at(-k,r,h),at(k,r,h),at(k,s,v),at(-k,s,v),col);
    surface(17);
    band(outer,-.24,inner,-.16,walnut);
    surface(0);
    band(outer,-.24,outer,-.14,iron);
    band(outer,-.14,inner,.22,slate);
    band(inner,.22,inner,.29,0x74817b);
    for(let j=0;j<5;j++){
      const t=k*(j*.4-1);
      quad(at(t,outer,-.115),at(t+.009,outer,-.115),at(t+.009,inner,.24),at(t,inner,.24),0x798981);
    }
  }
}

function upperFrame(level) {
  const y=towerFloors[level],r=lanternRadii[level-3],half=r*Math.tan(PI/8);
  const top=level===observingLevel,h=top?2.96:3.2;
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    const part=(u,v,d,w,k,t,col)=>B((r+d)*cos(a)-u*sin(a),y+v,(r+d)*sin(a)+u*cos(a),t,k,w,col,a);
    surface(17);
    part(-half,0,0,.155,h,.17,walnut);
    part(0,h-.24,0,2*half,.24,.24,oak);
    part(0,h-.12,0,2*half+.14,.13,.39,walnut);
    part(0,0,0,2*half,.93,.122,top?0x63756c:0xb4a17b);
    part(0,.89,0,2*half,.085,.28,oak);
    for(let j=-3;j<=3;j++) part(j*half/4,.26,.073,.028,.63,.046,walnut);
    for(const side of [-1,1]){
      const u=side*(half-(top?.18:.26));
      part(u,.95,0,.083,h-1.16,.144,oak);
      part(side*(half-.149),.98,.105,top?.17:.24,h-1.28,.069,0x40554b);
      for(const v of [1.14,h-.51]) part(side*(half-.149),v,.15,.23,.041,.036,iron);
    }
    if(top){
      // Engraved direction plates read from inside the octagon.
      surface(18);
      part(0,.844,-.149,.385,.113,.021,brass);
      const at=(u,h)=>p((r-.162)*cos(a)-u*sin(a),y+h,(r-.162)*sin(a)+u*cos(a));
      inscription(['S','SW','W','NW','N','NE','E','SE'][i],(u,v)=>at(u*.009,.804+v*.009),walnut,21,true);
      for(const sign of [-1,1]) part(sign*.165,.889,-.163,.016,.016,.009,iron);
      surface(17);
    }
    // Keep the sighting bays open. The chart room has paired casements.
    if(!top){
      const width=2*(half-.26);
      part(0,.968,0,.061,h-1.2,.109,oak);
      part(0,2.37,0,width,.065,.107,oak);
      for(const j of [-1,1]) part(j*width*.25,.97,0,.028,h-1.2,.048,oak);
    }
  }
  surface(0);
}

function observingRoof() {
  const scale=lanternRadii[2]/lanternRadii[0],rise=.78;
  const p=(x,y,z)=>[X+x*scale,Y+observingFloor+(y-12)*rise,Z+z*scale];
  const B=(x,y,z,w,h,d,c)=>box(...p(x,y,z),w*scale,h*rise,d*scale,c);
  const C=(x,y,z,r,h,t,c,n)=>ring(...p(x,y,z),r*scale,h*rise,t*scale,c,n);
  // Two pitched roof planes, cropped at the diagonal corners.
  surface(0);
  for(const s of [-1,1]) {
    const roof=(x,z)=>p(x,17.25-.373*Math.abs(z),z*s);
    const rows=[[.69,3.89],[1.61,3.89],[3.89,1.61]];
    for(let j=0;j<2;j++) {
      const [a,b]=rows[j],[c,d]=rows[j+1];
      quad(roof(-b,a),roof(b,a),roof(d,c),roof(-d,c),slate);
      // Close the eaves above the octagon, with a continuous drip edge.
      const lower=(x,z,y)=>p(x,y,s*z);
      for(const side of [-1,1]) {
        const u=b*side,v=d*side;
        quad(roof(u,a),roof(v,c),lower(v,c,15.73),lower(u,a,15.73),walnut);
        const lip=(x,z)=>lower(x,z,17.15-.373*z);
        quad(roof(u*1.005,a),roof(v*1.005,c),lip(v*1.005,c),lip(u*1.005,a),0x687575);
      }
    }
    B(0,15.702,s*3.89,3.265,.115,.057,0x536160);
    for(let j=-6;j<=6;j++) {
      const x=j*.57,k=Math.min(3.89,5.50-Math.abs(x));
      const seam=(u,v)=>{const q=roof(u,v);q[1]+=.027;return q;};
      quad(seam(x-.02,.69),seam(x+.02,.69),seam(x+.02,k),seam(x-.02,k),0x737a74);
    }
    B(0,16.87,s*.69,7.8,.17,.084,iron);
    const panel=(x,z)=>{const v=roof(x,z);v[1]+=.11;return v;};
    quad(panel(-3.86,.79),panel(3.86,.79),panel(3.86,1.49),panel(-3.86,1.49),0x697474);
    for(const x of [-3.57,-1.45,1.45,3.57]) {
      B(x,15.67,1.1*s,.115,1.23,.115,oak);
      const shoe=(u,v)=>{const q=panel(u,v);q[1]+=.027;return q;};
      quad(shoe(x-.038,.74),shoe(x+.038,.74),shoe(x+.038,1.53),shoe(x-.038,1.53),iron);
    }
    // The gable boarding follows the parked shutters on either side.
    for(const g of [-1,1]) for(let k=0;k<5;k++) {
      const z=.765+.175*k,h=1.49-.373*z;
      surface(17);
      B(g*3.897,15.72,z*s,.044,h,.163,k%2?oak:walnut);
    }
    surface(0);
  }
  // Lightning conductor on the northern ridge, with the lead clear of the slit.
  C(-3.41,16.94,-1.13,.034,1.54,.016,iron,7);
  C(-3.41,18.31,-1.13,.062,.074,.052,brass,7);
  // The down lead follows a corner post, crosses the deck and skirts the
  // railing. Short saddles secure it to the old stone at each storey.
  const angle=PI+PI/8;
  const lead=(r,y)=>radial(angle,y,r);
  const run=(a,b)=>{
    const u=(v,r)=>[v[0]-r*sin(angle),v[1],v[2]+r*cos(angle)];
    quad(u(a,-.018),u(a,.018),u(b,.018),u(b,-.018),0x49584d);
  };
  const line=[p(-3.41,17.064,-1.13),lead(2.76,23.01),lead(2.76,22.32),lead(2.54,22.25),
    lead(2.54,19.73),lead(3.39,19.31),lead(3.39,19.14),lead(3.18,19.08),
    lead(3.18,16.33),lead(4.01,15.92),lead(4.01,15.73),lead(3.825,15.65),lead(3.825,12.02),lead(5.19,12.02),lead(5.19,11.72),lead(5.133,11.19),lead(5.133,.71),lead(5.28,.039)];
  for(let i=1;i<line.length;i++) run(line[i-1],line[i]);
}
function galleryRail(){
  const angle=PI+PI/8;
  for(let j=0;j<7;j++) B(5.071*cos(angle),.85+1.66*j,5.071*sin(angle),.181,.043,.085,iron,angle);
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
  floor(0,3.45);
  for(let i=1;i<=observingLevel;i++) {
    floor(i,i<3?3.47:i===3?5.04:lanternRadii[i-3]/cos(PI/8)+.04);
    staircase(i);
  }
  for(let i=0;i<=observingLevel;i++) landingPlate(i);
  lantern();
  stores();
  cabinet();
  chart(5.78,-PI/4);
  chart(9.81,-3*PI/4);
  instruments();
  table(0,12,-2.75,1.52,.66);
  record(.14,12.79,-2.66);
  lamp(-.48,12.79,-2.74);
  // Paired benches on the viewing gallery leave both balcony doors free.
  for(const side of [-1,1]){
    const seat=(u,v,z,w,h,d,col)=>B(side*2.02+u,12+v,-1.98+z,w,h,d,col);
    seat(0,.43,0,.86,.076,.51,oak);
    for(const i of [-1,1]){
      seat(i*.33,0,.17,.075,.46,.075,walnut);
      seat(i*.33,0,-.17,.075,.89,.075,walnut);
    }
    seat(0,.76,-.17,.86,.142,.055,oak);
  }
  // Chart presses with brass pulls, rolled sheets and a reading lamp.
  table(0,16,-2.15,1.81,.71);
  // A pair of polar charts, using the same precessed guide stars as
  // the eyepiece. Brass weights keep the loose sheet flat in the draught.
  surface(0);
  B(.12,16.785,-2.15,1.14,.009,.58,paper);
  for(const side of [-1,1]){
    const x=.12+.278*side;
    const at=(i,r,h)=>p(x+r*cos(i*TAU/32),16.795+h,-2.15+r*sin(i*TAU/32));
    for(let i=0;i<32;i++){
      tri(at(i,0,0),at(i,.239,0),at(i+1,.239,0),0x344455);
      quad(at(i,.239,0),at(i,.248,0),at(i+1,.248,0),at(i+1,.239,0),walnut);
      if(i%4===0) tri(at(i,0,.001),at(i,.238,.001),at(i+.085,.238,.001),0x979487);
    }
    const star=(u,v,r)=>quad(p(x+u-r,16.8,-2.15+v),p(x+u,16.8,-2.15+v+r),
      p(x+u+r,16.8,-2.15+v),p(x+u,16.8,-2.15+v-r),paper);
    const rand=randomStream(1805+side);
    for(let i=0;i<42;i++){
      const a=rand()*TAU,r=.229*Math.sqrt(rand());
      star(r*cos(a),r*sin(a),.003+rand()*.004);
    }
    for(const [a,b,c] of guideStars) if(side*b>0){
      const r=.239*Math.acos(Math.abs(b))/(PI/2),t=Math.atan2(c,a);
      star(r*cos(t),side*r*sin(t),.011);
    }
    C(.12+side*.54,16.795,-2.39,.034,.026,.026,brass,8);
  }
  lamp(-.69,16.79,-2.15);
  for(const side of [-1,1]){
    const x=side*2.31;
    surface(17);
    B(x,16,0,.50,.94,1.23,walnut);
    B(x,16.94,0,.55,.06,1.25,oak);
    for(let j=0;j<6;j++){
      B(x-side*.254,16.05+j*.145,0,.04,.124,1.15,oak);
      for(const sign of [-1,1]) B(x-side*.287,16.1+j*.145,sign*.32,.042,.029,.12,brass);
    }
    for(let j=0;j<3;j++){
      const tube=(i,z)=>p(x+.11*(j-1)+.051*cos(i*PI/4),17.051+.051*sin(i*PI/4),z);
      for(let i=0;i<8;i++) quad(tube(i,-.48),tube(i,.48),tube(i+1,.48),tube(i+1,-.48),j===1?red:paper);
    }
  }
  table(0,observingFloor,-1.75,1.52,.66);
  record(.02,observingFloor+.79,-1.68);
  lamp(-.48,observingFloor+.79,-1.74);
  refractor(X,Y+observingFloor,Z);
  surface(0);
}

export function castleMap(ctx,c,camera) {
  const level=camera.castleLevel??0;
  ctx.translate(camera.z-Z,X-camera.x);
  ctx.rotate(PI/2);
  const disc=(r,col)=>{
    ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();
  };
  if(level<=3) disc(5.08,c.wall);
  if(level>=3) {
    if(level===3) disc(4.97,c.halo);
    const R=lanternRadii[level-3]/cos(PI/8);
    for(const [radius,col] of [[R+.1,c.wall],[R-.16,c.halo]]) {
      ctx.beginPath();
      for(let i=0;i<8;i++) {
        const a=(i+.5)*PI/4;
        ctx.lineTo(radius*cos(a),radius*sin(a));
      }
      ctx.closePath();ctx.fillStyle=col;ctx.fill();
    }
    if(level===observingLevel) {
      // The parked refractor projects towards the southern shutter.
      disc(.46,c.stone);
      const k=cos(.61);
      ctx.fillStyle=c.route;
      ctx.fillRect(-.94*k,-.062,.41*k,.124);
      ctx.fillRect(-.53*k,-.11,1.39*k,.22);
      ctx.fillRect(.86*k,-.16,.21*k,.32);
      ctx.fillRect(-.05,-.23,.10,.46);
    }
  } else disc(3.33,c.halo);
  ctx.fillStyle=c.route;
  if(!level) ctx.fillRect(3.16,-.7,1.92,1.4);
  if(level===3) for(const s of [-1,1]) ctx.fillRect(s*3.4-.25,-.82,.5,1.64);
  // Mark the two actual starting points. The ascending flight narrows
  // one landing before the descending flight at each lantern setback.
  const flight=level+(camera.stair?.castle&&!camera.stair.down?1:0);
  ctx.strokeStyle=c.route;ctx.lineWidth=.064;
  ctx.beginPath();
  for(let i=0;i<=20;i++) {
    const [x,z]=winding(i,.23,flight),[a,b]=winding(i,1.32,flight);
    ctx.moveTo(x,z);ctx.lineTo(a,b);
  }
  ctx.stroke();
  for(const side of [-1,1]) {
    if(side<0?!level:level===observingLevel) continue;
    const [x,z]=winding(side<0?20:0,.79,level+(side>0?1:0));
    ctx.fillStyle=c.route;
    ctx.beginPath();ctx.arc(x,z+.28,.34,0,TAU);ctx.fill();
    // The plan rotates by a quarter turn. Local z is horizontal.
    ctx.fillStyle=c.halo;
    ctx.fillRect(x-.05,z+.07,.10,.42);
    if(side>0) ctx.fillRect(x-.21,z+.23,.42,.10);
  }
  ctx.fillStyle=c.stone;
  for(const [x,z,w,d] of fixtures[level]) ctx.fillRect(x-w/2,z-d/2,w,d);
}
