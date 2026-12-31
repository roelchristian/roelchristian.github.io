// Domestic ranges between the palace and the stud. On each face u runs
// along the wall, positive v towards the viewer. All levels start at grade.
import {register} from './exteriorDetail.js';
import {quad,tri,surface,tint,randomStream} from './mesh.js';
import {casement,doorHood,elevation,espalier,rainPipe,roofTrim,stack} from './estateJoinery.js';
import {hipCovers,gateIron,woodpile,yardLamp} from './yardDetails.js';
import {studPlans} from './studPlan.js';
import {opening} from './yardPlan.js';

const pair=[-1,1],iron=0x39403d,stone=0xb5a995,oak=0x856447,green=0x465c51;

// A single course of pitched stone takes the water below the eaves.
// Deep joints collect a little grass, particularly round the downpipes.
export function dripCourse(x,y,z,w,d) {
  const rnd=randomStream(Math.round(x*39+z));
  for(const k of pair) for(const side of ['x','z']) {
    const end=side==='z',span=end?w:d+1.06,n=Math.ceil(span/.43);
    const {p}=elevation(x+(end?0:k*w/2),y,z+(end?k*d/2:0),side,k);
    for(let i=0;i<n;i++) {
      const a=span*(i/n-.5),b=a+span/n-.013;
      const edge=.486+rnd()*.056,h=.021+rnd()*.013;
      surface(14);
      quad(p(a,.046,.026),p(b,.046,.026),p(b,h,edge),p(a,h,edge),tint(0x998a76,.81+.26*rnd()));
      quad(p(a,h,edge),p(b,h,edge),p(b,-.088,edge),p(a,-.088,edge),0x786a52);
      if(rnd()>.14) continue;
      surface(3);
      for(let j=0;j<8;j++) {
        const u=b+.26*rnd(),v=edge+rnd()*.149;
        tri(p(u-.019,-.025,v),p(u+.019,-.025,v),p(u+.28*(rnd()-.5),.07+.18*rnd(),v+.08),tint(0x697339,.75+.41*rnd()));
      }
    }
  }
  surface(0);
}

function vent({p,panel,block},u,h,w,height,n,v=0) {
  panel(u,h,v+.092,w,height,0x292d29);
  for(const k of pair) block(u+k*w/2,h,v+.098,.067,height,.1,0x786654);
  for(let i=0;i<n;i++) {
    const a=h+i*height/n,b=a+height/n*.82;
    quad(p(u-w/2,a,v+.165),p(u+w/2,a,v+.165),p(u+w/2,b,v+.104),p(u-w/2,b,v+.104),0x73766a);
  }
  block(u,h-.052,v+.114,w+.18,.062,.2,stone);
}

// The cheeks disappear into the main roof. The slope is measured from
// the outside of the eaves to the near edge of the ridge.
function dormer(face,u,h,slope) {
  const {p,block,panel}=face;
  const foot=h+1.31*slope;
  const q=(a,b,d=0)=>p(u+a,foot+b,-.81-d);
  surface(17);
  panel(u,foot-.041,-.81,1.44,1.133,0x695844);
  tri(q(-.72,1.09),q(.72,1.09),q(0,1.44),oak);
  for(const k of pair) {
    surface(17);
    tri(q(k*.72,-.04),q(k*.72,1.1),q(k*.72,1.1,1.12/slope),0x655948);
    block(u+k*.602,foot,-.768,.092,1.08,.108,0xb6ab94);
    surface(4);
    quad(q(k*.84,1.026,-.17),q(0,1.476,-.17),q(0,1.476,1.49/slope),q(k*.84,1.026,1.05/slope),0x515a5b);
    surface(0);
    quad(q(k*.84,.957,-.17),q(0,1.407,-.17),q(0,1.476,-.17),q(k*.84,1.026,-.17),0x959488);
  }
  block(u,foot+.997,-.763,1.51,.094,.12,0xcac0a8);
  vent(face,u,foot+.123,.985,.86,8,-.87);
  surface(11);
  quad(q(-.82,.03),q(.82,.03),q(.82,.03-.35*slope,-.35),q(-.82,.03-.35*slope,-.35),0x727874);
  surface(0);
}

function threshold({p,block},u,width,depth) {
  const w=width+.42,n=Math.ceil(w/.72);
  surface(14);
  for(let i=0;i<n;i++) {
    const l=u-w/2+i*w/n,r=l+w/n-.014;
    quad(p(l,.084,.094),p(r,.084,.094),p(r,.039,depth),p(l,.039,depth),i%2?0xb9ac97:0xaca28e);
  }
  surface(0);
  block(u,.017,depth+.073,w,.019,.146,iron);
  for(let i=0;i<n*6;i++) {
    const a=u-w/2+i*w/(6*n);
    quad(p(a,.038,depth),p(a+.04,.038,depth),p(a+.04,.038,depth+.148),p(a,.038,depth+.148),0x888478);
  }
}

// The short returns of the annexe are deliberately plain. Trained pear
// cordons occupy the blind masonry on either side of the passage.
export function annexeDetails(x,y,z,w,d,h,rise) {
  const rnd=randomStream(18952);
  for(const k of pair) {
    const end=elevation(x+k*w/2,y,z,'x',k);
    const long=elevation(x,y,z+k*d/2,'z',k);
    for(const s of pair) {
      espalier(end,s*2.81,s,rnd);
      surface(13);
      end.block(s*2.81,-.16,.214,2.28,.263,.411,stone);
      surface(36);
      end.block(s*2.81,.102,.214,2.14,.015,.303,0x564531);
    }
    if(k===1) threshold(end,0,1.22,1.42);
    for(const a of [-3.86,0,3.86]) dormer(long,a,h,rise/(d/2+.44));
    for(const a of [-5.4,-2.05,2.44,6.95]) vent(long,a,.14,.68,.18,3);
  }
}

function personnelDoor(face,office) {
  const {p,block,panel}=face,w=1.54,h=2.51;
  surface(17);
  block(0,.069,.041,w,h,.099,office?green:0x684934);
  for(const s of pair) {
    const a=s*w/4;
    if(office) {
      for(const [b,t] of [[.235,.728],[1.057,1.35]]) {
        panel(a,b,.099,.572,t,0x2f413d);
        block(a,b+.049,.114,.49,t-.098,.046,0x53675b);
      }
    }else{
      for(let j=0;j<5;j++) panel(a+(j-2)*.151,.075,.094,.143,h-.017,tint(oak,.82+.038*j));
      for(const b of [.17,1.07,2.41]) {
        block(a,b,.12,.742,.102,.082,0x66472e);
        panel(a+s*.085,b+.022,.168,.57,.058,iron);
      }
      quad(p(s*.07,.27,.13),p(s*.18,.27,.13),p(s*.72,1.07,.13),p(s*.61,1.07,.13),oak);
    }
  }
  block(0,.07,.133,.055,h,.05,0x403f32);
  surface(0);
  block(.107,1.083,.174,.099,.214,.027,iron);
  block(.174,1.213,.206,.204,.037,.075,office?0x9f8352:iron);
  doorHood(face,w,h+.07,office,office);
  threshold(face,0,w,office?1.85:1.13);
}

function officeRange(x,y,z,w,d,h,rise) {
  roofTrim(x,y,z,w,d,h);
  stack(x-.28,y+h,z-4.69,rise+.64);
  const rng=randomStream(19231);
  for(const s of pair) {
    const face=elevation(x+s*w/2,y,z,'x',s);
    const end=elevation(x,y,z+s*d/2,'z',s);
    personnelDoor(face,true);
    dormer(face,0,h,rise/(w/2+.44));
    for(const k of pair) {
      for(const a of [3.8,7.6]) {
        casement(face,k*a,1.014,1.24,1.84,true);
        vent(face,k*a,.138,.68,.18,3);
      }
      casement(end,k*1.75,1.014,1.17,1.84,true);
      surface(16);
      face.block(k*(d/2-.146),.405,.011,.413,h-.805,.121,0xe3d4bb);
      end.block(k*(w/2-.146),.41,.013,.418,h-.824,.119,0xe3d4bb);
    }
    espalier(end,0,s,rng);
  }
  surface(0);
}

function shedRange(x,y,z,w,d,h,frame,trees) {
  const f=frame(x,y,z,-Math.PI/2),front=elevation(x+w/2,y,z,'x',1);
  const rear=elevation(x-w/2,y,z,'x',-1);
  roofTrim(x,y,z,w,d,h);
  for(let i=0;i<4;i++) {
    const u=d*((i+.5)/4-.5);
    f.bay(u,.05,w/2,4.02,2.78,1,'barn');
    gateIron(f,u,w/2,4.02,2.78,1);
    threshold(front,-u,4.02,1.34);
    surface(37);
    front.block(-u,2.85,.053,4.41,.239,.147,0x995c45);
    vent(rear,u,1.94,2.35,.741,7);
    surface(17);
    rear.block(u,1.216,.029,d/4,1.757,.081,0x76573d);
    for(let j=0;j<21;j++) {
      const a=u+(j-10)*d/84;
      if(Math.abs(j-10)>5) rear.block(a,1.21,.077,.037,1.775,.044,0x5c4536);
    }
  }
  for(const s of pair) {
    const end=elevation(x,y,z+s*d/2,'z',s);
    casement(end,0,1.32,1.43,1.36,false,0,true);
    surface(37);
    for(const k of pair) end.block(k*(w/2-.184),.397,.032,.419,h-.83,.172,0xab7053);
  }
  surface(0);
  yardLamp(f,0,2.37,w/2,1);
  woodpile(f,-w/2,5,1812);
  for(const a of [-1,0,1]) trees.push([x-w/2-.46,z-6.45+a,.53]);
}

// Retain the arched gates and harness fittings on the three principal
// fronts. Use the very same openings as the room plan on the other walls.
function studRange(plan,y,h,rise,frame) {
  const {x,z,w,d}=plan,sideOn=w>d,face=plan.doors[0][0];
  const span=Math.max(w,d),depth=Math.min(w,d),bays=plan.doors.filter(b=>b[0]===face).length;
  const f=frame(x,y,z),back=face[1]==='+'?-1:1;
  hipCovers(frame(x,y,z,sideOn?0:Math.PI/2),span+1,depth+1,h,rise,
    Math.max(.5,span-depth*.79),.06,0x686964);
  const at=b=>{
    const a=opening(plan,b);
    return elevation(a.x,y,a.z,a.dx?'x':'z',a.dx||a.dz);
  };
  for(const b of plan.windows) {
    const window=at(b);
    studWindow(window,b[2],b[0]===face);
    if(b[0]===face) continue;
    casement(window,0,1.37,b[2],1.46,false,0,true);
    surface(0);
    for(const k of [-2,-1,0,1,2]) window.panel(.23*k,1.37,.097,.023,1.46,iron);
  }
  for(const b of plan.doors) {
    if(b[0]!==face) personnelDoor(at(b),false);
    else if(sideOn) {
      f.bay(b[1],.04,d/2,b[2],h-.95,1,'barn');
      gateIron(f,b[1],d/2,b[2],h-.95,1);
      threshold(at(b),0,b[2],1.3);
      // Boot scuffs at the saddlery, hoof wear on the working stable.
      const {p:pt}=at(b),rnd=randomStream(Math.round((x+b[1])*1801+z));
      const floor=(a,v)=>pt(a,.089-.045*(v-.094)/1.206,v);
      for(let j=0;j<36;j++) {
        const a=(rnd()-.5)*(plan.id==='harness'?1.12:1.87),v=.32+.74*rnd();
        tri(floor(a-.022,v),floor(a+.018,v+.052),floor(a+.03,v-.15),j%4?0x907c62:0xcbb79b);
      }
      for(const s of pair) for(let j=0;j<12;j++) {
        const t=s*(.17+rnd()*1.81);
        tri(pt(t,.058,.08),pt(t+.062,.058,.08),pt(t+.012,.11+rnd()*.115,.08),0x483125);
        const a=s*(b[2]/2+.08),h=.48+.56*rnd();
        tri(pt(a-.046,h,.194),pt(a+.021,h+.03,.194),pt(a+.006,h+.09,.194),0xae8053);
      }
    }
  }
  const rear=sideOn?elevation(x,y,z-d/2,'z',-1):elevation(x+back*w/2,y,z,'x',back);
  // Eaves on the two short returns and the rear. Avoid duplicating
  // the downpipes and lamps already fitted to the detailed fronts.
  for(const k of pair) {
    const end=sideOn?elevation(x+w/2*k,y,z,'x',k):elevation(x,y,z+d/2*k,'z',k);
    end.block(0,h-.151,.489,depth+.97,.111,.124,0x535958);
    for(const j of pair) {
      surface(37);
      end.block(j*(depth/2-.199),.406,.025,.425,h-.829,.174,0xae7554);
    }
    rainPipe(rear,k*(span/2-.51),h);
    if(sideOn) rainPipe(elevation(x,y,z+d/2,'z',1),k*(span/2-.51),h);
  }
  rear.block(0,h-.149,.495,span+.97,.108,.127,0x535958);
  if(sideOn) {
    f.block(0,h-.149,d/2+.495,w+.97,.108,.127,0x535958);
    for(const k of pair) yardLamp(f,k*w/(2*bays),2.58,d/2,1);
  }
  for(let i=1;i<bays;i++) {
    const u=span*(i/bays-.5);
    surface(37);
    rear.block(u,.393,.025,.373,h-.809,.171,0xae7554);
    surface(16);
    rear.block(u,h-.618,.069,.477,.211,.229,stone);
  }
  surface(0);
}

export function serviceRange(kind,x,y,z,w,d,h,rise,frame,trees) {
  if(kind==='office') return officeRange(x,y,z,w,d,h,rise);
  if(kind==='shed') return shedRange(x,y,z,w,d,h,frame,trees);
  const plan=studPlans.find(p=>p.x===x && p.z===z);
  if(plan) studRange(plan,y,h,rise,frame);
}

// Gauged flat arches. The court casements are higher than the windows
// at the back, where the existing brick lintel supplies the mortar bed.
function studWindow({p,panel,block},width,front) {
  const sill=front?1.54:1.37,head=front?3.105:2.83;
  const depth=front?.148:.113,half=width/2+.12;
  if(front) {
    surface(16);
    block(0,head,.046,width+.46,.235,.177,0xa96c50);
    block(0,head+.235,.09,width+.56,.074,.211,stone);
  }
  surface(0);
  panel(0,head+.003,depth+.009,.157,.23,0xe2d0af);
  register(p(0,head+.12,depth),1.1,()=>{
    surface(0);
    const edge=(t,y)=>p(t*(half+y*.39),head+y,depth);
    for(let i=0;i<11;i++) {
      const a=2*i/11-1+.007,b=a+2/11-.014;
      quad(edge(a,.008),edge(b,.008),edge(b,.228),edge(a,.228),
        i===5?0xe2d0af:tint(0xa56549,.93+.13*Math.cos(i*13.21)));
    }
  });
  // A shallow recessed field below each sill, and a stone weathering
  // over the rough plinth. Keep the stable's tack pegs to either side.
  const w=width+.25;
  surface(30);
  panel(0,.512,.012,w,sill-.71,0xc1a37e);
  surface(16);
  const a=w/2+.105;
  panel(0,.409,.165,2*a,.075,0xb8a58b);
  quad(p(-a,.484,.165),p(a,.484,.165),p(a,.512,.014),p(-a,.512,.014),0xd2c1a6);
  for(const x of [-a,a])
    quad(p(x,.409,.014),p(x,.409,.165),p(x,.484,.165),p(x,.512,.014),0xa08e79);
  surface(0);
  for(const s of pair) {
    panel(s*(w/2-.036),.512,.026,.072,sill-.71,0xe4ceab);
    const a=s*(width/2+.07);
    tri(p(a-.062,sill-.186,.021),p(a+.046,sill-.186,.021),p(a+.013,.67,.021),0xae9272);
  }
}
