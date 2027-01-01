// These infill sites belong to the 1885 walk, outside the original frontage
// register. Distances along each lane, signed setback, eaves, depth, skew in
// degrees and (occasionally) the occupation of the householder.
import {villageRoads} from './villagePlan.js';
import {upperRoad,lowerRoad,valleyRoads} from './valleyPlan.js';
export const growthRoads=[],growthLots=[],growthViews=[],growthHomes=[];
function lane(width,...points) {
  growthRoads.push([points,width]);
  return points;
}
const parish=lane(2.4,[-813,-132],[-830,-153],[-832,-193],[-845,-228],[-853,-267.6]);
const trades=lane(3.22,villageRoads[8][0][6],[-745,-307],[-792,-295],[-824,-278],[-873,-260],[-904,-247]);
const orchard=lane(2.92,[-795,-30],[-831,-6],[-846,40],[-856,75],[-881,122],[-888,176],[-915,237]);
const meadow=lane(3.05,villageRoads[14][0][2],[-683,176],[-712,222],[-729,277],[-748,309],[-755,350]);
// Leave the wet ground alongside the river and the small fishpond open.
// Both short lanes share the fork above the houses, clear of the field road.
const lower=lane(2.74,lowerRoad[3],[-516,-786],[-545,-763],[-554,-645]);
const east=lane(2.85,lower[1],[-516,-830],[-505,-876],[-472,-920]);
const mill=villageRoads[14][0],drohobycz=valleyRoads[3][0],upper=upperRoad;

export const settlementViews=[];
const visitors={
  teacher:["School gardens","szkoła nauczyciel Schulgärten"],
  carrier:["Carriers’ yard","furmani Fuhrmannshof transport"],
  orchardist:["Upper Sarnów","Sarnów Górny Ober-Sarnów orchard"],
  smithy:["Lower Sarnów","Sarnów Dolny Unter-Sarnów forge kuźnia Schmiede"],
  poorhouse:['Parish poorhouse','przytułek charity Armenhaus'],
  midwife:['Midwife’s cottage','akuszerka Hebamme'],
  grain:['Linen and grain dealers','cloth grain płótno zboże handel tailor baker szewc'],
  prayer:['Jewish prayer room','upper room izba modlitwy Betstube'],
  cooper:['Mill road workshops','cooper wheelwright koszykarz kołodziej carpenter']
};
function frontages(line,rows,views=growthViews,lowerValley=false) {
  for(const [distance,offset,w,d,skew,use] of rows) {
    let s=distance+(line===lower?24:0);
    for(let j=1;j<line.length;j++) {
      const [a,b]=line[j-1],dx=line[j][0]-a,dz=line[j][1]-b,L=Math.hypot(dx,dz);
      if(s>L) {s-=L;continue;}
      const gate=[a+dx*s/L,b+dz*s/L];
      const x=gate[0]-dz*offset/L,z=gate[1]+dx*offset/L;
      const angle=Math.atan2(dz,dx)+(offset>0?Math.PI:0)+skew*Math.PI/180;
      const lot=[x,z,w,d,angle],c=Math.cos(angle),t=Math.sin(angle);
      const at=(u,v)=>[x+c*u-t*v,z+t*u+c*v];
      growthLots.push(lot);
      growthHomes.push({lot,use,lowerValley});
      const step=at(0,d/2+.68);
      growthRoads.push([[gate,at(skew*.15,(Math.abs(offset)+d/2)*.5),step],use?1.85:1.19]);
      if(use && !['cantor','parish','poorhouse','prayer','midwife','teacher','orchardist'].includes(use))
        growthLots.push([...at(3,d/2+.63),2.3,1.15,angle]);
      const visit=visitors[use] || (line===east && distance===rows[0][0] && ['Lower hamlet','przysiółek Weiler']);
      if(visit) views.push({label:visit[0],aliases:visit[1],x:gate[0],z:gate[1],
        yaw:Math.atan2(x-gate[0],gate[1]-z),pitch:.04});
      break;
    }
  }
}
frontages(parish,[
  [15,-17,15,7.5,-2,'poorhouse'],
  [39,-21,11,7.2,-9,'midwife'],
  [59,-16,11,7,-3,'parish'],
  [61,15,11,6.6,2,'cantor'],
  [81,12,12,7.1,-2],
  [83,-16,8.7,6.4,0],
  [103,14,11.5,7.1,-6],
  [105,-20,8.5,6,2],
  [123,15,9.1,6.1,-7],
  [127,-17,11.4,6.8,3]
]);
frontages(trades,[
  [18,15,11,7.2,5,'grain'],
  [36,12,11,7.1,-9,'cloth'],
  [40,-13,11,6.8,4,'dealer'],
  [62,-16,11,6.8,3,'tailor'],
  [62,13,11,7.2,-8,'prayer'],
  [78,21,11,6.5,5,'cobbler'],
  [88,-18,11,7,-2,'baker'],
  [100,13,11,7.1,-7,'saddler'],
  [110,-13,11,6.7,-6,'butcher'],
  [116,12,11,6.6,6,'stoves'],
  [132,19,10.3,6.7,-4],
  [148,13,9.6,6.7,0],
  [186,-16,8,5.8,-7]
]);
frontages(mill,[
  [70,-16,11,6.8,8,'basket'],
  [70,21,11,6.9,-9,'brooms'],
  [98,-15,11,7,6,'cooper'],
  [110,19,11,6.7,-9,'carpenter'],
  [128,-18,11,6.6,2,'wheelwright'],
  [140,19,12,7.1,3],
  [154,-13,11,6.7,-3],
  [166,17,10,6.3,-9],
  [176,-14,13.3,7.2,-7],
  [186,15,11.5,7.3,1],
  [206,-13,11.2,6.7,8],
  [220,13,9.4,6.2,2],
  [232,-16,9,6.4,-7],
  [242,12,10.6,7,8],
  [262,-16,12.4,7.2,8]
]);
frontages(orchard,[
  [14,-15,11,7,0,'weaver'],
  [14,14,11.4,7.3,6],
  [38,-17,10.5,6.5,-3],
  [38,14,10.9,6.5,9],
  [68,-22,13.7,7.4,3],
  [72,15,11.5,7.1,-8],
  [92,-21,10.9,6.5,6],
  [212,-16,10.3,6.6,6],
  [292,-18,10.9,6.5,5]
]);
frontages(meadow,[
  [37,-19,13,7.4,4],
  [43,17,12.7,7.4,0],
  [65,-19,10.7,6.8,2],
  [75,15,12.5,7.4,-4],
  [89,-18,14.5,7.7,-8],
  [101,14,11.2,6.9,-8],
  [121,-18,13.2,7.6,7],
  [125,17,12.8,7.6,7],
  [145,-15,14.7,8.1,5],
  [175,16,12.8,7.3,-7],
  [179,-15,13.7,7.6,-7],
  [199,22,12.4,7.2,-7],
  [209,-15,10.7,6.7,9]
]);
frontages(lower,[
  [18,-18,11,7.1,-2],
  [18,13,9.6,6.8,-9],
  [42,13,9.8,6.1,-7],
  [44,-11,8.3,6.4,-1],
  [62,18,9.9,6.4,-5],
  [74,-20,10,6.3,-3],
  [92,12,11.6,7.2,3],
  [102,-13,11.5,6.6,-8],
  [116,12,8.6,6.2,2],
  [124,-13,10.9,6.6,-6],
  [140,19,10.7,7,9],
  [152,-12,11.1,6.6,-3]
]);
frontages(east,[
  [18,-10,7.6,6.2,0],
  [28,20,9.8,6.5,-2],
  [42,-15,8.8,6,4],
  [50,21,10,6.8,-1],
  [68,-19,8,6,-1],
  [68,15,9.4,6.4,-6],
  [92,-13,11,6.5,8],
  [96,11,7.5,6,-2],
  [114,-18,9.8,6.2,-2],
  [119,9,10.6,6.6,9]
]);
frontages(upper,[
  [784,-20,11.9,7.1,3],
  [792,15,9.8,6.4,-3],
  [812,-31,10.6,6.4,3],
  [816,20,9.3,6.6,-2],
  [846,-21,11.4,6.6,-4],
  [855,17,10.7,6.9,6],
  [880,-19,11.4,6.6,8],
  [889,29,13.8,7.2,-9],
  [906,-15,11.7,6.6,-7],
  [914,14,12.9,7,8],
  [934,-18,11.6,7.2,-7],
  [936,19,10.7,6.5,1],
  [960,-17,13.5,7.5,8],
  [970,13,12.8,7.6,-6],
  [986,-15,10.3,6.9,-1],
  [998,14,9.2,6.4,5]
]);
frontages(drohobycz,[
  [155,-11,8.1,5.7,-8],
  [155,12,9.8,6.4,1],
  [179,-18,9.9,6.7,3],
  [183,19,9.8,6.1,-3],
  [209,-19,8.7,6.1,-6],
  [211,19,8.3,6.3,2],
  [233,-16,12.5,6.9,6],
  [237,12,10.3,6.4,1],
  [263,-17,8,6,-7],
  [263,12,10.1,6.7,-5],
  [285,-12,12.1,6.7,-6],
  [293,19,10.9,6.8,7],
  [315,-15,12.3,7.4,5],
  [321,20,11.4,7.3,-1],
  [343,16,9.6,6.2,8],
  [345,-15,9.6,6.8,4],
  [375,-16,8.4,6.2,-2]
]);

// The older frontage numbers (and therefore domestic fittings) stay fixed.
// Small lanes follow the backs of the tradesmen’s properties and school.

const rear=lane(3.4,trades.at(-1),[-897,-303],[-858,-328],[-813,-351],[-774,-354]);
const schoolLane=lane(2.9,trades.at(-1),[-922,-193],[-913,-124],[-877,-51],orchard[1]);
const ridge=lane(3.1,[-1188.12,1068.17],[-1205,1012],[-1192,910],[-1260,889]);
const bankLane=lane(3.5,lowerRoad[5],[-294,-1246],[-345,-1293],[-364,-1349]);
frontages(rear,[
  [22,12,10.1,7.0,9],
  [27,-14,11.4,6.9,-9],
  [46,13,10.4,6.6,10],
  [54,-19,11.5,6.3,0,'linen'],
  [78,12,11.5,6.9,-4,'carrier'],
  [76,-14,8.8,6.9,8],
  [101,14,11.1,7.9,-9],
  [97,-12,12.2,6.9,11],
  [129,11,8.4,6.6,-1],
  [122,-15,11.5,6.2,-5,'fodder'],
  [148,15,10.1,7.7,3],
  [155,-13,10.1,7.8,-5],
  [181,13,12.1,6.2,2],
],settlementViews);
frontages(schoolLane,[
  [17,20,9.1,7.9,6],
  [29,-18,11.1,7.5,6],
  [53,-13,11.5,7.7,5],
  [54,15,8.9,7.0,5],
  [77,13,8.4,7.0,-11],
  [80,-20,11.0,7.4,9],
  [104,19,9.8,6.4,7],
  [112,-12,9.2,6.7,1],
  [137,14,10.5,6.0,9],
  [150,-19,8.7,6.1,9],
  [173,14,10.0,7.5,2],
  [190,-18,12.0,7.2,1,'teacher'],
  [217,18,8.9,7.1,-8],
  [239,16,8.7,5.9,-9],
],settlementViews);
frontages(ridge,[
  [195,17,15.7,7.9,7],
  [46,-14,13.4,6.9,0],
  [69,29,12.0,6.8,-6],
  [81,-27,12.7,6.2,10],
  [114,16,11.5,6.4,-7],
  [155,-15,12.4,5.9,-2],
],settlementViews);
frontages(upper,[
  [1066,-25,11.6,6.4,5],
  [1085,15,13.0,7.7,11],
  [1098,-23,15.9,7.7,-11],
  [1122,18,14.6,7.1,2],
  [1159,-25,14.9,6.3,-4],
  [1184,14,14.8,7.8,-2],
  [1192,-24,13.9,6.9,-10],
  [1275,18,14.9,7.4,-2],
  [1290,-18,12.2,6.9,1],
  [1311,22,14.7,7.6,-8,'orchardist'],
  [1333,-17,15.0,6.1,-11],
  [1380,17,13.4,7.9,4],
  [1396,-28,13.1,6.8,10],
  [1427,21,13.1,6.6,7],
  [1442,-20,13.0,6.8,-4],
  [1499,15,15.0,7.4,-6],
  [1531,-21,12.2,6.7,1],
  [1555,14,16.1,6.8,6],
],settlementViews);
frontages(bankLane,[
  [24,-12,9.4,7.2,-4],
  [33,18,10.9,7.6,-10],
  [52,-19,10.3,7.4,-8],
  [58,13,9.4,6.9,5],
  [76,-14,8.5,6.6,-5],
  [83,18,11.5,7.3,9,'wright'],
  [95,-19,11.9,6.2,-5],
  [115,11,10.6,5.9,-5],
  [126,-12,11.5,6.3,-8,'oats'],
  [139,18,9.1,6.7,4],
  [147,-14,9.4,7.0,1],
  [158,20,8.7,6.2,-9],
  [172,-16,10.9,7.8,-11],
  [181,11,10.8,7.4,8],
],settlementViews,true);
frontages(lowerRoad,[
  [818,16,11.1,6.2,5],
  [841,-18,11.3,6.6,3],
  [857,19,11.7,6.2,-8],
  [902,14,9.3,7.6,-11],
  [909,-18,10.2,6.8,5],
  [925,20,11.5,7.6,8,'tavern'],
  [937,-17,11.7,6.3,7],
  [955,13,8.6,7.5,-5],
  [977,-17,10.8,6.7,-1],
  [991,16,10.5,6.8,0],
  [1008,-15,11.4,6.3,-8],
  [1025,12,11.8,7.6,-1,'smithy'],
  [1033,-19,11.1,7.2,4],
  [1054,19,8.5,7.2,-5],
  [1080,-13,12.0,6.8,3],
  [1095,16,8.6,6.9,-4],
  [1110,-13,9.9,7.5,0],
  [1124,11,10.7,6.6,-8],
  [1139,-19,10.9,7.2,-1],
  [1158,19,12.2,6.9,3],
  [1178,18,11.2,7.9,9],
  [1206,-14,9.5,7.7,2],
  [1249,19,11.3,6.9,-3],
  [1266,-16,12.1,7.2,9],
  [1304,11,11.0,6.9,10],
  [1332,-14,9.0,6.0,6],
  [1353,16,12.3,7.9,10],
  [1368,-18,8.7,7.0,9],
  [1383,19,11.4,6.4,-3],
  [1399,-17,11.5,6.7,-5],
],settlementViews,true);

// Keep the surveyed and furnished addresses stable. The labourers live
// outside the west wall, on a lane that opens before the wheelwright.
export const labourLane=lane(3.35,[-855,767],[-856,801],[-842,819],[-804,826],[-803,905]);
export const labourStart=growthHomes.length;
frontages(labourLane,[
  [61,16,9.0,5.9,-4],[82,17,10.2,6.2,4],[79,-15,8.7,5.8,0],
  [119,-12,9.1,6.1,-5],[133,17,8.8,5.7,8],[152,-14,10.4,6,2],
  [163,16,9.2,6.4,-6],[171,-16,8.6,5.9,0]
]);
export const upperStart=growthHomes.length;
// First scattered holdings on the rise. Leave the low side of the
// hollow unbuilt. The two orchard families share the lane to the press.
frontages(upper,[
  // Leave both cart entrances to the upper crofts free of the grain shed.
  [547,18,12.4,6.8,-5],[636,-34,10.3,6.1,8],[684,17,14.9,7.6,-6],
  [733,-23,9.2,5.9,3],[1226,-16,11.8,6.6,-4,'dealer'],
  [1468,31,11,6.7,-8],[1602,-19,8.9,5.8,-11],[1680,32,12,6.2,7]
]);
const fruitLane=lane(3.15,[-1324.4,1224.55],[-1360,1194],[-1394,1178],[-1436,1180]);
frontages(fruitLane,[[50,15,12.4,7,3],[80,-19,13.4,6.6,-7],[104,16,9,6,5]]);
const woodLane=lane(3.4,[-1556,1490.33],[-1598,1476],[-1651,1451],[-1680,1421]);
frontages(woodLane,[[46,20,10.4,6.5,6],[81,-19,8.6,5.6,-3],[118,13,9.2,5.9,8]]);
