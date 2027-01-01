import {homes,homeDetail} from './villageHomes.js';
import {tradeDetail} from './villageTrades.js';
import {openShell} from './serviceLeaves.js';
// Village workrooms, household rooms and the apothecary's lodging.
// Keep all furniture in the plan's local axes, including the diagonal shops.
import {box,ring,quad,tri,tint,surface,randomStream,TAU} from './mesh.js';
import {furnish,lamp} from './inn.js';
import {inscription} from './lettering.js';
import {stair} from './villageRoomsPlan.js';

const both=[-1,1],oak=0x94603a,pine=0xbc915f,walnut=0x70482f,beam=0x503222,stone=0xb3a795,
  green=0x374f47,brass=0xc3974c,iron=0x363733,slate=0x374340,cream=0xeadcbe,
  ink=0x302a22,linen=0xefe5cd,brown=0x874936,blue=0x485d70,white=0xfcf3da;
function join(plan,y,u=0,v=0,a=0) {
  const [x,z]=plan.world(u,v),angle=plan.a+a,c=Math.cos(angle),s=Math.sin(angle);
  const p=(i,h,j)=>[x+i*c-j*s,y+h,z+i*s+j*c];
  const b=(i,h,j,w,H,d,col,t=0)=>box(...p(i,h,j),w,H,d,col,angle+t);
  const r=(i,h,j,R,H,S,col,n=10)=>ring(...p(i,h,j),R,H,S,col,n);
  const face=(i,h,j,w,H,col)=>quad(p(i-w/2,h,j),p(i+w/2,h,j),p(i+w/2,h+H,j),p(i-w/2,h+H,j),col);
  return {b,p,r,face};
}
function book({b},x,y,z,scale=1) {
  const put=(u,h,v,w,H,d,col)=>b(x+u*scale,y+h*scale,z+v*scale,w*scale,H*scale,d*scale,col);
  put(0,0,0,.48,.031,.317,brown);
  for(const k of both) {
    put(k*.117,.031,0,.221,.027,.291,linen);
    for(let j=0;j<10;j++) put(k*.117,.059,j*.021-.107,j%4?.167:.117,.002,.004,ink);
  }
}
function stairs(plan,y) {
  const {b,p}=join(plan,y),{x,start,end,rise}=stair;
  surface(61);
  for(let i=0;i<16;i++) {
    const h=rise*(i+1)/16,v=start+(end-start)*(i+.5)/16;
    b(x,h-.084,v,1.53,.083,.279,i%2?oak:walnut);
    b(x,h-.186,v+.112,1.5,.171,.047,pine);
  }
  for(const k of both) {
    const X=x+k*.742;
    for(let i=0;i<=8;i++) {
      const v=start+(end-start)*i/8;
      b(X,rise*i/8-.065,v,.071,1.053,.084,oak);
      b(X,rise,v,.068,.927,.077,oak);
    }
    for(const H of [.9,-.22]) {
      const pt=(t,d,h)=>p(X+d,H+rise*t+h,start+t*(end-start));
      for(const d of [-.054,.054]) quad(pt(0,d,0),pt(1,d,0),pt(1,d,.092),pt(0,d,.092),walnut);
      quad(pt(0,-.054,.092),pt(1,-.054,.092),pt(1,.054,.092),pt(0,.054,.092),pine);
    }
    for(const h of [.44,.87]) b(X,rise+h,(end+start)/2,.091,.085,start-end,walnut);
  }
  for(const h of [.44,.87]) b(x,rise+h,start,1.51,.086,.087,walnut);
}
function shell(plan,y,floor,index) {
  const {walls,windows,items,openings,lamps,height:H}=floor;
  const f=join(plan,y),{b,p,r}=f,W=plan.w/2,D=plan.d/2,rand=randomStream(2284);
  const smith=plan.id==='smith'||plan.id==='lower-smith'||plan.id==='village-fire',school=plan.id==='school',doctor=plan.id==='halpern';
  const paint=school?0xe0d4b5:smith?0x96816c:doctor?0xe6dac8:cream;
  const trim=doctor?0x727e74:school?0x647563:walnut;
  const deck=(l,t,n,s)=>{
    surface(smith?16:61);
    b((l+t)/2,-.126,(s+n)/2,t-l,.111,s-n,beam);
    const rows=Math.ceil((s-n)/(smith?.62:.258)),d=(s-n)/rows;
    for(let j=0;j<rows;j++) {
      let a=l;
      while(a<t) {
        const w=Math.min(t-a,smith?.6+rand()*.19:2.67+rand()*3.1);
        if(w>.008)b(a+w/2,-.018,n+(j+.5)*d,w-.007,.018,d-.006,tint(smith?0x867566:0xae8456,.83+.26*rand()));
        a+=w;
      }
    }
  };
  if(index) {
    deck(-W,stair.x-.793,-D,D);deck(stair.x+.793,W,-D,D);
    deck(stair.x-.793,stair.x+.793,-D,stair.end);deck(stair.x-.793,stair.x+.793,stair.start,D);
  } else deck(-W,W,-D,D);
  if(index===plan.levels.length-1) {
    surface(30);b(0,H,0,plan.w,.15,plan.d,smith?beam:0xd8c9aa);
  }
  // A real opening behind the doctor's writing table, looking over
  // the leased garden. The short garden scene is local to this room.
  for(const {u,v,w,d} of walls) {
    surface(30);
    if(doctor && v< -4.8 && w>10) {
      b(0,0,v,w,.72,d,paint);b(0,2.39,v,w,H-2.39,d,paint);
      b(-6.205,.72,v,4.07,1.67,d,paint);b(2.805,.72,v,10.87,1.67,d,paint);
    } else b(u,0,v,w,H,d,paint);
    surface(61);
    b(u,0,v,w+.044,.168,d+.044,beam);
    if(!smith) {
      b(u,.167,v,w+.055,.374,d+.055,trim);
      b(u,.539,v,w+.088,.063,d+.088,walnut);
      b(u,H-.142,v,w+.09,.141,d+.09,trim);
    }
  }
  for(const {u,v,w,d,vertical} of openings) {
    surface(30);b(u,2.119,v,w,H-2.119,d,paint);
    surface(61);b(u,2.052,v,w+.096,.127,d+.096,walnut);
    b(u,.003,v,w+.027,.023,d+.027,pine);
    for(const k of both)b(u+(vertical?0:k*w/2),0,v+(vertical?k*d/2:0),vertical?w+.08:.092,2.11,vertical?.092:d+.08,oak);
  }
  if(!index) for(const {u,v,du,dv,width:w} of plan.doors) {
    const {b}=join(plan,y,u-.26*du,v-.26*dv,Math.atan2(du,-dv));
    surface(61);
    const h=plan.id==='smith'?2.5:2.18;
    b(0,0,0,w,h,.058,beam);
    for(let j=-5;j<=5;j++) b(w*j/11,.02,.041,w/11-.007,h-.047,.045,j%2?oak:walnut);
    for(const k of both) {
      b(k*w/2,0,.052,.127,h,.143,beam);
      for(const y of [.236,h-.38]) b(w*.34*k,y,.072,.33*w,.072,.053,iron);
    }
    b(0,h,.042,w+.22,.144,.147,beam);
    b(w*.331,.941,.089,.069,.213,.056,iron);r(w*.331,1.014,.142,.045,.06,.045,brass);
  }
  for(const [u,v,du,dv,w] of windows) {
    const rear=doctor && v< -4.9 && Math.abs(u+3.4)<.02;
    const f=join(plan,y,u-.26*du,v-.26*dv,Math.atan2(du,-dv)),{b}=f;
    const h=plan.holding!==undefined?(du?.89:1.31):index?1.19:school&&u<1&&!du?2.142:1.666;
    surface(61);
    b(0,.646,.079,w+.21,.092,.32,pine);
    if(!rear) {
      surface(41);b(0,.736,.026,w,h,.045,0xcad1ba);
    }
    surface(61);
    for(const k of [-1,0,1])b(w*k/2,.728,.078,.068,h+.061,.098,oak);
    for(let j=0;j<4;j++)b(0,.731+h*j/3,.076,w+.068,.048,.082,oak);
    // Extra stop and winter light in the doctor's house, school and
    // chemist's lodging. Keep the sill books in front of the lower rail.
    const winter=doctor || school || (plan.id==='apothecary' && index);
    if(winter) {
      b(0,.646,.369,w+.14,.092,.259,pine);
      for(const side of both) b(side*(w/2+.025),.735,.177,.059,h+.061,.219,trim);
      surface(245);
      for(const side of [-1,0,1]) b(side*(w/2-.03),.738,.253,side?.06:.043,h+.04,.054,paint);
      for(let i=0;i<4;i++) b(0,.738+h*i/3,.256,w,i===1||i===2?.03:.04,.044,paint);
      b(.016,1.169,.294,.034,.102,.032,doctor?brass:iron);
      surface(61);
    }
    if(rear) {
      for(const k of both) b(k*.728,.717,.04,.116,1.699,.398,oak);
      for(let j=0;j<2;j++) b(-.423,.741+j*.032,.386,.354,.03,.184,j?blue:brown,.09-j*.13);
      b(.41,.744,.393,.278,.017,.164,linen,-.06);
    }
  }
  if(plan.id==='office'||plan.id==='gendarmerie') {
    // A rolled cadastral sheet pinned between two battens. The clerk
    // keeps the seal and sealing wax next to his open register.
    const office=plan.id==='office',x=office?9.225:-4.1,z=office?.05:.096;
    const {b}=office?join(plan,y,x,z,Math.PI/2):join(plan,y,x,z);
    surface(0);
    b(0,.96,0,2.18,1.29,.041,0xe1c799);
    for(const h of [.922,2.24]) b(0,h,0,2.34,.068,.072,oak);
    for(let i=-4;i<=4;i++){
      b(i*.197,1.08,.025,.007,1.04,.006,0xa19975);
      b(0,1.6+i*.117,.025,1.94,.008,.006,0xa19975);
    }
    for(let i=0;i<15;i++){
      const X=-.93+i*.132,H=1.64+Math.sin(i*.52)*.218;
      b(X,H,.034,.137,.075,.007,blue);
      b(X,H+.136,.034,.066,.057,.006,brown);
      if(i%3)b(X,H-.153,.034,.086,.041,.006,walnut);
    }
    if(office){
      const {b,r}=f;
      b(-3.72,.807,.62,.37,.066,.29,walnut);
      r(-3.72,.873,.62,.081,.038,.081,brass);
      r(-3.72,.911,.62,.028,.092,.062,walnut);
      b(-3.69,.807,.19,.245,.024,.029,0x913c34,.13);
      for(let i=0;i<5;i++){
        const t=6.57+i*.046,H=.807+i*.051;
        b(t,H,.045,.55,.051,.38,i%2?oak:cream);
        b(t,H,.043,.042,.056,.391,brown);
      }
    } else {
      // Barred lights on both walls of the cell. The grille is folded
      // back along the partition while the unoccupied cell is open.
      for(let i=-3;i<=3;i++){
        b(6.4+i*.186,.718,-4.55,.03,1.68,.034,iron);
        b(7.55,.718,-2.3+i*.158,.03,1.68,.034,iron);
      }
      for(let j=0;j<8;j++)b(4.93,.12,-4.31+j*.137,.027,1.87,.032,iron);
      for(const h of [.101,1.15,1.94]) b(4.93,h,-3.83,.053,.067,1.08,iron);
    }
  }
  if(doctor) garden(f);
  if(plan.id==='post-office') postalHouse(f);
  surface(61);
  if(!index && plan.levels.length===1) for(let i=-Math.floor((W-.3)/2);i<=Math.floor((W-.3)/2);i++)
    b(2*i,H-.185,0,.158,.186,plan.d-.42,smith?beam:walnut);
  for(const [u,v] of lamps) {
    if(H>=2.5) lamp(f,u,v,H);
    else {
      r(u,H-.063,v,.146,.063,.084,iron);
      surface(62);
      r(u,H-.192,v,.076,.13,.108,0xffdfa6);
      surface(0);
    }
  }
  for(const {u,v,w,d} of items) {
    surface(0);b(u,.001,v,w*.995,.003,d*.986,smith?0x564738:0x785335);
  }
}
function postalHouse({b,r,p}) {
  // Wool runner in the passage. Keep its edges clear of both thresholds.
  surface(0);
  b(0,.003,0,1.14,.009,6.78,0x854435);
  for(const side of both){
    for(const off of [.41,.49])b(side*off,.012,0,.029,.005,6.77,cream);
    for(let j=0;j<6;j++)b(0,.012,side*(3.02+j*.059),.8,.005,.028,j%2?green:cream);
  }
  // A folded towel on the rail, two copper pans and a shelf of pots
  // on the solid partition beside the range.
  surface(61);
  b(5.98,1.94,.216,1.55,.065,.248,oak);
  b(5.98,1.78,.204,1.49,.038,.039,iron);
  for(const x of [5.44,6.57])b(x,1.73,.147,.059,.211,.127,walnut);
  surface(0);
  for(let j=0;j<4;j++){
    const x=5.46+j*.339,h=.183+.026*(j%3);
    r(x,2.005,.222,.086,h,.104,j%2?green:cream);
    r(x,2.005+h,.222,.115,.032,.087,walnut);
  }
  for(const x of [5.48,5.9]){
    b(x,1.42,.228,.042,.372,.047,iron);
    for(let i=0;i<16;i++){
      const rim=j=>p(x+.18*Math.cos(j*TAU/16),1.346+.18*Math.sin(j*TAU/16),.277);
      tri(p(x,1.346,.34),rim(i),rim(i+1),i<8?0xb56a42:0x834126);
    }
  }
  b(6.39,1.21,.244,.317,.605,.022,linen);
  for(const h of [1.26,1.31])b(6.39,h,.258,.317,.014,.009,blue);
  // A modest crucifix on the solid pier between the bedroom windows.
  b(4.5,1.58,-3.94,.057,.57,.044,beam);
  b(4.5,1.96,-3.934,.338,.049,.045,beam);
  b(4.5,1.71,-3.906,.041,.268,.025,brass);
  b(4.5,1.955,-3.905,.25,.022,.023,brass);
  r(4.5,1.984,-3.901,.031,.054,.027,brass);
  for(const x of [3,6]){
    b(x,2.483,-3.821,1.69,.038,.042,walnut);
    for(const side of both)for(let i=0;i<5;i++){
      const u=x+side*(.472+i*.069),v=-3.805+(i%2)*.034;
      b(u,.836,v,.074,1.654,.034,i%2?0xcac0a6:linen);
      b(u,.892,v+.022,.074,.026,.012,blue);
    }
  }
  // A folded quilt and mending basket sit on the chest lid.
  for(let i=0;i<3;i++)b(5.1,.57+.067*i,-.57,.87,.067,.522,i%2?cream:0x7e5142);
  r(6,.57,-.57,.153,.177,.222,pine,14);
  r(6,.747,-.57,.228,.027,.228,oak,14);
  r(6,.774,-.57,.201,.012,.2,beam,14);
  for(let i=0;i<3;i++)r(5.92+i*.083,.786,-.57,.036,.082,.036,[linen,blue,brown][i]);
}
function garden({b,r,p}) {
  surface(41);
  b(-3.4,-1,-26,50,24,.14,0xb9d0d2);
  for(const k of both)b(-3.4+k*19,-1,-15,.14,24,22,0xb9d0d2);
  surface(0);
  b(-3.4,-.36,-16,45,.1,23,0x7f8847);
  for(const k of both)b(-3.4+k*7,-.26,-9,10,2.28,.31,0xb99472);
  surface(37);b(-3.4,-.26,-17,29,3.11,.34,0xc39c79);
  b(-3.4,2.84,-17,29,.13,.44,brown);
  surface(0);
  const rand=randomStream(6723);
  for(let i=-3;i<=3;i++) {
    const x=-3.4+3.4*i;
    b(x,-.26,-16.64,.126,2.62,.118,beam);
    for(const k of both)for(let j=0;j<4;j++) {
      const h=.46+.53*j;
      b(x+.69*k,h,-16.63,1.48,.062,.063,oak);
      for(let n=0;n<7;n++) {
        const u=x+k*(n+.5)*.213;
        r(u,h-.09+rand()*.13,-16.58,.19,.33,.082,tint(0x63783a,.71+rand()*.5),6);
        if(rand()<.48)r(u,h,-16.382,.071,.134,.046,rand()<.5?0xdc8949:0xe6af63,7);
      }
    }
    r(x,1.08,-21,2.44,2.55+rand()*2,1.08,0x677e4c,9);
  }
}
function fit(plan,y,item) {
  const {kind,u,v,variant:k,turn}=item,a=turn*Math.PI/2;
  const w=turn%2?item.d:item.w,d=turn%2?item.w:item.d;
  const f=join(plan,y,u,v,a),{p,b,r,face}=f,rand=randomStream(3328+Math.floor(117*u+371*v));
  const table=(h=.792,col=oak)=>{
    for(const s of both) for(const j of both)b(s*(w/2-.112),0,j*(d/2-.109),.102,h,.109,walnut);
    b(0,h-.128,0,w-.127,.09,d-.132,beam);b(0,h-.079,0,w,.079,d,col);
    return h;
  };
  const vial=(x,h,z,s,col)=>{
    surface(0);
    r(x,h,z,.071*s,.21*s,.075*s,col,8);r(x,h+.21*s,z,.075*s,.047*s,.036*s,col,8);
    r(x,h+.257*s,z,.036*s,.069*s,.035*s,col,8);r(x,h+.327*s,z,.042*s,.043*s,.039*s,oak,7);
    b(x,h+.082*s,z+.071*s,.091*s,.066*s,.009,cream);
  };
  const hammer=(x,h,z)=>{
    b(x,h,z,.045,.044,.535,pine);b(x,h+.012,z-.24,.23,.097,.085,iron);
  };
  surface(61);
  if(kind==='hand-pump') {
    // Wheel bands and spokes in the vertical plane, fore and aft
    // axles, copper air vessel, brass delivery fitting and rocking beam.
    const red=0x90372c;
    for(const z of [-1.02,1.02]){
      b(0,.48,z,1.94,.096,.094,iron);
      for(const s of both){
        const pt=(j,R,t)=>p(s*.88+t,.53+Math.sin(j*TAU/20)*R,z+Math.cos(j*TAU/20)*R);
        for(let j=0;j<20;j++){
          for(const t of [-.051,.051])quad(pt(j,.451,t),pt(j,.53,t),pt(j+1,.53,t),pt(j+1,.451,t),red);
          quad(pt(j,.53,-.051),pt(j,.53,.051),pt(j+1,.53,.051),pt(j+1,.53,-.051),iron);
          if(!(j%2))quad(pt(j-.4,.061,0),pt(j-.14,.46,0),pt(j+.14,.46,0),pt(j+.4,.061,0),oak);
        }
        b(s*.88,.446,z,.224,.168,.17,red);
      }
    }
    b(0,.57,0,1.37,.17,2.67,red);
    b(0,.74,0,1.23,.43,1.98,oak);
    for(const h of [.77,1.06])b(0,h,0,1.265,.058,2.021,iron);
    for(const s of both){
      r(0,1.17,s*.54,.138,.358,.127,brass);
      r(0,1.528,s*.54,.051,.292,.051,iron);
      b(0,1.82,s*1.56,1.95,.076,.1,oak);
      b(s*.35,1.17,0,.094,.68,.135,red);
    }
    r(0,1.17,0,.235,.478,.234,0xb56938,14);
    r(0,1.648,0,.234,.134,.062,0xd89056,14);
    b(0,1.82,0,.146,.106,3.18,red);
    b(.405,1.29,0,.49,.102,.112,brass);
    b(.627,1.266,0,.062,.153,.161,brass);
  } else if(kind==='fire-gear') {
    for(const h of [1.49,1.97])b(0,h,0,3.77,.088,.084,oak);
    for(let i=-6;i<=6;i++)b(i*.27,1.58,0,.052,.389,.064,pine);
    for(const s of both)b(s*1.46,1.39,-.064,.078,.112,.37,iron);
    b(0,1.07,0,3.77,.08,.09,walnut);
    for(let i=-3;i<=3;i++){
      const x=i*.485;
      b(x,.969,.081,.046,.156,.17,iron);
      for(const s of both)b(x+s*.108,.869,.123,.032,.139,.029,iron);
      b(x,.985,.123,.249,.029,.032,iron);
      r(x,.518,.123,.141,.351,.181,brown,9);
      r(x,.869,.123,.186,.042,.186,iron,9);
      r(x,.911,.123,.165,.008,.165,beam,9);
    }
  } else if(kind==='arms'){
    b(0,0,0,w,.21,d,walnut);
    for(const s of both)b(s*(w/2-.073),.21,0,.12,1.27,.36,oak);
    b(0,1.34,-.112,w,.126,.103,walnut);
    for(let i=-2;i<=1;i++){
      const x=i*.384+.196;
      b(x,.21,.015,.14,.39,.149,oak);
      b(x,.6,.015,.084,.77,.096,walnut);
      r(x,1.37,.015,.027,.319,.025,iron);
      b(x,.884,.089,.054,.18,.067,iron);
      b(x,1.34,.086,.113,.031,.06,brass);
    }
  } else if(kind==='tobacco'){
    b(0,0,-.04,w,1.96,d-.08,walnut);
    for(let j=0;j<5;j++)for(let i=-1;i<=1;i++){
      const x=i*.481,h=.12+j*.31;
      b(x,h,.249,.453,.284,.087,oak);
      b(x,h+.151,.296,.211,.077,.012,cream);
      b(x,h+.078,.307,.135,.037,.046,brass);
    }
    b(0,1.71,.24,w-.06,.22,.089,green);
    inscription('TRAFIKA',(x,y)=>p(x*.017,1.76+y*.012,.29),cream);
    for(let i=-1;i<=1;i++)b(i*.44,1.96,0,.391,.112,.251,i?pine:cream);
  } else if(kind==='mailbags') {
    // Slatted stand keeps the canvas clear of wet boards. A lead seal
    // and a destination ticket are tied into each gathered mouth.
    for(const x of both)b(x*.39,0,0,.1,.12,d,beam);
    for(let i=-3;i<=3;i++)b(0,.12,i*.17,w,.054,.15,oak);
    surface(0);
    for(const s of both){
      const x=s*.156,z=s*.266,h=s>0?.7:.51;
      r(x,.174,z,.21,h,.286,0xab9672,12);
      r(x,.174+h,z,.286,.14,.065,0xc3ab84,12);
      r(x,.314+h,z,.07,.11,.115,0xb79c72,12);
      r(x,.306+h,z,.084,.033,.076,walnut);
      b(x+.099,h+.232,z,.017,.19,.013,beam);
      b(x+.112,h+.191,z,.015,.116,.145,cream);
      b(x+.126,h+.231,z,.014,.018,.088,ink);
      r(x+.102,h+.158,z,.029,.039,.03,iron);
    }
  } else if(kind==='writing-slope'){
    const h=table();
    // All papers lie on the sloping baize, towards the seated writer.
    const at=(x,z,lift=0)=>p(x,h+.051-.15*z+lift,z);
    function sheet(x,z,w,d,lift,col){
      quad(at(x-w,z-d,lift),at(x+w,z-d,lift),at(x+w,z+d,lift),at(x-w,z+d,lift),col);
    }
    b(0,h,-.285,1.19,.094,.041,oak);
    for(const side of both)tri(p(side*.595,h,-.305),at(side*.595,-.305),at(side*.595,.305),oak);
    sheet(0,0,.595,.305,0,walnut);
    surface(0);
    sheet(0,0,.55,.259,.004,green);
    sheet(-.087,0,.145,.211,.008,linen);
    for(let j=0;j<6;j++)sheet(-.101,-.166+j*.034,j===5?.067:.104,.003,.011,ink);
    b(0,h+.005,.307,1.19,.032,.026,brass);
    for(let j=0;j<5;j++)b(-.868,h+.012*j,.044,.31,.012,.392,cream,.027*j);
    b(.837,h,-.08,.359,.042,.21,walnut);
    for(const x of [.77,.91])r(x,h+.042,-.08,.061,.091,.046,x<.8?ink:brass);
    b(.77,h+.127,-.08,.011,.182,.013,oak);
    b(.829,h,.172,.29,.013,.016,beam,-.13);
  } else if(kind==='postal-counter') {
    const h=table(1.01,walnut);
    b(0,0,.34,w-.12,.94,.086,beam);
    for(let i=-3;i<=3;i++){
      b(i*.83,.1,.39,.771,.72,.043,oak);
      b(i*.83,.17,.415,.641,.58,.027,walnut);
    }
    // A low oak grille separates the cash and parcel bays. The centre
    // stays open for conversation, payment and passing a letter across.
    for(const side of both){
      const x=side*1.91;
      for(const dx of [-1.05,1.05])b(x+dx,h,.34,.084,1.13,.082,walnut);
      for(const y of [h,h+.98])b(x,y,.34,2.1,.074,.08,oak);
      for(let j=-5;j<=5;j++)b(x+j*.18,h+.074,.34,.021,.906,.022,brass);
      b(x,h+1.054,.34,2.23,.049,.125,beam);
    }
    b(0,h+1.054,.34,1.74,.049,.125,beam);
    b(0,h+.966,.447,1.36,.229,.087,green);
    inscription('POCZTA',(x,y)=>p(x*.018,h+1.024+y*.013,.501),cream);
    // A double-pan letter balance, its weights, ledger and handstamp.
    surface(0);
    b(-1.48,h,0,.87,.065,.39,green);
    r(-1.48,h+.065,0,.058,.33,.036,brass);
    b(-1.48,h+.395,0,.63,.033,.047,brass);
    for(const s of both){
      r(-1.48+s*.31,h+.428,0,.022,.047,.022,brass);
      r(-1.48+s*.31,h+.475,0,.082,.044,.149,brass,14);
    }
    for(let j=0;j<4;j++)r(-.86+j*.11,h,.11,.044,.12-j*.019,.04,brass);
    book(f,.32,h,0,1.27);
    b(-.207,h,0,.403,.044,.301,walnut);
    b(-.207,h+.044,0,.379,.01,.279,linen);
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
      const x=-.351+i*.072,z=-.088+j*.088;
      b(x,h+.054,z,.061,.004,.077,j===2?blue:0x954431);
      b(x,h+.058,z,.032,.003,.042,cream);
    }
    b(.96,h,.04,.21,.034,.15,ink);
    r(.96,h+.034,.04,.062,.091,.027,walnut);
    r(.96,h+.125,.04,.047,.046,.04,walnut);
    for(let i=0;i<3;i++){
      const x=1.81+i*.09,z=.025*i;
      b(x,h+i*.124,z,.68,.116,.43,i===2?pine:cream);
      b(x,h+i*.124,z,.017,.124,.439,brown);
      b(x,h+i*.124,z,.69,.124,.016,brown);
    }
  } else if(kind==='pigeonholes'){
    b(0,0,-d/2+.03,w,2.36,.06,beam);
    b(0,0,0,w,.73,d,walnut);
    for(let j=0;j<=5;j++)b(0,.73+j*.32,0,w,.04,d,oak);
    for(let i=0;i<=7;i++)b(w*(i/7-.5),.73,0,.035,1.63,d,oak);
    surface(0);
    for(let j=0;j<5;j++)for(let i=0;i<7;i++){
      const x=w*((i+.5)/7-.5),h=.77+j*.32;
      b(x,h-.04,d/2,.143,.035,.009,brass);
      const n=Math.floor(rand()*5);
      for(let k=0;k<n;k++)b(x,h+k*.033,.083+rand()*.037,.32,.032,.32,k%2?linen:cream);
    }
  } else if(kind==='schooldesk') {
    for(const s of both) {
      b(s*.818,0,0,.083,.082,d,walnut);
      b(s*.818,0,-.22,.088,.698,.233,oak);
      b(s*.818,0,.31,.092,.406,.147,walnut);
    }
    b(0,.589,-.158,w,.126,.278,oak);
    b(0,.705,-.235,w,.057,.496,tint(pine,.85+.18*rand()));
    b(0,.362,.302,w,.075,.298,oak);
    b(0,.183,-.057,w-.14,.071,.112,walnut);
    for(const s of both) {
      const x=.487*s;
      r(x+.242,.756,-.401,.045,.025,.049,ink);
      if((k+s)%4===0)book(f,x,.764,-.19,.73);
      else if(rand()<.8) {
        b(x,.762,-.18,.366,.024,.258,walnut);
        b(x,.787,-.18,.321,.009,.214,slate);
        b(x+.214,.764,-.196,.019,.019,.128,white,.132);
      }
    }
  } else if(kind==='board') {
    b(0,.92,0,w,1.62,.115,beam);b(0,.984,.059,w-.14,1.479,.032,slate);
    b(0,.9,.095,w+.07,.082,.255,oak);
    surface(0);
    for(const [word,h,size] of [['SARNÓW',2.07,.026],['A  B  C  D  E  F',1.68,.018],['2   4   6   8   10',1.23,.017]])
      inscription(word,(i,h0)=>p(i*size,h+h0*size,.078),0xe8e4c7);
    for(let j=0;j<3;j++)b(-1.18+j*.15,.986,.143,.101,.018,.017,cream);
    b(.83,.984,.147,.287,.089,.101,walnut);
    for(const k of both)b(k*1.5,1.61,.08,.312,.01,.006,white);
  } else if(kind==='abacus') {
    for(const s of both) {
      b(s*.565,0,0,.074,1.78,.083,walnut);b(s*.565,.014,0,.163,.087,.487,oak);
    }
    for(const h of [.626,1.714])b(0,h,0,w,.066,.086,oak);
    for(let j=0;j<10;j++) {
      b(0,.762+j*.098,0,1.14,.015,.016,iron);
      for(let i=0;i<10;i++) r(-.491+i*.073+(i<=j?0:.313),.727+j*.098,0,.036,.07,.036,i<5?brown:pine,7);
    }
  } else if(['writing','lectern','council','medical','tools','goods','dispense','compound'].includes(kind)) {
    const h=table(kind==='lectern'?.932:kind==='goods'||kind==='dispense'?.994:.807);
    if(kind==='tools') {
      for(let j=0;j<5;j++)hammer(-1.46+.41*j,h,0);
      for(let j=0;j<3;j++)b(1.09,h+.081*j,0,.906,.073,.166,iron);
    } else if(kind==='dispense'||kind==='goods'||kind==='compound') {
      if(kind!=='compound') {
        b(0,.1,.41,w-.08,h-.18,.074,walnut);
        for(let i=-3;i<=3;i++)b(i*.742,.19,.46,.679,.638,.043,oak);
      }
      const x=-w*.269;
      r(x,h,0,.197,.057,.157,brass);r(x,h+.05,0,.025,.641,.025,brass);
      b(x,h+.674,0,.746,.038,.047,brass);
      for(const k of both) {
        r(x+k*.323,h+.28,0,.009,.394,.009,brass,6);
        r(x+k*.323,h+.246,0,.081,.076,.158,brass);
      }
      if(kind==='goods'){
        for(let j=0;j<5;j++)b(1.51,h+.076*j,0,1.16,.074,.61,j%2?blue:cream);
        b(-.691,h,0,.63,.092,.44,walnut);
        b(-.691,h+.092,-.205,.63,.41,.046,pine);
        for(let j=-4;j<=4;j++)b(-.691+j*.064,h+.092,.01,.053,.048,.327,brown);
        for(let i=0;i<3;i++){
          const z=-.2+i*.152;
          b(.551,h,z,.331,.027,.027,oak);
          r(.726,h,z,.061,.12,.052,i?brown:cream);
          r(.726,h+.12,z,.042,.009,.042,ink);
        }
      }
      else {
        for(let j=0;j<4;j++) vial(.136+j*.186,h,-.19,.75+.22*rand(),j%2?green:brown);
        r(.326,h,.108,.13,.188,.192,white);r(.38,h+.142,.108,.048,.274,.047,linen);
      }
      if(w>3)book(f,.07,h,.101,.94);
    } else {
      surface(0);
      b(0,h,0,w*.57,.014,d*.76,green);
      book(f,0,h+.017,0,1.17);
      for(let i=0;i<3;i++) b(-w*.383,h+.062*i,-.046,.35,.059,.277,[brown,blue,walnut][i],.054*i);
      r(.421,h+.014,-.17,.066,.099,.059,ink);
      b(.421,h+.092,-.17,.015,.19,.016,walnut);
      if(kind==='medical') {
        vial(.713,h,.06,.923,brown);
        r(.657,h,-.273,.129,.163,.066,beam);r(.657,h+.162,-.273,.064,.104,.034,walnut);
      }
      if(kind==='writing' && k===1) for(let j=0;j<4;j++) b(.812,h+j*.042,.064,.452,.043,.519,linen);
    }
  } else if(['medicine','wares','cabinet','books'].includes(kind)) {
    const med=kind==='medicine',books=kind==='books',store=kind==='wares';
    b(0,0,-d/2+.033,w,2.23,.07,beam);
    for(const k of [-1,0,1]) b(k*(w/2-.041),0,0,.082,2.33,d,walnut);
    b(0,2.28,0,w+.09,.09,d+.058,oak);
    if(!books) {
      b(0,0,0,w,.881,d-.042,oak);
      for(let j=0;j<4;j++)for(let i=0;i<8;i++) {
        const x=(i-3.5)*w/8,h=.034+j*.207;
        b(x,h,d/2,w/8-.019,.189,.043,walnut);
        b(x,h+.052,d/2+.032,.123,.074,.026,brass);
        b(x,h+.07,d/2+.049,.088,.041,.009,cream);
      }
    }
    for(let j=books?0:2;j<5;j++) {
      const h=.104+j*.44;
      b(0,h-.07,0,w,.07,d,pine);
      for(const side of both) {
        const n=books?Math.floor(w*4):Math.floor(w*2);
        for(let i=0;i<n;i++) {
          if(rand()<.09)continue;
          const step=(w*.5-.14)/n,x=side*(.063+(i+.5)*step);
          if(med)vial(x,h,.058,.689+rand()*.413,[brown,green,cream,0x594130][(j+i)%4]);
          else if(books||kind==='cabinet') {
            const H=.232+rand()*.15;
            b(x,h,0,step-.009,H,d*.784,[blue,brown,green,beam,pine][(i+j)%5]);
            for(const y of [.044,H-.08])b(x,h+y,d*.396,step-.019,.015,.013,brass);
          } else {
            r(x,h,0,step*.39,.244,step*.414,i%3?brown:green);
            r(x,h+.244,0,step*.416,.049,step*.414,pine);
          }
        }
      }
    }
    if(!store&&!books&&!med)for(const k of both) {
      b(k*w/4,.883,d/2,w/2-.03,1.376,.037,walnut);
      b(k*w/4,.974,d/2+.022,w/2-.21,1.19,.033,oak);
      b(k*.089,1.43,d/2+.047,.072,.163,.041,brass);
      r(k*.089,1.474,d/2+.077,.021,.036,.021,ink);
    }
  } else if(kind==='couch') {
    table(.54,walnut);b(0,.544,0,w,.19,d,green);b(-.822,.732,0,.517,.118,d-.08,linen);
    for(let i=-1;i<=1;i++)b(.711,.734+.031*i,0,.423,.031,d-.04,white);
  } else if(kind==='anvil') {
    r(0,0,0,.308,.616,.278,walnut);
    for(const h of [.073,.529])r(0,h,0,.314,.052,.31,iron);
    b(0,.624,0,.59,.096,.35,iron);b(0,.715,0,.337,.174,.253,iron);
    b(0,.861,0,.762,.112,.303,iron);b(-.426,.886,0,.262,.08,.155,iron);
    hammer(.067,.976,.01);
  } else if(kind==='forge') {
    surface(37);b(0,0,0,w,.81,d,0x945740);b(0,.813,-.66,w,2.26,.417,0x845442);
    b(0,.815,0,w,.087,d,iron);b(0,1.737,0,w,.29,d,beam);
    r(0,2.027,0,1.03,.734,.44,iron,8);b(0,2.737,0,.76,.31,.78,iron);
    for(let i=0;i<53;i++) {
      surface(i%4?0:62);r(rand()*1.24-.62,.883,.619*rand()-.28,.119,.092+rand()*.118,.067,i%4?ink:0xfd872a,6);
    }
    surface(0);b(0,.979,.488,1.79,.045,.057,iron);
  } else if(kind==='tub'||kind==='coal') {
    if(kind==='tub') {
      r(0,0,0,.386,.685,.447,oak,14);
      for(const h of [.11,.56])r(0,h,0,.449,.057,.45,iron,14);
      r(0,.685,0,.393,.014,.395,blue,14);
    } else {
      b(0,0,0,w,.34,d,walnut);
      for(let i=0;i<41;i++)r((rand()-.5)*(w-.21),.304,(rand()-.5)*(d-.23),.135,.143,.072,iron,6);
    }
  } else if(kind==='wheel') {
    const pt=(j,r,t)=>p(Math.cos(j*TAU/24)*r,.834+Math.sin(j*TAU/24)*r,t);
    for(let j=0;j<24;j++) {
      for(const side of both)quad(pt(j,.717,.091*side),pt(j+1,.717,.091*side),pt(j+1,.827,.091*side),pt(j,.827,.091*side),oak);
      quad(pt(j,.827,-.093),pt(j+1,.827,-.093),pt(j+1,.827,.093),pt(j,.827,.093),iron);
      if(j%2===0)tri(pt(j,0,0),pt(j,.774,0),pt(j+.328,.774,0),pine);
    }
    b(0,.71,0,.235,.235,.41,oak);
  } else furnish(y,{kind,u,v,w,d,variant:k},(y,u,v,t)=>join(plan,y,u,v,t+a));
  surface(0);
}
export function buildVillageRooms(plan,terrain) {
  const y=plan.base(terrain);
  for(const [i,floor] of plan.levels.entries()) {
    const base=y+i*stair.rise;
    if(!i) openShell(plan.id,terrain,()=>shell(plan,base,floor,i),true);
    else shell(plan,base,floor,i);
    for(const item of floor.items)if(!item.kind.startsWith('trade-'))fit(plan,base,item);
    if(plan.holding!==undefined){
      const detail=homes.some(([n])=>n===plan.holding)?homeDetail:tradeDetail;
      detail(plan.holding,plan,base,join);
    }
  }
  if(plan.levels.length>1)stairs(plan,y);
  surface(0);
}
