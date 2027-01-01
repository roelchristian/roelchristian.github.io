// Eastern court. Local u follows the building's ridge, v points towards
// increasing x or z. The rear working passages are clear at E237 and E275.
export const studPlans=[];
function range(id,label,x,z,w,d,h,doors) {
  const windows=[],items=[],rooms=[],lamps=[],long=d>w;
  studPlans.push({id,exterior:id==='workhorses'?'stable':id,label,x,z,w,d,h,doors,windows,items,rooms,lamps});
  const rect=(u,v,a,b)=>long?[v,u,b,a]:[u,v,a,b];
  const item=(name,u,v,a,b,...args)=>items.push([name,...rect(u,v,a,b),...args]);
  const room=(name,u,v,a,b)=>rooms.push([name,...rect(u,v,a,b)]);
  const light=(u,v=0)=>lamps.push(long?[v,u]:[u,v]);
  function bays(face,list,width=1.5){
    for(const u of list)windows.push([face,u,width]);
  }
  function divide(u,gap=0){
    const D=long?w:d;
    for(const s of [-1,1]){
      const outer=s*(D/2-.33),inner=gap+s*1.05;
      item('wall',u,(inner+outer)/2,.18,Math.abs(inner-outer));
    }
  }
  return {item,room,light,bays,divide};
}
const both=[-1,1];
{
  // West range, directly opposite the coach house. The main aisle reaches
  // the wicket on the cottage path. Sixteen loose boxes, four horses in.
  const {item,bays,light,room}=range('stable','Riding stable',146,-210.5,48,21,5.16,
    [['z-',-16,2.96],['z-',6,3.8],['z-',19,2.96],['z+',6,2.96]]);
  bays('z+',[-21,-16,-11,-6,-1,12,17,21]);
  bays('z-',[-21,-11,-6,-1,12,15]);
  for(const [i,u] of [-21,-17,-13,-9,-5,-1,12,16].entries()){
    item('stall',u,8,4,4.2,[1,-1,-1,4,-1,2,3,-1][i],1);
  }
  for(const u of [-21,-11,-7,-3,1,11,15,22])item('stall',u,-8,u===22?2.8:3.6,4.2,-1,-1);
  for(const u of [-18,-9,0,9,18])light(u);
  item('curry',-22.65,-3.6,1.55,.87);
  item('rugRail',20.65,4.3,3.23,.9);
  room('Riding horses',0,0,48,21);
}
{
  const {item,bays,light,room}=range('coach','Coach house',146,-299.5,48,21,5.16,
    [['z+',-16,4.76],['z+',-6,4.76],['z+',6,4.76],['z+',16,4.76],['z-',6,2.96]]);
  bays('z+',[-21,-11,0,11,21]);
  bays('z-',[-21,-16,-11,-6,-1,12,17,21]);
  for(const s of both){
    for(const [i,u] of [3.1,8.8,12.4,16.1,19.7].entries()) item('vehicle',s*u,-4.38,2.14,6.3,i%3);
    item('bench',s*22.8,3,1.14,5.2);
    item('wheels',s*11,9.45,4.95,.88);
    item('locker',s*13,-9.45,5.5,.86);
    for(const v of [.1,5.3])item('pillar',s*10.5,v,.28,.28);
    for(const u of [6,16])light(s*u,3.9);
  }
  for(const k of both)item('coachChest',k*19.65,9.45,1.76,.98);
  room('Coach house',0,0,48,21);
}
for(const work of [false,true]){
  const {item,bays,light,room}=work?
    range('workhorses','Working stable',179.5,-293.6,19,32.8,5.16,[['x-',9.6,3.4],['x+',0,3.4]]):
    range('carriage','Carriage stables',179.5,-256,19,33.6,5.16,[['x-',-11.2,2.96],['x-',0,3.8],['x-',11.2,2.96],['x+',0,2.96]]);
  bays('x+',[-13,-9,-5,5,9,13]);
  bays('x-',work?[6,14]:[-15,-7,-4,4,7,15]);
  for(const s of both) {
    for(let j=0;j<4;j++){
      const u=s*(3.7+j*3.53);
      item('stall',u,7,3.53,4.2,work&&((s>0&&j===2)||(s<0&&j%2===0))?-1:(j+(s>0?1:0))%5,s);
    }
    if(work){
      item('locker',s*4,-8.57,5.2,.93);
      item(s>0?'farrier':'bench',s*14,-7,s>0?2.8:1.15,s>0?1.3:3.8);
    } else {
      for(const [j,u] of [3.9,7.5,14.55].entries())
        item('stall',s*u,-7,3.36,4.2,s===1&&j===0?1:-1,s);
    }
    light(s*10);
  }
  light(0);
  if(work)item('curry',-9.6,-7.45,1.55,.87);
  else item('curry',-14.4,3.38,1.55,.87);
  if(work)room('Shoeing floor',13,-5.55,6,7.9);
  room(work?'Draught horses':'Carriage horses',0,0,34,19);
}
for(const tack of [true,false]){
  const e=tack?226:284,s=tack?1:-1;
  const {item,bays,light,room,divide}=range(tack?'harness':'orders',tack?'Harness room':'Equerry’s office',
    113,-e,18,52,5.16,[['x+',-s*15,2.12],['x+',s*1,1.54]]);
  bays('x-',Array.from({length:8},(_,i)=>s*(13.6-i*4.1)),2.05);
  bays('x-',[s*21],3.3);
  bays('x+',[-s*21,-s*9,-s*5,s*3.4]);
  bays(tack?'z+':'z-',[-5,0,5]);
  divide(s*13);divide(-s*6);
  for(const u of [-20,-12,0,8,20])light(u);
  if(tack){
    for(const k of both){
      item('bench',k*4.8,-3.65,1.25,4.2);
      item('collars',k*3.31,-8.15,3.64,.9);
      item('locker',k*4.86,5.32,1.15,3.2);
      item('stand',k*3.24,1.95,1.3,1);
      for(const v of [-4,4])item('saddles',-15+k*7.3,v,1.24,6);
      item('locker',19,k*7.8,9,.86);
    }
    for(const u of [-18,-12,9])item('stand',u,3.8,1.3,1);
    item('rugRail',-15,-7.89,3.23,.9);
    item('curry',9,-7.92,1.55,.87);
    room('Saddlery',-16,0,20,18);room('Harness store',19.5,0,13,18);
    room('Harness room',3.5,0,19,18);
  } else {
    item('desk',15,-2,3.4,1.6);
    item('desk',-3,-2,3.4,1.6);
    for(const u of [-21,-16,-7,0,11,17,22])item('files',u,-8.12,3.8,.85);
    for(const u of [-22,-17])item('bed',u,5.5,1.45,2.3);
    for(const u of [-18,-9,6,21])item('locker',u,7.9,4,.9);
    item('desk',-19,-3,3.4,1.6);
    for(const u of [15,-3,-19])item('chair',u,u===-19?-4.18:-3.18,.62,.59);
    item('wash',-23.8,-5.61,1.4,.84);
    room('Coachman’s rooms',-19.5,0,13,18);room('Equerry’s office',16,0,20,18);
    room('Orders and accounts',-3.5,0,19,18);
  }
}
{
  const {item,bays,light,room,divide}=range('groom','Night groom’s room',179.5,-217.4,19,34.8,5.16,
    [['x-',-10,1.45],['x+',0,2.96]]);
  bays('x+',[-13,-8,-4,4,8,13]);bays('x-',[-15,-6]);bays('z+',[-5,0,5]);
  divide(-5);divide(7);
  for(const u of [-11,0,12])light(u);
  item('desk',-11,-3,3.4,1.6);
  for(const u of [-15,-10])item('bed',u,6,1.45,2.3);
  for(const u of [1,12])item('locker',u,-8.44,9,.86);
  for(const u of [3.35,9.3,14])item('oats',u,5,3.1,3.4);
  item('chair',-11,-4.18,.62,.59);
  item('wash',-13.47,8.36,1.4,.84);
  item('oatBin',2.82,-6.68,2.34,1.17);
  room('Night groom’s room',-11,0,12,19);room('Feed store',6.2,0,22.4,19);
}
