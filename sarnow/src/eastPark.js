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
