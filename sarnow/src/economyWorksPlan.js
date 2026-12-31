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
range('spirit',-368,-1496,32,12,-pi/2);
range('boiler',-370,-1471,13,9,-pi/2);
range('feed',-340,-1465,23,9,pi);
range('cask',-342,-1519,16,8);
range('engineer',-303,-1511,13,7);
range('clerk',-285,-1506,10.6,6.8);
lane(2,[-307,-1495],[-303,-1504],[-296,-1501],[-285,-1501]);
keep('stack',-380,-1471,4,4);
keep('wash',-350,-1480,8,3.5);
keep('cooler',-382,-1496,4,6);
keep('barrels',-343,-1512,5,2);
keep('clamp',-329,-1482,5,12);
lane(4.4,[-13.5,-1480],[-36,-1488],[-78,-1493],[-142,-1479],[-194,-1474],[-256,-1484],[-307,-1495],[-334,-1496],[-356,-1496]);
lane(3.6,[-356,-1496],[-357,-1483],[-357,-1475],[-350,-1473],[-340,-1473],[-337,-1477],[-338,-1496],[-339,-1510]);
lane(2.5,[-356,-1496],[-356,-1513],[-361,-1517],[-379,-1517],[-384,-1511],[-385,-1496]);
stop('Estate distillery','Gorzelnia dworska','Gutsbrennerei',-338,-1496,-368,-1496,'potato spirit steam boiler cattle feed gorzelnia');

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
keep('dryer',99,-213,6.2,3.4);
lane(1.4,[99,-197],[99,-210.7]);
stop('Fruit drying shed','Suszarnia owoców','Obstdarre',99,-206,99,-213,'orchard pears apples');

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
range('fisher',-200,570,10,6,pi+.79);
keep('nets',-174,556,5.4,.3,.65);
keep('sled',-166,562,1.45,3,.7);
keep('fishbox',-180,548,2.65,1.24,.65);
lane(1.65,[-194.9,557.4],[-199,561],[-197.3,567.3]);
lane(1.55,[-178.6,569],[-176,564],[-170,560],[-167,558]);
stop('Lake fishery','Rybakówka','Fischerei',-176,564,-167,558,'ice harvest fishing nets');
