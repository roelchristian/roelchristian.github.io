import {lodgeAccess,porters} from './lodgePlan.js';
// Dimensions in the local frame of each range. Geometry, thresholds,
// furniture collision and the moving leaves all read the same schedule.
import {worksBuildings} from './economyWorksPlan.js';

import {farmFloorAt} from './outfarmPlan.js';
import {workerRanges} from './villageWorkersPlan.js';

export const rooms=[];
for(const {lot,kind,orchard} of [...worksBuildings,...workerRanges]){
  if(kind==='office')continue;
  const [x,z,w,d,a]=lot,c=Math.cos(a),s=Math.sin(a);
  const family=['quarters','tenement','clerks'].includes(kind);
  const broad=['spirit','boiler','feed','coach','cask','moulding','fireDepot'].includes(kind);
  for(const centre of kind==='clerks'?[-9,-3,3,9]:family?[-9.3,-3.1,3.1,9.3]:[0]){
    const W=kind==='clerks'?3:family?3.1:w/2,D=d/2;
    // Preserve the older orchard lane doors at ±2 and ±10.5 m.
    const door=orchard?Math.sign(centre)*(Math.abs(centre)>6?10.5:2)-centre:family?Math.sign(Math.sin(centre*.5))*1.24:0;
    const width=broad?2.7:1.32,height=broad?2.83:2.18;
    const point=(u,v)=>[x+c*(centre+u)-s*v,z+s*(centre+u)+c*v];
    const fit=[];
    const add=(type,u,v,b,t)=>fit.push({type,u,v,b,t});
    const back=-D+1;
    const seed=Math.abs(Math.round(x+centre*10+z));
    switch(kind){
    case 'rent':{
      // A cross passage serves both wings. The rear flight has a clear
      // return along either side on the first floor.
      for(const side of [-1,1]){
        for(const u of [4,9.4]){
          add('wall',side*u,-4.30,.18,5.82);
          add('wall',side*u,4.30,.18,5.82);
        }
        for(const v of [-1.3,1.3]){
          for(const [a,b] of [[4,5.85],[7.55,11.2],[12.9,14.7]])
            add('wall',side*(a+b)/2,v,b-a,.16);
        }
        add('wall',side*1.28,-2.65,.16,5.3);
        add('seat',side*3.41,4.3,.46,4.5);
        add('files',side*6.6,-6.6,2.4,.66);
        add('stove',side*13.9,-6.35,1,1);
        add('ledger',side*6.7,-4.35,2.65,1);
        add('seat',side*6.7,-5.31,1.5,.43);
        add('ledger',side*12,-4.45,2.9,1.1);
        add('files',side*10.96,-6.6,2.4,.66);
        add('ledger',side*6.65,4.25,3.15,1);
        add('seat',side*6.65,5.28,1.72,.45);
        add('cupboard',side*5.65,6.69,2,.72);
      }
      add('safe',13.73,5.7,1.72,1.85);
      add('ledger',11.7,3.6,3.25,.88);
      add('seat',-12,6.55,3.44,.48);
      add('seat',-12,4.92,3.44,.48);
      // Public records stay in the civil wing. Leave a path along each
      // desk and the central cross-passage clear for petitioners.
      add('chest',-8.24,-2.15,1.58,.72);
      add('seat',-12,-5.56,1.35,.49);
      add('seat',-12,-3.26,1.84,.49);
      add('deeds',-4.97,-2.12,1.4,.68);
      add('petitions',-5.25,2.07,1.65,.65);
      break;
    }
    case 'villa':{
      // Four bedchambers and four rooms opening off the entrance hall.
      for(const side of [-1,1]){
        for(const v of [-4,4])add('wall',side*5.65,v,.16,5.36);
        add('wall',side*1.53,4.02,.16,5.4);
        for(const [a,b] of [[0,2.7],[4.3,7.5],[9.1,11.22]])
          add('wall',side*(a+b)/2,-1.23,b-a,.16);
        for(const [a,b] of [[1.53,2.7],[4.3,7.5],[9.1,11.22]])
          add('wall',side*(a+b)/2,1.23,b-a,.16);
        for(const u of [1.22,6.72]){
          add('bed',side*u,-4.94,1.48,2.19);
          add('cupboard',side*(u+2.8),-6.13,2,.78);
          add('chest',side*(u+3.23),-2.18,1.5,.68);
        }
        add('stove',side*4.86,5.86,1,1);
      }
      add('ledger',8.2,4.1,2.7,1);
      add('files',6.99,6.14,2.4,.74);
      add('seat',8.2,5.05,1.42,.43);
      add('seat',2.24,4.2,.56,3.2);
      add('supper',3.65,4.15,1.71,.86);
      add('supper',-3.55,3.95,2.22,1.15);
      for(const v of [2.88,5.02])add('seat',-3.55,v,2.12,.41);
      // The cook sleeps behind the boarded screen beside the pantry.
      add('wall',-9.06,5.63,.15,2.15);
      add('bed',-10.11,5.49,1.15,2.14);
      add('cupboard',-7.58,6.19,2.4,.68);
      add('churn',-6.36,2.22,.8,.8);
      add('stove',-10.4,2.33,1,1);
      add('supper',-7.49,3.90,1.75,.85);
      break;
    }
    case 'pay':
      add('ledger',-4.67,3.12,2.66,.94);
      add('files',-4.4,back,2.4,.7);
      add('safe',4.89,back+.2,1.64,1.63);
      add('ledger',3.55,.3,3.5,1);
      add('seat',3.6,-.7,1.95,.46);
      add('stove',-1.9,back,1,1);
      break;
    case 'clerks':{
      const s=door>0?-1:1;
      add('bed',s*1.82,-3,1.21,2.15);
      add('cupboard',-s*.42,-4.1,1.75,.66);
      add('stove',s*2.04,2.8,1,1);
      add('wall',-s*1.56,-.3,.13,3.88);
      add('wall',s*1.24,-.65,2.92,.15);
      add('ledger',s*1.35,3.91,2.15,.91);
      add('supper',s*1.29,1,2.14,.81);
      add('seat',s*1.29,1.9,1.82,.45);
      break;
    }
    case 'records':
      for(const u of [-3.9,-1.3,1.3,3.9])add('files',u,back,2.4,.68);
      for(const u of [-4,4])add('files',u,1.6,2.4,.68);
      add('ledger',-1.94,.3,2,.89);
      for(const s of [-1,1]){
        add('files',s*6.52,back,2.4,.68);
        add('files',s*6.52,1.6,2.4,.68);
        add('files',s*5.5,-.92,2.4,.68);
      }
      add('survey',2.66,-.35,3.15,1.1);break;
    case 'spirit':
      for(const u of [-13,-9,-5])add('vat',u,-2.6,3.1,3.1);
      for(const u of [5,10])add('still',u,-2.5,3.4,3.4);
      for(const u of [-11,-6,6,11])add('casks',u,3.7,3.6,1.2);
      // Boarded inspection room beyond the last still, opening onto
      // the centre aisle beside the casks. No separate customs barracks.
      add('partition',12.07,-2.54,.14,6.36);
      add('partition',12.49,.64,.70,.14);
      add('partition',15.02,.64,1.4,.14);
      add('ledger',13.62,-2.5,2.04,.91);
      add('seat',13.62,-3.42,1.14,.46);
      add('deeds',14.72,-5.08,1.55,.74);
      add('gauge',13.02,-5.08,1.61,.74);
      break;
    case 'fireDepot':
      // Drawbar aligned with the ramp. Both aisles reach the ladder rack.
      add('fireEngine',0,-.95,2.11,4.32);
      add('hoseStand',-4.72,-.64,2.56,1.12);
      add('cart',3.32,-.48,2.2,3.3);
      add('waterButt',5.78,-1.85,1.35,1.35);
      add('waterButt',5.78,-.22,1.35,1.35);
      add('fireRack',.05,-3.75,9,.67);
      add('tools',-5.83,2.94,2.57,.83);
      add('chest',5.68,3.44,1.84,.72);
      break;
    case 'boiler':
      for(const u of [-3.25,3.25])add('furnace',u,-1.92,3.35,3.45);
      add('coal',-4,2.8,3,1.35);break;
    case 'coach':
      for(const u of [-W*.56,W*.56])add('cart',u,-.45,2.2,3.3);
      break;
    case 'feed':case 'cask':case 'moulding':
      for(const side of [-1,1])for(const v of [back,D-1.16])
        for(let u=W-2.44;u>2;u-=3.94)
          add(kind==='feed'?'fodder':kind==='cask'?'casks':'bricks',side*u,v,3.68,1.2);
      break;
    case 'butter':
      add('pans',-3.08,back,3.65,1.1);add('cheese',3.06,back,3.66,.85);
      for(const u of [-4.5,-3.35])add('churn',u,1.31,.83,.83);
      add('pans',3.47,1.7,2.91,.94);break;
    case 'bunkhouse':
      for(const side of [-1,1])for(let u=W-1.12;u>1.6;u-=1.62)add('bunk',side*u,-1.92,1,2.14);
      add('stove',W-1.16,2.28,1,1);
      add('wash',1.25-W,2.28,1.54,.86);
      for(const side of [-1,1]){
        add('supper',side*3.8,1.89,3,.95);
        for(const v of [1.07,2.72])add('seat',side*3.8,v,2.86,.36);
      }
      break;
    case 'quarters':case 'tenement':{
      // A double bed and a child's truckle or cradle on one side of
      // the izba. Keep the door swing and the route to the stove clear.
      const s=-Math.sign(door);
      add('bed',s*1.94,-2.44,1.46,2.14);
      if(seed%3===1)add('cradle',s*.57,-2.86,.67,1.27);
      else add('bed',s*.57,-2.44,.83,2.14);
      add('stove',-s*2.11,-2.99,1.09,1.16);
      add('wash',-s*1.92,-.74,1.55,.78);
      add('supper',s*1.66,1,1.83,.8);
      for(const v of [.31,1.69])add('seat',s*1.66,v,1.64,.37);
      add('chest',s*1.83,3.22,1.59,.73);
      break;
    }
    default:{
      const side=door>0?-1:1;
      add('bed',side*(W-.98),back+.62,1.08,2.14);
      add('stove',-side*(W-1),back+.06,1,1);
      add('chest',side*(W-1.24),D-.71,1.54,.67);
      add('supper',side*(W-1.62),.98,1.65,.79);
      add('seat',side*(W-1.62),1.61,1.41,.39);
      if(!family){
        const job={clerk:'ledger',forester:'survey',engineer:'survey',guard:'tools',moulder:'bricks',fisher:'nets'}[kind];
        add(job,-W+1.94,D-1.12,2.38,.98);
        add('cupboard',-2.02,back,1.55,.68);
        if(W>6.3)add('bed',W-2.65,back+.62,1,2.14);
      }
    }}
    const run=kind==='fisher'?4.6:kind==='fireDepot'?3:kind==='feed'?2.5:1.45;
    const upper=[];
    if(kind==='rent'){
      for(const f of fit)if(f.type==='wall'||f.type==='stove')upper.push(f);
      const put=(type,u,v,b,t)=>upper.push({type,u,v,b,t});
      for(const s of [-1,1]){
        put('files',s*6.6,-6.6,2.4,.66);
        put('ledger',s*6.6,-4.3,2.8,1.06);
        put('seat',s*6.6,-5.4,1.44,.45);
        put('cupboard',s*10.96,-6.61,2.43,.68);
        put('seat',s*3.4,4.8,.48,3.46);
        put('ledger',s*6.6,4.24,2.75,1);
        put('files',s*6.6,6.56,2.4,.7);
      }
      put('survey',-12,-4.42,3.71,1.58);
      put('bed',10.6,-5,1.48,2.18);
      put('chest',13.47,-3.45,1.55,.7);
      put('ledger',12,4.69,3.24,1.18);
      put('seat',12,5.91,1.5,.51);
      put('survey',-12,4.38,3.65,1.28);
      for(const v of [3.15,5.61])put('seat',-12,v,3.43,.45);
      put('wall',0,.08,2.38,.14);
    }
    if(kind==='clerks'){
      const s=Math.sign(door);
      upper.push({type:'bed',u:-s*1.94,v:-1.21,b:1.18,t:2.2},
        {type:'ledger',u:-s*1.27,v:2.25,b:2.18,t:.91},
        {type:'seat',u:-s*1.27,v:1.34,b:1.45,t:.4},
        {type:'wall',u:s*1.56,v:-.3,b:.13,t:3.88},
        {type:'wall',u:s*2.13,v:1.73,b:1.17,t:.12});
    }
    rooms.push({upper,run,lot,kind,W,D,c,s,point,centre,door,width,height,fit,seed,family,orchard});
  }
}
const levels=new WeakMap();
export function floorOf(lot,terrain){
  if(!levels.has(lot)){
    const [x,z,w,d,a]=lot,c=Math.cos(a),s=Math.sin(a);
    let top=terrain(x,z);
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
      top=Math.max(top,terrain(x+c*u-s*v,z+s*u+c*v));
    levels.set(lot,top+.26);
  }
  return levels.get(lot);
}
export function roomDoors(terrain){
  const villa=rooms.find(r=>r.kind==='villa');
  return [...rooms,{...villa,door:9.85}].map(({lot,point,D,door,width,height,c,s})=>{
    const [x,z]=point(door,D-.13);
    return {x,z,dx:-s,dz:c,y:floorOf(lot,terrain),width:width-.05,height:height-.03,
      style:width>2?'rustic':'painted',single:width<2};
  });
}
const bins=new Map();
const key=(x,z)=>Math.floor(x/32)*65536+Math.floor(z/32);
for(const r of rooms){
  const [x,z]=r.point(0,0);r.x=x;r.z=z;
  const radius=Math.ceil(Math.hypot(r.W,r.D+r.run+.4));
  for(let i=Math.floor((x-radius)/32);i<=Math.floor((x+radius)/32);i++)
    for(let j=Math.floor((z-radius)/32);j<=Math.floor((z+radius)/32);j++){
      const k=i*65536+j;
      if(!bins.has(k))bins.set(k,[]);
      bins.get(k).push(r);
    }
}
export function workingRoom(x,z,mounted=false,terrain=null,previousFloor,grade=terrain){
  const lodge=lodgeAccess(x,z,mounted,terrain);
  if(lodge!==null)return lodge;
  const list=bins.get(key(x,z));
  if(!list)return null;
  for(const r of list){
    const {c,s,W,D,door,width,lot,fit}=r;
    const u=c*(x-r.x)+s*(z-r.z),v=c*(z-r.z)-s*(x-r.x);
    if(Math.abs(u)>W+.385||v< -D-.385||v>D+r.run)continue;
    const gate=Math.abs(u-door)<width/2-.24||r.kind==='villa'&&Math.abs(u-9.85)<width/2-.24;
    if(v>D+.385&&!gate)continue;
    const office=r.kind==='rent';
    const loft=r.kind==='clerks';
    const rise=office?3.8:2.94;
    const stairs=office?Math.abs(u)<1.28&&v<=0&&v>=-5.3:
      loft&&u*Math.sign(door)>1.56&&v<=1.64&&v>=-2.24;
    const upstairs=(office||loft)&&previousFloor!==undefined&&grade&&previousFloor>floorOf(lot,grade)+rise/2;
    if(terrain){
      if(v>D&&!gate||Math.abs(u)>W||v< -D)continue;
      const floor=floorOf(lot,terrain);
      if(stairs)return floor+rise*(office?-v/5.3:(1.64-v)/3.88);
      if(v<=D)return floor+(upstairs?rise:0);
      return floor+(terrain(...r.point(u,D+r.run))-floor)*(v-D)/r.run;
    }
    if(mounted)return v>D+.385?null:false;
    if(v>D-.55)return gate&&!upstairs;
    if(stairs&&v>(office?-.32:1.38)&&upstairs)return false;
    if(loft&&u*Math.sign(door)>1.56&&v< -2.24&&!upstairs)return false;
    if(office&&Math.abs(u)<1.28&&v< -5.3&&!upstairs)return false;
    if(Math.abs(u)>W-.54||v< -D+.54)return false;
    return !(upstairs&&!stairs?r.upper:fit).some(f=>Math.abs(u-f.u)<f.b/2+.23&&Math.abs(v-f.v)<f.t/2+.23);
  }
  return null;
}

// Shelter extends to the eaves, independently of the furniture and steps.
export function worksShelter({x,z,aerial}){
  if(aerial)return false;
  if(farmFloorAt(x,z))return true;
  if(Math.abs(x-porters[0].x)<porters[0].W+.54 && porters.some(r=>Math.abs(z-r.z)<r.D+.54))return true;
  const list=bins.get(key(x,z));
  return !!list?.some(r=>Math.abs(r.c*(x-r.x)+r.s*(z-r.z))<=r.W+.56 &&
    Math.abs(r.c*(z-r.z)-r.s*(x-r.x))<=r.D+.56);
}
