// The court elevations in farm.js fix the doors and chimney positions.
// Each range is laid out along its ridge, then turned into map coordinates.
import {ranges} from './farmPlan.js';

const names={
  granary:['Granary'], forge:['Smithy'], barn:['Threshing barn','Hay barn'],
  laundry:['Wash-house'], glass:['Forcing house'],
  shed:['Implement shed','Cart shed','Timber shed','Fodder shed'],
  store:['Provision store','Seed store','Cooperage','Estate stores']
};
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
      const u=W*j/n;
      if(!j || (barn||forge)&&Math.abs(j)===3)
        doors.push([side,u,home?1.31:Math.min(4.4,W/n-.7)]);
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
  switch(kind) {
    case 'granary':
      for(const s of signs) {
        room(s<0?'Grain bins':'Seed and flour',s*15,0,25,15);
        for(const t of signs) for(let j=0;j<4;j++)
          item(j===3?'sacks':s<0?'bin':(j+t+1)%3?'sacks':'bin',s*(5.6+j*6),t*5.9,5.4,3.05);
        item(s<0?'scale':'ledger',s*4.2,-2.4,2.25,1.15);
      }
      room('Weighing floor',0,0,5,15);
      break;
    case 'forge':
      for(const s of signs) {
        room(s<0?'Smithy':'Wheelwright',s*15,0,25,17);
        item('hearth',s*W/4,0,2.7,2.4);
        item('anvil',s*W/4,-2.85,.95,.8);
        item('tub',s*W/4+1.55*s,-2.72,.96,.96);
        item('bellows',s*W/4,2.36,1.4,2.1);
        for(const t of signs) {
          item(s<0?'iron':'boards',s*22.7,t*6.75,6.8,2.05);
          item(t<0?'tools':'wheels',s*10,t*7.72,9,1.45);
          item(t<0?'coal':'casks',s*23,t*1.95,4.1,2);
          item('work',s*7.65,t*4.5,2.08,1.1);
        }
      }
      room('Shoeing floor',0,0,5,17);
      break;
    case 'barn':
      for(const s of signs) {
        room(i===1?(s<0?'Sheaf bay':'Straw bay'):'Hay mow',s*W*.29,0,W*.39,D-1);
        for(const t of signs) {
          item('hay',s*W*.434,t*D*.323,W*.106,D*.286);
          item(i===1&&s<0?'sheaves':'hay',s*W*.166,t*D*.38,W*.223,D*.16);
          item(i===1&&t>0?'flail':'sheaves',s*W*.165,t*D*.18,W*.081,D*.103);
        }
      }
      room(i===1?'Threshing floor':'Cartway',0,0,6,D-1);
      break;
    case 'store':
    case 'shed': {
      if(id==='store1') {
        // The household keeps its own short supply of oats and hay.
        // Separate the grooms’ night room from the provision bays.
        room('Grain bins',-7.9,0,10.6,17.4);
        room('Grooms’ room',10.65,0,5.1,17.4);
        for(const s of signs) {
          item('partition',8,s*4.87,.18,7.51);
          item('bed',11.72,s*6.36,1.35,2.18);
          item('chest',8.84,s*4.92,.85,1.75);
          item(s>0?'crates':'casks',5,s*7.03,4.35,2.4);
          item('bin',-5.05,s*7,4.5,2.45);
          item(s>0?'sacks':'hay',-10.27,s*7,4.75,2.45);
        }
        item('table',11.9,0,1.68,1);
        item('bench',11.9,1.02,1.68,.44);
        for(const u of [-8,0,10.3]) light(u);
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
      for(const s of signs) {
        light(s*4,1.5);
        item('copper',s*5,0,1.7,1.92);
        item('tub',s*7.4,1.4,1.2,1.2);
        item('tub',s*7.4,-1.4,1.2,1.2);
        item('linen',s*5,4.22,4.2,1.05);
        item('rail',s*5,-4.96,7,.72);
      }
      light(0);
      break;
    case 'cottage':
      for(const s of signs) {
        // A heated room on either side of a cross passage.
        room(s<0?'Living room':'Sleeping room',s*6.3,0,8.4,9.8);
        for(const t of signs) item('partition',s*1.96,t*3.05,.18,3.85);
        light(s*6.4);
        if(s>0||i%2) item('bed',s*9.62,-2.55,1.26,2.19);
        else item('linen',s*9.19,-2.55,2.71,1.28);
        item('chest',s*9.62,2,.85,1.75);
        item('shelf',s*2.47,3.12,.65,2.34);
        item('bench',s*6.25,1.95,2.2,.44);
        item(s>0?'bed':'table',s*6.25,s>0?-2.65:.95,s>0?1.36:2.28,s>0?2.16:1.02);
      }
      room('Passage',0,0,3.7,9.8);
      item('stove',5.5,0,1.51,1.28);
      if(i===1) {
        item('barrow',-3.17,1.15,1.45,.63);
        item('sewing',-7.9,-2.39,1.98,.83);
        item('bench',-7.87,-1.52,1.97,.41);
        item('boots',3.1,1.03,.66,.54);
      }
      item(['spindle','spindle','bench','cradle'][i-1],-5.9,-2.95,1.54,.87);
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
  return {id,label,x,z,w,d,h,kind,doors,windows,items,rooms,lamps};
}
export const folwarkPlans=ranges.map(plan);
