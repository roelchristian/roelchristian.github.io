// Local metres [south, west]. These are inferred outfields of Bereźnica,
// separate from the village strips along the Zbór and the southern road.
export const nearField=[[1040,835],[1070,1030],[1150,1150],[1240,1240],
  [1280,1210],[1255,1020],[1200,885],[1130,810]];
export const southernGlade=[[2100,715],[2130,816],[2190,917],[2280,941],
  [2350,899],[2340,773],[2220,630],[2160,614]];

// Intersect both sides of each long holding with the same straight baulk.
// The pasture follows the irregular lower margin above the brook.
export const bereznicaPlots=[];
function divide(outline,slope,breaks,crops){
  const across=([x,z])=>x+slope*z;
  let remaining=outline;
  for(const [i,[crop,colour]] of crops.entries()){
    const cut=breaks[i]??Infinity,points=[],next=[];
    for(let j=0;j<remaining.length;j++){
      const a=remaining[j],b=remaining[(j+1)%remaining.length],u=across(a),v=across(b);
      (u<cut?points:next).push(a);
      if((u<cut)!==(v<cut)){
        const t=(cut-u)/(v-u),p=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
        points.push(p);next.push(p);
      }
    }
    const kind=crop==='oats'||crop==='rye'?'grain':'meadow';
    bereznicaPlots.push({points,crop,kind,colour,slope});
    remaining=next;
  }
}
divide(nearField,-.5,[619,692],[['hay',0x91a758],['oats',0xb1a258],['pasture',0x79944a]]);
divide(southernGlade,-.35,[1913,1984],[['rye',0xbcac65],['clover',0x738d50],['oats',0xb1a258]]);

function contains(points,x,z){
  let hit=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [a,b]=points[i],[u,v]=points[j];
    if((z>b)!==(z>v)&&x<a+(z-b)*(u-a)/(v-b))hit=!hit;
  }
  return hit;
}
export function fieldTint(x,z){
  const start=x>=1040&&x<=1280&&z>=810&&z<=1240?0:
    x>=2100&&x<=2350&&z>=614&&z<=941?3:-1;
  if(start<0)return 0;
  for(let i=start;i<start+3;i++){
    const p=bereznicaPlots[i];
    if(contains(p.points,x,z))return p.colour;
  }
  return 0;
}

// A loaded cart threads the gap between the west dwelling and the byre.
// Exact shared junctions are used by mounted travel, coach and map routing.
export const fieldTracks=[
  [[[910,767],[920,782],[929,791],[937,797.5],[943.75,801],[950,804.1],
    [961,808],[975,815],[990,829],[1006,834],[1025,832],[1040,817],
    [1061,803],[1090,788],[1120,779],[1180,773],[1240,775],[1320,791],
    [1430,818],[1510,824],[1580,807],[1660,780],[1712,771],[1750,770],
    [1810,779],[1855,778],[1885,770]],4.1],
  [[[2030,1178],[2053,1131],[2065,1097],[2088,1064],[2120,1030],
    [2155,982],[2172,945],[2190,917]],4],
  [[[1040,817],[1046,827],[1052,848]],3.2]
];
export const fieldViews=[
  {label:'Near field',slug:'near-field',x:1040,z:817,yaw:Math.atan2(90,-150),pitch:-.035,
    aliases:'hay pasture oats pole bliskie łąka owies Heuwiese Hafer'},
  {label:'Southern glade',slug:'southern-glade',x:2190,z:917,yaw:Math.atan2(36,134),pitch:-.055,
    aliases:'rye clover polana południowa żyto koniczyna Lichtung Roggen Klee'}
];
// Open split-rail leaves, each half the distance between hinge posts.
// Rendering and collision geometry use the same endpoints.
export const fieldGate=[[[947,806],[950,807.5]],[[950,800],[953,801.5]]];
export const fieldHay=[[1056,859,4.6,4.6],[1100,1014,4.6,4.6],[2204,933,4.8,4.8]];
