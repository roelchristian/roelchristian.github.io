// Plate XXV. The abutment follows the slope down to the fixed T-shaped head.
// Heights are metres above ordinary lake level. The lower treads face west.
import {box,ring,quad,tri,unit,cross,tint,TAU,randomStream,surface,localMesh} from './mesh.js';
import {seePier} from './seeWalk.js';
import {register} from './exteriorDetail.js';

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

export function buildLanding() {
  outerMoorings();
  timberLanding(woodlandPier);
  timberLanding(seePier);
  const rnd=randomStream(1895);
  // Taper the gravel into the sides of the abutment. The meadow uses
  // a coarser ground mesh than the walking surface.
  surface(5);
  for(const s of sides) {
    quad([0,1.463,312],[s*1.70,1.463,312],[s*1.98,1.78,308],[0,1.78,308],0xe0ccab);
    quad([s*1.70,1.463,312],[s*1.98,1.78,308],[s*2.45,1.03,308],[s*2.35,.59,312],0xb8a788);
  }
  surface(0);
  // A filled masonry causeway, carried down into the lake bed. The head
  // overlaps the stem beneath its coping. The last 72 cm are the water stair.
  const stone=(c=0xc9bda5)=>tint(c,.94+.105*rnd());
  const level=z=>landingHeight(Math.min(z,343));
  const slab=(a,b,l,r,top,depth,colour)=>{
    const face=h=>[[l,top(a)-h,a],[r,top(a)-h,a],[r,top(b)-h,b],[l,top(b)-h,b]];
    const upper=face(0),lower=face(depth);
    quad(...upper,colour);
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      quad(lower[i],lower[j],upper[j],upper[i],tint(colour,.87));
    }
  };
  surface(16);
  const mortar=0x867e70;
  box(0,-3.35,326.1,3.26,4.03,28.2,mortar);
  box(0,-3.35,341.55,13.6,4.03,2.9,mortar);
  slab(312,318,-1.63,1.63,z=>level(z)-.18,.84,mortar);
  // Three exposed courses with broken joints and a darker water line.
  // Use just the exposed faces over the backing, including in Software 3D.
  function wall(x,z,dx,dz,count) {
    const p=(t,y)=>[x+dx*t,y,z+dz*t];
    for(let row=0;row<3;row++) {
      const y=.68-.29*row;
      for(let i=0;i<count+row%2;i++) {
        const t=(i-.5*(row%2))/count;
        const a=Math.max(0,t)+.006/count,b=Math.min(1,t+1/count)-.006/count;
        quad(p(a,y-.283),p(b,y-.283),p(b,y),p(a,y),stone([0xbfb298,0xb3a990,0x827f70][row]));
      }
    }
  }
  for(const s of sides) {
    wall(s*1.638,318,0,22.1,22);
    wall(s*1.63,340.092,s*5.17,0,5);
    wall(s*6.808,340.1,0,2.9,3);
  }
  wall(-6.8,343.008,13.6,0,13);
  // Projecting coping. Bed the flags in mortar so that even at low
  // resolution there is no glimpse of water through a paving joint.
  for(const [a,b,w] of [[312,318,1.73],[318,340,1.73],[340,343.1,6.9]]) {
    slab(a,b,-w,w,z=>level(z)-.014,.25,0x968c78);
    const rows=w>2?4:Math.round((b-a)/.75),width=w>2?1.15:.92;
    const edge=w>2?w:1.38;
    for(let i=0;i<rows;i++) {
      const lo=a+(b-a)*i/rows,hi=a+(b-a)*(i+1)/rows;
      for(let x=-edge-(i%2)*width/2;x<edge-.01;x+=width) {
        const l=Math.max(-edge,x),r=Math.min(edge,x+width);
        slab(lo+.006,hi-.006,l+.006,r-.006,level,.036,stone(0xd4c9b2));
      }
    }
    if(w<2) for(const s of sides) {
      const x=s*1.555;
      slab(a,b,x-.175,x+.175,z=>level(z)+.085,.105,0xbeb195);
      for(let z=a;z<b;z++)
        slab(z+.005,z+.995,x-.175,x+.175,t=>level(t)+.11,.04,stone(0xdfd1b5));
    }
  }
  // Paired limestone piers and slim wrought-iron rails leave the view
  // through to the water. The rail changes pitch at the foot of the ramp.
  for(const s of sides) {
    const x=s*1.55;
    const bays=[312.25,318,323.4,328.8,334.2,339.6];
    for(const [i,z] of bays.entries()) {
      const y=level(z);
      surface(16);
      box(x,y+.05,z,.39,.19,.43,stone());
      box(x,y+.24,z,.31,.56,.35,stone(0xd7c9ad));
      box(x,y+.8,z,.35,.055,.39,0xab9c82);
      box(x,y+.855,z,.42,.085,.46,stone(0xe2d5ba));
      if(!i) continue;
      const start=bays[i-1];
      surface(0);
      for(const h of [.32,.76])
        rod([x,level(start)+h,start],[x,y+h,z],h>.5?.031:.018,iron);
      for(let k=1;k<6;k++) {
        const v=start+(z-start)*k/6;
        box(x,level(v)+.1,v,.035,.66,.035,iron);
      }
    }
    // The front pair take the skiff's existing bow and stern lines.
    for(const u of [s*3.68,s*6.56]) for(const z of [340.26,342.84]) {
      surface(16);
      box(u,.94,z,.44,.1,.44,stone());
      surface(0);
      ring(u,1.04,z,.18,.065,.17,iron,10);
      ring(u,1.105,z,.125,.27,.115,iron,10);
      ring(u,1.375,z,.17,.075,.155,iron,10);
      if(z>342 && Math.abs(u)<4) for(let k=0;k<3;k++)
        ring(u,1.17+k*.042,z,.139,.039,.139,hemp,10);
    }
    // Sacrificial oak rubbing pieces protect the hull against the stone.
    for(const u of [s*1.31,s*2.52,s*4.68,s*6.56]) {
      surface(25);
      box(u,-.42,343.095,.17,1.27,.17,oak);
      surface(0);
      for(const h of [.22,.71]) box(u,h,343.18,.055,.055,.018,iron);
    }
  }
  surface(16);
  for(const z of [343.1,343.46]) {
    const y=landingHeight(z);
    box(0,-3.35,z+.14,1.94,y+3.19,.39,0x9a907a);
    box(0,y-.16,z+.18,2,.16,.36,stone(0xdbcdb1));
  }
  surface(0);
  // Iron ladder on the southern end, projecting outboard of the walk.
  for(const x of [5.28,5.81]) {
    rod([x,-.56,343.35],[x,1.34,343.35],.031,iron);
    rod([x,1.34,343.35],[x,1.34,342.99],.031,iron);
    rod([x,1.34,342.99],[x,.9,342.99],.031,iron);
  }
  surface(23);
  for(let i=-2;i<=3;i++) box(5.545,.23*i,343.35,.56,.048,.14,oak);
  surface(0);
}

// Each boat is lofted from the keel to the sheer. The narrow flat stern takes
// a transom, the bow closes round a raked stem. Interior boards lie above the
// water plane so that the open boats remain dry in the reflection pass.
export const skiffHome={x:0,z:344.93,yaw:Math.PI/2+.032,inside:false};
export const boathouseHome={x:-33,z:319.25,yaw:Math.PI,inside:true};
const dimensions=inside=>inside?[5.48,1.67]:[6.18,1.82];
const shape=(beam,t)=>beam*.5*(1-t)*(.59+2.68*t-.49*t*t);
const sheer=t=>.436+.105*(1-t)**4+.214*t**4;
function skiff(inside) {
  const [length,beam]=dimensions(inside);
  const at=(a,h,b)=>[a,h,b];
  const timber=23;
  const planks=inside?cream:0x22514b,band=inside?0x742c26:cream;
  const breadth=t=>shape(beam,t);
  const rise=[-.145,-.046,.055,.16,.28,.407,.524,.62];
  const round=[.017,.49,.716,.859,.95,.992,1,1];
  const skin=(t,k,s,edge=0)=>at((t-.5)*(length-.30*(1-k/7)),
    rise[k]+(sheer(t)-.62)*k/7,s*(.012+breadth(t)*(round[k]+edge)));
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
    const p=(t,k)=>at((t-.5)*(length-.185),.069,(.01+breadth(t)*.77)*k/3.5);
    for(let k=-3.5;k<3.5;k++) {
      quad(p(a,k),p(a,k+.97),p(b,k+.97),p(b,k),(k+3.5)%2?oak:0xa8764c);
      quad(p(a,k+.97),p(a,k+1),p(b,k+1),p(b,k+.97),pitch);
    }
  }
  surface(24);
  for(const t of [.16,.45,.72]) {
    const [u,h,v]=at((t-.5)*length,.285,0),depth=breadth(t)*1.8;
    box(u,.069,v,.109,.217,depth*.71,pitch);
    box(u,h,v,.282,.052,depth,0xbb834f);
    for(const s of sides) {
      const [a,,b]=at((t-.5)*length+s*.114,h,0);
      box(a,h+.052,b,.012,.004,depth*.98,oak);
      for(const d of sides) ring(u+s*.07,h+.052,d*depth*.39,.009,.002,.008,brass,6);
    }
  }
  for(const s of sides) {
    const t=.52,h=sheer(t),b=s*breadth(t);
    surface(18);
    const pin=(a,y)=>at(.02*length+a,h+y,b);
    rod(pin(0,-.025),pin(0,.093),.017,brass);
    for(const d of sides) rod(pin(0,.077),pin(d*.065,.15),.012,brass);
  }
  surface(timber);
  rod(skin(0,7,-1),skin(0,7,1),.039,oak);
  // A transverse rail and short deck over the triangular bow locker.
  rod(skin(.86,7,-1),skin(.86,7,1),.034,oak);
  quad(skin(.86,7,-1),skin(.86,7,1),skin(1,7,1),skin(1,7,-1),oak);
  quad(skin(0,7,-1),skin(0,7,1),skin(.075,7,1),skin(.075,7,-1),oak);
  surface(0);
}

// Each skiff is drawn separately, including in the reflection pass.
// Both sculls use this mesh with x measured outwards from the leather collar.
function scull(inside) {
  const p=x=>[x,0,0];
  surface(23);
  const grip=inside?-.70:-.77;
  rod(p(grip-.01),p(grip),.001,oak,.021,9);
  rod(p(grip),p(-.54),.021,oak,.024,9);
  rod(p(-.54),p(-.52),.024,ash,.036,9);
  rod(p(-.52),p(1.44),.036,ash,.025,9);
  rod(p(-.145),p(.16),.041,0x603820,.039,9);
  rod(p(-.09),p(-.064),.057,pitch,.057,9);
  rod(p(.16),p(.19),.04,brass,.04,9);
  // A central spine and two shallow, tapered faces of the spoon.
  const blade=[[1.38,.024,.026],[1.62,.073,.02],[2.11,.092,.012],[2.16,.07,.008]];
  for(let i=1;i<blade.length;i++) for(const a of sides) for(const b of sides) {
    const face=([x,w,h])=>[[x,0,b*h],[x,a*w,0]];
    const [u,v]=face(blade[i-1]),[r,s]=face(blade[i]);
    quad(u,v,s,r,i===3?(inside?0x742c26:0x22514b):ash);
  }
}

export function skiffParts({x,z,yaw,inside}) {
  const hull=localMesh(()=>skiff(inside));
  const oar=localMesh(()=>scull(inside));
  const [length,beam]=dimensions(inside);
  const ropes=localMesh(()=>{
    const c=Math.cos(yaw),s=Math.sin(yaw);
    for(const t of [0,1]) {
      const a=(t-.5)*length,b=-.012-shape(beam,t);
      const tie=inside?[-32.05,1.05,t?321.85:316.3]:[(t?1:-1)*3.68,1.23,342.84];
      line([x+s*a+c*b,sheer(t),z-c*a+s*b],tie,.126);
    }
  });
  // On the island the boat lies parallel to the stage, starboard to.
  const islandLines=localMesh(()=>{
    for(const t of [0,1]) line([(t-.5)*length,sheer(t),.012+shape(beam,t)],
      [t?2.8:-2.8,1.04,1.5],.126);
  });
  return {hull,oar,ropes,islandLines};
}

// Column-major rigid transforms. The hull points along local +x and
// starboard is +z. During the drive the blades dip and sweep astern.
export function skiffPose({x,z,yaw,inside,aboard,stroke=0,speed=0},still) {
  const [length,beam]=dimensions(inside);
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const hull=[s,0,-c,0, 0,1,0,0, c,0,s,0, x,0,z,1];
  const effort=still?0:Math.min(1,Math.abs(speed)*1.4);
  const swing=.52*effort*Math.cos(stroke);
  const dip=aboard ? .16+effort*(.075+.14*Math.sin(stroke)):0;
  const oars=sides.map(side=>{
    const angle=yaw-Math.PI/2+(aboard?side*(Math.PI/2-swing):0);
    const u=Math.cos(angle),v=Math.sin(angle),h=Math.cos(dip),d=Math.sin(dip);
    const a=aboard ? .02*length:-.69,b=side*(aboard?shape(beam,.52):.29);
    const y=aboard?sheer(.52)+.107:.376;
    // Feather the blades flat on the thwarts when moored.
    if(!aboard) return [u,0,v,0, -v,0,u,0, 0,-1,0,0, x+s*a+c*b,y,z-c*a+s*b,1];
    return [u*h,-d,v*h,0, u*d,h,v*d,0, -v,0,u,0, x+s*a+c*b,y,z-c*a+s*b,1];
  });
  return {hull,oars};
}

// West cove. Both visiting stages have the same bollard spacing so the
// two skiffs can use their island warps here as well.
export const woodlandPier={label:'Woodland landing',slug:'woodland-landing',x:190,z:612,yaw:0,pitch:-.12};
export function woodlandDeck(x,z) {
  const u=Math.abs(x-woodlandPier.x),v=z-woodlandPier.z;
  return (u<=2.39 && Math.abs(v)<=.87 || u<=.75 && v>=0 && v<=15.75) ? .62 : null;
}
function timberLanding({x,z}) {
  const rnd=randomStream(188506);
  const timber=()=>tint(0x95785d,.86+.24*rnd());
  surface(24);
  for(let i=0;i<24;i++) box(x-2.875+.25*i,.54,z,.241,.08,2,timber());
  for(const s of sides) {
    box(x+s*.71,.32,z+8.375,.15,.22,14.75,pitch);
    box(x,.32,z+s*.8,6,.22,.17,pitch);
    box(x+s*.9,.62,z+8.075,.075,.07,14.15,oak);
    box(x+s*1.73,-.12,z-1,.16,.71,.13,tar);
  }
  surface(23);
  for(let i=0;i<59;i++) box(x,.54,z+1.125+.25*i,1.94,.08,.24,timber());
  for(const v of [-.8,.8,1.5,4.5,7.5,10.5,13.5,15.2]) {
    const head=v<1,h=head?1.18:.77;
    if(!head) box(x,.17,z+v,2.06,.15,.17,pitch);
    for(const s of sides) {
      const u=x+s*(head?2.8:.92);
      surface(25);
      ring(u,-3.1,z+v,.129,h+3.1,.113,tar,7);
      surface(0);
      ring(u,h-.08,z+v,.12,.043,.12,iron,7);
      if(head) {
        ring(u,h,z+v,.126,.06,.04,0x847a66,7);
        ring(u,h-.185,z+v,.127,.069,.127,hemp,7);
      }
    }
  }
  surface(16);
  box(x,.09,z+15.55,2.04,.45,.42,0xad997f);
  surface(0);
}

// Static reserve fleet. The minimap and the rowing clearance checks use
// the same centre, length, beam and angle from +x as the hull lofts.
const tangent=Math.atan(-.45);
export const mooredCraft=[
  [-41.9,323,6,2,Math.PI/2],[-53,329,4.5,1.4,tangent],[-58,333,4.8,1.6,tangent]
];
export function outerStage(x,z) {
  return x>=-40.4 && x<=-39 && z>=314 && z<=327 ? .76 : null;
}
function outerMoorings() {
  const rnd=randomStream(187711);
  surface(24);
  for(const x of [-40.24,-39.16]) box(x,.46,320.5,.14,.22,13,pitch);
  surface(23);
  box(-39.7,.68,320.5,1.4,.067,13,oak);
  for(let i=0;i<52;i++) {
    const z=314+i*.25;
    quad([-40.4,.76,z],[-39,.76,z],[-39,.76,z+.243],[-40.4,.76,z+.243],tint(ash,.83+.15*rnd()));
  }
  for(const z of [314.25,317.1,319.65,323,326.6]) for(const x of [-40.35,-39.05]) {
    surface(25);
    const h=x< -40 && (z===319.65||z===326.6)?1.16:.86;
    ring(x,-3.1,z,.116,h+3.1,.093,tar,6);
    surface(0);
    ring(x,h-.07,z,.106,.046,.106,iron,6);
    if(h>1)ring(x,h-.2,z,.116,.078,.116,hemp,7);
  }
  mooredCraft.forEach(reserveBoat);
  surface(0);
}
function reserveBoat([x,z,length,beam,angle],kind) {
  const c=Math.cos(angle),s=Math.sin(angle),punt=kind===1,launch=kind===0;
  const point=(a,y,b)=>[x+a*c-b*s,y,z+a*s+b*c];
  const block=(a,y,b,l,h,w,col)=>box(...point(a,y,b),l,h,w,col,angle);
  const paint=[0x164740,0x79744a,0x684532][kind],stripe=launch?cream:oak;
  // Broad-ended punt, round-bilged workboat and a raked pleasure boat.
  const radius=t=>beam*.5*(punt?1-.18*(2*t-1)**4:(1-t)*(.59+2.68*t-.49*t*t));
  const rail=t=>(punt?.31:launch?.55:.415)+.09*(1-t)**4+.15*t**4;
  const edge=(t,v,k)=>point((t-.5)*length,k<0?-.14:k===0?.07:rail(t)-(k===1?.065:0),
    v*radius(t)*(k<0?.65:k===0?.82:1));
  surface(0);
  const n=punt?4:10;
  for(let j=0;j<n;j++) {
    const a=j/n,b=(j+1)/n;
    for(const v of sides) {
      for(let k=-1;k<2;k++)
        quad(edge(a,v,k),edge(b,v,k),edge(b,v,k+1),edge(a,v,k+1),k===1?stripe:k===0?paint:tar);
      if(!j && (v<0 || punt)) {
        const t=v<0?0:1;
        quad(edge(t,-1,-1),edge(t,1,-1),edge(t,1,2),edge(t,-1,2),paint);
      }
    }
    quad(edge(a,-1,0),edge(b,-1,0),edge(b,1,0),edge(a,1,0),j%2?oak:0x976841);
  }
  for(const t of (launch?[.22,.61,.77]:[.18,.73])) {
    const a=(t-.5)*length,w=radius(t)*1.7,h=launch?.35:.21;
    block(a,.07,0,.14,h-.07,w*.72,pitch);
    block(a,h,0,launch?.43:.3,.057,w,ash);
    if(launch && t<.7) {
      block(a,h+.06,0,.41,.09,w*.94,0x8f3f35);
      block(a+(t<.5?-.22:.22),h+.04,0,.075,.44,w*.93,oak);
      block(a+(t<.5?-.18:.18),h+.17,0,.07,.27,w*.86,0x8f3f35);
    }
  }
  if(launch) {
    // Striped canvas stretched over arched brass bows. The valance is
    // cut in separate scallops so the stripes read from the promenade.
    for(const a of [-1.86,1.02])for(const v of sides)
      rod(point(a,.42,v*.73),point(a,1.98,v*.93),.026,brass,.021,5);
    for(let i=0;i<15;i++) {
      const a=-2.07+i*.22,b=a+.22,col=i%2?cream:0x286056;
      for(const v of sides) {
        const p=(t,k)=>point(t,[2.175,2.13,1.97,1.84][k],v*[0,.57,1,1][k]);
        for(let k=0;k<3;k++)quad(p(a,k),p(b,k),p(b,k+1),p(a,k+1),col);
        tri(p(a,3),p(b,3),point(a+.11,1.785,v),col);
      }
    }
    for(const t of [0,1])line(edge(t,-1,2),[-40.35,1,t?326.6:319.65],.17);
  } else {
    // Separate mooring piles leave the working bank clear.
    for(const t of [.12,.88]) {
      const [u,,v]=point((t-.5)*length,.65,-beam*.5-.53);
      ring(u,-2,v,.086,2.73,.066,tar,6);
      line(edge(t,-1,2),[u,.61,v],.107);
    }
  }
  register([x,1,z],length*.65,()=>{
    surface(0);
    for(const v of sides) {
      for(let j=0;j<n;j++)rod(edge(j/n,v,2),edge((j+1)/n,v,2),.033,oak,.033,4);
      if(launch) {
        const [u,,w]=point(.05,.58,v*.98);
        ring(u,.25,w,.098,.28,.072,hemp,6);
        rod([u,.53,w],[u,.63,w],.019,brass);
        for(const a of [-1.86,1.02]) {
          rod(point(a,1.96,v*.94),point(a,2.13,v*.56),.018,brass);
          rod(point(a,2.13,v*.56),point(a,2.16,0),.018,brass);
        }
      } else {
        const b=.27*v;
        rod(point(-1.58,.33,b),point(1.25,.33,b),.03,ash,.022,5);
        block(-1.32,.32,b,.56,.027,.13,oak);
      }
    }
    if(launch) {
      // Tea tray and a pair of cups between the facing sofas.
      block(-.36,.07,0,.13,.43,.13,pitch);
      block(-.36,.5,0,.56,.055,.74,oak);
      block(-.36,.555,0,.36,.022,.52,brass);
      for(const v of sides) {
        const [u,,w]=point(-.36,.58,v*.13);
        ring(u,.58,w,.079,.011,.079,cream,8);
        ring(u,.591,w,.035,.076,.052,cream,8);
        ring(u,.667,w,.044,.003,.044,0x784326,8);
      }
    } else {
      block(0,.07,0,.78,.24,.34,pitch);
      for(let j=0;j<5;j++)block(-.31+.155*j,.31,0,.148,.03,.36,oak);
    }
  });
}
