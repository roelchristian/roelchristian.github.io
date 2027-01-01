// Upper valley, plates II–III. Preserve the atlas' eastings and southings
// here, rotating into the walk's [south, west] axes only once.
import {holdingBounds,holdingInk} from './holdingCover.js';
import {bereznicaPlots} from './bereznicaPlan.js';
import {eastBoundary,northernLimit} from './eastPark.js';
import {outCentres} from './outfarmPlan.js';
import {randomStream} from './mesh.js';
const plot=line=>line.split(' ').map(pair=>{
  const [east,south]=pair.split(',').map(Number);
  return [south,-east];
});
export const valleyWoods=[
  '-2620,-1800 -1360,-1870 -940,-1510 -815,-1210 -910,-1030 -1320,-889 -1275,-662 -1720,-452 -2520,-613',
  '-2400,58 -1790,-169 -1320,-68 -1010,-214 -810,-203 -673,105 -679,426 -744,556 -927,472 -1250,495 -1610,880 -2250,741',
  '-2270,1317 -1730,985 -1320,955 -1250,812 -1000,746 -740,546 -637,572 -576,775 -360,823 -406,1035 -166,1130 -281,1466 -1799,2438 -2650,2210',
  '32,391 110,324 305,385 387,521 256,718 119,712 -13,929 -212,815 -156,629',
  '1380,132 1770,-30 2050,126 2300,393 2300,1570 1700,1730 1330,1140 1420,820 1180,537',
  '-1160,-2310 -409,-2380 126,-2090 485,-2080 710,-1640 456,-1440 142,-1144 -375,-1330 -725,-1230',
  '1350,-2210 2250,-2470 2420,-1840 2000,-1020 1620,-915 1530,-746 1060,-799 1210,-1180 1130,-1520',
  '-780,2410 -85,1750 409,1540 675,1620 1235,1997 1564,2320'
].map(plot);

// Local [south, west] parcels. The second crown carries beech and oak,
// with narrower tongues running down the two dry hollows. Keep these
// distinct for planting so the original valley retains its seeded trees.
// The open saddle divides the two tops. A third tongue follows the
// steeper eastern face, stopping short of the view over the long fields.
export const ridgeWoods=[
  [[957,-180],[997,-241],[1001,-265],[1052,-317],[1097,-390],[1119,-358],
   [1073,-272],[1110,-253],[1147,-280],[1174,-235],[1221,-194],[1204,-146],
   [1250,-110],[1269,-70],[1317,-28],[1325,4],[1294,-9],[1251,-48],
   [1225,-42],[1187,-14],[1165,9],[1116,-1],[1100,-54],[1123,-84],
   [1102,-126],[1044,-153],[1006,-117],[985,-143]],
  [[1311,101],[1288,142],[1245,172],[1233,201],[1153,261],[1092,257],
   [1021,297],[1007,270],[1096,222],[1134,221],[1199,161],[1254,124]],
  [[564,-378],[597,-458],[639,-523],[661,-586],[697,-615],[674,-551],
   [708,-497],[746,-533],[764,-580],[801,-619],[834,-605],[823,-531],
   [875,-469],[912,-501],[934,-565],[979,-593],[1004,-554],[968,-496],
   [953,-438],[981,-395],[976,-341],[938,-373],[895,-358],[857,-427],
   [804,-459],[766,-414],[708,-423],[680,-402],[651,-434],[597,-371]]
];
// The upper hamlet reclaimed a tongue of the old western forest. Retain
// valleyWoods for the original sowing sequence and cut only this tongue.
export const upperClearing=[[-1510,940],[-1592,1120],[-1714,1416],
  [-1657,1538],[-1493,1562],[-1265,1392],[-1050,1336],[-889,1320],
  [-1030,910],[-1210,815]];
export const woods=[[
  ...valleyWoods[0].slice(0,2),...upperClearing.slice(0,8),
  ...valleyWoods[0].slice(6)
],...valleyWoods.slice(1),...ridgeWoods];

// Gradient of the long strips within each arable parcel.
const slopes=[0.31,-0.37,-0.5,0.12,-0.31,0.32,-0.24,-0.52,0.35,-0.25,0.28,-0.36,-0.33,-0.51,0.21];
export const valleyFields=[
  '-1724,-1732 -931,-1087 -1238,-1011 -1350,-905 -2010,-1077',
  '-680,-1190 -183,-1210 264,-1050 444,-895 310,-808 -12,-785 -370,-942',
  '533,-1316 1230,-2010 1086,-1250 756,-1060 555,-953',
  '421,-749 913,-1089 976,-976 944,-845 925,-708 690,-702 512,-623',
  '990,-970 1466,-693 1809,-881 2100,-777 2113,-478 1710,-564 1077,-649',
  '574,-523 851,-563 1213,-411 1536,-315 1870,-327 2188,30 1756,-63 1342,-127 932,-287',
  // Keep a working field south of the relocated farm, beyond the outer road.
  '529,12 614,7 672,5 669,91 514,99',
  '792,-264 1141,-109 1230,315 1085,398 824,141',
  '489,219 718,172 1000,503 1140,1084 731,923 481,601',
  '419,650 820,1027 1130,1154 1219,1500 742,1362 428,1077',
  '164,1196 424,911 711,1386 382,1275',
  '-1630,-976 -901,-1048 -655,-935 -352,-789 -557,-534 -866,-388 -1170,-436 -1337,-600',
  '-954,-237 -755,-292 -763,-81 -881,-86',
  '-720,613 -543,479 -267,462 -177,601 -328,753 -518,741',
  '-276,450 124,288 203,206 277,334 18,411 -123,571 -259,590'
].map(plot);

// Both fields on the western face are rough grazing. Their steep banks
// carry grass to the headlands, with neither plough strips nor hayricks.
export const ridgeFields=[
  [[1312,192],[1356,163],[1388,89],[1403,106],[1431,210],[1403,224],[1363,213],[1310,204]],
  [[689,278],[757,267],[826,283],[901,298],[953,315],[946,362],[847,344],[807,350],[742,365]]
];
// Headlands on the upper clearing, above the school and beside the
// lower bank. Leave the eroded gullies and their hay meadows intact.
// Append independently of valleyFields so planting beside the other
// parcels and the distant silhouette retain their old random stream.
const survey=[...valleyFields,
  [[-1252,981],[-1476,968],[-1584,1149],[-1682,1408],[-1578,1397],[-1446,1246],[-1289,1082]],
  [[-1062,997],[-1110,1070],[-1216,1186],[-1310,1319],[-1144,1242]],
  [[-1260,844],[-1306,692],[-1203,370],[-1207,635],[-1174,800]],
  [[-1125,-272],[-1214,-278],[-1121,-448],[-1014,-551],[-896,-519],[-812,-395],[-949,-419]],
  [[-173,-1195],[-113,-1124],[-154,-982],[-220,-864],[-265,-899],[-217,-1061]]
];
slopes.push(.35,-.28,-.44,.24,-.49);
// The north-west farm has its own broad arable strips.
const demesne=[
  [[-940,592],[-844,457],[-767,420],[-741,516],[-829,536],[-886,525]],
  [[-965,598],[-941,571],[-888,547],[-835,558],[-863,624],[-906,649]],
  [[-1010,732],[-977,644],[-917,703],[-936,732],[-978,759]],
  [[-972,791],[-919,749],[-873,775],[-890,907],[-964,924],[-1006,847]]
];
survey.push(...demesne);
slopes.push(.32,-.36,.48,-.24);

// Keep the original survey for the rotation and seeded tree sequence.
// Draw the occupied settlement as continuous closes, including back lanes,
// kitchen gardens and the common between the two rows of czworaki.
const revised=new Map([
  // Upper road. The two banks are worked separately below the crofts.
  [0,plot('-1640,-1550 -1400,-1320 -1260,-1150 -1085,-1080 -1350,-1010 -1590,-1110')],
  [1,plot('-680,-1190 -183,-1210 264,-1050 349,-975 272,-968 172,-986 62,-989 -18,-936 -164,-937 -285,-975 -405,-1002')],
  [2,[[-2010,-1230],[-1316,-533],[-953,-555],[-1060,-756],[-1196,-941],[-1272,-903],[-1280,-680],[-1420,-688],[-1426,-844],[-1412.125,-881],[-1440,-881],[-1440,-904.1],[-1446,-904.1],[-1446,-865],[-1465.51707,-865],[-1469.93825,-858.92796],[-1479,-855.5],[-1511,-855.5],[-1511,-962.5],[-1479,-962.5],[-1479,-948],[-1440,-948],[-1440,-925.9],[-1427.5,-925.9],[-1427.5,-952.5],[-1421.09794,-952.5],[-1450,-1086]]],
  [3,plot('505,-781 913,-1089 976,-976 944,-845 925,-708 690,-702 548,-642')],
  // The Drohobycz ribbon and the distillery break up the old east field.
  [5,plot('1500,-312 1572,-314 1870,-327 2188,30 1756,-63 1526,-110 1490,-186')],
  // Home farm. The inner close supplies fodder. Long arable lands begin
  // across the outer cart road, south of the village allotments.
  [6,plot('526,17 606,10 707,7 704,98 598,105 520,96')],
  [7,plot('789,-144 834,-138 899,-143 984,-130 1141,-94 1230,315 1085,398 824,141 792,88')],
  // Zalesie: leave a cart apron outside the four ranges and a headland
  // beside the hill track, keeping the long southern run of grain.
  [8,[[506,-523],[561,-684],[622,-752],[681,-808],[805,-839],[941,-855],[1084,-1140],[503,-1000],[172,-718],[224,-565],[286,-563.5],[286,-625.5],[318,-625.5],[318,-559.17699],[330.05657,-558.43012],[329.14168,-615.06945],[336.56637,-624.34572],[336,-711],[477,-714],[481.19118,-581.97777],[485.91079,-572.96166],[483,-525]]],
  [9,plot('419,650 640,868 730,925 734,955 695,977 710,1018 740,1036 765,1019 1130,1154 1219,1500 742,1362 678,1207 668,1166 644,1164 540,1133 428,1077')],
  [10,[[951,-393],[1196,-164],[1241.25714,-308],[1169.5,-308],[1169.5,-340],[1180.59916,-340],[1177.14168,-346.93055],[1179.25299,-354.5],[1174.5,-354.5],[1174.5,-375.5618],[1102,-400]]],
  [11,plot('-1630,-976 -1054,-1017 -974,-968 -937,-956 -937,-884 -949,-815 -1118,-785 -1327,-801')],
  // Beyond the last gardens on the upper lane.
  [15,plot('-981,-1252 -968,-1476 -1149,-1584 -1408,-1682 -1397,-1578 -1234,-1474 -1093,-1490 -1095,-1380 -1058,-1294')],
  [19,[[-172.67817,-957.96309],[-130,-1113],[-173,-1158],[-221.3913,-974],[-174,-973],[-174,-958.1417]]],
  [20,plot('-570,-896 -457,-844 -420,-767 -516,-741 -536,-829')],
  [23,[[-1006,847],[-964,924],[-890,907],[-873,775],[-899,760.30435],[-900.01795,817],[-898,817],[-898,877],[-918.1,877],[-920.5658,883.92177],[-926.8714,887.7012],[-938.07204,883.06175],[-939.9,869.5],[-958.5,869.5],[-958.5,834.5],[-963,834.5],[-963,783.86792],[-972,791]]],
  [21,plot('-598,-918 -558,-835 -624,-863 -649,-906 -617,-952')]
]);
// The park and orchard have absorbed three strips. The fourth is
// occupied by the upper hamlet. Retain their seed positions, never their ploughed outlines.
const retired=new Set([12,13,14,22]);
export const fields=survey.flatMap((points,i)=>retired.has(i)?[]:[revised.get(i)??points]);

export const hayParcels=[
  '-2150,1050 -1480,629 -966,529 -715,561 -1176,779 -1490,1040 -2120,1552',
  '-916,-344 -539,-521 -358,-650 -307,-606 -366,-509 -539,-391',
  '460,-597 699,-677 1010,-646 1247,-510 1100,-469 960,-504 878,-580 760,-622 625,-577 510,-551',
  '-195,-487 -42,-544 94,-603 151,-527 140,-415 -1,-469',
  '1062,-463 1160,-433 1210,-405 1178,-395 1066,-430'
].map(plot);
export const meadows=[...hayParcels,...ridgeFields,
  [[-844,548],[-745,524],[-711,552],[-690,636],[-736,619],[-773,589]],
  [[-858,756],[-845,784],[-851,819],[-869,799]],
  [[-1012,890],[-995,902],[-982,932],[-1018,947]]
];

// Use the unsplit line through the two gate openings for the crop
// exclusion. The drives and the meadows share this sward in both views.
export const park=[
  ...northernLimit,...eastBoundary.slice(8),
  // The lower pasture remains grazed. The old ha-ha and timber hurdle
  // mark an internal boundary. The woodland stops short of the timber road.
  ...plot('138,322 93,408 14,478 -160,512 -323,566 -544,587 -690,569 -824,503 -803,391'),
  ...plot('-1030,401 -1250,378 -1380,248 -1340,86 -1260,-93 -1220,-259')
];

// The plate names the deer park and timber road. The roofed hay rack,
// short hurdles and log pile are conjectural details, on open ground.
export const landRoads=[[[[-400,1330],[-242,1304],[-74,1343],[81,1422],[252,1464],[334,1436],[366,1437]],2.8]];
export const landLots=[[366,1450,4.1,1.5],[1714,740,2.6,5.8],[359,1448,.83,3.16],[374,1447,.52,.52]];
export const landFences=[
  [357,1443,357,1455],[357,1455,361,1455],[364,1455,370,1455],[373,1455,376,1455],[376,1455,376,1446],
  [357,1443,361,1443],[371,1443,376,1446]
];
// Inferred connections on the dry shoulder above the brook head.
function ride(points) {
  const line=[points[0]];
  for(let i=1;i<points.length;i++) {
    const a=points[i-2]??points[0],b=points[i-1],c=points[i],d=points[i+1]??c;
    const n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/8);
    for(let j=1;j<n;j++) {
      const t=j/n,s=1-t;
      line.push(b.map((u,k)=>u+(c[k]-u)*t*t*(1+2*s)+.5*t*s*(s*(c[k]-a[k])-t*(d[k]-u))));
    }
    line.push(c);
  }
  return line;
}
export const lakeRide=ride([[-274,506],[-269,522],[-257,538],[-233,560],[-220,580],[-216,599],
  [-215,622],[-227,652],[-245,681],[-248,708],[-241,743],[-246,765],[-272,809],[-284,845],[-299,862]]);
export const highRide=ride([[-308,974],[-288,993],[-277,1022],[-267,1046],[-241,1060],
  [-225,1086],[-194,1092],[-161,1089],[-122,1101],[-89,1125],[-45,1141],[-11,1169],
  [4,1201],[8,1240],[27,1288],[55,1324],[66,1360],[65,1397],[81,1422]]);
export const wolkaRoads=[[lakeRide,2.15],[highRide,3.1],[[[-225,1086],[-226,1090],[-225,1094]],2.1]];
landRoads.push(...wolkaRoads);
export const woodSeats=[[-247,748],[-122,1106],[251,1470]];
export const woodStacks=[[-232,1094],[-217,1097],[-351,1136],[169,1438],[-439,1475]];
export const postSite=[-302,970];
export const crossSite=[-396,1336];
// Individual posts and a back wall leave the front of the shelter open.
export const wolkaLots=[[-225,1099,5.6,.21],[-227.65,1095.4,.21,.21],[-222.35,1095.4,.21,.21],
  [-225,1098.37,3.6,.56],[...crossSite,.76,.76],[...postSite,.17,.17],
  ...woodSeats.map(p=>[...p,2.6,.55]),...woodStacks.map(p=>[...p,3.84,1.22])];
landLots.push(...wolkaLots);
landFences.push([-227.65,1095.4,-227.65,1099],[-222.35,1095.4,-222.35,1099],
  [-238,1095,-237,1103],[-237,1103,-223,1106],[-223,1106,-214,1105],
  [-444,1487,-438,1508],[-438,1508,-436,1522],[155,1434,144,1430],[144,1430,130,1427]);
export const shelterView={label:'Woodcutters’ shelter',x:-225,z:1089,yaw:Math.PI,pitch:-.04,aliases:'drwale drwali Holzfäller shelter'};
export const landViews=[
  {label:'Deer park',x:346,z:1436.375,yaw:Math.atan2(20,-18),pitch:-.014},
  {label:'Beech wood',x:1727,z:735,yaw:-1.94,pitch:.03},
  {label:'Water meadows',x:-611,z:-754,yaw:-2.37,pitch:-.08},
  {label:'Long fields overlook',x:922,z:-682,yaw:Math.atan2(20,14),pitch:-.16},
  shelterView,
  {label:'Long Pond',slug:'staw-dlugi',aliases:'Staw Długi staw dlugi Langer Teich fishery',x:1810,z:-365,yaw:.95,pitch:-.052}
];

// The map texture and the harvest geometry share the exact same holdings,
// down to the unploughed baulk on the near side of each strip.
export function cropStrips(rng=randomStream(189501)) {
  const plots=[];
  // Village families cultivate several scattered holdings. Subdivide the
  // old allotments with an independent seed so the estate harvest stays put.
  const village=new Set([1,2,3,4,5,11,15,16,17,18,19]);
  const small=[['rye','#bcac65'],['oats','#b1a258'],['barley','#b49d55'],
    ['potatoes','#798845'],['flax','#84985b'],['clover','#738d50'],
    ['cabbages','#748b62'],['buckwheat','#a68a55'],['beans','#809755']];
  const crops=['#b1a258','#989a4e','#bcac65','#858f43','#b49d55','#a68a55','#989e54'];
  for(const [i,original] of survey.entries()) {
    const points=revised.get(i)??original;
    // Keep the standing rye aligned with the Belweder harvest view.
    const rotationPlot=i===9?original:points;
    const [x,z]=rotationPlot[0];
    const angle=Math.atan(slopes[i]), c=Math.cos(angle), s=Math.sin(angle);
    const xx=rotationPlot.map(([u,v])=>(u-x)*c+(v-z)*s);
    const zz=points.map(([u,v])=>(v-z)*c-(u-x)*s);
    // Consume the original rotation for re-surveyed valley lands so
    // unaffected holdings retain their crops, even after a subdivision.
    if(i<valleyFields.length && rotationPlot!==original){
      const old=original.map(([u,v])=>u*c+v*s);
      if(i===6)old.push(-427*c-373*s);
      for(let a=Math.min(...old),end=Math.max(...old);a<end;){
        a+=32+Math.floor(40*rng());
        rng();
      }
    }
    const x1=Math.max(...xx),z0=Math.min(...zz),depth=Math.max(...zz)-z0;
    const strips=[],split=randomStream(188503+i),tenure=village.has(i)?'village':'estate';
    for(let a=Math.min(...xx);a<x1;) {
      const rotation=i<valleyFields.length && rotationPlot===original?rng:split;
      const w=32+Math.floor(40*rotation());
      const colour=i===6?crops[[6,1,0][strips.length%3]]:crops[Math.floor(rotation()*crops.length)];
      if(tenure==='estate') strips.push({a,w,colour,baulk:2.4,
        crop:['oats','clover','rye','potatoes','wheat','barley','fodder'][crops.indexOf(colour)]});
      else {
        const n=Math.max(2,Math.round(w/(11+split()*9)));
        let u=a;
        for(let j=0;j<n;j++){
          const end=j===n-1?a+w:a+w*(j+.8+.4*split())/n;
          const [crop,colour]=small[Math.floor(split()**1.46*small.length)];
          strips.push({a:u,w:end-u,colour,crop,baulk:!j?2.4:1.1});
          u=end;
        }
      }
      a+=w;
    }
    if(!retired.has(i))plots.push({points,x,z,angle,z0,depth,strips,tenure});
  }
  return plots;
}

// A single texture drapes the parcels over the actual slopes. No floating
// beds, coplanar faces or false steps where the distant ground is coarser.
export function landMask(size,span,farmyards=[]) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const g=canvas.getContext('2d',{willReadFrequently:true}), k=size/span, rng=randomStream(189501);
  g.setTransform(k,0,0,k,size/2,size/2);
  const path=points=>{
    g.beginPath();
    for(const [x,z] of points) g.lineTo(x,z);
    g.closePath();
  };
  for(const {points,x,z,angle,z0,depth,strips} of cropStrips(rng)) {
    g.save();
    path(points);
    g.clip();
    g.translate(x,z);
    g.rotate(angle);
    // Reserve blue above 128 for the surveyed strip gradient. The
    // material restores the ochre channel from the grain's red and green.
    // Keep the code constant across furrows and unploughed boundaries.
    const code=192+Math.round(Math.tan(angle)*100);
    for(const {a,w,colour,baulk} of strips) {
      const r=parseInt(colour.slice(1,3),16),green=parseInt(colour.slice(3,5),16);
      g.fillStyle='rgb('+r+','+green+','+code+')';
      g.fillRect(a,z0,w,depth);
      g.fillStyle='rgb(93,111,'+code+')';
      g.fillRect(a,z0,baulk,depth);
      g.fillStyle='rgba(89,73,'+code+',.19)';
      for(let u=7;u<w-2;u+=6) g.fillRect(a+u,z0,1.1,depth);
    }
    g.restore();
    path(points);
    g.lineWidth=4;
    g.strokeStyle='#788442';
    g.stroke();
  }
  for(const [polys,colour] of [[woods,'#596637'],[meadows,'#869f53']]) {
    for(const points of polys) {
      path(points);
      g.fillStyle=colour;
      g.fill();
      g.save();
      g.clip();
      const xx=points.map(p=>p[0]), zz=points.map(p=>p[1]);
      const x0=Math.min(...xx),z0=Math.min(...zz),x1=Math.max(...xx),z1=Math.max(...zz);
      g.fillStyle=polys===woods?'#37452055':'#5a7e3838';
      for(let x=x0;x<x1;x+=65) for(let z=z0;z<z1;z+=48) {
        g.beginPath();
        g.ellipse(x+rng()*65,z+rng()*48,16+rng()*38,10+rng()*22,rng()*2,0,2*Math.PI);
        g.fill();
      }
      g.restore();
    }
  }
  // New closes and outfields share the existing texture. Retain the
  // old rotation in parcels which already carry several separate crops.
  // At the sheet edge districtFieldTint continues the wash on the mesh.
  for(const {plot,l,r,n,f} of holdingBounds){
    if(plot.legacy||plot.kind==='yard'||l>span/2||n>span/2||r< -span/2||f< -span/2)continue;
    const ink=holdingInk(plot),tilled=plot.kind==='arable';
    const code=tilled?Math.max(128,Math.min(255,192+Math.round(100*plot.slope))):ink&255;
    path(plot.points);
    g.fillStyle='rgb('+(ink>>16)+','+((ink>>8)&255)+','+code+')';
    g.fill();
    if(tilled||plot.kind==='orchard'){
      g.lineWidth=tilled?3.4:6;
      g.strokeStyle='#7e914d';
      g.stroke();
    }
  }
  // The near field cuts into the beech wood. Paint both outfields last,
  // on the existing 4.8 km texture, including a grass baulk at each edge.
  for(const {points,colour,slope,crop} of bereznicaPlots){
    const blue=crop==='pasture'||crop==='hay'?colour&255:192+Math.round(100*slope);
    path(points);
    g.fillStyle='rgb('+(colour>>16)+','+((colour>>8)&255)+','+blue+')';
    g.fill();
    g.strokeStyle='#7e914d';
    g.lineWidth=3.4;
    g.stroke();
  }
  g.globalCompositeOperation='destination-out';
  g.fillStyle='#000';
  path(park);
  g.fill();
  for(const [x,z] of outCentres) g.fillRect(x-54,z-74,108,148);
  for(const {x,z,w,d,a} of farmyards){
    g.save();
    g.translate(x,z);
    g.rotate(a);
    g.fillRect(-w/2,-d/2,w,d);
    g.restore();
  }
  // The terrain extends past the sheet. Leave a transparent texel all
  // around so clamped sampling cannot stretch a furrow to the horizon.
  g.setTransform(1,0,0,1,0,0);
  g.clearRect(0,0,size,1);g.clearRect(0,size-1,size,1);
  g.clearRect(0,0,1,size);g.clearRect(size-1,0,1,size);
  // Let the district ground colour take over at the survey boundary.
  // Without a transparent gutter the last row stretches into the hills.
  g.setTransform(1,0,0,1,0,0);
  g.clearRect(0,0,size,2);
  g.clearRect(0,size-2,size,2);
  g.clearRect(0,0,2,size);
  g.clearRect(size-2,0,2,size);
  const pixels=new Uint8Array(g.getImageData(0,0,size,size).data.buffer);
  canvas.width=0;
  return pixels;
}

// Clip a longitudinal line to an irregular parcel. A concave field
// may have two separate runs at a given offset.
export function furrowRuns(plot,u) {
  const {x,z,angle,points}=plot,c=Math.cos(angle),s=Math.sin(angle);
  const along=([a,b])=>(a-x)*c+(b-z)*s;
  const hits=[];
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const a=points[j],b=points[i],l=along(a),r=along(b);
    if((l<u)===(r<u)) continue;
    const t=(u-l)/(r-l);
    hits.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
  }
  hits.sort((a,b)=>a[1]-b[1]);
  const runs=[];
  for(let i=1;i<hits.length;i+=2) runs.push([hits[i-1],hits[i]]);
  return runs;
}

export const pastureViews=[
  {label:'Village pasture',x:-570,z:-620,yaw:-2.214,pitch:-.13,aliases:'pastwisko wspólne Gemeindeweide cattle'},
  {label:'Wólka dairy pasture',x:-451,z:1551,yaw:-.6,pitch:-.08,aliases:'milk cattle mleczarnia Weide'},
  {label:'Zalesie sheepfold',x:410,z:-686,yaw:.48,pitch:-.11,aliases:'owczarnia Schafstall flock'}
];
