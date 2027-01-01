// Coordinates are metres south and west from the garden front. Both
// service gates keep the surveyed boundary line beneath the opening.
export const eastBoundary=[
  [-437,-172],[-416,-251],[-379,-323],[-335,-379],[-295,-413],
  [-238,-443],[-145,-464],[-45,-472],[52,-460],[160,-437],
  [252,-412],[313,-365],[338,-280],[325,-220],[293,-158],[275,-138]
];

// Sample each curve once. Preserve the junctions themselves, including
// the pause at the foot of the path to the old counting room.
function sweep(start,...curves) {
  const road=[start];
  for(const [a,b,end] of curves) {
    const p=road.at(-1);
    const steps=Math.ceil((Math.hypot(p[0]-a[0],p[1]-a[1])+
      Math.hypot(a[0]-b[0],a[1]-b[1])+Math.hypot(b[0]-end[0],b[1]-end[1]))/4);
    for(let j=1;j<steps;j++) {
      const t=j/steps,s=1-t;
      road.push(p.map((x,i)=>x*s*s*s+3*t*s*(s*a[i]+t*b[i])+end[i]*t*t*t));
    }
    road.push(end);
  }
  return road;
}

// Leave the limes opposite the mill walk, round the hollow and climb
// obliquely through the north meadow. The southern loop returns above
// the orchard, short of the service traffic at the kitchen garden.
export const eastHalt=[-51,-368];
export const eastDrive=sweep([-280,-200],
  [[-300,-216],[-302,-254],[-284,-301]],
  [[-262,-357],[-221,-383],[-169,-375]],
  [[-119,-367],[-92,-349],eastHalt],
  [[-15,-385],[9,-405],[53,-387]],
  [[98,-369],[153,-378],[182,-332]],
  [[211,-286],[171,-253],[134,-247]],
  [[115,-244],[99,-237],[78,-229]]);
export const eastWalk=sweep(eastHalt,
  [[-48,-356],[-42,-351],[-46,-343]],
  [[-49,-337],[-51,-334],[-51,-327]]);

// Freight stays outside the stable ranges. The cross lane at 230
// feeds the household court, the southern branch the carriage sheds.
export const eastService=sweep([207,-232],
  [[215,-232],[222,-232],[230,-232]],
  [[236,-232],[242,-232],[248,-232]],
  [[266,-232],[276,-222],[289,-230]],
  [[300,-237],[300,-247],[300,-261]],
  [[300,-268],[300,-278],[300,-285.5]],
  [[300,-319],[294,-347],eastBoundary[11]],
  [[322,-371.75],[336,-380],[344,-386]]);

// Modified A. The old hedgerow along the cart road still separates the
// forge and the labourers' gardens. Take the extra ground in the beech
// wood rather than through their yards. Survey gain 399,970 m².
export const northernLimit=[
  [-310,1050],[-426,1248],[-567,1218],[-700,1094],[-774,909],
  [-770,699],[-717,542],[-634,405],[-597,328],[-532,252],[-503,145],
  [-488,11],[-467,-35.5],[-489,-90],[-539,-178],[-533,-241],
  [-501,-293],[-464,-331],[-394,-364],[-339,-395],[-297,-426],
  [-238,-454],[-145,-476],[-45,-484]
];

// Cross the old headland twice and turn below the cottage lane. Halts
// are actual carriage stations, shared by the map and the driver.
export const northEastHalt=[-438,-289];
export const northEastDrive=sweep(eastDrive.find(([x])=>x===-284),
  [[-327,-305],[-356,-256],[-385,-233]],
  [[-421,-205],[-485,-186],[-480,-230]],
  [[-477,-257],[-460,-277],northEastHalt],
  [[-412,-304],[-385,-300],[-357,-317]],
  [[-316,-342],[-310,-393],[-254,-404]],
  [[-221,-410],[-183,-404],eastDrive.find(([x])=>x===-169)]);

// Reproduce the round trip through Plate XVI for exact station keys
// where the wood drive crosses the timber road and meets the lake.
function station(x,z) {
  return [((565+1.1*x)-565)/1.1,(953-(953-1.1*z))/1.1];
}
export const northWoodHalt=[-553,649];
export const northWoodDrive=sweep(station(-447,382),
  [[-451,411],[-464,472],station(-488,500)],
  [[-512,536],[-592,529],[-601,578]],
  [[-607,612],[-575,629],northWoodHalt],
  [[-501,695],[-532,778],[-480,797]],
  [[-414,821],[-421,744],[-415,703]],
  [[-408,658],[-380,648],station(-364,602)],
  [[-350,561],[-319,508],station(-274,506)]);
