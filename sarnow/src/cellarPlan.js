import {forcePump} from './waterPlan.js';
import {cellarRise} from './backStairPlan.js';

// Plate XXXIV. Only the old range is excavated. The mews ends of the
// two wings stop at the bearing wall immediately beyond the back stairs.
const walls=[],windows=[],openings=[],rooms=[],furniture=[];
export const cellarPlan={walls,windows,openings,rooms,furniture,outerDoors:[],eastLimit:13.05,columns:[],thickness:1.16};
export function cellarHeight(s) {
  const run=s<0?.68:1.02;
  return cellarRise-.36*Math.max(0,Math.min(1,(48+run/2-Math.abs(s))/run));
}

function wall(axis,k,a,b,gaps=[],d=.92) {
  const piece=(l,r)=>{
    if(r>l) walls.push(axis==='E'?[l,k-d/2,r,k+d/2]:[k-d/2,l,k+d/2,r]);
  };
  let from=Math.min(a,b);
  for(const [at,w] of gaps) {
    piece(from,at-w/2);
    openings.push(axis==='E'?[at,k,axis,w,d]:[k,at,axis,w,d]);
    from=at+w/2;
  }
  piece(from,Math.max(a,b));
}
const ew=(...args)=>wall('E',...args),ns=(...args)=>wall('S',...args);
walls.push([-12,-10,-10.84,10],[11.84,-10,13,10]);
for(const r of [-1,1]) {
  const strip=(e,s,u,v)=>walls.push(r<0?[e,-v,u,-s]:[e,s,u,v]);
  strip(-10.84,8.84,-7.84,10);
  strip(8.84,8.84,11.84,10);
  strip(-9,10,-7.84,48);
  strip(8.84,10,10,48);
  strip(-12,48,-7.84,49.16);
  strip(8.84,48,14.19,49.16);
  strip(-12,49.16,-10.84,60.84);
  strip(13.03,49.16,14.19,61.16);
  strip(-12,60.84,4.79,62);
  strip(4.79,61.16,14.19,62);
  for(const s of [11.95,15.42,19,22.58,26.05]) {
    windows.push([-9,r*s,'W',.95]);
    if(r<0 || s<21) windows.push([10,r*s,'E',.95]);
  }
  for(const s of [50.48,59.52]) windows.push([-12,r*s,'W',.92]);
  for(const e of [-9.56,-5.45,2.79,6.9]) if(r<0 || e!==2.79)
    windows.push([e,62*r,r<0?'N':'S',.82]);
  for(const s of [4,8]) windows.push([-12,r*s,'W',.98],[13,r*s,'E',.98]);

  ew(56.18*r,-10.84,13.03,[[-5.17,1.35],r>0?[2.79,1.58]:[2.43,1.29],[11.82,1.42]],.44);
  ns(-1.36,56.4*r,60.84*r,[],.86);
  ns(4.79,56.4*r,61.16*r,[],.44);
  ew(54.11*r,-10.84,-.9);
  ew(54.11*r,.9,13.03);
  ew(48*r,-7.84,8.84,[[0,1.8]],1.04);
  for(const side of [-1,1]) {
    ns(1.36*side,48.52*r,53.65*r,[[51.1*r,1.22]]);
    const l=side<0?-10.84:1.82,u=side<0?-1.82:11.84;
    ew(4.4*r,l,u);
    ew(10*r,Math.max(l,-7.84),Math.min(u,8.84));
    ew(19.82*r,Math.max(l,-7.84),Math.min(u,8.84));
  }
  for(const k of [28,38]) {
    ew(k*r,-7.84,-1.82);
    ew(k*r,1.82,8.84);
    const s=(k+5)*r;
    const cold=r<0;
    rooms.push([-4.65,s,k===28?'15':'17',cold?(k===28?'Vintage cellar':'Spirit cellar'):(k===28?'Winter provisions':'Apple store')],
      [5.12,s,k===28?'16':'18',cold?(k===28?'Bottled beer':'Glass store'):(k===28?'Preserves':'Salt store')]);
  }
  rooms.push([-6.17,7.24*r,'2','Bottle store'],[-6.57,59.05*r,'12','Fuel for the stoves'],
    [11.81,58.71*r,r<0?'B':'C',r<0?'North back stair':'South back stair']);
  for(const s of [14.89,23.81])
    rooms.push(r<0?[-4.85,-s,'1','Cask wine']:[-3.1,s<20?14:23,'9','Root vegetables'],
      r<0?[5.78,-s,'5','Fruit']:[4.67,s,'10','Packing cases']);
}
for(const e of [-1.36,1.36])
  ns(e,-47.48,47.48,[-43,-33,-23.14,-14.53,-7.2,0,7.2,14.53,23.14,33,43].map(s=>[s,1.26]));
ns(-6.46,48.52,53.65,[[51.27,1.33]],1.05);
ew(22.13,1.82,5.25,[],.76);
ns(4.79,20.28,21.75,[[20.98,.97]]);
ns(6.43,-53.65,-48.52,[[-51.76,1.17]],.88);
ew(-7.15,7.795,11.84,[],.73);
ns(8.22,-9.54,-7.515,[[-8.48,1.08]],.85);
ns(-9.17,-3.94,3.94,[[.88,1.2]],.93);
ew(15.93,-7.84,-5.17,[],.88);
ns(-5.73,16.37,19.36,[[17.93,1.28]],1.12);
ns(5.71,4.86,9.54,[[7.51,1.21]],.67);
ew(25.31,-7.84,-5.98,[],.96);
ns(-6.35,25.79,27.48,[[26.68,1.09]],.74);
rooms.push([-6.17,0,'3','Reserve wines'],[-6.25,-51.08,'4','Bottling room'],
  [3.68,-51.16,'6','Drinks and mineral water'],[8.05,-50.32,'6','Drinks and mineral water'],
  [5.92,-7.04,'7','Dry stores'],[3.74,7.16,'7','Dry stores'],[9.19,7.16,'7','Dry stores'],
  [6.63,0,'8','Cellar vestibule'],[-9.14,51.22,'11','Household stores'],
  [-3.89,52.11,'11','Household stores'],[6.67,51.05,'11','Household stores'],
  [1.78,-59.27,'13','Lamp store'],[.22,59.18,'14','Cask slide and steps']);

// One set of footprints for furnishing, navigation, contact shade and plan.
export const fittings=[];
function place(kind,e,s,w,d) {
  fittings.push([kind,e,s,w,d]);
  furniture.push([e-w/2,s-d/2,e+w/2,s+d/2]);
}
for(const e of [-6.94,-3.42]) for(const s of [-25.58,-21.69,-17.71,-16.05,-12.97,-11.49])
  place('tun',e,s,1.37,1.37);
for(const s of [-8.45,-5.59,5.64,8.45]) {
  place('wine',-6.43,s,7.68,.54);
  if(s<0) place('dry',4.59,s,4.72,.54);
  else {
    place('dry',3.52,s,2.58,.54);
    place('dry',8.37,s,3.72,.54);
  }
}
for(const s of [12,14.46,16.92,22.51,24.97]) place('case',7.245,s+.68,1.79,1.36);
for(const r of [-1,1]) {
  place('reserve',-5.2,3.37*r,6,.68);
  place('wood',-8.85,60.17*r,3.24,.98);
  place('wood',-4.36,60.17*r,4.95,.98);
  place('wood',-8.85,57.1*r,3.24,.98);
}
for(const s of [-26.27,-20.98,-18.52,-11.24]) place('fruit',5.28,s,5.45,.95);
for(const s of [11.42,14.81,21.25,24.18]) place('roots',-4.95,s,4.6,1.12);
for(const e of [3.86,9.64]) {
  place('water',e,-53.08,e<5?3.3:4.8,.64);
  place('house',e,53.06,e<5?3.3:4.8,.78);
}
place('water',10.42,-49.84,3.65,.64);
place('house',-8.9,53,3.24,.78);
place('house',-4,49.23,3,.78);
place('bench',-6.44,-52.65,5.3,1.18);
place('tun',-9.52,-50.42,1.37,1.37);
place('lamps',1.71,-60.15,4.18,.6);
place('slide',2.79,59.44,2.42,2.8);
place('bench',8.65,2.6,4.12,1.18);

// Leave the central gangways clear for moving casks from the south hatch.
place('cooper',-5.15,-18.87,2.34,.79);
place('pail',-5.99,-12.97,.46,.46);
place('pail',-4.38,-21.69,.46,.46);
place('demijohns',-5.1,-26.79,1.65,.83);
place('tasting',-5.19,-1.64,2.28,.88);
place('stool',-6.7,-1.36,.49,.49);
place('demijohns',-9.39,-6.43,1.56,.84);
place('demijohns',-3.69,-49.21,1.64,.84);
place('demijohns',10.91,-6.1,1.56,.84);
place('demijohns',3.54,-49.33,1.54,.84);
place('stool',8.04,1.52,.49,.49);
place('house',8.55,-3.4,5.31,.76);
place('sacks',3.83,3.25,2.04,1.03);
place('sacks',10.82,7.35,1.78,.91);
place('sacks',-4.19,53,2.42,.97);
place('sacks',-4.33,18.68,1.43,1.06);
place('sacks',-3.53,26.72,2.48,1.08);
for(const s of [-17.29,-25.03]) place('hampers',4.25,s,2.06,1.02);
for(const s of [12.4,26.4]) place('hampers',3.62,s,2.34,1.14);
for(const r of [-1,1]) place('chopping',-2.71,57.51*r,1.4,1.22);
place('lampBench',-.32,-58.4,1.05,2.55);
place('rope',-.13,60.1,1.36,1.12);

// Recesses off the pantry, reserve wine cellar and vegetable stores.
place("dry",10.21,-8.48,2.47,.54);
place("reserve",-10.23,-3.42,1.01,.66);
place("reserve",-10.23,3.42,1.01,.66);
place("sacks",-7.07,16.95,1.37,.92);
place("sacks",-7.27,26.28,.78,.87);
place("hampers",3.21,20.8,2.16,.93);

for(const sign of [-1,1]) for(const s of [29.7,36.3,39.7,46.3]) {
  place(sign<0?'reserve':'roots',-4.8,sign*s,4.6,.86);
  place(sign<0?'water':'case',5.11,sign*s,sign<0?4.4:1.79,sign<0?.64:1.36);
}
place('pump',...forcePump);

// Walk-in starts only. The plan still shows the numbered rooms.
export const cellarViews={
  cellars:[-5.03,-10.99,-1.66,-.12],
  'reserve-wines':[-4.3,.59,-1.93,-.26],
  'bottling-room':[-5.81,-49.46,-1.89,-.21],
  'cellar-office':[6.84,.29,1.01,-.23],
  'fruit-cellar':[4.93,-14.95,-1.55,-.24],
  'fuel-store':[-5.31,57.25,.71,-.26],
  'lamp-store':[2.46,-57.12,-2.13,-.22],
  'cask-slide':[1.35,57.03,1.12,-.05]
};
for(const view of Object.values(cellarViews)) view.push(cellarHeight(view[1]));

