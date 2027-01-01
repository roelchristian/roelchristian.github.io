import {domesticLots as stores,storeBays,domesticPosts,domesticWalls} from './annexPlan.js';
// Metres south and west of the palace. Keep the order of each kind
// stable for doors, fittings, saved room positions and room links.
// The annexe and the two ranges enclosing the household courtyard.
// The west door of the annexe opens on the handcart path to the kitchen.
export const lodgingLot=[101,-100.5,42,15];
export const dryingLines=[-262,-271,-280].flatMap(z=>Array.from({length:4},(_,i)=>[210+4*i,z]));
export const ranges=[
  [226,-358,13,30,'store'], [218,-222,12,31,'laundry'],
  [-78,-628,16,56,'granary'], [-173,-624,9,21,'shed'],
  [-53,-617,13,29,'store'], [-220,-587,14,33,'shed'], [-245,-648,12,32,'store'],
  [-148,-606,17.5,55,'barn'], [-154,-532,18.5,55,'forge'],
  [-164,-673,14,35,'store'], [-133,-683,11,27,'shed'],
  [261,-164,8.5,32,'glass'], [-242,-583,15,49,'barn'], [-222,-650,9,31,'shed']
];
ranges.push([217,-245,14,10,'mangle'],[177,-348,9,29,'dairy'],
  [180,-388,12,34,'cowhouse'],[214,-331,32,13,'cartwright'],
  [225,-392,12,24,'fodder'],[207,-400,9,18,'bailiff'],[188,-344,8,24,'saddler']);
export const cottageLine=250,cottages=[-322,-344,-366,-388];
for(const z of cottages) ranges.push([cottageLine,z,9,18,'cottage']);
export const farmBuildings=[...ranges.map(r=>r.slice(0,4)),stores[0],
  ...storeBays.flatMap(b=>[...b.walls,b.stock]),...domesticPosts];

// Gravel is applied to the ground mesh so it can climb through the yards.
export const farmCourts=[[99,-125,42,47],[204,-367,60,88],[214,-224,24,60],[-230,-609,39,116],[-151,-610,49,86],[-153,-532,37,63],[-70,-627,53,84]];
// The orchard on XXIV has nine rows of nine, with room round the outside.
// Break the rails at each of the two entrances on the centre walk.
export const orchardRails=[
  [244,-191,298,-191],[244,-245,298,-245],
  ...[244,298].flatMap(x=>[[x,-191,x,-216],[x,-220,x,-245]])
];
for(const [a,b,x,z] of orchardRails)
  farmBuildings.push([(a+x)/2,(b+z)/2,Math.abs(a-x)+.14,Math.abs(b-z)+.14]);
// The north loading front faces the road ascending from the threshing yard.
// Distances down the wall and projections from it also set the timber stages.
export const stage={offset:5,length:5.5,depth:3.1};
const [gx,gz,gw]=ranges.find(r=>r[4]==='granary');
for(const side of [-1,1])farmBuildings.push([gx-(gw+stage.depth)/2,gz+side*stage.offset,stage.depth,stage.length]);
farmBuildings.push([241,-212,1.8,1.8]);
for(const [x,z] of dryingLines)
  for(const side of [-1,1]) farmBuildings.push([x,z+3.3*side,.12,.12]);

export const farmWalls=[
  [231,-65,231,-84,1.9],[231,-84,212,-84,1.9],[212,-84,212,-102,1.9],[212,-108,212,-142,1.9],
  [231,-65,238,-65,1.9],[243,-65,270,-65,1.9],
  [212,-142,238,-142,1.9],[243,-142,270,-142,1.9],
  [270,-65,270,-142,1.9],
  ...domesticWalls,
  // Return the laundry hedge on both sides of the drying green.
  [207,-256,207,-287,1.6,'hornbeam'],[207,-287,230,-287,1.6,'hornbeam'],
  [230,-287,230,-256,1.6,'hornbeam'],[230,-256,220,-256,1.6,'hornbeam'],
  [214,-256,207,-256,1.6,'hornbeam'],[232,-190,232,-294,1.7,'hornbeam'],
  [170,-320,170,-401,1.9],[170,-401,181,-417,1.9],
  [237,-318,237,-361,1.64],[237,-318,207,-318,1.64],
  [98,-199,98,-246,1.6,'hornbeam'],[98,-264,98,-311,1.6,'hornbeam']
];
export const farmBeds=[];
for(const x of [227.5,255]) for(const z of [-75,-93,-116.5,-133]) farmBeds.push(x===227.5&&z===-75?[235.5,z,7,15]:[x,z,23,15]);
// The gardens are on the outward side of the cottage lane. Leave
// an uninterrupted walk through the vegetables to each front step.
for(const z of cottages) {
  for(const offset of [-6,6]) farmBeds.push([cottageLine+14,z+offset,11,6]);
  for(const offset of [-1.93,1.93]) farmBeds.push([cottageLine+14,z+offset,11,2.14]);
  farmBuildings.push([cottageLine+5.05,z+6.45,1,2.9]);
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
  // The cottages have a foot gate of their own, north of the cart entrance.
  [[[73,-78],[73,-100.5],[73,-155],[80,-163],[108,-163],[132,-169],
    [152,-184],[160,-193],[193,-193],[205,-203],[205,-230],[205,-307],
    [212,-313],[240,-313],...cottages.map(z=>[240,z]),[239,-401],[227,-406],[227,-418.79],[227,-453.32]],2],
  ...cottages.map(z=>[[[240,z],[244.95,z]],1.6]),
  [[[205,-230],[212,-230]],1.9],[[[205,-307],[195,-315],[195,-344],[192,-344]],1.8],
  [[[195,-315],[152,-315],[141,-315],[119,-319],[81,-322],[68,-350],[58,-350],[57,-340],[56,-340]],2.3],
  [[[141,-315],[141,-330.45]],2.3],[[[152,-315],[152,-310]],2.2],
  [[[110.5,-355],[119,-355],[129,-355]],2.4],
  [[[119,-319],[119,-355]],2.3],[[[152,-184],[152,-199.45]],2],
  [[[205,-203],[218,-198],[237,-199],[241,-218],[244,-218],[298,-218]],1.85],
  [[[224,-222],[229,-222],[229,-201],[218,-198]],1.8],
  [[[205,-230],[205,-245],[210,-245]],1.55],
  [[[218,-198],[223,-186],[240,-176],[252,-164]],1.8],
  [[[73,-100.5],[79.48,-100.5]],1.8],
  [[[105.125,-108.52],[105.125,-125],[104,-132],[101,-142],[105,-154],[114,-154]],2],
  [[[105.125,-125],[98,-125],[94,-128],[90.5,-128]],1.8],
  [[[104,-132],[106.5,-132]],1.65],
  [farmBend,5],[farmExit,4.8],
  // Across the outer road, follow the grassy headland between the
  // village strips and the long field. Keep carts out of the common.
  [[farmExit.at(-1),[-165,-770],[-155,-790],[-151,-829],[-156,-881],[-146,-978],[-116,-1090]],3.4],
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
  [[[-355,-420],[-349,-451],[-344,-475],[-344,-558],[-341,-604],[-329,-610],[-302,-610]],3.2]
];

// Four rows west of the walk and five more closely spaced rows east.
// The two narrow ranks of pears leave light for the spreading apples.
export const fruitRows=[];
for(let i=0;i<9;i++) for(let j=0;j<9;j++)
  fruitRows.push([247+i*6,j<4?-194-6.75*j:-221-5.25*(j-4),j===5||j===7?'pear':'apple']);

export const workLots=[
  ['sort',241,-214.35,2.65,1.03],['tub',241,-213.25,.53,.53],['ladder',252.95,-212.7,1.12,1.86],
  ['ladder',289,-233.5,1.12,1.86],['bench',272,-192.1,2.26,.65],
  ['pump',201,-377,3.86,1.24],['cart',205,-357,1.92,4.48],['pump',212,-253,3.86,1.24],
  ['cart',-211.35,-577.5,1.92,4.48],['staves',-237.95,-655,1.65,4.2],
  ['pump',-139,-650,3.86,1.24],['rick',-165,-577,4.3,3.1],
  ['rick',-165,-582,4.3,3.1],['cooper',-236.65,-637,3.15,1.2],
  ['cooper',-236.65,-639.6,3.15,1.2],
  // Beside the annexe, clear of the steps and the handcart turn.
  ['pump',94.1,-110.25,3.86,1.24],['bench',110.75,-108.96,2.26,.65],
  ['cart',92.18,-140.28,1.92,4.48]
];
for(const [,x,z,w,d] of workLots) farmBuildings.push([x,z,w,d]);
