// Churchyard stones and the enclosed burial ground behind the presbytery.
import {graves,rails,calvary,gate,boundaryTrees} from './burialPlan.js';
import {box,quad,tri,ring,tint,randomStream,surface,TAU} from './mesh.js';
import {terrain} from './estate.js';
import {frame} from './buildings.js';

const oak=0x70523a, iron=0x3b3935, lime=0xd2c5a7, moss=0x788045;
const pick=(r,a)=>a[Math.floor(r()*a.length)];

// Lines in the plane of the face. The dates belong to these anonymous
// markers only. No parish register or family names are implied.
function stroke(f,x,y,u,v,z,w,c) {
  const d=w/(2*Math.hypot(x-u,y-v)),a=(v-y)*d,b=(x-u)*d;
  quad(f.p(x+a,y+b,z),f.p(x-a,y-b,z),f.p(u-a,v-b,z),f.p(u+a,v+b,z),c);
}
// Five rows of three points give the dates their narrow carved figures.
const numerals=['139DB51','31D','3158CE','01274BDC','1682E','2067BDC',
  '239DB76','02C','157BD9731','DB513685'].map(s=>[...s].map(c=>parseInt(c,16)));
function year(f,h,z,size,n,c) {
  for(const [i,digit] of [...String(n)].entries()) {
    const points=numerals[digit];
    // Seen from the local -z side, the reader’s right is local -x.
    const pt=k=>[-size*((i-1.5)*.88+(k%3-1)*.26),h-size*Math.floor(k/3)/4];
    for(let j=1;j<points.length;j++) stroke(f,...pt(points[j-1]),...pt(points[j]),z,size*.081,c);
  }
}

// Tufts take root at the foot of posts and on the less tended graves.
function grass(x,z,r,n) {
  surface(3);
  for(let i=0;i<n;i++) {
    const a=TAU*r(),d=r()*.29,u=x+d*Math.cos(a),v=z+d*Math.sin(a),y=terrain(u,v);
    const h=.08+.23*r(),green=tint(pick(r,[0x63753c,0x9b914a,0x73843e]),.8+r()*.34);
    for(let j=0;j<5;j++) {
      const t=a+j*2.4,c=Math.cos(t),s=Math.sin(t);
      tri([u-.033*s,y-.066,v+.033*c],[u+.033*s,y-.066,v-.033*c],
        [u+.13*c,y+h*(.6+.59*r()),v+.13*s],green);
    }
  }
  surface(0);
}

function mound(g,r) {
  const {x,z,length:l,width:w,kind}=g;
  const low=kind==='turf'||kind==='old';
  const soil=low?tint(moss,.78+.24*r()):tint(pick(r,[0x896d4e,0x82754d,0x71613e,0x7a8142]),.84+.27*r());
  const high=low?.07:.11+r()*.11;
  // A turf lip, with narrower shoulders and a slightly sunk foot.
  const pt=(u,v,h)=>[x+u,terrain(x+u,z-v)+h,z-v];
  const rim=[[-.32,0],[.32,0],[.51,.12],[.49,.86],[.29,1],[-.29,1],[-.49,.87],[-.5,.16]];
  const foot=rim.map(([u,v])=>pt(u*w,l*v-.18,-.075));
  const top=rim.map(([u,v])=>pt(u*w*.75,l*(v*.88+.06)-.18,high*(.61+.25*r())));
  const centre=pt(0,l*.45,high);
  for(let j=0;j<8;j++) {
    const k=(j+1)%8;
    quad(foot[j],foot[k],top[k],top[j],tint(soil,.72+r()*.18));
    tri(top[j],top[k],centre,tint(soil,.94+.12*r()));
  }
  if(kind==='iron' || kind==='tablet' && r()<.6) {
    // Interrupted stone edging follows the local fall across the plot.
    for(const s of [-1,1]) for(let j=0;j<4;j++) {
      const d=l/4, p=pt(s*w*.49,(j+.5)*d-.18,-.046);
      box(...p,.085,.18+r()*.06,d-.014,tint(lime,.7+.22*r()));
    }
    box(...pt(0,l-.19,-.07),w,.23,.09,0xb1a488);
  }
  if(r()<.32 || g.source==='atlas' || g.source==='walk') {
    const bloom=pick(r,[0xe5dbb8,0x8b7eaa,0xc6b4c8,0xf9e3ce,0xaf5140]);
    const x0=x+(r()-.5)*w*.3,z0=z-l*(.23+.32*r()),y=terrain(x0,z0)+high*.79;
    surface(3);
    for(let j=0;j<14;j++) {
      const a=j*2.4,u=Math.sin(a),v=Math.cos(a),d=.11+.18*r();
      const tip=[x0+u*d,y+.09+r()*.13,z0+v*d];
      const root=[x0,y-.076,z0];
      for(const s of [-1,1]) tri(root,[x0+u*d*.65+s*v*.047,y+.16,z0+v*d*.65-s*u*.047],
        tip,s<0?0x476438:0x687e3d);
      if(j%3===0) {
        const [p,h,q]=tip;
        for(let k=0;k<5;k++) {
          const b=k*TAU/5,dx=.049*Math.cos(b),dz=.049*Math.sin(b);
          tri([p,h,q],[p+dx-dz*.67,h+.037,q+dz+dx*.67],[p+dx+dz*.67,h+.023,q+dz-dx*.67],bloom);
        }
        tri([p-.022,h+.02,q],[p+.017,h+.023,q+.014],[p+.011,h+.028,q-.02],0xe8bc58);
      }
    }
    surface(0);
  }
}

function marker(g) {
  const {x,z,kind,seed,length:l,width:w}=g,r=randomStream(seed);
  const f=frame(x,terrain(x,z),z,(r()-.5)*(kind==='old'?.38:.17)),{block,p}=f;
  const c=tint(lime,.72+r()*.33),small=l<1.5;
  if(kind==='old'||kind==='slab'||kind==='turf'||seed%4===0)
    grass(x+w*.46,z-l*.58,randomStream(seed+3),8);
  if(kind==='slab') {
    const slab=frame(x,terrain(x,z-l/2),z);
    slab.block(0,-.21,-l/2,w,.35,l,c);
    slab.block(0,.14,-l*.54,.094,.025,l*.62,0x938a71);
    slab.block(0,.14,-l*.37,w*.67,.025,.09,0x938a71);
    return;
  }
  mound(g,r);
  if(kind==='turf') return;
  const height=(small?.68:1)*(.93+r()*.47);
  const date=1820+Math.floor(r()*76);
  if(kind==='timber') {
    const wood=tint(pick(r,[0x765439,0x89725b,0x504236,0x766957,0x554736]),.8+.38*r());
    const h=height+.18,t=h*.69;
    block(0,-.17,0,.106,h+.17,.107,wood);
    block(0,t,-.009,h*.59,.095,.113,tint(wood,1.12));
    block(0,-.04,0,.13,.33,.13,tint(wood,.68));
    if(r()<.32) block(0,h*.866,0,h*.26,.06,.089,wood);
    if(r()<.42) {
      block(0,t-.245,-.074,.34,.147,.042,tint(wood,1.45));
      year(f,t-.136,-.098,.073,date,0x3a2c22);
    }
    if(r()<.29) {
      // Paired boards shelter the joint at the crown.
      for(const s of [-1,1]) {
        const end=s*h*.385;
        quad(p(0,h+.08,-.139),p(0,h+.08,.139),p(end,t-.024,.139),p(end,t-.024,-.139),0x4a3c32);
        stroke(f,0,h+.08,end,t-.024,-.14,.045,wood);
      }
    }
    block(0,t+.027,-.071,.023,.028,.015,iron);
    return;
  }
  if(kind==='old') {
    const h=.54+r()*.49;
    block(0,-.13,0,.285,h+.13,.19,tint(c,.81));
    block(0,h*.53,0,.7,.211,.206,c);
    block(0,-.09,0,.415,.37,.27,0x868064);
    for(let i=0;i<8;i++) {
      const u=(r()-.5)*.22,v=r()*.49+.23;
      tri(p(u,v,-.099),p(u+.042,v+.013,-.099),p(u-.008,v+.06,-.099),0x858358);
    }
    return;
  }
  const h=small?.38:.51+.25*r();
  block(0,-.15,0,.65,.39,.52,tint(c,.74));
  block(0,.24,0,.54,h-.24,.4,c);
  block(0,h,0,.61,.08,.46,tint(c,1.06));
  block(0,h+.08,0,.44,.079,.35,c);
  if(kind==='tablet') {
    const top=h+.54;
    block(0,h+.05,0,.56,.49,.22,c);
    for(let j=0;j<10;j++) {
      const pt=(i,z)=>p(.28*Math.cos(i*Math.PI/10),top+.28*Math.sin(i*Math.PI/10),z);
      for(const d of [-.11,.11]) tri(p(0,top,d),pt(j,d),pt(j+1,d),c);
      quad(pt(j,-.11),pt(j,.11),pt(j+1,.11),pt(j+1,-.11),tint(c,.89));
    }
    block(0,top-.14,-.124,.036,.304,.024,iron);
    block(0,top+.034,-.124,.217,.035,.024,iron);
    year(f,h+.3,-.115,.093,date,iron);
    return;
  }
  const metal=kind==='iron',paint=metal?tint(iron,.89+r()*.31):c;
  const a=h+.15,b=height*(metal?.97:.76),t=a+b*.64,d=metal?.042:.134;
  block(0,a,0,d,b,d,paint);
  block(0,t,0,b*.66,d,d,paint);
  if(metal) {
    // Pierced lozenges in the four angles of the casting.
    for(const s of [-1,1]) for(const q of [-1,1]) {
      const u=s*b*.125,v=q*b*.125;
      stroke(f,0,t+1.66*v,u,t+v,0,.022,paint);
      stroke(f,u,t+v,1.66*u,t,0,.022,paint);
    }
    for(const [u,v] of [[0,a+b],[-b*.33,t+.02],[b*.33,t+.02]])
      ring(...p(u,v-.056,0),.041,.094,.023,paint,5);
    block(0,t-.032,-.034,.12,.11,.033,0x88714b);
  } else {
    for(const s of [-1,1]) block(s*b*.31,t-.029,0,.082,d+.061,.168,c);
    block(0,a+b-.079,0,.187,.093,.17,c);
  }
  if(!small) year(f,h-.067,-.205,.092,date,0x574e42);
}

function enclosure() {
  const r=randomStream(1881);
  for(const [x,z,u,v] of rails) {
    const n=Math.ceil(Math.hypot(x-u,z-v)/2.4),dx=(u-x)/n,dz=(v-z)/n;
    const a=Math.atan2(dz,dx),c=Math.cos(a),s=Math.sin(a);
    for(let j=0;j<n;j++) {
      const X=x+j*dx,Z=z+j*dz,y=terrain(X,Z),end=terrain(X+dx,Z+dz);
      if(j || z!==rails[0][1]) grass(X,Z,randomStream(81+j+Math.round(z*83)),10);
      if(j || z!==rails[0][1]) box(X,y-.18,Z,.142,1.3+r()*.09,.14,tint(oak,.75+.28*r()),a);
      for(const h of [.39,.89]) {
        const pt=(i,w,b)=>[X+i*dx-s*w,(i?end:y)+h+b,Z+i*dz+c*w];
        for(const w of [-.04,.04]) quad(pt(0,w,0),pt(1,w,0),pt(1,w,.112),pt(0,w,.112),oak);
        quad(pt(0,-.04,.112),pt(1,-.04,.112),pt(1,.04,.112),pt(0,.04,.112),0x927c61);
      }
    }
  }
  // Open timber leaves are folded back along the inside of the fence.
  for(const s of [-1,1]) {
    const x=gate[0],z=gate[1]+1.65*s,y=terrain(x,z);
    const {block,roof}=frame(x,y,z);
    block(0,-.25,0,.63,.53,.63,0x9b8d77);
    block(0,.28,0,.48,1.52,.48,lime);
    block(0,.28,0,.54,.076,.54,0xb9ab92);
    block(0,1.69,0,.54,.11,.54,0xc7b494);
    block(0,1.8,0,.61,.11,.61,0xb8a17f);
    for(let i=0;i<14;i++) {
      const u=r()*.44-.22,v=.36+.25*r();
      tri([x+.242,y+v,z+u],[x+.242,y+v-.089,z+u+.013],[x+.242,y+v-.025,z+u-.04],0xa6997d);
    }
    grass(x+.27,z+s*.34,r,16);
    roof(0,1.91,0,.72,.72,.29,.12,.12,0x574938,false,0,false);
    block(0,2.18,0,.042,.37,.042,iron);
    block(0,2.41,0,.042,.044,.26,iron);
    for(const h of [.43,1.04]) {
      block(-.3,h,0,.18,.073,.088,iron);
      block(-.36,h,s*.74,.068,.095,1.55,oak);
    }
    for(let j=0;j<=10;j++) {
      const h=1.42-.17*Math.sin(Math.PI*j/10);
      block(-.417,.21,s*j*.15,.054,h-.21,.105,0x806244);
      ring(x-.417,y+h,z+s*j*.15,.062,.08,0,oak,4);
    }
  }
  // Tall wayside cross on a stepped stone base at the head of the walk.
  const [x,z]=calvary;
  const f=frame(x,terrain(x,z),z,Math.PI/2),{block,p}=f;
  for(const [y,h,w,c] of [[-.3,.51,1.68,0x93866e],[.21,.21,1.34,0xbba889],
    [.42,.15,1.05,lime],[.57,.88,.84,0xc5b393],[1.45,.13,1.02,lime],[1.58,.14,.72,0xb6a080]])
    block(0,y,0,w,h,w,c);
  block(0,1.72,0,.218,3.82,.219,0x493422);
  block(0,4.21,0,2.14,.2,.22,0x543b28);
  block(0,4.97,-.119,.48,.18,.052,lime);
  for(const [i,segments] of ['17','6082','602548','17'].entries()) {
    const pt=k=>[-(i-1.5)*.1-(k%3-1)*.03,5.11-.056*Math.floor(k/3)];
    for(let j=1;j<segments.length;j++)
      stroke(f,...pt(segments[j-1]),...pt(segments[j]),-.15,.011,iron);
  }
  year(f,1.17,-.426,.142,1864,iron);
  for(let j=0;j<24;j++) {
    const a=TAU*j/24,u=.285*Math.cos(a),v=.285*Math.sin(a);
    tri(p(u,3.5+v,-.115),p(u*1.43-v*.36,3.5+v*1.43+u*.36,-.187),
      p(u-v*.57,3.5+v+u*.57,-.14),j%2?0x546330:0x3a5128);
  }
  for(const s of [-1,1]) {
    stroke(f,0,3.18,s*.102,2.8,-.158,.067,0x82372e);
    grass(x+.56,z+s*.87,r,17);
    for(let j=0;j<3;j++) {
      const [u,y,v]=p(s*(.27+j*.108),.415,-.58);
      ring(u,y,v,.042,.14+j*.037,.038,0xe1cfa3,7);
      box(u,y+.14+j*.037,v,.009,.023,.009,iron);
    }
  }
}

export function buildBurialGround(tree) {
  surface(0);
  for(const g of graves) marker(g);
  enclosure();
  for(const [x,z,h] of boundaryTrees) tree(x,z,h,true);
}
