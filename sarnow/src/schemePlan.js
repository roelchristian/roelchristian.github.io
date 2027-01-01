import {openingsFor,principalFloors} from './residenceOpenings.js';
import {hearthBounds} from './palaceFires.js';
import {bookStair} from './libraryGallery.js';
import {survey} from './residenceSurvey.js';
import {furnish} from './schemeFixtures.js';

// All drawing, mesh, route and collision data come from the same survey.
// Convert to easting/southing only at the boundary with the walk.
export const mainWell=[8.22,-3.81,15.85,3.8];
export const sideWells=[-1,1].flatMap(sign=>[0,1].map(i=>{
  const s=sign*(58.78+4.4*i);
  return [5.01+9.5*i,s-2.38,10.53+9.5*i,s+2.38];
}));
export const stairKeys={'State staircase':'A','North back stair':'B','South back stair':'C','Guest stair':'D','Serving stair':'E'};
export function roomAt(x,z,level) {
  const rooms=survey[level]?.rooms;
  const room=rooms?.find(([l,t,r,b])=>x>=l&&x<=r&&-z>=t&&-z<=b);
  return level===1 && room?.[4]==='J' && !room[5] ? rooms.find(q=>q[5]==='Józef’s dressing room') : room;
}
const near=(x,e,[a,b,c,d],pad)=>x>b-pad&&x<d+pad&&e>a-pad&&e<c+pad;
export function floorClear(x,z,plan) {
  const e=-11-z;
  return !!roomAt(x,z,plan.level) && !plan.solids.some(q=>near(x,e,q,.214));
}

function compile(floor,level) {
  const {rooms}=floor;
  const {walls,windows,openings,outerDoors,rails}=principalFloors[level]??openingsFor(floor,level,bookStair);
  const fixtures=furnish(rooms,level);
  const furniture=fixtures.furniture;
  const solids=[...hearthBounds(level),...(level===1?[bookStair]:[]),...walls,...furniture,...rails,...windows.map(([e,s,side,w])=>{
    const a='NS'.includes(side)?w/2:.09,b=a===.09?w/2:.09;
    return [e-a,s-b,e+a,s+b];
  })];
  // Keep the joinery in the mesh, sealing the threshold for walking and routing.
  for(const [e,s,axis,w,d,code] of openings)if(code==='locked'){
    const [a,b]=axis==='E'?[w/2,d/2]:[d/2,w/2];
    solids.push([e-a,s-b,e+a,s+b]);
  }
  const finishes=rooms.map(([l,t,r,b,k,name])=>{
    const stone='PT'.includes(k)||/hall|lobby/i.test(name);
    const bookRoom=k==='B' && level>0 && b<=11.5 && l>=-66 && r<=-17;
    const privatePaint=k==='J'?(l===56?0xb5ae8e:l>=59?0xb2bca3:0xa4b5c1):null;
    const paint=privatePaint??(bookRoom?0x593922:({S:0xdecba9,F:0xb4b9a2,J:0xabbab8,B:0x9da996,W:0xd6cebd,G:0xc8bda6})[k]??0xece0c9);
    return [t-11,l,b-11,r,paint,stone?0xe5d6ba:0xa3754d,stone?64:65,
      !stone&&'SJF'.includes(k)?0xe6d6b7:undefined,bookRoom];
  });
  const plan={finishes,level,rooms,walls,windows,openings,outerDoors,rails,furniture,solids,
    lights:fixtures.lights,presses:fixtures.presses,columns:[],thickness:.09,outerWallCount:0,upper:level===1,build:fixtures.build};
  plan.labels=rooms.flatMap(([l,t,r,b,k,name],i)=>{
    if(!name)return [];
    if(name==='Józef’s closet')return [[-3.67,62.58,String(i+1),name]];
    let x=(l+r)/2,y=(t+b)/2;
    if(k==='T')y=name.includes('back stair')?22.62:b-.65;
    const clear=(x,y)=>floorClear(x,-y,plan)&&!solids.some(q=>near(x,y-11,q,.36))&&![mainWell,...sideWells].some(rect=>near(x,y-11,rect,.25));
    if(!clear(x,y)) {
      let best=Infinity;
      for(let a=l+.8;a<r-.6;a+=.45)for(let c=t+.8;c<b-.6;c+=.45) {
        const d=Math.hypot(a-(l+r)/2,c-(t+b)/2);
        if(d<best&&clear(a,c)){x=a;y=c;best=d;}
      }
    }
    return [[y-11,x,stairKeys[name]??String(i+1),name]];
  });
  if(level<2)plan.labels.push([25.35,52.96,'L','Food lift']);
  return plan;
}
export const levels=survey.map(compile);
export const destination=(level,name)=>levels[level].labels.find(q=>q[3]===name);
