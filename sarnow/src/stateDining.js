// Upper storey, survey easting minus 11. Keep this suite on the current
// wall axes: the old wing's returns do not apply to the five court bays.
import {drop,swag} from './looms.js';
import {quad,tri} from './mesh.js';
import {cover,posy,linen,compote,decanters,cruet} from './salons.js';
import {carveShield,paintedArms} from './sarnRelief.js';

const pair=[-1,1], wood=0x653729, gilt=0xb49253, plaster=0xffefd5, wine=0x713939;
const bays=[26,30,34,38,42];

// Shared ceramic, linen and silver models. Retain round rims but simplify
// turned details that repeat at every place, especially the stemware.
function small(f) {
  return {...f,R:(x,z,y,r,h,t,c,n=10)=>f.R(x,z,y,r,h,t,c,Math.min(n,Math.max(r,t)>.1?12:6))};
}

function chair({B,use},w,d) {
  const a=w/2-.046,b=d/2-.05;
  for(const i of pair){
    B(i*a,-b,0,.052,.05,1.025,wood);
    B(i*a,b,0,.052,.05,.42,wood);
    B(i*a,-b,.98,.064,.065,.028,gilt);
  }
  B(0,0,.36,w-.025,d-.025,.062,wood);
  B(0,-b,.588,2*a,.056,.397,wood);
  B(0,-b,.985,w,.066,.049,wood);
  use(0);
  B(0,0,.422,w-.04,d-.034,.065,wine);
  B(0,-b,.611,2*a-.035,.064,.341,wine);
  B(0,-b-.034,.624,.037,.014,.318,gilt);
}

function candleTree({R,B,use}) {
  use(69);
  R(0,0,.828,.116,.044,.042,gilt,8);
  R(0,0,.872,.045,.317,.021,gilt,6);
  B(0,0,1.11,.032,.404,.027,gilt);
  for(const z of [-.193,0,.193]){
    const h=z?1.11:1.189;
    use(69);
    R(0,z,h,.018,.074,.06,gilt,6);
    use(0);
    R(0,z,h+.074,.021,.204,.018,plaster,6);
    B(0,z,h+.278,.005,.005,.014,wood);
  }
}

// Three banks of leaves. Only the selected dinner is built and registered.
export function stateDining({place,detail,rug,lamp},covers=36) {
  const length=({24:8.4,36:12.6,42:15.2,46:16.2})[covers];
  if(!length)throw new RangeError('Unknown state table length');
  const n=covers/2-1, pitch=length/n;
  place(27,34,'S',2.15,length,(f,w,d)=>{
    const {B,use}=f;
    for(const i of pair)for(const t of [-.42,-.14,.14,.42]){
      B(i*.8,t*d,0,.112,.112,.741,wood);
      B(i*.8,t*d,.066,.136,.136,.058,gilt);
    }
    linen(f,w,d,true);
    use(123);
    B(0,0,.822,.45,d-1.26,.006,0xc4ae89);
    for(const i of pair){
      B(i*.198,0,.828,.009,d-1.26,.002,gilt);
      compote(small(f),i*d*.39,.828);
      for(const j of pair)cruet(small(f),j*.334,i*d*.09);
    }
    posy(small(f),.828);
  });
  rug(27,34,4.58,length+1.84,0x693e36,false,'wilton');
  function setting(e,s,face,reverse,de,ds){
    place(e,s,face,.52,.52,chair);
    detail(e+de,s+ds,reverse,f=>cover(small(f),true));
  }
  for(const i of pair){
    for(let j=0;j<n;j++)
      setting(27+1.42*i,34+(j-(n-1)/2)*pitch,i>0?'W':'E',i>0?'E':'W',-.61*i,0);
    setting(27,34+i*(length/2+.345),i>0?'N':'S',i>0?'S':'N',0,-.61*i);
    detail(27,34+i*length*.224,'S',candleTree);
    place(23.72,34+i*8,'E',.93,.95,'stove',0xe3d4b4);
    place(23.55,34+i*4,'E',2.64,.76,'chest',wood);
    detail(23.55,34+i*4,'E',f=>buffet(f,i));
    place(23.174,34+i*4,'E',1.94,.075,'mirror');
    detail(23.12,34+i*6,'E',f=>portrait(f,i));
    detail(23.12,34+i*2,'E',f=>portrait(f,-i,true));
  }
  for(const s of [28,34,40]){
    lamp(27,s,true);
    detail(27,s,'S',lustre);
  }
  for(const s of bays)detail(30.68,s,'W',curtains);
  for(const s of [28,32,36,40])detail(30.89,s,'W',sconce);
  detail(27,34,'S',ceiling);
  detail(27,24.12,'S',({p,use})=>{
    use(0);
    carveShield((x,y,z)=>p(x*.00047,z*.00045,4.7+y*.00047),paintedArms);
  });
  const dado=(e,s,face,w)=>detail(e,s,face,({B})=>{
    B(0,0,.045,w,.047,1.018,0x69432f);
    B(0,.017,1.049,w,.079,.052,wood);
    B(0,.05,1.04,w,.009,.014,gilt);
  });
  // Stop at each reveal, including the three doors on the service and
  // gallery sides. All wall fittings stay out of the moving leaves.
  for(const i of pair){
    dado(23.12,34+i*5.43,'E',8.82);
    dado(27+i*2.74,24.12,'S',2.26);
  }
  dado(27,43.88,'N',2.78);
  for(const s of [28,32,36,40])dado(30.88,s,'W',2.02);
}

function buffet(f,i) {
  const {B,R,use}=f;
  if(i<0)decanters(small(f),.95);
  else for(const x of [-.39,.39]){
    use(69);
    R(x,0,.95,.237,.036,.258,0xb1b3b1,12);
    R(x,0,.986,.216,.115,.172,0xdce0db,12);
    R(x,0,1.101,.172,.068,.043,0xb4bdc0,12);
    R(x,0,1.169,.028,.046,.044,gilt,6);
    B(x,0,.987,.526,.037,.029,gilt);
  }
  for(const j of pair){
    const x=j*1.046;
    B(x,0,.95,.34,.44,.027,wood);
    use(0);
    B(x,0,.977,.318,.419,.005,0x315144);
    use(69);
    for(const t of [-.093,0,.093]){
      B(x+t,.035,.982,.019,.24,.011,0xd6d6cc);
      R(x+t,-.111,.982,.028,.012,.038,0xcbcfc8,6);
    }
  }
}

export function curtains({B,p,use},dye=wine){
  for(const i of pair) {
    drop(p,use,i,0,[[.052,1.015,.468,.06],[.39,1.02,.409,.046],
      [1.47,1.06,.29,.028],[4.81,.986,.514,.059]],dye,'rep',gilt,12);
    use(69);
    B(i*1.06,0,1.44,.319,.123,.064,gilt);
  }
  B(0,0,4.805,2.69,.21,.079,gilt);
  swag(p,use,2.59,.107,4.81,.267,dye,'rep');
}

function sconce({B,R,use}){
  use(69);
  B(0,.041,2.18,.148,.088,.48,gilt);
  B(0,.177,2.32,.045,.28,.048,gilt);
  B(0,.293,2.32,.39,.05,.048,gilt);
  for(const i of pair){
    use(69);
    R(i*.18,.293,2.32,.033,.12,.092,gilt,8);
    use(100);
    R(i*.18,.293,2.44,.065,.223,.046,plaster,8);
  }
}

function lustre({B,R,use}){
  use(0);
  R(0,0,5.515,.34,.085,.55,plaster,16);
  use(69);
  R(0,0,5.498,.267,.019,.267,gilt,16);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=.65*Math.sin(a),z=.65*Math.cos(a);
    R(x,z,3.195,.007,.119,.044,0xe5eae7,5);
    R(x,z,3.314,.044,.053,.009,0xbacdd4,5);
  }
  R(0,0,2.962,.007,.179,.094,0xd1e1e4,8);
  R(0,0,3.141,.094,.081,.023,0xb8c4c7,8);
}

function ceiling({B,use}){
  use(0);
  for(const i of pair){
    B(i*3.802,0,5.22,.22,19.81,.19,plaster);
    B(0,i*9.802,5.22,7.38,.22,.19,plaster);
    B(i*3.69,0,5.39,.44,19.8,.209,plaster);
    B(0,i*9.69,5.39,6.94,.44,.209,plaster);
    B(i*3.21,0,5.54,.076,18.44,.06,gilt);
    for(const j of [3,9.2]) B(0,i*j,5.54,6.36,.076,.06,gilt);
  }
}

// Paired oval profile paintings in gilt mouldings, built as flat colour
// fields so the four pictures need no additional sampler or texture atlas.
function portrait({B,p,use},side,lady=false){
  B(0,.038,1.46,1.38,.078,2.04,wood);
  use(0);
  B(0,.074,1.496,1.308,.03,1.968,gilt);
  B(0,.089,1.554,1.192,.026,1.852,0x322522);
  const at=(x,y,d)=>p(side*x,d,2.48+y);
  for(const [r,d,c] of [[.56,.106,gilt],[.536,.109,0x514039]]){
    const edge=i=>at(r*Math.cos(i*Math.PI/12),r*1.54*Math.sin(i*Math.PI/12),d);
    for(let i=0;i<24;i++)tri(at(0,0,d),edge(i),edge(i+1),c);
  }
  function paint(rows,d,c){
    for(let i=1;i<rows.length;i++){
      const [a,l,r]=rows[i-1],[b,x,y]=rows[i];
      quad(at(l,a,d),at(r,a,d),at(y,b,d),at(x,b,d),c);
    }
  }
  paint([[-.79,-.12,.1],[-.61,-.32,.32],[-.34,-.438,.403],[-.21,-.34,.258],[-.11,-.122,.096]],.112,lady?0x7b3931:0x282731);
  paint([[-.164,-.14,.074],[.063,-.16,.094],[.088,-.17,.197],[.183,-.182,.208],[.19,-.182,.251],[.273,-.187,.195],[.368,-.171,.17],[.48,-.052,.072]],.115,0xd5a67a);
  paint([[-.14,-.289,-.149],[.094,-.267,-.048],[.24,-.28,-.063],[.324,-.236,.015],[.382,-.213,.182],[.49,-.171,.122],[lady?.65:.531,-.099,.022]],.118,lady?0x35231f:0xb1a493);
  paint([[-.36,.06,.081],[-.14,-.24,.161],[-.075,-.15,.103]],.121,0xe3d8c2);
}
