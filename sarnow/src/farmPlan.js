// Home farm on XXIX, using the enlarged plan XXIV for the courts, beds
// and workers' plots. Dimensions in metres. Building elevations are conjectural.

// The stable and coach ranges already belong to the upper court.
export const ranges=[
  [22,-165,18,27,'store'], [65,-182,11.6,20,'laundry'],
  [16,-278,16,56,'granary'], [48,-298,9,21,'shed'],
  [72,-257,13,29,'store'], [73,-301,14,33,'shed'], [66,-341,12,32,'store'],
  [128,-255,55,17.5,'barn'], [126,-306,55,18.5,'forge'],
  [113,-339,35,14,'store'], [147,-341,11,27,'shed'],
  [196,-164,8.5,32,'glass'], [236,-293,15,49,'barn'], [239,-339,9,31,'shed']
];
const cottages=[-210,-244,-277,-311];
for(const z of cottages) ranges.push([263,z,10.5,22,'cottage']);
export const farmBuildings=ranges.map(r=>r.slice(0,4));

// Gravel is applied to the ground mesh so it can climb through the yards.
export const farmCourts=[[34,-278,46,67],[115,-281,95,84],[118,-341,83,34]];
// The orchard on XXIV has nine rows of nine, with room round the outside.
// Break the rails at each of the two entrances on the centre walk.
export const orchardRails=[
  [108,-170,162,-170],[108,-224,162,-224],
  ...[108,162].flatMap(x=>[[x,-170,x,-195],[x,-199,x,-224]])
];
for(const [a,b,x,z] of orchardRails)
  farmBuildings.push([(a+x)/2,(b+z)/2,Math.abs(a-x)+.14,Math.abs(b-z)+.14]);
farmBuildings.push([25.55,-273,3.1,5.5],[25.55,-283,3.1,5.5],[105,-191,1.8,1.8]);

export const farmWalls=[
  [166,-65,166,-84,1.9],[166,-84,147,-84,1.9],[147,-84,147,-102,1.9],[147,-108,147,-142,1.9],
  [166,-65,173,-65,1.9],[178,-65,205,-65,1.9],
  [147,-142,173,-142,1.9],[178,-142,205,-142,1.9],
  [205,-65,205,-142,1.9]
];
export const farmBeds=[];
for(const x of [162.5,190]) for(const z of [-75,-93,-116.5,-133]) farmBeds.push(x===162.5&&z===-75?[170.5,z,7,15]:[x,z,23,15]);
// Keep a path from each cottage door to the lane between the plots.
for(const z of cottages) {
  for(const offset of [-5,5]) farmBeds.push([252,z+offset,9,4]);
  for(const offset of [-1.93,1.93]) farmBeds.push([252,z+offset,9,2.14]);
  farmBuildings.push([268.73,z+6.45,1,2.9]); // stacked firewood
}
farmBuildings.push([117,-296.22,4,.82]); // spare wheels at the smithy

// The last bend of B–B′ on XXIX starts at the fork by the orchard.
export const farmBend=[[58,-225],[81,-230],[84,-231],[86,-233],[87.3,-236],[88,-241],[88,-278]];
export const farmRoads=[
  [[[134,-105],[202,-105]],1.85], [[[175.5,-65],[175.5,-155]],1.85],
  [[[73,-166],[73,-179],[71.3,-179]],2],
  [farmBend,5],
  [[[58,-225],[41,-245],[38.5,-249],[37.3,-254],[37.3,-278]],3.7],
  [[[24.55,-278],[88,-278],[122,-278],[130,-279],[147.3,-281]],4.2],
  [[[37.3,-278],[37.3,-298],[43,-298]],2],
  [[[63,-278],[63,-287]],2], [[[88,-278],[88.2,-331],[86,-357]],4.4],
  [[[147.3,-281],[170,-284],[196.4,-281],[191,-337],[189,-357]],4.5],
  [[[191,-337],[162,-357]],3.6],
  [[[194.4,-301],[218,-301]],2.3], [[[218,-228],[218,-344],[234,-344]],2],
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
  fruitRows.push([111+i*6,j<4?-173-6.75*j:-200-5.25*(j-4),j===5||j===7?'pear':'apple']);
farmRoads.push([[[72.5,-193],[78,-195.8],[86,-197],[167,-197],[177,-197.4],[185.3,-197.8]],1.85]);
export const workLots=[
  ['sort',105,-193.35,2.65,1.03],['tub',105,-192.25,.53,.53],['ladder',116.95,-191.7,1.12,1.86],
  ['ladder',153,-212.5,1.12,1.86],['bench',136,-171.1,2.26,.65],
  ['pump',136,-273.7,3.86,1.24],['rick',140,-267.15,4.3,3.1],
  ['rick',134.2,-267,4.3,3.1],['cooper',74.1,-332.4,3.15,1.2],
  ['cooper',74.1,-335,3.15,1.2]
];
for(const [,x,z,w,d] of workLots) farmBuildings.push([x,z,w,d]);
