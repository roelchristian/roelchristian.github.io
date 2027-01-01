import {inn,world as fromInn} from './innPlan.js';
// Across the road from the inn, short of the bank at the fork.
export const post=[...fromInn(-15.5,39),15,8.5,inn[4]+Math.PI];
import {homes,fitHome} from './villageHomes.js';
import {trades,fitTrade} from './villageTrades.js';
import {growthHomes} from './villageGrowthPlan.js';
import {randomStream} from './mesh.js';
// Plates VI–VIII and the school elevation. u runs along the eaves,
// v towards the street. The plan also supplies the collision and map data.
import {village} from './villagePlan.js';

export const villageRooms=new Map(),villageDoors=[],villageViews=[];
export const site=(u,v,w,d,a=0)=>[...village(u,v),w,d,a-Math.PI/2];
export const school=site(520,306,19,12),doctor=site(758,626,17,10,.43),
  shop=site(665,583,14,8,.65),office=site(301,434,19,7.6,.23),forge=site(155,409,14.2,6.6,.255);
// On the district road beyond the bridge. The fire cart stands across
// from the village well in the break between the Thursday market carts.
export const gendarmerie=[-554,-423,16,10,.06],fireDepot=site(447,545,12,7,Math.PI+.26);
export const schoolBays=[-7.65,-5.18,-2.71,-.24,2.31,5.1,7.6];
export const stair={x:5.66,start:1.96,end:-2.1,rise:3.09};
export const upper=c=>c.serviceRise>stair.rise/2;
function premises(id,label,lot,h,aliases,first,look,holding) {
  const [x,z,w,d,a]=lot,C=Math.cos(a),S=Math.sin(a),U=w/2,V=d/2;
  const world=(u,v)=>[x+C*u-S*v,z+S*u+C*v];
  const local=(X,Z)=>[C*(X-x)+S*(Z-z),C*(Z-z)-S*(X-x)];
  const levels=[],doors=[];
  const bounds={x,z,width:w*Math.abs(S)+d*Math.abs(C),height:w*Math.abs(C)+d*Math.abs(S)};
  const plan={id,label,x,z,w,d,a,world,local,levels,doors,bounds,look,
    base:terrain=>terrain(x,z)+(id==='apothecary'?.22:.28)};
  villageRooms.set(id,plan);
  function door(u,v,du,dv,width) {
    const [x,z]=world(u,v),dx=C*du-S*dv,dz=S*du+C*dv;
    const entry={x,z,u,v,dx,dz,du,dv,width,service:id,label};
    doors.push(entry);villageDoors.push(entry);
  }
  function floor(height) {
    const walls=[],items=[],openings=[],windows=[],lamps=[],rooms=[];
    const level={walls,items,openings,windows,lamps,rooms,height};
    levels.push(level);
    function wall(vertical,at,start,end,gaps=[],size=.16) {
      const rect=(m,n)=>vertical?{u:at,v:m,w:size,d:n}:{u:m,v:at,w:n,d:size};
      for(const [centre,length] of gaps) {
        const edge=centre-length/2;
        if(edge>start) walls.push(rect((start+edge)/2,edge-start));
        openings.push({...rect(centre,length),vertical});
        start=edge+length;
      }
      if(end>start) walls.push(rect((start+end)/2,end-start));
    }
    const item=(kind,u,v,w,d,k=0,turn=0)=>items.push({kind,u,v,w:turn%2?d:w,d:turn%2?w:d,variant:k,turn});
    const room=(name,l,r,b,f)=>rooms.push({name,l,r,b,f});
    for(const k of [-1,1]) {
      wall(true,k*(U-.13),-V,V,[],.26);
      wall(false,k*(V-.13),-U+.26,U-.26,[],.26);
    }
    return {wall,item,room,windows,lamps};
  }
  const {wall,item,room,windows,lamps}=floor(h);
  const home=(u,v)=>{
    item('table',u,v,1.82,.95,1);
    for(const s of [-1,1]) item('bench',u,v+.99*s,1.91,.41);
    lamps.push([u,v]);
  };
  if(!holding && id!=='apothecary') {
    for(const k of [1,-1]) {
      door(id==='school'?2.31:0,k*V,0,k,id==='smith'||id==='village-fire'?3.35:1.56);
      const bays=id==='school'?schoolBays.filter((u,j)=>j!==4 && (k>0 || (j!==1 && j!==2))):
        (id==='smith'||id==='shop'||id==='village-fire'?[-w/3,w/3]:[-.4*w,-.2*w,.2*w,.4*w]);
      if(id==='post-office' && k<0)bays.splice(1,1);
      for(const u of bays) windows.push([u,k*V,0,k,id==='shop'?2.4:1.35]);
      for(const v of [-.23*d,.23*d]) windows.push([k*U,v,k,0,1.21]);
    }
  }
  if(holding) {
    const {index,fit}=holding;
    plan.holding=index;
    // Turn from the entrance towards the principal work bench.
    if(fit===fitTrade)plan.look[2]=index===27?.58:index===16?.28:index===191?-.64:-.56;
    // Match the plinth and pitches on the sloping road, including the
    // height at the centre of the front wall on a convex terrace.
    plan.base=terrain=>Math.max(...[[0,0],[0,V],[U,V],[U,-V],[-U,V],[-U,-V]]
      .map(q=>terrain(...world(...q))))+.105;
    door(0,V,0,1,1.27);
    for(const k of [-1,1]){
      windows.push([k*w*.29,V,0,1,1.17],[k*w*.19,-V,0,-1,1.17]);
      if(w>14)windows.push([k*2.1,V,0,1,1.17]);
      if(w>=9.4)windows.push([k*U,0,k,0,.96]);
    }
    fit(index,{wall,item,room,windows,lamps},plan);
    holdings.set(lot,plan);
  } else if(id==='school') {
    door(U,0,1,0,1.31);
    wall(true,1.14,-5.73,5.73,[[-3.8,1.28],[4.47,1.34]]);
    wall(true,3.49,-5.73,5.73,[[0,1.38]]);
    for(const k of [-1,1]) wall(false,k*.92,3.56,9.23,[[6.32,1.19]]);
    room('Classroom',-U,1.14,-V,V);room('Cloakroom',1.14,3.49,-V,V);
    room('Master’s kitchen',3.49,U,.92,V);room('Master’s bedroom',3.49,U,-V,-.92);
    item('board',-4.3,-5.45,4.1,.33);
    item('lectern',-4.31,-3.71,1.97,.84);
    item('stool',-4.07,-4.59,.45,.45);
    item('abacus',-7.89,-4.34,1.21,.49);
    item('stove',-.09,-4.8,1.07,1.13);
    for(let i=0;i<5;i++) for(let j=0;j<3;j++)
      item('schooldesk',-7.32+3.047*j,-1.82+1.346*i,2.066,1.01,3*i+j);
    for(const v of [-1.8,1.8]) item('pegs',1.362,v,2.56,.21,0,-1);
    item('range',4.43,1.86,1.16,1.35);
    item('dresser',6.38,5.24,3.14,.74,0,2);
    home(6.84,3.19);
    item('bed',7.91,-4.4,1.56,2.2,-1);
    item('wash',4.62,-5.26,1.59,.82,0,2);
    item('writing',4.97,-2.1,1.83,.83);item('stool',4.96,-2.87,.43,.43);
    item('chest',8.32,-1.78,1.52,.67);
    lamps.push([-5.95,-2.67],[-2.25,-2.67],[-5.95,2.98],[-2.25,2.98],[2.34,.04],[6.7,-3.2]);
  } else if(id==='halpern') {
    door(-U,0,-1,0,1.32);
    wall(true,-1.19,-4.74,4.74,[[0,1.47]]);
    wall(true,1.18,-4.74,4.74,[[0,1.51],[3.27,1.22]]);
    wall(false,-1.13,-8.24,-1.25,[[-6.2,1.32]]);
    wall(false,-1.13,1.25,8.24,[[3.05,1.21],[6.59,1.22]]);
    wall(true,4.89,-4.74,-1.16);
    wall(true,5.45,-1.05,4.74,[[2.91,1.24]]);
    room('Dr Halpern’s surgery',-U,-1.19,-1.13,V);
    room('Doctor’s study',-U,-1.19,-V,-1.13);
    room('Dining room',1.18,5.45,-1.13,V);room('Kitchen',5.45,U,-1.13,V);
    room('Bedroom',1.18,4.89,-V,-1.13);room('Children’s room',4.89,U,-V,-1.13);
    item('couch',-6.55,3.68,2.29,.89);
    item('medicine',-4.22,-.73,2.28,.52);
    item('medical',-3.52,1.69,1.86,.93);
    item('stool',-3.49,.89,.45,.45);
    item('settle',-3.68,4.29,2.38,.61,0,2);
    item('wash',-7.63,-3.6,1.65,.82,0,-1);
    item('writing',-3.52,-3.72,2.18,1,1);
    item('stool',-3.4,-2.82,.49,.49);
    item('books',-1.59,-2.81,2.58,.49,0,1);
    home(3.44,2.19);item('clock',3.41,-.86,.57,.24);
    item('bed',2.36,-3.45,1.34,2.2,-1);
    item('chest',4.31,-3.72,1.67,.66,0,1);
    for(const u of [5.83,7.44]) item('bed',u,-3.45,1.07,2.18,-1);
    item('range',7.36,-.13,1.23,1.28);
    item('work',6.85,4.09,2.51,.92);
    lamps.push([-4.57,1.38],[-5.07,-2.84],[3.25,-3.02],[6.5,-3.02],[6.77,1.92]);
  } else if(id==='post-office') {
    // The central passage gives the family a yard entrance of its own.
    wall(true,-1.06,-V+.26,V-.26,[[-2.31,1.28],[2.36,1.34]]);
    // Reach the bedroom only through the kitchen. The family has a
    // solid wall beside the bed instead of a door onto the sorting aisle.
    wall(true,1.06,-V+.26,V-.26,[[2.36,1.34]]);
    wall(false,0,1.14,U-.26,[[2.31,1.25]]);
    room('Postal hall',-U,-1.06,.22,V);
    room('Sorting room',-U,-1.06,-V,.22);
    room('Postmaster’s kitchen',1.06,U,0,V);
    room('Postmaster’s bedroom',1.06,U,-V,0);
    item('postal-counter',-4.19,.22,6.05,.88);
    item('pigeonholes',-2.68,-3.65,2.88,.58);
    item('writing',-5.46,-3.36,2.42,.96,1);
    item('stool',-5.46,-2.38,.45,.45);
    item('mailbags',-6.56,-1.64,1.08,1.2);
    item('chest',-2.46,-1.02,1.32,.72);
    item('settle',-6.81,2.35,2.17,.64,0,-1);
    item('writing-slope',-3.77,3.46,2.31,.81,0,2);
    item('stool',-3.77,2.65,.43,.43);
    item('range',4.2,.92,1.81,1.61);
    item('dresser',6.78,2.13,3.12,.72,0,1);
    item('table',4.38,2.66,1.82,.95,1);
    item('bench',4.38,3.64,1.91,.41);
    item('stool',5.79,2.66,.44,.44);
    lamps.push([4.38,2.66]);
    item('bed',5.95,-2.73,1.66,2.21,-1);
    item('bed',3.94,-2.79,1.09,2.07,-1);
    item('wash',2.23,-3.49,1.61,.77,0,2);
    item('chest',5.5,-.57,1.98,.71,0,2);
    item('clock',-6.84,-.62,.66,.56);
    item('pegs',.822,-.42,1.48,.31,1,-1);
    lamps.push([-4,-.62],[-5.46,-3.36],[2.5,-1.54]);
  } else if(id==='gendarmerie') {
    // Separate the reporting desk from the private rooms. The rear
    // entrance also reaches the secure room without crossing the dormitory.
    for(const k of [-1,1]) wall(true,k*1.07,-4.74,4.74,[[-2.65,1.23],[2.31,1.3]]);
    wall(false,0,-7.74,-1.15);wall(false,0,1.15,7.74);
    wall(true,4.8,-4.74,-.08,[[-2.65,1.08]]);
    wall(false,-1.94,1.15,4.72,[[3.74,1.21]]);
    room('Reporting room',-U,-1.07,0,V);
    room('Post commander',-U,-1.07,-V,0);
    room('Gendarmes’ quarters',1.07,U,0,V);
    room('Kitchen',1.07,4.8,-1.94,0);
    room('Holding cell',4.8,U,-V,0);
    item('writing',-4.58,2.26,2.44,1.02,2);
    item('stool',-4.6,1.34,.48,.43);
    item('settle',-4.26,4.12,3.08,.57,0,2);
    item('arms',-6.43,.42,2.1,.47);
    item('stove',-1.91,.81,1.02,1.03);
    item('bed',-6.85,-3.24,1.18,2.2,-1);
    item('writing',-3.74,-3.87,2.18,.97,1);
    item('stool',-3.71,-3.03,.44,.44);
    item('chest',-6.66,-.6,1.62,.71);
    item('books',-3.36,-.52,2.21,.48,0,2);
    for(const x of [3.37,5.01,6.65]) item('bed',x,3.32,1.05,2.21);
    item('wash',6.57,.7,1.79,.82);
    item('pegs',4.19,.37,1.63,.36,1,2);
    item('chest',2.26,.69,1.63,.74);
    item('range',1.768,-.88,1.11,1.21);
    item('work',3.537,-.533,2.27,.792,1);
    item('settle',3.02,-4.19,2.77,.57);
    item('bench',6.26,-.57,2.29,.74);
    item('keg',5.59,-3.86,.92,.98);
    lamps.push([-4.58,2.26],[-3.77,-2.73],[4.62,1.73],[2.33,-1.14],[0,.12]);
  } else if(id==='village-fire') {
    room('Pump shed',-U,U,-V,V);
    // Keep the engine aligned for a straight run out of either double door.
    // Both 1.37 m arrival points must clear the beam and the walker radius.
    item('hand-pump',0,0,2.22,3.51);
    item('fire-gear',-3.79,-2.85,3.85,.56);
    item('tools',3.8,2.58,3.82,.89);
    for(const x of [2.44,3.54,4.64]) item('keg',x,-2.44,.94,.96);
    item('wheel',-4.02,2.77,1.77,.41);
    lamps.push([-2.93,.07],[2.95,.07]);
  } else if(id==='office') {
    for(const k of [-1,1]) wall(true,1.29*k,-3.54,3.54,[[0,1.44]]);
    room('Village clerk',-U,-1.29,-V,V);room('Council room',1.29,U,-V,V);
    item('writing',-4.57,.35,2.57,1.17,2);item('stool',-4.71,-.69,.47,.47);
    item('cabinet',-6.96,-3.12,3.43,.674);
    item('books',-3.33,-3.18,2.7,.51);
    item('settle',-5.36,3.04,4.85,.59,0,2);
    item('stove',-8.39,.09,1.17,1.08);
    item('council',5.37,.14,4.11,1.33);
    for(const k of [-1,1]) item('bench',5.37,.14+1.15*k,4,.43);
    item('chest',7.94,-2.94,1.9,.73);
    item('clock',5.39,-3.33,.57,.25);
    lamps.push([-4.57,0],[5.25,0]);
  } else if(id==='smith') {
    room('Village forge',-U,U,-V,V);
    item('forge',-4.3,-.51,2.44,1.89);item('anvil',-2.49,1.26,1.16,.66);
    item('tub',-5.82,1.55,.95,.95);item('coal',-5.82,-2.44,1.86,.89);
    item('tools',4.37,-2.39,3.72,1);item('anvil',3.78,.23,1.22,.79);
    item('wheel',5.67,2.39,1.73,.46);
    lamps.push([3.78,.2],[-2.66,.77]);
  } else {
    const chem=id==='apothecary';
    if(chem) {
      door(0,V,0,1,1.21);
      for(const k of [-1,1]) windows.push([k*2.86,V,0,1,1.2],[k*5.32,V,0,1,1.2],[k*3.78,-V,0,-1,1.2],[k*U,0,k,0,.95]);
    }
    wall(true,2.11,-V+.26,V-.26,[[.31,1.37]]);
    room(chem?'Dispensary':'General store',-U,2.11,-V,V);
    room(chem?'Preparation room':'Store room',2.11,U,-V,V);
    item(chem?'dispense':'goods',-2.58,-.35,5.51,.96);
    // The village shop has a rear door where the dispensary has shelving.
    item(chem?'medicine':'wares',-4.42,-V+.61,3.49,.63);
    if(chem) item('medicine',-.75,-V+.61,3.49,.63);
    else item('tobacco',-1.78,-V+.61,1.53,.63);
    item('settle',-6.26,1.52,2.13,.59,0,-1);
    item('cabinet',3.41,-V+.61,2.08,.63);
    if(chem) {
      item('compound',3.37,2.69,1.74,.86);
      const top=floor(2.36);
      for(const u of [-4.8,-1.62,1.62,4.8]) top.windows.push([u,V,0,1,1.16]);
      top.wall(true,-1.22,-3.24,3.24,[[1,1.44]]);
      top.item('bed',-5.37,-2,1.52,2.2,-1);
      top.item('chest',-3.16,-2.69,1.57,.72);
      top.item('wash',-5.52,2.64,1.59,.82);
      top.item('table',1.69,.41,2.05,1,1);
      for(const k of [-1,1]) top.item('bench',1.69,.41+1.02*k,2.1,.39);
      top.item('books',1.32,-2.92,3.64,.52);top.item('stove',-.43,-2.48,1.08,1.09);
      top.room('Apothecary’s bedroom',-U,-1.22,-V,V);
      top.lamps.push([-3.99,0],[1.69,.41]);
    } else {
      item('sacks',4.65,-.79,2.28,1.39);
      item('keg',5.83,2.58,.92,.98);item('keg',4.54,2.58,.92,.98);
      item('chest',3.24,3.21,1.52,.67);
    }
    lamps.push([-2.45,.32],[3.62,.41]);
  }
  const door0=doors[first],distance=id==='smith'?4:5;
  (holding?holdingViews:villageViews).push({label,aliases,slug:id,lot,x:door0.x+door0.dx*distance,z:door0.z+door0.dz*distance,
    yaw:Math.atan2(-door0.dx,door0.dz),pitch:.078});
}
premises('school','Schoolhouse',school,3.58,'school szkoła classroom schoolmaster lodging',0,[-4.29,4.97,0,-.145]);
premises('halpern','Dr Halpern’s house',doctor,3.37,'surgery physician doctor peaches Halperns',2,[-6.37,.19,1.99,-.12]);
premises('office','Village office',office,2.94,'clerk gmina council urząd gminny wójt pisarz Gemeindeschreiber Gemeindeamt',0,[-2.33,1.93,-.96,-.19]);
premises('shop','Village shop',shop,3.03,'shop general store sklep trafika Tabaktrafik tobacco tobacconist tytoń',0,[-2.3,2.68,0,-.115]);
premises('smith','Village forge',forge,3.03,'smith blacksmith kuźnia',0,[.2,1.91,-1.08,-.17]);
premises('apothecary','Estate dispensary',site(688,528,14,7,.47),2.94,'apteka pharmacy apothecary dispensary Halpern',0,[-2.32,2.63,-.07,-.129]);

premises('post-office','Village post office',post,3.08,'poczta urząd pocztowy poczmistrz Postamt Postmeister Briefe mail letters stamps postmaster',0,[-2.35,2.27,-.57,-.17]);

// The old street survey remains in its original order. Only these
// selected properties have rooms, created by the renderer on entry.
export const holdings=new Map(),holdingViews=[];
for(const [register,fit] of [[homes,fitHome],[trades,fitTrade]]){
  for(const [index,id,label,pl,de] of register){
    const {lot}=growthHomes[index];
    const h=fit===fitTrade?3.02:lot[2]<9.4?2.26:2.48+randomStream(88539+index*91)()*.36;
    premises(id,label,lot,h,pl+' '+de,0,[0,lot[3]/2-1.18,0,-.14],{index,fit});
  }
}

// A hired household at the western bend. Append its two-room plan
// after the older addresses so that the existing doors keep their keys.
const labourer=211;
const cottage=growthHomes[labourer].lot;
premises('west-cottage','Farmhand’s cottage',cottage,2.48+randomStream(88539+labourer*91)()*.36,
  'chata parobka Landarbeiterhaus',0,[0,1.58,.12,-.12],{
    index:labourer,fit(index,{wall,item,room,lamps},plan){
      wall(true,-2.55,-2.84,2.84,[[.45,1.32]]);
      room('Food store',-5.1,-2.55,-3.1,3.1);
      room('Family room',-2.55,5.1,-3.1,3.1);
      item('bread-oven',plan.w*.164,0,1.45,1.52,0,2);
      item('sacks',-3.83,-1.64,1.12,1.46);
      item('keg',-4.06,1.72,.88,.88);
      item('bed',3.83,-1.47,1.26,2.15,-1);
      item('chest',3.66,2.2,1.77,.7,0,2);
      item('table',-.88,-2.02,1.69,.83);
      item('bench',-.88,-1.16,1.8,.38);
      item('logs',-1.74,2.3,1.02,.53);
      lamps.push([-.88,-2.02]);
    }
  });

export const levelAt=c=>villageRooms.get(c.service).levels[+upper(c)];
export function roomName(c) {
  const p=villageRooms.get(c.service),[u,v]=p.local(c.x,c.z);
  if(c.serviceRise>.001 && c.serviceRise<stair.rise-.001) return 'Apothecary stair';
  return levelAt(c).rooms.find(r=>u>r.l&&u<r.r&&v>r.b&&v<r.f)?.name ??
    (upper(c)?'Apothecary’s lodging':p.id==='school'?'Master’s passage':'Passage');
}
export function villageStep(c,x,z) {
  const p=villageRooms.get(c.service),[u,v]=p.local(x,z),old=c.serviceRise;
  if(!Number.isFinite(old)||old<0||old>(p.levels.length>1?stair.rise:0)||Math.abs(u)>p.w/2-.51||Math.abs(v)>p.d/2-.51) return false;
  const hit=r=>Math.abs(u-r.u)<r.w/2+.213 && Math.abs(v-r.v)<r.d/2+.213;
  const floor=levelAt(c);
  if(floor.walls.some(hit)||floor.items.some(hit))return false;
  let rise=upper(c)?stair.rise:0;
  if(p.levels.length>1 && v<=stair.start && v>=stair.end && Math.abs(u-stair.x)<.992) {
    if(Math.abs(u-stair.x)>.535)return false;
    rise=stair.rise*((stair.start-v)/(stair.start-stair.end));
  }
  if(Math.abs(rise-old)>.159)return false;
  c.serviceRise=rise;
  return true;
}

export function villageMap(ctx,col,c) {
  const p=villageRooms.get(c.service),floor=levelAt(c);
  ctx.translate(c.z-p.z,p.x-c.x);
  ctx.rotate(p.a+Math.PI/2);
  ctx.fillStyle=col.halo;ctx.fillRect(-p.w/2,-p.d/2,p.w,p.d);
  for(const [list,ink] of [[floor.items,col.stone],[floor.walls,col.wall]]) {
    ctx.fillStyle=ink;
    for(const r of list) ctx.fillRect(r.u-r.w/2,r.v-r.d/2,r.w,r.d);
  }
  ctx.fillStyle=col.route;
  if(!upper(c)) for(const {u,v,du,dv,width} of p.doors) {
    const w=du?.34:width,d=dv?.34:width;
    ctx.fillRect(u-du*.13-w/2,v-dv*.13-d/2,w,d);
  }
  if(p.levels.length>1) for(let j=0;j<15;j++) ctx.fillRect(stair.x-.74,stair.end+j*.271,1.48,.23);
}

// Append after the existing holdings to preserve their door indices.
premises('gendarmerie','Gendarmerie post',gendarmerie,3.16,
  'police guard żandarmerya żandarmeria posterunek Gendarmerieposten patrol arrest',0,[-2.1,3.54,-1.07,-.16]);
premises('village-fire','Village fire depot',fireDepot,3.03,
  'hand engine fire pump sikawka szopa ogniowa straż pożarna Spritzenhaus Feuerwehr',0,[-2.61,1.85,.83,-.23]);
