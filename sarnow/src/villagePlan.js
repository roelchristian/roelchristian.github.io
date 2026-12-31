// Plate IV, 1 : 2,200, digitised at 1.6 pixels per PDF point.
// Register the turn for the park bridge on the longer section of XXVIII.
export const village=(u,v)=>[(v-544)/2.06-664,(547-u)/2.06-151];
export const villageRoads=[];

// The later burial chapel stands off the cemetery's transverse walk.
// Keep these metres common to the map, the façade and the planted rows.
export const funeralLot=[-833.5,-93,6,9];
const [fx,fz]=funeralLot;
export const funeralPath=[[fx,-74.34],[fx,fz+5.68]]; // foot of the west steps
export const funeralView={label:'Sarnowski chapel',x:fx,z:-76.6,yaw:0,pitch:.15,
  aliases:'kaplica grobowa Sarnowskich funerary chapel mausoleum family vault grobowiec'};

function lane(width,...points) {
  const line=points.map(([u,v])=>village(u,v));
  villageRoads.push([line,width]);
  return line;
}
// The well is on the north lip of the widening. The two lines of carts
// on the plate leave the centre of the high road open.
// The last straight is common to the carriage route, deck and abutments.
const west=[682,636],middle=[694,654],east=[706,672];
const run=Math.hypot(2,3);
export const highBridge=[...village(...middle),3/run,-2/run,7.1,-11.65,7.8];
function bend(a,b,c,d) {
  return Array.from({length:10},(_,i)=>{
    const t=(i+1)/10,r=1-t;
    return a.map((x,k)=>r*r*r*x+3*r*t*(r*b[k]+t*c[k])+t*t*t*d[k]);
  });
}
const westBend=bend([625,596],[645,609],[668,615],west);
const eastBend=bend(east,[720,693],[752,698],[773,715]);
export const highRoad=lane(7.6,[-65,361],[124,420],[205,444],[276,462],[347,481],
  [396,493],[445,507],[484,519],[518,531],[547,544],[589,572],[625,596],
  ...westBend,middle,east,...eastBend,[847,775],[929,826],[1048,889]);
lane(3.4,[347,481],[349,522],[353,566],[339,606],[326,647]);
lane(3.4,[263,459],[261,412],[260,395],[272,371]);
lane(2.8,[152,428],[164,496],[161,544],[139,589],[156,637]);
lane(3.1,[533,538],[546,490],[552,442],[547,418],[546,400],[550,377],[541,347],[526,322]);
lane(2.5,[541,347],[561,321],[575,277]);
lane(2.3,[550,377],[607,384]);
lane(3.7,[610,586],[625,556],[629,545],[653,509],[631,493]);
lane(3.4,westBend[7],[682,611],[708,596],[740,517],[737,459],[794,435],[875,442],[1012,430]);
lane(2.8,[740,517],[806,535],[856,558],[882,575]);
// A single bank-side walk meets the actual road fork and divides by the house.
export const surgeryFork=[728,629];
lane(2.1,westBend[7],[685,625],[700,626],[715,627],surgeryFork);
lane(2.2,[855,780],[893,718],[900,714]);
lane(1.9,[893,718],[876,764],[881,769]);
lane(2.4,[873,442],[837,414]);
// West of the forge the road descends round the mill fields (III and XI).
lane(4.4,[33,392],[-1,485],[-36,573],[-108,627],[-175,687],[-248,774],
  [-300,858],[-322,883],[-341,895]);

// Plate V. Two churchyards, tied to the position of the village well.
const well=village(445.5,496);
export const churchSite=([u,v])=>[well[0]+(v-814)/4.93,well[1]+(645-u)/4.93];
export const parsonageSites=[[458,296,15,8,-.065],[591,286,11,5,0],[1049,568,13,7,.079]];
const sites=[
  [490,459,27,12],[420,459,6.6,7.6],[575,459,10,8],[534,417,7,5],
  [709,691,12,12],[660,691,8,8],[766,691,11,8],[620,642,5,5],...parsonageSites
];
export const churchLots=sites.map(([u,v,w,d])=>[...churchSite([u,v]),d,w]);
churchLots.push(funeralLot);
// Join the lane opposite at the same high-road station. Inside the south
// gate the gravel turns west around the tower to the foot of the steps.
export const latinApproach=[highRoad[4],...[
  [453,689],[470.5,582],[466,563],[449,546],[401,519],[382,502],
  [374,485],[374,469],[380,459],[392,459]
].map(churchSite)];
export const churchRoads=[[latinApproach,3.4],[funeralPath,1.68],...[
  [2.4,[[374,469],[369,458],[352,377],[378,336],[431,321]]],
  [1.5,[[449,546],[550,528],[608,490],[616,454],[593,415],[555,415]]],
  [1.6,[[593,415],[645,365],[672,359]]],
  [2.4,[[453,689],[512,676],[585,690],[623,702],[637,702]]],
  [2.6,[[692,863],[697,795],[708,725]]],
  [1.5,[[431,321],[509,321],[571,302]]]
].map(([w,pts])=>[pts.map(churchSite),w])];

// Breaks at the churchyard gates, including the small way out to the school.
export const latinBoundary=[
  [[454,582],[384,573],[335,498],[356,437]],
  [[367,404],[394,340],[611,336],[632,359]],
  [[648,377],[670,400],[660,528],[571,592],[487,582]],
].map(run=>run.map(churchSite));
export const latinWalls=latinBoundary.flatMap(run=>
  run.slice(1).map(([x,z],i)=>[...run[i],x,z,1.48,'churchyard']));

// The cerkiew and the two parish gardens still have timber pales.
export const churchFences=[];
for(const line of [
  [[683,795],[601,775],[576,715],[585,699]],
  [[597,681],[616,592],[763,558],[872,602],[877,715],[823,785],[710,799]],
  [[352,455],[295,395],[340,247],[625,242],[675,343]],
  [[975,527],[975,397],[1115,420],[1162,601],[1067,651],[975,606],[975,558]]
]) {
  for(let i=1;i<line.length;i++) churchFences.push([...churchSite(line[i-1]),...churchSite(line[i])]);
}

