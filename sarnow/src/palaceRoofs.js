import {vents} from './waterworks.js';
import {recordOpening} from './palaceWeather.js';
import {seams,dormerTrim,register} from './exteriorDetail.js';
import {palaceFloor as base} from './palaceThresholds.js';
import {box,ring,quad,tri,surface,tint,hip} from './mesh.js';
import {palette as C} from './palacePalette.js';

const eave=11.8, wingRidge=18.32;
export const centralLift=3.8;
const dark=tint(C.slate,.63), zinc=tint(C.slate,1.19);
const point=(x,z,h)=>[x,base+h,z];

// The steep slate skirt and the shallow metal cap share a continuous break.
const run=1.85, lower=4.55, pitch=lower/run;
function range(f,length,depth,ridge,centre=0) {
  const {p,block}=f;
  const half=length/2;
  const line=(a,h,v)=>p(a,eave+h,.56-v);
  // Extend the heads of the pitches under the raking sides of the
  // neighbouring pavilion roofs. At the inside corner of the court,
  // the two ranges instead meet in a valley.
  const a=k=>line(k*half,0,0);
  const b=k=>line(k*(half+(centre===k?.73:1.83)),lower,run);
  const c=k=>line(k*(half+(centre===k?2.05:3.15)),ridge-eave,depth);
  surface(11);
  const patina=C.slate;
  tri(a(-1),a(1),b(1),patina,patina,C.slate);
  tri(a(-1),b(1),b(-1),patina,C.slate,C.slate);
  quad(b(-1),b(1),c(1),c(-1),C.slate);
  for(const k of [-1,1]) {
    const toe=line(k*half,0,depth);
    tri(a(k),b(k),toe,dark);
    tri(b(k),c(k),toe,dark);
  }
  // The standing seams start on the shallow zinc cap above the slates.
  seams((u,h,v)=>line(u,h+lower,v+run),-half,half,depth-run,ridge-eave-lower,half-.001);
  surface(16);
  block(0,eave+lower-.054,.56-run,length,.108,.14,zinc);
  block(0,eave-.075,.54,length,.105,.145,dark);
  block(0,eave+.025,.555,length,.04,.18,zinc);
  // Irregular oxidised bands where the folded lengths overlap.
  const n=Math.ceil(length/3);
  for(let i=1;i<n;i++){
    const u=(i/n-.5)*length;
    quad(p(u-.037,11.728,.621),p(u+.037,11.728,.621),
      p(u+.03,11.824,.621),p(u-.03,11.824,.621),i%3?dark:zinc);
  }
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

// A short lead-covered ridge, rather than a skirt around a broad
// flat cap. The crown and two gilded end spikes belong to the silhouette.
// The folded bead and punched scrolls are close-range work only.
const gilt=0xd2a04e;
function crown(x,z,y,width) {
  const h=base+y,half=width/2;
  box(x,h-.06,z,width+.24,.19,.36,zinc);
  box(x,h+.32,z,width,.065,.076,C.iron);
  const n=11;
  for(let i=0;i<n;i++) {
    const a=x+width*((i+.5)/n-.5);
    quad([a-.05,h+.1,z],[a+.05,h+.1,z],[a+.05,h+.51,z],[a-.05,h+.51,z],C.iron);
    tri([a-.12,h+.46,z],[a+.12,h+.46,z],[a,h+.78,z],gilt);
  }
  for(const side of [-1,1]) {
    const a=x+side*half;
    ring(a,h+.1,z,.17,.49,.073,C.iron,6,1,false);
    ring(a,h+.59,z,.12,.23,.24,gilt,6,1,false);
    ring(a,h+.82,z,.24,.21,.09,gilt,6,1,false);
    ring(a,h+1.03,z,.09,.86,.009,gilt,6,1,false);
    // Small swallowtail, facing the same way on the paired roofs.
    const u=[a,h+1.74,z],v=[a,h+1.38,z],t=[a+.51,h+1.56,z];
    tri(u,[a+.83,h+1.67,z],t,gilt);
    tri(u,t,v,gilt);
    tri(v,t,[a+.83,h+1.32,z],gilt);
  }
  register([x,h+.7,z],half+1.25,()=>{
    surface(16);
    box(x,h+.056,z,width,.036,.41,dark);
    for(let i=0;i<n;i++) {
      const a=x+width*((i+.5)/n-.5);
      for(const side of [-1,1]) {
        const r=(t,d)=>[a+side*(.047+.21*t),h+.12+.21*t*t,z+d];
        for(let j=0;j<3;j++) {
          const l=j/3,rgt=l+1/3;
          quad(r(l,-.02),r(l,.02),r(rgt,.02),r(rgt,-.02),C.iron);
        }
      }
    }
  });
}

// Flues emerge through the two side pitches of the lake pavilions.
// The foot lies below the slate even at the downhill edge of the stack.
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
  const rise=6.1, inset=4.74, cap=3.9, ridge=7.4;
  const crest=foot+rise, cw=w+.88-2*inset,cd=d+.88-2*inset;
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
    if(main) for(const u of [-8.6,8.6])
      dormer(front,u,foot+1.85,rise/inset,.44-1.85*inset/rise);
  }
  surface(16);
  for(const [h,k,t,c] of [[-.46,.19,.19,C.stone],[-.27,.11,.26,C.plinth],[-.16,.16,.42,C.ivory]])
    if(main) {
      box(x,base+foot+h,-37.75,w+2*t,k,13.5+2*t,c);
      box(x,base+foot+h,-14.25,w+8+2*t,k,33.5+2*t,c);
    } else box(x,base+foot+h,z,w+2*t,k,d+2*t,c);
  if(!main) return copperCrown(face,x,z,w,d,foot);
  surface(11);
  // Two cuts in the flanks leave the sheltered lake walk open.
  const corners=(u,v,y)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>point(x+i*(u/2+(j===1?4:0)),z+j*v/2,y));
  const bottom=corners(w+.88,d+.88,foot),top=corners(cw,cd,crest);
  for(const i of [0,2])quad(bottom[i],bottom[i+1],top[i+1],top[i],C.slate);
  for(const i of [-1,1]) {
    const a=(h,front)=>point(i*((w+.88)/2-(h-foot)*inset/rise+(front>=-31?4:0)),front,h);
    const edge=(h,j)=>a(h,z+j*((d+.88)/2-(h-foot)*inset/rise));
    const lintel=19.25;
    // Turn the side pitches around the shoulder above each court.
    const shoulder=h=>point(i*((w+.88)/2-(h-foot)*inset/rise),-31,h);
    quad(edge(foot,-1),shoulder(foot),shoulder(crest),edge(crest,-1),C.slate);
    quad(shoulder(foot),a(foot,-31),a(crest,-31),shoulder(crest),C.slate);
    quad(a(foot,-31),a(foot,-4.25),a(lintel,-4.25),a(lintel,-31),C.slate);
    quad(a(foot,-1.47),edge(foot,1),edge(lintel,1),a(lintel,-1.47),C.slate);
    quad(a(lintel,-31),edge(lintel,1),edge(crest,1),a(crest,-31),C.slate);
  }
  const crestPoint=(s,d)=>point(x+s*ridge/2,z+d*.16,crest+cap);
  for(const j of [-1,1]) {
    const width=cw/2+(j===1?4:0);
    const shoulder=s=>point(x+s*width,-31,crest);
    const edge=s=>point(x+s*width,z+j*cd/2,crest);
    quad(edge(-1),edge(1),crestPoint(1,j),crestPoint(-1,j),C.slate);
    for(const s of [-1,1]){
      tri(edge(s),shoulder(s),crestPoint(s,j),C.slate);
      if(j===1) {
        const narrow=point(x+s*cw/2,-31,crest);
        tri(narrow,shoulder(s),crestPoint(s,1),C.slate);
        tri(narrow,crestPoint(s,1),crestPoint(s,-1),C.slate);
      }
    }
  }
  quad(crestPoint(-1,-1),crestPoint(1,-1),crestPoint(1,1),crestPoint(-1,1),C.slate);
  surface(16);
  crown(x,z,crest+cap,ridge);
  for(const i of [-1,1]) for(const j of [-1,1]) {
    const a=x+i*(cw/2+(j===1?4:0)),b=z+j*cd/2;
    const q=(k,h)=>point(a+i*k*inset,b+j*k*inset,crest-rise*k+h);
    quad(q(0,-.05),q(1,-.05),q(1,.13),q(0,.13),zinc);
    const top=point(x+i*ridge/2,z+j*.16,crest+cap);
    tri(q(0,-.05),q(0,.13),top,zinc);
  }
}

export function buildRoofs(face) {
  pavilion(face,0,-21,26,47,true);
  for(const sign of [-1,1]) {
    const x=sign*59;
    pavilion(face,x,-6.5,14,17);
    pavilion(face,x,-70,14,14);
    const east=face(sign*32.5,-42,Math.PI),west=face(sign*34.5,0,0);
    range(east,39,6.06,18.57,sign);
    // Stop the slate skirt at the promenade and turn the upper pitch
    // back towards the new wall of the inner court.
    const {p}=west;
    surface(11);
    quad(p(-17.5,eave,.56),p(17.5,eave,.56),p(17.5,16.35,-1.29),p(-17.5,16.35,-1.29),C.slate);
    box(sign*34.5,base+16.22,-1.57,35,.13,.6,zinc);
    const u=46.98*sign;
    tri(point(u,-4.06,16.36),point(u,-8,18.57),point(u,-15,11.8),C.slate);
    quad(point(sign*17,-4.06,16.36),point(u,-4.06,16.36),
      point(u,-8,18.57),point(sign*17,-8,18.57),C.slate);
    quad(point(sign*17,-8,18.57),point(u,-8,18.57),
      point(u,-15,11.8),point(sign*17,-15,11.8),C.slate);
    for(const s of [19,25,30,35,42,49]) dormer(west,sign*(s-34.5));
    for(const s of [15,21,27,34,41,49]) dormer(east,-sign*(s-32.5));
    surface(11);
    quad(point(sign*13,-36.5,18.57),point(sign*52,-36.5,18.57),
      point(sign*52,-31,11.8),point(sign*13,-31,11.8),C.slate);
    box(sign*32.5,base+18.45,-36.5,39,.12,.24,zinc);
    for(const u of [24,42]) stack(face(sign*u,-36.5,0),18.57);
    const outer=face(sign*66,-39,-sign*Math.PI/2);
    const inner=face(sign*52,-39,sign*Math.PI/2);
    range(outer,48,7.56,wingRidge);
    range(inner,48,7.56,wingRidge);
    for(const e of [11,19.2,26.5,34,42,49]) dormer(outer,sign*(e-28));
    for(const e of [15,22,29,34,42,49]) dormer(inner,sign*(28-e));
    box(x,base+wingRidge-.075,-39,.22,.16,48,zinc);
    stack(face(x,-39,Math.PI/2),wingRidge,true);
    vents(sign,(wingRidge-eave-lower)/(7.56-run));
  }
}
