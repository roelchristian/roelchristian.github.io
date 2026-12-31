// Plate XXXI. The stacks, the two refectory stoves, the long table and
// its sixteen places are drawn on the plate. The contents are inferred.
import {northKit} from './northKit.js';
import {quad,tri,tint,randomStream,surface} from './mesh.js';

const {place,detail,build,furniture,lamp,lights}=northKit(false);
export {build as buildNorthGround,furniture as northGroundFurniture,lights as northGroundLights};
const oak=0x845735, dark=0x452a21, brass=0xc19856, paper=0xf3ddb3, red=0x8f302c;
const green=0x56695e, blue=0x56657a, iron=0x333337, cream=0xf7efdc;
const use=id=>surface(id,3);

// Reuse the catalogue and Roman numerals on the library's printed sheet.
function print(a,b,c,d,id,i=0) {
  use(id);
  tri(a,b,c,i,0xff0000+i,0xffff00+i);
  tri(a,c,d,i,0xffff00+i,0x00ff00+i);
  use(0);
}

function recordCase({B,p},w,d,seed) {
  const rand=randomStream(seed), f=d/2, bays=Math.round(w/.95), pitch=(w-.08)/bays;
  use(61);
  B(0,-f+.028,.04,w,.055,2.51,dark);
  B(0,0,.015,w,d,.146,dark);
  B(0,0,2.517,w,d,.071,oak);
  B(0,0,2.588,w+.046,d+.044,.047,dark);
  for(let j=0;j<=bays;j++) B((j-bays/2)*pitch,0,.16,.074,d,2.357,oak);
  for(let row=0;row<6;row++) {
    const h=.161+row*.39;
    use(61);
    B(0,0,h,w-.04,d-.018,.038,0x96613d);
    // Paired deed boxes or bundles in boards. A recessed front leaves
    // the oak lip visible. Only the exposed ends need separate faces.
    for(let j=0;j<2*bays;j++) {
      if(rand()<.05) continue;
      const x=(j+.5-bays)*pitch/2, a=pitch*.25-.034;
      const y=h+.038, z=f-.026-rand()*.048;
      const top=y+.205+rand()*.12;
      const c=tint([0x6a5546,0x516157,0x7d3c33,0x474448,0xb18d5d][Math.floor(rand()*5)],.8+rand()*.29);
      const front=(l,r,lo,hi,depth,col)=>quad(p(l,depth,lo),p(l,depth,hi),p(r,depth,hi),p(r,depth,lo),col);
      use(0);
      for(const l of [x-a,x+a]) quad(p(l,z,y),p(l,z,top),p(l,.064-f,top),p(l,.064-f,y),tint(c,.72));
      quad(p(x-a,z,top),p(x+a,z,top),p(x+a,.064-f,top),p(x-a,.064-f,top),tint(c,1.17));
      front(x-a,x+a,y,top,z,c);
      if(rand()<.36) {
        front(x-a,x+a,y+.018,top-.019,z+.002,tint(paper,.67+rand()*.28));
        front(x-.014,x+.014,y,top,z+.006,red);
        quad(p(x-.014,z,top+.004),p(x+.014,z,top+.004),p(x+.014,.064-f,top+.004),p(x-.014,.064-f,top+.004),red);
      } else {
        front(x-a,x+a,top-.049,top-.031,z+.003,dark);
        front(x-.079,x+.079,y+.056,y+.153,z+.003,brass);
        print(p(x-.069,z+.005,y+.141),p(x+.069,z+.005,y+.141),p(x+.069,z+.005,y+.067),p(x-.069,z+.005,y+.067),106,(j+row+seed)%12);
      }
    }
  }
}

function register({B,p,R},w,d,col) {
  use(107);
  B(0,0,.8,.624,.424,.023,col);
  use(0);
  B(0,0,.823,.608,.403,.056,paper);
  print(p(-.304,-.201,.88),p(.304,-.201,.88),p(.304,.201,.88),p(-.304,.201,.88),105);
  B(.06,.239,.813,.023,.074,.004,red);
  B(.46,-.13,.8,.146,.129,.027,brass);
  R(.46,-.13,.827,.054,.071,.042,iron);
  R(.46,-.13,.898,.038,.013,.041,brass);
  B(.46,.044,.8,.017,.242,.017,0x39211c);
  B(.46,.177,.8,.013,.024,.009,brass);
  for(let j=0;j<3;j++) B(-.588,-.059,.8+.046*j,.34,.244,.045,j===1?green:paper);
  B(-.588,-.059,.938,.026,.248,.005,red);
  R(-.588,.008,.944,.032,.009,.029,red);
}

// 10. Free-standing stacks in the outer range.
for(const [i,e] of [-10.46,-7.78,-5.16].entries())
  place(e,-39.065,'E',2.93,.5,recordCase,12+i);

// The map-room door opens between two presses. Leave the centre clear
// from the threshold to the north cases and across to the inner store.
place(-7.11,-28.61,'N',1.66,.47,recordCase,15);
place(-3.12,-28.61,'N',2.72,.47,recordCase,16);
place(-3.97,-33.48,'S',4.34,.49,recordCase,25);
detail(-4.61,-30.99,'S',4.82,3.51,'rug',0x48605c);
// A register can be consulted by the west window without carrying it
// across the passage to the archivist’s other table.
place(-9.47,-30.94,'S',2.39,.86,'desk',green);
detail(-9.52,-30.94,'S',0,0,register,red);
detail(-8.61,-31.09,'S',0,0,'lamp');
place(-9.48,-30.03,'N',.54,.54,'chair',green);
detail(-9.47,-31.469,'S',1.41,1.41,'picture','estate');
place(-10.73,-32.81,'E',1.48,.63,'press',dark);
place(.06,-38.9,'W',4.08,.54,recordCase,17);
place(-1.48,-40.65,'S',2.22,.72,'chest',dark);
place(1.27,-39.16,'E',3.48,.5,'press',oak);
place(4.19,-38.88,'W',3.89,.51,recordCase,18);
place(3.56,-33.416,'S',3.58,.58,recordCase,19);
place(8.4,-33.42,'S',1.97,.59,'press',dark);
place(9.35,-32.55,'W',.94,.59,recordCase,20);
place(3.89,-31.05,'S',1.99,1.07,'table',oak);
detail(3.94,-31.05,'S',0,0,register,red);
place(3.91,-30.08,'N',.55,.55,'chair',green);
place(7.72,-28.69,'N',1.7,.59,'chest',oak);
detail(7.72,-28.29,'N',1.52,1.06,'picture','estate');
for(const [e,s] of [[-6.52,-38.92],[-1.4,-38.72],[2.78,-38.93],[-5.28,-30.87],[5.44,-31.06]]) lamp(e,s);

// 11. Daylight falls from the librarian's left onto the accession book.
place(3.36,-27.3,'S',2.9,.6,recordCase,21);
place(2.02,-26.3,'E',1.03,.65,'press',dark);
place(3.46,-21.45,'N',2.95,.66,'press',oak);
place(8.32,-21.73,'N',1.08,1.04,'stove',0xbac4aa);
place(8.16,-27.06,'S',1.62,.81,'chest',dark);
detail(5.53,-24.1,'S',4.13,3.75,'rug',green);
place(7.05,-24.47,'N',2.1,1.07,'desk',green);
detail(6.98,-24.44,'N',0,0,register,green);
detail(7.86,-24.23,'N',0,0,'lamp');
place(7.05,-25.41,'S',.71,.66,'armchair',green);
place(6.06,-23.42,'N',.53,.56,'chair',green);
place(3.07,-22.65,'E',.78,.82,'armchair',red);
detail(5.97,-21.025,'N',1.29,1.02,'picture',blue);
lamp(5.52,-24.33);

// 19. The steward's lockable document cupboard, counter and day book.
place(10.64,-32.99,'E',1.39,.64,'press',oak);
place(14.83,-32.88,'W',1.49,.65,recordCase,22);
place(12.82,-29.99,'N',2.29,.98,'desk',green);
detail(12.82,-29.99,'N',0,0,register,red);
detail(11.97,-29.74,'N',0,0,'lamp');
place(12.92,-29.15,'S',.63,.62,'armchair',red);
place(12.09,-31.22,'S',.53,.53,'chair',green);
place(14.77,-29.87,'W',1.64,.67,'chest',oak);
detail(11.38,-33.806,'S',.67,.68,'picture',green);
detail(14.77,-29.87,'W',0,0,register,dark);
lamp(13.25,-31.24);

function supper({B,R},w,d,n,formal) {
  if(formal) {
    use(0);
    B(0,0,.8,w+.024,d+.019,.009,cream);
    for(const side of [-1,1]) {
      B(0,side*d/2,.573,w+.02,.018,.23,cream);
      B(0,side*(d/2+.011),.617,w,.006,.017,red);
    }
  }
  const y=formal?.81:.8;
  for(const side of [-1,1]) {
    for(let i=0;i<n;i++) {
      const x=(i-(n-1)/2)*(w-.51)/n,z=side*(d/2-.184);
      use(0);
      R(x,z,y,.077,.021,.124,formal?blue:0xc7c0aa,12);
      R(x,z,y+.021,.124,.009,.113,cream,12);
      R(x+side*.207,z-side*.122,y,.036,.098,.045,formal?0xa0bab7:0x9a633e,8);
      use(69);
      B(x+side*.151,z,y,.014,.158,.008,0xb6afa5);
      B(x-side*.154,z,y,.017,.186,.009,0x99938c);
      use(0);
      if(formal) B(x,z,y+.03,.104,.164,.017,0xeee9da);
    }
  }
  for(const x of n>4?[-2.48,0,2.48]:[0]) {
    use(0);
    R(x,0,y,.088,.176,.129,0xd4ae79);
    R(x,0,y+.176,.129,.078,.073,0xe8d2a8);
    R(x,0,y+.254,.073,.042,.079,0x946549);
    B(x+.134,0,y+.16,.108,.036,.026,0xd4ae79);
    B(x+.18,0,y+.085,.021,.036,.084,0xd4ae79);
    B(x+.154,0,y+.074,.076,.036,.023,0xd4ae79);
  }
}

// 20. Linen and chairs for the upper servants. Keep the steward's door
// and that from the cross passage clear of the chairs pulled back.
place(18.78,-30.78,'S',2.94,1.11,'table',dark);
detail(18.78,-30.78,'S',2.94,1.11,supper,3,true);
for(const e of [17.94,18.78,19.62]) for(const side of [-1,1])
  place(e,-30.78+side*.9,side===1?'N':'S',.49,.51,'chair',red);
place(20.78,-31.06,'W',2.22,.74,'chest',oak);
place(16.2,-29.74,'E',1.4,.65,'press',oak);
detail(21.322,-31.06,'W',1.44,.89,'picture',green);
lamp(18.78,-30.78);

// 21. The long common table, two tiled stoves and a crockery press.
place(18.935,-39.01,'S',7.81,1.46,'table',oak);
detail(18.935,-39.01,'S',7.81,1.46,supper,8,false);
for(let j=0;j<8;j++) for(const side of [-1,1])
  place(18.935+(j-3.5)*.92,-39.01+side*1.02,side===1?'N':'S',.47,.39,'chair',0x9c724b);
for(const e of [13.88,20.01]) place(e,-36.82,'N',.9,.64,'stove',0xc5c7aa);
place(13.79,-39.78,'E',2.13,.71,'press',oak);
place(24.24,-39.07,'W',3.25,.71,'chest',oak);
for(const e of [16.93,20.91]) lamp(e,-39.01);

function boots({B,R},w,d) {
  use(61);
  for(const h of [.07,.78,1.49]) B(0,0,h,w,d,.065,oak);
  for(const i of [-1,1]) B(i*(w/2-.04),0,.02,.08,d,1.52,dark);
  B(0,-d/2+.03,.1,w-.1,.044,1.4,dark);
  for(let j=0;j<4;j++) for(const h of [.135,.845]) for(const i of [-1,1]) {
    if(!j && h>.5) continue;
    const x=(j-1.5)*w*.223+i*.084;
    const col=j===1?0x4b2d20:0x282325;
    use(107);
    B(x,-.061,h,.107,.106,.044,iron);
    B(x,.022,h+.024,.126,.282,.055,col);
    R(x,-.06,h+.079,.067,.391,.076,col,8);
    R(x,-.06,h+.47,.082,.045,.082,tint(col,1.46),8);
    use(61);
    R(x,-.06,h+.515,.056,.042,.048,oak,8);
  }
}

function bells({B,R},w) {
  use(61);
  B(0,.055,1.52,w,.083,.84,dark);
  B(0,.103,1.569,w-.086,.024,.739,oak);
  for(let j=0;j<6;j++) {
    const x=(j-2.5)*(w-.18)/6;
    use(69);
    B(x,.143,1.947,.023,.051,.32,iron);
    B(x,.2,2.011,.028,.142,.024,iron);
    R(x,.27,1.848,.108,.157,.046,brass,10);
    R(x,.27,1.815,.113,.033,.104,brass,10);
    R(x,.27,1.767,.025,.048,.026,dark,8);
  }
}

// 22, 31, 32 and 34. The model has a separate boot room, and divides
// the far corner into a bedroom and dressing room off a small lobby.
place(22.23,-31.4,'E',2.7,.54,boots);
place(23.13,-33.32,'S',2.02,.62,boots);
place(25.93,-29.73,'W',1.39,.59,'chest',dark);
place(23.43,-29.48,'N',2.46,.49,'bench',oak);
place(25.26,-29.45,'N',.64,.61,'chair',dark);
lamp(24.08,-31.34);
place(29.21,-32.05,'W',2.42,.53,'chest',oak);
detail(29.55,-32.05,'W',2.13,0,bells);
place(27.06,-30.03,'E',1.61,.61,'press',oak);
place(28.95,-29.78,'W',.69,.72,'armchair',green);
lamp(28.11,-31.06);
place(31.63,-40.45,'W',1.12,2.04,'bed',blue);
place(29.72,-40.66,'S',.65,.64,'chest',oak);
detail(29.72,-40.66,'S',0,0,'lamp');
place(32.36,-37.11,'N',1.25,.72,'press',oak);
place(30.24,-37.16,'N',1.69,.65,'chest',oak);
place(32.45,-39.44,'W',.58,.58,'chair',blue);
detail(31.45,-38.78,'S',1.69,2.25,'rug',blue);
lamp(31.16,-38.89);
place(25.63,-39.67,'E',1.87,.68,'press',oak);
place(27.49,-40.58,'S',1.59,.76,'washstand',oak);
place(28.05,-38.6,'N',.51,.48,'chair',green);
lamp(26.98,-39.61);

// 28. A screened closet and basin on the court side.
place(30.96,-30.17,'E',.99,.98,'wc',oak);
place(30.94,-30.98,'S',1.73,.095,({B},w,d)=>{
  B(0,0,.09,w,d,1.83,dark);
  B(0,0,.16,w-.14,d+.012,1.684,oak);
  for(let j=-3;j<=3;j++) B(j*.219,0,.24,.191,d+.019,1.52,0x6d4830);
});
place(30.59,-32.55,'E',1.64,.67,'washstand',oak);
detail(30.046,-32.55,'E',.85,.059,'mirror');
place(32.83,-33.07,'W',1.18,.45,'press',oak);
lamp(31.58,-31.41);
