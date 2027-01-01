import {growthHomes,labourStart} from './villageGrowthPlan.js';
import {upperClearing} from './landPlan.js';

// Paths from the ridge through the open fields to the orchard and
// parsonage, and from the lower gardens back to the water meadow.
export const fieldRoads=[
  [[[-1260,889],[-1264,855],[-1248,798],[-1211,695],[-1165,617],[-1124,518],
    [-1055,425],[-1004,352],[-936,280],[-915,237]],1.65],
  [[[-1055,425],[-1092,328],[-1114,255],[-1089,202],[-1023,161],[-951,82],
    [-935,17],[-911,-38],[-897,-51],[-877,-51]],1.26],
  [[[-922,-193],[-938,-187],[-958,-193],[-985,-207],[-1014,-244],[-1002,-323],[-961,-378],
    [-902,-433],[-833,-481]],1.44],
  [[[-364,-1349],[-410,-1285],[-439,-1222],[-474,-1105],[-496,-990],[-472,-920]],1.62],
  [[[-545,-763],[-564,-813],[-548,-869],[-519,-910],[-472,-920]],1.4]
];
export function fieldClearing(x,z){
  if(x< -1714||x> -889||z<815||z>1562)return false;
  let inside=false;
  for(let i=0,j=upperClearing.length-1;i<upperClearing.length;j=i++){
    const [a,b]=upperClearing[i],[u,v]=upperClearing[j];
    if((z<b)!==(z<v) && x<a+(z-b)*(u-a)/(v-b))inside=!inside;
  }
  return inside;
}

// Beds behind the new holdings. The same small rectangles suppress
// grain in the ground texture and in the moving close crop tiles.
// The frontage register is stable. Skip properties with a shared back
// gate, a byre immediately behind the house or an apron on another lane.
const growers=[6,42,45,48,51,54,57,63,66,69,72,78,84,87,90,93,96,
  111,117,120,129,132,135,138,139,141,147,150,153,156,157,159,162,165,168,
  177,180,183,186,189,192,195,201,204,207];
for(let i=labourStart;i<growthHomes.length;i++)growers.push(i);
export const fieldGardens=growers.map(index=>{
  const {lot:[x,z,w,d,a],use}=growthHomes[index],offset=d/2+8;
  return {lot:[x+offset*Math.sin(a),z-offset*Math.cos(a),Math.min(w,7),8,a],use};
});
