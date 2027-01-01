import {storey} from './palaceStairs.js';
import {quad} from './mesh.js';

const oak=0x794d33, dark=0x462d24, brass=0xb9965a, iron=0x393b3a;
const linen=0xfff4dc, silver=0xb9beb9, marble=0xd6cfba, baize=0x325047;

function cloche({B,R,use},x,y) {
  use(69);
  R(x,0,y,.198,.025,.235,silver,12);
  R(x,0,y+.025,.21,.128,.136,0x919894,12);
  R(x,0,y+.153,.136,.039,.038,silver,12);
  B(x,0,y+.192,.081,.039,.036,brass);
}

// The car is at the upper landing. Both halves of the timber shaft
// surround the same opening in the floor, including the weight channel.
function lift(f,w,d,upper) {
  const {B,R,p,use}=f;
  const h=upper?3.24:storey;
  B(0,-.585,0,w,.09,h,dark);
  for(const i of [-1,1]) {
    B(i*.705,0,0,.11,d,h,oak);
    B(i*.622,.559,0,.1,.13,h,dark);
  }
  B(.49,.541,0,.17,.108,h,oak);
  B(-.51,.547,0,.145,.12,h,oak);
  B(-.015,.538,0,.85,.105,.863,oak);
  B(-.015,.538,1.92,.85,.105,h-1.92,oak);
  B(-.015,.572,.86,.96,.178,.062,dark);
  B(-.015,.543,upper?1.93:.922,.85,.075,.998,0x926644);
  B(-.015,.591,upper?1.99:.988,.234,.06,.041,brass);
  // Brass call bell, wire and pull beside the hatch.
  use(69);
  B(-.64,.655,1.99,.034,.104,.04,brass);
  R(-.64,.697,1.855,.085,.136,.026,brass,8);
  B(-.64,.697,1.23,.012,.012,.63,iron);
  R(-.64,.697,1.15,.033,.08,.019,dark,6);
  if(!upper)return;
  use(61);
  B(0,0,h,w+.045,d+.04,.094,dark);
  B(-.015,0,.888,.866,1.01,.054,oak);
  B(-.015,0,1.381,.866,1.01,.05,oak);
  B(-.015,0,1.862,.866,1.01,.054,oak);
  cloche(f,0,.942);
  cloche(f,0,1.431);

  // Exposed hand rope on the head sheave. The weight runs behind it.
  use(69);
  B(.488,.31,1.18,.048,.15,1.82,iron);
  B(.488,.31,.46,.16,.182,.72,iron);
  B(.49,.63,3.01,.054,.172,.05,brass);
  for(const i of [-1,1])B(.49+i*.159,.694,.77,.019,.019,2.24,0xb69769);
  B(.49,.694,.759,.334,.019,.022,0xb69769);
  const point=(a,r)=>p(.49+Math.cos(a)*r,.711,3.01+Math.sin(a)*r);
  for(let j=0;j<12;j++) {
    const a=j*Math.PI/6,b=(j+1)*Math.PI/6;
    quad(point(a,.171),point(b,.171),point(b,.133),point(a,.133),brass);
  }
  B(.49,.697,2.873,.026,.024,.274,iron);
  B(.49,.697,2.997,.274,.024,.026,iron);
}

function warmingCupboard({B,use},w,d) {
  use(69);
  B(0,0,0,w,d,.86,iron);
  for(const i of [-1,1]) {
    const x=i*w*.245;
    B(x,d/2,.095,w*.465,.044,.69,0x535451);
    B(x-i*.29,d/2+.049,.38,.035,.066,.156,brass);
    for(let j=0;j<3;j++)B(x,d/2+.024,.61+j*.039,.38,.012,.014,0x272625);
  }
  use(0);
  B(0,0,.86,w+.035,d+.03,.062,marble);
}

function napery({B,use},x,y,n) {
  use(0);
  B(x,0,y,.48,.36,n*.066,linen);
  B(x,0,y+n*.066,.045,.36,.007,0x526274);
  B(x,.181,y,.045,.006,n*.066,0x526274);
}

function pantry({place,detail,lamp},upper) {
  lamp(27,54.75);
  place(23.79,52.96,'E',1.52,1.26,lift,upper);
  place(23.51,56.48,'E',1.54,.67,'press',oak);
  place(25.03,56.97,'N',1.88,.73,'chest',oak);
  detail(25.03,56.97,'N',f=>{
    napery(f,-.43,.95,4);
    napery(f,.29,.95,3);
  });
  place(29.27,52.56,'S',2.76,.82,upper?warmingCupboard:'table',oak);
  detail(29.27,52.56,'S',f=>{
    const y=upper?.922:.79;
    if(upper) {
      f.use(61);
      f.B(-.67,0,y,1.04,.53,.065,0xab8157);
      f.use(69);
      f.B(-.64,0,y+.065,.388,.054,.012,silver);
      f.B(-.944,0,y+.065,.22,.051,.035,dark);
    } else napery(f,-.61,y,2);
    cloche(f,.58,y);
  });
  place(29.2,56.95,'N',2.58,.76,'table',oak);
  detail(29.2,56.95,'N',f=>{
    f.use(69);
    f.B(0,0,.79,1.92,.53,.037,silver);
    f.B(0,0,.827,1.85,.48,.008,baize);
    cloche(f,-.37,.835);
    cloche(f,.37,.835);
  });
}

function china({place,detail,lamp}) {
  lamp(25.5,63.25);
  // Different rims identify the dinner, dessert and breakfast services.
  // A single low-sided stack per pile keeps individual plates out of the mesh.
  place(22.47,63.18,'E',4.33,.62,'shelf',oak);
  detail(22.47,63.18,'E',({B,R,use})=>{
    use(0);
    for(let j=0;j<4;j++)for(let i=0;i<6;i++) {
      const x=(i-2.5)*.661, y=.2+j*.44;
      const rim=[0x385778,0xa28343,0x526549][i>>1];
      const r=.19-j*.017,h=.12+((i+j)%3)*.051;
      R(x,0,y,r*.9,h,r,linen,8);
      R(x,0,y+h,r,.022,r+.013,rim,8);
      R(x,0,y+h+.022,r-.012,.006,r-.014,linen,8);
    }
    for(let i=-1;i<=1;i++) {
      B(i*1.323,.321,.096,.196,.026,.082,brass);
      for(let n=0;n<i+2;n++)B(i*1.323+(n-(i+1)/2)*.031,.336,.11,.012,.006,.054,dark);
    }
  });
  place(28.47,63.26,'W',4.33,.72,'press',dark);
  place(25.5,64.34,'N',2.32,1.08,'table',oak);
  detail(25.5,64.34,'N',f=>{
    f.use(0);
    f.B(0,0,.79,2.12,.88,.013,baize);
    napery(f,-.55,.803,3);
    f.R(.38,0,.803,.198,.068,.237,linen,10);
    f.R(.38,0,.871,.237,.013,.237,brass,10);
  });
}

function kredens({place,detail,lamp}) {
  lamp(27,49.5);
  place(23.54,50.34,'E',2.59,.79,'chest',oak);
  detail(23.54,50.34,'E',f=>{
    const {B,use}=f;
    use(0);
    B(0,0,.95,2.62,.8,.064,marble);
    B(-.651,0,1.014,1.03,.54,.044,dark);
    B(-.651,0,1.058,.99,.503,.006,baize);
    use(69);
    for(let i=0;i<8;i++) {
      const x=-1.06+i*.116;
      B(x,.046,1.064,.036,.272,.018,silver);
      B(x,-.148,1.064,.073,.116,.029,silver);
    }
    cloche(f,.48,1.014);
    // Bell board above the slab, with an individual flag for each pull.
    use(61);
    B(0,-.379,1.57,1.27,.109,.456,dark);
    for(let i=-2;i<=2;i++) {
      B(i*.224,-.319,1.65,.181,.022,.285,linen);
      B(i*.224,-.295,1.735,.053,.03,.147,i===1?0x953b2b:iron);
    }
  });
  place(30.41,49.48,'W',3.85,.86,'table',oak);
  detail(30.41,49.48,'W',f=>{
    f.use(0);
    f.B(0,0,.79,3.88,.875,.06,marble);
    for(const x of [-1.36,-.61,.14])cloche(f,x,.85);
    napery(f,1.23,.85,3);
  });
  place(24.92,51.46,'N',1.46,.75,'desk',baize);
  place(24.92,50.71,'S',.448,.448,'stool');
  detail(24.92,51.46,'N',({B,R,use})=>{
    use(0);
    B(0,0,.79,.56,.357,.036,dark);
    for(const i of [-1,1])B(i*.135,0,.826,.26,.33,.012,linen);
    R(-.477,0,.79,.052,.088,.039,iron,6);
  });
  // Lobby table for dishes going in, zinc tray for plate coming out.
  for(const incoming of [true,false]) {
    const e=incoming?23.48:30.52,face=incoming?'E':'W';
    lamp(incoming?25:29,45.5);
    place(e,45.53,face,1.77,.632,'table',oak);
    detail(e,45.53,face,f=>{
      if(incoming) {
        cloche(f,-.43,.79);
        napery(f,.35,.79,2);
      } else {
        f.use(69);
        f.B(0,0,.79,1.51,.54,.046,0x8c918d);
        f.B(0,0,.836,1.46,.496,.009,0x666e6d);
        f.R(-.37,0,.845,.14,.076,.164,linen,8);
      }
    });
  }
}

// Ground-floor family pantry. Keep the cross-route from the back
// passage to the serving door clear of the central marshalling table.
export function familyPantry({place,detail,lamp}) {
  lamp(-4,55.5);
  lamp(-10,55.5);
  place(-1.23,52.61,'S',2.14,.84,warmingCupboard);
  detail(-1.23,52.61,'S',f=>cloche(f,0,.922));
  place(-7.7,52.57,'S',3.36,.76,'chest',oak);
  detail(-7.7,52.57,'S',f=>{
    napery(f,-.99,.95,3);
    napery(f,-.36,.95,4);
    cloche(f,.86,.95);
  });
  place(-7.7,55.5,'S',3.18,1.19,'table',oak);
  detail(-7.7,55.5,'S',f=>{
    f.use(0);
    f.B(0,0,.79,3.2,1.21,.042,marble);
    napery(f,.99,.832,2);
    for(const x of [-1.06,-.4,.26])cloche(f,x,.832);
  });
  place(-10.84,58.44,'N',2.82,.72,'press',dark);
  place(-3.46,58.44,'N',2.75,.72,'press',oak);
  place(-12.38,55.5,'E',3.22,.76,'table',oak);
  detail(-12.38,55.5,'E',f=>{
    napery(f,.97,.79,2);
    for(const x of [-.88,-.31])f.R(x,0,.79,.168,.145,.188,linen,10);
  });
}

export function stateService(kit,level) {
  if(level!==0&&level!==1)return;
  pantry(kit,level===1);
  if(level===1) {
    china(kit);
    kredens(kit);
  }
}
