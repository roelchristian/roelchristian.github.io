import {lodgeAccess,porters} from './lodgePlan.js';
// Dimensions in the local frame of each range. Geometry, thresholds,
// furniture collision and the moving leaves all read the same schedule.
import {worksBuildings} from './economyWorksPlan.js';

export const rooms=[];
for(const {lot,kind} of worksBuildings){
  if(kind==='office')continue;
  const [x,z,w,d,a]=lot,c=Math.cos(a),s=Math.sin(a);
  const family=['quarters','tenement'].includes(kind);
  const broad=['spirit','boiler','feed','coach','cask','moulding'].includes(kind);
  for(const centre of family?[-9.3,-3.1,3.1,9.3]:[0]){
    const W=family?3.1:w/2,D=d/2;
    const door=family?Math.sign(Math.sin(centre*.5))*1.24:0;
    const width=broad?2.7:1.32,height=broad?2.83:2.18;
    const point=(u,v)=>[x+c*(centre+u)-s*v,z+s*(centre+u)+c*v];
    const fit=[];
    const add=(type,u,v,b,t)=>fit.push({type,u,v,b,t});
    const back=-D+1;
    const seed=Math.abs(Math.round(x+centre*10+z));
    switch(kind){
    case 'rent':
      // The waiting benches and the scales ledger leave an open approach
      // to the pay desk. Survey rolls stay on the clerk's side of the room.
      for(const u of [-8,-5.25,-2.5,.25,3,5.75])add('files',u,back,2.4,.68);
      add('stove',8.8,back,1,1);
      for(const u of [-6.4,-3.2,0])add('ledger',u,-1.3,3.16,.98);
      add('survey',6.3,-1.3,3.1,1.2);
      for(const u of [-6.1,6.1])add('seat',u,3.56,5.2,.44);
      add('chest',8.9,1.28,1.5,.7);
      break;
    case 'records':
      for(const u of [-3.9,-1.3,1.3,3.9])add('files',u,back,2.4,.68);
      for(const u of [-4,4])add('files',u,1.6,2.4,.68);
      add('ledger',-1.94,.3,2,.89);break;
    case 'spirit':
      for(const u of [-13,-9,-5])add('vat',u,-2.6,3.1,3.1);
      for(const u of [5,10])add('still',u,-2.5,3.4,3.4);
      for(const u of [-11,-6,6,11])add('casks',u,3.7,3.6,1.2);
      add('ledger',13.6,-2,2,.9);break;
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
      for(const side of [-1,1])add('supper',side*3.8,1.89,3,.95);
      break;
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
    const run=kind==='fisher'?4.6:kind==='feed'?2.5:1.45;
    rooms.push({run,lot,kind,W,D,c,s,point,centre,door,width,height,fit,seed,family});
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
  return rooms.map(({lot,point,D,door,width,height,c,s})=>{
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
export function workingRoom(x,z,mounted=false,terrain=null){
  const lodge=lodgeAccess(x,z,mounted,terrain);
  if(lodge!==null)return lodge;
  const list=bins.get(key(x,z));
  if(!list)return null;
  for(const r of list){
    const {c,s,W,D,door,width,lot,fit}=r;
    const u=c*(x-r.x)+s*(z-r.z),v=c*(z-r.z)-s*(x-r.x);
    if(Math.abs(u)>W+.385||v< -D-.385||v>D+r.run)continue;
    const gate=Math.abs(u-door)<width/2-.24;
    if(v>D+.385&&!gate)continue;
    if(terrain){
      if(v>D&&!gate||Math.abs(u)>W||v< -D)continue;
      const floor=floorOf(lot,terrain);
      if(v<=D)return floor;
      return floor+(terrain(...r.point(u,D+r.run))-floor)*(v-D)/r.run;
    }
    if(mounted)return v>D+.385?null:false;
    if(v>D-.55)return gate;
    if(Math.abs(u)>W-.54||v< -D+.54)return false;
    return !fit.some(f=>Math.abs(u-f.u)<f.b/2+.23&&Math.abs(v-f.v)<f.t/2+.23);
  }
  return null;
}

// Shelter extends to the eaves, independently of the furniture and steps.
export function worksShelter({x,z,aerial}){
  if(aerial)return false;
  if(Math.abs(x-porters[0].x)<porters[0].W+.54 && porters.some(r=>Math.abs(z-r.z)<r.D+.54))return true;
  const list=bins.get(key(x,z));
  return !!list?.some(r=>Math.abs(r.c*(x-r.x)+r.s*(z-r.z))<=r.W+.56 &&
    Math.abs(r.c*(z-r.z)-r.s*(x-r.x))<=r.D+.56);
}
