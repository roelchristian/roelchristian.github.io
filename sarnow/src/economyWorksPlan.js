// Reconstructed working dependencies, in metres south and west of the palace.
// Footprints are shared by planting, navigation, the map and every renderer.
// Only solid objects are reserved. Covered loading bays remain open.
export const worksLots=[], worksRoads=[], worksViews=[], worksNames={};
export const worksBuildings=[], worksEquipment=[];
const pi=Math.PI;
function range(kind,x,z,w,d,a=0) {
  const lot=[x,z,w,d,a];
  worksLots.push(lot); worksBuildings.push({kind,lot});
}
function keep(kind,x,z,w,d,a=0) {
  const lot=[x,z,w,d,a];
  worksLots.push(lot); worksEquipment.push({kind,lot});
}
function lane(width,...line) { worksRoads.push([line,width]); }
function stop(label,pl,de,x,z,u,v,search='') {
  worksNames[label]=[pl,de];
  worksViews.push({label,x,z,yaw:Math.atan2(u-x,z-v),pitch:.06,aliases:[pl,de,search].join(' ')});
}

// Cashier, survey and archive on the public side of the service boundary.
// The weigh house opens on the same court, independently of the cashier.
range('office',-51,-316,23,11,Math.PI);
range('records',-72,-319,12,7,-pi/2);
range('coach',-28,-317,15,7,pi/2);
range('clerk',-88,-339,12,7);
range('clerk',-107,-338,11,7);
lane(2,[-64,-334],[-76,-331],[-88,-332],[-107,-332]);
keep('scale',-35,-332,4.2,2.8);
keep('well',-63,-328,1.8,1.8);
lane(4.1,[-49.2,-373],[-48,-355],[-50,-341],[-51,-334],[-51,-324]);
lane(3.25,[-51,-334],[-64,-334],[-67,-331],[-67,-319]);
lane(3.1,[-51,-334],[-40,-334],[-33,-337],[-26,-344],[-19.4,-371.4]);
lane(2.2,[-40,-334],[-37,-324],[-33,-317]);
stop('Estate administration','Zarząd dóbr','Gutsverwaltung',-51,-343,-51,-316,'cashier surveyor accounts kancelaria');
stop('Counting room','Kancelarya dóbr','Rentamt',-51,-319.6,-51,-314,'kancelarya ledgers');

// Four-family ranges built in pairs around a shared well. Two older
// whitewashed houses face the new brick ranges across the common.
for(const x of [285,315]) {
  range('quarters',x,-309,25,8);
  range('tenement',x,-271,25,8,pi);
  for(const z of [-309,-271]){
    const s=z===-309?1:-1;
    lane(1.6,[x-12,z+s*7],[x,z+s*7],[x+12,z+s*7]);
    lane(1.6,[x,z+s*7],[x,-290]);
    keep('allotments',x,z-s*11,23,10);
    keep('wood',x+10,z+s*9.8,3.5,1.6);
  }
}
keep('well',296,-294,1.9,1.9);
keep('laundry',321,-285,7,.25);
range('bunkhouse',315,-342,19,7);
range('bunkhouse',285,-342,17,7);
lane(3.25,[263,-295],[275,-291],[285,-290],[300,-290],[315,-290],[333,-288],[353,-292],[382,-304],[411,-306],[442,-309],[455,-326]);
lane(2.5,[300,-290],[300,-336]);
lane(2.1,[285,-337],[300,-336],[315,-337]);
stop('Farm labourers’ houses','Czworaki','Landarbeiterhäuser',300,-290,285,-309,'workers cottages czworaki');

// The low terrace beside the river is reached from the Drohobycz road.
// Keep the pond margin and the meadow between the works and river open.
range('spirit',-368,-1468,32,12,-pi/2);
range('boiler',-370,-1443,13,9,-pi/2);
range('feed',-340,-1437,23,9,pi);
range('cask',-342,-1491,16,8);
range('engineer',-303,-1483,13,7);
range('clerk',-285,-1478,10.6,6.8);
lane(2,[-307,-1467],[-303,-1476],[-296,-1473],[-285,-1473]);
keep('stack',-380,-1443,4,4);
keep('wash',-350,-1452,8,3.5);
keep('cooler',-382,-1468,4,6);
keep('barrels',-346.7,-1484,5,2);
keep('clamp',-329,-1454,5,12);
lane(4.4,[-13.5,-1480],[-36,-1479],[-78,-1477],[-142,-1451],[-194,-1446],[-256,-1456],[-307,-1467],[-334,-1468],[-356,-1468]);
lane(3.6,[-356,-1468],[-357,-1455],[-357,-1447],[-350,-1445],[-340,-1445],[-337,-1449],[-338,-1468],[-339,-1482]);
lane(2.5,[-356,-1468],[-356,-1485],[-361,-1489],[-379,-1489],[-384,-1483],[-385,-1468]);
stop('Estate distillery','Gorzelnia dworska','Gutsbrennerei',-338,-1468,-368,-1468,'potato spirit steam boiler cattle feed gorzelnia');

// Clamp kiln, drying shed and moulders' bench on the eastern cart road.
range('moulding',141,-528,17,6);
range('moulder',121,-525,10.8,6);
lane(2,[140,-518],[134,-517],[121,-520]);
keep('kiln',138,-507,10,7);
keep('bricks',152,-512,5,3);
keep('bricks',146,-500,6,3);
lane(3.2,[171.9,-511.8],[163,-517],[151,-518],[140,-518],[140,-523]);
lane(2.4,[151,-518],[146,-511],[146,-505]);
stop('Seasonal brickworks','Cegielnia polowa','Feldziegelei',154,-518,139,-507,'clamp kiln');

// Small farm occupations. The press bay serves the mill, butter is
// worked beyond Wólka's existing milk shed, fruit by the home orchard.
keep('press',-458,182,5.6,3.6);
lane(1.7,[-460,191],[-458,188],[-458,184.5]);
stop('Linseed press','Olejarnia','Ölpresse',-458,188,-458,182,'oil mill flax');
range('butter',-435,1543,11.5,7);
keep('cheese',-431,1550,3.1,1.1);
lane(1.85,[-455,1566],[-456,1551],[-452,1546],[-444,1555],[-436,1554],[-435,1547]);
stop('Wólka butter room','Maślarnia w Wólce','Butterkammer in Wólka',-436,1554,-435,1543,'dairy cheese butter');
keep('dryer',143,-213,6.2,3.4);
lane(1.4,[143,-197],[143,-210.7]);
stop('Fruit drying shed','Suszarnia owoców','Obstdarre',143,-206,143,-213,'orchard pears apples');

// The forester's nursery and the two separate watch stations are set
// just inside the wood edge. The kiln and billets use an older clearing.
range('forester',-1730,-1301,16,9,pi);
range('coach',-1750,-1306,12,6,-pi/2);
keep('nursery',-1729,-1286,17,11);
keep('cordwood',-1714,-1303,8,2.4);
lane(3.3,[-1705,-1312],[-1711,-1314],[-1724,-1314],[-1730,-1310],[-1730,-1306]);
lane(2,[-1730,-1310],[-1743,-1310],[-1746,-1306]);
lane(1.5,[-1711,-1314],[-1708,-1296],[-1714,-1285],[-1720,-1285]);
stop('Forester’s house','Leśniczówka','Forsthaus',-1725,-1314,-1730,-1301,'tree nursery forest');
for(const [x,z,u,v] of [[-426,1260,-384.6,1260],[1604,544,1641,540]]) {
  range('guard',x,z,10.5,6.5,-pi/2);
  keep('cordwood',x,z+7,7,2);
  lane(2.6,[u,v],[x+18,z-2],[x+8,z]);
}
keep('charcoal',-1776,-1307,8,8);
keep('cordwood',-1773,-1316,8,2.5);
lane(2.1,[-1743,-1310],[-1745,-1317],[-1758,-1322],[-1766,-1319],[-1766,-1310],[-1771,-1307]);
stop('Charcoal burning','Mielerz','Kohlenmeiler',-1766,-1310,-1776,-1307,'charcoal guard gajówka');

// A small net loft and the fisherman's cottage stand uphill of the
// pleasure drive. Nets and the hauling sledge stay on dry ground.
range('fisher',-205,595,10,6,pi+.79);
keep('nets',-179,586,5.4,.3,.65);
keep('sled',-170,595,1.45,3,.7);
keep('fishbox',-185,579,2.65,1.24,.65);
// Approach the raised doorway along the ramp axis, from below its foot.
const fishLane=d=>[-205+Math.sin(.79)*d,595-Math.cos(.79)*d];
lane(1.65,[-197.7,582.1],fishLane(8.2),fishLane(3.8));
lane(1.55,[-183,590],[-180,590],[-176,592],[-172,594]);
stop('Lake fishery','Rybakówka','Fischerei',-180,590,-172,594,'ice harvest fishing nets');

// Kancelarya. Local +v faces the weighing court. The furniture schedule
// supplies both the cabinetmaker and the pedestrian clearance test.
export const officeFit=[
  ['bench',-3.98,3.2,.56,2.65],['bench',3.98,3.2,.56,2.65],
  ['counter',1.15,-1.42,6.9,.76],['chair',1.35,-2.46,.52,.5],
  ['desk',-1.45,-3.81,2.36,.91],['chair',-1.45,-4.62,.54,.48],
  ['files',3.42,-4.62,2.14,.76],
  ['stove',-10.32,-.32,.93,1.04],['stove',10.32,-.32,.93,1.04],
  ['safe',10.27,-4.36,1.19,1.16],['files',6.75,-4.62,2.52,.76],
  ['desk',8.98,2.35,2.43,.94],['chair',8.96,1.42,.53,.51],
  ['till',6.66,4.56,2.15,.84],
  ['chart',-8.15,2.87,3.25,1.68],['plans',-8.55,-4.5,3.9,1],
  ['desk',-6.83,-2.45,2.44,.9],['chair',-6.83,-3.34,.54,.5],
  ['post',2.18,7.44,.58,.58],['post',-2.18,7.44,.58,.58]
];
let cached;
export function officeLevels(terrain){
  if(cached?.terrain===terrain)return cached;
  const levels=[terrain(-51,-316)];
  for(const x of [-62.5,-39.5])for(const z of [-321.5,-310.5])levels.push(terrain(x,z));
  const floor=Math.max(...levels)+.26,grade=terrain(-51,-323.5);
  return cached={terrain,floor,grade,low:Math.min(...levels)-.5};
}
export function inOffice(x,z){
  return Math.abs(x+51)<11.5 && Math.abs(z+316)<5.5 ||
    Math.abs(x+51)<1.54 && z>=-323.5 && z<=-321.5;
}
export function officeFloor(x,z,terrain){
  const {floor,grade}=officeLevels(terrain);
  return floor+(grade-floor)*Math.max(0,-321.85-z)/1.65;
}
export function officeAccess(x,z,mounted){
  const u=-51-x,v=-316-z;
  if(Math.abs(u)>11.88 || v< -5.88 || v>8.1)return null;
  if(v>=5.88){
    if(Math.abs(Math.abs(u)-2.18)<.6 && Math.abs(v-7.44)<.6)return false;
    if(v<=7.5 && Math.abs(u)<1.55)return !mounted;
    return null;
  }
  if(mounted)return false;
  if(v>4.75)return Math.abs(u)<.64;
  if(Math.abs(u)>10.75 || v< -4.75)return false;
  if(Math.abs(Math.abs(u)-4.85)<.43 && Math.abs(v)>.63)return false;
  return !officeFit.some(([,a,b,w,d])=>Math.abs(a-u)<w/2+.27 && Math.abs(b-v)<d/2+.27);
}

// The portico roof extends beyond the steps. Keep precipitation active
// for the aerial survey even when the observer passes over the office.
export function officeShelter({x,z,aerial}){
  return !aerial && (inOffice(x,z) ||
    (Math.abs(x+51)<2.65 && z>=-323.81 && z<=-321.5));
}
