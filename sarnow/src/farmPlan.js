// Home farm on XXIX, using the enlarged plan XXIV for the courts, beds
// and workers' plots. Dimensions in metres. Building elevations are conjectural.

// The granary, threshing court and orchard sit 40 m south of the old
// survey. The wash-house and walled garden follow the stables by 65 m.
// The outer barn and cottage row still face the labourers’ houses.
export const ranges=[
  [87,-165,18,27,'store'], [130,-182,11.6,20,'laundry'],
  [56,-278,16,56,'granary'], [88,-298,9,21,'shed'],
  [112,-257,13,29,'store'], [113,-301,14,33,'shed'], [106,-341,12,32,'store'],
  [168,-255,55,17.5,'barn'], [166,-306,55,18.5,'forge'],
  [153,-339,35,14,'store'], [187,-341,11,27,'shed'],
  [261,-164,8.5,32,'glass'], [236,-293,15,49,'barn'], [239,-339,9,31,'shed']
];
const cottages=[-210,-244,-277,-311];
for(const z of cottages) ranges.push([263,z,10.5,22,'cottage']);
export const farmBuildings=ranges.map(r=>r.slice(0,4));

// Gravel is applied to the ground mesh so it can climb through the yards.
export const farmCourts=[[74,-278,46,67],[155,-281,95,84],[158,-341,83,34]];
// The orchard on XXIV has nine rows of nine, with room round the outside.
// Break the rails at each of the two entrances on the centre walk.
export const orchardRails=[
  [148,-170,202,-170],[148,-224,202,-224],
  ...[148,202].flatMap(x=>[[x,-170,x,-195],[x,-199,x,-224]])
];
for(const [a,b,x,z] of orchardRails)
  farmBuildings.push([(a+x)/2,(b+z)/2,Math.abs(a-x)+.14,Math.abs(b-z)+.14]);
farmBuildings.push([65.55,-273,3.1,5.5],[65.55,-283,3.1,5.5],[145,-191,1.8,1.8]);

export const farmWalls=[
  [231,-65,231,-84,1.9],[231,-84,212,-84,1.9],[212,-84,212,-102,1.9],[212,-108,212,-142,1.9],
  [231,-65,238,-65,1.9],[243,-65,270,-65,1.9],
  [212,-142,238,-142,1.9],[243,-142,270,-142,1.9],
  [270,-65,270,-142,1.9]
];
export const farmBeds=[];
for(const x of [227.5,255]) for(const z of [-75,-93,-116.5,-133]) farmBeds.push(x===227.5&&z===-75?[235.5,z,7,15]:[x,z,23,15]);
// Keep a path from each cottage door to the lane between the plots.
for(const z of cottages) {
  for(const offset of [-5,5]) farmBeds.push([252,z+offset,9,4]);
  for(const offset of [-1.93,1.93]) farmBeds.push([252,z+offset,9,2.14]);
  farmBuildings.push([268.73,z+6.45,1,2.9]); // stacked firewood
}
farmBuildings.push([157,-296.22,4,.82]); // spare wheels at the smithy

// The last bend of B–B′ on XXIX starts at the fork by the orchard.
export const farmBend=[[123,-225],[126,-230],[127.5,-235],[128,-241],[128,-278]];
export const farmRoads=[
  [[[199,-105],[267,-105]],1.85], [[[226,-58],[234,-58],[240.5,-61],[240.5,-65],[240.5,-155],[246,-164],[256.2,-164]],1.85],
  [[[142,-172],[138,-175],[138,-182],[136.3,-182]],2],
  [farmBend,5],
  [[[123,-225],[103,-226],[88,-232],[81,-245],[78.5,-249],[77.3,-254],[77.3,-278]],3.7],
  [[[64.55,-278],[128,-278],[162,-278],[170,-279],[187.3,-281]],4.2],
  [[[77.3,-278],[77.3,-298],[83,-298]],2],
  [[[103,-278],[103,-287]],2], [[[128,-278],[128.2,-331],[126,-357]],4.4],
  [[[187.3,-281],[201,-282],[213,-281],[214,-337],[214,-357]],4.5],
  [[[214,-337],[202,-357]],3.6],
  [[[213.36,-301],[218,-301]],2.3], [[[218,-228],[218,-344],[234,-344]],2],
  [[[263,-228],[218,-228]],2], [[[263,-261],[218,-261]],2],
  [[[218,-319.5],[246,-319.5],[246,-295],[263,-295]],2],
  [[[246,-319.5],[246,-328],[263,-328]],2],
  ...cottages.map(z=>[[[257.14,z],[246,z]],1.35]),
  ...[[-210,-228],[-244,-261],[-277,-295]].map(([z,end])=>[[[246,z],[246,end]],1.35])
];

// Four rows west of the walk and five more closely spaced rows east.
// The two narrow ranks of pears leave light for the spreading apples.
export const fruitRows=[];
for(let i=0;i<9;i++) for(let j=0;j<9;j++)
  fruitRows.push([151+i*6,j<4?-173-6.75*j:-200-5.25*(j-4),j===5||j===7?'pear':'apple']);
farmRoads.push([[[142,-197],[143,-197],[207,-197],[213,-197]],1.85]);
export const workLots=[
  ['sort',145,-193.35,2.65,1.03],['tub',145,-192.25,.53,.53],['ladder',156.95,-191.7,1.12,1.86],
  ['ladder',193,-212.5,1.12,1.86],['bench',176,-171.1,2.26,.65],
  ['pump',176,-273.7,3.86,1.24],['rick',180,-267.15,4.3,3.1],
  ['rick',174.2,-267,4.3,3.1],['cooper',114.1,-332.4,3.15,1.2],
  ['cooper',114.1,-335,3.15,1.2]
];
for(const [,x,z,w,d] of workLots) farmBuildings.push([x,z,w,d]);
