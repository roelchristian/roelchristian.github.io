import {barDrives} from './lowerPlan.js';
import {gateObstacles,millObstacles,millWalls,stacks} from './timberPlan.js';
// The village occupies both sides of the road. Southings increase with x,
// eastings with -z. The yard and village green share their graded benches.
import {keeperX,roadX,riverX} from './regionPlan.js';
import {districtClearance} from './districtLand.js';
import {randomStream} from './mesh.js';
export const eastViews=[
  {label:'Lisznia',slug:'lisznia',x:1810,z:-6320,yaw:-1.67,pitch:.08,aliases:'Lishnia Лішня village karczma'},
  {label:'Lisznia parish',slug:'lisznia-parish',x:1764,z:-6291,yaw:0,pitch:.265,aliases:'cerkiew belfry cemetery cmentarz Friedhof'},
  {label:'Timber yard',slug:'timber-yard',x:roadX(-8970),z:-8970,yaw:1.57,pitch:.02,aliases:'sawmill tartak drewno skład holzplatz sägewerk'},
  {label:'Lisznia school',slug:'lisznia-school',x:1670,z:-6332,yaw:1.57,pitch:.03,aliases:'szkoła Schule schoolhouse'},
  {label:'Lisznia orchards',slug:'lisznia-orchards',x:1968,z:-6311,yaw:1.72,pitch:.04,aliases:'sady Obstgärten fruit trees'},
  {label:'Drohobycz outskirts',slug:'posting-inn',x:roadX(-9600),z:-9600,yaw:-1.57,pitch:.085,aliases:'post house Drohobycz rogatka coach'}
];
// Kopania sits on a small terrace above the road to Lisznia.
// The lane reaches the courtyard between the stable and the dwelling.
export const kopaniaLane=[[roadX(-5435),-5435],[747,-5449],[723,-5464],[696,-5491],[680,-5500]];
export const sideRoads=[
  [kopaniaLane,3.35],
  [[[roadX(-6298),-6298],[1764,-6298],[1728,-6298],[1700,-6312]],4],
  [[[1764,-6291],[1764,-6298],[1764,-6310]],3],
  [[[1810,-6320],[1837.5,-6320]],5],
  [[[roadX(-6220),-6220],[1764,-6220]],4],
  [[[roadX(-9600),-9600],[3886.5,-9600]],5],
  [[[roadX(-8970),-8970],[roadX(-8970)+77,-8970]],5]
];
export const premises=[],gravesEast=[],telegraph=[],avenue=[],solids=[];
const cells=new Map(), key=(x,z)=>Math.floor(x/32)*1024+Math.floor(-z/32);
function solid(x,z,w,d,horseOnly=false){
  const b={x,z,w:w/2,d:d/2,horseOnly};
  solids.push(b);
  for(let a=Math.floor((x-w/2-1)/32);a<=Math.floor((x+w/2+1)/32);a++)
    for(let i=Math.floor((-z-d/2-1)/32);i<=Math.floor((-z+d/2+1)/32);i++){
      const k=a*1024+i;
      if(!cells.has(k)) cells.set(k,[]);
      cells.get(k).push(b);
    }
}
export function eastBlocked(x,z,mounted){
  const list=cells.get(key(x,z)),pad=mounted?.55:.28;
  if(list) for(const a of list) if((mounted||!a.horseOnly)&&Math.abs(a.x-x)<a.w+pad&&Math.abs(a.z-z)<a.d+pad)return true;
  return false;
}
function site(kind,x,z,w,d,h,face=0){
  const p={kind,x,z,w,d,h,face};
  premises.push(p);
  if(!face){solid(x,z,w,d);return;}
  solid(x,z,w,d,true);
  // Local u runs from the door to the far wall. v goes across the room.
  const church=kind==='church',depth=church?d:w,span=church?w:d;
  const at=(u,v)=>church?[x+v,z-u]:[x-face*u,z+v];
  const obstacle=(u,v,a,b)=>solid(...at(u,v),church?b:a,church?a:b);
  const walls=[],door=kind==='keeper'?1.45:kind==='forge'?4:2.4;
  function wall(u,v,a,b){walls.push([u,v,a,b]);obstacle(u,v,a,b)}
  wall(depth/2,0,.29,span);
  for(const s of [-1,1]){
    wall(0,s*span/2,depth,.29);
    wall(-depth/2,s*(span+door)/4,.29,(span-door)/2);
  }
  Object.assign(p,{depth,span,walls,at,door});
  if(church){
    obstacle(6,0,.54,span);
    for(const s of [-1,1])obstacle(0,4.55*s,9,.61);
  }else if(kind==='keeper'){
    // Shared interior furniture and yard obstacles for the plan and walker.
    for(const [,u,v,a,b] of keeperFit) obstacle(u,v,a,b);
  }else if(kind==='school'){
    for(const u of [-2.15,2.15])for(const v of [-4,-2.35,2.1,3.75,5.4])obstacle(u,v,2.62,1.18);
    obstacle(-2.2,-6.3,2.15,.94);
    obstacle(3.91,-6.68,1.24,1.24);
    obstacle(2.3,7.42,2.44,.72);
  }else if(kind==='forge'){
    obstacle(3,0,2.4,3.5);obstacle(0,2,1.3,.75);
  }else{
    for(const s of [-1,1])obstacle(-depth/2-2.21,s*2.04,.34,.34);
    for(const s of [-1,1])for(const v of [-4,4])obstacle(s*2.14,v,3.25,2.42);
    obstacle(depth/2-1.2,0,2.4,8);
  }
}
site('church',1764,-6320,10,20,6.55,1);
site('belfry',1749,-6306,5.8,5.8,5.9);
site('inn',1844,-6320,13,20,3.8,-1);
site('forge',1769,-6220,10,10,3.65,-1);
site('post',3879,-9600,15,25,4.7,1);
site('stable',3851,-9620,12,29,4.3);
site('coach',3883,-9634,26,10,4.3);
site('shop',1870,-6314,11,18,4.25);
site('shop',1793,-6225,9,13,3.55);
const random=randomStream(189503);
for(let i=0;i<6;i++)for(let j=0;j<8;j++){
  const x=1733+i*3+random()*.32,z=-6312-j*4.6+random();
  gravesEast.push([x,z]);solid(x,z,1.05,2);
}
for(let e=5220;e<9970;e+=e>5780&&e<6900?24+random()*13:e>8500?26+random()*33:110+random()*145){
  if(e>6150&&e<6400||e>8895&&e<9030||e>9490&&e<9680)continue;
  for(const s of [-1,1]){
    if(random()<(e>5800&&e<6900?.12:.36))continue;
    const z=-e+random()*6,x=roadX(z)+s*(29+random()*21);
    const suburb=e>8600,kind=suburb&&random()<.48?'shop':'cottage';
    site(kind,x,z,7+random()*3,11+random()*6,kind==='shop'?4+random()*2:2.52+random()*.61);
    if(random()<.67){
      const bx=x+s*(24+random()*15),bz=z+random()*10;
      if(s<0||![8790,8970,9380].some(v=>Math.abs(v+bz)<32))site('barn',bx,bz,9,14,3.25);
    }
  }
}
export const yards=[];
for(const e of [8790,8970,9380]){
  const x=roadX(-e)+60;
  yards.push([x,-e]);
  if(e===8970){
    premises.push({kind:'sawmill',x:x+27,z:-e,w:17,d:38,h:6.25});
    solid(x+27,-e,17,38,true);
    for(const [u,v,w,d] of gateObstacles)solid(x+u,v-e,w,d);
    for(const [u,v,w,d] of [...millWalls,...millObstacles,[4,13,3,3]])solid(x+27+u,v-e,w,d);
  }else site('mill',x+27,-e,17,38,6.25);
  for(const [u,v,w,d] of stacks)solid(x+u,v-e,w,d);
}
for(let e=5200;e<10000;e+=42){
  const z=-e,x=roadX(z)-13*Math.hypot(1,(roadX(z-1)-roadX(z+1))/2);
  if(eastBlocked(x,z,true)||sideRoads.some(([p])=>Math.abs(p[0][1]-z)<6))continue;
  telegraph.push([x,z]);solid(x,z,.234,.234);
}
for(let e=5070;e<10000;e+=6+random()*9){
  for(const s of [-1,1]){
    const z=-e+random()*3,byWater=random()<.26;
    const x=byWater?riverX(z)+s*(13+random()*11):roadX(z)+s*(16+random()**2*160);
    if(Math.abs(x-riverX(z))<10 || (e>6160&&e<6400||e>9500&&e<9670||e>8900&&e<9030)&&Math.abs(x-roadX(z))<106) continue;
    if(premises.some(b=>Math.abs(x-b.x)<b.w/2+5 && Math.abs(z-b.z)<b.d/2+5))continue;
    const h=5+random()*11,species=byWater?'willow':random()<.3?'lime':'oak';
    // Leave the bridge approaches clear without shifting later trees.
    if(districtClearance(x,z,3)||Math.abs(x-roadX(z))<9)continue;
    avenue.push([x,z,h,species]);
    solid(x,z,h*.043,h*.043);
  }
}

// Mature limes along the cemetery boundary and at the two posting yards.
export const greenTrees=[
  [1756,-6303,13],[1774,-6304,16],[1753,-6324,14],[1776,-6338,15],
  [1730,-6305,11],[1726,-6330,14],[1744,-6350,13],[1760,-6347,16],
  [1786,-6308,12],[1778,-6289,14],[1740,-6288,14],[1720,-6291,11],
  [1831,-6307,13],[1833,-6336,14],[1857,-6334,11],[1859,-6304,12],
  [3893,-9615,14],[3894,-9585,15],[3864,-9580,13],[3864,-9617,11]
];
for(const [x,z,h] of greenTrees)solid(x,z,h*.05,h*.05);
export const derricks=[[3580,-8850],[3660,-8880],[4070,-9460],[4140,-9520],[4230,-9530]];
for(const [x,z] of derricks) for(const i of [-1,1])for(const j of [-1,1])solid(x+i*3.7,z+j*3.7,.6,.6);

// Keep these lots after the other seeded premises so that adding the
// farm does not alter the established road frontages or the telegraph.
site('cottage',655,-5498,11,21,3.26);
site('barn',681,-5525,35,12,4.3);
site('stable',708,-5511,11,26,3.6);
site('barn',667,-5474,18,9,3.15);
for(const [x,z,h] of [[643,-5492,14],[656,-5522,12],[702,-5533,16],[675,-5482,13]]){
  greenTrees.push([x,z,h]);solid(x,z,h*.05,h*.05);
}
const orchard=randomStream(184729);
for(let i=0;i<3;i++)for(let j=0;j<5;j++){
  if(i===1&&j===3)continue;
  const x=687+7*i+orchard()*1.5,z=-5453+7*j+orchard()*2,h=5+orchard()*3;
  avenue.push([x,z,h,j%2?'pear':'apple']);solid(x,z,h*.038,h*.038);
}
export const kopaniaRails=[[640,-5495,.16,74],[680,-5538,80,.16],[719,-5511,.16,53],
  [671,-5458,62,.16]];
for(const rail of kopaniaRails)solid(...rail);

// Outlying households, not another ribbon of village frontage. Fixed draws
// screened against the Bar, hollows, woods, slope and cultivated strips.
// Słownik geograficzny, Podmanasterek and Radelicz, informs the preference
// for dry valley shelves. Neither the number nor the lots are surveyed.
export const firstHolding=premises.length;
export const firstTrack=sideRoads.length;
sideRoads.push(...barDrives);
const croft=randomStream(18950713);
function holding(x,z,byreSide){
  const s=Math.sign(roadX(z)-x),w=5.9+croft()*1.1;
  site('cottage',x,z,w,11.6+croft()*2.7,2.54+croft()*.31);
  if(byreSide)site('barn',x+s*(6+croft()*3),z+12*byreSide,8+croft()*2,5.2,2.35);
  const count=2+Math.floor(croft()*3);
  for(let j=0;j<count;j++){
    const u=x-s*(8+croft()*4),v=z-9+j*6+croft()*2,h=4.8+croft()*2.1;
    avenue.push([u,v,h,croft()<.35?'pear':'apple']);
    solid(u,v,h*.048,h*.048);
  }
  return [x+s*(w/2+.2),z];
}
// Keep the verge crossing, then let the track turn along the headland.
for(const [x,z,turn,bend,byre,pair] of [
  [96,-5284,-5325,19,1],
  [1918,-6092,-6139,-12,0],
  [1323,-6472,-6489,-15,1,[1344,-6449]],
  [2730,-7316,-7267,18,0],
  [3324,-8031,-8087,-31,-1,[3342,-8066]],
  [3448,-9351,-9367,13,-1]
]){
  const door=holding(x,z,byre),a=roadX(turn),dx=door[0]-a,dz=z-turn;
  const at=(t,offset=0)=>[a+t*dx,turn+t*dz+offset];
  const fork=at(.83,bend*.36);
  sideRoads.push([[[a,turn],at(.27),at(.49,bend),fork,door],byre?1.82:1.24]);
  if(pair){
    const second=holding(...pair,0);
    sideRoads.push([[fork,[second[0]-Math.sign(dx)*17,second[1]+4],second],1.23]);
  }
}

// Open the existing road-front houses onto the highway. The narrow
// approaches finish outside the door swing. Retain the telegraph poles.
export const postDrives=[];
for(const {x,z,w,kind} of premises){
  if((kind!=='shop'&&kind!=='cottage')||z>-6620||z<-9930||
    Math.abs(x-roadX(z))>52||Math.abs(x-riverX(z))<40)continue;
  const side=Math.sign(x-roadX(z)),door=x-side*(w/2+1.85);
  const turn=([6871,7694,9747].includes(Math.round(-z))&&side>0||
    Math.round(-z)===8605)?-6:5;
  const line=[[roadX(z+turn),z+turn],[door-side*9,z+turn*.28],[door,z]];
  postDrives.push([line,kind==='shop'?2.78:2.12]);
}
sideRoads.push(...postDrives);

// Reconstructed lanes on the dry shelf, with the school beside the parish
// and orchard rows climbing the opposite slope. Preserve the earlier draws.
export const firstLaneLot=premises.length,firstLane=sideRoads.length;
const schoolTurn=[1675,-6303],orchardTurn=[1906,-6260];
sideRoads.push(
  [[[1700,-6312],schoolTurn,[1670,-6332],[1673,-6351],[1686,-6362],[1712,-6369],
    [1754,-6365],[1780,-6367],[1804,-6379],[roadX(-6393),-6393]],3.6],
  [[schoolTurn,[1667,-6276],[1668,-6249],[1675,-6222],[1694,-6201],[roadX(-6194),-6194]],3.1],
  [[[roadX(-6266),-6266],[1801,-6257],[1832,-6255],[1868,-6264],orchardTurn,
    [1934,-6263],[1955,-6271],[1966,-6289],[1968,-6311],[1961,-6334],[1948,-6351],
    [1921,-6360],[1885,-6363],[1859,-6371],[roadX(-6362),-6362]],3.8],
  [[orchardTurn,[1894,-6281],[1897,-6317],[1891,-6341],[1885,-6363]],2.65]
);
sideRoads.push([[[1670,-6332],[1676,-6331.7],[1682,-6332]],2.25]);
export const villageWell=[1824,-6307];
solid(...villageWell,2.32,2.12);
solid(villageWell[0]+2.5,villageWell[1],2.5,.74);
site('school',1688,-6332,10,16,3.6,-1);
premises.at(-1).frontSign=-1;
const village=randomStream(188512);
for(const [x,z,front,byre] of [
  [1656,-6219,1,0],[1688,-6238,-1,0],[1659,-6255,1,0],[1684,-6270,-1,1],
  [1700,-6291,-1,0],[1706,-6348,1,0],[1737,-6381,1,0],[1777,-6387,-1,0],
  [1714,-6244,1,1],[1746,-6272,1,0],[1789,-6345,1,0],
  [1814,-6237,-1,0],[1839,-6240,1,1],[1827,-6280,-1,0],[1860,-6283,-1,1],
  [1879,-6235,1,0],[1917,-6227,-1,-1],[1911,-6288,-1,0],[1916,-6315,-1,-1],
  [1946,-6306,1,0],[1872,-6344,1,0],[1869,-6389,-1,0],[1899,-6388,-1,1],
  [1936,-6382,-1,0]
]){
  site('cottage',x,z,6.1+village()*2.7,11.4+village()*4.2,2.56+village()*.56);
  premises.at(-1).frontSign=front;
  if(byre){
    site('barn',x+front*6,z+byre*14,9+village()*3,6.1,2.65+village()*.52);
    premises.at(-1).frontSign=-front;
  }
}
for(const [a,b,rows,count,bias] of [
  [1980,-6329,4,8,1.7],[1956,-6251,3,5,-1.1],[1642,-6298,3,4,-.8],
  [1713,-6325,2,3,1.3],[1697,-6279,2,3,.5],[1928,-6340,2,4,-1.2]
])for(let i=0;i<rows;i++)for(let j=0;j<count;j++){
  const x=a+i*8.1+j*bias+village()*1.7,z=b+j*7.6+village()*2.1;
  if(village()<.14)continue;
  const h=4.1+village()*3.2;
  avenue.push([x,z,h,i%3===1?'pear':'apple']);
  solid(x,z,h*.045,h*.045);
}

export const villagePlots=[];
// Kitchen gardens on the flatter ends of the strips. Leave the headlands
// open. A break between rails on the house side admits a handcart.
for(const [x,z,side,w,d] of [
  [1698,-6233,-1,4.2,6],[1684,-6284,0,3.6,5],[1696,-6353,1,4.6,5.2],
  [1727,-6381,1,4,6],[1787,-6382,-1,4.8,6],[1714,-6258,0,4,5.6],
  [1736,-6267,1,4.2,5.8],[1789,-6359,0,3.6,4.6],[1814,-6223,0,4.6,6],
  [1829,-6240,1,4.2,5.4],[1837,-6275,-1,4.5,6],[1870,-6288,-1,4.4,5.6],
  [1869,-6230,1,4.6,6],[1911,-6274,0,3.6,5],[1916,-6301,0,4.5,5.5],
  [1862,-6349,1,4.2,5.2],[1879,-6384,-1,4,6],[1909,-6393,0,3.6,5.5]
]){
  villagePlots.push({kind:'bed',x,z,w,d});
  if(side)for(const s of [-1,1]){
    const a=x+side*(w/2+.81),b=z+s*(d/4+.84),length=d/2-.54;
    villagePlots.push({kind:'rail',x:a,z:b,w:.14,d:length});
    solid(a,b,.14,length);
  }
}
for(const [x,z] of [[1656,-6229],[1688,-6248],[1659,-6245],[1691,-6274],
  [1706,-6358],[1737,-6391],[1777,-6397],[1707,-6248],[1739,-6276],
  [1789,-6335],[1821,-6241],[1839,-6250],[1827,-6290],[1879,-6245],
  [1924,-6231],[1918,-6292],[1946,-6316],[1872,-6334],[1936,-6372]]){
  villagePlots.push({kind:'logs',x,z,w:2.4,d:.88});
  solid(x,z,2.4,.88);
}

// Słownik geograficzny V (1884), p.326. The 1,276 residents of the
// commune exclude Kopania's estate population and Monaster Liszniański.
// Reconstructed farmsteads, not cadastral parcels. Keep the lower branch
// on the dry shelf and reuse junctions of the orchard and Uniatycze roads.
export const barLaneStart=sideRoads.length,barLotStart=premises.length;
const lowerLane=[[2032,-6143],[2080,-6185],[2112,-6240],[2152,-6304],[2170,-6380],
  [2161,-6430],[2126,-6460],[2076,-6456],[2034,-6424],[2016,-6377],[1961,-6334]];
const meadowLane=[lowerLane[4],[2221,-6427],[2256,-6506],[2267,-6553],[2260,-6618],
  [2286,-6710],[2334,-6795],[2346,-6872],[2365,-6930],[2408,-6977]];
sideRoads.push([lowerLane,3.7],[meadowLane,3.45],
  [[lowerLane[2],[2153,-6248],[2211,-6267],[2255,-6309],[2252,-6358],meadowLane[1]],2.8],
  [[lowerLane[7],[2068,-6511],[2082,-6572],[2119,-6623],[2170,-6646],meadowLane[4]],3.1]);
eastViews.push({label:'Lisznia meadows',slug:'lisznia-meadows',x:2221,z:-6427,
  yaw:2.74,pitch:.035,aliases:'Łysznia Лішня Bar łąki Wiesen'});
const barSeed=randomStream(188006);
// Door side, byre end and yard use vary independently of the old village.
for(const [x,z,front,end,use] of [
  [2099,-6182,-1,1,2],[2123,-6221,-1,0,2],[2094,-6247,1,0,1],[2114,-6273,1,0,1],
  [2124,-6294,1,-1,2],[2152,-6268,-1,0,3],[2163,-6291,-1,0,3],[2144,-6334,1,1,3],
  [2174,-6310,-1,1,3],[2175,-6335,-1,1,3],[2187,-6362,-1,-1,2],[2147,-6389,1,-1,3],
  [2142,-6416,1,0,1],[2013,-6419,1,0,3],[2001,-6395,1,0,2],[2050,-6414,-1,1,1],
  [2031,-6370,-1,0,1],[2207,-6439,1,1,2],[2218,-6465,1,1,2],[2223,-6486,1,-1,3],
  [2242,-6434,-1,1,3],[2256,-6454,-1,-1,1],[2233,-6512,1,-1,1],[2247,-6535,1,0,2],
  [2273,-6517,-1,0,1],[2282,-6545,-1,1,2],[2242,-6582,1,1,1],[2286,-6593,-1,-1,1],
  [2247,-6647,1,-1,1],[2257,-6667,1,0,0],[2263,-6693,1,1,3],[2280,-6626,-1,0,1],
  [2288,-6646,-1,-1,2],[2298,-6672,-1,0,2],[2304,-6701,-1,1,2],[2272,-6716,1,0,3],
  [2295,-6758,1,1,2],[2306,-6783,1,1,2],[2327,-6744,-1,1,2],[2336,-6767,-1,0,2],
  [2348,-6791,-1,1,1],[2312,-6806,1,-1,3],[2322,-6832,1,-1,1],[2323,-6852,1,0,0],
  [2361,-6821,-1,-1,1],[2366,-6850,-1,0,3],[2369,-6870,-1,0,1],[2373,-6903,-1,0,3],
  [2387,-6925,-1,0,3],[2352,-6937,1,-1,3],[2422,-6976,-1,-1,2],[2240,-6273,-1,0,2],
  [2272,-6307,-1,0,3],[2234,-6321,1,1,1],[2231,-6350,1,-1,2],[2274,-6343,-1,1,1],
  [2215,-6388,1,0,2],[2269,-6364,-1,-1,3],[2247,-6409,-1,0,2],[2055,-6467,1,1,1],
  [2053,-6490,1,1,3],[2055,-6523,1,1,1],[2062,-6548,1,-1,3],[2085,-6517,-1,-1,2],
  [2101,-6562,-1,0,3],[2065,-6578,1,-1,1],[2096,-6621,1,0,2],[2066,-6074,1,-1,1],
  [2108,-6076,-1,0,3],[2027,-6123,1,-1,2],[2061,-6137,-1,0,3],
]){
  site('cottage',x,z,6.1+barSeed()*1.85,10.9+barSeed()*3,2.42+barSeed()*.6);
  Object.assign(premises.at(-1),{frontSign:front,washed:barSeed()>.29});
  if(end){
    site('barn',x-front*10,z+end*13,7+barSeed()*2,5.7,2.48+barSeed()*.62);
    premises.at(-1).frontSign=front;
  }
  const u=x-front*12;
  if(use===1){
    villagePlots.push({kind:'bed',x:u,z,w:4.7,d:7.8});
    for(const s of [-1,1]){
      const a=u-front*2.7,b=z+s*2.47;
      villagePlots.push({kind:'rail',x:a,z:b,w:.13,d:2.9});
      solid(a,b,.13,2.9);
    }
  }else if(use===2){
    for(const s of [-1,1]){
      const a=u+barSeed()*1.6-.8,b=z+s*3.4,h=4.2+barSeed()*2.3;
      avenue.push([a,b,h,s===1?'pear':'apple']);solid(a,b,h*.046,h*.046);
    }
  }else if(use===3){
    villagePlots.push({kind:'logs',x:u,z:z-3,w:2.4,d:.88});
    solid(u,z-3,2.4,.88);
    villagePlots.push({kind:'rick',x:u,z:z+1.5,w:3.4,d:3.4});
    solid(u,z+1.5,3.4,3.4);
  }
}

// Back plots on the Lisznia road, with orchard trees and stacked fuel
// giving way to smaller enclosed beds in the suburb. Reuse the village
// plot register so that rails, stores and tree trunks also block travel.
export const postPlotStart=villagePlots.length;
const gardenSeed=randomStream(188510);
for(const {kind,x,z,w} of premises){
  if(z>-6630||z<-9930||Math.abs(x-roadX(z))>52||
     (kind!=='cottage'&&kind!=='shop')||Math.abs(z+7150)<120)continue;
  const side=Math.sign(x-roadX(z)),a=x+side*(w/2+6.7);
  if(Math.abs(a-riverX(z))<34||districtClearance(a,z,9)||
    solids.some(b=>Math.abs(b.x-a)<b.w+5.6&&Math.abs(b.z-z)<b.d+7.2))continue;
  const choice=gardenSeed();
  if(kind==='shop'&&choice<.58){
    for(const dz of [-1.8,.5]){
      villagePlots.push({kind:'logs',x:a,z:z+dz,w:2.4,d:.88});
      solid(a,z+dz,2.4,.88);
    }
  }else if(kind==='cottage'&&choice<.37){
    for(const s of [-1,1]){
      const h=4.45+gardenSeed()*1.7;
      avenue.push([a,z+s*3.6,h,s<0?'apple':'pear']);
      solid(a,z+s*3.6,h*.046,h*.046);
    }
    if(z< -7300&&z> -8500){
      villagePlots.push({kind:'rick',x:a+side*4,z,w:3.4,d:3.4});
      solid(a+side*4,z,3.4,3.4);
    }
  }else{
    villagePlots.push({kind:'bed',x:a,z,w:5.3,d:8.6});
    for(const s of [-1,1]){
      const u=a+side*3.45,v=z+s*3.12;
      villagePlots.push({kind:'rail',x:u,z:v,w:.14,d:3.85});
      solid(u,v,.14,3.85);
    }
  }
}

// The verge between St Elijah's and Kopania. Append after all seeded
// holdings so the maintenance plot cannot move an existing cottage.
export const keeperFit=[
  ['partition',0,-3.45,.17,4.8],['partition',0,3.45,.17,4.8],
  ['bed',2.86,4.2,1.48,2.2],['press',1.37,5.36,1.56,.59],
  ['range',.93,-4.91,1.23,1.31],['wood',2.85,-5.24,1.6,.68],
  ['desk',-2.55,4.83,2.1,.9],['bench',-2.55,3.78,1.8,.42],
  ['rack',-2.14,-5.47,2.8,.49],['table',2.35,-2.54,1.95,1.06],
  ['stone',-8,6.2,3.1,2.15],['chips',-8,9,3.1,2.15],
  ['posts',-6,-8,4,.94],['barrow',-8,-5.7,2.25,.89],
  ['bedsoil',7,2,3,7],['bedsoil',7,-6,3,7]
];
site('keeper',keeperX,-5180,8,12,3.22,-1);
sideRoads.push([[[roadX(-5180),-5180],[keeperX-13,-5180],[keeperX-5,-5180]],3.15]);
eastViews.push({label:'Road keeper’s cottage',slug:'road-keeper',x:keeperX-11,z:-5180,
  yaw:Math.PI/2,pitch:.06,aliases:'dróżnik droznik drogomistrz Straßenwärter Strassenwaerter roadman maintenance district road gościniec Lisznia'});
