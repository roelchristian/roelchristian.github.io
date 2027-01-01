// Metres south and west of the palace. Keep the order of each kind
// stable for doors, fittings, saved room positions and room links.
// The annexe and the two ranges enclosing the household courtyard.
// The west door of the annexe opens on the handcart path to the kitchen.
export const lodgingLot=[231,-158,30,12];
export const dryingLines=Array.from({length:4},(_,i)=>[213+2.7*i,-197]);
export const ranges=[
  [244.5,-180.5,18,27,'store'], [217,-181,11.6,20,'laundry'],
  [-78,-628,16,56,'granary'], [-173,-624,9,21,'shed'],
  [-53,-617,13,29,'store'], [-220,-587,14,33,'shed'], [-245,-648,12,32,'store'],
  [-148,-606,17.5,55,'barn'], [-154,-532,18.5,55,'forge'],
  [-164,-673,14,35,'store'], [-133,-683,11,27,'shed'],
  [261,-164,8.5,32,'glass'], [-242,-583,15,49,'barn'], [-222,-650,9,31,'shed']
];
export const cottageLine=-322,cottages=[-490,-524,-558,-592];
for(const z of cottages) ranges.push([cottageLine,z,10.5,22,'cottage']);
export const farmBuildings=ranges.map(r=>r.slice(0,4));

// Gravel is applied to the ground mesh so it can climb through the yards.
export const farmCourts=[[229.15,-179,12.7,30],[-230,-609,39,116],[-151,-610,49,86],[-153,-532,37,63],[-70,-627,53,84]];
// The orchard on XXIV has nine rows of nine, with room round the outside.
// Break the rails at each of the two entrances on the centre walk.
export const orchardRails=[
  [148,-170,202,-170],[148,-224,202,-224],
  ...[148,202].flatMap(x=>[[x,-170,x,-195],[x,-199,x,-224]])
];
for(const [a,b,x,z] of orchardRails)
  farmBuildings.push([(a+x)/2,(b+z)/2,Math.abs(a-x)+.14,Math.abs(b-z)+.14]);
// The north loading front faces the road ascending from the threshing yard.
// Distances down the wall and projections from it also set the timber stages.
export const stage={offset:5,length:5.5,depth:3.1};
const [gx,gz,gw]=ranges.find(r=>r[4]==='granary');
for(const side of [-1,1])farmBuildings.push([gx-(gw+stage.depth)/2,gz+side*stage.offset,stage.depth,stage.length]);
farmBuildings.push([145,-191,1.8,1.8]);
for(const [x,z] of dryingLines)
  for(const side of [-1,1]) farmBuildings.push([x,z+3.3*side,.12,.12]);

export const farmWalls=[
  [231,-65,231,-84,1.9],[231,-84,212,-84,1.9],[212,-84,212,-102,1.9],[212,-108,212,-142,1.9],
  [231,-65,238,-65,1.9],[243,-65,270,-65,1.9],
  [212,-142,238,-142,1.9],[243,-142,270,-142,1.9],
  [270,-65,270,-142,1.9],
  // Screen the laundry green from the orchard. The break beside the wash-house
  // admits a loaded basket. The broad eastern opening is for delivery carts.
  [211.2,-191,211.2,-202,1.78],[211.2,-202,224,-202,1.78],
  [224,-202,224,-194,1.78],[224,-194,227,-194,1.78],[233,-194,235.5,-194,1.78],
  [246,-164,246,-167,1.7]
];
export const farmBeds=[];
for(const x of [227.5,255]) for(const z of [-75,-93,-116.5,-133]) farmBeds.push(x===227.5&&z===-75?[235.5,z,7,15]:[x,z,23,15]);
// The gardens are on the outward side of the cottage lane. Leave
// an uninterrupted walk through the vegetables to each front step.
for(const z of cottages) {
  for(const offset of [-6,6]) farmBeds.push([cottageLine-12,z+offset,11,6]);
  for(const offset of [-1.93,1.93]) farmBeds.push([cottageLine-12,z+offset,11,2.14]);
  farmBuildings.push([cottageLine+5.73,z+6.45,1,2.9]);
}
farmBuildings.push([-163.78,-523,.82,4]); // wheelwright's tyres

// The public cart road and the field track use these very same forks.
// Maintain a through road beside the three yards at harvest time.
export const farmBend=[[-190,-486],[-190,-520],[-190,-565],[-190,-590]];
export const farmExit=[[-190,-590],[-190,-621],[-190,-677],[-189,-711],[-183,-750]];
export const farmRoads=[
  [[[207,-105],[267,-105]],1.85],
  // Round the privy screen to reach the forcing house from the vegetable beds.
  [[[226,-58],[234,-58],[240.5,-61],[240.5,-65],[240.5,-143.5],[249,-143.5],[252,-151],[252,-164],[255,-164],[256.2,-164]],1.85],
  [[[220.125,-146],[220.125,-151.48]],1.95],
  [[[220.125,-146],[214,-146],[213,-149],[213,-165],[215,-167.4],[230,-167.4],[231,-164.52]],2],
  [[[230,-194],[230,-181],[230,-167.4]],3.8],
  [[[223.32,-181],[230,-181],[234.98,-180.5]],2.4],
  [[[207,-181],[210.68,-181]],1.55],
  [[[253.95,-180.5],[255,-180.5],[255,-164]],1.55],
  [farmBend,5],[farmExit,4.8],
  // Open north end of the smithy and two branches for the threshing floor.
  [[[-190,-520],[-181,-520],[-173,-524],[-169,-532],[-164,-532]],3.7],
  [[[-190,-565],[-169,-565],[-152,-565],[-137,-568],[-130,-579],[-130,-606],[-130,-636],[-134,-645],[-151,-645],[-177,-640],[-187,-631],[-190,-621]],4.3],
  [[[-130,-606],[-138,-606]],3.8],
  [[[-190,-590],[-165,-590],[-163,-596],[-163,-606],[-157.35,-606]],3.3],
  [[[-190,-621],[-178,-624]],3.2],
  [[[-190,-677],[-178,-677],[-172,-673]],3.4],
  [[[-151,-645],[-151,-675],[-151,-683],[-139,-683]],3.6],
  // Upper loading stage and the public lane behind the counting house.
  [[[-130,-579],[-105,-584],[-94,-586],[-92,-597],[-92,-628],[-92,-655],[-88,-666],[-74,-672],[-61,-666],[-62,-649],[-63,-631],[-63,-617],[-60.05,-617]],4.3],
  [[[-92,-628],[-86.55,-628]],3.35],
  [[[-94,-586],[-74,-585],[-54,-581],[-45,-573],[-45,-559]],4.3],
  // Lower yard and a separate link along the head of the cottage plots.
  [[[-190,-565],[-217,-556],[-230.5,-565],[-231,-583],[-231,-603],[-231,-621],[-231,-648],[-230,-669],[-218,-675],[-190,-677]],4],
  [[[-231,-621],[-256,-621],[-271,-619],[-302,-610]],3.2],
  [[[-231,-583],[-233.9,-583]],2.6],
  [[[-231,-648],[-238.45,-648]],2.6],
  [[[-355,-420],[-349,-451],[-344,-475],...cottages.map(z=>[-344,z]),[-341,-604],[-329,-610],[-302,-610]],3.2],
  ...cottages.map(z=>[[[-344,z],[cottageLine-5.86,z]],1.35])
];

// Four rows west of the walk and five more closely spaced rows east.
// The two narrow ranks of pears leave light for the spreading apples.
export const fruitRows=[];
for(let i=0;i<9;i++) for(let j=0;j<9;j++)
  fruitRows.push([151+i*6,j<4?-173-6.75*j:-200-5.25*(j-4),j===5||j===7?'pear':'apple']);
farmRoads.push([[[142,-197],[143,-197],[207,-197]],1.85]);
export const workLots=[
  ['sort',145,-193.35,2.65,1.03],['tub',145,-192.25,.53,.53],['ladder',156.95,-191.7,1.12,1.86],
  ['ladder',193,-212.5,1.12,1.86],['bench',176,-171.1,2.26,.65],
  ['cart',-211.35,-577.5,1.92,4.48],['staves',-237.95,-655,1.65,4.2],
  ['pump',-139,-650,3.86,1.24],['rick',-165,-577,4.3,3.1],
  ['rick',-165,-582,4.3,3.1],['cooper',-236.65,-637,3.15,1.2],
  ['cooper',-236.65,-639.6,3.15,1.2]
];
for(const [,x,z,w,d] of workLots) farmBuildings.push([x,z,w,d]);
