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

// The old counting house keeps the private accounts, the survey room
// and the archives. A footpath joins its portico to the pleasure drive.
range('office',-51,-316,23,11,Math.PI);
lane(2.35,[-51,-327],[-51,-324]);

// Public wages, crop returns and the weigh house open on the outer
// cart road. The through lane turns behind the clerks' cottages.
range('rent',-45,-518,30,15,pi);
range('records',-74,-523,16,9,-pi/2);
range('coach',-19,-518,16,9,pi);
range('clerk',-76,-552,12,7);
range('clerk',-60,-552,11,7);
range('villa',-55,-485,23,14,pi);
range('pay',-31,-551,13,8);
range('clerks',-26,-569,24,10);
keep('laundry',-18,-557,7,.25);
keep('wash',-12,-551,8,3.5);
keep('cordwood',-11,-563,6,2);
keep('allotments',-24,-584,22,14);
keep('privies',-9,-573,4,2.4);
keep('screen',-77,-485,1,15);
keep('screen',-34,-485,1,15);
keep('orchard',-70,-484,4,11);
keep('orchard',-40,-484,4,11);
keep('standard',-54,-533,1,1);
keep('lime',-62,-536,2,2);
keep('lime',-51,-536,2,2);
keep('lime',-39,-536,2,2);
keep('trough',-10,-538,4,1.3);
keep('scale',-32,-531,4.2,2.8);
keep('well',-60,-531,1.8,1.8);
export const officeLane=[[0,-502],[-8,-527],[-20,-540],[-45,-540],[-45,-559]];
lane(4.6,...officeLane);
lane(2.6,[-45,-540],[-45,-526.9]);
lane(3.1,[-20,-540],[-19,-530],[-19,-524]);
lane(2.8,[-45,-540],[-65,-540],[-65,-523],[-68,-523]);
lane(1.8,[-65,-540],[-76,-546],[-76,-547]);
lane(1.8,[-65,-540],[-60,-547]);
lane(2.8,[-32,-540],[-32,-533]);
lane(3.3,[-75,-497],[-66,-495],[-55,-494],[-44,-495],[-30,-500]);
lane(2.1,[-45,-540],[-53,-546],[-60,-547]);
lane(2.7,[-31,-540],[-31,-545.5]);
lane(2.2,[-45,-560],[-12,-560],[-12,-554]);
for(const x of [-35,-29,-23,-17])lane(1.6,[x,-560],[x+Math.sign(Math.sin((x+26)*.5))*1.24,-562.5]);
lane(1.8,[-42,-560],[-42,-578],[-36,-584]);
lane(1.8,[-45,-531],[-52,-529],[-64,-529],[-65,-523]);
stop('Administrator’s villa','Dom plenipotenta','Haus des Generalbevollmächtigten',-55,-497,-55,-485,'administrator residence plenipotent');
stop('Pay and weighing office','Kasa i waga','Lohnkasse und Waage',-31,-541,-31,-551,'pay wages scale weighing');
stop('Clerks’ lodgings','Dom oficjalistów','Beamtenwohnungen',-26,-560,-26,-569,'clerks apartments');
stop('Estate registry','Archiwum dóbr','Gutsarchiv',-65,-523,-74,-523,'registry records');
stop('Estate administration','Zarząd dóbr','Gutsverwaltung',-45,-540,-45,-518,'cashier agricultural wages weigh house kancelaria folwark');
stop('Counting room','Stara Kancelarya','Altes Rentamt',-51,-319.6,-51,-314,'kancelarya ledgers private accounts survey maps archive');

// Four-family ranges on either side of a shared well. The yards keep
// their wood stacks, clothes line and two strips of kitchen plots.
for(const x of [-332,-292]) {
  range('quarters',x,-684,25,8);
  range('tenement',x,-646,25,8,pi);
  for(const z of [-684,-646]){
    const s=z===-684?1:-1;
    lane(1.6,[x-12,z+s*7],[x,z+s*7],[x+12,z+s*7]);
    lane(1.6,[x,z+s*7],[x,-665]);
    keep('allotments',x,z-s*13,23,14);
    keep('wood',x+10,z+s*9.8,3.5,1.6);
  }
}
keep('well',-320,-670,1.9,1.9);
keep('laundry',-286,-661,7,.25);
range('bunkhouse',-292,-717,19,7);
range('bunkhouse',-332,-717,17,7);
export const quartersLane=[[-302,-610],[-312,-621],[-312,-665],[-312,-721],[-302,-765]];
lane(3.75,...quartersLane);
lane(2.8,[-332,-665],[-312,-665],[-292,-665]);
lane(2.1,[-332,-711],[-312,-710],[-292,-711]);
stop('Farm labourers’ houses','Czworaki','Landarbeiterhäuser',-312,-665,-332,-684,'workers cottages czworaki lodging');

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
keep('dryer',238,-238,6.2,3.4);
lane(1.4,[241,-218],[238,-227],[238,-235.7]);
stop('Fruit drying shed','Suszarnia owoców','Obstdarre',238,-227,238,-238,'orchard pears apples');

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

// Keep existing range and door indices stable. The engine shed faces the
// branch joining the granary and smithy roads, with room to hitch a team.
range('fireDepot',-105,-565,16,9,pi);
lane(4.4,[-105,-584],[-105,-577],[-105,-572]);
keep('trough',-111,-573,4,1.3);
keep('well',-114.8,-573,1.8,1.8);
stop('Estate fire depot','Dworska szopa ogniowa','Gutsherrliches Spritzenhaus',-105,-577,-105,-565,
  'folwark fire engine pump buckets sikawka pożar straż');
stop('Manorial civil office','Przełożeństwo obszaru dworskiego','Gutsgebietsvorstehung',-45,-531,-45,-518,
  'estate administration kancelarya registratura poczekalnia skład akt petitions civil register');
stop('Revenue inspection room','Izba kontroli skarbowej','Amtszimmer der Finanzwache',-356,-1468,-368,-1468,
  'excise distillery gorzelnia straż skarbowa spirits inspection');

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
