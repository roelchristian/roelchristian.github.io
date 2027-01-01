import {holdingRoads} from './holdingRoads.js';
import {fieldTracks,fieldHay,fieldGate} from './bereznicaPlan.js';
import * as northwest from './northwestPlan.js';
import * as oak from './oakPlan.js';
import * as wolka from './wolkaPlan.js';
import * as upper from './upperPlan.js';
// Plate II fixes centres and approaches. Local reconstructions of the yards.
// Local x points south and z west. The uses, gate openings and short
// cart tracks between the surveyed roads and the yards are inferred.
export const outCentres=[
  [-789,716],[411,-620],[910,767],[909,-1560],[-385,1555],[-1352,-765],[1260,-459]
];
const names=['North-west farm','Zalesie farm','Bereźnica','Oak wood farm','Wólka Sarnowska','Upper wood farm','Long fields farm'];
// North range, east range, dwelling and south range. Retain the depth
// of the furnished twin households. Leave open ends for the cart roads.
// Final pair gives the well and trough positions on the working surface.
const farms=[
  [[-36,0,13,84],[0,-52,58,12],[13,43,45,17],[38,-5,10,63],[-19,-9],[15,8]],
  [[-39,-10,14,69],[-4,-54,64,13],[6,46,45,17],[37,-12,13,70],[-22,8],[9,-17]],
  // Slide the southern byre east along its platform to open the west cart gate.
  [[-37,8,12,62],[8,-49,66,11],[10,45,45,17],[41,-5.5,12,73],[-16,-18],[22,13]],
  [[-40,-7,12,75],[-6,-53,60,14],[-2,45,45,17],[38,-10,14,67],[-21,-14],[-8,18]],
  [[-34,-6,14,74],[4,-51,55,12],[15,41,45,17],[39,-11,11,61],[9,-20],[6,12]],
  [[-39,4,13,81],[-5,-49,51,11],[4,46,45,17],[37,4,14,63],[-15,19],[-7,-19]],
  [[-36,-4,14,85],[-2,-55,57,12],[11,44,45,17],[42,3,12,65],[-20,-18],[12,16]]
];
export const orchardTrees=[];
export const outLots=[],outCourts=[],outFences=[],outRoads=[],outViews=[];
export const ranges=[],loads=[];
const nw=[[-51,51],[-27,51],[-21,46],[-18,29],[-11,17]];
const sw=[[51,30.5],[32,30.5],[23,29],[13,20]];
const se=[[51,-41],[32,-41],[24,-37],[14,-23]];
// Keep straight approaches on both sides of the two water crossings.
const connections=[
  [nw,[-985,586],[-952,618],[-901,687],[-871,739],[-855,767]],
  [sw,[526,-449],[516,-472],[489,-509],[475,-573],[471,-588]],
  // Fork beyond the woodland bridge, before the drive turns along the inlet.
  [nw,[554,524],[564,518],[567,510],
    [563,501],[594,491],[623,495],[660,511],
    [684,525],[691,536],[691,552],[691,577],[701,621],[745,697],[774,710],
    [796,732],[824,790],[847,811]],
  [sw,[840,-1120],[865,-1205],[914,-1294],[957,-1382],[979,-1460],[978,-1501],[969,-1524]],
  [nw,[-475,1555],[-463,1582],[-449,1600]],
  [se,[-1172,-983],[-1239,-971],[-1304,-950],[-1341,-931],[-1352,-912],
    [-1352,-885],[-1352,-867],[-1330,-850],[-1313,-837],[-1301,-817]],
  [se,[1380,-471],[1347,-482],[1326,-491],[1319,-499]]
];
for(const [i,[x,z]] of outCentres.entries()) {
  const footprints=farms[i].slice(0,4);
  const [[a,,wa],[b,e,we,de],[home,g,,dg],[f,,wf]]=footprints;
  for(const [kind,[u,v,w,d]] of footprints.entries()) {
    const lot=[x+u,z+v,w,d];
    outLots.push(lot);
    ranges.push([...lot,kind,i]);
  }
  const [gate,...track]=connections[i];
  outRoads.push([[...track,...gate.map(([u,v])=>[x+u,z+v]),[x,z]],4]);
  const left=a+wa/2,right=f-wf/2,near=e+de/2,far=g-dg/2;
  outCourts.push([x+(left+right)/2,z+(near+far)/2,right-left,far-near]);
  // Irregular rows of older fruit trees beyond the domestic range.
  for(let j=0;j<5+i%3;j++) {
    const u=home-19+j*6.2+1.5*Math.sin(i+2*j);
    orchardTrees.push([x+u,z+g+16+2*Math.cos(j*1.5+i)+(i%2 && j%2?7:0),i,j]);
  }
  // Keep the view within the manoeuvring space, facing into the court.
  const [u,v]=gate.at(-1);
  outViews.push({label:names[i],x:x+u,z:z+v,yaw:Math.atan2(-u,v),pitch:.048});

  // A railed turnout behind the byre. Its opening faces the corner
  // of the court, clear of the way in from the fields.
  const p=b-we/2+3,q=b+we/2-3,t=e-de/2,end=t-10-i%4;
  for(const [a,b,c,d] of [[p,t-(i%2?5:0),p,end],[p,end,q,end],[q,end,q,t+((i%2)?0:-5)]])
    outFences.push([x+a,z+b,x+c,z+d]);
  const stock=i===2||i===3?'logs':i===4||i===5?'hay':'ricks';
  for(const [u,v,w,d,kind] of [
    [...farms[i][4],4.2,2,'well'],[...farms[i][5],2,5.5,'trough'],
    [right-11,-9-(i%3)*4,stock==='logs'?9:5.2,5.2,stock],
    [left+10,11+(i%4)*3,stock==='logs'?9:5.2,5.2,stock]
  ]) {
    outLots.push([x+u,z+v,w,d]);
    loads.push([x+u,z+v,kind,i]);
  }
}

// Attach to the surveyed lot by identity, keeping its full footprint for
// cultivation, tree exclusion and mapping. Reset on each scene build.
export const farmAccess=new Map();
export const farmTurns=[-1,0,2,1];
for(const [x,z,w,d,k] of ranges) {
  const lot=outLots.find(l=>l[0]===x && l[1]===z);
  const a=farmTurns[k]*Math.PI/2,c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a));
  const W=Math.max(w,d),D=Math.min(w,d),items=[];
  farmAccess.set(lot,{
    items,
    blocked(dx,dz,mounted) {
      const u=Math.abs(c*dx+s*dz),v=c*dz-s*dx;
      if(u>W/2+.38 || v< -D/2-.38 || v>D/2+2) return false;
      if(v<D/2+.38 && (mounted || u>W/2-.65 || v< -D/2+.65)) return true;
      const a=c*dx+s*dz;
      return items.some(([b,t,r,q])=>Math.abs(a-b)<r && Math.abs(v-t)<q);
    }
  });
}
export const rangeAccess=[...farmAccess.values()];

// Reconstructed dependencies on the Belweder side of the estate.
// The long axis follows the level shoulder. The field shelter is open
// towards the lane, with a hurdle pen on the sheltered side of the gable.
export const hillSheds=[
  {lot:[455,-568,15,8,Math.PI],kind:'cart'},
  {lot:[1308,-523,17.4,9,0],kind:'grain'},
  {lot:[969,-793,11.4,5.6,0],kind:'fold'}
];
export const hillRicks=[[703,-782,4.8,4.8],[715,-786,4.8,4.8],
  [852,-812,4.6,4.6],[1000,-728,5,5],[1184,-657,4.8,4.8]];
export const hillTracks=[
  [[[462,-589.5],[458,-586],[455,-580],[455,-572.4]],3.4],
  [[[1311,-500],[1309,-505],[1308,-511],[1308,-518]],3.5],
  [[[976,-756],[975,-765],[971,-773],[969,-780],[969,-789.6]],2.6],
  [[[708,-750],[710,-759],[709,-768],[709,-782]],2.7]
];
export const hillHedges=[
  [[385,-552],[388,-541],[403,-539],[420,-540],[436,-544],[437,-555]],
  [[1240,-405],[1242,-387],[1260,-384],[1283,-385],[1297,-391],[1299,-401]],
  [[967,-797],[957,-798],[948,-795],[946,-786],[955,-783],[960,-783]],
  [[964,-788],[965,-790.2]],
  [[687,-762],[684,-774],[680,-795],[675,-820]],
  [[858,-801],[862,-818],[871,-842],[873,-863]],
  [[1007,-727],[1014,-715],[1027,-700],[1029,-692]],
  [[1176,-663],[1173,-675],[1162,-695]]
];
outRoads.push(...hillTracks);
export const hillLots=[...hillSheds.map(s=>s.lot),...hillRicks];
outLots.push(...hillLots);
// Bereźnica. The two working bays are reached from opposite corners of
// the surveyed yard. The third stands on the dry bench before the brook.
export const bereznicaSheds=[
  {lot:[866,726,15,8,0],kind:'saw'},
  {lot:[866,834,12.6,6.6,Math.PI],kind:'press'},
  {lot:[590,474,10.8,5.8,0],kind:'fold'}
];
export const bereznicaTracks=[
  [[[910,767],[904,757],[901,743],[892,738],[881,737],[871,736],[866,734],[866,730.6]],3.4],
  [[[859,818],[863,821],[866,825],[866,830]],2.8],
  [[[594,491],[592,487],[590,482],[590,477.5]],2.7],
  [[[592,487],[601,486],[616,484],[625,485],[634,485],[642,484]],2.8],
  [[[684,525],[679,532],[675,539],[673,545],[673,552],[673,556]],1.52],
  [[[563,501],[552,503],[540,500]],1.44]
];
export const bereznicaHay=[[624,478,4.6,4.6],[634,475,4.8,4.8],[744,679,4.8,4.8]];
export const bereznicaLogs=[[853,730,8.9,5.2],[856,720,8.9,5.2],[883,729,8.9,5.2]];
export const bereznicaSeats=[[676,555,2.4,.62],[702,595,2.4,.62]];
// Paired fir-board hives on the shelf above the lake road.
export const beeStands=Array.from({length:7},(_,i)=>[498+2.82*i,492.9+.2*Math.sin(i),.84,1.36]);
export const bereznicaLots=[...beeStands,...bereznicaSheds.map(s=>s.lot),...bereznicaHay,...bereznicaLogs,...bereznicaSeats];
export const bereznicaEdges=[
  [[495,496],[494,489],[504,488],[519,489],[520,493]],
  [[579,480],[578,469],[583,462],[600,464],[603,473],[602,478]],
  [[612,470],[612,465],[629,459],[644,465],[648,478]],
  [[689,612],[692,630],[702,650],[713,659]],
  [[748,660],[758,684],[770,695],[787,702]],
  [[766,722],[776,736],[787,759],[790,776]],
  [[816,755],[827,770],[848,786],[852,797]],
  [[846,738],[844,714],[876,712],[879,717]],
  [[849,827],[849,843],[882,845],[892,838],[912,840]],
  [[918,840],[942,837],[947,826],[945,818]],
  // Leave the diagonal opening behind the dwelling clear for loaded carts.
  [[943,812],fieldGate[0][0]],
  [[949,798],fieldGate[1][0]],
  [[1040,838],[1042,852],[1045,864]],
  [[1061,826],[1076,824],[1092,819]],
  [[2169,890],[2176,902],[2184,912]],
  [[2197,924],[2208,928],[2220,935]]
];
outRoads.push(...bereznicaTracks);
outLots.push(...bereznicaLots);
export const originalRails=outFences.slice();
const firstHedge=outFences.length;
for(const line of [...hillHedges,...bereznicaEdges]) for(let i=1;i<line.length;i++) outFences.push([...line[i-1],...line[i]]);
export const slopeRails=outFences.slice(firstHedge);
for(const {lot,kind} of [...hillSheds,...bereznicaSheds,...northwest.barns]) {
  const [x,z,w,d,a]=lot,side=a?-1:1,U=w/2,V=d/2;
  // Leave the central bay free from the road to the rear sill.
  farmAccess.set(lot,{
    blocked(dx,dz,mounted) {
      const u=dx*side,v=dz*side;
      if(Math.abs(u)>U+.36 || Math.abs(v)>V+.36) return false;
      if(mounted || Math.abs(u)>U-.55 || v< -V+.55) return true;
      if(Math.abs(Math.abs(u)-w/6)<.5 && v>V-.58) return true;
      if(kind==="stable")return v<1.35;
      if(kind==="dry")return u<-.32 && v<1.18;
      if(Math.abs(u)<w/6-.48) return false;
      if(kind==='fold') return v< -V+1.65;
      if(kind==='saw') return u<0?v<2.3:v<2.85;
      if(kind==='press') return v<1.98;
      if(kind==='cart') return u<0?Math.abs(u+w/3)<1.62 && v<3.49:v<1.7;
      return v<1.9;
    }
  });
}

// Append after the original survey to keep the indices of the seven gates.
export const countryLots=[],countryTracks=[],countryRails=[];
for(const plan of [northwest,oak,wolka,upper]) {
  countryLots.push(...plan.lots);
  countryTracks.push(...plan.tracks);
  for(const line of plan.edges) for(let i=1;i<line.length;i++)
    countryRails.push([...line[i-1],...line[i]]);
}
outLots.push(...countryLots);
outRoads.push(...countryTracks,...fieldTracks,...holdingRoads);
outLots.push(...fieldHay);
outFences.push(...countryRails);
for(const [a,b] of fieldGate)outFences.push([...a,...b]);

import {courtPlots,courtLanes} from './farmCourtsPlan.js';
import {courtBlocked} from './courtFixtures.js';
import {homeBlocked} from './courtHomePlan.js';
outRoads.push(...courtLanes);
for(const b of courtPlots){
  outLots.push(b.lot);
  if(!b.open)farmAccess.set(b.lot,{
    blocked(x,z,mounted){
      const u=x*b.c+z*b.s,v=z*b.c-x*b.s;
      if(mounted&&Math.abs(u)<b.w/2+.38&&Math.abs(v)<b.d/2+.38)return true;
      return b.home?homeBlocked(b,u,v):courtBlocked(b,u,v);
    }
  });
}

// The same sill datum supports footsteps and indoor fittings. Keep the
// porches, open folds and rear gardens outside the weather enclosure.
const floorCells=new Map();
function floorPad(x,z,w,d,rise){
  const pad={x,z,w:w/2,d:d/2,rise};
  for(let i=Math.floor((x-pad.w)/32);i<=Math.floor((x+pad.w)/32);i++)
    for(let j=Math.floor((z-pad.d)/32);j<=Math.floor((z+pad.d)/32);j++){
      const key=i*2048+j;
      if(!floorCells.has(key))floorCells.set(key,[]);
      floorCells.get(key).push(pad);
    }
}
for(const [x,z,w,d] of ranges)floorPad(x,z,w,d,.085);
for(const b of courtPlots)if(!b.open)
  floorPad(b.x,b.z,b.s?b.d:b.w,b.s?b.w:b.d,b.home?.08:.085);
export function farmFloorAt(x,z){
  const pads=floorCells.get(Math.floor(x/32)*2048+Math.floor(z/32));
  if(pads)for(const pad of pads)
    if(Math.abs(x-pad.x)<=pad.w && Math.abs(z-pad.z)<=pad.d)return pad;
}
