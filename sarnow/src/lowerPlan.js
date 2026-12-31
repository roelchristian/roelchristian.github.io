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
  if(z>-3300) return false;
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
