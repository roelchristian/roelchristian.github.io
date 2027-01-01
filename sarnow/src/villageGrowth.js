import {holdings} from './villageRoomsPlan.js';
import {openShell} from './serviceLeaves.js';
import {growthHomes} from './villageGrowthPlan.js';
import {frame} from './buildings.js';
import {terrain} from './estate.js';
import {register} from './exteriorDetail.js';
import {roomAt} from './illumination.js';
import {quad,ring,randomStream,surface,tint} from './mesh.js';
import {inscription} from './lettering.js';
import {hearth} from './hearths.js';

const walnut=0x694637,oak=0xa47447,iron=0x443e38,linen=0xf0dfba;
const signs={carrier:'FURMANKI',fodder:'PASZA',smithy:'KUŹNIA',tavern:'WYSZYNK',
  linen:'PŁÓTNO',wright:'KOŁODZIEJ',oats:'OWIES',grain:'SKŁAD ZIARNA',cloth:'PŁÓTNO',tailor:'KRAWIEC',cobbler:'SZEWC',
  baker:'PIEKARNIA',saddler:'RYMARZ',butcher:'JATKA',stoves:'ZDUN',poorhouse:'PRZYTUŁEK',
  cooper:'BEDNARZ',carpenter:'STOLARZ',wheelwright:'KOŁODZIEJ'};

// A board outside the workshop holds the goods actually produced or collected
// here. Keep the outline and counter in Basic and reserve small wares for near cells.
function wares({p,block},v,use) {
  surface(52);
  for(const s of [-1,1]) block(3+s*.92,-1.6,v,.11,2.27,.79,walnut);
  block(3,.66,v,2.18,.09,.94,oak);
  if(use==='cloth'||use==='linen'||use==='weaver'||use==='tailor'){
    for(const [i,col] of [0x7e4442,linen,0x4c596d,0xb79964].entries()){
      const u=2.28+i*.48;
      block(u,.75,v,.44,.11,.87,col);
      block(u,.25+i*.065,v+.46,.44,.6-i*.065,.04,col);
    }
  } else if(use==='carpenter'||use==='stoves') {
    for(let i=0;i<4;i++) block(3,.75+.108*i,v,use==='stoves'?.8:2.2,.095,.54,use==='stoves'?0x51704e:0xba8e59);
  } else if(use==='wright'||use==='carrier'||use==='wheelwright'||use==='saddler') {
    const at=(theta,r)=>p(3+r*Math.cos(theta),1.46+r*Math.sin(theta),v);
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8,b=a+Math.PI/8;
      quad(at(a,.71),at(b,.71),at(b,.60),at(a,.60),use==='wheelwright'?oak:walnut);
      if(use!=='saddler'&&j%2===0)quad(at(a,.03),at(a+.46,.075),at(a+.04,.61),at(a-.04,.61),walnut);
    }
  } else if(use==='smithy'){
    block(3,.75,v,.5,.46,.26,iron);
    block(3,1.21,v,1.02,.13,.31,iron);
    block(2.31,.87,v,.09,.68,.09,oak);
    block(2.31,1.48,v,.32,.13,.13,iron);
  } else if(use==='butcher') {
    ring(...p(3,.75,v),.39,.2,.38,oak,9);
    block(3,.95,v,.44,.17,.048,iron);
    block(3.35,1.08,v,.4,.052,.06,walnut);
  } else if(use==='cobbler') {
    for(let i=0;i<4;i++){
      block(2.3+i*.44,.75,v,.22,.145,.41,iron);
      block(2.3+i*.44,.88,v-.1,.21,.26,.18,walnut);
    }
  } else {
    const h=({grain:.78,baker:.146,basket:.32,cooper:.89,brooms:.93,dealer:.41})[use]??.48;
    for(let j=0;j<3;j++)ring(...p(2.32+j*.68,.75,v),use==='brooms'?.068:.254,h,
      use==='grain'?.13:.29,use==='grain'?0xbcaa83:use==='dealer'?0x74634e:0xc08e52,7);
  }
  surface(0);
}

export function house({lot:[x,z,w,d,a],use,lowerValley},i) {
  const random=randomStream(88539+i*91);
  const shop=!!use&&!['prayer','poorhouse','parish','cantor','midwife','teacher','orchardist'].includes(use);
  const two=use==='prayer'||use==='grain',poor=!use&&w<9.4,clap=poor||(!use&&random()<.17);
  const h=two?5.45:use==='poorhouse'?3.24:shop?3.02:poor?2.26:2.48+random()*.36;
  const r=d/2,m=frame(x,0,z,a);
  const ground=(u,v)=>{const [X,,Z]=m.p(u,0,v);return terrain(X,Z);};
  const heights=[ground(0,0),ground(0,r),ground(w/2,r),ground(w/2,-r),ground(-w/2,r),ground(-w/2,-r)];
  const y=Math.max(...heights)+.105,low=Math.min(...heights)-y-.39;
  const f=frame(x,y,z,a),{p,block,roof}=f;
  const walls=tint(clap?0x967353:two?0xe9d1a6:i%5===1?0xd2bd93:0xe8d8b3,.86+.18*random());
  const shutter=[0x5d6e5a,0x905840,0x495758,0x765641][i%4];
  const flat=(u,b,l,t,col,off=.03,s=1)=>{
    const v=(r+off)*s;
    quad(p(u-l/2,b,v),p(u+l/2,b,v),p(u+l/2,b+t,v),p(u-l/2,b+t,v),col);
  };
  surface(51);
  block(0,low,0,w+.12,-low,d+.12,0x92836c);
  const rise=y-ground(0,r+.32),steps=Math.max(1,Math.ceil(rise/.23));
  for(let j=0;j<steps;j++)block(0,low,r+.16+j*.31,1.49,-low-rise*j/steps,.33,0xb2a087);
  surface(clap?52:50,clap?0:Math.min(127,Math.max(0,Math.round((y+12)*2))));
  const plan=holdings.get(growthHomes[i]?.lot);
  if(plan)openShell(plan.id,terrain,()=>block(0,0,0,w,h,d,walls));
  else block(0,0,0,w,h,d,walls);
  surface(52);
  if(!plan)flat(0,0,1.27,2.14,walnut);
  if(!plan)flat(0,0,1.04,2,shutter,.066);
  for(const s of [-1,1]) {
    flat(0,h-.28,w,.28,tint(walls,.68),.012,s);
    const window=(u,b,side)=>{
      flat(u,b,1.17,1.31,poor?walnut:linen,.04,side);
      surface(56,roomAt(p(u,b,side*r),use==='prayer'?.23:.39));
      flat(u,b+.09,.99,1.13,0x435354,.065,side);
      surface(52);
      if(b>3||Math.abs(u)===2.1){flat(u,b+.09,.057,1.13,walnut,.078,side);flat(u,b+.78,.99,.055,walnut,.079,side);}
    };
    window(s*w*.29,.73,1);
    window(s*w*.19,.74,-1);
    if(!poor) for(const j of [-1,1])flat(s*w*.29+j*.84,.73,.48,1.31,shutter,.041);
    if(two)for(const j of [-1,1]){
      window(s*1.3,3.42,j);
      window(s*3.91,3.42,j);
    }
    if(w>14)window(s*2.1,.73,1);
  }
  if(two) block(0,2.78,0,w+.3,.16,d+.32,linen);
  const tiled=lowerValley&&(i%4===1||shop);
  const thatch=!tiled&&!shop&&!two&&use!=='poorhouse'&&i%4!==2;
  const pitch=thatch?d*.398:d*.32;
  const colour=tint(thatch?0x99805b:two||tiled?0x914d3b:i%7===2?0x656968:0x685347,.82+.23*random());
  roof(0,h,0,w+1.12,d+1.31,pitch,w-(thatch?d*.67:1.7),.23,colour,false,thatch?54:42);
  const chimney=(i%2?1:-1)*w*.164;
  surface(51);
  block(chimney,h+pitch-1,0,.52,1.94,.53,poor?0xad9575:0xbd9b78);
  block(chimney,h+pitch+.91,0,.63,.14,.64,0x755348);
  if(i%3===1||use==='baker')hearth(p(chimney,h+pitch+1.06,0),use==='baker'?'bake':'house');
  if(use==='poorhouse'){
    block(0,h+pitch+.06,0,.077,1.11,.075,iron);
    block(0,h+pitch+.78,0,.68,.075,.075,iron);
  }
  const sign=signs[use];
  if(sign)block(0,2.27,r+.105,3.34,.37,.18,shutter);
  if(shop) {
    wares(f,r+.63,use);
    for(const s of [-1,1])block(s*1.6,2.68,r+.52,.093,.095,1.05,walnut);
    quad(p(-1.72,2.86,r),p(1.72,2.86,r),p(1.72,2.72,r+1.18),p(-1.72,2.72,r+1.18),colour);
  }
  // Set the small kitchen plots below the sill, leaving the approach and
  // the narrow passing space beside the house free. An uneven bed follows
  // the four ground levels, including on the slope above the churchyard.
  const garden=!shop&&(i%3!==1||use),left=i%2?1:-1;
  const bed=(u,v,dy=0)=>p(left*u,ground(left*u,v)-y+.038+dy,v);
  if(garden) {
    const u=w*.3;
    quad(bed(u-.79,r+.48),bed(u+.79,r+.48),bed(u+.79,r+2.43),bed(u-.79,r+2.43),0x6a5238);
  }
  surface(0);
  register(p(0,h*.48,0),Math.hypot(w,d)/2+3,()=>{
    if(sign)inscription(sign,(u,b)=>p(u*.025,2.35+b*.021,r+.205),linen,118,true);
    surface(52);
    if(!plan){
      for(let k=-2;k<=2;k++)flat(k*.194,.03,.021,1.93,walnut,.081);
      for(const b of [.24,1.73])flat(0,b,1,.062,iron,.087);
      flat(.39,.9,.074,.26,iron,.098);
    }else{
      for(const s of [-1,1])flat(s*.672,0,.103,2.22,walnut,.062);
      flat(0,2.18,1.45,.085,walnut,.062);
    }
    if(clap)for(let j=.18;j<h-.3;j+=.22)for(const s of [-1,1]){
      if(plan&&s>0&&j<2.18)for(const k of [-1,1])flat(k*(w+1.29)/4,j,(w-1.29)/2,.024,walnut,.015,s);
      else flat(0,j,w,.024,walnut,.015,s);
    }
    for(const s of [-1,1]){
      for(const side of [-1,1]){
        const u=s*w*(side===1?.29:.19),b=side===1?.73:.74;
        flat(u,b+.09,.057,1.13,walnut,.078,side);
        flat(u,b+.78,.99,.055,walnut,.079,side);
      }
      block(s*w*.29,.66,r+.09,1.34,.095,.32,walnut);
      if(!poor)for(const j of [-1,1])for(const b of [.89,1.84])flat(s*w*.29+j*.84,b,.47,.07,walnut,.059);
      if(!clap)flat(s*(w+(plan?1.29:0))*.25,.005,(w-(plan?1.29:0))*.5,.12+.04*(i%4),tint(walls,.8),.019);
      const end=s*(w/2+.009);
      for(let j=1;j<h/.23;j++)if(clap)
        quad(p(end,j*.23,-r),p(end,j*.23,r),p(end,j*.23+.016,r),p(end,j*.23+.016,-r),walnut);
      if(!poor) {
        const glass=(l,b,t,col)=>{
          const u=end+s*t;
          quad(p(u,b,-l),p(u,b,l),p(u,b+.89,l),p(u,b+.89,-l),col);
        };
        glass(.48,.92,.019,linen);
        glass(.4,.99,.027,0x435354);
        glass(.032,.99,.032,walnut);
      }
    }
    if(garden) {
      surface(0);
      for(let j=-1;j<=1;j++)for(let k=0;k<5;k++){
        const u=w*.3+j*.47,v=r+.67+k*.38;
        const [X,Y,Z]=bed(u,v),size=use==='midwife'?.27:.12+(i+k)%4*.034;
        const col=use==='midwife'?0x57744c:(j+k)%2?0x617537:0x72864b;
        for(const side of [-1,1])quad([X-.14,Y-.03,Z-.10*side],[X+.14,Y-.03,Z+.10*side],
          [X+.17,Y+size,Z+.13*side],[X-.17,Y+size*.86,Z-.13*side],col);
      }
    }
    if(use==='prayer'||use==='grain'||use==='cloth'){
      // A narrow case on the right jamb, entirely domestic in scale.
      flat(.596,1.54,.054,.22,0xc6ac73,.098);
    }
    // Rows of peas on the teacher’s demonstration plot, with split hazel stakes.
    if(use==='teacher'){
      const u=w*.3;
      for(let j=0;j<5;j++){
        const v=r+.66+j*.39,ht=ground(left*u,v)-y;
        block(left*u,ht,v,.045,1.04,.045,oak);
        for(let k=1;k<=3;k++)quad(bed(u,v,.2*k),bed(u+.16,v,.2*k+.08),
          bed(u+.06,v+.05,.2*k+.21),bed(u,v+.05,.2*k+.12),0x617936);
      }
    }
    if(use==='midwife'||use==='cantor'||use==='parish'){
      for(let j=0;j<4;j++)ring(...p(-w*.29-.42+j*.27,.76,r+.13),.092,.17,.126,0xa96542,7);
    }
    surface(0);
  });
}
export function buildVillageGrowth() {growthHomes.forEach(house);}
