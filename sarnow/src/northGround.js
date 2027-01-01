import {slopSink} from './waterPlan.js';
import {sink} from './waterworks.js';
// Plate XXXI. The stacks, the two refectory stoves, the long table and
// its sixteen places are drawn on the plate. The contents are inferred.
import {suite,wingPosition} from './southFittings.js';
import {palaceFloor} from './palaceThresholds.js';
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

// A single seeded inventory supplies both the solid furniture and its
// nearby details. Never reroll an empty slot, colour or setback on approach.
function* inventory(w,d,seed,rows) {
  const rand=randomStream(seed),bays=Math.round(w/.95),pitch=(w-.08)/bays;
  for(let row=0;row<rows;row++) for(let j=0;j<2*bays;j++) {
    if(rand()<.05) continue;
    const x=(j+.5-bays)*pitch/2,a=pitch*.25-.034,y=.199+row*.39,z=d/2-.026-rand()*.048;
    const top=y+.205+rand()*.12;
    const c=tint([0x6a5546,0x516157,0x7d3c33,0x474448,0xb18d5d][Math.floor(rand()*5)],.8+rand()*.29);
    const ledger=(j+3*row+seed)%9===0;
    const pages=!ledger && rand()<.36?tint(paper,.67+rand()*.28):0;
    yield {x,a,y,z,top,c,ledger,pages,j,row};
  }
}

// Short return folds, a punched linen pull and the cast escutcheon are
// confined to the face of the file. The paper label stays uncovered.
function faceCraft({p,use},w,d,seed,rows,max) {
  for(const {x,a,y,z,top,c,ledger,pages,j,row} of inventory(w,d,seed,rows)) {
    const P=(u,h,t)=>p(x+u,z+t,y+h),H=top-y;
    const strip=(l,r,b,h,t,col)=>quad(P(l,b,t),P(r,b,t),P(r,h,t),P(l,h,t),col);
    use(0);
    if(ledger) {
      const n=H>.265?4:3;
      for(let i=0;i<n;i++) {
        const t=.007+.008*(i%2),b=i*H/n,h=b+H/n;
        for(const v of [b+.005,h-.012]) strip(-a,a,v,v+.003,t,0xb7935d);
        if(max) for(const u of [-.059,.056]) strip(u,u+.003,b+.012,h-.014,t,brass);
      }
    } else if(pages) {
      for(let k=1;k<5;k++) {
        const h=H*k/5;
        for(const s of [-1,1]) {
          const b=s*.016,e=s*(a-.003);
          quad(P(b,h,.004),P(e,h,.004),P(e,h+.006,.011),P(b,h+.006,.008),tint(pages,1.13));
          if(max) strip(b,e,h+.006,h+.009,.009,0xbba682);
        }
      }
      // A folded docket slips under the tape.
      strip(-.06,.059,.058,.107,.01,0xd9c397);
      strip(-.055,.054,.063,.104,.011,cream);
      for(let i=0;i<(max?3:2);i++) strip(-.042,.034-.009*((i+j)%3),.092-.01*i,.095-.01*i,.012,dark);
    } else {
      use(122);
      quad(P(-a,H-.03,.005),P(a,H-.03,.005),P(a,H-.025,.016),P(-a,H-.025,.016),tint(c,1.38));
      strip(-a,a,H-.025,H,.016,tint(c,1.14));
      quad(P(-a,H,.016),P(a,H,.016),P(a,H,0),P(-a,H,0),tint(c,1.32));
      for(const s of [-1,1]) {
        strip(s*(a-.028),s*a,.001,.033,.004,0x86613c);
        if(max) strip(s*(a-.02),s*(a-.012),.012,.02,.006,brass);
      }
      use(69);
      strip(-.08,.08,.049,.057,.008,0x79512e);
      strip(-.08,.08,.152,.158,.008,brass);
      for(const s of [-1,1]) strip(s*.072,s*.081,.052,.156,.008,brass);
      // Leather tab folded back on itself below the ticket frame.
      use(107);
      const tab=(h,t)=>[P(-.023,h,t),P(.023,h,t)];
      const [l,r]=tab(.056,.01),[u,v]=tab(.022,.029);
      quad(l,r,v,u,0x634025);
      if(max) {
        quad(u,v,P(.023,.014,.009),P(-.023,.014,.009),0x422716);
        strip(-.014,.014,.042,.046,.02,0xa48259);
      }
    }
  }
}

export const archiveSites=[];
function stack(e,s,face,w,d,seed,rows=6) {
  (rows===6?place:detail)(e,s,face,w,d,recordCase,seed,rows);
  const room=suite(false);
  let fine=false;
  room.detail(e,s,face,f=>faceCraft(f,w,d,seed,rows,fine));
  archiveSites.push({x:wingPosition(s),y:palaceFloor+.15+rows*.195,z:-11-e,
    r:Math.hypot(w/2,d/2+.05,rows*.195)+.07,
    build(max){fine=max;room.build();}});
}

export function recordCase({B,p},w,d,seed,rows=6) {
  const f=d/2, bays=Math.round(w/.95), pitch=(w-.08)/bays;
  use(133);
  const cap=.177+rows*.39;
  B(0,-f+.028,.04,w,.055,cap-.04,dark);
  B(0,0,0,w,d,.161,dark);
  B(0,f,.114,w,.022,.036,oak);
  if(rows===6) {
    B(0,0,cap,w,d,.071,oak);
    B(0,0,cap+.071,w+.046,d+.044,.047,dark);
    B(0,f,cap-.025,w+.014,.027,.023,0xb38355);
  }
  use(132);
  for(let j=0;j<=bays;j++) {
    const x=(j-bays/2)*pitch;
    B(x,0,.16,.074,d,cap-.16,oak);
    B(x,f,.173,.032,.012,cap-.2,0x986746);
  }
  for(let row=0;row<rows;row++) {
    const h=.161+row*.39;
    use(133);
    B(0,0,h,w-.04,d-.018,.038,0x96613d);
  }
  for(const {x,a,y,z,top,c,ledger,pages,j,row} of inventory(w,d,seed,rows)) {
    const front=(l,r,lo,hi,depth,col)=>quad(p(l,depth,lo),p(l,depth,hi),p(r,depth,hi),p(r,depth,lo),col);
    use(122);
    for(const l of [x-a,x+a]) quad(p(l,z,y),p(l,z,top),p(l,.064-f,top),p(l,.064-f,y),tint(c,.72));
    quad(p(x-a,z,top),p(x+a,z,top),p(x+a,.064-f,top),p(x-a,.064-f,top),tint(c,1.17));
    front(x-a,x+a,y,top,z,c);
    if(ledger) {
      // Calf-bound estate ledgers laid flat, with raised bands and a lettering piece.
      const n=top-y>.265?4:3,step=(top-y)/n;
      for(let k=0;k<n;k++) {
        const h=y+k*step,t=z+.003+.008*(k%2),r=k%2?0x64402b:0x533229;
        use(107);
        front(x-a,x+a,h,h+step-.004,t,r);
        use(0);
        for(const u of [-.67,-.54,.54,.67])
          front(x+u*a-.005,x+u*a+.005,h+.002,h+step-.006,t+.002,0xae8252);
        front(x-.06,x+.06,h+.012,h+step-.014,t+.002,k%2?green:red);
        front(x-.037,x+.037,h+step*.49,h+step*.49+.004,t+.003,brass);
      }
    } else if(pages) {
      use(134);
      front(x-a,x+a,y+.018,top-.019,z+.002,pages);
      for(let k=1;k<5;k++) {
        const h=y+(top-y)*k/5;
        front(x-a,x+a,h,h+.003,z+.004,0x977957);
      }
      use(122);
      front(x-.014,x+.014,y,top,z+.006,red);
      front(x-.049,x+.049,y+.062,y+.104,z+.008,0xf2e4c9);
      front(x-.032,x+.026,y+.079,y+.084,z+.009,dark);
      quad(p(x-.014,z,top+.004),p(x+.014,z,top+.004),p(x+.014,.064-f,top+.004),p(x-.014,.064-f,top+.004),red);
    } else {
      front(x-a,x+a,top-.049,top-.031,z+.003,dark);
      front(x-a,x+a,top-.03,top,z+.004,tint(c,1.22));
      use(69);
      for(const u of [x-a,x+a-.029]) front(u,u+.029,y,y+.034,z+.003,0x9a7846);
      front(x-.079,x+.079,y+.056,y+.153,z+.003,brass);
      print(p(x-.069,z+.005,y+.141),p(x+.069,z+.005,y+.141),p(x+.069,z+.005,y+.067),p(x-.069,z+.005,y+.067),106,(j+row+seed)%12);
    }
  }
}

export function register({B,p,R},w,d,col) {
  use(107);
  B(0,0,.8,.624,.424,.023,col);
  use(134);
  B(0,0,.823,.608,.403,.056,paper);
  print(p(-.304,-.201,.88),p(.304,-.201,.88),p(.304,.201,.88),p(-.304,.201,.88),105);
  B(.002,0,.88,.007,.403,.002,0xb59970);
  B(.06,.239,.813,.023,.074,.004,red);
  // A sand shaker and a turned seal beside the inkstand.
  use(69);
  R(.585,-.112,.8,.048,.014,.046,brass);
  R(.585,-.112,.814,.046,.074,.032,0x845833);
  R(.585,-.112,.888,.032,.019,.045,brass);
  for(let j=0;j<6;j++) R(.585+.022*Math.cos(j*1.047),-.112+.022*Math.sin(j*1.047),.907,.003,.001,.003,iron,4);
  R(.58,.07,.8,.03,.016,.03,brass);
  R(.58,.07,.816,.017,.063,.01,dark);
  R(.58,.07,.879,.01,.04,.026,dark);
  R(.58,.07,.919,.026,.021,.013,dark);
  use(0);
  B(.46,-.13,.8,.146,.129,.027,brass);
  R(.46,-.13,.827,.054,.071,.042,iron);
  R(.46,-.13,.898,.038,.013,.041,brass);
  B(.46,.044,.8,.017,.242,.017,0x39211c);
  B(.46,.177,.8,.013,.024,.009,brass);
  for(let j=0;j<3;j++) B(-.588,-.059,.8+.046*j,.34,.244,.046,j===1?green:paper);
  B(-.588,-.059,.938,.026,.248,.005,red);
  R(-.588,.008,.943,.032,.009,.029,red);
}

// 10. Free-standing stacks in the outer range.
for(const [i,e] of [-10.46,-7.78,-5.16].entries())
  stack(e,-39.065,'E',2.93,.5,12+i);

// A low double press beside the map-room axis. Both halves share a
// single working top and a single footprint on the plan.
export function sortingTop({B:box,p:point,R:turn},w,d,drop=0) {
  // The two-tier sorting press and the older three-tier press share a top.
  const B=(x,z,h,...rest)=>box(x,z,h-drop,...rest);
  const p=(x,z,h)=>point(x,z,h-drop);
  const R=(x,z,h,...rest)=>turn(x,z,h-drop,...rest);
  use(133);
  B(0,0,1.347,w-.026,d-.026,.032,dark);
  B(0,0,1.379,w,d,.048,oak);
  for(const sign of [-1,1]) {
    use(132);
    const side=sign*(w/2-.017);
    box(side,0,.158,.012,d-.12,1.186-drop,0x70432d);
    for(const z of [-.185,.185]) {
      box(side+sign*.008,z,.246,.012,.318,1.007-drop,dark);
      box(side+sign*.014,z,.27,.009,.273,.96-drop,oak);
    }
  }
  // Two shallow trays, one awaiting the next return.
  for(const x of [-.66,-.19]) {
    B(x,0,1.427,.418,.508,.019,dark);
    for(const sign of [-1,1]) {
      B(x+sign*.201,0,1.446,.016,.508,.078,oak);
      B(x,sign*.246,1.446,.387,.016,.034,oak);
    }
  }
  use(0);
  for(let k=0;k<4;k++) B(-.66+.007*(k%2),0,1.446+.012*k,.342,.433,.012,k%2?paper:cream);
  B(-.66,0,1.494,.018,.439,.004,green);
  B(-.66,.091,1.495,.35,.018,.004,green);
  R(-.66,.091,1.499,.024,.007,.021,red);
  use(107);
  B(.446,.032,1.427,.581,.389,.026,green);
  use(134);
  B(.446,.032,1.453,.563,.377,.044,paper);
  print(p(.166,-.156,1.498),p(.726,-.156,1.498),p(.726,.22,1.498),p(.166,.22,1.498),105);
  B(.449,.032,1.498,.007,.376,.002,0xaa875e);
  B(.449,.253,1.473,.016,.069,.003,red);
}
// Residence survey coordinates, independent of the old wing displacement.
export const sortingStation={e:-5.25,s:-44.84,w:1.92,d:.89,rows:2,drop:.39};
const station=sortingStation;
export const recordRuns=[
  ...[-47.665,-37.335].flatMap((s,i)=>[-8.55,-5.25,-1.95].map((e,j)=>
    [e,s,i?'N':'S',3.16,.49,41+3*i+j,6])),
  ...[-1,1].map(i=>[station.e,station.s+i*.215,i>0?'S':'N',station.w-.05,.43,i>0?26:27,station.rows])
];
export function recordDetails() {
  return recordRuns.map(([e,s,face,w,d,seed,rows])=>{
    const site=suite(false,x=>x);
    let fine=false;
    site.detail(e,s,face,f=>faceCraft(f,w,d,seed,rows,fine));
    return {x:s,z:-11-e,y:palaceFloor+.15+rows*.195,r:Math.hypot(w/2,d/2+.05,rows*.195)+.07,
      reach:3.25,build(max){fine=max;site.build();}};
  });
}

export const archivePress={e:-3.90,s:-51.86,w:1.92,d:.89};
{
  const {e,s,w,d}=archivePress;
  place(e,s,'S',w,d,sortingTop);
  stack(e,s+.215,'S',w-.05,.43,26,3);
  stack(e,s-.215,'N',w-.05,.43,27,3);
}

stack(-7.11,-28.61,'N',1.66,.47,15);
stack(-3.12,-28.61,'N',2.72,.47,16);
stack(-3.97,-33.48,'S',4.34,.49,25);
detail(-5.67,-31.04,'S',1.49,3.74,'rug',0x48605c);
// A register can be consulted by the west window without carrying it
// across the passage to the archivist’s other table.
place(-9.47,-30.94,'S',2.39,.86,'desk',green);
detail(-9.52,-30.94,'S',0,0,register,red);
detail(-8.61,-31.09,'S',0,0,'lamp');
place(-9.48,-30.03,'N',.54,.54,'chair',green);
detail(-9.47,-31.469,'S',1.41,1.41,'picture','estate');
place(-10.73,-32.81,'E',1.48,.63,'press',dark);
stack(.06,-38.9,'W',4.08,.54,17);
place(-1.48,-40.65,'S',2.22,.72,'chest',dark);
place(1.27,-39.16,'E',3.48,.5,'press',oak);
stack(4.19,-38.88,'W',3.89,.51,18);
stack(3.56,-33.416,'S',3.58,.58,19);
place(8.4,-33.42,'S',1.97,.59,'press',dark);
stack(9.35,-32.55,'W',.94,.59,20);
place(3.89,-31.05,'S',1.99,1.07,'table',oak);
detail(3.94,-31.05,'S',0,0,register,red);
place(3.91,-30.08,'N',.55,.55,'chair',green);
place(7.72,-28.69,'N',1.7,.59,'chest',oak);
detail(7.72,-28.29,'N',1.52,1.06,'picture','estate');
for(const [e,s] of [[-6.52,-38.92],[-1.4,-38.72],[2.78,-38.93],[-5.28,-30.87],[5.44,-31.06]]) lamp(e,s);

// 11. Daylight falls from the librarian's left onto the accession book.
stack(3.36,-27.3,'S',2.9,.6,21);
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
stack(14.83,-32.88,'W',1.49,.65,22);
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

// Deep glazed sink off the north back stair, separate from the pantries.
place(slopSink[0],slopSink[1],'W',slopSink[3],slopSink[2],sink);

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
