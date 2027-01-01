import {headerTank} from './waterPlan.js';
// Mansard floor, in metres east and south. The pockets behind the dwarf
// walls are solid on the walking plan except where a dormer cuts through.
const walls=[], openings=[], windows=[], rooms=[], furniture=[];
export const atticPlan={walls,openings,windows,outerDoors:[],columns:[],rooms,furniture,thickness:.45};
export const fittings=[];
const suiteNames=['Blue','Rose','Green','Ochre','Lilac','Pearl'];
function item(kind,e,s,w,d,detail=0) {
  fittings.push([kind,e,s,w,d,detail]);
  furniture.push([e-w/2,s-d/2,e+w/2,s+d/2]);
}
function partition(axis,at,lo,hi,doors=[],thickness=.21) {
  const h=thickness/2;
  let a=Math.min(lo,hi);
  const piece=b=>{
    if(b>a) walls.push(axis==='E'?[a,at-h,b,at+h]:[at-h,a,at+h,b]);
  };
  for(const [c,w] of doors.sort(([u],[v])=>u-v)) {
    piece(c-w/2);
    openings.push(axis==='E'?[c,at,axis,w,thickness]:[at,c,axis,w,thickness]);
    a=c+w/2;
  }
  piece(Math.max(lo,hi));
}
const EW=(...args)=>partition('E',...args);
const NS=(...args)=>partition('S',...args);
function label(key,name,...where) {
  for(const [e,s] of where) rooms.push([e,s,String(key),name]);
}

// Leave a clear reveal all the way to each casement. The remaining
// thickness at the outer edge is occupied by the sill and glazing.
function eaves(side,face,inner,start,end,lights,width) {
  const across=side==='S'||side==='N';
  const rect=(l,r,a,b)=>walls.push(across?[l,Math.min(a,b),r,Math.max(a,b)]:[Math.min(a,b),l,Math.max(a,b),r]);
  let from=start;
  for(const c of lights) {
    rect(from,c-width/2,face,inner);
    rect(c-width/2,c+width/2,face,face+Math.sign(inner-face)*atticPlan.thickness);
    windows.push(across?[c,face,side,width]:[face,c,side,width]);
    from=c+width/2;
  }
  rect(from,end,face,inner);
}

for(const r of [-1,1]) {
  const far=r<0?'N':'S';
  const strip=(e,s,u,v)=>walls.push(r>0?[e,s,u,v]:[e,-v,u,-s]);
  for(const [side,face,inner] of [['W',-9,-6.54],['E',10,7.44]])
    eaves(side,face,inner,r<0?-48:10,r<0?-10:48,[15,21,26,31,38,45].map(s=>s*r).sort((a,b)=>a-b),1.38);
  for(const [side,face,inner] of [['W',-12,-9.33],['E',49,46.38]])
    eaves(side,face,inner,r<0?-59.52:50.54,r<0?-50.54:59.52,[55*r],1.48);
  strip(-12,48,-1.23,50.54);
  strip(1.23,48,49,50.54);
  eaves(far,62*r,59.52*r,-12,4.79,[-4.5,2.8],1.11);
  eaves(far,62*r,61.42*r,4.79,13.05,[11],1.11);
  eaves(far,62*r,59.52*r,13.05,49,[19.2,26.5,34,42],1.11);
  for(const e of [-3.33,23.98]) NS(e,50.54*r,59.52*r,[[55.13*r,1.11]]);
  for(const e of [4.79,13.05]) NS(e,56.18*r,61.42*r);
  EW(56.18*r,-3.33,23.98,[[2.66,1.07],[11.83,1.31],[15.43,1.07]]);
  EW(54.25*r,-3.33,-1.23);
  EW(54.25*r,1.23,23.98,[[4.41,1.06],[7.06,1.1],[18.1,1.09],r>0?[15,1.01]:[21.82,1.06]]);
  NS(2.92,50.54*r,54.25*r,[[52.44*r,.91]]);
  for(const e of [5.94,13.05,r>0?17.11:20.22]) NS(e,50.54*r,54.25*r);

  for(const s of r>0?[16.94,22.32]:[17.68]) EW(s*r,-6.54,-1.23);
  for(const s of r>0?[16.83]:[15.69,23.21]) EW(s*r,1.23,7.44);
  const doors=values=>values.map(c=>[c*r,1.02]);
  NS(-1.23,10*r,54.25*r,[...doors([31,38,45]),...doors(r>0?[14,19.63,25.23]:[14,20.07]),[52.47*r,.92]]);
  NS(1.23,10*r,54.25*r,doors([...(r>0?[14.03,23.04]:[14,19.63,25.23]),31,38,45]));
  // Three dormer rooms to either side of the uninterrupted spine.
  for(const s of [28,34.5,41.5]) {
    EW(s*r,-6.54,-1.23);
    EW(s*r,1.23,7.44);
  }
  // A dressing room forms the private approach to each lake apartment.
  // Its two doors face one another, leaving a sightline to the dormer.
  for(const [i,s] of [31,38,45].entries()) {
    const j=i+(r>0?3:0), name=suiteNames[j];
    const add=(kind,x,y,w,d,k=1)=>item(kind,x,r*(s+y),w,d,k*r);
    NS(-3.36,r*[28,34.5,41.5][i],r*[34.5,41.5,48][i],[[s*r,1.18]]);
    label(21+j,name+' guest apartment',[-4.18,s*r]);
    label((21+j)+'a',name+' dressing room',[-2.27,s*r]);
    const side=i===1?-1:1;
    add('bed',-5.41,1.78*side,1.39,2.06,side);
    add('stand',-4.17,2.45*side,.53,.51);
    add('desk',-5.06,-2.40*side,1.73,.74,side);
    add('chair',-4.89,-1.51*side,.51,.53,side);
    add('press',-2.34,2.49*side,1.51,.68,-side);
    add('vanity',-2.3,-2.4*side,1.42,.72,side);
    add('trunk',-2.88,1.35*side,.6,.91);
    add('stove',-3.96,-2.31*side,.45,.63);
    if(i===2&&r<0) {
      label(18,'Travelling trunks',[4.44,s*r]);
      for(const k of [-1,1]) add('cases',4.82,k*2.46,3.22,.72,-k);
      add('trestles',6.66,0,1.28,.72);
    } else {
      const n=i*2+Number(r>0);
      label(i===2?37:27+n,i===2?'Companion’s room':['North','South','East','West'][n]+' family bedroom',[3.47,s*r]);
      add('bed',6.27,1.79,1.22,2.08);
      add('stand',5.23,2.49,.56,.5);
      add('press',2.71,2.49,1.86,.72,-1);
      add('desk',5.61,-2.44,1.7,.77);
      add('chair',5.65,-1.53,.5,.53);
      add('vanity',3.31,-2.4,1.42,.72);
      add('stove',1.96,-2.4,.79,.73);
      add('sofa',3.35,1.23,1.84,.77,-1);
    }
  }
  for(const e of [31.89,39.21]) NS(e,50.54*r,59.52*r,[[55.13*r,1.21]]);
  for(const [i,e] of [35.54,42.56].entries()) {
    label(19+i,r<0?['Grooms’ room','Spare bedsteads'][i]:['Visiting servants','Winter bedding'][i],[e,55.13*r]);
    for(const k of [-1,1]) {
      item(i?'cases':'bed',e-2.02,(55+k*3)*r,i?1.61:.89,i?.83:1.91,k*r);
      item(i?'rolls':'trunk',e+1.78,(55+k*3.5)*r,1.47,.76);
    }
    item('table',e,52*r,1.24,.79);
    item('stool',e,52.84*r,.42,.42);
  }
  EW(10*r,-12,13,[[0,1.66]],.26);
  // Open cross doors and the projecting towel shelf in the washroom recess.
  for(const k of [-1,1]) furniture.push([k*.99-.046,r*10.57-.43,k*.99+.046,r*10.57+.43]);
  furniture.push([-3.22,r*52.38-1.58,-2.9,r*52.38+1.58]);

  for(const [e,s] of [[-2.14,11.97],[2.14,11.97],[-2.19,24],[2.21,24],[-.37,57.58],[20.17,57.81]])
    item('flue',e,s*r,1.02,1.12);
  for(const s of [11.1,15.05,23.75,27.14]) for(const e of r<0?[-4.74]:[-4.74,6.22])
    item('press',e,r*s,2.04,.68,(s===11.1||s===23.75)?r:-r);
  item('closet',1.98,r*51.21,.72,.83);
  item('basins',4.31,r*51.03,2.06,.68,r);
  for(const [e,s] of [[-8,52.56],[-4.74,57.86],[25.53,52.22],[30.23,57.73]])
    item('bed',e,r*s,.86,1.94,s<55?-r:r);
  label(r>0?5:4,r>0?'Visiting maids':'Visiting valets',[-6.42,r*55.1],[27.84,r*55.1]);
  label(11,'Washroom and closet',[4.38,r*52.56],[2,r*53.02]);
  label(9,'Open roof space',[1.05,r*57.99]);
  label(r>0?'C':'B',r>0?'South back stair':'North back stair',[11.81,r*58.71]);
}

item('cistern',...headerTank);

// Casements in the new masonry pavilion stand on the two principal fronts.
for(const [side,face] of [['W',-12],['E',13]])
  eaves(side,face,face+(side==='W'?.65:-.65),-10,10,[-7.43,-3.71,0,3.71,7.43],1.62);
NS(-1.23,-10,10,[[0,1.54]]);
NS(1.23,-10,10,[[-7,1.16],[0,1.36],[7,1.16]]);
for(const s of [-5.48,5.48]) EW(s,1.23,12.35,[[8.54,1.17]]);
label(31,'Upper lake drawing room',[-4.2,0]);
label(35,'Visiting governess’s room',[4.51,-7]);
label(33,'Children’s playroom',[4.8,0]);
label(34,'Night nursery',[4.75,7]);
for(const r of [-1,1]) {
  item('sofa',-6.37,r*5.91,2.67,1,-r);
  item('table',-6.39,r*4.19,1.47,.81);
  for(const x of [-7.59,-5.15]) item('chair',x,r*3.32,.73,.74,r);
  item('shelves',-6.52,r*9.53,3.87,.51,-r);
  item('stove',-2.24,r*8.89,1.22,.99,-r);
  item('desk',-9.45,r*8.98,1.67,.8,-r);
  item('chair',-9.46,r*8,.55,.57,-r);
  item('sofa',-2.48,r*3.74,1.94,.88,-r);
  item('stand',-9.84,r*1.84,.62,.59);
  item('shelves',5.3,r*5,3.6,.55,-r);
  item('stove',2.17,r*4.64,.92,.84,-r);
  item('toys',10.24,r*4.86,2.3,.78,-r);
  item('bench',7.4,r*1.28,2.06,.4,-r);
  item('cot',r>0?10.46:6.28,8.57,1.11,1.89,1);
  item('stand',r>0?9.39:5.23,9.1,.66,.59);
}
item('blocks',7.4,0,2.46,1.23);
item('chest',2.94,9.32,2.01,.72);
item('vanity',7.92,9.32,1.54,.72,-1);
item('chair',11.18,6.34,.68,.68,1);
item('bed',10.78,-8.37,1.27,2.13,-1);
item('stand',9.59,-9.28,.53,.52);
item('vanity',3.09,-9.31,1.43,.72,1);
item('desk',6.91,-9.3,1.8,.83,1);
item('chair',6.85,-8.37,.55,.54,1);
item('press',5.93,-6.03,2.78,.76,-1);

// A schoolroom with a lending library on one side and the tutor on the other.
label(38,'School library',[4.68,-13.71]);
label(32,'Old schoolroom',[3.42,-19.63]);
label(36,'Tutor’s room',[3.81,-25.23]);
for(const s of [-10.55,-15.17]) item('shelves',5.08,s,3.81,.54,s<-12?1:-1);
item('table',4.81,-12.3,1.75,.78);
item('chair',5.69,-13.21,.53,.56,1);
item('slate',4.63,-16.05,3.32,.34,1);
item('desk',4.71,-17.4,1.95,.73,-1);
for(const s of [-19.45,-21.44]) {
  item('desk',5.19,s,2.76,.74,1);
  item('bench',5.19,s-.77,2.32,.43,1);
}
item('stove',2.08,-16.78,.81,.77,1);
item('bed',6.42,-24.58,1.18,2.11,1);
item('desk',4.33,-27.35,1.79,.77,1);
item('chair',4.33,-26.47,.53,.53,1);
item('press',2.51,-27.33,1.54,.71,1);
item('vanity',4.35,-23.82,1.43,.73,-1);
for(const [e,s] of [[-5.44,-12.75],[-2.61,-15.58],[-5.53,-20.05],[-5.49,-25.25],[-3,-25.92],
  [-5.46,12.86],[-4.24,18.95],[-4.47,25.17],[6.25,12.93],[6.63,18.81],[2.67,19.21],[4.96,25.41]])
  item('bed',e,s,.89,1.91,s===-15.58?1:-1);
// The next dormer south of a is obscured by a linen press.
item('press',-6.18,26,.64,2.74,1);
item('chest',-2.82,17.71,1.85,.47);

for(const x of [14.54,16.37,21.63]) item('press',x,-58.14,.57,2.4,1);
for(const [e,s] of [[8.89,-53.26],[11.89,-53],[15.17,-53.24],[18.12,-53.18],[22.88,-51.45],[7.42,-51.17]])
  item('trunk',e,s,1.35,.83);
for(const e of [8.99,15.08,19.43]) item('airer',e,51.58,2.15,.82);

label(1,'Chambermaids',[-3.96,13.87],[-3.63,20.77],[-3.22,25.45]);
label(2,'Women servants',[4.34,13.41],[4.32,22.11]);
label(3,'Menservants',[-4.13,-13.48],[-4.12,-22.07]);

label(7,'Luggage',[10.16,-52.17],[16.16,-52.26]);
label(8,'Airing linen',[10.68,52.18],[15.18,52.68],[20.39,52.68]);
label(9,'Open roof space',[18.49,57.8]);

label(12,'Boxroom',[18.23,-57.83],[22.18,-52.21]);


// The visiting servants bring their own boxes. Leave a passage between
// the two beds and a clear approach to each end dormer.
for(const side of [-1,1]) {
  const add=(kind,e,s,w,d,k=1)=>item(kind,e,side*s,w,d,k*side);
  for(const [x,y] of [[-6.18,51.2],[27.48,51.2]]) {
    add('toilet',x,y,1.44,.69);
    add('stool',x+.28,y+.78,.4,.4);
    add('rail',x+1.72,y-.32,1.53,.39);
    add('trunk',x-.46,58.83,1.29,.67);
  }
  add('chest',-8.22,58.86,1.64,.67);
  add('press',25.21,59,1.71,.71,-1);
  add('trunk',30.24,52.26,1.35,.78);
  add('table',28.73,56.67,1.23,.79);
  add('stool',28.69,57.48,.4,.4);
  add('hamper',5.24,53.58,.61,.61);
  add('hamper',-1.96,53.54,.55,.55);
  // Spare shutters and the carpenter's equipment stand away from flues.
  add('frames',-2.14,59.02,1.74,.63,-1);
  add('trestles',1.26,58.68,1.88,.67);
  add('trunk',3.93,58.84,1.22,.68);
}

// Sleeping rooms along the two sides of the main roof.
for(const [x,y,k] of [[-3.68,-12.67,1],[-3.37,-18.45,-1],
  [-3.51,16.25,-1],[-2.37,21.68,-1],[-2.61,27.3,-1],
  [3.92,10.91,1],[4.11,17.53,1]]) {
  item('toilet',x,y,1.39,.61,k);
  item('stool',x+.18,y+.76*k,.39,.39);
}
for(const [x,y] of [[-5.64,-16.92],[-5.19,21.68],
  [-3.41,12.34],[3.33,15.99],[3.08,21.1],[6.22,26.45]])
  item('trunk',x,y,1.18,.59);
for(const [x,y,k] of [[-4.44,22.78,1],[3.6,15.14,-1],[-3.59,-22.74,1]])
  item('rail',x,y,1.7,.434,k);

// Clothes, travelling cases and clean linen are stored separately.
for(const [x,y] of [[11.46,51.54],[16.14,53.43],[22.19,51.53]])
  item('folding',x,y,1.56,.72);
for(const [x,y] of [[6.68,51.27],[16.55,51.52],[17.75,51.45],[23.17,53.46]])
  item('hamper',x,y,.69,.69);
for(const [x,y] of [[9.63,-51.32],[14.43,-51.35],[18.73,-51.32],
  [21.19,-51.27],[18.44,-58.8],[22.96,-58.84]])
  item('cases',x,y,1.44,.72);

// Spare furnishings kept in the returns above the service wings.
for(const [x,y] of [[17.14,58.75],[22.35,58.84]]) item('cases',x,y,1.49,.82);
item('rolls',14.86,58.81,2.82,.86);
item('trestles',18.38,56.98,2.17,.69);
item('frames',21.72,56.91,1.48,.67,1);
