import {quad} from './mesh.js';
import {textile as fabric} from './looms.js';
import {suite} from './southFittings.js';

// The added apartments share the old cross passage. The wing corridors
// continue between two rows of rooms up to the new end windows.
const wings=[
  ['Guest parlour','Guest bedchamber','Valet’s room','Guest wardrobe',
   'Small stillroom','Household china','Pastry pantry','Plate store'],
  ['Writing room','Guest library','Guest dressing room','Guest bedroom',
   'Governess’s room','Nursery','Workroom','Children’s bedroom']
];
const galleries=[
  ['Muniment gallery','Print room','Reading room','Billiard room','Smoking room','Breakfast room','Porcelain cabinet'],
  ['Picture gallery','Medal cabinet','Tapestry room','Music room','Winter drawing room','Family dining room','Dessert room']
];
function rooms(upper) {
  const entries=[],names=[...galleries[+upper],...wings[+upper]];
  function add(l,t,r,b,colour,kind,marker) {
    const i=entries.length;
    entries.push({finish:[l,t,r,b,colour,0xa27650,65],kind,
      label:[...marker,String(37+i),names[i]]});
  }
  add(-9,-48,-1.25,-28,upper?0x8b5145:0x98a18c,upper?'pictures':'archive',[-5.37,-38]);
  add(1.33,-36,10,-28,0xcab592,upper?'medals':'prints',[3.68,-32]);
  add(1.33,-48,10,-36,0x8eaaa2,upper?'tapestry':'reading',[3.68,-42]);
  add(-9,28,-1.25,40,0x8b9a8a,upper?'music':'billiards',[-2.95,34]);
  add(-9,40,-1.25,48,0xc2a39b,upper?'winter':'smoking',[-2.95,44]);
  add(1.33,28,10,40,0xc3c2ae,upper?'dining':'breakfast',[3.34,34]);
  add(1.33,40,10,48,0xe2d4bf,upper?'dessert':'porcelain',[3.34,44]);
  for(const sign of [-1,1]) for(const [near,far] of [[56.18,62],[48,54.04]]) {
    const outer=near>55;
    for(const l of [34,41.2]) {
      const kind=sign<0?(outer?['parlour','bed']:['writing','press']):upper?(outer?['writing','play']:['work','bed']):(outer?['work','china']:['kitchen','press']);
      add(l,sign<0?-far:near,l===34?41.2:49,sign<0?-near:far,
        outer?0xc1c6b5:0xd5c5ac,kind[+(l>34)],[l+3.05,sign*(outer?57.79:52.41)]);
    }
  }
  return entries;
}
const layouts=[rooms(false),rooms(true)];
export const extensionLabels=upper=>layouts[+upper].map(r=>r.label);
export function extensionFinishes(upper) {
  const out=layouts[+upper].map(r=>r.finish);
  for(const sign of [-1,1]) {
    const strip=(e,s,u,v,c,m=65)=>out.push([e,sign<0?-v:s,u,sign<0?-s:v,c,m===65?0xaa7850:0xdeca9f,m]);
    strip(-1.25,28,1.33,48,0xeee2cc,64);
    strip(34,54.04,49,56.18,0xeadcc0,14);
    strip(-12,10,-9,13,sign<0?0x9da996:upper?0xe5c2bd:0x99b5c3);
    strip(10,10,13,13,sign<0?0xece0c9:0xb7c5b9,sign<0?64:65);
  }
  return out;
}

export function extendPlan(plan) {
  const {eastWest,northSouth,upper,openings}=plan;
  const inherited=openings.length;
  for(const side of [-1,1]) {
    const north=side<0;
    const run=(e,a,b,gaps=[])=>northSouth(e,north?-b:a,north?-a:b,
      gaps.map(([s,w])=>[s*side,w]).sort((a,b)=>a[0]-b[0]));
    // New pairs of doors on the long corridor. The free strip at e=-5.37
    // preserves the passage from the map drawers to the archive.
    run(-1.25,28,48,[[31.8,1.7],[44.1,1.7]]);
    run(1.33,28,48,[[31.9,1.7],[44,1.7]]);
    eastWest(side*28,-9,10,north&&!upper?[[-5.37,1.19],[0,1.99]]:north?[[0,1.99]]:[[0,1.99],[3.48,1.51]]);
    eastWest(side*(north?36:40),1.33,10,[[north?5.85:3.48,1.9]]);
    if(!north) eastWest(40,-9,-1.25,[[-5.8,1.9]]);
    for(const s of [54.04,56.18]) eastWest(side*s,34,49,[[37.05,1.22],[44.25,1.22]]);
    for(const [a,b] of [[48,54.04],[56.18,62]]) {
      run(34,a,b);
      run(41.2,a,b,[[a+2.9,1.16]]);
    }
  }
  // The first schedules are keyed to the original openings. Keep their
  // order and give the newly cut leaves an explicit swing into the rooms.
  for(const gap of openings.slice(inherited)) {
    const [e,s,axis,w]=gap;
    const swing=axis==='S'?(e<0?'W':'E'):Math.abs(s)===54.04?(s<0?'S':'N'):(s<0?'N':'S');
    gap[5]=swing+(w<1.64?(axis==='S'?'S':'W'):'');
  }
}

const additions=[suite(false,s=>s),suite(true,s=>s)];
export const extensionFurniture=upper=>additions[+upper].furniture;
export const extensionLights=upper=>additions[+upper].lights;
export function buildApartments() {
  for(const floor of additions) floor.build();
}

// Small fittings retain the joinery and textiles of the adjoining rooms.
// Repeated cabinets and cases use a shallow relief in place of hidden interiors.
const oak=0x74452d, ebony=0x362424, gilt=0xc6a15e, flax=0xeadab6;
export function display({B,R,use},w,d,kind) {
  const china=kind==='china', music=kind==='piano', archive=kind==='archive';
  const h=music?1.37:china?2.35:2.68, timber=music?ebony:oak;
  B(0,0,.04,w,d,h-.12,timber);
  B(0,0,.12,w+.05,d+.05,.08,ebony);
  B(0,0,h-.08,w+.11,d+.09,.08,timber);
  B(0,d/2,.28,w-.14,.02,h-.52,ebony);
  if(music) {
    B(0,d/2+.08,.76,w-.05,.23,.094,ebony);
    B(0,d/2+.09,.854,w-.16,.20,.02,flax);
    for(let i=0;i<35;i++) if(i%7!==2&&i%7!==6) B((i-17)*(w-.2)/35,d/2+.04,.874,.015,.116,.022,0x171317);
    B(0,d/2+.016,1.03,.48,.025,.19,flax);
    B(0,d/2+.035,1.03,.012,.01,.19,oak);
    for(const sign of [-1,1]) B(sign*(w/2-.09),d/2+.15,.01,.08,.09,.75,ebony);
    return;
  }
  for(const sign of [-1,1]) {
    B(sign*w*.239,d/2+.03,.29,w*.46,.04,.57,timber);
    B(sign*.08,d/2+.062,.54,.05,.039,.052,gilt);
  }
  for(let j=0;j<3;j++) {
    const y=.86+j*(h-1.04)/3;
    B(0,d/2+.05,y,w-.09,.15,.047,oak);
    use(0);
    if(china) for(const i of [-1,0,1]) {
      const x=i*w*.274;
      R(x,d/2+.074,y+.05,.068,.12,.126,0xf3ecd3,6);
      R(x,d/2+.074,y+.17,.127,.085,.074,0x465d84,6);
      R(x,d/2+.074,y+.255,.074,.065,.084,flax,6);
    } else for(let i=0;i<6;i++) {
      const pitch=(w-.21)/6,x=(i-2.5)*pitch;
      const col=archive?flax:[0x78382c,0x345046,0x895e3a,0x515360][(i+j)%4];
      B(x,d/2+.05,y+.05,pitch-.012,.082,.37+(i*j%3)*.026,col);
      B(x,d/2+.097,y+.27,archive?.09:pitch-.013,.014,archive?.049:.021,archive?oak:gilt);
    }
    use(61);
  }
}
function billiards({B,R,use},w,d) {
  for(const i of [-1,1]) for(const j of [-1,0,1]) {
    R(i*.65,j*1.27,.03,.095,.68,.13,oak,8);
    B(i*.65,j*1.27,.04,.23,.21,.082,ebony);
  }
  B(0,0,.61,w,d,.25,oak);
  use(0);
  B(0,0,.86,w-.18,d-.18,.03,0x205e46);
  for(const i of [-1,1]) {
    B(i*(w/2-.052),0,.86,.11,d,.078,ebony);
    B(0,i*(d/2-.052),.86,w-.11,.11,.078,ebony);
  }
  for(const [x,z,c] of [[-.16,-.85,0xf2edce],[.38,.7,0xf3cb74],[.12,.18,0x982d25]]) {
    R(x,z,.89,.015,.034,.034,c,7);R(x,z,.924,.034,.034,.014,c,7);
  }
  B(.65,0,.89,.016,1.41,.016,flax);
}
function caseTop({B,R,use},w,d,kind) {
  B(0,0,.794,w,d,.038,ebony);
  B(0,0,.832,w-.07,d-.07,.012,0x5e3035);
  use(69);
  if(kind==='medals') for(let i=-3;i<=3;i++) for(let j=-1;j<=1;j++)
    R(.196*i,.16*j,.845,.048,.009,.048,(i+j)%2?gilt:0xb2ac9c,7);
  else for(const sign of [-1,1]) {
    B(sign*.35,0,.846,.55,.42,.014,flax);
    B(sign*.35,0,.86,.44,.29,.011,0x7c705d);
  }
}
function lamp(room,e,s,upper) {
  room.lights.push([e,s]);
  room.detail(e,s,'S',({R,use})=>{
    const top=upper?5.6:4.95;
    use(69);
    R(0,0,3.4,.017,top-3.4,.017,ebony,5);
    R(0,0,3.31,.26,.128,.071,gilt,8);
    use(100);
    R(0,0,3.09,.14,.23,.233,0xffedbd,8);
    use(69);
    R(0,0,3.02,.055,.08,.158,gilt,8);
  });
}
function furnish(upper) {
  const room=additions[+upper],{place,detail}=room;
  // A flat woven field and four mitred bindings. Pile is shaded by the
  // common loom material, without tessellating individual knots or fringe.
  function rug(e,s,w,d,col) {
    detail(e,s,'S',({p,use})=>{
      fabric(use,p,'wilton');
      const corner=(i,k)=>p((i===0||i===3?-1:1)*(w/2-k),(i<2?-1:1)*(d/2-k),.013);
      let a=0;
      for(const [b,c] of [[.028,ebony],[.048,flax],[.138,col],[.16,flax],[.18,ebony]]) {
        for(let i=0;i<4;i++) {
          const j=(i+1)%4;
          quad(corner(i,a),corner(j,a),corner(j,b),corner(i,b),c);
        }
        a=b;
      }
      quad(...[0,1,2,3].map(i=>corner(i,a)),col);
    });
  }
  const textile=upper?0x833f3d:0x42645b;
  const cabinet=(e,s,face,kind,w=1.75)=>place(e,s,face,w,.52,display,kind);
  const picture=(e,s,face,subject,width=1.74)=>place(e,s,face,width,.056,'picture',subject);
  const chair=(e,s,face)=>place(e,s,face,.55,.54,'chair',textile);
  for(const sign of [-1,1]) {
    rug(0,sign*38,1.11,19.17,0x624637);
    for(const s of [30,35,40,45]) lamp(room,0,s*sign,upper);
    for(const e of [37.6,44.8]) lamp(room,e,55.11*sign,upper);
    for(const s of [34,42]) picture(-1+(upper?-.03:.018),sign*s,'E',s===34?'palace':'estate',1.28);
  }
  // Garden enfilade. A straight archive aisle remains clear from end to end.
  for(const s of [-45.99,-42,-38,-34,-30]) {
    if(upper) picture(-1.47,s,'W',s===-38?'palace':0x3e534e+Math.abs(s)*217,2.28);
    else cabinet(-1.85,s,'W','archive',1.31);
  }
  for(const s of [-44,-38,-32]) {
    lamp(room,-5.37,s,upper);
    place(-3.5,s,'W',2,.54,'stool',textile);
  }
  for(const s of [-44,-40,-36,-32]) picture(upper?-8.24:-8.11,s,'E',0x526053-s*73,1.38);
  rug(-5.37,-38,1.86,18.92,0x694044);
  for(const s of [-47.1,-28.9]) place(-7.41,s,'E',.81,.79,'stove',0xc1cbb8);
  // The two cabinets have a shared north-facing enfilade at e=5.85.
  lamp(room,5.5,-32,upper);
  for(const s of [-34.1,-30]) {
    place(4.05,s,'S',1.74,.84,'table');
    detail(4.05,s,'S',f=>caseTop(f,1.68,.78,upper?'medals':'prints'));
    cabinet(8.4,s===-30?-28.64:-35.36,s===-30?'N':'S','books',1.27);
  }
  rug(5.8,-32,2.24,6.94,textile);
  lamp(room,5.5,-42,upper);
  for(const s of [-46,-42,-38]) {
    if(upper) picture(1.55,s,'E',0x8c6c51-s*179,2.88);
    else cabinet(1.95,s,'E','books',2.16);
  }
  rug(6.23,-42,3.8,8.6,0x765041);
  place(6.27,-42,'E',2.35,1.03,'desk',0x316254);
  for(const s of [-42.62,-41.38]) chair(7.29,s,'W');
  for(const s of [-46,-37.93]) place(8.36,s,'W',.79,.81,'armchair',textile);
  // Music and billiards share a clear aisle between the two lake rooms.
  room.lamp(-5.27,34,true);
  rug(-5.13,34,4.54,7.75,0x8f6241);
  if(upper) {
    cabinet(-5.32,28.78,'S','piano',1.77);
    place(-5.32,29.77,'N',.72,.41,'stool',textile);
    for(const s of [34.62,36.12]) for(const e of [-6.11,-4.68]) chair(e,s,'N');
  } else place(-5.35,34,'S',1.75,3.17,billiards);
  picture(-1.51,35.6,'W','estate');
  place(-7.43,39.1,'E',.85,.84,'stove',0xd6c398);
  room.lamp(-5.48,44);
  rug(-5.71,44,3.81,5.04,0x556557);
  place(-5.6,44,'S',1.23,.81,'table');
  for(const s of [42.58,45.42]) place(-5.6,s,s>44?'N':'S',.83,.81,'armchair',textile);
  place(-5.84,47.2,'N',1.95,.58,'chest');
  picture(-5.84,47.79,'N','palace');
  // The kitchen route stays clear along e=3.48 on both principal floors.
  room.lamp(6.14,34,true);
  rug(6.34,34,4.69,8.49,textile);
  place(6.33,34,'E',4.68,1.42,'table');
  for(const e of [5.12,7.54]) for(const s of [32.36,33.46,34.54,35.64]) chair(e,s,e<6?'E':'W');
  place(6.4,28.84,'S',2.7,.66,'chest');
  picture(6.4,28.26,'S','palace',2.4);
  place(8.42,39.16,'W',.86,.85,'stove',0xd6c398);
  lamp(room,6.3,44,upper);
  for(const s of [40.66,47.28]) cabinet(6.02,s,s>44?'N':'S','china',2.6);
  place(6.19,44,'S',1.82,.88,'table');
  detail(6.19,44,'S',({R,use})=>{
    use(0);
    for(const x of [-.49,0,.49]) {
      R(x,0,.79,.117,.168,.191,flax,8);
      R(x,0,.958,.185,.13,.062,0x47628c,8);
    }
  });
  // The return wings are furnished independently of the public apartments.
  for(const {finish:[l,t,r,b],kind} of layouts[+upper].slice(7)) {
    const e=(l+r)/2,s=(t+b)/2,sign=Math.sign(s),outer=Math.abs(s)>55;
    const wall=s+(outer?sign:-sign)*1.34,face=wall>s?'N':'S';
    lamp(room,e,s,upper);
    if(upper||s<0) rug(e,s,4.27,2.93,outer?0x65423b:0x60715c);
    const back=r-1.34;
    if(kind==='bed'||kind==='play') {
      place(e+.64,wall+(wall>s?-.49:.49),face,1.44,2.19,'bed',textile);
      place(e-.67,wall,face,.73,.62,'table');
      place(back,wall-sign*.13,'W',1.54,.59,'chest');
    } else if(kind==='kitchen'||kind==='work'||kind==='china'||kind==='press') {
      place(e,wall,face,2.42,.85,'table');
      for(const a of [-1,1]) {
        if(kind==='china'||kind==='kitchen') cabinet(e+a*2.41,wall,a<0?'E':'W','china',1.37);
        else place(e+a*2.23,wall,a<0?'E':'W',1.22,.54,'press');
      }
      chair(e,wall+(wall>s?-.903:.903),face==='N'?'S':'N');
    } else {
      place(e+.33,wall,face,1.73,.8,kind==='parlour'?'sofa':'desk',kind==='parlour'?textile:0x365748);
      chair(e+.33,wall+(wall>s?-.91:.91),face==='N'?'S':'N');
      cabinet(e-2.65,wall,'E','books',1.33);
      place(e+2.39,wall,'W',.69,.76,'armchair',textile);
    }
  }
}
furnish(false);
furnish(true);
