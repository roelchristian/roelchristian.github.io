import {headerTank} from './waterPlan.js';
// Plate XXXIII, in metres east and south. The pockets behind the dwarf
// walls are solid on the walking plan except where a dormer cuts through.
const walls=[], openings=[], windows=[], rooms=[], furniture=[];
export const atticPlan={walls,openings,windows,outerDoors:[],columns:[],rooms,furniture,thickness:.45};
export const fittings=[];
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
    eaves(side,face,inner,r<0?-28:10,r<0?-10:28,[14,20,25.4].map(s=>s*r).sort((a,b)=>a-b),1.38);
  for(const [side,face,inner] of [['W',-12,-9.33],['E',34,31.38]])
    eaves(side,face,inner,r<0?-39.52:30.54,r<0?-30.54:39.52,[35*r],1.48);
  strip(-12,28,-1.23,30.54);
  strip(1.23,28,34,30.54);
  eaves(far,42*r,39.52*r,-12,4.79,[-4.5,2.8],1.11);
  eaves(far,42*r,41.42*r,4.79,13.05,[11],1.11);
  eaves(far,42*r,39.52*r,13.05,34,[19.2,26.5],1.11);
  for(const e of [-3.33,23.98]) NS(e,30.54*r,39.52*r,[[35.13*r,1.11]]);
  for(const e of [4.79,13.05]) NS(e,36.18*r,41.42*r);
  EW(36.18*r,-3.33,23.98,[[2.66,1.07],[11.83,1.31],[15.43,1.07]]);
  EW(34.25*r,-3.33,-1.23);
  EW(34.25*r,1.23,23.98,[[4.41,1.06],[7.06,1.1],[18.1,1.09],r>0?[15,1.01]:[21.82,1.06]]);
  NS(2.92,30.54*r,34.25*r,[[32.44*r,.91]]);
  for(const e of [5.94,13.05,r>0?17.11:20.22]) NS(e,30.54*r,34.25*r);

  for(const s of r>0?[16.94,22.32]:[17.68]) EW(s*r,-6.54,-1.23);
  for(const s of r>0?[16.83]:[15.69,23.21]) EW(s*r,1.23,7.44);
  const doors=values=>values.map(c=>[c*r,1.02]);
  NS(-1.23,10*r,34.25*r,[...doors(r>0?[14,19.63,25.23]:[14,20.07]),[32.47*r,.92]]);
  NS(1.23,10*r,34.25*r,doors(r>0?[14.03,23.04]:[14,19.63,25.23]));
  EW(10*r,-12,13,[[0,1.66]],.26);
  // Open cross doors and the projecting towel shelf in the washroom recess.
  for(const k of [-1,1]) furniture.push([k*.99-.046,r*10.57-.43,k*.99+.046,r*10.57+.43]);
  furniture.push([-3.22,r*32.38-1.58,-2.9,r*32.38+1.58]);

  for(const [e,s] of [[-2.14,11.97],[2.14,11.97],[-2.19,24],[2.21,24],[-.37,37.58],[20.17,37.81]])
    item('flue',e,s*r,1.02,1.12);
  for(const s of [11.1,15.05,23.75,27.14]) for(const e of [-4.74,6.22])
    item('press',e,r*s,2.04,.68,(s===11.1||s===23.75)?r:-r);
  item('closet',1.98,r*31.21,.72,.83);
  item('basins',4.31,r*31.03,2.06,.68,r);
  for(const [e,s] of [[-8,32.56],[-4.74,37.86],[25.53,32.22],[30.23,37.73]])
    item('bed',e,r*s,.86,1.94,s<35?-r:r);
  label(r>0?5:4,r>0?'Visiting maids':'Visiting valets',[-6.42,r*35.1],[27.84,r*35.1]);
  label(11,'Washroom and closet',[4.38,r*32.56],[2,r*33.02]);
  label(9,'Open roof space',[1.05,r*37.99]);
  label(r>0?'C':'B',r>0?'South back stair':'North back stair',[11.81,r*38.71]);
}

item('cistern',...headerTank);

// The low verge below the rafters is beyond standing headroom.
walls.push([-12,-10,-9.94,10],[10.94,-10,13,10]);
NS(-1.23,-10,10,[[1.94,.86]]);
NS(1.23,-10,10,[[0,1.32]]);
for(const s of [-8,-4,4,8]) for(const e of [-9.64,-2.42,2.44,10.64]) item('post',e,s,.42,.42);

for(const [e,s] of [[-5.44,-12.75],[-2.61,-15.58],[-5.53,-20.05],[-5.49,-25.25],[-3,-25.92],
  [-5.46,12.86],[-4.24,18.95],[-4.47,25.17],[6.25,12.93],[6.63,18.81],[2.67,19.21],[4.96,25.41]])
  item('bed',e,s,.89,1.91,s===-15.58?1:-1);
// The next dormer south of a is obscured by a linen press.
item('press',-6.18,26,.64,2.74,1);
item('chest',-2.82,17.71,1.85,.47);
item('press',3.78,-17.16,4.21,.55,-1);
for(const x of [14.54,16.37,21.63]) item('press',x,-38.14,.57,2.4,1);
for(const [e,s] of [[8.89,-33.26],[11.89,-33],[15.17,-33.24],[18.12,-33.18],[22.88,-31.45],[7.42,-31.17]])
  item('trunk',e,s,1.35,.83);
for(const e of [8.99,15.08,19.43]) item('airer',e,31.58,2.15,.82);

label(1,'Chambermaids',[-3.96,13.87],[-3.63,20.77],[-3.22,25.45]);
label(2,'Women servants',[4.34,13.41],[4.32,22.11]);
label(3,'Menservants',[-4.13,-13.48],[-4.12,-22.07]);
label(6,'Wardrobes',[4.22,-13.86],[4.22,-19.98],[4.22,-25.31]);
label(7,'Luggage',[10.16,-32.17],[16.16,-32.26]);
label(8,'Airing linen',[10.68,32.18],[15.18,32.68],[20.39,32.68]);
label(9,'Open roof space',[6.76,0],[18.49,37.8]);
label(10,'Over the great saloon',[-5.53,0]);
label(12,'Boxroom',[18.23,-37.83],[22.18,-32.21]);


// The visiting servants bring their own boxes. Leave a passage between
// the two beds and a clear approach to each end dormer.
for(const side of [-1,1]) {
  const add=(kind,e,s,w,d,k=1)=>item(kind,e,side*s,w,d,k*side);
  for(const [x,y] of [[-6.18,31.2],[27.48,31.2]]) {
    add('toilet',x,y,1.44,.69);
    add('stool',x+.28,y+.78,.4,.4);
    add('rail',x+1.72,y-.32,1.53,.39);
    add('trunk',x-.46,38.83,1.29,.67);
  }
  add('chest',-8.22,38.86,1.64,.67);
  add('press',25.21,39,1.71,.71,-1);
  add('trunk',30.24,32.26,1.35,.78);
  add('table',28.73,36.67,1.23,.79);
  add('stool',28.69,37.48,.4,.4);
  add('hamper',5.24,33.58,.61,.61);
  add('hamper',-1.96,33.54,.55,.55);
  // Spare shutters and the carpenter's equipment stand away from flues.
  add('frames',-2.14,39.02,1.74,.63,-1);
  add('trestles',1.26,38.68,1.88,.67);
  add('trunk',3.93,38.84,1.22,.68);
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
for(const [x,y,k] of [[-4.44,22.78,1],[3.6,15.14,-1],[-3.59,-22.74,1],
  [3.78,-22.67,1],[3.86,-11.05,1],[4.16,-26.99,1]])
  item('rail',x,y,1.7,.434,k);

// Clothes, travelling cases and clean linen are stored separately.
for(const [x,y] of [[4.41,-13.08],[4.48,-20.96],[4.12,-24.48],
  [11.46,31.54],[16.14,33.43],[22.19,31.53]])
  item('folding',x,y,1.56,.72);
for(const [x,y] of [[2.04,-15.02],[2.04,-21.76],[6.69,-26.29],
  [6.68,31.27],[16.55,31.52],[17.75,31.45],[23.17,33.46]])
  item('hamper',x,y,.69,.69);
for(const [x,y] of [[9.63,-31.32],[14.43,-31.35],[18.73,-31.32],
  [21.19,-31.27],[18.44,-38.8],[22.96,-38.84]])
  item('cases',x,y,1.44,.72);

// Keep the central spans open. Rolled carpets, surplus furniture and
// packing boards occupy the margins, between the principal trusses.
for(const [x,y] of [[-7.98,-8.84],[-6.26,-8.84],[4.02,8.84],[5.72,8.84],
  [17.14,38.75],[22.35,38.84]]) item('cases',x,y,1.49,.82);
for(const [x,y] of [[-7.84,6.84],[-4.62,8.74],[7.89,-8.64],[6.18,-7.03],
  [14.86,38.81]]) item('rolls',x,y,2.82,.86);
for(const [x,y] of [[-7.85,-4.81],[-7.85,-2.48],[8.8,5.03],[8.8,6.83],
  [18.38,36.98]]) item('trestles',x,y,2.17,.69);
for(const [x,y,k] of [[-5.28,-6.71,1],[7.29,8.99,-1],[9.17,-5.93,1],
  [21.72,36.91,1]]) item('frames',x,y,1.48,.67,k);
