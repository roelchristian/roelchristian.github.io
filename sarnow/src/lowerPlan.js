import {roadX,riverX} from './regionPlan.js';
import {randomStream} from './mesh.js';

export const lowerViews=[
  {label:'Lower valley bridge',slug:'lower-bridge',aliases:'most Brücke',x:55,z:-3778,yaw:0,pitch:-.07},
  {label:'Monastery of St Elijah',slug:'monastery',aliases:'Monastyr Liszniański klasztor Eliasza Eliaskloster',x:24,z:-4500,yaw:-Math.PI/2,pitch:.035}
];
export const monasteryMap=[[-42.5,-4509,9,18],[-20,-4488,6,6],[-92,-4520,8,40],[-84,-4520,28,8],[-84,-4488,28,8],[-102,-4460,12,31],[-82,-4438,26,9]];
export const farms=[],markers=[],groves=[];
const seed=randomStream(189513);
for(const [e,side] of [[3430,1],[3610,-1],[3995,1],[4260,-1],[4670,-1]]) {
  const x=roadX(-e)+side*(34+seed()*14);
  farms.push([x,-e,7.5,13+seed()*4],[x+side*19,-e+13,10,14+seed()*7,true]);
}
for(const [e,side,shrine] of [[3550,1,true],[3620,1],[3940,-1],[4140,-1,true],[4620,1]]) {
  markers.push([roadX(-e)+side*(shrine?9:7),-e,shrine]);
}
for(let e=3350;e<5010;e+=6+seed()*11) {
  for(const s of [-1,1]){
    const z=-e+seed()*5;
    const stream=seed()<.53;
    const x=stream?riverX(z)+s*(10+seed()*10):roadX(z)+s*(12+seed()*17);
    if(Math.abs(z+3800)<38 || Math.abs(x-roadX(z))<10 || Math.abs(x-riverX(z))<8 ||
      (x<38 && x>-155 && Math.abs(z+4500)<125) ||
      farms.some(([u,v])=>Math.hypot(u-x,v-z)<16)) continue;
    groves.push([x,z,5+seed()*9,stream?(seed()<.5?'willow':'alder'):seed()<.3?'oak':'lime']);
  }
}
export function lowerBlocked(x,z) {
  if(z>-2330) return false;
  if(cordwood.some(([u,v])=>Math.abs(u-x)<1.32 && Math.abs(v-z)<2.15))return true;
  if(z>-3300)return false;
  return farms.some(([u,v,w,d])=>Math.abs(u-x)<w/2+.4 && Math.abs(v-z)<d/2+.4) ||
    markers.some(([u,v])=>Math.abs(x-u)<.9 && Math.abs(z-v)<.9) ||
    groves.some(([u,v,h])=>Math.abs(x-u)<h*.035+.32 && Math.abs(z-v)<h*.035+.32);
}

// Long narrow tenancies on the drier shelves. The same transverse
// boundaries divide the triangulation, map and seasonal grain colours.
export const lowerFields=[];
for(const [a,b,l,r] of [[3450,3680,376,780],[3510,3680,-450,-155],[3700,3960,-335,-117],
  [3810,4000,330,673],[3910,4240,-303,-90],[4100,4310,121,196],[4210,4620,438,794],
  [4350,4740,-410,-175],[4390,4640,76,261],[4780,5140,38,133]]){
  let e=a;
  while(b-e>18){
    const f=Math.min(b,e+27+Math.round(48*seed()));
    lowerFields.push([e,f,l,r,[0xafa2b3,0xb097cc,0x7799b3,0xa99ac7][Math.floor(seed()*4)]]);
    e=f+2;
  }
}
for(const [x,z] of [[-105,-3730],[-88,-3980],[298,-4020],[-108,-4280],[295,-4695],[-144,-4720],[94,-4300],[65,-4550],[400,-3690]]){
  for(let i=0;i<13;i++){
    const u=x+seed()*18-9,v=z+seed()*77-38;
    if(Math.abs(u-roadX(v))<14 || Math.abs(u-riverX(v))<9 || Math.abs(v+4500)<122 && u<35 && u>-140)continue;
    groves.push([u,v,6+11*seed(),i%3?'alder':'oak']);
  }
}

// Field entrances on the Bar road. Run beside the house to the barn door,
// leaving a clear turning space at the back of each pair.
export const barDrives=[];
for(let i=0;i<farms.length;i+=2){
  const [x,z]=farms[i], [u,v]=farms[i+1], s=Math.sign(u-x);
  const mouth=v+(i===0?-2:3);
  barDrives.push([[[roadX(mouth),mouth],[x-s*13,v+1],[x,v],[u-s*6,v]],2.75]);
  barDrives.push([[[x-s*13,v+1],[x-s*9,z+2],[x-s*4.4,z]],1.3]);
}
function nearDrive(x,z){
  return barDrives.some(([line])=>line.slice(1).some(([u,v],i)=>{
    const [a,b]=line[i],dx=u-a,dz=v-b;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    return Math.hypot(x-a-t*dx,z-b-t*dz)<3.5;
  }));
}
for(let i=groves.length-1;i>=0;i--)if(nearDrive(...groves[i]))groves.splice(i,1);
const fruit=randomStream(188408);
for(const [x,z,,,barn] of farms){
  if(barn)continue;
  const s=Math.sign(x-roadX(z));
  for(let j=0;j<8;j++){
    const a=x+s*(8+6*(j%4))+fruit(),b=z-13-Math.floor(j/4)*7+fruit();
    if(Math.abs(a-riverX(b))<20||Math.abs(a-roadX(b))<14||
      groves.some(([u,v])=>Math.hypot(u-a,v-b)<5))continue;
    groves.push([a,b,4.1+fruit()*2.2,j%3?'apple':'pear']);
  }
}

// Small, staggered parcels on the dry side of the flood meadow. Keep
// Kopania's lane, the telegraph and the tributary mouths in grass.
for(const [a,b,l,r] of [[4830,4880,328,371],[4940,5020,456,505],
  [5090,5190,602,666],[5198,5286,666,772],[5350,5422,815,915],
  [5500,5560,1010,1142],[5580,5660,1185,1317],[5700,5776,1340,1484],
  [5820,5900,1510,1642],[5940,6010,1656,1780]]){
  const mid=Math.round(a+(b-a)*(.36+.25*fruit()));
  lowerFields.push([a,mid,l,r,0xafa2b3],[mid+2,b,l+6,r-9,fruit()<.5?0x7799b3:0xb097cc]);
}

// Short stacks of cut billets in the woodland ride and on the valley road.
// Dimensions are shared by the walk and the rendering.
export const cordwood=[[2350,-1],[2650,1],[2950,-1],[3240,1],[4870,-1],[5060,1],
  [5310,1],[5630,-1],[5880,1]].map(([e,s])=>[roadX(-e)+s*(e<3300?10:19),-e]);

// Lisznia to the town. The 1875 survey (Zone 8, XXIX) shows a gap in
// settlement before the Lisznia suburb. Reconstruct its smaller holdings
// in groups with common headlands. The Bar crossing stays in grass.
// Each row gives the first easting, successive strip widths and the dry
// shelves on either side. Keep one set of divisions for terrain and map.
export const postFields=[];
for(const [start,widths,shelves] of [
  [6670,[32,41,29],[[1804,1890]]],
  [6820,[42,31,36],[[1910,2000]]],
  [7350,[48,34,49],[[2306,2400]]],
  [7510,[32,51,44,29],[[2390,2476],[2620,2728]]],
  [7730,[35,38,29],[[2436,2514],[2690,2772]]],
  [7880,[49,36,54],[[2478,2585],[2750,2882]]],
  [8130,[49,42,33],[[2660,2740],[2944,3048]]],
  [8310,[36,42,39],[[2784,2900],[3130,3248]]],
  [8460,[28,32,24],[[2930,3010],[3244,3348]]],
  [8630,[34,29,27],[[3110,3158]]],
  [9060,[26,24,25],[[3412,3476]]],
  [9650,[22,27,21],[[4080,4148]]],
  [9780,[22,23,19],[[3906,3954]]]
]){
  let a=start;
  for(const width of widths){
    for(const [l,r] of shelves){
      const k=(a+l)%5;
      const colour=[0xafa2b3,0x7799b3,0xb097cc,0x8596bf,0xa99ac7][k];
      const plot=[a,a+width,l+(a%11),r-(a%7),colour];
      postFields.push(plot);
      lowerFields.push(plot);
    }
    a+=width;
  }
}

// The 1881 geographical dictionary records over 2,600 morgs of arable
// land in smaller holdings within Drohobycz. Fit short runs of strips
// behind the existing Stryjska tenements, clear of the six farm tracks.
export const stryjskaFields=[];
for(const [start,n,l,r] of [
  [11168,3,4334,4435],[11264,4,4104,4180],[11328,3,4348,4448],
  [11408,3,4104,4206],[11520,3,4338,4456],[11648,3,4228,4334],
  [11728,3,3926,4026],[11824,4,4110,4232],[11952,3,3866,3964],
  [12064,3,4084,4200],[12160,3,4050,4158],[12240,4,3824,3916],
  [12400,4,3830,3910],[12512,3,3842,3918]
]){
  let a=start;
  for(let j=0;j<n;j++){
    const b=a+([16,32,16,16][j]);
    const colour=[0x7799b3,0xafa2b3,0x8596bf,0xa99ac7][(start/16+j)%4];
    const plot=[a,b,l+(j*7)%13,r-(j*5)%11,colour];
    stryjskaFields.push(plot);
    lowerFields.push(plot);
    a=b;
  }
}
export const lastField=Math.max(...lowerFields.map(([,b])=>b));
