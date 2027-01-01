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
  for(const [i,s] of [31,38,45].entries()) {
    label(13+i,r<0?['Valets’ room','Footmen’s room','Coachmen’s room'][i]:['Ladies’ maids','Seamstresses','Housemaids'][i],[-4.33,s*r]);
    label(16+i,r<0?['Spare hangings','Carpet store','Travelling trunks'][i]:['Table linen','Bed linen','Laundry room'][i],[4.44,s*r]);
    for(const k of [-1,1]) {
      item('bed',-5.55,r*(s+k*1.73),.86,1.94,k*r);
      item('trunk',-3.56,r*(s+k*2.47),1.34,.68);
      item(r<0?['frames','rolls','cases'][i]:'press',4.82,r*(s+k*2.46),3.22,.72,-k*r);
    }
    item('stool',-2.43,r*(s+1.57),.4,.4);
    item(r<0?'trestles':'folding',6.66,s*r,1.28,.72);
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
  for(const s of [11.1,15.05,23.75,27.14]) for(const e of [-4.74,6.22])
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
for(const x of [14.54,16.37,21.63]) item('press',x,-58.14,.57,2.4,1);
for(const [e,s] of [[8.89,-53.26],[11.89,-53],[15.17,-53.24],[18.12,-53.18],[22.88,-51.45],[7.42,-51.17]])
  item('trunk',e,s,1.35,.83);
for(const e of [8.99,15.08,19.43]) item('airer',e,51.58,2.15,.82);

label(1,'Chambermaids',[-3.96,13.87],[-3.63,20.77],[-3.22,25.45]);
label(2,'Women servants',[4.34,13.41],[4.32,22.11]);
label(3,'Menservants',[-4.13,-13.48],[-4.12,-22.07]);
label(6,'Wardrobes',[4.22,-13.86],[4.22,-19.98],[4.22,-25.31]);
label(7,'Luggage',[10.16,-52.17],[16.16,-52.26]);
label(8,'Airing linen',[10.68,52.18],[15.18,52.68],[20.39,52.68]);
label(9,'Open roof space',[6.76,0],[18.49,57.8]);
label(10,'Over the great saloon',[-5.53,0]);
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
for(const [x,y,k] of [[-4.44,22.78,1],[3.6,15.14,-1],[-3.59,-22.74,1],
  [3.78,-22.67,1],[3.86,-11.05,1],[4.16,-26.99,1]])
  item('rail',x,y,1.7,.434,k);

// Clothes, travelling cases and clean linen are stored separately.
for(const [x,y] of [[4.41,-13.08],[4.48,-20.96],[4.12,-24.48],
  [11.46,51.54],[16.14,53.43],[22.19,51.53]])
  item('folding',x,y,1.56,.72);
for(const [x,y] of [[2.04,-15.02],[2.04,-21.76],[6.69,-26.29],
  [6.68,51.27],[16.55,51.52],[17.75,51.45],[23.17,53.46]])
  item('hamper',x,y,.69,.69);
for(const [x,y] of [[9.63,-51.32],[14.43,-51.35],[18.73,-51.32],
  [21.19,-51.27],[18.44,-58.8],[22.96,-58.84]])
  item('cases',x,y,1.44,.72);

// Keep the central spans open. Rolled carpets, surplus furniture and
// packing boards occupy the margins, between the principal trusses.
for(const [x,y] of [[-7.98,-8.84],[-6.26,-8.84],[4.02,8.84],[5.72,8.84],
  [17.14,58.75],[22.35,58.84]]) item('cases',x,y,1.49,.82);
for(const [x,y] of [[-7.84,6.84],[-4.62,8.74],[7.89,-8.64],[6.18,-7.03],
  [14.86,58.81]]) item('rolls',x,y,2.82,.86);
for(const [x,y] of [[-7.85,-4.81],[-7.85,-2.48],[8.8,5.03],[8.8,6.83],
  [18.38,56.98]]) item('trestles',x,y,2.17,.69);
for(const [x,y,k] of [[-5.28,-6.71,1],[7.29,8.99,-1],[9.17,-5.93,1],
  [21.72,56.91,1]]) item('frames',x,y,1.48,.67,k);
