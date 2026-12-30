import {palaceFloor} from './palaceThresholds.js';
import {buildGallery,galleryHeight} from './libraryGallery.js';
// Plate XXXI, rooms 8 and 9. Metres east and south, as in palacePlan.
// Each case faces away from the wall. The atlas gives the cross-wall
// cases. The long runs, working furniture and fittings are interpretations.
import {box,quad,tri,ring,randomStream,tint,surface,TAU} from './mesh.js';

const dark=0x43291e, oak=0x78472a, edge=0x986039, inset=0x57311e;
const brass=0xd1a357, paper=0xf3dca8, baize=0x25574a, hide=0x6f2822;
// IDs 70–79 belong to seasonal foliage in the shared vertex shader.
const material=id=>surface(id,3);
const point=(e,s,h)=>[s,palaceFloor+h,-11-e];
const sides=[-1,1];
const cases=[
  // centre, width, number of bays, direction of front, contents
  [-7.625,-10.49,.83,1,'N'],[-3.59,-10.49,3.32,3,'N'],
  [-7.625,-20.31,.83,1,'S'],[-3.59,-20.31,3.32,3,'S'],
  [-1.74,-17.6,4.94,5,'W'],
  [-7.625,-21.29,.83,1,'N','folios'],[-3.59,-21.29,3.32,3,'N','folios'],
  [-1.76,-24.95,2.86,3,'W','plans'],[-3.39,-27.29,2.46,2,'S','plans']
];
const chairs=[[-4.07,-18.18,1],[-4.07,-13.76,-1],[-7.25,-18.86,1],[-7.24,-11.71,-1]];
const tables=[[-4.07,-15.97,1.40,3.26],[-3.52,-24.62,1.34,2.28]];
const globe=[-7.26,-23.73],stand=[-7.16,-17.83];
const steps=[-2.58,-19.23,1.02,.56], stove=[-7.58,-13.68,.94,.92];
const rollRack=[-7.41,-24.43,1.09,.5];
const loose=[
  steps, stove, rollRack,
  ...tables,...chairs.map(([e,s])=>[e,s,e< -7?.76:.64,e< -7?.78:.68]),[...globe,.88,.88],[...stand,.56,.56]
];
const fixtures=cases.map(([e,s,w,,face,kind])=>{
  const d=kind==='plans'?(face==='W'?.57:.78):.53;
  return [e,s,...(face==='W'?[d,w]:[w,d])];
});
// Used for collisions, contact shade and the indoor plan.
export const furniture=[...fixtures,...loose].map(([e,s,w,d])=>[e-w/2,s-d/2,e+w/2,s+d/2]);

// Local x runs along the front, z points into the room.
function frame(e,s,face='S',rise=0) {
  const [a,b]=({N:[-1,0],S:[1,0],W:[0,-1],E:[0,1]})[face];
  const p=(x,z,h)=>point(e+x*a+z*b,s+z*a-x*b,h+rise);
  const block=(x,z,h,w,d,r,c)=>box(...p(x,z,h),a?d:w,r,a?w:d,c);
  const turn=(x,z,h,r,t,k,c,n=12)=>ring(...p(x,z,h),r,t,k,c,n);
  return {p,block,turn};
}

// Picture coordinates use the two colour bytes already carried by the mesh.
function rect(a,b,c,d,id) {
  material(id);
  tri(a,b,c,0x000000,0xff0000,0xffff00);
  tri(a,c,d,0x000000,0xffff00,0x00ff00);
  material(61);
}
// A single sheet for the carpet, globe, catalogue, hanging plans and type.
// The third byte selects a region or a drawer number.
function print(a,b,c,d,id,index=0,l=0,r=255,t=0,v=255) {
  material(id);
  const col=(x,y)=>(x<<16)|(y<<8)|index;
  tri(a,b,c,col(l,t),col(r,t),col(r,v));
  tri(a,c,d,col(l,t),col(r,v),col(l,v));
  material(61);
}
export const bindings=[0x903f2d,0x764334,0x422f26,0x364b40,0x334958,0x824a27,0x5d2722,
  0xb7874e,0xb49965,0x46302d,0x5d3923,0x6b5232,0x2d3631,0x643539];
export function books(p,left,w,y,space,random,folio) {
  let x=left, colour,height,thick,stamp,number,series=0;
  while(x<left+w-.035) {
    if(series--<=0) {
      colour=bindings[Math.floor(random()*bindings.length)];
      height=(space-.015)*(.69+.30*random());
      thick=(folio?.065:.031)+random()*(folio?.048:.041);
      series=random()<.22?Math.floor(2+random()*10):0;
      stamp=folio?12+Math.floor(random()*4):Math.floor(random()*16);
      number=series?1:0;
    }
    const end=Math.min(left+w,x+thick), top=y+height;
    const z=.143+.056*random(),c=tint(colour,.86+.25*random());
    const l=x+.0015,r=end-.0015;
    const a=p(l,z,y),b=p(r,z,y),u=p(l,z,top),v=p(r,z,top);
    const L=p(l,-.112,top),R=p(r,-.112,top);
    quad(L,u,v,R,tint(paper,.77));
    quad(a,u,L,p(l,-.112,y),tint(c,.68));
    quad(b,v,R,p(r,-.112,y),tint(c,.68));
    // The face has rounded edges, bands and a lettering piece in the shader.
    material(67);
    // Encode the same volume at either edge, independent of which
    // corner the graphics driver uses to shade the triangle.
    const spine=(t,k)=>(((t?255-number:number)<<16)|(k<<8)|(stamp*16+bindings.indexOf(colour)));
    tri(u,v,b,spine(0,0),spine(1,0),spine(1,255));
    tri(a,u,b,spine(0,255),spine(0,0),spine(1,255));
    if(number) number++;
    material(61);
    x=end;
  }
}

function cabinet([e,s,w,n,face,kind],random) {
  const {p,block:B}=frame(e,s,face,kind==='upper'?galleryHeight:0);
  const plans=kind==='plans', folio=kind==='folios';
  const h=plans?1.04:folio?2.89:3.93, d=plans?(face==='W'?.51:.71):.46, f=d/2;
  const bay=(w-.08)/n;
  material(61);
  B(0,-f+.032,.04,w,.055,h-.09,0x281911);
  B(0,0,.02,w+.06,d+.04,.12,dark);
  B(0,0,.14,w+.03,d+.02,.042,edge);
  for(const [dy,extra,t,c] of [[-.17,.03,.09,dark],[-.08,.082,.04,edge],[-.04,.12,.04,oak]])
    B(0,0,h+dy,w+extra,d+extra,t,c);
  B(0,f+.017,h-.129,w+.034,.014,.014,brass);
  if(!plans) {
    B(0,f+.025,h-.211,w+.03,.08,.042,edge);
    for(let k=.05;k<w;k+=.086) B(k-w/2,f+.032,h-.244,.046,.047,.039,oak);
    // The ladder hooks onto the rail, clear of the book spines.
    if(!folio) {
      for(let j=0;j<=n;j++) B((j-n/2)*bay,f+.064,3.064,.042,.127,.032,brass);
      material(69);
      B(0,f+.131,3.064,w,.035,.035,brass);
      material(61);
    }
  }
  for(let j=0;j<=n;j++) {
    const x=(j-n/2)*bay;
    B(x,0,.18,.081,d,h-.35,oak);
    B(x,f+.01,.18,.056,.028,h-.35,edge);
    for(const y of [.18,h-.31]) B(x,f+.024,y,.112,.062,.136,oak);
    if(!plans) for(const a of [-.014,.014]) B(x+a,f+.026,.36,.008,.009,h-.73,inset);
  }
  for(let j=0;j<n;j++) {
    const x=(j-(n-1)/2)*bay,width=bay-.084;
    if(plans) {
      for(let k=0;k<7;k++) {
        const y=.19+.097*k;
        B(x,0,y,width,d,.088,k%2?oak:0x885436);
        B(x,f+.009,y+.019,.117,.024,.055,brass);
        print(p(x-.047,f+.028,y+.064),p(x+.047,f+.028,y+.064),
          p(x+.047,f+.028,y+.026),p(x-.047,f+.028,y+.026),106,k);
        for(const side of sides) {
          const u=x+side*width*.31;
          for(const i of sides) B(u+.047*i,f+.031,y+.041,.014,.047,.016,brass);
          B(u,f+.058,y+.037,.105,.015,.014,brass);
        }
      }
      continue;
    }
    for(const sign of sides) {
      const u=x+sign*width/4;
      B(u,0,.18,width/2-.008,d,.58,oak);
      B(u,f+.006,.232,width/2-.084,.017,.468,edge);
      B(u,f+.017,.254,width/2-.119,.018,.424,inset);
      B(u,f+.028,.277,width/2-.16,.015,.378,oak);
      B(x+sign*.05,f+.037,.51,.034,.055,.042,brass);
    }
    const rows=folio?4:9,step=(h-.94)/rows;
    for(let k=0;k<rows;k++) {
      const y=.76+k*step;
      B(x,0,y,width,d+.024,.034,oak);
      B(x,f+.015,y+.023,width,.014,.011,edge);
      books(p,x-width/2+.006,width-.012,y+.034,step-.034,random,folio);
    }
  }
}

function light(x,s,h,small=false) {
  const {turn:T}=frame(x,s);
  const scale=small?.74:1;
  material(69);
  T(0,0,h,.128,.037,.116,brass);
  T(0,0,h+.037,.106,.062,.037,brass);
  T(0,0,h+.099,.021,.205,.021,brass);
  T(0,0,h+.304,.047,.071,.08,brass);
  T(0,0,h+.375,.081,.066,.049,brass);
  // Flared opaline shade with an exposed chimney and a gallery.
  material(100);
  const shade=.158*scale;
  T(0,0,h+.441,.058,.029,shade,0xffe6b6,24);
  T(0,0,h+.47,shade,.021,shade,0xffe6b6,24);
  T(0,0,h+.491,shade,.079,shade*.86,0xffedc2,24);
  T(0,0,h+.57,shade*.86,.065,shade*.54,0xffedc2,24);
  T(0,0,h+.635,shade*.54,.027,.053,0xffefcc,24);
  material(69);
  for(const [y,r] of [[.437,.066],[.471,shade+.003],[.662,.056]])
    T(0,0,h+y,r,.012,r,brass,24);
  material(0);
  T(0,0,h+.674,.037,.091,.034,0xd4d0b7);
  T(0,0,h+.765,.035,.003,.033,dark);
  material(61);
}
function chair([e,s,dir]) {
  const {block:B,turn:T}=frame(e,s,dir>0?'S':'N');
  material(61);
  for(const x of [-.24,.24]) {
    for(const z of [-.22,.22]) {
      T(x,z,0,.036,.067,.049,edge);
      T(x,z,.067,.032,.274,.053,oak);
      B(x,z,.34,.083,.083,.097,dark);
    }
    B(x,-.235,.43,.065,.072,.635,oak);
    T(x,-.235,1.065,.05,.072,.02,brass);
    T(x,.18,.48,.032,.164,.024,oak);
    B(x,-.013,.64,.076,.53,.062,oak);
  }
  const wide=e< -7;
  B(0,0,.38,wide?.68:.58,wide?.65:.56,.046,oak);
  material(107);
  B(0,0,.426,wide?.66:.565,wide?.63:.55,.065,hide);
  B(0,-.238,.576,.48,.08,.468,hide);
  if(wide) {
    B(0,-.283,.51,.67,.12,.61,hide);
    for(const side of sides) {
      B(side*.289,0,.454,.116,.59,.253,hide);
      B(side*.29,0,.689,.143,.609,.051,0x873d2f);
    }
  }
  material(61);

  B(0,-.237,1.016,.585,.099,.067,oak);
  material(69);
  for(const side of sides) {
    for(let i=-4;i<=4;i++) for(const h of [.605,.98])
      B(.049*i,-.238+side*.041,h,.012,.009,.012,brass);
    for(let i=0;i<7;i++) B(side*.199,-.193,.65+i*.047,.012,.009,.012,brass);
  }
  material(61);
}

const readingDrop=.074;
function table([e,s,w,d]) {
  const drop=s> -20?readingDrop:0;
  const {block:B,turn:T}=frame(e,s,'S',-drop);
  material(61);
  for(const side of sides) {
    const x=side*(w/2-.145);
    for(const a of sides) {
      const z=a*(d/2-.145);
      T(x,z,drop,.102,.078,.117,dark);
      T(x,z,.078+drop,.117,.08,.058,oak);
      T(x,z,.158+drop,.058,.276-drop,.094,oak);
      T(x,z,.434,.094,.065,.058,edge);
      T(x,z,.499,.06,.07,.092,brass);
      B(x,z,.569,.19,.19,.14,oak);
    }
    B(x,0,.62,.114,d-.28,.13,inset);
    for(let k=-1;k<=1;k++) {
      B(x+side*.059,k*(d-.48)/3,.619,.027,(d-.48)/3-.013,.117,oak);
      B(x+side*.089,k*(d-.48)/3,.653,.052,.115,.036,brass);
    }
    B(0,side*(d/2-.14),.6,w-.27,.105,.137,inset);
  }
  B(0,0,.715,w-.04,d-.04,.055,dark);
  B(0,0,.77,w,d,.052,edge);
  B(0,0,.822,w-.032,d-.032,.024,oak);
  B(0,0,.846,w-.154,d-.154,.004,brass);
  material(109);
  B(0,0,.85,w-.18,d-.18,.003,baize);
  material(61);
  for(const sign of sides) {
    B(sign*(w/2-.114),0,.853,.005,d-.224,.001,brass);
    B(0,sign*(d/2-.114),.853,w-.224,.005,.001,brass);
  }
}

function volume(e,s,h,colour,angle=0) {
  const [x,y,z]=point(e,s,h);
  const part=(u,v,t,w,d,r,c)=>box(x+u*Math.cos(angle)-v*Math.sin(angle),y+t,
    z+v*Math.cos(angle)+u*Math.sin(angle),w,r,d,c,angle);
  material(107);
  for(const t of [0,.071]) part(0,0,t,.33,.236,.007,colour);
  part(0,0,.007,.312,.22,.064,0xdbc493);
  part(0,.112,.002,.329,.017,.074,colour);
  for(const u of [-.142,-.086,.086,.142]) part(u,.121,.005,.005,.006,.069,brass);
  for(const i of sides) {
    part(.144*i,0,.078,.004,.192,.001,brass);
    part(0,.096*i,.078,.292,.004,.001,brass);
  }
  material(61);
}
function openBook(e,s) {
  const {p,block:B}=frame(e,s,'S',-readingDrop);
  B(0,0,.854,.684,.4,.012,hide);
  for(const i of sides) {
    const leaf=(x,z)=>p(x*i,z,.899+.029*Math.sin(9.6*x));
    for(let j=0;j<15;j++) {
      const a=j*.022,b=a+.022;
      const uv=k=>Math.round(127.5+i*8.5*k);
      print(leaf(a,-.186),leaf(b,-.186),leaf(b,.186),leaf(a,.186),105,0,uv(j),uv(j+1));
      for(const side of sides) {
        const z=side*.186;
        quad(leaf(a,z),leaf(b,z),p(b*i,z,.865),p(a*i,z,.865),0xdcbf88);
      }
    }
    quad(leaf(.33,-.186),leaf(.33,.186),p(.33*i,.186,.865),p(.33*i,-.186,.865),paper);
  }
  B(0,.152,.899,.011,.148,.003,hide);
}

// A brass meridian, a graduated horizon and hand-coloured gores.
function globeStand() {
  const {turn:T,p}=frame(...globe);
  material(61);
  T(0,0,0,.379,.066,.362,oak,24);
  T(0,0,.066,.362,.024,.351,dark,24);
  T(0,0,.09,.14,.17,.069,dark);
  T(0,0,.26,.069,.21,.134,oak);
  T(0,0,.47,.134,.09,.047,brass);
  T(0,0,.56,.047,.061,.026,dark);
  for(let j=0;j<4;j++) {
    const a=j*TAU/4,x=.343*Math.sin(a),z=.343*Math.cos(a);
    T(x,z,.075,.042,.083,.025,oak);
    T(x,z,.158,.025,.636,.016,oak);
    T(x,z,.794,.016,.071,.036,edge);
    T(x,z,.865,.036,.057,.036,dark);
  }
  const polar=(a,r,y)=>p(Math.cos(a)*r,Math.sin(a)*r,y);
  for(let i=0;i<64;i++) {
    const a=i*TAU/64,b=(i+1)*TAU/64;
    quad(polar(a,.39,.96),polar(b,.39,.96),polar(b,.39,.91),polar(a,.39,.91),oak);
    quad(polar(a,.39,.96),polar(b,.39,.96),polar(b,.334,.96),polar(a,.334,.96),i%4?paper:brass);
    quad(polar(a,.39,.91),polar(b,.39,.91),polar(b,.334,.91),polar(a,.334,.91),dark);
    quad(polar(a,.334,.91),polar(b,.334,.91),polar(b,.334,.96),polar(a,.334,.96),edge);
    const m=(u,r,k)=>p(r*Math.cos(u)*.81-.006*k,r*Math.cos(u)*.586+.008*k,.96+Math.sin(u)*r);
    for(const k of sides) {
      quad(m(a,.328,k),m(a,.347,k),m(b,.347,k),m(b,.328,k),brass);
      const r=k>0?.347:.328;
      quad(m(a,r,1),m(a,r,-1),m(b,r,-1),m(b,r,1),0xa97939);
    }
  }
  // The poles sit in the meridian, with Europe facing the library door.
  const sphere=(u,v)=>{
    const a=(u-90)*TAU/255,b=(127.5-v)*Math.PI/255;
    const r=.318*Math.cos(b),latitude=.318*Math.sin(b);
    const along=r*Math.sin(a), across=r*Math.cos(a);
    const east=.92*along+.392*latitude;
    return p(.81*east-.586*across,.586*east+.81*across,.96+.92*latitude-.392*along);
  };
  for(let x=0;x<255;x+=5) for(let y=0;y<255;y+=5) {
    print(sphere(x,y),sphere(x+5,y),sphere(x+5,y+5),sphere(x,y+5),103,0,x,x+5,y,y+5);
  }
  material(69);
  for(let i=0;i<180;i++) {
    const a=i*TAU/180, r=i%5?.376:.348;
    quad(polar(a,r,.961),polar(a,.388,.961),polar(a+.005,.388,.961),polar(a+.005,r,.961),dark);
  }
  material(61);
}

function maps() {
  // Plate II hung on the north wall. Plate III lies open on the baize.
  const {p,block:B}=frame(-3.33,-27.68);
  material(61);
  B(0,0,1.25,2.73,.096,2.73,dark);
  B(0,.056,1.29,2.65,.038,2.65,brass);
  B(0,.079,1.33,2.57,.036,2.57,oak);
  B(0,.103,1.352,2.526,.026,2.526,paper);
  rect(p(-1.19,.119,3.805),p(1.19,.119,3.805),p(1.19,.119,1.425),p(-1.19,.119,1.425),68);
  // The park and the west elevation, taken from plates XVI and XIX.
  const east=frame(-1.50,-24.94,'W');
  east.block(0,0,1.59,2.09,.071,1.99,dark);
  east.block(0,.036,1.623,2.025,.036,1.924,edge);
  east.block(0,.058,1.657,1.959,.021,1.856,brass);
  print(east.p(-.961,.071,3.49),east.p(.961,.071,3.49),
    east.p(.961,.071,1.68),east.p(-.961,.071,1.68),104);
  const elevation=frame(-6.129,-20.545,'S');
  elevation.block(0,0,2.901,1.512,.082,.796,dark);
  elevation.block(0,.043,2.938,1.44,.022,.722,brass);
  print(elevation.p(-.7,.056,3.64),elevation.p(.7,.056,3.64),
    elevation.p(.7,.056,2.957),elevation.p(-.7,.056,2.957),108);
  const table=frame(-3.52,-24.62),sheet=(x,z)=>table.p(x,z,.862);
  table.block(0,0,.854,1.16,1.09,.006,paper);
  rect(sheet(-.55,-.503),sheet(.55,-.503),sheet(.55,.503),sheet(-.55,.503),102);
  for(const z of [-.793,-.68,.746]) {
    const roll=(x,a,r)=>table.p(x,z+r*Math.cos(a),.902+r*Math.sin(a));
    for(let i=0;i<12;i++) {
      const a=i*TAU/12,b=(i+1)*TAU/12;
      for(const [u,v,col] of [[-.52,-.19,paper],[-.19,-.16,hide],[-.16,.51,paper]]) {
        quad(roll(u,a,.047),roll(v,a,.047),roll(v,b,.047),roll(u,b,.047),col);
      }
      for(const x of [-.52,.51]) quad(roll(x,a,.047),roll(x,b,.047),roll(x,b,.026),roll(x,a,.026),0xdcc28e);
    }
  }
  material(69);
  // A hinged pair of dividers with steel points, and four paperweights.
  for(const i of sides) {
    const arm=(t,w,l,c)=>box(...table.p(i*Math.sin(.31)*t,.079+Math.cos(.31)*t,.864),l,.011,w,c,-i*.31);
    arm(.118,.015,.236,brass);
    arm(.257,.009,.042,0x535154);
    arm(.299,.005,.046,0x878879);
    for(const j of sides) {
      table.turn(i*.497,j*.466,.862,.034,.019,.034,0x524037);
      table.turn(i*.497,j*.466,.881,.034,.014,.017,brass);
    }
  }
  table.turn(0,.079,.863,.023,.018,.023,brass);
  table.turn(0,.079,.881,.01,.004,.01,dark);
  // Graduated semicircle with a pierced centre.
  const arc=(a,r)=>table.p(.285+r*Math.cos(a),-.223-r*Math.sin(a),.866);
  for(let i=0;i<60;i++) {
    const a=i*Math.PI/60,b=(i+1)*Math.PI/60;
    quad(arc(a,.123),arc(b,.123),arc(b,.097),arc(a,.097),brass);
    const mark=(u,r)=>{const v=arc(u,r);v[1]+=.002;return v;};
    const r=i%5?.114:.103;
    quad(mark(a,r),mark(a,.122),mark(a+.012,.122),mark(a+.012,r),dark);
  }
  table.block(.285,-.223,.863,.253,.016,.006,brass);
  material(61);
  table.block(-.555,0,.864,.045,1.20,.019,edge);
  for(let i=0;i<48;i++) table.block(-.547,i*.025-.59,.884,i%4?.01:.026,.003,.002,dark);
}

// Gathered curtains are made up in strips. The brass tie pinches the
// folds to one side, leaving the casement and its sill exposed.
function curtains(s,mapRoom) {
  const {p,block:B}=frame(-7.887,s,'E');
  material(69);
  B(0,.01,4.418,2.38,.046,.048,brass);
  for(const side of sides) {
    B(side*1.2,.01,4.4,.086,.083,.083,brass);
    B(side*1.04,-.116,4.392,.059,.294,.074,oak);
    const levels=[[.11,.81,.54],[.145,.81,.54],[1.53,.955,.21],
      [1.619,.955,.21],[2.68,.88,.455],[4.326,.791,.605],[4.406,.791,.605]];
    const fold=(k,j)=>{
      const [h,x,w]=levels[k], t=j/24;
      return p(side*(x+(t-.5)*w),.106+.056*Math.cos(j*TAU/4)*w/.55,
        h+(k===0?.017*Math.sin(t*TAU*3):0));
    };
    for(let j=0;j<24;j++) for(let k=0;k<levels.length-1;k++) {
      const tape=k===2 || !j || !k || k===5;
      material(tape?69:0);
      const silk=mapRoom?0x885b38:0x30574e;
      quad(fold(k,j),fold(k,j+1),fold(k+1,j+1),fold(k+1,j),
        tint(tape?brass:silk,.78+.22*Math.cos((j+.5)*TAU/4)));
    }
    material(69);
    B(side*.862,.175,1.295,.018,.018,.29,brass);
    ring(...p(side*.862,.175,1.16),.048,.135,.021,brass,9);
    for(let j=0;j<6;j++) B(side*(.528+j*.106),.066,4.365,.022,.109,.078,brass);
  }
  material(61);
}

function ladder() {
  const {p,block:B}=frame(steps[0],steps[1],'W');
  const depth=h=>.455-h*.283;
  material(61);
  for(const side of sides) {
    const x=.245*side;
    // Raked side rails with square feet and hooks over the fixed bar.
    const end=(i,j,h)=>p(x+i*.024,depth(h)+.043*j,h);
    for(const i of sides) {
      quad(end(i,1,0),end(i,-1,0),end(i,-1,3.19),end(i,1,3.19),oak);
      quad(end(1,i,0),end(-1,i,0),end(-1,i,3.19),end(1,i,3.19),edge);
    }
    B(x,.444,0,.058,.098,.071,dark);
    material(69);
    B(x,-.467,3.133,.058,.163,.062,brass);
    B(x,-.536,3.039,.057,.029,.125,brass);
    material(61);
  }
  for(let j=1;j<=10;j++) {
    const h=j*.277;
    B(0,depth(h),h,.458,.119,.034,oak);
    B(0,depth(h)+.06,h+.018,.457,.009,.016,edge);
  }
}

// A flued tiled stove on the masonry pier between the library windows.
function tiledStove() {
  const {block:B,turn:T}=frame(stove[0],stove[1],'E');
  const glaze=0x6f9380, lip=0xa4b39a, deep=0x375547;
  material(0);
  B(0,0,0,.932,.92,.097,0x65574c);
  B(0,0,.097,.867,.86,.094,0xcabfa6);
  B(0,0,.191,.792,.766,.125,deep);
  B(0,-.445,2.44,.18,.288,.17,0x393027);
  for(let j=0;j<10;j++) {
    const top=j>=4, y=.316+j*.246+(top?.11:0), w=top?.688:.788;
    B(0,0,y,w-.019,w-.019,.246,deep);
    for(let i=-1;i<=1;i++) for(const side of sides) {
      const u=i*w/3, z=side*(w/2-.009);
      for(const front of [false,true]) {
        const tile=(offset,width,h,r,col)=>B(front?u:z+side*offset,front?z+side*offset:u,y+h,
          front?width:.016,front?.016:width,r,col);
        tile(0,w/3-.005,.003,.239,glaze);
        tile(.009,w/3-.04,.019,.207,lip);
        tile(.014,w/3-.055,.027,.19,glaze);
      }
    }
  }
  for(const [y,w] of [[1.3,.88],[2.886,.794]]) {
    B(0,0,y,w-.035,w-.035,.049,deep);
    B(0,0,y+.049,w,w,.038,lip);
    B(0,0,y+.087,w-.04,w-.04,.023,glaze);
  }
  for(const [y,h] of [[.361,.157],[.576,.408]]) {
    B(0,.422,y,.457,.049,h,brass);
    B(0,.45,y+.019,.411,.02,h-.038,0x271f1c);
    for(let i=-4;i<=4;i++) B(i*.04,.462,y+.037,.013,.012,h-.074,0x68543a);
    B(.185,.476,y+h*.42,.073,.056,.033,brass);
  }
  T(0,0,2.996,.192,.088,.127,glaze);
  T(0,0,3.084,.127,.139,.05,lip);
  T(0,0,3.223,.05,.052,.016,glaze);
  material(61);
}

function writingSet() {
  const {block:B,turn:T,p}=frame(-4.07,-17.028,'S',-readingDrop);
  // A blotting book, two sheets, a steel pen and the inkstand.
  material(107);
  B(.143,-.133,.854,.564,.377,.016,0x61291f);
  B(.143,-.133,.87,.518,.354,.005,0xbc8c72);
  material(0);
  box(...p(.152,-.126,.875),.31,.003,.229,paper,.081);
  for(let j=0;j<12;j++) {
    const x=.055+j*.016;
    for(let i=0;i<4;i++) {
      const z=-.222+i*.048;
      box(...p(x-.08*(z+.126),z,.879),.027+.019*Math.abs(Math.sin(i*7+j)),.001,.002,0x584833,.081);
    }
  }
  material(61);
  B(.28,.186,.854,.386,.194,.023,dark);
  B(.28,.186,.877,.367,.171,.012,edge);
  for(const x of [.174,.386]) {
    material(69);
    T(x,.192,.889,.06,.017,.056,brass);
    material(0);
    T(x,.192,.906,.047,.067,.041,0x26312f,8);
    material(69);
    T(x,.192,.973,.043,.013,.044,brass);
    T(x,.192,.986,.044,.023,.012,brass);
  }
  material(61);
  box(...p(.342,-.129,.877),.167,.011,.012,dark,-.185);
  material(69);
  box(...p(.36,-.036,.877),.026,.009,.009,brass,-.185);
  // Slips left at the reader's right beside the catalogue.
  material(0);
  for(let i=0;i<3;i++) box(...point(-3.60+i*.018,-14.747+i*.013,.854-readingDrop+i*.002),
    .164,.002,.103,paper,.06+i*.08);
  material(61);
}

function portfolios() {
  const rack=frame(rollRack[0],rollRack[1]);
  const B=rack.block,T=rack.turn;
  material(61);
  B(0,0,.033,1.08,.489,.109,dark);
  for(const a of sides) {
    for(const b of sides) B(a*.505,b*.209,.139,.054,.055,.65,oak);
    for(const y of [.203,.692]) {
      B(0,a*.208,y,1.059,.046,.083,edge);
      B(a*.506,0,y,.054,.402,.083,oak);
    }
  }
  for(let i=-2;i<=2;i++) {
    B(.193*i,0,.704,.022,.394,.056,oak);
    for(const j of sides) {
      const x=i*.193+j*.041,z=.093*j,r=.048+.013*Math.cos(i*17+j);
      const h=.958+.221*Math.sin(23*i+j);
      T(x,z,.142,r,h,r,j===1?paper:0xcdac79);
      T(x,z,h+.142,r*.65,.002,r*.65,inset);
      T(x,z,.825,r+.002,.029,r+.002,i%2?baize:hide);
    }
  }
  const {block:D}=frame(-1.79,-24.99,'W');
  for(let j=0;j<3;j++) {
    const x=.027*j,y=1.04+j*.057;
    D(x,0,y,.713,.451,.057,j%2?hide:baize);
    D(x,.222,y+.009,.674,.016,.039,paper);
    for(const a of sides) D(x+.232*a,.006,y+.001,.023,.468,.057,0xb9874e);
  }
  // An open case of drawing instruments, on the narrow chest.
  const {block:C}=frame(-1.803,-24.05,'W');
  C(0,0,1.04,.482,.243,.052,dark);
  C(0,0,1.092,.46,.21,.006,0x273842);
  C(0,-.115,1.092,.481,.022,.224,oak);
  C(0,-.102,1.105,.452,.009,.198,0x364641);
  material(69);
  for(let i=0;i<4;i++) {
    C(-.018,-.074+i*.048,1.098,.299-i*.028,.011,.012,brass);
    C(.161-i*.014,-.074+i*.048,1.098,.051,.013,.014,dark);
  }
  material(61);
}

function pendant(e,s,h) {
  const {turn:T,block:B}=frame(e,s);
  material(0);
  T(0,0,4.864,.332,.083,.46,0xd2bfa1,32);
  T(0,0,4.926,.531,.022,.544,0xe4d5b9,32);
  material(69);
  T(0,0,4.77,.052,.102,.185,brass,20);
  T(0,0,h,.019,4.78-h,.019,brass);
  for(const y of [h-.07,h+.28,h+.58]) {
    T(0,0,y,.039,.061,.092,brass);
    T(0,0,y+.061,.092,.058,.039,brass);
  }
  for(let i=0;i<4;i++) {
    const x=.43*Math.sin(i*TAU/4),z=.43*Math.cos(i*TAU/4);
    B(x/2,z/2,h+.012,Math.abs(x)+.033,Math.abs(z)+.033,.032,brass);
    T(x,z,h-.044,.023,.134,.048,brass);
    T(x,z,h+.09,.053,.045,.109,brass);
    material(100);
    T(x,z,h+.135,.087,.078,.141,0xffe3a5,16);
    T(x,z,h+.213,.141,.089,.126,0xffebbd,16);
    T(x,z,h+.302,.126,.071,.063,0xffefcb,16);
    material(69);
    T(x,z,h+.373,.072,.011,.069,brass);
  }
  material(61);
}

function chandelier() {
  // Central oil font and opaline shade, with six small candle branches.
  const e=-5.28,s=-15.64, bronze=0x97662f, gilt=0xe1ba71;
  const turn=(x,z,h,r,d,t,col,n=12)=>ring(...point(x,z,h+2.14),r,d,t,col,n);
  function rod(a,b,r,col,n=6) {
    const [x,y,h]=b.map((v,i)=>v-a[i]);
    const theta=Math.atan2(y,x), elevation=Math.atan2(h,Math.hypot(x,y));
    const u=Math.cos(theta),v=Math.sin(theta),m=Math.sin(elevation),l=Math.cos(elevation);
    function edge(p,i) {
      const c=r*Math.cos(i*TAU/n),s=r*Math.sin(i*TAU/n);
      return point(p[0]-v*c-u*m*s,p[1]+u*c-v*m*s,p[2]+l*s+2.14);
    }
    for(let j=0;j<n;j++) quad(edge(a,j),edge(b,j),edge(b,j+1),edge(a,j+1),col);
  }
  const T=(h,r,d,t,c)=>turn(e,s,h,r,d,t,c,24);
  material(0);
  T(8.78,.5,.056,.565,0xd9c7a5);
  T(8.745,.39,.044,.43,0xf2e5cc);
  material(69);
  T(8.61,.057,.14,.213,bronze);
  T(8.567,.08,.052,.083,gilt);
  T(3.91,.025,4.69,.019,bronze);
  T(3.83,.044,.106,.096,gilt);
  T(3.36,.027,.48,.028,bronze);
  T(2.779,.012,.11,.079,gilt);
  T(2.88,.075,.162,.205,bronze);
  T(3.04,.208,.079,.174,gilt);
  T(3.119,.174,.071,.086,bronze);
  T(3.19,.093,.087,.093,gilt);
  material(100);
  T(3.27,.314,.053,.314,0xffe5a8);
  T(3.323,.314,.149,.218,0xffedbd);
  T(3.472,.218,.104,.101,0xfff3d3);
  material(69);
  T(3.255,.324,.026,.324,bronze);
  T(3.574,.109,.021,.11,gilt);
  for(let j=0;j<6;j++) {
    const a=j*TAU/6;
    const p=(r,h)=>[e+r*Math.cos(a),s+r*Math.sin(a),h];
    if(j%2===0) {
      rod(p(.025,4.71),p(.328,3.265),.011,bronze);
      rod(p(.328,3.265),p(.14,3.013),.012,gilt);
    }
    const scroll=[[.137,3.015],[.244,3.024],[.389,3.158],[.48,3.176],
      [.54,3.136],[.55,3.068],[.503,3.032],[.454,3.075],[.47,3.113]];
    for(let i=1;i<scroll.length;i++) rod(p(...scroll[i-1]),p(...scroll[i]),.021,bronze);
    const [u,v]=p(.482,0);
    turn(u,v,3.165,.022,.12,.032,gilt);
    turn(u,v,3.285,.029,.036,.092,bronze);
    turn(u,v,3.32,.092,.012,.09,gilt);
    turn(u,v,3.332,.041,.058,.037,bronze);
    material(0);turn(u,v,3.39,.023,.194,.022,0xffeaca);
    material(100);turn(u,v,3.584,.014,.052,.001,0xffca69);
    material(69);
  }
}

function fittings() {
  for(const s of [-11.95,-15.42,-19,-22.58]) curtains(s,s< -20);
  buildGallery();
  ladder();
  tiledStove();
  writingSet();
  portfolios();
  chandelier();
  pendant(-3.52,-24.62,2.84);
}

function rug(e,s,w,d) {
  const {p}=frame(e,s);
  rect(p(-w/2,-d/2,.011),p(w/2,-d/2,.011),p(w/2,d/2,.011),p(-w/2,d/2,.011),101);
}
export function buildLibrary() {
  const random=randomStream(1895);
  rug(-4.21,-15.61,3.67,6.97);
  for(const item of cases) cabinet(item,random);
  cabinet([-5.10,-20.34,5.96,6,'S','upper'],random);
  cabinet([-1.71,-18.21,3.79,4,'W','upper'],random);
  cabinet([-1.71,-14.2,1.12,1,'W','upper'],random);
  tables.forEach(table);
  fittings();
  chairs.forEach(chair);
  const {turn:T}=frame(...stand);
  T(0,0,0,.21,.061,.19,dark);
  T(0,0,.061,.12,.55,.047,oak);
  T(0,0,.611,.27,.055,.27,oak,24);
  light(...stand,.666,true);
  light(-4.07,-16.09,.854-readingDrop);
  light(-3.24,-27.32,1.04);
  for(const [e,s,y] of [[-4.41,-16.97,.854-readingDrop],[-3.59,-15.31,.854-readingDrop],[-3.87,-27.29,1.04]]) {
    for(let k=0;k<3;k++) volume(e,s,y+k*.078,[hide,baize,dark][k],random()*.37);
  }
  openBook(-4.1,-14.74);
  maps();
  globeStand();
  material(0);
}

// Gilt stamps and title rules give the bindings relief without modelling
// the tooling as thousands of separate strips.
export const libraryGLSL=`
  if(type==67.) {
    const vec3 leather[14]=vec3[14](${bindings.map(c=>'vec3('+[16,8,0].map(n=>((c>>n&255)/255).toFixed(3)).join(',')+')').join(',')});
    vec2 uv=pictureUV;
    float volume=round(255.*pigment.r);
    float y=uv.y,x=abs(uv.x-.5);
    int code=int(pigment.b*255.+.5);
    int label=code/16;
    base=leather[code%16];
    float count=4.+float(label%3);
    float band=abs(fract((y-.074)*count+.5)-.5);
    float aa=min(.46,fwidth(y)*count*.52);
    float gold=1.-smoothstep(.013-aa,.028+aa,band);
    float size=.78/count;
    vec2 cartouche=vec2(uv.x,(y-.092)/size);
    vec2 title=vec2(float(label%12),float(label/12));
    vec2 st=(vec2(512.,1792.)+(title+clamp(cartouche,0.,1.))*vec2(128.,80.))/2048.;
    float stamp=texture(collections,st).r;
    if(cartouche.y>0.&&cartouche.y<1.) {
      base=mix(base,label%2==0?vec3(.23,.076,.042):vec3(.083,.116,.09),.67);
      gold+=stamp;
    }
    vec2 numeral=vec2(uv.x,(y-.096-1./count)*count*1.65);
    vec2 numberUV=vec2(512.+128.*(volume-1.),1954.)+clamp(numeral,0.,1.)*vec2(128.,92.);
    float digit=texture(collections,numberUV/2048.).r;
    if(volume>0. && numeral.y>0. && numeral.y<1.) gold+=digit;
    float curl=cos(3.14*x);
    base=mix(base,vec3(.99,.77,.39),clamp(gold*.85,0.,1.));
    base*=(.53+.57*curl+.13*tex)*(.72+.28*smoothstep(0.,.16,y));
    base+=.045*pow(max(0.,curl),9.);
  } else if(type==68.||type==102.) {
    vec2 uv=pictureUV*vec2(.495,type==68.?.966:.904)+vec2(type==68.?.0025:.5025,.004);
    base=texture(surveys,uv).rgb*vec3(1.,.965,.86)+tex*.042;
    base*=1.-.13*exp(-abs(pictureUV.x-.5)*210.);
  } else if(type==69.) {
    base+=vec3(.33,.26,.12)*pow(abs(dot(normalize(view),N)),14.);
  } else if(type==100.) {
    float glow=.89+.19*max(0.,dot(N,normalize(view)))+.14*dusk;
    color=vec4(base*glow,1.);
    return;
  } else if(type==109.) {
    base+=.068*(noise(pos.xz*235.)-.5);
    // Contact under the reading lamp and the rolled plans.
    if(pos.x> -20.) base*=1.-.46*exp(-37.*dot(pos.xz-vec2(-16.09,-6.93),pos.xz-vec2(-16.09,-6.93)));
    else if(abs(pos.z+7.48)<.52) {
      float d=min(abs(pos.x+23.874),min(abs(pos.x+25.413),abs(pos.x+25.30)));
      base*=1.-.45*exp(-d*24.);
    }
  } else if(type==107.) {
    // Grained leather, with a restrained sheen at grazing angles.
    float tooth=noise((pos.xz+pos.y*vec2(.59,.81))*330.);
    base*=.94+.14*tooth;
    base+=vec3(.121,.087,.063)*pow(1.-abs(dot(N,normalize(view))),3.);
  } else if(type==101.||(type>=103.&&type<=108.)) {
    vec2 uv=pictureUV;
    vec4 region=vec4(3.,1027.,506.,1018.);
    if(type==103.) region=vec4(1.,2.,2046.,1019.);
    if(type==104.) region=vec4(516.,1028.,760.,760.);
    if(type==105.) region=vec4(1284.,1412.,760.,376.);
    if(type==106.) region=vec4(512.+128.*round(pigment.b*255.),1954.,128.,92.);
    if(type==108.) region=vec4(1284.,1028.,760.,376.);
    base=texture(collections,(region.xy+uv*region.zw)/2048.,-.42).rgb;
    if(type==106.) base=mix(vec3(.9,.79,.55),vec3(.16,.081,.052),base.r);
    if(type==105.) base*=1.-.33*exp(-abs(uv.x-.5)*78.);
    if(type==103.) base*=.73+.3*max(0.,dot(N,vec3(.4,.8,.46)));
    if(type==101.) {
      float yarn=dot(base,vec3(.26,.61,.13));
      base=mix(base,vec3(yarn),.24)*.83+vec3(.083,.071,.054);
    }
    base+=tex*(type==101.?.075:.046);
  }
`;
