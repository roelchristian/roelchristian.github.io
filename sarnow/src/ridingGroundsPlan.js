// South, west, south, west. The two grass enclosures share a clear
// eight-metre drift from the open school to the northern bridleway.
export const arena=[75.5,-387.5,110.5,-322.5];
export const northPaddock=[5,-406,56,-279];
export const coveredRide=[138,-331,144,-318];
export const ridingRails=[
  ...[75.5,110.5].flatMap(x=>[[x,-387.5,x,-358],[x,-352,x,-322.5]]),
  ...[-387.5,-322.5].flatMap(z=>[[75.5,z,90,z],[96,z,110.5,z]]),
  ...[5,56].flatMap(x=>[[x,-406,x,-359],[x,-351,x,-279]]),
  ...[-406,-359,-351,-279].flatMap(z=>[[5,z,27,z],[33,z,56,z]])
];
export const schoolHorses=[[19,-378,1.04,2],[42,-320,-.68,3]];
export const schoolTroughs=[[9,-402],[52,-283]];
export const passagePosts=[-330.6,-326.5,-322.5,-318.4];
// Low side walls support the paired posts of the covered way.
const barriers=[...ridingRails,[138.25,-330.8,138.25,-318.2],[143.75,-330.8,143.75,-318.2]];
export function ridingGroundsBlocked(x,z,mounted=false){
  if(x<3||x>147||z< -408||z> -277)return false;
  const r=mounted?.83:.4;
  for(let i=0;i<barriers.length;i++){
    const a=barriers[i],d=r+(i<ridingRails.length?.1:.23);
    if(x>a[0]-d&&x<a[2]+d&&z>a[1]-d&&z<a[3]+d)return true;
  }
  for(const [,u,v,w,d] of fieldFurniture)
    if(Math.abs(x-u)<w/2+r && Math.abs(z-v)<d/2+r)return true;
  if(x>57)return false;
  for(const [u,v] of schoolTroughs)
    if(Math.abs(x-u)<r+.56&&Math.abs(z-v)<r+1.58)return true;
  for(const [u,v,a] of schoolHorses){
    const s=Math.sin(a),c=Math.cos(a);
    if(Math.abs((x-u)*c-(z-v)*s)<r+.42&&Math.abs((x-u)*s+(z-v)*c-.8)<r+1.47)return true;
  }
  return false;
}

// Shared footprints for the open judge's shelter, mounting steps,
// schooling rails and covered hay racks. Keep the four approaches free.
export const fieldFurniture=[
  ['shelter',113.1,-370,3.4,5.6],
  ['block',112.25,-349,1.1,2.1],
  ['poles',73.9,-338,1.3,5.8],
  ['manger',50,-399,4,1.8],['manger',11,-286,4,1.8]
];
