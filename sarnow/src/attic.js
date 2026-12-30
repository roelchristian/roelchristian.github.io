import {palaceFloor} from './palaceThresholds.js';
import {box,ring,quad,tri,surface,tint} from './mesh.js';
import {atticPlan,fittings} from './atticPlan.js';
import {atticRise} from './backStairPlan.js';
import {stairWells} from './palaceStairs.js';

const plaster=0xd8d0b8,wood=0x805435,oak=0x664329,pine=0xb18458,iron=0x423a30,
  linen=0xf0ead6,brass=0xc19452,blue=0x657d83,beam=0x543926;
const H=2.74;
const P=(e,s,h)=>[s,palaceFloor+atticRise+h,-11-e];
const B=(e,s,h,w,d,k,c)=>box(...P(e,s,h),d,k,w,c);
const use=t=>surface(t,3);

// The long boards have staggered butts. Keep the seams quiet down the passage.
export const atticFloorGLSL=`
  vec2 q=abs(pos.x)>34.?pos.zx:pos.xz;
  q/=vec2(4.2,.205);
  q.x+=.32*mod(floor(q.y),3.);
  vec2 edge=abs(fract(q)-.5);
  float fade=1.-smoothstep(.08,.62,fwidth(q.y));
  float joint=max(smoothstep(.474,.5,edge.y),smoothstep(.498,.5,edge.x));
  base+=vec3(1.,.78,.57)*(.08*(noise(floor(q)+.5)-.5)+fade*(
    .14*(noise(q*vec2(3.,17.))-.5)-.26*joint)+.035*tex);
`;

function plane(l,t,r,b,h,c) {
  quad(P(l,t,h),P(r,t,h),P(r,b,h),P(l,b,h),c);
}

// Keep consecutive batches close together for the palace visibility pass.
const nearby=([e,s],[x,z])=>Math.floor(s/5)-Math.floor(z/5)||e-x;
const partitions=[...atticPlan.walls].sort(nearby);
const doors=[...atticPlan.openings].sort(nearby);
const lights=[...atticPlan.windows].sort(nearby);
const contents=[...fittings].sort(([,e,s],[,x,z])=>nearby([e,s],[x,z]));

function shell() {
  use(121);
  plane(-12,-10,13,10,0,0x89674c);
  for(const sign of [-1,1]) plane(-9,sign*10,10,sign*28,0,0xa27a53);
  for(const [a,b,c,d] of stairWells.slice(1,3)) {
    const t=b>0?28:-42, u=d>0?42:-28;
    for(const r of [[-12,t,34,b],[-12,d,34,u],[-12,b,a,d],[c,b,34,d]])
      plane(...r,0,0x9a7656);
  }
  use(0);
  for(const r of [-1,1]) {
    plane(-9,10*r,10,28*r,H,plaster);
    plane(-12,28*r,34,42*r,H,plaster);
  }
  plane(-1.23,-10,1.23,10,H,plaster);
  for(const [l,t,r,b] of partitions) {
    const w=r-l,d=b-t,e=(r+l)/2,s=(b+t)/2;
    // The collision boundary at the sill stays solid under the opening.
    const pane=lights.find(([x,y,side,width])=>{
      const edge=side==='N'||side==='S';
      return Math.abs((edge?w:d)-width)<.001 && Math.abs((edge?d:w)-atticPlan.thickness)<.001 &&
        Math.abs((edge?e-x:s-y))<.001 && Math.abs((edge?s-y:e-x))<.46;
    });
    if(pane) {
      use(0);
      B(e,s,0,w,d,1.04,plaster);
      B(e,s,2.39,w,d,H-2.39,plaster);
      continue;
    }
    const verge=Math.abs(s)<.01 && Math.abs(e)>9;
    const height=verge?1.99:H+.035;
    use(0);
    B(e,s,0,w,d,height,verge?oak:plaster);
    // Plaster follows the last stretch of the rafters between dormers.
    // The recess itself keeps its full headroom.
    if(Math.abs(s)>10 && Math.abs(s)<28 && (l===-9||r===10) && w>2.4) {
      const x=e<0?r:l, y=x+(e<0?.81:-.81);
      quad(P(x,t,2.23),P(x,b,2.23),P(y,b,H),P(y,t,H),0xcac3ac);
      for(const z of [t,b]) tri(P(x,z,2.23),P(x,z,H),P(y,z,H),0xc3bda8);
    }
    use(61);
    B(e,s,0,w+.046,d+.046,.133,oak);
    if(!verge) B(e,s,H-.124,w+.062,d+.062,.124,wood);
  }
  for(let s=-30;s<=30;s+=4) B(0,s,H-.16,2.3,.151,.16,wood);
  for(const [e,s,axis,w,d] of doors) {
    const block=(u,y,a,h,b,c)=>axis==='E'?B(e+u,s,y,a,b,h,c):B(e,s+u,y,b,a,h,c);
    use(0);
    block(0,2.13,w,H-2.13,d,plaster);
    use(61);
    block(0,2.09,w+.21,.115,d+.09,wood);
    block(0,0,w,.016,d+.16,pine);
    for(const k of [-1,1]) {
      block(k*(w/2+.044),0,.101,2.09,d+.091,oak);
      block(k*(w/2+.019),0,.048,2.09,d+.114,pine);
      if(w>1.6) {
        // Leaves of the two cross-passage doors, folded against the returns.
        const x=k*.99,z=s+Math.sign(s)*.57;
        B(x,z,.03,.059,.86,2.05,oak);
        for(const y of [.17,1.01]) B(k*.955,z,y,.025,.64,y<1?.67:.9,wood);
        const direction=Math.sign(s);
        for(const y of [.2,1.04]) {
          B(k*.941,z,y,.009,.58,y<1?.61:.84,pine);
          B(k*.935,z,y+.023,.006,.534,y<1?.564:.794,oak);
        }
        use(0);
        for(const y of [.32,1.71]) {
          B(k*.928,z-direction*.215,y,.012,.405,.039,iron);
          for(const u of [.05,.24,.369]) B(k*.919,z-direction*u,y+.012,.009,.014,.014,brass);
        }
        B(k*.95,z+direction*.35,.865,.027,.052,.205,iron);
        B(k*.912,z+direction*.35,.961,.084,.035,.035,iron);
        B(k*.868,z+direction*.30,.961,.035,.14,.033,brass);
        use(61);
      }
    }
  }
}

function dormer([e,s,side,w]) {
  const de=side==='W'?1:side==='E'?-1:0,ds=side==='N'?1:side==='S'?-1:0;
  const block=(u,h,t,a,b,d,c)=>B(e+de*t+ds*u,s+ds*t+de*u,h,de?d:a,de?a:d,b,c);
  const face=atticPlan.thickness;
  use(61);
  block(0,.936,face+.129,w+.12,.105,.29,pine);
  block(0,2.39,face+.075,w,.114,.17,wood);
  // The narrow loft lights keep their two-by-three pattern on both faces.
  for(const t of [face+.08,face-.115]) {
    for(const k of [-1,0,1]) block(k*(w/2-.041),1.04,t,k?.087:.056,1.35,.103,plaster);
    for(let i=0;i<4;i++) block(0,1.04+i*.44,t,w,.036,.082,plaster);
  }
  block(.024,1.62,face+.15,.044,.152,.04,iron);
  const depth=de?(Math.abs(s)>28?(de>0?2.67:2.62):(de>0?2.46:2.56)):e===11?.58:2.48;
  block(0,2.48,depth,w+.15,.26,.139,wood);
  for(const k of [-1,1]) block(k*(w/2+.026),0,depth,.086,2.48,.105,oak);
}

// Exposed collar trusses over the saloon and the open court loft.
// Each bent spans the passage above its plastered ceiling.
function roof() {
  const ridge=.5, top=8.96, toe=1.85, run=10.5;
  function timber(a,y,b,h,s,w,d,c) {
    const end=(e,z)=>[P(e,s-w/2,z),P(e,s+w/2,z),P(e,s+w/2,z+d),P(e,s-w/2,z+d)];
    const p=end(a,y),q=end(b,h);
    for(let i=0;i<4;i++) quad(p[i],p[(i+1)%4],q[(i+1)%4],q[i],c);
    quad(...p,c); quad(...q,c);
  }
  use(61);
  for(const r of [-1,1]) {
    const edge=ridge+r*run;
    quad(P(edge,-10,toe),P(edge,10,toe),P(ridge,10,top),P(ridge,-10,top),0x76563d);
    tri(P(-10,10*r,toe),P(11,10*r,toe),P(ridge,10*r,top),0x967857);
    for(let j=1;j<20;j++) timber(edge,toe-.17,ridge,top-.17,j-10,.104,.195,wood);
    for(const x of [3.1,6.95]) B(ridge+r*x,0,top-(top-toe)*x/run-.47,.24,20,.31,beam);
  }
  for(const s of [-8,-4,4,8]) {
    B(.5,s,2.81,17.96,.34,.35,beam);
    for(const k of [-1,1]) timber(.5+k*9.98,1.6,.5+k*8.18,2.82,s,.23,.24,beam);
    B(.5,s,5.99,7.8,.26,.27,wood);
    for(const k of [-1,1]) {
      const x=.5+k*2.9;
      timber(.5+k*9,2.28,.5,8.67,s,.31,.34,beam);
      timber(x,4.43,x-k*1.67,6.01,s,.18,.24,oak);
      B(x,s,3.16,.25,.23,2.83,beam);
      B(x,s,3.28,.27,.26,.114,iron);
    }
  }
}

function furnish([kind,e,s,w,d,k],index) {
  const block=(x,z,y,a,b,c,col)=>B(e+x,s+z,y,a,b,c,col);
  const turn=(x,z,y,r,h,t,c)=>ring(...P(e+x,s+z,y),r,h,t,c,9);
  const colour=tint(wood,.88+.065*(index%5));
  use(61);
  if(kind==='flue') {
    use(0);
    block(0,0,0,w,d,H,0xb8aa8d);
    block(0,0,.05,w+.04,d+.04,.21,0x83735e);
    block(0,0,H-.22,w+.082,d+.082,.17,0xc6bda5);
    const face=e<0?1:-1;
    block(face*w/2,0,.45,.046,.34,.4,iron);
    block(face*(w/2+.03),0,.483,.021,.284,.33,0x665b4e);
    block(face*(w/2+.06),.095,.63,.055,.037,.054,iron);
  } else if(kind==='post') {
    block(0,0,0,w,d,Math.abs(e)>9?2.11:2.84,beam);
    for(const h of [.15,1.91]) block(0,0,h,w+.036,d+.036,.096,iron);
  } else if(kind==='bed') {
    const quilt=[0x865c4a,blue,0x798465,0x987446,0x786360][index%5];
    block(0,0,.293,w,d,.14,colour);
    for(const z of [-1,1]) {
      const y=z===k?.96:.68;
      for(const x of [-1,1]) block(x*(w/2-.04),z*(d/2-.04),0,.083,.084,y,iron);
      block(0,z*(d/2-.04),.432,w-.083,.05,y-.487,colour);
    }
    use(0);
    block(0,0,.435,w-.03,d-.17,.14,linen);
    block(0,k*.636,.575,w-.17,.39,.111,0xe7d9bf);
    block(0,-k*.219,.576,w,.447+d*.45,.062,quilt);
    block(0,-k*.219,.447,w+.045,.447+d*.45,.159,quilt);
    block(0,k*.363,.634,w+.016,.163,.028,linen);
    for(const z of [.48,.55]) block(0,-z*k,.638,w,.027,.006,linen);
  } else if(kind==='press') {
    const along=w>d, width=Math.max(w,d), depth=Math.min(w,d), count=Math.round(width/.58);
    const panel=(u,t,h,a,b,c,col)=>along?block(u,t*k,h,a,b,c,col):block(t*k,u,h,b,a,c,col);
    panel(0,0,.063,width,depth,1.96,oak);
    for(const h of [0,2.023]) panel(0,0,h,width+.05,depth+.072,.088,colour);
    for(let i=0;i<count;i++) {
      const a=width/count, u=(i+.5)*a-width/2;
      panel(u,depth/2,.152,a-.019,.058,1.817,colour);
      panel(u,depth/2+.031,.302,a-.16,.016,1.517,tint(colour,.83));
      panel(u+a*(i%2?-.39:.39),depth/2+.065,1.02,.043,.077,.064,brass);
    }
  } else if(kind==='trunk'||kind==='chest') {
    const leather=kind==='trunk';
    block(0,0,0,w,d,.54,leather?(index%2?0x563c32:0x3d4b43):wood);
    block(0,0,.54,w+.02,d+.02,.094,leather?oak:pine);
    for(const x of [-w*.34,w*.34]) block(x,0,.01,.052,d+.042,.649,leather?wood:iron);
    block(0,d/2,.423,.116,.046,.189,brass);
    if(leather) block(-.17,d/2,.244,.194,.025,.102,plaster);
  } else if(kind==='airer') {
    for(const x of [-1,1]) {
      for(const z of [-1,1]) block(x*1.026,z*.35,0,.06,.06,1.87,pine);
      block(x*1.026,0,1.87,.08,.81,.066,wood);
    }
    for(const j of [-1,0,1]) {
      block(0,.285*j,1.8,2.14,.052,.061,pine);
      const h=.27+(j+1)*.188;
      use(0);
      block(.074*j,j*.285,h,1.69,.069,1.887-h,linen);
      for(const v of [.037,.08]) block(.074*j,j*.285,h+v,1.69,.075,.018,blue);
      use(61);
    }
  } else if(kind==='basins') {
    block(0,0,.065,w-.08,d-.06,.736,colour);
    block(0,0,.801,w,d,.065,plaster);
    use(0);
    for(const x of [-.51,.51]) {
      turn(x,0,.866,.142,.167,.261,linen);
      turn(x,0,1.031,.238,.005,.237,0xa1b5b0);
      turn(x+.289,-k*.17,.866,.083,.217,.131,linen);
      turn(x+.289,-k*.17,1.083,.131,.121,.073,linen);
    }
  } else if(kind==='closet') {
    block(0,0,0,w,d,.42,wood);
    block(0,0,.42,w+.016,d+.023,.045,pine);
    turn(0,0,.465,.224,.042,.217,oak);
    turn(0,0,.507,.162,.005,.162,iron);
  }
}

// A row of pegs and folded house linen in each little recess opposite
// the washroom. The towels hang clear of the door swing.
function linenShelf(r) {
  use(61);
  B(-3.16,32.38*r,1.66,.078,3.16,.15,wood);
  B(-3.06,32.38*r,1.81,.32,3.16,.055,pine);
  for(let i=0;i<6;i++) {
    const s=r*(31.1+i*.5);
    B(-3.063,s,1.715,.176,.039,.039,iron);
    const cloth=i%2?linen:0xb0b8af;
    if(i!==1&&i!==4) {
      const y=.66+.15*(i%3);
      B(-3.042,s,y,.063,.36,1.73-y,cloth);
      B(-3.042,s,y+.044,.069,.36,.017,blue);
    }
    if(i<3) B(-3.065,s,1.87,.28,.45,.09*(i+1),cloth);
  }
}

function lamp(e,s) {
  use(0);
  B(e,s,2.536,.024,.024,H-2.536,iron);
  for(const h of [2.235,2.495]) B(e,s,h,.229,.229,.045,iron);
  use(100);
  B(e,s,2.28,.164,.164,.215,0xffe4ac);
}

export function buildAttic() {
  shell();
  roof();
  for(const r of [-1,1]) linenShelf(r);
  lights.forEach(dormer);
  contents.forEach(furnish);
  for(let s=-32;s<=32;s+=8) lamp(0,s);
  for(const s of [-35.2,35.2]) for(const e of [0,6,12,18]) lamp(e,s);
  surface(0);
}
