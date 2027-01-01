import {vents} from './waterworks.js';
import {seams,dormerTrim} from './exteriorDetail.js';
import {palaceFloor as base} from './palaceThresholds.js';
import {box,ring,quad,tri,surface,tint} from './mesh.js';
import {palette as C} from './palacePalette.js';

const eave=11.8, rise=9, depth=11.56;
const wingRise=6.52, wingRun=7.56;
const dark=tint(C.slate,.63), zinc=tint(C.slate,1.19);
const roofPoint=(x,z,h=0)=>[x,base+eave+h,z];

// Folded metal cover, with a narrow return on both edges. The width is
// measured in plan, perpendicular to the ridge or the hip being covered.
function roll(a,b,pitch) {
  const dx=b[0]-a[0], dz=b[2]-a[2], scale=.115/Math.hypot(dx,dz);
  for(const s of [-1,1]) {
    const pt=([x,y,z],k,h)=>[x+dz*scale*s*k,y+h,z-dx*scale*s*k];
    const lip=.035-pitch*.115;
    quad(pt(a,0,.1),pt(b,0,.1),pt(b,1,lip),pt(a,1,lip),zinc);
    quad(pt(a,1,lip),pt(b,1,lip),pt(b,1,lip-.075),pt(a,1,lip-.075),dark);
  }
}

// End the long roof directly on each lower wing ridge. The cut through
// the two main slopes at the wing height fixes the length of the hip.
function mainRoof() {
  const cut=depth*(1-wingRise/rise);
  const apex=s=>roofPoint(s*52,-11,rise);
  const join=(s,t)=>roofPoint(s*55,-11+t*cut,wingRise);
  roll(apex(-1),apex(1),rise/depth);
  for(const s of [-1,1]) {
    seams((u,h,v)=>roofPoint(u,-11+s*(depth-v),h),-55,55,depth,rise,52,wingRise/rise);
    const foot=t=>roofPoint(t*55,-11+s*depth);
    surface(11);
    // Each pitch darkens towards the eaves. The protected roof above
    // the court weathers a little differently from the lake front.
    const lower=tint(C.slate,s>0?.90:.94);
    tri(foot(-1),foot(1),join(1,s),lower,lower,C.slate);
    tri(foot(-1),join(1,s),join(-1,s),lower,C.slate,C.slate);
    quad(join(-1,s),join(1,s),apex(1),apex(-1),C.slate);
    tri(join(s,-1),apex(s),join(s,1),C.slate);
    surface(16);
    for(const t of [-1,1]) roll(apex(s),join(s,t),.57);
  }
}

function wingRoof(x) {
  const corner=(s,t)=>roofPoint(x+s*wingRun,-29.5+t*32.06);
  const ridge=t=>roofPoint(x,-29.5+t*24.5,wingRise);
  roll(ridge(-1),ridge(1),wingRise/wingRun);
  for(const s of [-1,1]) {
    surface(11);
    seams((u,h,v)=>roofPoint(x+s*(wingRun-v),u,h),-61.56,2.56,wingRun,wingRise,24.5);
    seams((u,h,v)=>roofPoint(u,-29.5+s*(32.06-v),h),x-wingRun,x+wingRun,wingRun,wingRise,0);
    quad(corner(s,-1),corner(s,1),ridge(1),ridge(-1),C.slate);
    tri(corner(-1,s),corner(1,s),ridge(s),C.slate);
    surface(16);
    for(const t of [-1,1]) roll(corner(s,t),ridge(t),.61);
  }
}

function gutter({block,p},length) {
  block(0,11.72,.545,length,.105,.145,dark);
  block(0,11.825,.555,length,.04,.18,zinc);
  // Irregular oxidised bands where the folded lengths overlap.
  const n=Math.ceil(length/3);
  for(let i=1;i<n;i++){
    const u=(i/n-.5)*length;
    quad(p(u-.037,11.728,.621),p(u+.037,11.728,.621),
      p(u+.03,11.824,.621),p(u-.03,11.824,.621),i%3?0x535f5a:0x717f76);
  }
}

// Stand the front on the slope and carry each cheek back to the line
// where the little gable roof meets the parent roof.
function dormer({p,panel,block},u,slope) {
  const y=eave+.76, t=.56-.76/slope;
  const pt=(i,h,d=0)=>p(u+i,y+h,t+d);
  const trim=(i,h,d,w,k,depth,c)=>block(u+i,y+h,t+d,w,k,depth,c);
  const strip=(i,h,d,w,k,c)=>panel(u+i,y+h,t+d,w,k,c);
  dormerTrim(pt);
  const toe=-1.82/slope, crown=-2.44/slope;
  const cheek=2.44-.62*.87/1.09, end=-cheek/slope;
  for(const s of [-1,1]) {
    tri(pt(s*.87,0),pt(s*.87,cheek),pt(s*.87,cheek,end),dark);
    quad(pt(s*.87,.04,.035),pt(s*.87,cheek,end+.035),
      pt(s*.87,cheek,end+.16),pt(s*.87,.04,.16),zinc);
    quad(pt(s*1.09,1.82,.26),pt(0,2.44,.26),
      pt(0,2.44,crown),pt(s*1.09,1.82,toe),C.slate);
    quad(pt(s*1.09,1.82,.26),pt(0,2.44,.26),
      pt(0,2.34,.26),pt(s*1.09,1.72,.26),dark);
    quad(pt(s*1.09,1.82,.26),pt(s*1.09,1.82,toe),
      pt(s*1.09,1.72,toe),pt(s*1.09,1.72,.26),dark);
    quad(pt(s*1.01,1.72,.19),pt(0,2.31,.19),
      pt(0,2.21,.19),pt(s*1.01,1.62,.19),C.ivory);
    trim(s*.75,.06,.055,.225,1.62,.17,C.stone);
    strip(s*.66,.09,.154,.095,1.53,C.ivory);
  }
  tri(pt(-1.09,1.82),pt(1.09,1.82),pt(0,2.44),C.plaster);
  strip(0,1.71,0,1.74,.11,C.plaster);
  trim(0,1.59,.06,1.98,.14,.32,C.ivory);
  trim(0,.01,.045,1.91,.13,.31,C.stone);
  quad(pt(-.96,.028,.2),pt(.96,.028,.2),
    pt(.96,-.35,.38/slope),pt(-.96,-.35,.38/slope),dark);
  strip(0,.14,0,1.31,1.45,C.recess);
  surface(15);
  strip(0,.205,.034,1.12,1.31,C.glass);
  surface(16);
  for(const i of [-1,0,1]) strip(i*.565,.16,.079,.059,1.4,C.frame);
  for(let j=0;j<=3;j++) strip(0,.18+j*.44,.083,1.17,.048,C.frame);
}

function stack(f,wing=false) {
  // Plate XX shows the two shorter service stacks across the wing ridges.
  const {p,block}=f;
  const ridge=eave+(wing?wingRise:rise);
  const scale=wing ? .81 : 1, pitch=wing?wingRise/wingRun:rise/depth;
  const shaft=wing ? .77 : 1.62;
  const cap=ridge+shaft;
  block(0,ridge-.77,0,1.52*scale,.77+.24*scale,1.42*scale,dark);
  block(0,ridge+.24*scale,0,1.39*scale,shaft-.24*scale,1.29*scale,C.stone);
  for(const [h,w,d,k,c] of [
    [0,1.49,1.39,.09,C.ivory],[.09,1.59,1.49,.13,C.stone],
    [.22,1.69,1.59,.09,C.ivory],[.31,1.74,1.64,.15,dark]
  ]) block(0,cap+h*scale,0,w*scale,k*scale,d*scale,c);
  for(const s of [-1,1]) {
    const apron=(i,t)=>p(i*.86*scale,ridge+.035-t*pitch*scale,s*t*scale);
    quad(apron(-1,.65),apron(1,.65),apron(1,1),apron(-1,1),zinc);
  }
  for(const i of [-.48,0,.48]) {
    ring(...p(i*scale,cap+.46*scale,0),.16*scale,.45*scale,.14*scale,dark,8);
    ring(...p(i*scale,cap+.91*scale,0),.19*scale,.12*scale,.19*scale,C.iron,8);
  }
}

export function buildRoofs(face) {
  mainRoof();
  for(const sign of [-1,1]) {
    const x=sign*55, pitch=wingRise/wingRun;
    wingRoof(x);
    vents(sign,pitch);
    const outer=face(sign*62,-29.5,-sign*Math.PI/2);
    gutter(outer,64.1);
    gutter(face(sign*48,-41.5,sign*Math.PI/2),40.1);
    for(const e of [-4.5,2.8,11,19.2,26.5,34,42]) dormer(outer,sign*(e-18.5),pitch);
    for(const front of [-1,1]) {
      const angle=front>0?0:Math.PI;
      const end=face(x,-29.5+front*31.5,angle);
      gutter(end,15.12);
      dormer(end,0,pitch);
      const row=face(sign*30.5,-11+front*11,angle);
      gutter(row,35);
      for(const s of [15,21,26,31,38,45]) dormer(row,sign*front*(s-30.5),rise/depth);
    }
    stack(face(x,-31,Math.PI/2),true);
    for(const u of [12,24,40]) stack(face(sign*u,-11,0));
  }
}
