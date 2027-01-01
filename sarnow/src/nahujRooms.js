// Four buildings entered straight off the village ground. Laying out the
// fittings once gives the walk and both renderers the same clear aisles.
// Local x runs south, z west. The two rooms across a passage and the clay
// stove follow Franko's recollection. The precise plans are interpretive.
import {box,hip,quad,ring,surface} from './mesh.js';
import {register} from './exteriorDetail.js';

const oak=0x60402a,pine=0xac7c49,ink=0x302d28,linen=0xece0bc,green=0x3e594b,
  red=0x993e2c,brick=0x915535,brass=0xbf924c,slate=0x464440,cream=0xe0cfaa;
const sides=[-1,1];
const rooms=new Map();
export function planNahujRooms(lots){
  rooms.clear();
  for(const lot of lots){
    const [x,z,w,d,kind]=lot,id=lot[7]||kind;
    if(!['school','forestry','forge','smithHome'].includes(id))continue;
    const fittings=[];
    const add=(u,v,W,D,type)=>fittings.push({u,v,W,D,type});
    if(id==='school'){
      // Five pairs of long forms, with a full-length central passage.
      for(const s of sides)for(let i=0;i<5;i++)add(-4.35+i*1.67,s*2,1.04,2.53,'form');
      add(5.15,-1.98,1.02,2.32,'desk');
      add(6.97,2.98,1.14,1.14,'stove');
      add(-6.6,-2.12,.58,2.65,'bench');
    }else if(id==='forestry'){
      add(-3.7,2.49,2.23,1.63,'survey');
      add(-3.7,-2.49,2.23,1.63,'desk');
      add(1.6,2.92,.6,3.12,'files');
      add(1.6,-2.92,.6,3.12,'files');
      add(6.95,3.9,1.11,1.11,'stove');
      add(5.3,-2.43,2.8,1.37,'bed');
      add(6.65,1.68,1.23,1.12,'table');
    }else if(id==='forge'){
      add(1.9,2.92,1.64,2,'hearth');
      add(-.27,1.82,.75,1.12,'anvil');
      add(.7,-3.58,3.83,.78,'tools');
      add(1.92,-1.59,.73,.87,'tub');
    }else{
      for(const s of sides)for(const q of sides)add(q*1.98,s*1.31,2.26,.14,'partition');
      add(-1.99,-2.72,1.73,2.06,'oven');
      add(1.61,-4.89,1.58,1.18,'table');
      add(1.6,-5.91,2.38,.51,'bench');
      add(-1.96,4.71,1.93,2.51,'bed');
      add(1.98,5.21,1.82,.81,'chest');
      add(1.9,2.04,1.83,.53,'dresser');
    }
    if(id==='forestry')for(const s of sides)add(2.05,s*2.92,.16,3.96,'partition');
    rooms.set(lot,{x,z,w,d,id,fittings,door:id==='forge'?2.64:1.72});
  }
}
export function roomBlocked(x,z,mounted=false){
  for(const r of rooms.values()){
    const a=x-r.x,b=z-r.z,U=Math.abs(a),V=Math.abs(b);
    if(U>r.w/2+.4||V>r.d/2+.4)continue;
    if(mounted||V>r.d/2-.52)return true;
    if(U>r.w/2-.52)return V>r.door/2-.32||a>0&&r.id!=='smithHome';
    return r.fittings.some(p=>Math.abs(a-p.u)<p.W/2+.29&&Math.abs(b-p.v)<p.D/2+.29);
  }
  return null;
}
export function nahujFloor(x,z,height){
  if(x<2700||z<0||z>4300)return null;
  for(const r of rooms.values())
    if(Math.abs(x-r.x)<=r.w/2+.12&&Math.abs(z-r.z)<=r.d/2)
      return height(r.x,r.z)+.14;
  return null;
}

export function buildNahujRoom(lot,y,foot){
  const r=rooms.get(lot);
  if(!r)return false;
  const {x,z,w,d,id,fittings,door}=r;
  const forge=id==='forge',home=id==='smithHome',office=id==='forestry',school=id==='school';
  const H=home?2.75:forge?3.18:3.94,A=w/2,B=d/2,wall=forge?0x825f45:home?0xd0bc97:cream;
  const base=y+.14;
  const block=(u,k,v,W,h,D,c,angle=0)=>box(x+u,base+k,z+v,W,h,D,c,angle);
  const round=(u,k,v,r,h,t,c)=>ring(x+u,base+k,z+v,r,h,t,c,8);
  const panel=(u,k,v,D,h,c)=>quad([x+u,base+k,z+v-D/2],[x+u,base+k,z+v+D/2],
    [x+u,base+k+h,z+v+D/2],[x+u,base+k+h,z+v-D/2],c);
  surface(16);
  box(x,foot,z,w,base-foot-.03,d,0x85785f);
  surface(25);
  block(0,-.03,0,w,.03,d,forge?0x72553d:0x9b7754);
  block(0,H,0,w+.87,.14,d+.87,oak);
  const rise=home?3.6:forge?2.55:3.43;
  hip(x,base+H+.14,z,w+1.25,d+1.25,rise,home||forge?.23:w-4,home||forge?d-4:.24,
    home?0x98805b:forge?0x564637:0x5b4c40);
  // Unlike the plastered institutional buildings the cottage has lights
  // in the long wall to the south. Model the openings through both faces.
  function lights(s,long,centres,width,sill,head){
    const edge=long?A:B,end=long?B:A;
    const course=(u,k,l,h,b,c,t=0)=>{
      const side=s*(edge-.11+t);
      if(long)block(side,k,u,b,h,l,c);else block(u,k,side,l,h,b,c);
    };
    surface(forge?25:30);
    course(0,0,end*2,sill,.22,wall);
    course(0,head,end*2,H-head,.22,wall);
    let start=-end;
    for(const u of centres){
      const left=u-width/2;
      course((start+left)/2,sill,left-start,head-sill,.22,wall);
      start=u+width/2;
      if(forge)continue;
      surface(25);
      course(u,sill-.09,width+.19,.12,.39,pine);
      course(u,sill,.058,head-sill,.17,oak);
      course(u,head-.47,width,.066,.17,oak);
      surface(30);
    }
    course((start+end)/2,sill,end-start,head-sill,.22,wall);
  }
  for(const s of sides){
    if(home||forge)block(0,0,s*(B-.11),w,H,.22,wall);
    else lights(s,false,school?[-6,-3.6,-1.2,1.2,3.6,6]:[-5.4,-1.78,4.53],1.31,1,2.88);
    if(home&&s===1){
      for(const q of sides){
        const u=q*(B+door/2)/2;
        const length=B-door/2;
        for(const t of sides)block(A-.11,0,u+t*(length+1.1)/4,.22,H,(length-1.1)/2,wall);
        block(A-.11,0,u,.22,.84,1.1,wall);
        block(A-.11,1.94,u,.22,H-1.94,1.1,wall);
        block(A-.11,.84,u,.13,1.1,.055,oak);
        block(A-.11,1.55,u,.13,.053,1.1,oak);
      }
    }else if(s===1){
      if(forge)lights(1,true,[-1.71],1.58,1.26,2.16);
      else block(A-.11,0,0,.22,H,d,wall);
      continue;
    }else for(const t of sides)block(-A+.11,0,t*(B+door/2)/2,.22,H,B-door/2,wall);
    surface(25);
    block(s*(A-.11),2.31,0,.22,H-2.31,door,wall);
    block(s*(A-.09),2.26,0,.34,.16,door+.36,oak);
    for(const t of sides)block(s*(A-.09),0,t*door/2,.34,2.3,.13,oak);
    block(s*(A+.19),-.23,0,.42,.16,door+.17,0x8f7f66);
    if(!home)hip(x+s*(A+.57),base+2.61,z,1.66,door+1.2,.7,1.35,.1,0x584438);
  }
  if(!forge&&!home){
    block(-A-.035,1.63,1.69,.08,.69,.78,office?green:0x584b39);
    block(-A-.087,1.8,1.69,.04,.33,.37,brass);
    block(6.94,H-.1,office?3.9:2.98,.52,rise+.48,.52,brick);
  }
  if(school){
    block(A-.27,1.03,0,.14,1.55,4.25,oak);
    panel(A-.35,1.12,0,4.06,1.37,0x293933);
    block(A-.43,1.02,0,.28,.1,4.38,pine);
    block(A-.29,2.78,0,.1,.82,.07,oak);
    block(A-.29,3.28,0,.1,.066,.48,oak);
  }
  // All furniture that stops a walker has a permanent silhouette.
  surface(25);
  for(const {u,v,W,D,type} of fittings){
    const put=(k,h,c,w=W,d=D)=>block(u,k,v,w,h,d,c);
    if(type==='partition'){put(0,H,wall);continue;}
    if(type==='form'){
      for(const s of sides)block(u,0,v+s*(D/2-.18),W,.71,.09,oak);
      block(u-.29,.42,v,.39,.09,D,pine);
      block(u+.19,.72,v,.61,.09,D,pine);
    }else if(type==='bench'||type==='bed'||type==='chest'){
      put(0,.45,oak);put(.45,.08,pine);
      if(type==='bed'){put(.53,.19,linen);put(.72,.043,red,W*.81,D*.63);}
    }else if(type==='stove'||type==='oven'){
      put(0,1.15,cream);put(1.15,.77,type==='oven'?linen:green,W*.84,D*.84);
      put(1.92,.12,cream);
      if(type==='stove')put(2.04,H-2.04,ink,.23,.23);
      panel(u-W/2-.01,.31,v,.6,.5,ink);
    }else if(type==='hearth'){
      put(0,.86,brick);put(.86,.13,slate);
      hip(x+u,base+1.62,z+v,W,D,1.31,.6,.59,ink);
      put(2.93,3.62,brick,.58,.57);
      block(u+.56,.99,v,.45,.65,D,brick);
    }else if(type==='anvil'){
      round(u,0,v,.36,.58,.29,oak);
      put(.58,.15,ink);put(.73,.22,slate,.38,.42);put(.95,.14,ink,.52,1.12);
    }else if(type==='tub'){
      round(u,0,v,.31,.68,.36,pine);round(u,.68,v,.3,.012,.3,0x4a6063);
    }else if(type==='files'||type==='dresser'){
      put(0,2.33,oak);
      for(let j=0;j<4;j++)put(.65+j*.42,.07,pine,W+.08,D+.08);
    }else{
      for(const s of sides)block(u+s*(W/2-.12),0,v,.14,.8,D-.12,oak);
      put(.8,.1,pine);
      if(type!=='tools')put(.9,.02,linen,W*.68,D*.63);
    }
  }
  register([x,y+2,z],Math.hypot(A,B)+1,()=>{
    surface(25);
    for(let j=-Math.floor(B/.27)+1;j<B/.27;j++)block(0,.004,j*.27,w-.4,.006,.012,oak);

    if(office)for(const s of sides)for(const u of [-5.4,-1.78,4.53])for(const t of sides){
      block(u+t*.99,.98,s*(B+.06),.57,1.92,.1,green);
      for(const k of [1.22,2.56])block(u+t*.99,k,s*(B+.12),.53,.065,.04,ink);
    }
  });
  // Also visible in Software 3D. Keep equipment on the shared furniture
  // and use flat faces for the sides of the logwork and the desk slates.
  surface(25);
  for(let i=-2;i<=2;i++)block(A*i*.36,H-.19,0,.17,.19,d-.18,oak);
  if(home||forge){
    for(const s of sides)for(let j=1;j<12;j++){
      const k=j*H/12,e=s*(B-.225);
      quad([x-A,base+k,z+e],[x+A,base+k,z+e],
        [x+A,base+k+.022,z+e],[x-A,base+k+.022,z+e],oak);
    }
    if(home){
      // A rushnyk over a small wall cross above the family table.
      const e=-B+.245;
      block(1.17,1.33,e,.57,.82,.065,oak);
      block(1.17,1.41,e+.04,.46,.65,.026,green);
      block(1.17,1.46,e+.073,.045,.52,.03,brass);
      block(1.17,1.79,e+.071,.29,.043,.03,brass);
      block(1.17,2.15,e+.03,1.06,.1,.11,linen);
      for(const s of sides){
        block(1.17+s*.42,1.37,e+.04,.17,.86,.09,linen);
        for(const k of [1.44,1.51])block(1.17+s*.42,k,e+.09,.17,.033,.02,red);
      }
      block(-1.99,1.02,-2.72,1.89,.13,2.24,linen);
      panel(-1.113,.34,-2.77,.67,.49,ink);
      block(-1.99,1.97,-2.72,1.58,.17,1.89,linen);
    }else{
      block(-1.6,1.58,B-.26,2.23,.17,.12,oak);
      for(let j=-2;j<=2;j++){
        const u=-1.6+j*.39;
        block(u,1.08,B-.37,.048,.6,.05,ink);
        block(u,1.12,B-.37,.23,.09,.11,j%2?ink:slate);
      }
      for(let i=0;i<9;i++)block(1.28+(i%3)*.36,1,2.75+Math.floor(i/3)*.32,.29,.08,.27,i%2?ink:slate);
    }
  }
  if(school){
    for(let j=0;j<4;j++)for(let i=0;i<=j;i++)panel(A-.357,2.17-j*.26,-1.57+i*.15,.035,.14,linen);
    for(let i=0;i<6;i++)panel(A-.357,1.48+i*.13,.9,.42+.16*(i%3),.022,linen);
  }
  for(const {u,v,W,D,type} of fittings){
    if(type==='form'){
      for(const t of sides){
        block(u+.16,.815,v+t*.61,.38,.025,.51,oak);
        block(u+.16,.84,v+t*.61,.33,.01,.45,slate);
        block(u+.38,.82,v+t*.61,.022,.024,.29,linen);
      }
    }else if(type==='files'){
      for(let i=0;i<4;i++)for(let j=-5;j<=5;j++)
        panel(u-W/2-.016,.73+i*.42,v+j*.26,.21,.27,(i+j)%3?0xba9b6e:green);
    }else if(type==='survey'||type==='desk'){
      for(let j=0;j<6;j++)block(u,.923,v+j*.09-.3,W*.48,.006,.012,type==='survey'?green:ink,type==='survey'?.2:0);
      round(u+.32,.92,v+.47,.064,.12,.051,ink);
      if(type==='survey')block(u+.29,.93,v,.08,.025,1.41,pine);
    }else if(type==='dresser'){
      for(const s of sides)for(let j=0;j<3;j++)round(u+s*.49,.72+j*.42,v-.25,.078,.19,.14,j===1?green:brick);
    }else if(type==='tools'){
      for(let j=-2;j<=2;j++){
        block(u+j*.66,.91,v,.07,.07,.59,pine);
        block(u+j*.66,.91,v-.22,.29,.15,.14,ironColour(j));
      }
    }else if(type==='hearth'){
      for(let j=0;j<5;j++)block(u-.5,1.1+j*.082,v-.74,.58+j*.04,.06,.58,oak);
      block(u-.54,1.52,v-.74,.1,.09,1.42,pine);
    }else if(type==='bed'){
      block(u,.74,v+.79,1.2,.15,.45,linen);
      for(const s of sides)block(u,.768,v+s*.68,W*.78,.014,.052,linen);
    }else if(type==='table'){
      round(u,.925,v,.11,.09,.19,0xc4804c);
      round(u+.34,.925,v-.24,.085,.23,.13,green);
      round(u+.34,1.155,v-.24,.13,.12,.061,green);
      for(const t of sides)block(u,.925,v+t*.28,1.07,.013,.037,red);
    }
  }

  return true;
}
function ironColour(i){return i%2?ink:slate;}

// Preserve the street stops for carriage travel. Direct visits begin
// on foot in a clear aisle, using the same lots as the district map.
const visits=new Map([
  ['nahujowice-interior',['church','nahujowice',0,5,0,.08]],
  ['nahujowice-upper-interior',['chapel','nahujowice-upper',0,4,0,.08]],
  ['nahujowice-school-interior',['school','nahujowice-school',-6.7,0,Math.PI/2,-.1]],
  ['nahujowice-forestry-interior',['forestry','nahujowice-forestry',-6.6,0,1.94,-.13]],
  ['sloboda-forge-interior',['forge','sloboda-forge',-2.11,-.66,2.35,-.22]],
  ['sloboda-house-interior',['smithHome','sloboda-forge',0,-1.93,0,-.19]]
]);
export function villageVisit(entry,lots){
  const visit=visits.get(entry);
  if(!visit)return;
  const [kind,street,u,v,yaw,pitch]=visit;
  const [x,z]=lots.find(lot=>(lot[7]||lot[4])===kind);
  return {street,x:x+u,z:z+v,yaw,pitch};
}
