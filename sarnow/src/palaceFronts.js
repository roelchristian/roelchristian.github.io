import {carveShield} from './sarnRelief.js';
import {centralLift,centralSetback} from './palaceRoofs.js';
import {register,porchCarving} from './exteriorDetail.js';
import {apronDepth,courtGoing,courtRiser,courtDrop,courtFoot,courtLanding,stepFoot} from './palaceThresholds.js';
// Plate XIX. Local coordinates on each central projection are in metres,
// with positive depth towards the court or the parterre respectively.
import {box,quad,tri,ring,tint,surface,TAU} from './mesh.js';
import {palaceLight} from './illumination.js';
import {palette as C} from './palacePalette.js';
import {courtArms,doorFurniture,lanterns} from './palaceOrnament.js';

const {stone,plaster,ivory,oak,iron,slate}=C;
const shade=tint(stone,.75), bronze=0x93622e, brass=0xd9ae65;

// Sweep a stone moulding, or the glazing bars, around a round or oval light.
// A profile is a sequence of [radial offset, projection, finish].
function light(p,x,y,w,h,profile,half=false,fill=null) {
  const n=w<.07?10:w<.19?18:half?24:w<.5?16:32;
  const at=(i,r,d)=>{
    const a=i*(half?Math.PI:TAU)/n;
    return p(x+(w+r)*Math.cos(a),y+(h+r)*Math.sin(a),d);
  };
  for(let i=0;i<n;i++) {
    if(fill!==null) {
      const [r,d]=profile[0];
      tri(p(x,y,d),at(i,r,d),at(i+1,r,d),fill);
    }
    for(let j=1;j<profile.length;j++) {
      const [r,t]=profile[j-1],[s,u,col]=profile[j];
      quad(at(i,r,t),at(i+1,r,t),at(i+1,s,u),at(i,s,u),col);
    }
  }
}

function spokes(p,y,w,h,t,count,half) {
  surface(15,half?palaceLight(0,-24,false):0);
  light(p,0,y,w,h,[[0,t]],half,C.glass);
  surface(16);
  const col=half?C.frame:shade;
  for(let i=half?1:0;i<count;i++) {
    const a=i*(half?Math.PI:TAU)/count;
    const c=Math.cos(a),s=Math.sin(a);
    const at=(r,k)=>p(w*c*r-k*s,y+h*s*r+k*c,t+.024);
    quad(at(.06,-.018),at(1,-.018),at(1,.018),at(.06,.018),col);
  }
  light(p,0,y,.11,.11,[[0,t+.036],[.035,t+.05,col]],half,bronze);
}

// Turned stoneware, its bed, neck, bowl, cover and knop.
function urn({p,block},u,v,k=1) {
  block(u,v,-.04,.72*k,.16*k,.73*k,ivory);
  const profile=[[.16,.3],[.22,.27],[.33,.15],[.43,.15],[.49,.24],
    [.53,.23],[.68,.34],[.97,.41],[1,.47],[1.09,.46],
    [1.12,.38],[1.26,.14],[1.31,.08],[1.4,.14],[1.53,.012]];
  for(let i=1;i<profile.length;i++) {
    const [y,r]=profile[i-1],[top,end]=profile[i];
    ring(...p(u,v+k*y,-.04),r*k,(top-y)*k,end*k,i%3?ivory:stone,10,1,i===profile.length-1);
  }
}

// Low relief follows the fall of the lake pediment. The garlands hang
// from two ribbon knots, leaving the central shield unobstructed.
function lakeCarving(p) {
  const leaf=(x,y,dx,dy,w,z)=>{
    const m=w/Math.hypot(dx,dy),a=p(x,y,z),b=p(x+dx,y+dy,z+.021);
    const ridge=p(x+.52*dx,y+.52*dy,z+.102);
    for(const s of [-1,1]) {
      const edge=p(x+.45*dx+s*m*dy,y+.45*dy-s*m*dx,z+.027);
      tri(a,edge,ridge,s>0?stone:ivory);
      tri(edge,b,ridge,s>0?shade:stone);
    }
  };
  for(const s of [-1,1]) {
    const path=(t,k,z)=>p(s*(1.22+5.7*t),13.83-.79*t-.72*Math.sin(t*Math.PI)+k,z);
    for(let j=0;j<20;j++) {
      const a=j/20,b=(j+1)/20;
      quad(path(a,-.123,.152),path(b,-.123,.152),path(b,.026,.228),path(a,.026,.228),shade);
      quad(path(a,.026,.228),path(b,.026,.228),path(b,.135,.158),path(a,.135,.158),ivory);
      const t=(a+b)*.5,dh=-.79-2.26*Math.cos(t*Math.PI);
      for(const r of [-1,1])
        leaf(s*(1.22+5.7*t),13.83-.79*t-.72*Math.sin(t*Math.PI),
          s*(.366-.043*r*dh),.064*dh+r*.215,.103,.196);
    }
    for(const k of [-1,1]) {
      leaf(6.92*s,13.04,k*.36,.205,.117,.183);
      leaf(6.92*s,13.04,k*.19,-.54,.094,.18);
    }
  }
}

function pediment(f,court) {
  const {p,block}=f;
  // A broader segmental crown on the court, a lower ogee over the Saloon.
  // The shoulder pads sit on the five-bay break, clear of the dormers.
  const half=9.54, foot=11.8, toe=11.86;
  const points=court?[
    [0,17.15],[.78,17.12],[1.54,17.01],[2.29,16.84],[3.02,16.64],
    [3.51,16.56],[3.74,16.39],[3.88,16.05],[4.09,15.29],[4.42,14.64],
    [4.9,14.18],[5.48,13.87],[6.26,13.65],[6.96,13.54],[7.55,13.33],
    [8.06,12.99],[8.46,12.56],[8.78,12.05],[9.02,toe],[half,toe]
  ]:[
    [0,17.06],[.7,17.01],[1.45,16.86],[2.18,16.61],[2.9,16.23],
    [3.6,16.08],[4.15,15.83],[4.59,15.45],[4.92,15.02],
    [5.23,14.47],[5.61,14.01],[6.09,13.68],[6.72,13.41],
    [7.47,13.19],[8.13,12.92],[8.64,12.56],[9.04,toe],[half,toe]
  ];
  // A folded cover runs just under the stepped roof. Its underside is
  // kept outside the front wall of the enclosed walk below the lintel.
  const flashing=y=>.44-.35-centralSetback(y+.53-foot,court)-.24;
  // Project the bed moulding beneath the relief, above the attic frieze.
  block(0,foot-.16,.14,2*half+.34,.16,.49,ivory);
  const trim=[[foot,.14],[0,.14,plaster],[0,.29,shade],[.085,.32,ivory],
    [.14,.25,stone],[.29,.32,stone],[.35,.48,shade],[.49,.51,ivory],
    [.53,.53,slate]];
  for(const s of [-1,1]) {
    for(let i=1;i<points.length;i++) {
      const [a,ya]=points[i-1],[b,yb]=points[i];
      const at=(x,y,j)=>p(s*x,(j?y:0)+trim[j][0],trim[j][1]);
      for(let j=1;j<trim.length;j++)
        quad(at(a,ya,j-1),at(b,yb,j-1),at(b,yb,j),at(a,ya,j),trim[j][2]);
      surface(11);
      quad(p(s*a,ya+.53,.53),p(s*b,yb+.53,.53),
           p(s*b,yb+.53,flashing(yb)),p(s*a,ya+.53,flashing(ya)),slate);
      surface(16);
    }
    const e=toe,x=s*half;
    quad(p(x,foot,.14),p(x,e,.14),p(x,e,flashing(e)),p(x,foot,flashing(e)),plaster);
    for(let j=3;j<trim.length;j++) {
      const [a,d]=trim[j-1],[b,t,c]=trim[j];
      quad(p(x,e+a,d),p(x,e+b,t),p(x,e+b,flashing(e)),p(x,e+a,flashing(e)),c);
    }
    // A level stone pad seats the urn on the falling cornice.
    const seat=9.22;
    block(s*seat,foot+.47,-.04,.92,.57,.94,stone);
    block(s*seat,foot+1.04,-.04,1.04,.12,1.04,ivory);
    urn(f,s*seat,foot+1.16,court?1.18:1.06);
    if(court) {
      // Dentils follow the arc and cove, with an inset in the shadow band.
      register(p(s*5,14.34,.24),6,()=>{
        surface(16);
        let next=.23;
        for(let j=1;j<points.length;j++) {
          const [x,y]=points[j-1],[u,v]=points[j],len=Math.hypot(u-x,v-y);
          const q=(t,h,d)=>p(s*(x+(u-x)*t/len),y+(v-y)*t/len+h,d);
          for(;next<len;next+=.365) {
            if(y+(v-y)*next/len<foot+.19) continue;
            const l=next-.083,r=next+.083;
            quad(q(l,-.15,.25),q(r,-.15,.25),q(r,-.018,.25),q(l,-.018,.25),ivory);
            quad(q(l,-.15,.145),q(r,-.15,.145),q(r,-.15,.25),q(l,-.15,.25),shade);
          }
          next-=len;
        }
      });
      light(p,s*2.84*1.105,14.65+(13.64-14.32)*1.105,.80,.44,[[0,.15],[0,.27,shade],
        [.086,.31,ivory],[.133,.22,stone],[.158,.14,shade]]);
    } else {
      // Paired volutes below the shoulders of the garden gable.
      const u=s*4.28,v=14.74;
      light(p,u,v,.423,.423,[[0,.54],[0,.14,stone]],false,shade);
      register(p(u,v,.4),1,()=>{
        surface(16);
        const curl=(i,r,d)=>{
          const a=i*TAU*1.38/32-Math.PI*.5,R=.432-i*.0108+r;
          return p(u+s*R*Math.cos(a),v+R*Math.sin(a),d);
        };
        for(let i=0;i<32;i++) {
          quad(curl(i,-.08,.61),curl(i+1,-.08,.61),curl(i+1,.08,.61),curl(i,.08,.61),ivory);
          for(const r of [-.08,.08])
            quad(curl(i,r,.61),curl(i+1,r,.61),curl(i+1,r,.15),curl(i,r,.15),stone);
        }
      });
    }
  }
  // Keep the skyline between the two vases clear for the central lantern.
  if(court) courtArms((x,y,z)=>p(1.105*x,14.65+1.105*(y-14.32),z),light);
  else {
    // The lake carries the same family device in unpainted limestone.
    carveShield((x,y,z)=>p(.00248*x,14.30+.00248*y,.14+.00174*z));
    lakeCarving((x,y,z)=>p(.98*x,y+.08,z));
  }
}

// One half of the oak pair, in hinge coordinates. The back of the
// panel and both sets of ironmongery travel with the same leaf.
export function courtLeaf(span) {
  const k=span/1.525,u=.76;
  const p=(x,y,z)=>[span-x*k,y,.74*(z-.15)];
  const block=(x,y,z,w,h,d,c)=>box(...p(x,y,z),w*k,h,d*.74,c);
  surface(17);
  block(.7625,.054,.092,1.521,3.513,.15,0x301e15);
  // Three recessed panels, with bevels on all four sides.
  surface(17);
  block(u,.05,.174,1.482,3.53,.054,oak);
  for(const [y,h] of [[.22,.69],[1.17,.69],[2.12,1.32]]) {
    const corners=(inset,t)=>[[-1,0],[1,0],[1,1],[-1,1]].map(([a,b])=>
      p(u+a*(.57-inset),y+h*b+(1-2*b)*inset,t));
    let inner=corners(0,.201);
    for(const [inset,t,col] of [[.036,.236,0x43291a],[.068,.241,0x906447],
        [.095,.209,0x301e16],[.158,.23,0x573420]]) {
      const outer=inner;
      inner=corners(inset,t);
      for(let i=0;i<4;i++) {
        const j=(i+1)%4;
        quad(outer[i],outer[j],inner[j],inner[i],col);
      }
    }
    const rubbed=tint(oak,y===1.17?1.095:.96);
    tri(inner[0],inner[1],inner[2],rubbed,tint(rubbed,.953),tint(oak,.915));
    tri(inner[0],inner[2],inner[3],rubbed,tint(oak,.915),tint(oak,.89));
  }
  surface(18);
  for(const [x,b,d,h,col] of [[.103,.24,.066,.21,bronze],[.143,.303,.14,.04,brass]])
    block(x,1.05-h/2,b,.062,h,d,col);
  ring(...p(.143,.999,.373),.05,.065,.069,0x8b683e,10,1,false);
  ring(...p(.143,1.064,.373),.069,.044,.026,brass,10);
  doorFurniture({p,block},light);
  surface(17);
  block(u,.05,.006,1.48,3.5,.04,oak);
  for(const [y,h] of [[.22,.69],[1.17,.69],[2.12,1.32]]) {
    block(u,y,-.022,1.14,h,.03,0x49291b);
    block(u,y+.052,-.044,1.03,h-.104,.026,0x895737);
  }
  surface(18);
  block(.129,.96,-.068,.09,.24,.08,bronze);
  block(.203,1.10,-.13,.238,.045,.066,brass);
}

function door({p,block}) {
  const spring=3.65,w=1.525,rise=1.20;
  for(const s of [-1,1]) {
    // The moulded stone opening is wider than the lined passage.
    surface(17);
    block(s*1.375,0,.087,.30,3.566,.19,oak);
    block(s*1.388,.02,.198,.178,3.54,.04,0x43291a);
    block(s*1.388,.09,.223,.129,3.40,.022,0x795035);
    surface(16);
    block(s*(w+.055),0,.158,.11,3.65,.29,C.recess);
    block(s*(w+.205),0,.226,.19,3.65,.28,stone);
    block(s*(w+.164),0,.331,.061,3.65,.123,ivory);
    block(s*(w+.209),3.54,.25,.298,.11,.355,ivory);
  }
  block(0,3.566,.187,3.1,.084,.19,oak);
  spokes(p,spring,w,rise,.176,12,true);
  light(p,0,spring,w,rise,[[0,.177],[0,.235,C.recess],[.057,.25,C.frame],
    [.106,.35,shade],[.205,.37,ivory],[.25,.30,stone],[.31,.34,ivory],[.32,.019,stone]],true);
  light(p,0,spring,w*.56,rise*.56,[[0,.212],[.037,.215,C.frame]],true);
  block(0,spring-.024,.201,3.19,.056,.104,C.frame);
  const key=(s,k,t)=>p(s*(.115+k*.108),4.79+k*.45,t);
  for(const s of [-1,1])
    quad(key(s,0,.15),key(s,1,.15),key(s,1,.514),key(s,0,.453),shade);
  quad(key(-1,0,.453),key(1,0,.453),key(1,1,.514),key(-1,1,.514),ivory);
  quad(key(-1,0,.453),key(1,0,.453),key(1,0,.15),key(-1,0,.15),stone);
}

function porch({p,block}) {
  // Cantilever the balcony over the original supports. The carved bead
  // course follows its new fascia, the column collars stay on their axes.
  const extension=.66,front=1.996+extension;
  porchCarving((x,y,d)=>p(x,y,d>1.5?d+extension:d));
  // Keep the paired columns within the two piers used by the walk model.
  for(const s of [-1,1]) for(const x of [2.025,2.66]) {
    const u=x*s;
    for(const [y,h,w,col] of [[0,.17,.66,stone],[.17,.71,.561,ivory],[.88,.08,.621,stone],[.96,.78,.529,ivory],
      [1.74,.076,.587,stone],[1.816,.084,.62,ivory],[5.108,.092,.55,stone],
      [5.20,.102,.611,ivory],[5.302,.119,.63,stone]])
      block(u,y,1,w,h,w,col);
    for(const [y,h,r,end,col] of [[1.9,.051,.28,.29,stone],[1.951,.073,.29,.229,ivory],
      [2.024,.051,.224,.235,stone],[2.075,2.76,.235,.194,ivory],
      [4.835,.061,.225,.226,stone],[4.896,.081,.204,.2,ivory],
      [4.977,.131,.2,.274,stone]])
      ring(...p(u,y,1),r,h,end,col,16);
  }

  for(const [y,h,w,d,col] of [[5.42,.107,6.12,1.85,stone],[5.527,.064,6.21,1.89,ivory],
      [5.591,.172,6.27,1.94,stone],[5.763,.05,6.36,2,shade],
      [5.813,.081,6.48,2.083,ivory],[5.894,.076,6.54,2.113,stone]])
    block(0,y,(d+extension)*.5-.017,w,h,d+extension+.034,col);
  for(const side of [-1,1]) {
    const a=(r,y,t)=>p(side*2.66+r,y,t);
    for(const r of [-.16,.16])
      quad(a(r,5.09,1.23),a(r,5.36,2.28),a(r,5.42,2.28),a(r,5.42,1.23),stone);
    quad(a(-.16,5.09,1.23),a(.16,5.09,1.23),a(.16,5.36,2.28),a(-.16,5.36,2.28),shade);
    block(side*2.66,5.36,2.28,.36,.06,.13,ivory);
  }

  // The nine oval panels return to the wall on either side of the balcony.
  function railing(back,n) {
    const span=back?1.83+extension:6.18;
    const at=(x,y,t)=>back?p(back*(3.09+t),y,front-x):p(x-3.09,y,front+t);
    const bar=(x,y,w,h,d,c)=>back?block(back*3.09,y,front-x,d,h,w,c):
      block(x-3.09,y,front,w,h,d,c);
    for(const [y,h,d] of [[6.081,.04,.045],[6.939,.039,.054],[7.073,.066,.099]])
      bar(span/2,y,span,h,d,iron);
    for(let i=0;i<=n;i++) {
      const x=i*span/n,post=i%3===0;
      const b=post?.089:.037;
      if(!back || i>0) {
        bar(x,post?5.97:6.106,b,post?1.173:.97,b,iron);
        for(const y of [6.057,6.914,7.026]) bar(x,y,b+.032,.074,b+.032,post?iron:0x665843);
      }
      if(i===n) continue;
      const mid=x+span/(2*n);
      light(at,mid,6.522,.235,.389,[[0,-.015],[0,.014,iron],
        [.033,.014,iron],[.033,-.015,iron]],false);
      bar(mid,6.104,.026,.972,.029,iron);
      const a=at(mid,6.432,.026),b0=at(mid,6.61,.026),c=at(mid,6.522,.065);
      for(const sign of [-1,1]) {
        const end=at(mid+sign*.068,6.522,.021);
        tri(a,c,end,bronze);tri(b0,c,end,brass);
      }
    }
  }
  register(p(0,6.52,front),3.4,()=>{
    surface(18);
    // Mirrored S-scrolls with gilded tips on the court side only.
    for(let i=-4;i<=4;i++) for(const s of [-1,1]) {
      const point=(j,t)=>{
        const a=j*.54,r=.113-j*.006+t;
        return p(i*6.18/9+s*(.108+r*Math.cos(a)),6.52+s*(.133+r*Math.sin(a)),front+.036);
      };
      for(let j=0;j<14;j++)
        quad(point(j,-.013),point(j,.013),point(j+1,.013),point(j+1,-.013),j<12?iron:brass);
    }
  });
  railing(0,9);
  for(const s of [-1,1]) railing(s,4);
}

function paving({p,block}) {
  // Broad limestone flags, staggered joints and a narrow border between
  // the two carriage posts. Bed the flags into the crown of the gravel.
  surface(16);
  // The lower flags are flush with the set-down. Keep the landing
  // level with the hall, including the paired column plinths.
  function flags(start,end,top,rows) {
    const edge=.24,span=6.36-2*edge,depth=(end-start)/rows;
    block(0,-courtDrop-.14,(start+end)/2,6.34,top+courtDrop+.06,end-start,C.plinth);
    for(let i=0;i<rows;i++) {
      const n=i%2?5:4;
      for(let j=0;j<n;j++)
        block((j-(n-1)*.5)*span/n,top-.084,start+(i+.5)*depth,span/n-.007,.084,depth-.007,
          tint(stone,[.933,.971,.95,1][(j+i)%4]));
    }
    for(const side of [-1,1])
      block(side*(3.18-edge/2),top-.084,(start+end)/2,edge-.008,.084,end-start,C.plinth);
  }
  const sill=.044;
  // The iron bar stands beside the inner edge of the northern post.
  surface(18);
  for(const x of [-3.06,-2.68]){
    block(x,sill-courtDrop,2.49,.095,.024,.158,iron);
    block(x,sill-courtDrop+.024,2.49,.038,.156,.04,iron);
  }
  block(-2.87,sill-courtDrop+.115,2.49,.39,.052,.018,iron);
  block(-2.87,sill-courtDrop+.167,2.49,.39,.008,.018,0x938975);
  surface(16);
  flags(0,courtLanding-courtGoing,sill,2);
  flags(stepFoot,courtFoot,sill-courtDrop,4);
  for(const side of [-1,1])
    block(side*3.54,-courtDrop-.06,apronDepth-.36,.728,courtDrop+.011,.728,C.plinth);
  // Dress the two risers in shadowed limestone with a projecting lip.
  for(let i=0;i<2;i++) {
    const top=sill-i*courtRiser,front=courtLanding+i*courtGoing;
    const n=4+i,w=6.36/n;
    block(0,-courtDrop-.075,front-courtGoing/2-.014,6.34,top+courtDrop+.013,courtGoing-.028,C.plinth);
    for(let j=0;j<n;j++) {
      const x=(j-(n-1)/2)*w;
      const col=tint(stone,[.982,.948,.97,.955,.991][(i+j)%5]);
      // The polished centre of a tread has a shallow, irregular margin.
      if(Math.abs(x)<1.9) {
        const foot=(k,d)=>p(x+w*k,top+.0015,front-d);
        quad(foot(-.44,.055),foot(.37,.037),foot(.31,.244),foot(-.36,.30),
          tint(col,1.03),tint(col,1.055),col,col);
      }
      block(x,top-courtRiser-.006,front-.024,w-.005,courtRiser-.052,.024,tint(col,.71));
      block(x,top-.066,front-courtGoing/2,w-.004,.066,courtGoing-.003,col);
      block(x,top-.047,front+.004,w-.005,.036,.014,tint(col,1.04));
    }
  }
  for(const s of [-1,1]) {
    const u=s*3.54;
    for(const [y,h,w,col] of [[-.05,.27,.73,C.plinth],[.22,.825,.612,stone],
      [1.045,.08,.68,shade],[1.125,.089,.755,ivory],[1.214,.07,.556,stone]])
      block(u,y,apronDepth-.36,w,h,w,col);
    ring(...p(u,1.284,apronDepth-.36),.192,.068,.146,shade,12);
    for(let i=-4;i<5;i++) {
      const a=i*Math.PI/10,b=a+Math.PI/10;
      ring(...p(u,1.646+.32*Math.sin(a),apronDepth-.36),.32*Math.cos(a),
        .32*(Math.sin(b)-Math.sin(a)),i===4?.017:.32*Math.cos(b),stone,14);
    }
  }
}

export function buildFronts(east,west) {
  const raised=({p,block})=>({p:(x,y,z)=>p(x,y+centralLift,z+.35),
    block:(x,y,z,...args)=>block(x,y+centralLift,z+.35,...args)});
  pediment(raised(east),true);
  pediment(raised(west),false);
  door(east);
  lanterns(east);
  porch(east);
  paving(east);
}
