// The court elevations in farm.js fix the doors and chimney positions.
// Each range is laid out along its ridge, then turned into map coordinates.
import {ranges} from './farmPlan.js';

const names={
  dairy:['Dairy'],cowhouse:['Cowhouse'],mangle:['Mangling room'],fodder:['Feed store'],
  cartwright:['Cartwright’s shop'],bailiff:['Bailiff’s house'],saddler:['Harness workshop'],
  granary:['Granary'], forge:['Smithy'], barn:['Threshing barn','Hay barn'],
  laundry:['Wash-house'], glass:['Forcing house'],
  shed:['Implement shed','Cart shed','Timber shed','Fodder shed'],
  store:['Provision store','Seed store','Cooperage','Estate stores']
};
// Keep the eastern linen hatch on the clean side, directly on the lane.
// Local v points north for a range whose ridge runs east to west.
export function farmGate(kind,u,v,width) {
  if(kind==='laundry' && v>0) {
    if(u===0) return [-8,1.31];
    if(u<0 && u>-10) return [-2.8,0];
  }
  // The dairy backs on to the screen wall of the riding ground.
  if(kind==='dairy' && v>0) return [u,0];
  if(u!==0) return [u,0];
  if(['dairy','mangle','bailiff','saddler'].includes(kind)) return [0,1.54];
  return [0,width];
}
const count={};
function plan([x,z,w,d,kind]) {
  const i=count[kind]=(count[kind]||0)+1;
  const cottage=kind==='cottage', shed=kind==='shed',barn=kind==='barn',forge=kind==='forge';
  const home=cottage||kind==='laundry';
  const id=barn&&i===2?'eastBarn':kind+(cottage||shed||kind==='store'?i:'');
  const label=id==='cottage1'?'Hryniuks’ former cottage':cottage?'Farm cottage '+i:names[kind][i-1];
  const h=cottage?2.85:kind==='glass'?3.1:kind==='granary'?3.93:forge||barn?4.7:3.55;
  const long=w>d, W=Math.max(w,d),D=Math.min(w,d);
  const doors=[],windows=[],items=[],rooms=[],lamps=[],signs=[-1,1];
  const point=(u,v)=>long?[u,v]:[-v,u];
  const rect=(list,name,u,v,a,b,...rest)=>list.push([name,...point(u,v),long?a:b,long?b:a,...rest]);
  const item=(...args)=>rect(items,...args),room=(...args)=>rect(rooms,...args);
  const light=(u,v=0)=>lamps.push(point(u,v));
  const n=home?5:2*Math.floor(W/12)+1;
  if(kind==='glass') doors.push(['x-',0,1.5]);
  else for(const s of ['-','+']) {
    const side=(long?'z':'x')+s,end=(long?'x':'z')+s;
    for(let j=-(n-1)/2;j<=(n-1)/2;j++) {
      const [u,width]=farmGate(kind,W*j/n,(s==='+')===long?1:-1,home?1.31:Math.min(4.4,W/n-.7));
      if(width || (barn||forge)&&Math.abs(j)===3)
        doors.push([side,u,width||Math.min(4.4,W/n-.7)]);
      else if(!barn&&!shed) windows.push([side,u,home?1.04:1.17]);
    }
    if(barn||shed) doors.push([end,0,3.52]);
    else for(const t of signs) windows.push([end,t*D*.22,1.11]);
  }
  if(barn||forge||kind==='granary') {
    // Leave the broad transverse drives and the longitudinal passage clear.
    for(const s of signs) for(const t of signs) for(const j of (barn?[1,2]:[1,2,4]))
      item('post',s*W*j/9,t*D*.245,.42,.42);
    for(const u of [-W/3,-W/6,0,W/6,W/3]) light(u);
  }
  const loft=kind==='granary'?{rise:h+.17,start:11,end:19,width:2,items:[]}:null;
  switch(kind) {
    case 'granary':
      for(const s of signs) {
        room(s<0?'Grain bins':'Seed and flour',s*15,0,25,15);
        for(const t of signs) for(let j=0;j<4;j++)
          item(j===3?'sacks':s<0?'bin':(j+t+1)%3?'sacks':'bin',s*(5.6+j*6),t*5.9,5.4,3.05);
        item(s<0?'scale':'ledger',s*4.2,-2.4,2.25,1.15);
      }
      room('Weighing floor',0,0,5,15);
      lamps[4]=point(22,0);
      for(const s of signs) for(const t of signs) for(let j=0;j<4;j++)
        rect(loft.items,j===3&&s<0?'seed':'corn',s*(5.6+j*6),t*5.35,5.4,3.76);
      rect(loft.items,'winch',0,-6.65,2.1,1.63);
      break;
    case 'forge':
      for(const s of signs) {
        room(s<0?'Smithy':'Wheelwright',s*15,0,25,17);
        item('hearth',s*W/4,0,2.7,2.4);
        item('anvil',s*W/4,-2.85,.95,.8);
        item('tub',s*W/4+1.55*s,-2.72,.96,.96);
        item('bellows',s*W/4,2.36,1.4,2.1);
        for(const t of signs) {
          item(s<0?'iron':'boards',s*23.5,t*6.75,5.3,2.05);
          item(t<0?'tools':'wheels',s*10,t*7.72,9,1.45);
          item(t<0?'coal':'casks',s*23,t*1.95,4.1,2);
          item('work',s*7.65,t*4.5,2.08,1.1);
        }
      }
      room('Shoeing floor',0,0,5,17);
      for(const s of signs)for(const t of signs)
        item('screen',s*4.27,t*6.12,.19,5.14);
      break;
    case 'barn':
      for(const s of signs) {
        room(i===1?(s<0?'Sheaf bay':'Straw bay'):'Hay mow',s*W*.29,0,W*.39,D-1);
        for(const t of signs) {
          item('hay',s*W*.434,t*D*.323,W*.106,D*.286);
          item(i===1&&s<0?'sheaves':'hay',s*W*.163,t*D*.38,W*.219,D*.16);
          item(i===1&&t>0?'flail':'sheaves',s*W*.165,t*D*.18,W*.081,D*.103);
        }
      }
      room(i===1?'Threshing floor':'Cartway',0,0,6,D-1);
      break;
    case 'store':
    case 'shed': {
      if(id==='store1') {
        room('Grain bins',-9,0,11,D);
        room('Weighing floor',0,0,7,D);
        room('Provision store',9,0,11,D);
        for(const t of signs) {
          item('bin',-5.6,t*4.35,5,2.54);
          item(t<0?'hay':'sacks',-11.5,t*4.35,5.3,2.54);
          item(t<0?'casks':'crates',6,t*4.4,5,2.38);
          item(t<0?'crates':'sacks',11.4,t*4.4,4.8,2.38);
        }
        item('ledger',3.9,.42,2.48,1.16);
        item('scale',-4,0,2,1.22);
        for(const u of [-9,0,9]) light(u);
        break;
      }
      const cargo={
        store2:['bin','sacks','ledger'],
        store3:['casks','boards','work'],store4:['iron','crates','casks'],
        shed1:['tools','work','boards'],shed2:['wheels','boards','tools'],
        shed3:['boards','boards','work'],shed4:['sheaves','hay','sacks']
      }[id];
      const bays=Math.floor((W/2-3)/4)||1,a=(W/2-3)/bays;
      for(const s of signs) {
        light(s*W*.25);
        for(const t of signs) for(let j=0;j<bays;j++) {
          const type=cargo[(j+(s>0?1:0)+(t>0?1:0))%3];
          const b=Math.min(D/2-2.65,['tools','wheels','work','ledger'].includes(type)?1.24:2.35);
          item(type,s*(2.5+a*(j+.5)),t*(D/2-b/2-.63),a-.42,b);
        }
      }
      break;
    }
    case 'laundry':
      room('Linen issue',-11,0,8,D);
      room('Wash-house',4,0,20,D);
      for(const t of signs) item('partition',-6,t*3.405,.18,4.56);
      for(const u of [-12,-8]) light(u);
      item('linen',-11.63,3.21,4.72,1.14);
      item('sewing',-11.76,1.26,2.3,.86);
      item('bench',-11.76,.42,2.1,.46);
      item('rail',-10.64,-4.6,7,.72);
      for(const u of [-2.8,7.75]) {
        item('copper',u,-.22,1.7,1.92);
        item('tub',u+1.61,1.31,1.2,1.2);
        item('tub',u+1.61,-1.81,1.2,1.2);
        light(u,2.48);
      }
      item('rail',7,-4.95,7,.72);
      item('linen',4,4.22,4.2,1.05);
      item('mangle',12.74,.51,2.55,1.41);
      light(12.5);
      break;
    case 'mangle':
      for(const t of signs) {
        light(t*4);
        item('mangle',t*4,.3,2.55,1.41);
        item('linen',t*3.75,-3.45,3.8,1.1);
        item('bench',t*3.75,3.5,3.42,.52);
      }
      break;
    case 'dairy':
      room('Milk room',-5,0,18,D);
      room('Butter room',9,0,10,D);
      for(const t of signs) {
        light(t*6);
        item('partition',4,t*2.645,.18,3.04);
        item('milk',-7,t*3.01,10.5,1.32);
        item('cheese',9,t*3.01,7.4,1.32);
        item('churn',9+t*1.6,0,.88,.88);
      }
      item('ledger',-6,0,2.16,.94);
      item('tub',-11,0,1.32,1.32);
      break;
    case 'cowhouse':
      for(const t of signs) {
        light(t*9);
        for(const s of signs) {
          item('manger',t*9,s*3.68,12.8,3.17);
          item('post',t*8,s*1.73,.38,.38);
        }
      }
      light(0);
      break;
    case 'cartwright':
    case 'fodder':
      for(const s of signs) {
        light(s*W*.26);
        for(const t of signs) {
          item(kind==='cartwright'?(t<0?'boards':'wheels'):(t<0?'hay':'sheaves'),s*W*.29,t*4.41,W*.35,1.9);
          item(kind==='cartwright'?'work':'sacks',s*W*.34,t*1.62,3.15,1.27);
        }
      }
      break;
    case 'bailiff':
      for(const t of signs) {
        item('partition',2.31,t*2.645,.18,3.04);
        light(t*5);
      }
      room('Estate office',-3,0,10,D);
      room('Living room',5.5,0,6.1,D);
      item('ledger',-4,1.4,3.82,1.2);
      item('pegs',2.66,2.62,.46,2.24);
      item('bench',-4,.35,2.2,.41);
      item('shelf',-7.93,-1.96,.68,2.68);
      item('chest',-7.82,1.96,.85,1.75);
      item('stove',4.22,-2.46,1.51,1.28);
      item('bed',7.43,-2.4,1.38,2.19);
      item('table',5.1,1.86,2.54,1.01);
      item('bench',5.1,2.89,2.2,.42);
      break;
    case 'saddler':
      room('Harness bench',-6,0,10.9,D);
      room('Harness workshop',6,0,10.9,D);
      for(const s of signs) {
        light(s*5);
        item('tack',s*6.5,2.98,7.6,.7);
        item('work',s*6.5,-2.74,6.4,1.17);
      }
      item('bench',-5,.18,3.04,.82);
      item('sewing',7,0,2.9,.86);
      item('boots',4.28,1,.66,.54);
      break;
    case 'cottage':
      for(const s of signs) {
        // The cross passage runs from the lane straight to the garden.
        room(s<0?'Living room':'Sleeping room',s*5.4,0,6.7,8.4);
        for(const t of signs) item('partition',s*1.96,t*2.645,.18,3.04);
        light(s*5.4);
        if(s>0) item('bed',7.52,-2.55,1.26,2.19);
        item('chest',s*7.62,2,.85,1.75);
        item('shelf',s*2.47,2.79,.65,2.34);
        item('bench',s*5.25,2.41,2.2,.44);
        item(s>0?'bed':'table',s*5.25,s>0?-2.65:1.39,s>0?1.36:2.28,s>0?2.16:1.02);
      }
      room('Passage',0,0,3.7,8.4);
      // Wash before entering the izba. Keep the opposite pegs clear of
      // the linen press, the passage crucifix and the hanging herbs.
      item('washstand',1.38,2.62,.78,1.34);
      item('pegs',-1.61,-2.62,.46,2.24);
      item('stove',4.5,0,1.51,1.28);
      if(i===1) {
        item('barrow',-3.24,1.26,1.45,.63);
        item('sewing',-7.08,-2.69,1.98,.83);
        item('bench',-7.08,-1.82,1.97,.41);
        item('boots',3.1,1.03,.66,.54);
      } else item('bed',-7.39,-2.48,1.26,2.19);
      item(['spindle','spindle','bench','cradle'][i-1],-5.2,-2.95,1.54,.87);
      item('range',-3.25,-2.84,2.2,1.52);
      light(0);
      break;
    case 'glass':
      for(const s of signs) for(const t of signs) {
        item('stage',s*8.5,t*2.71,12.65,1.89);
        item('post',s*9,t*1.53,.16,.16);
      }
      break;
  }
  if(!rooms.length) room(label,0,0,W,D);
  return {id,label,x,z,w,d,h,kind,doors,windows,items,rooms,lamps,...(loft?{loft}:{})};
}
export const folwarkPlans=ranges.map(plan);
