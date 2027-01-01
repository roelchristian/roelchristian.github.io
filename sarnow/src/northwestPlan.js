// Inferred cart repair shed on the level ground outside the barn gate.
// Leave all three bays open towards the yard.
export const shed=[-820,783];
export const tracks=[
  [[[-816,767],[-818,773],[-820,777.7]],3.2],
  [[[-901,687],[-907,690],[-917,692],[-931,687]],2.4]
];
export const edges=[
  [[-980,600],[-960,620],[-946,640]],
  [[-938,651],[-919,677],[-911,687]],
  [[-892,716],[-875,746],[-868,758]]
];
export const racks=[[-944,659],[-937,665],[-932,672],[-927,679],[-922,686],[-893,731],[-887,741],[-882,750]];
export const lots=[
  ...racks.map(([x,z])=>[x,z,1.9,1.9]),
  [-835,780,5.6,2.1],
  [-835,784,5.2,1.6]
];
for(const [u,v,w,d] of [
  [0,3,12,.25],[-6,0,.25,6],[6,0,.25,6],[-2,-3,.36,.36],[2,-3,.36,.36],
  [-4,.2,3.1,1.1],[3.9,1.8,3.4,1.33],[.2,2.45,3.8,.75],[4.4,-1.7,1.7,1.7]
]) lots.push([shed[0]+u,shed[1]+v,w,d]);

// The grain wagons leave by the gap between the byre and granary.
// Keep the cattle path outside the stackyard, and give the upper
// holdings their own route from the fork without crossing the court.
export const wagonLoop=[[-789,716],[-777,696],[-765,677],[-758,675],[-744,675],
  [-738,663],[-741,641],[-763,631],[-805,631],[-846,638],[-873,648],
  [-900,660],[-921,618+31*69/51]];
tracks.push([wagonLoop,4.1],
  [[[-846,638],[-854,668],[-854,704],[-863,731],[-871,739]],3.8],
  [[[-763,631],[-769,608],[-790,578],[-828,548],[-877,535],[-900,560],[-925,590],[-965,585],[-985,586]],3.65],
  [[[-805,631],[-818,619],[-835,615],[-840,596]],2.8],
  [[[-744,675],[-731,700],[-712,722],[-701,724]],3.4],
  [[[-901,687],[-934,739],[-981,770],[-1034,732.64]],3.65]);
edges.push([[-852,645],[-881,657],[-888,669],[-880,697],[-869,705]],
  [[-862,706],[-862,672],[-859,655]],
  [[-807,623],[-783,619],[-779,605],[-793,588],[-821,571],[-850,568],[-856,585]],
  [[-802,615],[-815,594],[-836,580]],
  [[-736,649],[-727,660],[-721,680],[-700,704],[-697,710]],
  [[-830,812],[-808,813],[-794,814],[-786,826]],
  [[-1604,1441],[-1627,1420],[-1662,1390]]);
export const barns=[
  {kind:'grain',lot:[-867,679,17,8,0]},
  {kind:'fold',lot:[-823,603,15,7,0]},
  {kind:'fold',lot:[-789,603,11,6,0]},
  {kind:'cart',lot:[-725,686,12,7,Math.PI]},
  {kind:'stable',lot:[-752,650,16,7,0]},
  {kind:'dry',lot:[-1459,1181,9,5,Math.PI]},
  {kind:'press',lot:[-1446,1167,12,7,0]},
  {kind:'saw',lot:[-1678,1438,13,7,Math.PI]}
];
export const stacks=[[-875,687,5,5],[-875,696,5,5],[-868,697,5,5],[-879,675,5,5]];
export const wayside=[-972,588,.86,.86];
export const muck=[-800,595,7,5];
export const shrine=[-1335,1210,2.4,2.1],pump=[-1112,990,2.1,2.1];
export const apiary=Array.from({length:6},(_,i)=>[-1435+i*2.3,1151+.7*Math.sin(i),1,1]);
lots.push(...barns.map(b=>b.lot),...stacks,wayside,muck,shrine,pump,...apiary);

// Heights relative to the threshing floor. Run the upper catch drain
// round the outside of the barn. Leave the old stone sills on datum.
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export function yardLevel(x,z,datum,natural){
  const u=x+789,v=z-716;
  const north=Math.max(0,-u-45),south=Math.max(0,u-44);
  const west=Math.max(0,v-72),east=Math.max(0,-v-60);
  const lip=ease((Math.abs(u)-20)/10),side=ease((Math.abs(v)-23)/10);
  const fall=.006*v*(1-lip)*(1-side);
  const ditch=Math.max(0,1-Math.abs(u+49)/1.7)*ease((54-Math.abs(v))/6);
  const apron=datum+fall-.2*ditch+1.1*ease(north/31)-1.06*ease(south/23)
    -2.05*ease(east/48)+.091*west*west/(west+2);
  const blend=Math.max(north/126,south/115,east/122,Math.max(0,(west-117)/101));
  return apron+(natural-apron)*ease(blend);
}
