import {vents} from './waterworks.js';
import {recordOpening} from './palaceWeather.js';
import {seams,dormerTrim,register} from './exteriorDetail.js';
import {palaceFloor as base} from './palaceThresholds.js';
import {box,ring,quad,tri,surface,tint,hip,sceneLayer} from './mesh.js';
import {libraryRoofLayer} from './courtPlan.js';
import {palette as C} from './palacePalette.js';

const eave=11.8, wingRidge=18.32;
export const centralLift=3.8;
const dark=tint(C.slate,.63), zinc=tint(C.slate,1.19);
const point=(x,z,h)=>[x,base+h,z];

// The original lake apron keeps the walking deck clear behind the dormers.
const run=1.85, lower=4.55, pitch=lower/run;
// A low riser between two equal pitches, with a projecting drip on
// the upper roof. Keep the dormer apex (3 m) below the mouldings.
function rangeSection(depth,ridge) {
  const rise=3.19, step=.54, lap=.19;
  const slope=(ridge-eave-step)/(depth+lap);
  const foot=rise/slope, top=foot-lap;
  return {slope,top,head:eave+rise+step,rows:[
    [0,eave],[foot,eave+rise,C.slate],[foot,eave+rise+.31,dark],
    [foot-.075,eave+rise+.38,C.stone],[top,eave+rise+.42,C.ivory],
    [top,eave+rise+step,zinc],[depth,ridge,C.slate]
  ]};
}

// All pitches share the same end section. Close the cut ends as well:
// one of these returns is seen at eye level from each roof bridge.
function rangeSkin(edge,rows,toe) {
  for(let i=1;i<rows.length;i++) {
    const a=rows[i-1],b=rows[i];
    surface(b[2]===C.slate?11:16);
    quad(edge(-1,...a),edge(1,...a),edge(1,...b),edge(-1,...b),b[2]);
    if(toe) for(const k of [-1,1])
      tri(edge(k,...a),edge(k,...b),toe(k),dark);
  }
}

function range(f,length,depth,ridge,centre=0) {
  const {p,block}=f;
  const half=length/2;
  const line=(a,h,v)=>p(a,eave+h,.56-v);
  const {slope,top,head,rows}=rangeSection(depth,ridge);
  // Carry the slate under the swept hips of the central pavilion.
  const edge=(k,v,h)=>p(k*(half+(centre===k?4.2:3.15)*v/depth),h,.56-v);
  rangeSkin(edge,rows,k=>line(k*half,0,depth));
  seams((u,h,v)=>line(u,h+head-eave,v+top),-half,half,depth-top,ridge-head,half-.001);
  surface(16);
  block(0,eave-.075,.54,length,.105,.145,dark);
  block(0,eave+.025,.555,length,.04,.18,zinc);
  // Irregular oxidised bands where the folded lengths overlap.
  const n=Math.ceil(length/3);
  for(let i=1;i<n;i++){
    const u=(i/n-.5)*length;
    quad(p(u-.037,11.728,.621),p(u+.037,11.728,.621),
      p(u+.03,11.824,.621),p(u-.03,11.824,.621),i%3?dark:zinc);
  }
  return slope;
}

// The open walk fixes the steep lake apron. Turn its lap outwards
// above the dormers, keeping the inner edge against the existing deck.
function promenadeRange(sign,west) {
  const {p}=west;
  const a=3.19/pitch;
  rangeSkin((k,v,h)=>p(k*17.5,h,.56-v),[
    [0,eave],[a,eave+3.19,C.slate],[a,eave+3.5,dark],
    [a-.19,eave+3.61,C.ivory],[a-.19,eave+3.73,zinc],[run,eave+lower,C.slate]
  ]);
  surface(16);
  box(sign*34.5,base+16.22,-1.57,35,.13,.6,zinc);
  // Terminate at the inner parapet. The open south and north bridges
  // both need the whole 47–50 m strip from the top landing to the walk.
  const x=k=>sign*(k<0?17:46.98);
  const toe=k=>point(x(k),-8,eave);
  const side=(k,v,h)=>point(x(k),-15+v,h);
  rangeSkin(side,rangeSection(7,18.57).rows,toe);
  rangeSkin((k,v,h)=>point(x(k),-4.06-v,h),[
    [0,16.36],[3.94,18.57,C.slate]
  ],toe);
  surface(16);
  box(sign*31.99,base+18.49,-8,29.98,.15,.2,zinc);
  seams((u,h,v)=>point(sign*u,-4.06-v,h+16.36),17.5,46.8,3.94,2.21,14.64);
}


// Painted bars and sill strips are flat in the distant mesh. The
// architrave beads and patera are supplied by the nearby exterior pass.
function dormer({p,panel},u,foot=eave,slope=pitch,offset=.56) {
  const y=foot+.56, t=offset-.56/slope;
  const pt=(i,h,d=0)=>p(u+i,y+h,t+d);
  const strip=(i,h,d,w,k,c)=>panel(u+i,y+h,t+d,w,k,c);
  dormerTrim(pt);
  surface(16);
  for(const s of [-1,1]) {
    tri(pt(s*.87,0),pt(s*.87,1.95),pt(s*.87,1.95,-1.95/slope),dark);
    surface(11);
    quad(pt(s*1.09,1.82,.26),pt(0,2.44,.26),
      pt(0,2.44,-2.44/slope),pt(s*1.09,1.82,-1.82/slope),C.slate);
    surface(16);
    quad(pt(s*1.09,1.82,.26),pt(0,2.44,.26),
      pt(0,2.31,.26),pt(s*1.09,1.69,.26),C.ivory);
    strip(s*.75,.06,.055,.245,1.68,C.stone);
    strip(s*.66,.09,.094,.095,1.53,C.ivory);
  }
  tri(pt(-1.09,1.82),pt(1.09,1.82),pt(0,2.44),C.plaster);
  strip(0,1.69,0,1.74,.13,C.plaster);
  strip(0,1.59,.19,1.98,.14,C.ivory);
  strip(0,.01,.17,1.91,.13,C.stone);
  quad(pt(-.96,.028,.2),pt(.96,.028,.2),
    pt(.96,-.35,.38/slope),pt(-.96,-.35,.38/slope),dark);
  strip(0,.14,0,1.31,1.45,C.recess);
  strip(0,1.523,.074,1.46,.064,C.plinth);
  surface(15);
  strip(0,.205,.034,1.12,1.31,C.glass);
  surface(16);
  // Keep the glass and central mullion in the permanent silhouette.
  strip(0,.16,.079,.059,1.4,C.frame);
  register(pt(0,1,0),2.2,()=>{
    surface(16);
    // Folded lead cheeks kick out at the foot to shed rain over the slates.
    for(const s of [-1,1]) {
      const a=s*.871,b=s*1.029;
      quad(pt(a,.32),pt(a,.32,-.32/slope),pt(b,.13,-.13/slope),pt(b,.13,.062),zinc);
      tri(pt(a,.32),pt(b,.13,.062),pt(a,.04,.104),dark);
    }
    for(const i of [-1,1]) strip(i*.565,.16,.079,.059,1.4,C.frame);
    for(let j=0;j<=3;j++) strip(0,.18+j*.44,.083,1.17,.048,C.frame);
  });
}

function stack({p,block},ridge,wing=false) {
  const k=wing?.81:1, cap=ridge+(wing?1.14:1.82);
  surface(16);
  block(0,ridge-.68,0,1.52*k,.86,1.42*k,dark);
  block(0,ridge+.18,0,1.39*k,cap-ridge-.18,1.29*k,C.stone);
  for(const [h,w,d,b,c] of [
    [0,1.49,1.39,.09,C.ivory],[.09,1.59,1.49,.13,C.stone],
    [.22,1.69,1.59,.09,C.ivory],[.31,1.74,1.64,.15,dark]
  ]) block(0,cap+h*k,0,w*k,b*k,d*k,c);
  // Smoke darkens the upper courses. Flashing follows the ridge, with
  // a narrow turned edge under the stone cap.
  for(const s of [-1,1]) {
    const q=(i,h,t)=>p(i*k,ridge+h,s*t*k);
    quad(q(-.694,.18,.648),q(.694,.18,.648),q(.694,cap-ridge,.648),q(-.694,cap-ridge,.648),
      C.stone,C.stone,tint(C.stone,.68),tint(C.stone,.77));
    quad(q(-.759,.173,.712),q(.759,.173,.712),q(.759,.225,.712),q(-.759,.225,.712),zinc);
    for(const h of [.34,.62,.9]) quad(q(-.694,h,.65),q(.694,h,.65),
      q(.694,h+.018,.65),q(-.694,h+.018,.65),C.plinth);
  }
  for(const i of [-.48,0,.48]) {
    ring(...p(i*k,cap+.46*k,0),.16*k,.45*k,.14*k,dark,6,1,false);
    ring(...p(i*k,cap+.91*k,0),.19*k,.12*k,.19*k,C.iron,6);
  }
}

// The outermost lights of the central and terminal groups are blind
// where the cross-walls and linen presses meet the front.
function storey({p,panel},length,lift,lights) {
  surface(12);
  const l=length/2, high=eave+lift;
  const paint=tint(C.plaster,.97),shade=tint(C.plaster,.85);
  quad(p(-l,eave,0),p(l,eave,0),p(l,high,0),p(-l,high,0),paint,paint,shade,shade);
  surface(16);
  // A continuous frieze above the new lights ties the pavilions to
  // the moulded principal cornice, with a shadow line under its drip.
  panel(0,high-.606,.096,length,.146,tint(C.stone,.77));
  panel(0,high-.558,.122,length,.065,C.ivory);
  for(const s of [-1,1]) {
    const edge=s*(length/2-.41);
    panel(edge,eave,.03,.81,lift,C.stone);
    for(let j=0;j<5;j++) panel(edge,eave+j*.55,.075,j%2?.58:.8,.50,C.ivory);
  }
  for(const u of lights) {
    recordOpening(p,u,12.44,.71,13.84,0);
    // A returning sill and projecting hood cast a real shadow even in Basic.
    panel(u,12.12,.019,2.04,.19,tint(C.plaster,.76));
    panel(u,12.25,.045,1.94,1.91,C.ivory);
    quad(p(u-1.085,12.22,.01),p(u+1.085,12.22,.01),
         p(u+1.085,12.22,.244),p(u-1.085,12.22,.244),C.plinth);
    panel(u,12.22,.244,2.17,.093,C.stone);
    panel(u,12.308,.258,2.22,.048,C.ivory);
    quad(p(u-1.11,12.356,.258),p(u+1.11,12.356,.258),
         p(u+1.11,12.385,0),p(u-1.11,12.385,0),zinc);
    panel(u,14.045,.093,1.93,.076,C.plinth);
    quad(p(u-1.09,14.12,0),p(u+1.09,14.12,0),
         p(u+1.09,14.12,.232),p(u-1.09,14.12,.232),C.plinth);
    panel(u,12.35,.064,1.61,1.66,C.recess);
    surface(15);
    panel(u,12.44,.083,1.42,1.4,C.glass);
    surface(16);
    panel(u,12.44,.10,.067,1.4,C.frame);
    for(const h of [12.91,13.37]) panel(u,h,.105,1.42,.045,C.frame);
    panel(u,14.12,.232,2.18,.14,C.ivory);
    quad(p(u-1.09,14.26,.232),p(u+1.09,14.26,.232),
         p(u+1.09,14.31,0),p(u-1.09,14.31,0),zinc);
    for(const s of [-1,1]) {
      const a=u+s*1.085;
      quad(p(a,14.12,0),p(a,14.12,.232),p(a,14.26,.232),p(a,14.31,0),C.stone);
      quad(p(a,12.22,0),p(a,12.22,.244),p(a,12.35,.244),p(a,12.35,0),C.stone);
    }
    register(p(u,13.2,0),1.95,()=>{
      surface(16);
      for(const s of [-1,1]) {
        panel(u+s*.83,12.35,.12,.075,1.73,C.stone);
        panel(u+s*.73,12.42,.14,.042,1.44,C.frame);
      }
      panel(u,14.26,.246,2.25,.061,C.plinth);
      panel(u,14.32,.263,2.29,.036,C.ivory);
      for(const s of [-1,1]) {
        panel(u+s*.93,12.38,.072,.031,1.69,C.stone);
        panel(u+s*.686,12.44,.142,.042,1.4,C.frame);
        for(const h of [12.59,13.55]) panel(u+s*.676,h,.151,.035,.107,C.iron);
      }
      // Slightly flared key with a chamfer catching the low evening light.
      for(const s of [-1,1]) quad(p(u,13.91,.192),p(u+s*.118,13.91,.157),
        p(u+s*.164,14.115,.214),p(u,14.115,.246),s<0?C.ivory:C.stone);
    });
  }
}

// Water gilding on the roof ornaments.
const gilt=0xd2a04e;
function crown(x,z,y,width) {
  const h=base+y, copper=0x456965, roll=0x77928a;
  // Face the paired arched lights towards the court and lake. Radii in
  // the profile are measured to the flats of the octagon.
  const r=Math.min(1.57,width/2), k=Math.tan(Math.PI/8);
  const shell=[
    [-1.98,r+.12,dark],[.04,r+.12,dark],[.16,r+.32,zinc],
    [.27,r+.32,C.stone],[.36,r,C.ivory],[2.23,r,C.ivory],
    [2.33,r+.14,C.stone],[2.44,r+.39,C.ivory],[2.56,r+.5,dark],
    [2.79,1.56,copper],[3.07,1.31,copper],[3.52,1.16,copper],
    [3.96,.93,copper],[4.26,.55,copper],[4.51,.21,copper],[4.64,.13,roll]
  ];
  function face(i) {
    const a=i*Math.PI/4, c=Math.cos(a),s=Math.sin(a);
    return (u,v,d)=>[x+c*d-s*u,h+v,z+s*d+c*u];
  }
  for(let i=0;i<8;i++) {
    const p=face(i);
    surface(16);
    for(let j=1;j<shell.length;j++){
      const [a,b]=shell[j-1],[v,d,col]=shell[j];
      quad(p(-b*k,a,b),p(b*k,a,b),p(d*k,v,d),p(-d*k,v,d),col);
    }
    // A standing lead skirt crosses the roof pitch. Split it where it
    // straddles the ridge so its centre cannot float above the ridge roll.
    function apron(t,d,up) {
      const a=p(d*k*t,0,d);
      a[1]=h+up-.85*Math.abs(a[0]-x);
      return a;
    }
    for(const t of [-1,1]) quad(apron(0,r+.12,.21),apron(t,r+.12,.21),
      apron(t,r+.38,-.14),apron(0,r+.38,-.14),zinc);
    const arch=j=>p(.433*Math.cos(j*Math.PI/6),1.55+.44*Math.sin(j*Math.PI/6),r+.019);
    quad(p(-.433,.5,r+.019),p(.433,.5,r+.019),arch(0),arch(6),C.iron);
    for(let j=0;j<6;j++)tri(arch(j),arch(j+1),p(0,1.55,r+.019),C.iron);
    // The small transoms use the estate's dusk material. No extra
    // per-frame lights, even when reflected across the lake.
    surface(0,121);
    for(const t of [-1,1]) quad(p(t*.034,1.37,r+.032),p(t*.37,1.37,r+.032),
      p(t*.37,1.54,r+.032),p(t*.034,1.54,r+.032),0x524c3e);
  }
  surface(16);
  ring(x,h+4.64,z,.135,.22,.29,gilt,8,1,false);
  ring(x,h+4.86,z,.29,.21,.26,gilt,8,1,false);
  ring(x,h+5.07,z,.26,.17,.053,gilt,8,1,false);
  // The moving, pierced vane is in the existing household standard mesh.
  ring(x,h+5.24,z,.053,.86,.021,gilt,6);
  register([x,h+1.9,z],4.75,()=>{
    surface(16);
    for(let i=0;i<8;i++){
      const p=face(i);
      for(let j=0;j<5;j++){
        const a=.55+.16*j;
        quad(p(-.41,a,r+.108),p(.41,a,r+.108),p(.41,a+.098,r+.034),p(-.41,a+.098,r+.034),roll);
      }
      for(const t of [-1,1]) {
        const u=t*.535;
        quad(p(u-.062,.36,r+.054),p(u+.062,.36,r+.054),
          p(u+.062,2.23,r+.054),p(u-.062,2.23,r+.054),C.stone);
      }
      // Narrow copper rolls follow the folded ribs of the ogee cap.
      for(let j=9;j<shell.length;j++){
        const [a,b]=shell[j-1],[v,d]=shell[j];
        quad(p(b*k-.05,a+.018,b+.014),p(b*k,a+.018,b+.014),
          p(d*k,v+.018,d+.014),p(d*k-.05,v+.018,d+.014),roll);
      }
    }
  });
}

function pavilionStack(x,z,foot,top) {
  box(x,base+foot,z,1.04,top-foot,1.28,C.stone);
  box(x,base+top-.19,z,1.24,.19,1.46,C.ivory);
  box(x,base+top,z,1.33,.17,1.54,dark);
  for(const s of [-1,1]) ring(x,base+top+.17,z+s*.32,.205,.53,.17,C.iron,6);
  register(point(x,z,top-1),3.9,()=>{
    surface(16);
    for(const s of [-1,1]) {
      box(x+s*.53,base+top-1.46,z,.054,1.18,.89,C.plinth);
      box(x+s*.565,base+top-1.39,z,.035,1.04,.77,C.stone);
      ring(x,base+top+.61,z+s*.32,.21,.088,.225,dark,8);
    }
    box(x,base+top-.41,z,1.15,.09,1.37,C.plinth);
  });
}

// Folded copper shares the blue finish of the slate. Each course is
// an eight-sided rectangle with clipped corners, becoming square at
// the lantern. Use a single skin with no buried horizontal caps.
function copperCrown(face,x,z,w,d,foot) {
  const extra=(d-w)/2;
  // Height, half-width, corner cut, fraction of excess depth.
  const profile=[[0,w/2+.61,.14,1],[.27,6.53,.49,.96],[.79,5.93,.83,.91],
    [1.52,5.58,1.09,.84],[2.94,5.23,1.39,.75],[3.89,4.78,1.38,.62],
    [4.53,4.02,1.21,.46],[5.01,2.92,.87,.24],[5.37,1.56,.16,0]];
  const course=([h,a,c,k])=>{
    const b=a+extra*k;
    return [[-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],
      [a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]].map(([u,v])=>point(x+u,z+v,foot+h));
  };
  surface(11);
  const rows=profile.map(course);
  for(let i=1;i<rows.length;i++) {
    const last=rows[i-1], next=rows[i];
    for(let j=0;j<8;j++){
      const k=(j+1)%8;
      quad(last[j],last[k],next[k],next[j],C.slate);
    }
  }
  // The seam is less than a pixel wide across the lake. Retain the
  // facets in Basic and fit folded metal strips only in the near pass.
  register(point(x,z,foot+2.68),12.8,()=>{
    surface(16);
    for(let i=1;i<rows.length;i++) for(let j=0;j<8;j++){
      const last=rows[i-1], next=rows[i], k=(j+1)%8;
      const rim=(row,t)=>{
        const [u,h,v]=row[j], dx=row[k][0]-u,dz=row[k][2]-v;
        const m=1/Math.hypot(dx,dz);
        return [u+(t*dx+.038*dz)*m,h+.031,v+(t*dz-.038*dx)*m];
      };
      quad(rim(last,0),rim(last,.094),rim(next,.094),rim(next,0),dark);
    }
  });
  const y=foot+5.32;
  surface(16);
  box(x,base+y,z,3.56,.22,3.56,zinc);
  box(x,base+y+.22,z,3.16,1.76,3.16,C.plaster);
  box(x,base+y+1.98,z,3.56,.19,3.56,C.ivory);
  for(let j=0;j<4;j++) {
    const angle=j*Math.PI/2;
    const {p,panel}=face(x-1.58*Math.sin(angle),z+1.58*Math.cos(angle),angle);
    panel(0,y+.25,.014,1.44,1.12,C.recess);
    for(let i=0;i<4;i++){
      const arch=k=>p(.72*Math.cos(k*Math.PI/4),y+1.37+.51*Math.sin(k*Math.PI/4),.014);
      tri(arch(i),arch(i+1),p(0,y+1.37,.014),C.recess);
    }

    register(p(0,y+1,0),2.2,()=>{
      surface(16);
      for(let i=0;i<8;i++){
        const h=y+.32+i*.18, r=i<6?.69:i===6?.63:.49;
        quad(p(-r,h,.09),p(r,h,.09),p(r,h+.093,.02),p(-r,h+.093,.02),zinc);
      }
      for(const s of [-1,1]) for(const a of [.92,1.31]){
        panel(s*a,y+.24,.045,.22,1.72,C.ivory);
        for(const t of [.23,1.8]) panel(s*a,y+t,.073,.35,.15,C.stone);
        panel(s*a-.075,y+.38,.056,.04,1.42,C.plinth);
      }
    });
  }
  // The canopy has the same finish as the rest of the roof.
  surface(11);
  hip(x,base+y+2.17,z,4.12,4.12,.58,2.28,2.28,C.slate);
  hip(x,base+y+2.75,z,2.28,2.28,.81,.89,.89,C.slate);
  hip(x,base+y+3.56,z,.89,.89,.68,.19,.19,C.slate);
  surface(16);
  ring(x,base+y+4.24,z,.12,.23,.29,gilt,6,1,false);
  ring(x,base+y+4.47,z,.29,.24,.1,gilt,6,1,false);
  ring(x,base+y+4.71,z,.1,.89,.009,gilt,6,1,false);
  if(extra>0) for(const s of [-1,1]) pavilionStack(x+s*4.74,z,foot+2.51,foot+5.48);
}

function pavilion(face,x,z,w,d,main=false) {
  const lift=main?centralLift:3.19, foot=eave+lift;

  for(const s of [-1,1]) {
    const front=face(x,z+s*d/2,s>0?0:Math.PI);
    const side=face(x+s*w/2,z,-s*Math.PI/2);
    const end=s===Math.sign(z+29.5);
    const lights=[-11.14,-7.43,-3.71,0,3.71,7.43,11.14];
    if(main && s>0) storey(front,w+8,lift,[-15.08,...lights,15.08]);
    else storey(front,w,lift,main?lights:end?[-14/3,0,14/3]:[]);
    const sideLights=main?[]:s===Math.sign(x)?
      (z< -30?[-4.6*s,-s,4*s]:[-5.8*s,0,7.3*s]):[-4,0,4];
    if(main) {
      // The wider Saloon breaks forward on the lake side. The court
      // entrance keeps its narrower pavilion and seven-window attic.
      storey(face(s*13,-37.75,-s*Math.PI/2),13.5,lift,[]);
      storey(face(s*15,-31,Math.PI),4,lift,[]);
      storey(face(s*17,-14.25,-s*Math.PI/2),33.5,lift,[]);
    } else storey(side,d,lift,sideLights);
    if(main) for(const k of [-1,1])
      eyebrow(front,k*(s<0?10.85:11.8),foot,s<0);
  }
  surface(16);
  for(const [h,k,t,c] of [[-.46,.19,.19,C.stone],[-.27,.11,.26,C.plinth],[-.16,.16,.42,C.ivory]])
    if(main) {
      box(x,base+foot+h,-37.75,w+2*t,k,13.5+2*t,c);
      box(x,base+foot+h,-14.25,w+8+2*t,k,33.5+2*t,c);
    } else box(x,base+foot+h,z,w+2*t,k,d+2*t,c);
  if(!main) return copperCrown(face,x,z,w,d,foot);
  centralRoof(foot);
}

// The short court front and broad saloon retain separate hip lines. The
// garden skirt stays steep until it clears the roof passage ceiling.
const edgeSlate=tint(C.slate,.88);
const tiers=[
  // rise, inward run, finish
  [0,0,zinc],[.5,1.2,edgeSlate],[1.55,2.6,C.slate],
  [3.65,4.338,C.slate],[5.9,6.2,C.slate],[5.98,6.2,zinc],
  [6.06,6.29,C.stone],[6.5,6.29,C.plinth],[6.6,6.16,C.ivory],
  [6.7,5.79,dark],[6.82,5.79,zinc],[13,13.3,C.slate]
];

export function centralSetback(rise,court) {
  const h=Math.max(0,Math.min(13,rise));
  if(!court && h<=3.65) return .78*h;
  if(!court && h<=5.9) return .78*3.65+(h-3.65)*(6.2-.78*3.65)/2.25;
  for(let i=1;i<tiers.length;i++){
    const [a,b]=tiers[i-1],[v,d]=tiers[i];
    if(h<=v)return b+(d-b)*(h-a)/(v-a);
  }
  return 13.3;
}

// Low swept cheeks keep the gable shoulders and the court hips clear.
function eyebrow({p},u,foot,court){
  const offset=.44-centralSetback(.58,court);
  const P=(x,y,d)=>p(u+x,foot+y,d);
  const edge=(i,dy,back)=>{
    const t=i/5,h=.58+.68*(1-t*t)**2+dy;
    return P(t*1.05,h,back?.39-centralSetback(h,court):offset+.13);
  };
  surface(16);
  for(let j=-5;j<5;j++){
    quad(edge(j,0,false),edge(j+1,0,false),edge(j+1,.09,false),edge(j,.09,false),zinc);
    quad(edge(j,.09,false),edge(j+1,.09,false),edge(j+1,.09,true),edge(j,.09,true),edgeSlate);
    tri(edge(j,0,false),edge(j+1,0,false),P(0,.58,offset+.13),C.recess);
  }
  quad(P(-1.05,.58,offset+.13),P(1.05,.58,offset+.13),
    P(1.05,.49,offset+.31),P(-1.05,.49,offset+.31),zinc);
  register(P(0,.9,offset),1.6,()=>{
    surface(16);
    for(let j=-2;j<=2;j++){
      const x=j*.25,top=.58+.64*(1-(x/1.05)**2)**2;
      quad(P(x-.02,.58,offset+.14),P(x+.02,.58,offset+.14),
        P(x+.02,top,offset+.14),P(x-.02,top,offset+.14),C.stone);
    }
  });
}

// Dress the exposed ends of the covered lake passage without narrowing
// either opening. The upper sheet falls away from the central hip.
function passageHoods(){
  for(const sign of [-1,1]){
    const p=(x,y,z)=>point(sign*x,z,y);
    const sheet=(x,z)=>p(x,19.42+(17.58-x)*.17,z);
    surface(11);
    quad(sheet(12,-4.37),sheet(17.58,-4.37),sheet(17.58,-1.35),sheet(12,-1.35),C.slate);
    for(const b of [-4.35,-1.36]){
      surface(11);
      quad(p(12,16.41,b),p(17.4,16.41,b),p(17.4,19.22,b),p(12,19.22,b),edgeSlate);
      surface(16);
      quad(p(12,19.22,b),p(17.58,19.22,b),sheet(17.58,b),sheet(12,b),zinc);
      for(const x of [14.1,15.13,16.16,17.19])
        box(sign*x,base+16.49,b,.051,2.74,.085,zinc);
    }
    surface(16);
    box(sign*17.48,base+19.22,-2.86,.21,.21,3.04,zinc);
    register(p(15,19.6,-2.86),3.9,()=>{
      surface(16);
      for(let i=0;i<5;i++){
        const z=-4.15+i*.63;
        const seam=(x,t)=>p(x,19.46+(17.58-x)*.17,z+t);
        quad(seam(12,0),seam(17.58,0),seam(17.58,.045),seam(12,.045),zinc);
      }
    });
  }
}

function centralRoof(foot) {
  passageHoods();
  const row=([h,d])=>{
    const t=Math.max(0,(h-6.82)/6.18);
    const a=13.44-d,b=a+4*(1-t),y=foot+h;
    const court=-44.94+d, lake=2.94-centralSetback(h,false)-2.14*t;
    return [[-a,court],[a,court],[a,-31],[b,-31],
      [b,lake],[-b,lake],[-b,-31],[-a,-31]].map(([x,z])=>point(x,z,y));
  };
  const rows=tiers.map(row);
  const along=(a,b,t,dy=0)=>a.map((v,i)=>v+t*(b[i]-v)+(i===1?dy:0));
  for(let i=1;i<rows.length;i++){
    const lo=rows[i-1],hi=rows[i],c=tiers[i][2],pitch=i<=4||i===rows.length-1;
    surface(pitch?11:16);
    for(let j=0;j<8;j++){
      const n=(j+1)%8;
      // Trim both side slopes to the outside of the plaster tunnel.
      if(i<=3 && (j===3||j===5)){
        for(const [a,b] of [[-31,-4.25],[-1.47,null]]){
          const edge=(r,z)=>[r[4][0]*(j===3?1:-1),r[4][1],z??r[4][2]];
          quad(edge(lo,a),edge(lo,b),edge(hi,b),edge(hi,a),c);
        }
      }else if(i===rows.length-1 && (j===2||j===6)){
        tri(lo[j],lo[n],hi[n],c);
      }else quad(lo[j],lo[n],hi[n],hi[j],c);
    }
    if(!pitch)continue;
    surface(16);
    for(const j of [0,1,4,5]){
      const k=j<2?1-j:9-j;
      const bead=(r,s)=>[r[j][0]+s,r[j][1]+.034,r[j][2]];
      quad(bead(lo,-.083),bead(lo,.083),bead(hi,.083),bead(hi,-.083),zinc);
      if(j!==0&&j!==4)continue;
      register(along(lo[j],hi[k],.5),Math.abs(lo[j][0])+1,()=>{
        surface(16);
        for(let m=1;m<24;m++){
          const seam=(r,b)=>along(r[j],r[k],(m+b)/24,.019);
          quad(seam(lo,0),seam(lo,.036),seam(hi,.036),seam(hi,0),zinc);
        }
      });
    }
  }
  // Cap the full ridge, including the ends under the mast and lantern.
  const top=rows.at(-1),length=top[4][2]-top[0][2];
  box(0,base+foot+12.94,(top[4][2]+top[0][2])/2,.38,.15,length+.14,zinc);
  crown(0,-22,foot+13,3.14);
}

export function buildRoofs(face) {
  pavilion(face,0,-21,26,47,true);
  for(const sign of [-1,1]) {
    const x=sign*59;
    pavilion(face,x,-6.5,14,17);
    pavilion(face,x,-70,14,14);
    const east=face(sign*32.5,-42,Math.PI),west=face(sign*34.5,0,0);
    const slope=range(east,39,6.06,18.57,sign);
    const promenade=()=>{
      promenadeRange(sign,west);
      for(const s of [19,25,30,35,42,49]) dormer(west,sign*(s-34.5));
    };
    if(sign<0) sceneLayer(libraryRoofLayer,-34.5,-7,promenade);
    else promenade();
    for(const s of [15,21,27,34,41,49]) dormer(east,-sign*(s-32.5),eave,slope);
    // Turn the pitch back into the two inner courts. The new hip
    // retreats over 3 m from the wall at ridge height on the short side.
    rangeSkin((k,v,h)=>point(sign*(k<0?13-4.2*v/5.5:52+3.15*v/5.5),-31-v,h),
      rangeSection(5.5,18.57).rows,k=>point(sign*(k<0?13:52),-36.5,eave));
    surface(16);
    box(sign*31.975,base+18.49,-36.5,46.35,.15,.24,zinc);
    for(const u of [24,42]) {
      box(sign*u,base+17.6,-36.5,1.55,.29,1.45,dark);
      stack(face(sign*u,-36.5,0),18.57);
    }
    const outer=face(sign*66,-39,-sign*Math.PI/2);
    // Behind the roof stairs the inner gutter sits in the thickness
    // of the wall. Keep the ridge at 59 m and the dormers on the pitch.
    const recess=.46;
    const inner=face(sign*(52+recess),-39,sign*Math.PI/2);
    const wingPitch=range(outer,48,7.56,wingRidge);
    const innerPitch=range(inner,48,7.56-recess,wingRidge);
    for(const e of [11,19.2,26.5,34,42,49]) dormer(outer,sign*(e-28),eave,wingPitch);
    for(const e of [15,22,29,34,42,49]) dormer(inner,sign*(28-e),eave,innerPitch);
    box(x,base+wingRidge-.075,-39,.22,.16,48,zinc);
    stack(face(x,-39,Math.PI/2),wingRidge,true);
    vents(sign,wingPitch);
  }
}
