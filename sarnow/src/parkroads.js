import {limeWalkZ} from './towerWalkPlan.js';
import {parkOpening} from './parkPlanting.js';
import {seeSite,seePoint} from './seeWalk.js';
import {outerWalks,landingWalk,seeBankWalk,exedraWalk,highWalk,woodReturn,fruitWalk,meadowWalk,alderLink,returnSweep,ponyRide} from './parkWalks.js';
import {stableBypass,eastService,eastDrive,eastWalk,northEastDrive,northWoodDrive} from './eastPark.js';
// Plate XVI, 1 : 6,000. The 200 m bar spans 220 pixels. Coordinates
// relative to the upper left of the plan, including 75 px of west margin.
const site = ([u,v]) => [(v-565)/1.1, (953-u)/1.1];
export const parkRoads=[];

// Interpolate through the surveyed forks and abutments. Limiting each
// tangent to the shorter adjoining span keeps the bends inside the banks.
function path(width,points,curved=true,register=true) {
  const line=[];
  const distance=([u,v],[a,b])=>Math.hypot(u-a,v-b);
  const tangent=(a,b,c)=>{
    const scale=Math.min(distance(a,b),distance(b,c))/distance(a,c);
    return [(c[0]-a[0])*scale,(c[1]-a[1])*scale];
  };
  for(let i=0;i<points.length-1;i++) {
    const b=points[i],c=points[i+1],n=Math.ceil(distance(b,c)/5);
    const start=tangent(points[i-1]||b,b,c),end=tangent(b,c,points[i+2]||c);
    for(let j=0;j<n;j++) {
      const t=j/n, f=curved?t*t*(3-2*t):t;
      line.push(site(b.map((v,k)=>v+(c[k]-v)*f+
        (curved?t*(1-t)*((1-t)*start[k]-t*end[k]):0))));
    }
  }
  line.push(site(points.at(-1)));
  if(register) parkRoads.push([line,width]);
  return line;
}

// Straight sections in the direction of travel over the bridges.
function crossing(u,v,dx,dz,run=10) {
  return [-run-4,-run,0,run,run+4].map(d=>[u-1.1*d*dz,v+1.1*d*dx]);
}

// C–D–E–C on Plate XXVII, from the fork above the landing.
const plot=([x,z])=>[953-z*1.1,565+x*1.1];
import {northLawnWalk,southLawnWalk,northernCross,southernCross} from './lakeLawn.js';
const fork=plot([94,237]), landing=[635,565], beach=[635,532], north=[652,446];
export const landingJunction=site(landing);
// Centre stations shared by the circuit, pull-ins and footpaths.
const dam=plot([-435,303]),inletBridge=plot([531,595]);
const outlet=crossing(...dam,-1,0,17);
const deer=[489,872], ice=[592,708], west=[613,355];
export const lakeCircuit=path(2.45,[
  fork,landing,beach,[634,501],north,[649,425],[628,391],west,
  // Cross the new embankment straight, then round its northern shoulder.
  ...[[-261,307],[-299,301],[-341,307],[-376,312],[-396,306],[-406,303]].map(plot),
  ...outlet,...[[-465,303],[-476,312],[-480,332],[-469,357],
    [-447,382],[-418,402],[-386,420],[-350,435],[-319,444],[-293,452],[-280,472]].map(plot),
  ...[[-274,506],[-243,534],[-213,561],[-186,599],[-162,627],[-152,652]].map(plot),
  [205,397],[183,395],[165,400],[156,412],...crossing(153,441,.998,.063),

  // Keep the bridge approaches, rise above the meadow, then double
  // back behind the wooded point and descend along the willow cove.
  ...[[-87,727],[-75,728],[-68,731],[-57,734],[-44,735],[-31,739],[-22,746],[-7,750],[12,748],
    [39,735],[68,730],[96,718],[121,689],[139,653],[155,641],
    [181,644],[207,638],[231,624],[260,599],[285,580],
    [311,572],[340,569],[379,577],[410,569],[443,580],[475,596],
    [492,610],[503,619],[511,617]].map(plot),
  ...crossing(...inletBridge,.6727,-.73994,17),
  // Round the wooded headland east of the fork and follow the high bank.
  ...[[552,572],[559,550],[554,524],[540,500],[523,476],[502,462],
    [474,456],[445,450],[410,429],[378,431],[347,449],[319,435],
    [302,423],[288,422]].map(plot),
  deer,[514,841],[530,801],[541,763],[561,731],ice,plot([117,315]),plot([110,292]),plot([110,278]),
  plot([110,251]),fork
],true,false);

// The last bend above the jetty is common to the circuit and south walk.
lakeCircuit.splice(0,lakeCircuit.findIndex(([,z],i)=>i>0&&Math.abs(z-landingJunction[1])<.001)+1,
  ...southLawnWalk.slice(southLawnWalk.findIndex(([x])=>x===94)));
lakeCircuit[lakeCircuit.length-1]=lakeCircuit[0];
// Keep the enclosed shore below the lime lawn and the landings for walkers.
// Elsewhere the promenade and drive share a single formation, including
// the three surveyed crossings. Register each strip only once for the map,
// planting clearances, the ground texture and the route planner.
const indexAt=point=>{
  const [x,z]=site(point);
  return lakeCircuit.findIndex(([u,v])=>u===x&&v===z);
};
const a=indexAt(west),b=indexAt(ice);
export const lakePromenade=[...lakeCircuit.slice(b,-1),...lakeCircuit.slice(0,a+1)];
parkRoads.push([lakePromenade,2.45]);

// The inland arc follows the shoulder, above the bathing place. Extra
// end stations retain the incoming tangent on the common gravel.
const northJoin=plot([-162,281]),southJoin=plot([110,278]);
export const inlandArc=path(3.8,[
  ice,plot([117,315]),plot([110,292]),southJoin,...[[110,251],[98,228],southernCross,[60,222],[30,222],[2,222],
    [-42,222],[-68,222],northernCross,[-91,225],[-107,245],[-124,264],[-147,275]].map(plot),
  northJoin,plot([-173,295]),plot([-183,305]),west
],true,false);
// Keep the exact chord of the drive while sharing a survey station with
// the allée. The carriage waits beyond the crossing, facing the grotto.
const crossingIndex=inlandArc.findIndex(([x])=>x<0);
const [sx,sz]=inlandArc[crossingIndex-1],[nx,nz]=inlandArc[crossingIndex];
export const lakeCrossing=[0,sz+(nz-sz)*sx/(sx-nx)];
inlandArc.splice(crossingIndex,0,lakeCrossing);
export const lakeHalt=inlandArc.find(([x])=>x< -13);
export const southCrossing=southernCross;
for(const crossing of [northernCross,southernCross]){
  const i=inlandArc.findIndex(([x])=>Math.abs(x-crossing[0])<.001);
  inlandArc[i]=crossing;
}
export const pleasureCircuit=[...lakeCircuit.slice(a,b),...inlandArc];
parkRoads.push([pleasureCircuit,3.8]);

// The north drive continues from the nursery at the edge of the lime lawn.
export {seeSite,seePoint};
const seeHead=[-159.4,129.55];
const yardHead=[196,-184];
export const northDrive=path(3.8,[
  ...[seeHead,[-164,134],[-174,135],[-197,139],[-219,157],[-224,178],
    [-214,203],[-191,234],[-173,252],[-159,267]].map(plot),northJoin
]);
export const southDrive=path(3.8,[
  // Skirt the orchard and enter the park at the corner of the potager.
  ...[yardHead,[200,-165],[207,-155],[207,-105],
    [208,-88],[212,-76],[218,-68],[226,-58],
    [239,-39],[266,-26],[298,-15],[327,2],[343,24],[347,53],[345,88],
    [332,114],[305,133],[275,141],[239,147],[217,157],[186,165],
    [176,176],[179,191],[184,210],[181,236],[171,258],[155,265],[133,259],[119,260],[112,268]].map(plot),southJoin
]);
northDrive[0]=seeHead;
southDrive[0]=yardHead;
// Bring the passengers to the foot of each stair without crossing the promenades.
// The halt and footpath share one drive station, including the route graph.
export const northTerraceHalt=inlandArc.find(([x])=>Math.abs(x+147)<.01);
export const southTerraceHalt=southDrive.find(([x])=>Math.abs(x-155)<.01);
export const terraceLinks=[
  path(2.35,[[-156.5,257.4],[-152,265],northTerraceHalt].map(plot)),
  path(2.35,[[156.5,257.4],[156.5,264],southTerraceHalt].map(plot))
];
export const pleasureRoads=new Set([pleasureCircuit,northDrive,southDrive]);

// Stop clear of the through drive, with room for a second equipage.
import {brookWalks} from './erlenBrookPlan.js';
const inlet=indexAt([153,441]);
const station=i=>pleasureCircuit[inlet-a+i];
const drivePoint=(x,z)=>lakeCircuit[indexAt(plot([x,z]))];
export const erlenHalt=[-82.5,734];
export const erlenSweep=[station(4),[-95.8,728.78],[-92.6,730.29],[-89.6,732.08],[-86.2,733.55],
  erlenHalt,[-79.3,733.57],[-76,732.14],[-72.6,731.06],drivePoint(-68,731)];
export const loggiaWalk=[erlenHalt,[-83,731.5],[-85,729.8],station(7),[-88,724.2],[-91.5,721],[-93,718],[-93,716.85]];
pleasureRoads.add(erlenSweep);
parkRoads.push([erlenSweep,5.2],[loggiaWalk,1.85],
  [[station(6),[-93,723],[-93,718]],1.62],
  [[[-93,718],[-97,722],[-99,721.5],[-101.8,721],[-102,719]],1.44],
  ...brookWalks.map(line=>[line,1.35]));

// The house has a separate pull-in below the through drive. The team
// stands parallel to the porch, well clear of both pedestrian approaches.
export const guestHalt=seePoint(0,-17.5);
export const guestSweep=path(4.5,[
  station(6),[-86,724.6],[-78,720.1],[-73.5,718.8],seePoint(6,-17.5),
  guestHalt,seePoint(-9,-17.5),seePoint(-20,-17.5),[-39,734.5],drivePoint(-31,739)
].map(plot),true,false);
guestSweep[0]=station(6);
guestSweep[guestSweep.length-1]=drivePoint(-31,739);
pleasureRoads.add(guestSweep);
parkRoads.push([guestSweep,4.5]);

// West of the meadow the coach can draw off the circuit. Both
// mouths share exact stations with the main road and the riding guide.
export const prospectHalt=[-7,757];
export const prospectSweep=path(5.2,[drivePoint(-31,739),[-26,745],[-21,751],
  [-15,755],prospectHalt,[1,756],[7,752],drivePoint(12,748)].map(plot),true,false);
pleasureRoads.add(prospectSweep);
parkRoads.push([prospectSweep,5.2]);
path(2,[prospectHalt,[-7,750],[-7,725],[-7,722]].map(plot),false);

// Short grass-side passing places on the open reaches. The overlap is
// confined to the same surface. No new centreline enters route finding.
// A short widening lets the family alight away from the crossing without
// adding another routable road on top of the existing surveyed drive.
const haltIndex=inlandArc.indexOf(lakeHalt);
const lakeBay=inlandArc.slice(haltIndex-1,haltIndex+2);
export const passingBays=new Set([lakeBay]);
parkRoads.push([lakeBay,5.6]);
for(const point of [plot([-418,402]),plot([-162,627]),plot([121,689]),plot([502,462])]) {
  const i=indexAt(point);
  const bay=lakeCircuit.slice(i-3,i+4);
  passingBays.add(bay);
  parkRoads.push([bay,5.6]);
}

// Overlapping strips widen the rolled stone gently before each bridge.
// Keep the graph on the through line, even where the pair can draw aside.
for(const centre of [dam,[153,441],inletBridge]) {
  const i=indexAt(centre);
  for(const side of [-1,1]) {
    const arm=Array.from({length:16},(_,k)=>lakeCircuit[i+side*k]);
    for(const [start,end,width] of [[4,14,4.22],[5,12,4.68],[6,11,5.14],[7,10,5.65]]) {
      const bay=arm.slice(start,end);
      passingBays.add(bay);
      parkRoads.push([bay,width]);
    }
  }
}

// From the existing Plate XVIII paths to the landing, grotto and lake house.
const turn=[705,473], grove=plot([-185,192]), bend=[683,312];
// Gravel returns only on the approach to the landing.
export const southFork=southLawnWalk[0],southWalk=southLawnWalk;
export const lakeAxis=[landingJunction,[0,303],[0,312]];
export const grottoWalk=northLawnWalk;
path(2.15,[north,[677,444],[691,453],turn,plot(northernCross)]);
path(1.65,[plot([-45,257]),plot([-31,260]),plot([-27,264.15]),plot([-30,289.1])]);
const groveWalk=path(1.95,[[604,364],west,[656,320],bend,[719,317],[756,336]]);
path(1.8,[landing,[633,565],[609.8,565]],false);
path(1.85,[beach,[631,541]],false);

// Deer walk, ice walk, summer-house and the walled kitchen gardens.
const deerFork=[758,875], south=[731,779];
path(2.3,[deer,[558,905],[617,921],[683,911],deerFork,...[
  [305,151],[325,129],[330,limeWalkZ]].map(plot)]);
// A handcart passes round the end of the yard wall and turns under the gallery.
export const iceCart=path(1.8,[[162.5,111],[156,110],[152,102],[151,84],[152,62],
  [149,46],[142,30],[137,9],[132,-9],[127,-22],[124,-26],[119,-26],[116.4,-29.5],
  [116.4,-35],[116.4,-49],[116.4,-59.5],[115,-62.5],[111,-65],[107,-65],[105.125,-64.7],[105.125,-62.4]].map(plot));
// The garden bank drops abruptly across the walk. Interpolate the bed
// between surveyed levels, fading into the old bank beyond the shoulders.
// Index the monotone part by metre so terrain queries need no path scan.
const section=new Float64Array(130);
for(let z=0,i=0;z<=129;z++){
  const at=111-z;
  while(i+1<iceCart.length && iceCart[i+1][1]>at)i++;
  const [x0,z0]=iceCart[i],[x1,z1]=iceCart[i+1];
  section[z]=x0+(x1-x0)*(at-z0)/(z1-z0);
}
export function cartBed(x,z,h){
  if(x<119||x>168||z<=-18||z>=115)return h;
  const i=Math.floor(Math.min(z,110)),j=111-i;
  const delta=Math.abs(x-(section[j]+(section[j-1]-section[j])*(Math.min(z,111)-i)));
  if(delta>=8)return h;
  const target=z>70?20.96-.004*(z-70):z>53?20.96:
    z>4?20.96+.044*(53-z):23.116+.017*(4-z);
  const fade=Math.max(0,(delta-2)/6,(z-110)/5,(-10-z)/8);
  return h+(target-h)*(1-fade*fade*(3-2*fade));
}
const iceWalk=path(2,[ice,[620,778],[647,814],[674,818],[704,803],south,plot([117.1,138])]);
const deerLink=path(1.85,[[732,756],south,[736,829],[744,857],deerFork]);

// Lower park and mill walks.
// Keep a gravel approach to the lodge and its lake-facing rose gate.
path(1.8,[[-299,301],[-301,311],[-299,327],[-300,337],[-304,341],[-312,341],[-312,335]].map(plot));
const drive=[1173,257], bank=[831,249], lane=[697,178], mill=[633,77];
export const millJunction=site(lane);
export const lowerWalk=path(2.4,[grove,plot([-191,185]),plot([-202,177]),
  [774,294],bank,...[[-316,107],[-330,limeWalkZ],[-334,62],[-340,28],[-332,-15],
    [-315,-47],[-295,-82],[-292,-110],[-291,-155],[-286,-177]].map(plot),drive]);
// Each bank has a dry descent from the dam. Cross the tail channel on
// the mill cart bridge instead of retaining bridges over the former bed.
export const leatWalk=path(2,[outlet[0],...[
  [-400,283],[-391,264],[-372,244]].map(plot),lane,[742,197],bank]);
export const millWalk=path(2,[outlet.at(-1),...[
  [-458,290],[-452,283]].map(plot),mill]);
// Mill carts join the north drive before the tower walk. Passengers
// use the inland arc and the footpath above the grotto instead.
const millTurn=northDrive.find(([x])=>Math.abs(x+191)<.01);
const millFoot=inlandArc.find(([x])=>Math.abs(x+91)<.01);
export const millLink=path(1.8,[turn,...[[-84,218],[-88,215],[-95,215],[-97,220],millFoot].map(plot)],false);
export const millRoad=path(4.4,[plot(millTurn),plot([-203.8,236.3]),bend,[672,266],[676,219],lane,[724,155],
  [788,127],[819,99],[867,107],
  // Follow the cottage lane to the village fork outside the principal gate.
  // Retain its washing yard entrances and the shed walk as exact stations.
  ...[[-423,62],[-433,39],[-451,27],[-477,31],[-497,16],[-503,6],
    [-509,-10],[-512,-20],[-514,-27],[-515,-46]].map(plot)]);
// Climb obliquely along the wooded shoulder beyond the mill. The first
// station is common to the timber road on II.
export const timberApproach=path(5.4,[[76,225],[154,205],[239,193],
  ...[[-364,602],[-405,563],[-457,537],[-488,500],[-495,450],
    [-482,405],[-496,369],[-499,339],[-490,317],[-476,312],
    [-465,300],[-455,283]].map(plot),mill,[645,22]]);
path(4.4,[mill,...crossing(673,78,0,-1),[712,78],[739,77],[750,76],[777,77],[799,88],[819,99]],false);
// Leave the public lane above the bend. Teams return by a separate
// sweep clear of the sack hoist and the pedestrian bridge.
export const millCourt=path(4.6,[[819,99],...[
  [-430,112],[-442,107],[-453,105],[-461,99],[-474,97],[-481,101],
  [-482,112],[-478,117],[-466,118],[-458,114],[-453,105]
].map(plot)]);

// Avenue through the gate lodges and the eastern service yards.
const split=plot([-96,-185]), stable=plot([54,-255]), farm=plot(yardHead);
const seeFork=[1161,432];
export const seeTurn=site(seeFork),serviceTurn=site(split);
export const limeDrive=path(6,[[995,22],[992,65],[1004,99],[1042,143],[1110,193],drive,[1215,300],
  [1225,337],[1217,375],[1187,409],seeFork,split]);
// Align the last straight with the centre of the clock and the arch.
// The fork at 54 m lets carts turn west before the gravel apron.
export function stableLane() {
  parkRoads.push([stableBypass,5]);
  return stableBypass;
}
export const orchardLink=path(4.4,[stable,...[[60,-235],[61,-206],[74,-188],[99,-182],
  [129,-183],[158,-188],[181,-184]].map(plot),farm]);
export const orchardRoad=path(5.6,[stable,...[[94,-255],[104,-255],[122,-255],[145,-255]].map(plot)],false);
export const stableHalt=orchardRoad.at(-1);
export const rearGate=path(4,[[145,-255],[153,-243],[161,-237],[170,-237],[189,-237],[196,-237]].map(plot));
path(4,[[145,-255],[153,-269],[161,-275],[170,-275],[189,-275],[196,-275]].map(plot));
export const householdLane=path(4,[[129,-183],[126,-169],[121,-157],[114,-154]].map(plot));
// Finish the return on the stable approach and the head of the avenue.
// Narrow strips are never added to the driving graph.
pleasureRoads.add(returnSweep);
parkRoads.push([returnSweep,4.7],[highWalk,1.85],[woodReturn,1.6],
  [fruitWalk,1.65],[meadowWalk,1.65],[alderLink,2.3],[landingWalk,1.78],[seeBankWalk,1.5],[exedraWalk,1.7],[ponyRide,2.4]);
export const farmLane=eastService;
pleasureRoads.add(eastDrive);
pleasureRoads.add(northEastDrive);
pleasureRoads.add(northWoodDrive);
parkRoads.push([northEastDrive,4.2],[northWoodDrive,4]);
parkRoads.push([eastDrive,4.8],[eastWalk,1.85],[farmLane,4.2]);
// Round the north end of the cottages, preserving the bridleway and stair junctions.
export const southLane=path(4.2,[farm,...[[203,-174],[222,-171],[239,-178],[253,-186],[269,-185]].map(plot),
  [1131,879],[1126,900],[1145,920],[1229.78947,999.21052],[1262,1030]]);


// Short gravel spurs at both open ends of the summer-house.
const summerWalk=path(1.65,[plot([117.1,138]),plot([140,138]),plot([155,167]),plot([155,211]),[706,678],plot([110,251])]);

// Keep links across water and between walks at intermediate map scales.
export const throughWalks=new Set([southWalk,highWalk,woodReturn,fruitWalk,meadowWalk,alderLink,landingWalk,seeBankWalk,exedraWalk,ponyRide,lakePromenade,millLink,leatWalk,millWalk,groveWalk,grottoWalk,iceCart,iceWalk,deerLink,summerWalk]);
for(const [line,width] of outerWalks){
  parkRoads.push([line,width]);
  throughWalks.add(line);
}

// Smaller walks on the lake side of the drive. Anchor both ends to
// the surveyed circuit so that walkers can rejoin it at each fork.
function bankWalk(start,points,end,width) {
  const nearest=([x,z])=>lakeCircuit.reduce((a,b)=>
    Math.hypot(x-b[0],z-b[1])<Math.hypot(x-a[0],z-a[1])?b:a);
  const a=nearest(start),b=nearest(end);
  const walk=path(width,[a,...points,b].map(plot));
  walk[0]=a;
  walk[walk.length-1]=b;
  return walk;
}
export const woodlandPromenades=[
  bankWalk([-274,506],[[-253,517],[-230,530],[-213,548],[-196,572],
    [-183,590],[-165,608],[-153,624]],[-152,652],1.45),
  bankWalk([-31,739],[[-24,732],[-16,727],[-7,725],[2,725],[10,719],
    [26,697],[43,688],[63,690],[80,685],[92,687],[105,679],[121,660]], [139,653],1.6),
  bankWalk([155,641],[[167,634],[178,633],[190,633],[203,629],[219,619],
    [239,605],[256,576],[270,564],[291,559]],[311,572],1.45),
  bankWalk([-469,357],[[-444,368],[-423,382],[-400,400],[-379,412],
    [-350,422],[-319,431],[-300,440]],[-293,452],1.55),
  bankWalk([559,550],[[537,542],[517,517],[491,501],[484,486],[472,474],
    [441,462],[420,448],[395,443]], [378,431],1.65)
];
for(const walk of woodlandPromenades.slice(3))throughWalks.add(walk);
path(1.55,[[190,633],[190,627.75]].map(plot),false);

// A seated eye on the west bank looks down the existing lawn opening.
// Protect the centre and keep the two old files of limes on its edges.
export function clearVista(x,z) {
  if(parkOpening(x,z))return true;
  // The woodland bridge seat has its own narrow gravel spur outside
  // the road register. Leave the bend and the last two metres clear.
  if(x>=508 && x<=538 && Math.abs(z-595)<2+.36*(x-508))return true;
  if(z>592 && z<621 && Math.abs(x-508+.21*(z-595))<3.2)return true;
  if(z>286 && z<305 && Math.abs(x+448)<4)return true;
  if(z>645 && z<930 && x> -265 && x< -40) {
    if(z<742 && x> -104 && x< -64) return true;
    for(const line of brookWalks)for(const [a,b] of line)
      if(Math.abs(x-a)<4 && Math.abs(z-b)<4)return true;
  }
  // Keep the house, its two approaches and its view over the water open.
  if(z>655 && z<742 && x> -94 && x< -18) {
    const a=x-seeSite.x,b=z-seeSite.z,c=Math.cos(seeSite.angle),s=Math.sin(seeSite.angle);
    const u=Math.abs(a*c+b*s),v=b*c-a*s;
    if((u<34 && v> -24 && v<22) || (u<10 && v>18))return true;
  }
  // Reserve the lime lawn and the island prospect from the east bank.
  if(x< -93 && x> -182 && z>88 && z<221) return true;
  if(z>205 && z<345 && Math.abs(x+139-(z-176)*41/254.5)<18) return true;
  if(z<95 || z>762) return false;
  if(z>652 && Math.abs(x+6+4*Math.sin(z*.09))<39+4*Math.cos(z*.11))return true;
  if(Math.abs(x+7*z/720)<(z>600?8:6))return true;
  if(z>340)return false;
  // Two oblique gaps either side of the fountain and the view between
  // the lawn clumps from the west windows of the north corner suite.
  return Math.abs(Math.abs(x)-4.65-.026*(z-8.15))<4.75 ||
    Math.abs(x+39.21+.052*z)<5.7;
}

// Short gravel bays meet the paths at surveyed vertices. Keep the central
// axis open for the skiff and the boat shed clear of the planted returns.
function recess(x,z,end,width){
  const d=([a,b])=>(a-x)**2+(b-z)**2;
  const junction=lakeFoot.reduce((a,b)=>d(a)<d(b)?a:b);
  parkRoads.push([[junction,end],width]);
}

// Assemble the three circuits once, after the surveyed bridge and path junctions.
import {makeLakeFoot} from './lakeFoot.js';
import {makeLakeRide} from './lakeRide.js';
import {makeLakeCoach} from './lakeCoach.js';
export const lakeFoot=makeLakeFoot({lakeCircuit,woodlandPromenades,parkRoads,throughWalks});
export const lakeRide=makeLakeRide({lakeCircuit,parkRoads,throughWalks,southDrive,northDrive,orchardLink,lowerWalk});
export const lakeCoach=makeLakeCoach({lakeCircuit,pleasureCircuit,parkRoads,pleasureRoads,northDrive,southDrive,guestSweep,erlenSweep,prospectSweep});

recess(-133,296,[-134.5,292],3.8);
recess(-391,329,[-387,325],4.6);
recess(-248,521,[-255.6,528.4],1.5);
recess(180,633,[178,636],1.65);
recess(411,445,[412,440],1.7);
recess(231,426,[229,424],1.65);
const front=lakeFoot.findIndex(([x,z])=>x===0&&z===303);
export const shoreCourt=[...lakeFoot.slice(-front-7,-front-1),...lakeFoot.slice(front,front+8)];
parkRoads.push([shoreCourt,6.2]);
import {inletPaths} from './inletWalk.js';
for(const [line,width] of inletPaths){
  parkRoads.push([line,width]);
  throughWalks.add(line);
}
// Garden rounds meet the exact nodes used by the walking graph. The
// service gate of the dairy opens uphill, away from the verandah.
import {lawnWalk,pastureWalk} from './parkWalks.js';
import {southernPromenade,woodlandWalk} from './hillPlan.js';
const closest=(line,x,z)=>line.reduce((a,b)=>
  Math.hypot(a[0]-x,a[1]-z)<Math.hypot(b[0]-x,b[1]-z)?a:b);
export const gardenRounds=[];
function promenade(w,...stations){
  const line=path(w,stations.map(plot));
  line[0]=stations[0];line[line.length-1]=stations.at(-1);
  throughWalks.add(line);
  gardenRounds.push(line);
  return line;
}
promenade(1.65,closest(lawnWalk,133,-32),[143,-27],[145,-12],[153,-8],closest(lawnWalk,163,-7));
promenade(1.55,[149,26],[149,14],[153,-8]);
promenade(2.1,closest(southDrive,239,147),[234,161],[221,174],[221,199],[220,224],[224,242],[246,242],[271,241],[276,220],[262,203],[244,191],closest(deerLink,239,193));
promenade(1.7,[224,242],[219,255],[229,278],[253,280],[274,277],[275,257],[271,241]);
promenade(1.7,[219,255],[236,255],[246,255],[275,257]);
promenade(1.55,closest(iceWalk,230,254),[236,255]);
promenade(1.65,closest(pastureWalk,394,137),[396,145],[399,147],[404,145],[410,149],[412,164],closest(pastureWalk,406,185));
promenade(1.4,closest(pastureWalk,388,110),[397,101],[406,107],[417,126],[417,142],[410,149]);
export const contourRound=promenade(2.05,closest(southernPromenade,402,-11),
 [415,4],[430,21],[447,27],[461,17],[461,-6],[450,-16],[442,-36],[455,-49],[462,-56],closest(woodlandWalk,459,-88));
promenade(1.55,closest(lakeCircuit,207,638),[231,639],[237,645],[224,652],[205,658],[183,662],[165,654],[167,648],closest(lakeCircuit,181,644));
promenade(1.7,exedraWalk[7],[-18,711],[-21,703],[-27,695],[-38,686],landingWalk[1]);
promenade(1.5,[-21,703],[-11,695],[5,690],[18,694],closest(woodlandPromenades[1],26,697));
promenade(1.65,closest(woodReturn,127,765),[107,778],[87,797],[94,806],[121,804],[151,808],closest(highWalk,161,830));
// Follow the north bank to an alighting point below the grotto. The
// wheel tracks return to the through road short of the tower steps.
export const hallSweep=path(3.9,[[-91,225],[-94,241],[-85,255],[-81,268],[-85,275],
  [-96,276],[-113,269],[-124,264]].map(plot));
pleasureRoads.add(hallSweep);
export const hallHalt=closest(hallSweep,-85,275);
promenade(1.95,hallHalt,closest(grottoWalk,-75,273),closest(lakePromenade,-74,285));

import {makeNorthTrails} from './northTrails.js';
export const {northernTrails,northRounds}=makeNorthTrails({lowerWalk,leatWalk,millRoad});
for(const [line,width] of northernTrails){
  parkRoads.push([line,width]);
  throughWalks.add(line);
}

import {westRoads,westCoach,westLane,westRide,westWalks} from './westRoutes.js';
import {grassPaths} from './parkWalks.js';
export {westCoach,westLane,westRide,westWalks};
parkRoads.push(...westRoads);
grassPaths.add(westRide);
grassPaths.add(westWalks[4]);
for(const line of [westCoach,westLane])pleasureRoads.add(line);
for(const line of [westRide,...westWalks])throughWalks.add(line);
