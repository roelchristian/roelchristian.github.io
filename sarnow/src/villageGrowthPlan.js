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

const visitors={
  poorhouse:['Parish poorhouse','przytułek charity Armenhaus'],
  midwife:['Midwife’s cottage','akuszerka Hebamme'],
  grain:['Linen and grain dealers','cloth grain płótno zboże handel tailor baker szewc'],
  prayer:['Jewish prayer room','upper room izba modlitwy Betstube'],
  cooper:['Mill road workshops','cooper wheelwright koszykarz kołodziej carpenter']
};
function frontages(line,rows) {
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
      growthHomes.push({lot,use});
      const step=at(0,d/2+.68);
      growthRoads.push([[gate,at(skew*.15,(Math.abs(offset)+d/2)*.5),step],use?1.85:1.19]);
      if(use && !['cantor','parish','poorhouse','prayer','midwife'].includes(use))
        growthLots.push([...at(3,d/2+.63),2.3,1.15,angle]);
      const visit=visitors[use] || (line===east && distance===rows[0][0] && ['Lower hamlet','przysiółek Weiler']);
      if(visit) growthViews.push({label:visit[0],aliases:visit[1],x:gate[0],z:gate[1],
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
  [784,12,9.8,6.4,-3],
  [816,-12,10.6,6.4,3],
  [816,20,9.3,6.6,-2],
  [846,-21,11.4,6.6,-4],
  [848,21,10.7,6.9,6],
  [880,-19,11.4,6.6,8],
  [882,21,13.8,7.2,-9],
  [906,-15,11.7,6.6,-7],
  [912,17,12.9,7,8],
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
