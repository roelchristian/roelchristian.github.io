// Plate XXV. The abutment follows the slope down to the fixed T-shaped head.
// Heights are metres above ordinary lake level. The lower treads face west.
import {box,ring,quad,tri,unit,cross,tint,TAU,randomStream,surface} from './mesh.js';

const oak=0x8c6039, pitch=0x49362c, tar=0x332e26, iron=0x383733;
const brass=0xbd8a41, hemp=0xc49f6e, ash=0xc79760, cream=0xf3e6c3;
const sides=[-1,1];
export function landingHeight(z) {
  if(z>=343.46) return .576;
  if(z>=343.1) return .758;
  return .94+.59*Math.max(0,(318-z)/6);
}

// Tapered spars, lines and ironwork. Keep a perpendicular section even on
// steep diagonals and on the vertical arms of the rowlocks.
function rod(a,b,r,c,t=r,n=6) {
  const axis=unit(b.map((v,i)=>v-a[i]));
  const u=unit(cross(axis,Math.abs(axis[1])>.97?[1,0,0]:[0,1,0])),v=cross(u,axis);
  const offset=i=>u.map((x,k)=>x*Math.cos(TAU*i/n)+v[k]*Math.sin(TAU*i/n));
  const p=(a,r,d)=>a.map((x,i)=>x+r*d[i]);
  let s=offset(0);
  for(let i=1;i<=n;i++) {
    const e=offset(i);
    quad(p(a,r,s),p(a,r,e),p(b,t,e),p(b,t,s),c);
    s=e;
  }
}
function line(a,b,sag,r=.016) {
  let p=a;
  for(let i=1;i<=8;i++) {
    const f=i/8,q=a.map((v,j)=>v+(b[j]-v)*f-(j===1?4*f*(1-f)*sag:0));
    rod(p,q,r,hemp,r,5);p=q;
  }
}

function stage() {
  const rnd=randomStream(1895);
  // Taper the gravel into the sides of the abutment. The meadow uses
  // a coarser ground mesh than the walking surface.
  surface(5);
  for(const s of sides) {
    quad([-9,1.463,312],[-9+s*1.70,1.463,312],[-9+s*1.98,1.78,308],[-9,1.78,308],0xe0ccab);
    quad([-9+s*1.70,1.463,312],[-9+s*1.98,1.78,308],[-9+s*2.45,1.03,308],[-9+s*2.35,.59,312],0xb8a788);
  }
  surface(0);
  // Coursed stone abutment buried into the bank, then longitudinal stringers.
  for(let i=0;i<7;i++) box(-10.5+i*.5,.41,312.06,.495,.982,.49,tint(0xb6a48c,.85+.22*rnd()));
  surface(24);
  for(const x of [-10.35,-9.45,-8.55,-7.65]) {
    rod([x,1.31,312],[x,.72,318],.15,pitch,.15,4);
    box(x,.537,329,.206,.302,22,pitch);
  }
  surface(23);
  for(const z of [340.25,341.55,342.85]) box(-9,.54,z,13.76,.30,.20,pitch);
  // The planks of the crosshead turn through a right angle. Draw narrow
  // end-grain and paired iron fasteners by the stringers.
  function board(x,z,length,width,crosshead) {
    const p=(a,b,h=0)=>{
      const u=crosshead?x+b:x+a,v=crosshead?z+a:z+b;
      return [u,landingHeight(Math.min(v,343.099))+h,v];
    };
    const w=width/2-.0045,l=length/2+.009*(rnd()-.5);
    const bottom=[p(-l,-w,-.103),p(l,-w,-.103),p(l,w,-.103),p(-l,w,-.103)];
    const top=[p(-l,-w),p(l,-w),p(l,w),p(-l,w)];
    const wood=tint(0xad8966,.855+.23*rnd());
    surface(crosshead?24:23);
    quad(...top,wood);quad(...bottom,oak);
    for(let i=0;i<4;i++) quad(bottom[i],bottom[(i+1)%4],top[(i+1)%4],top[i],tint(wood,i%2?.72:.52));
    surface(0);
    for(const s of sides) {
      const a=s*(length/2-.31),b=.027*(rnd()-.5);
      quad(p(a-.014,b,.002),p(a,b+.014,.002),p(a+.014,b,.002),p(a,b-.014,.002),iron);
      if(rnd()<.42) tri(p(s*l,b-.007,.001),p(s*l,b+.005,.001),p(a-s*rnd()*.38,b+.009,.001),oak);
    }
  }
  for(let i=0;i<112;i++) board(-9,312+(i+.5)*.25,3.46,.25,false);
  for(let i=0;i<56;i++) board(-15.9+(i+.5)*13.8/56,341.55,3.1,13.8/56,true);
  function pile(x,z,h) {
    surface(25);
    ring(x,-3.25,z,.163,3.42,.154,tar,9);
    ring(x,.17,z,.153,h-.17,.139,tint(pitch,.9+.21*rnd()),9);
    surface(0);
    ring(x,h-.115,z,.148,.056,.148,iron,9);
    ring(x,h,z,.155,.035,.157,0x77776a,9);
    ring(x,h+.035,z,.157,.055,.026,0x969687,9);
  }
  for(const side of sides) {
    const x=-9+side*1.59;
    surface(24);
    rod([x,1.57,312],[x,.98,318],.075,oak,.075,4);
    box(x,.94,329,.115,.092,22,oak);
    const bays=[312.55,317.05,321.55,326.05,330.55,335.05,339.55];
    for(const [j,z] of bays.entries()) {
      const h=landingHeight(z)+.79;
      pile(x,z,h);
      surface(23);
      box(-9,landingHeight(z)-.59,z,3.46,.2,.19,pitch);
      surface(0);
      if(j) {
        const start=bays[j-1];
        line([x,landingHeight(start)+.62,start],[x,h-.17,z],.195,.021);
      }
      for(let k=0;k<2;k++) ring(x,h-.19-.042*k,z,.151,.035,.151,hemp,9);
    }
    for(const f of [3.68,6.56]) for(const z of [340.26,342.84]) {
      const u=-9+side*f;
      pile(u,z,1.54);
      if(z>342) for(let k=0;k<3;k++) ring(u,1.18+.04*k,z,.155,.035,.155,hemp,9);
      surface(24);
      box(u,.37,341.55,.21,.18,3.1,pitch);
      surface(0);
    }
    // Braces at the waterline and fenders below the planked head.
    for(const z of [326.05,330.55,335.05,339.55])
      rod([x,.035,z],[x,.65,z-1.3],.089,oak,.089,4);
    for(const x of [-9+side*1.31,-9+side*2.52])
      box(x,.035,343.12,.14,.87,.127,pitch);
    for(const z of [343.28,343.64]) {
      const y=landingHeight(z);
      if(side===1) box(-9,y-.112,z,2,.112,.352,0x987551);
      box(-9+side*.91,.085,z,.113,y-.19,.35,pitch);
    }
  }
  // Iron ladder on the southern end, projecting outboard of the walk.
  for(const x of [-3.72,-3.19]) {
    rod([x,-.56,343.35],[x,1.34,343.35],.031,iron);
    rod([x,1.34,343.35],[x,1.34,342.99],.031,iron);
    rod([x,1.34,342.99],[x,.9,342.99],.031,iron);
  }
  for(let i=-2;i<=3;i++) box(-3.455,.23*i,343.35,.56,.048,.14,oak);
}

// Each boat is lofted from the keel to the sheer. The narrow flat stern takes
// a transom, the bow closes round a raked stem. Interior boards lie above the
// water plane so that the open boats remain dry in the reflection pass.
function skiff(x,z,length,beam,inside) {
  const yaw=inside?Math.PI/2:.032,ca=Math.cos(yaw),sa=Math.sin(yaw);
  const at=(a,h,b)=>[x+a*ca-b*sa,h,z+a*sa+b*ca];
  const timber=inside?24:23;
  const planks=inside?cream:0x22514b,band=inside?0x742c26:cream;
  const shape=t=>beam*.5*(1-t)*(.59+2.68*t-.49*t*t);
  const sheer=t=>.436+.105*(1-t)**4+.214*t**4;
  const rise=[-.145,-.046,.055,.16,.28,.407,.524,.62];
  const round=[.017,.49,.716,.859,.95,.992,1,1];
  const skin=(t,k,s,edge=0)=>at((t-.5)*(length-.30*(1-k/7)),
    rise[k]+(sheer(t)-.62)*k/7,s*(.012+shape(t)*(round[k]+edge)));
  const sections=18;
  for(const s of sides) {
    for(let i=0;i<sections;i++) {
      const a=i/sections,b=(i+1)/sections;
      for(let k=0;k<7;k++) {
        const p=(t,h)=>skin(t,k+h,s,h?0:.022);
        const colour=k===5?band:tint(planks,.78+.032*k);
        quad(p(a,0),p(b,0),p(b,1),p(a,1),colour);
        if(k) {
          const seam=tint(colour,.57);
          if(i===sections-1) tri(p(a,0),p(b,0),skin(a,k,s),seam);
          else quad(p(a,0),p(b,0),skin(b,k,s),skin(a,k,s),seam);
        }
        if(i===0 && s===1) quad(skin(a,k,s),skin(a,k+1,s),skin(a,k+1,-s),skin(a,k,-s),oak);
      }
      surface(timber);
      rod(skin(a,7,s),skin(b,7,s),.039,oak,.039,6);
      // Narrow oak rubbing strake with a fine brass line below it.
      rod(skin(a,6,s,.022),skin(b,6,s,.022),.011,brass,.011,4);
      if(i%2) for(let k=2;k<7;k++) {
        const r=(h,d)=>skin(a+d,h,s,-.023);
        quad(r(k,-.004),r(k,.004),r(k+1,.004),r(k+1,-.004),ash);
      }
      surface(0);
    }
    for(let k=0;k<7;k++) rod(skin(1,k,s),skin(1,k+1,s),.026,oak,.026,5);
  }
  surface(timber);
  // Floorboards scribed to the hull, including the two short end platforms.
  for(let j=0;j<sections;j++) {
    const a=j/sections,b=(j+1)/sections;
    const p=(t,k)=>at((t-.5)*(length-.185),.069,(.01+shape(t)*.77)*k/3.5);
    for(let k=-3.5;k<3.5;k++) quad(p(a,k),p(a,k+1),p(b,k+1),p(b,k),(k+3.5)%2?oak:0x9b6d45);
  }
  for(const t of [.16,.45,.72]) {
    const [u,h,v]=at((t-.5)*length,.285,0),depth=shape(t)*1.8;
    box(u,.069,v,.109,.217,depth*.71,pitch,yaw);
    box(u,h,v,.282,.052,depth,0xbb834f,yaw);
    for(const s of sides) {
      const [a,,b]=at((t-.5)*length+s*.114,h,0);
      box(a,h+.052,b,.012,.004,depth*.98,oak,yaw);
    }
  }
  for(const s of sides) {
    const t=.52,h=sheer(t),b=s*shape(t);
    surface(18);
    const pin=(a,y)=>at(.02*length+a,h+y,b);
    rod(pin(0,-.025),pin(0,.093),.017,brass);
    for(const d of sides) rod(pin(0,.077),pin(d*.065,.15),.012,brass);
  }
  surface(timber);
  // A pair of ash sculls laid across the thwarts, leathered at the rowlocks.
  for(const s of sides) {
    const p=(u,w=0,h=0)=>at(u,.365+h,s*.29+w);
    rod(p(-1.52),p(.85),.024,ash,.036);
    rod(p(-.71),p(-.44),.034,0x613521);
    rod(p(-.71),p(-.68),.045,pitch);
    for(const sign of sides) {
      quad(p(.8,0,.026),p(.8,sign*.029),p(1.57,sign*.086),p(1.57,0,.025),ash);
      quad(p(1.57,0,.025),p(1.57,sign*.086),p(1.78,sign*.083),p(1.78,0,.018),planks);
    }
  }
  rod(skin(0,7,-1),skin(0,7,1),.039,oak);
  // A transverse rail and short deck over the triangular bow locker.
  rod(skin(.86,7,-1),skin(.86,7,1),.034,oak);
  quad(skin(.86,7,-1),skin(.86,7,1),skin(1,7,1),skin(1,7,-1),oak);
  quad(skin(0,7,-1),skin(0,7,1),skin(.075,7,1),skin(.075,7,-1),oak);
  surface(0);
  for(const end of [0,1]) {
    const p=skin(end,7,inside?1:-1);
    const tie=inside?[-26.6,1.05,end?318.9:311.8]:[-9+(end?1:-1)*3.68,1.23,342.84];
    line(p,tie,.126);
  }
}

export function buildLanding() {
  stage();
  skiff(-9,344.93,6.18,1.82,false);
  skiff(-28.8,316,5.48,1.67,true);
}
