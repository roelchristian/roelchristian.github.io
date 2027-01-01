// Plate XXXII. The Count receives callers on the court side. Władysław's
// private rooms face the lime walk, with his man across the passage.
import {commode,washstand,shaving,waterSet,bound,penwork} from './jozefEffects.js';
import {nightPot} from './southFittings.js';
import {northKit} from './northKit.js';
import {quad,tri,surface} from './mesh.js';

const {place,detail,build,furniture,lamp,lights,presses}=northKit(true);
export {presses as familyPresses,build as buildNorthFamily,furniture as northFamilyFurniture,lights as northFamilyLights};

const mahogany=0x643825, oak=0x8d603c, ebony=0x39231c, brass=0xc49a52;
const vellum=0xede0c2, oxblood=0x81332e, bottle=0x33584c, blue=0x405d75;
const use=id=>surface(id,3);

// Use the same engraved plates as the library, at two scales.
function plate(a,b,c,d,id) {
  use(id);
  tri(a,b,c,0,0xff0000,0xffff00);
  tri(a,c,d,0,0xffff00,0x00ff00);
  use(0);
}
function survey({p,B},w,h,id) {
  use(61);
  B(0,.056,2.51-h/2-.119,w+.238,.086,h+.238,ebony);
  B(0,.104,2.51-h/2-.092,w+.184,.021,h+.184,brass);
  B(0,.122,2.51-h/2-.055,w+.11,.022,h+.11,vellum);
  const corner=(x,y)=>p(x*w/2,.136,2.51+y*h/2);
  plate(corner(-1,1),corner(1,1),corner(1,-1),corner(-1,-1),id);
}

// Sealed packet, inkwell and a leaf folded back over the writing pad.
function papers({B,R,p},w,d,map=false) {
  use(107);
  B(0,0,.8,.69,.458,.033,oxblood);
  use(0);
  B(0,0,.833,.65,.424,.039,0xceb690);
  const leaf=(x,z)=>p(x*.324,z*.211,.874);
  plate(leaf(-1,-1),leaf(1,-1),leaf(1,1),leaf(-1,1),map?108:105);
  B(0,.199,.875,.012,.14,.002,oxblood);
  B(-.518,.03,.8,.243,.172,.063,0xb08b61);
  B(-.518,.03,.863,.246,.172,.008,vellum);
  B(-.518,.03,.871,.017,.174,.004,0x924839);
  R(-.518,.03,.875,.026,.01,.026,0x8a291a);
  B(.524,.04,.8,.234,.173,.03,ebony);
  B(.51,.04,.83,.092,.092,.071,0x273739);
  use(69);
  R(.51,.04,.901,.043,.013,.043,brass);
  R(.51,.04,.914,.023,.018,.013,brass);
  B(.514,.178,.8,.18,.013,.014,ebony);
  B(.409,.178,.8,.03,.009,.011,brass);
}

// Bundles of correspondence tied with tape, each shelf divided by estate.
function cases({B,p},w,d) {
  use(61);
  B(0,-d/2+.031,.04,w,.062,2.28,ebony);
  B(0,0,.025,w,d,.173,mahogany);
  B(0,0,2.294,w+.046,d+.043,.081,ebony);
  B(0,0,2.375,w+.104,d+.085,.062,mahogany);
  const n=Math.round(w/.53),step=(w-.052)/n;
  use(132);
  for(let i=0;i<=n;i++) B((i-n/2)*step,0,.198,.052,d,2.096,mahogany);
  // Brass-edged bay numbers and a bead along the cornice.
  B(0,d/2+.019,2.365,w+.06,.018,.014,oak);
  for(let i=0;i<n;i++) {
    const x=(i-(n-1)/2)*step,z=d/2+.046;
    use(69);
    B(x,z,2.311,.109,.012,.083,brass);
    const a=p(x-.048,z+.008,2.386),b=p(x+.048,z+.008,2.386);
    const c=p(x+.048,z+.008,2.319),e=p(x-.048,z+.008,2.319);
    use(106);
    tri(a,b,c,i,0xff0000+i,0xffff00+i);
    tri(a,c,e,i,0xffff00+i,0x00ff00+i);
  }
  use(61);
  for(let j=0;j<5;j++) {
    const y=.198+j*.42;
    use(133);
    B(0,.013,y,w,d-.014,.047,oak);
    use(0);
    for(let i=0;i<n;i++) {
      if(i===1 && j===2) continue;
      const x=(i-(n-1)/2)*step,z=(j*5+i*3)%4*.013;
      // A few current letter books stand upright among the tied papers.
      if((i+2*j)%6===3) {
        for(let k=0;k<5;k++) {
          const u=x+(k-2)*.071,h=.265+.014*((k+i)%5),f=d/2-.028;
          use(107);
          B(u,f-.18,y+.047,.067,.36,h,[bottle,oxblood,mahogany][(i+k)%3]);
          use(0);
          B(u,f,y+.047+h-.105,.056,.004,.061,vellum);
          B(u,f+.003,y+.047+h-.078,.034,.003,.006,ebony);
          for(const t of [.027,h-.032]) B(u,f,y+.047+t,.066,.005,.008,brass);
        }
        continue;
      }
      const h=.081+((j+3*i)%4)*.023;
      for(const k of [0,1]) {
        const a=y+.047+k*h,b=x+.014*k;
        use(134);
        B(b,z,a,step-.113,d-.119,h-.006,[0xb89767,0xd3ba92,0xc9ad7f][(i+j+k)%3]);
        use(122);
        B(b,z,a,.021,d-.112,h-.002,k?oxblood:bottle);
        use(0);
        const face=z+d/2-.0595;
        B(b+.078,face,a+.022,.101,.009,.041,vellum);
        const line=(u,v,lo,hi,t,c)=>quad(p(b+u,face+t,a+lo),p(b+v,face+t,a+lo),
          p(b+v,face+t,a+hi),p(b+u,face+t,a+hi),c);
        line(.04,.103,.047,.051,.006,ebony);
        line(.04,.084,.035,.038,.006,mahogany);
        for(const side of [-1,1]) for(const f of [.31,.62]) {
          const edge=side*(step-.113)/2;
          line(Math.min(edge,side*.011),Math.max(edge,side*.011),h*f,h*f+.003,.002,0x977652);
        }
      }
    }
    use(61);
  }
}

// A game left on the inlaid table. The pieces sit on a single plane of
// individually coloured squares, bordered by a narrow strip of holly.
function chess({p,B,R}) {
  use(61);
  B(0,0,.8,.619,.619,.021,ebony);
  B(0,0,.821,.584,.584,.005,0xd8b886);
  const corner=(x,z)=>p((x-4)*.069,(z-4)*.069,.827);
  for(let i=0;i<8;i++) for(let j=0;j<8;j++) {
    quad(corner(i,j),corner(i+1,j),corner(i+1,j+1),corner(i,j+1),(i+j)%2?0x623d2a:vellum);
  }
  for(const [file,rank,size] of [[2,1,3],[1,3,1],[5,4,1],[6,1,2],[4,6,-3],[2,4,-1],[5,5,-1],[0,6,-2]]) {
    const x=(file-3.5)*.069,z=(rank-3.5)*.069,h=Math.abs(size)*.019;
    const c=size>0?0xffffdc:0x38241e;
    R(x,z,.827,.024,.011,.021,c,8);
    R(x,z,.838,.017,h,.009,c,8);
    R(x,z,.838+h,.01,.014,.017,c,8);
    if(Math.abs(size)===2) {
      R(x,z,.852+h,.019,.009,.02,c,8);
      for(const i of [-1,1]) for(const j of [-1,1])
        B(x+.01*i,z+.01*j,.861+h,.009,.009,.006,c);
    } else if(Math.abs(size)===1) {
      R(x,z,.852+h,.017,.011,.009,c,8);
    } else {
      B(x,z,.852+h,.007,.007,.026,c);
      B(x,z,.866+h,.021,.006,.006,c);
    }
  }
}

// The score is kept on the narrow margin beside the board.
detail(15.31,-39.47,'S',0,0,f=>{
  const {B,use}=f;
  use(0);
  B(.385,.14,.8,.117,.202,.003,vellum);
  B(.385,.14,.803,.001,.187,.001,oxblood);
  for(const x of [.337,.394]) penwork(f,x,.062,.804,.043,.16,12);
  B(.397,-.049,.8,.009,.14,.009,oak);
  B(.397,-.124,.8,.004,.011,.004,ebony);
});

// A leather case, field glasses and a cloth-bound survey atlas on the chest.
function fieldGlasses(f) {
  const {B,R,p}=f;
  bound(f,-.496,.014,.8,.444,.361,.057,bottle);
  use(69);
  for(const i of [-1,1]) {
    B(-.496,.014+i*.147,.858,.376,.005,.002,brass);
    B(-.496+i*.188,.014,.858,.005,.294,.002,brass);
  }
  B(-.496,0,.858,.091,.005,.002,brass);
  B(-.496,-.017,.858,.132,.007,.002,brass);
  use(107);
  B(.407,-.028,.8,.211,.118,.175,mahogany);
  B(.407,-.028,.975,.223,.128,.042,mahogany);
  for(const x of [.302,.512]) {
    R(x,-.028,.8,.059,.175,.059,mahogany,12);
    R(x,-.028,.975,.064,.042,.064,mahogany,12);
  }
  B(.407,.041,.906,.046,.014,.108,ebony);
  use(69);
  B(.407,.052,.926,.019,.009,.018,brass);
  const point=(t,z)=>p(.409+.178*Math.cos(t),z+.035*Math.sin(2*t),.803);
  for(let i=0;i<20;i++) {
    const a=i*Math.PI/20,b=(i+1)*Math.PI/20;
    quad(point(a,.004+.139*Math.sin(a)),point(a,.025+.139*Math.sin(a)),
      point(b,.025+.139*Math.sin(b)),point(b,.004+.139*Math.sin(b)),ebony);
  }
  for(const x of [-.079,.047]) {
    const at=(j,z,r)=>p(x+r*Math.sin(j*Math.PI/6),z,.852+r*Math.cos(j*Math.PI/6));
    const profile=[[-.13,0,blue],[-.13,.044,0x254344],[-.136,.052,brass],[-.105,.052,ebony],
      [-.032,.035,ebony],[.06,.035,ebony],[.065,.03,brass],[.105,.028,oak],
      [.11,.033,ebony],[.124,.033,ebony],[.124,.022,brass],[.122,0,0x203539]];
    for(let k=1;k<profile.length;k++){
      const [z,r]=profile[k-1],[u,v,c]=profile[k];
      for(let j=0;j<12;j++) quad(at(j,z,r),at(j+1,z,r),at(j+1,u,v),at(j,u,v),c);
    }
  }
  for(const z of [-.018,.048]) B(-.016,z,.847,.1,.016,.011,brass);
  B(-.016,.015,.837,.034,.044,.033,ebony);
}

// Low boot jack and a pair of riding boots drying on wooden trees.
function boots({B,R}) {
  use(107);
  for(const x of [-.129,.129]) {
    B(x,0,.018,.128,.32,.068,ebony);
    B(x,.01,.003,.134,.32,.022,0x261c17);
    R(x,-.081,.082,.079,.106,.062,ebony);
    R(x,-.081,.188,.062,.28,.088,ebony);
    R(x,-.081,.468,.09,.063,.095,oak);
    use(61);
    R(x,-.081,.531,.061,.04,.036,0xc19362);
    R(x,-.081,.571,.026,.033,.038,oak);
    use(107);
  }
}

// 6. Leave the approach clear between the passage and the side door.
place(16.88,-33.25,'S',.93,.93,'stove',0xc2c9b7);
place(18.93,-32.28,'N',2.4,.98,'desk',bottle);
detail(18.93,-32.28,'N',0,0,papers);
detail(19.83,-32.32,'N',0,0,'lamp');
place(18.93,-33.29,'S',.79,.74,'armchair',oxblood,'morocco');
for(const e of [18.59,19.77]) place(e,-30.99,'N',.548,.56,'chair',bottle);
detail(18.94,-33.87,'S',2.37,2.37,survey,68);
for(const s of [-31.49,-29.60]) place(14.24,s,'E',.68,.635,'armchair',bottle);
place(14.24,-30.54,'E',.64,.65,'table',mahogany);
detail(14.24,-30.54,'E',0,0,'lamp');
detail(13.78,-30.53,'E',2.16,1.22,survey,108);
place(20.94,-31.91,'W',2.94,.61,'press',mahogany);
detail(16.64,-28.71,'N',1.43,0,'drapes',bottle);
detail(17.88,-31.22,'S',5.7,3.69,'rug',oxblood);
lamp(17.88,-31.22,true);

// 21. The two tiled stoves flank the sitting room on the passage side.
for(const e of [13.88,20.01]) place(e,-37.03,'N',.9,.8,'stove',0xd7dece);
for(const e of [15.1,19.21]) detail(e,-41.29,'S',1.47,0,'drapes',blue);
place(13.79,-39.47,'E',2.21,.8,'sofa',blue,'damask');
detail(13.22,-39.47,'E',2.36,1.32,'picture',bottle);
place(15.31,-39.47,'S',.96,.88,'table',mahogany);
detail(15.31,-39.47,'S',0,0,chess);
place(15.31,-40.48,'S',.69,.69,'armchair',blue,'damask');
place(15.31,-38.46,'N',.69,.69,'armchair',blue,'damask');
place(19.21,-40.52,'S',1.96,.78,'desk',blue);
detail(19.21,-40.52,'S',0,0,papers,true);
detail(20.03,-40.52,'S',0,0,'lamp');
place(19.21,-39.56,'N',.65,.62,'chair',blue);
place(18.16,-36.79,'N',1.68,.56,commode);
detail(18.16,-36.79,'N',0,0,fieldGlasses);
detail(18.16,-36.35,'N',1.73,1.23,'picture',blue);
detail(16.93,-39.01,'S',5.54,3.76,'rug',blue);
lamp(17.23,-39.13,true);

// 22. Tied files, separate from the older muniments on the ground floor.
place(22.12,-31.8,'E',3.58,.58,cases);
place(26.22,-31.94,'W',3.13,.56,cases);
place(24.37,-29.51,'N',2.13,.82,'desk',oxblood);
detail(24.37,-29.51,'N',0,0,papers);
detail(23.53,-29.51,'N',0,0,'lamp');
place(24.37,-30.41,'S',.57,.57,'chair',oxblood);
detail(24.12,-31.19,'S',2.36,3.95,'rug',bottle);
lamp(24.12,-31.19);

// 23. The bed backs onto the pier between the last two windows.
place(29.54,-39.95,'S',1.35,2.26,'bed',blue);
detail(28.34,-40.55,'S',0,0,nightPot);
place(28.34,-40.55,'S',.64,.59,'table',mahogany);
detail(28.34,-40.55,'S',0,0,'lamp');
place(30.69,-40.55,'S',.63,.59,commode);
detail(30.69,-40.55,'S',0,0,waterSet);
detail(28.34,-40.55,'S',0,0,f=>{
  bound(f,.187,.096,.8,.151,.222,.038,oxblood);
  f.use(69);
  f.B(.187,.096,.839,.006,.074,.002,brass);
  f.B(.187,.079,.839,.043,.006,.002,brass);
  f.B(.174,.222,.818,.014,.066,.002,blue);
});
place(32.61,-37.05,'N',.92,.94,'stove',0xd7dece);
place(29.56,-36.82,'N',2.39,.68,'press',mahogany);
place(27.18,-40.18,'E',.71,.72,'armchair',blue,'damask');
detail(27.45,-41.29,'S',1.47,0,'drapes',blue);
detail(31.56,-41.29,'S',1.47,0,'drapes',blue);
detail(29.54,-38.63,'S',4.44,3.14,'rug',oxblood);
detail(26.59,-40.12,'E',1.42,1.02,'picture',bottle);
lamp(29.86,-38.69);

// 24. Dressing room, with the water closet behind its own door.
place(21.98,-40.44,'E',.69,.91,'wc');
place(25.54,-40.82,'S',1.26,.64,washstand);
detail(25.54,-40.82,'S',1.26,.64,shaving);
place(22.52,-36.81,'N',1.82,.61,'press',mahogany);
place(25.96,-39.88,'W',.5,.46,boots);
place(25.81,-36.74,'N',.53,.54,'chair',blue);
detail(23.57,-38.17,'S',2.95,1.66,'rug',blue);
detail(26.35,-39.85,'W',.76,0,'towel',blue);
detail(23.31,-41.29,'S',1.47,1.42,'blind');
lamp(23.48,-37.98);

// 25 and 32. A narrow valet's room and the closets at the end of the wing.
place(27.46,-31.69,'S',.95,2.05,'bed',0x887a63);
place(28.53,-29.18,'N',1.53,.58,'chest',oak);
detail(28.26,-29.18,'N',0,0,'linen');
detail(28.94,-29.18,'N',0,0,({B,R,use})=>{
  // Shoe blacking and the stiff and soft brushes beside the laundry.
  use(0);
  R(.09,-.1,.8,.064,.052,.064,ebony);
  R(.09,-.1,.852,.066,.011,.066,oxblood);
  R(.09,-.1,.863,.042,.002,.042,vellum);
  for(const z of [.03,.132]) {
    for(let i=-5;i<=5;i++) B(i*.021,z,.8,.018,.056,.03,z<.1?ebony:0xae8654);
    B(0,z,.83,.24,.067,.018,oak);
    B(0,z,.848,.219,.058,.009,mahogany);
  }
});
place(29.21,-30.72,'W',1.04,.55,'washstand',oak);
place(27.36,-29.83,'E',.52,.52,'chair',0x72533d);
detail(28.24,-28.71,'N',1.43,.56,'blind');
detail(29.61,-30.72,'W',.71,.064,'mirror');
detail(29.61,-31.83,'W',.82,0,'towel',bottle);
detail(28.65,-31.29,'S',.88,2.12,'rug',bottle);
lamp(28.31,-31.17);
place(30.96,-29.29,'N',.66,.95,'wc');
place(30.38,-31.85,'E',1.26,.62,'washstand',oak);
place(32.71,-32.43,'W',1.16,.57,'press',oak);
detail(29.95,-31.85,'E',.84,.064,'mirror');
detail(29.95,-30.66,'E',.81,0,'towel',blue);
detail(31.77,-28.71,'N',1.43,1.64,'blind');
detail(48.29,-50.48,'W',1.48,1.38,'blind');
lamp(31.66,-31.09);

