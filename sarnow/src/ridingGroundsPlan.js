// South, west, south, west. The two grass enclosures share a clear
// grass drift from the open school to the northern bridleway.
export const arena=[75.5,-387.5,110.5,-322.5];
// The stable bypass runs between the two turnouts. Keep the outer
// exercise strip clear of the coach road and of the open school rails.
export const paddockBounds=[[10,-421,56,-385],[51,-348,65,-287]];
export const northPaddock=[10,-421,65,-287];
export const coveredRide=[138,-331,144,-318];
export const ridingRails=[
  ...[75.5,110.5].flatMap(x=>[[x,-387.5,x,-358],[x,-352,x,-322.5]]),
  ...[-387.5,-322.5].flatMap(z=>[[75.5,z,90,z],[96,z,110.5,z]]),
  ...paddockBounds.flatMap(([a,b,c,d])=>{
    const gate=(a+c)/2;
    return [[a,b,a,d],[c,b,c,d],...[b,d].flatMap(z=>[[a,z,gate-3,z],[gate+3,z,c,z]])];
  })
];
export const schoolHorses=[[19,-398,1.04,2],[58,-320,-.68,3]];
export const schoolTroughs=[[14,-416],[62,-294]];
export const passagePosts=[-330.6,-326.5,-322.5,-318.4];
// Low side walls support the paired posts of the covered way.
const barriers=[...ridingRails,[138.25,-330.8,138.25,-318.2],[143.75,-330.8,143.75,-318.2]];
export function ridingGroundsBlocked(x,z,mounted=false){
  if(x<3||x>147||z< -423||z> -277)return false;
  const r=mounted?.83:.4;
  for(let i=0;i<barriers.length;i++){
    const a=barriers[i],d=r+(i<ridingRails.length?.1:.23);
    if(x>a[0]-d&&x<a[2]+d&&z>a[1]-d&&z<a[3]+d)return true;
  }
  for(const [,u,v,w,d] of fieldFurniture)
    if(Math.abs(x-u)<w/2+r && Math.abs(z-v)<d/2+r)return true;
  if(x>67)return false;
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
  ['manger',50,-399,4,1.8],['manger',55,-305,4,1.8]
];
