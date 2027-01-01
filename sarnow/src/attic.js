import {cistern} from './waterworks.js';
import {loom} from './looms.js';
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
  vec2 q=abs(pos.x)>54.?pos.zx:pos.xz;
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
  for(const sign of [-1,1]) plane(-9,sign*10,10,sign*48,0,0xa27a53);
  for(const [a,b,c,d] of stairWells.slice(1,3)) {
    const t=b>0?48:-62, u=d>0?62:-48;
    for(const r of [[-12,t,49,b],[-12,d,49,u],[-12,b,a,d],[c,b,49,d]])
      plane(...r,0,0x9a7656);
  }
  use(0);
  for(const r of [-1,1]) {
    plane(-9,10*r,10,48*r,H,plaster);
    plane(-12,48*r,49,62*r,H,plaster);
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
    if(Math.abs(s)>10 && Math.abs(s)<48 && (l===-9||r===10) && w>2.4) {
      const x=e<0?r:l, y=x+(e<0?.81:-.81);
      quad(P(x,t,2.23),P(x,b,2.23),P(y,b,H),P(y,t,H),0xcac3ac);
      for(const z of [t,b]) tri(P(x,z,2.23),P(x,z,H),P(y,z,H),0xc3bda8);
    }
    use(61);
    B(e,s,0,w+.046,d+.046,.133,oak);
    if(!verge) B(e,s,H-.124,w+.062,d+.062,.124,wood);
  }
  for(let s=-50;s<=50;s+=4) B(0,s,H-.16,2.3,.151,.16,wood);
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
  // Fit the extra light only in the occupied sleeping chambers. The
  // wardrobe rooms, stair landings and open loft retain one casement.
  const sleeping=de ? (e!==10 || s>0) : (e===-4.5 || e===26.5);
  const light=(t,thickness)=>{
    for(const k of [-1,0,1]) block(k*(w/2-.041),1.04,t,k?.087:.056,1.35,thickness,plaster);
    for(let i=0;i<4;i++) block(0,1.04+i*.44,t,w,.036,thickness*.8,plaster);
    block(.024,1.62,t+thickness*.5+.014,.044,.152,.04,iron);
  };
  light(face-.115,.089);
  if(sleeping) {
    use(245);
    light(face+.08,.064);
    use(61);
  }
  const depth=de?(Math.abs(s)>48?(de>0?2.67:2.62):(de>0?2.46:2.56)):e===11?.58:2.48;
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
  if(kind==='cistern') return cistern(block,turn,(x,z,y)=>P(e+x,s+z,y),w,d);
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
    use(150);
    block(0,0,.435,w-.03,d-.17,.14,linen);
    block(0,k*.636,.575,w-.17,.39,.111,0xe7d9bf);
    use(148);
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
      use(150);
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
  } else if(kind==='toilet'||kind==='table'||kind==='folding'||kind==='stool') {
    const stool=kind==='stool',top=stool?.46:.79;
    for(const i of [-1,1]) for(const j of [-1,1]) {
      const x=i*(w/2-.062),z=j*(d/2-.063);
      block(x,z,0,.057,.057,top-.036,colour);
      block(x,z,.092,.068,.068,.032,oak);
      if(i>0) block(0,z,.177,w-.124,.036,.045,wood);
      if(j>0) block(x,0,.167,.04,d-.126,.05,wood);
    }
    block(0,0,top-.127,w-.09,d-.086,.084,colour);
    block(0,0,top-.043,w,d,.043,pine);
    if(stool) return;
    if(kind==='toilet') {
      // White enamel basin, pitcher, soap dish and a small tilting glass.
      use(0);
      turn(-.28,.036*k,top,.124,.139,.229,linen);
      turn(-.28,.036*k,.929,.235,.012,.231,blue);
      turn(-.28,.036*k,.941,.217,.004,.214,0xbac7c0);
      for(const [y,r,h,t] of [[.79,.081,.045,.115],[.835,.115,.16,.104],[.995,.104,.063,.06],[1.058,.06,.077,.081]])
        turn(.136,-.071*k,y,r,h,t,linen);
      turn(.136,-.071*k,1.135,.085,.011,.088,blue);
      for(const y of [.905,1.044]) block(.252,-.071*k,y,.091,.022,.022,linen);
      block(.294,-.071*k,.905,.023,.023,.157,linen);
      block(.12,.17*k,.79,.157,.112,.02,blue);
      block(.12,.17*k,.81,.106,.061,.027,0xeace98);
      use(61);
      block(.486,-.082*k,top,.298,.177,.028,oak);
      block(.486,-.101*k,.818,.265,.051,.407,wood);
      use(0);
      block(.486,-.069*k,.855,.221,.016,.328,0x95a5a4);
      use(150);
      block(-.559,0,.79,.127,d+.016,.018,linen);
      block(-.559,k*d/2,.52,.127,.024,.286,linen);
      block(-.559,k*(d/2+.013),.55,.127,.004,.018,blue);
    } else if(kind==='folding') {
      for(const side of [-1,1]) {
        for(let j=0;j<(side<0?4:2);j++) {
          use(150);
          const x=.365*side+.015*(j%2),h=.79+.074*j;
          block(x,.02,h,.528,.455,.072,j%2?linen:0xd7c9b1);
          block(x-.148,.02,h,.021,.462,.075,index%2?blue:0x964936);
        }
      }
    } else {
      use(107);
      block(-.21,.055,.79,.265,.196,.047,0x63442b);
      use(0);
      block(-.21,.055,.8,.269,.198,.027,linen);
      turn(.232,-.055,.79,.092,.019,.102,blue);
      turn(.232,-.055,.809,.051,.102,.073,linen);
      turn(.232,-.055,.911,.066,.002,.066,0x685038);
    }
  } else if(kind==='rail') {
    for(const x of [-1,1]) {
      block(x*(w/2-.077),0,0,.051,.06,1.73,wood);
      block(x*(w/2-.077),0,.018,.076,d,.067,oak);
    }
    block(0,0,1.63,w,.08,.096,colour);
    for(let j=-2;j<=2;j++) {
      const x=j*w*.164;
      use(69);
      block(x,k*.064,1.665,.019,.099,.023,brass);
      if(j===1 || j===-2) continue;
      use(j===0?150:148);
      const c=[0x45555e,linen,0x79513e,0x716d53][(index+j+4)%4];
      for(let i=-2;i<=2;i++){
        const h=.38+.095*(j+1)+.022*(i%2);
        block(x+i*.046,k*(.084+.012*(i%2)),h,.047,.044,1.57-h,tint(c,i%2?.83:1));
      }
      block(x,.085*k,1.56,.207,.06,.046,c);
      block(x,.081*k,1.6,.032,.033,.072,c);
    }
  } else if(kind==='hamper') {
    const r=w*.46;
    use(114);
    turn(0,0,.044,r*.81,.53,r,0xb48a55);
    for(const h of [.05,.291,.56]) turn(0,0,h,r*(.814+h*.35),.03,r*(.814+h*.35),wood);
    use(150);
    turn(0,0,.585,r*.92,.06,r*.66,linen);
    block(.071,.031,.638,.264,.237,.056,0xd7ccb6);
  } else if(kind==='cases') {
    for(let i=0;i<2+(index%2);i++) {
      const a=w-i*.197,b=d-i*.075,y=i*.376,x=(i%2)*.056;
      block(x,0,y,a,b,.366,tint(pine,.81+.07*i));
      for(const side of [-1,1]) {
        block(x+side*(a/2-.081),0,y,.088,b+.026,.375,wood);
        block(x,side*b/2,y+.293,a,.01,.008,oak);
        use(0);
        block(x-.11,side*(b/2+.009),y+.09,.215,.009,.132,0xead8b5);
        for(let j=0;j<3;j++) block(x-.119,side*(b/2+.016),y+.12+j*.032,.101+j*.024,.007,.007,iron);
        use(61);
      }
    }
  } else if(kind==='trestles') {
    for(const side of [-1,1]) {
      for(const z of [-1,1]) block(side*w*.34,z*.213,0,.065,.069,.73,oak);
      block(side*w*.34,0,.73,.115,d,.073,wood);
    }
    for(let i=0;i<5;i++) block((i%2)*.042,0,.806+i*.054,w-.109-.07*i,d-.053,.048,i%2?colour:pine);
  } else if(kind==='rolls') {
    // Rolled runners with contrast borders, twine and visible hollow cores.
    for(const [z,h,c] of [[-.182,.171,blue],[.182,.171,0x734034],[0,.46,0x887153]]) {
      const at=(x,i,r)=>P(e+x,s+z+r*Math.cos(i*Math.PI/6),h+r*Math.sin(i*Math.PI/6));
      const a=w/2-.045;
      for(let i=0;i<12;i++){
        const band=(x,u,r,col)=>quad(at(x,i,r),at(x,i+1,r),at(u,i+1,r),at(u,i,r),col);
        use(loom.wilton);band(-a,a,.17,c);
        for(const side of [-1,1]) {
          use(loom.braid);
          band(side*(a-.105),side*(a-.067),.172,0xc39b64);
          band(side*.78,side*.803,.174,linen);
          quad(at(side*a,i,.17),at(side*a,i+1,.17),at(side*a,i+1,.04),at(side*a,i,.04),tint(c,1.31));
        }
        use(0);band(-a,a,.04,iron);
      }
    }
  } else if(kind==='frames') {
    // Racks remain in place year round, keeping the same walking
    // clearance. The seventeen inserts are grouped by dormer width.
    const wide=w>1.6, end=e>20;
    const width=wide?1.11:end?1.48:1.38, count=wide?2:end?4:3;
    for(const side of [-1,1]) {
      block(0,side*(d/2-.043),0,w,.083,.175,oak);
      block(side*(w/2-.063),0,0,.121,d,.084,pine);
      block(side*(w/2-.063),-k*(d/2-.043),.175,.098,.083,1.227,wood);
    }
    block(0,-k*(d/2-.043),1.292,w,.082,.092,wood);
    use(246);
    for(let i=0;i<count;i++){
      const z=k*(i-(count-1)/2)*.121;
      for(const side of [-1,0,1]) block(side*(width/2-.041),z,.084,side?.082:.056,.064,1.35,plaster);
      for(let j=0;j<4;j++) block(0,z,.084+j*.438,width,.052,.036,plaster);
      // Register marks incised in the top rail for refitting in autumn.
      for(let j=0;j<=i;j++) block(-.105+j*.016,z,1.434,.007,.039,.003,oak);
      block(.024,z+k*.044,.664,.044,.032,.152,iron);
    }
    use(61);
    if(wide) {
      const a=w/2-.044,y=1.76,z=-k*.162;
      block(0,z,.054,2*a,.059,y,0x76604b);
      for(const side of [-1,1]){
        block(side*a,z,0,.077,.104,y+.106,oak);
        block(0,z,side<0?.02:y,2*a,.104,.085,wood);
        block(side*(a-.066),z+k*.047,.068,.015,.012,y-.056,brass);
      }
    }
  } else if(kind==='closet') {
    block(0,0,0,w,d,.42,wood);
    block(0,0,.42,w+.016,d+.023,.045,pine);
    turn(0,0,.465,.224,.042,.217,oak);
    turn(0,0,.507,.162,.005,.162,iron);
    const front=Math.sign(s);
    block(0,-front*.324,.465,.467,.043,.473,pine);
    block(0,-front*.296,.487,.418,.016,.423,wood);
    block(0,front*.412,.039,w-.09,.021,.332,oak);
    block(0,front*.425,.068,w-.149,.016,.272,wood);
    use(0);
    for(const a of [-1,1]) block(a*.167,-front*.27,.465,.052,.081,.027,iron);
    block(0,front*.44,.257,.127,.029,.019,brass);
  }
}

// A row of pegs and folded house linen in each little recess opposite
// the washroom. The towels hang clear of the door swing.
function linenShelf(r) {
  use(61);
  B(-3.16,52.38*r,1.66,.078,3.16,.15,wood);
  B(-3.06,52.38*r,1.81,.32,3.16,.055,pine);
  for(let i=0;i<6;i++) {
    const s=r*(51.1+i*.5);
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
  for(let s=-52;s<=52;s+=8) lamp(0,s);
  for(const s of [-55.2,55.2]) for(const e of [0,6,12,18,27,35,43]) lamp(e,s);
  surface(0);
}

