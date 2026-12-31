// Plates II–IV establish the road, reaches and number of holdings. Each
// row fixes the position within a reach, including the houses built behind
// a divided frontage. Distances are measured from the end of the main street.
// Station, signed setback, eaves, depth, turn, plot flags, optional gate station and
// rear court depth. Repeated gate stations on one bank share one entrance.
// Plot flags combine side rail (1), deep orchard (2), wide lane past the
// poultry pen or laundry (4), and treeless forecourt (8).
// Keep household order stable for the fittings in domesticPlan.
import {upperRoad,lowerRoad} from './valleyPlan.js';
import {village} from './villagePlan.js';
const upper=[
  [8,-21,11.7,8.6,6,1,17,22],
  [26,17,14.4,6.4,-5,1,36,17],
  [30,-15,15.8,6.6,-3,0],
  [44,27,11.3,6.4,-86,1,36],
  [55,-27,14.6,6.9,14,0],
  [73,-14,15.9,7.2,-5,0],
  [97,-18,13.2,8.9,4,0,108,32],
  [97,12,15.4,8.0,-2,0],
  [117,-19,13.0,7.6,-2,1,108,19],
  [115,16,10.3,6.0,9,0],
  [149,-31,10.6,7.5,94,0,141,21],
  [140,24,15.8,7.3,6,0,152,26],
  [163,-14,9.3,5.6,-4,1],
  [165,19,13.4,7.3,4,0,152,19],
  [181,-17,12.5,7.8,-2,0,171,17],
  [185,32,10.1,8.9,87,0,195,22],
  [199,-13,13.9,6.7,1,0],
  [217,15,13.0,8.0,3,1,229,30],
  [221,-22,15.1,7.6,-7,1,231,26],
  [245,19,11.7,8.1,6,0],
  [268,-16,12.1,7.8,-2,1,279,20],
  [291,-23,15.8,8.7,2,8,279,29],
  [296,12,10.3,6.9,-1,1],
  [314,-19,11.9,7.6,2,2],
  [314,23,10.0,8.7,-82,2,305,20],
  [331,-19,12.5,6.5,-1,0,342,24],
  [353,-15,10.7,8.1,5,1,342,16],
  [388,-33,15.1,6.8,78,1,378,26],
  [387,17,15.9,7.1,-10,1,398,22],
  [403,-14,9.3,5.6,4,0],
  [421,27,13.2,8.0,10,1,410,33],
  [437,-14,12.0,7.1,3,1,449,29],
  [452,13,16.0,8.6,-2,1,439,24],
  [473,-19,10.7,6.7,-6,1,483,20],
  [493,25,12.8,6.9,-84,4,482,18],
  [517,15,14.2,7.8,1,1,504,21],
  [550,-22,11.5,6.7,-8,0,560,25],
  [550,31,10.3,6.4,12,0,562,24],
  [578,-12,14.6,8.3,2,1],
  [581,18,14.1,7.5,-5,1,570,18],
  [603,-27,10.8,8.7,89,0,593,22],
  [599,12,9.7,5.9,-2,1],
  [618,-13,9.7,5.9,-1,1],
  [626,21,10.0,7.4,3,1,637,32],
  [638,-17,13.0,8.5,-6,1],
  [673,30,15.9,7.4,-15,1],
];
const lower=[
  [23,-19,10.2,6.4,5,1,13,26],
  [59,14,11.3,8.7,-3,1],
  [70,-19,10.7,8.1,2,0,58,21],
  [88,18,12.5,8.4,5,1,99,28],
  [97,-15,10.7,7.0,-5,0],
  [110,15,10.8,8.3,1,0,99,21],
  [114,-24,15.1,7.1,-4,0,126,21],
  [136,26,14.2,7.1,89,4,145,19],
  [143,-16,11.2,8.5,-1,1],
  [156,19,11.0,6.3,2,0,167,27],
  [168,-14,15.7,8.0,4,1,156,22],
  [191,-27,11.2,9.0,83,0,182,24],
  [216,-21,11.8,6.5,-8,1,229,26],
  [209,12,11.3,8.3,3,1],
  [235,-13,9.7,5.9,6,0],
  [237,19,13.5,8.4,9,1,249,23],
  [257,-22,12.1,7.0,-3,0,267,29],
  [260,14,10.5,7.9,-5,0,249,17],
  [281,-14,14.6,8.3,-2,1],
  [291,29,11.1,6.6,81,0,300,23],
  [303,-19,13.5,7.5,1,1,315,24],
  [327,-14,10.0,6.5,-2,1],
  [337,17,11.0,7.1,1,1],
  [360,-22,10.1,6.6,8,0,370,29],
  // Keep the field road and its long open verges at the bend.
  [431,12,9.7,5.9,0,0],
  [448,-11,9.7,5.9,-2,1],
  [449,27,13.7,7.4,-80,1,440,20],
  [468,-19,14.9,6.3,-6,0,480,30],
  [488,16,15.0,6.0,-1,1,502,22],
  [493,-28,14.6,8.1,-3,0,480,18],
  [511,-14,10.7,7.0,1,0,522,25],
  [509,12,9.3,5.6,3,0],
  [548,-18,10.2,8.9,7,1,537,20],
  [520,33,11.3,6.8,85,0,531,19],
  [565,13,10.5,8.0,3,0,577,27],
  [573,-24,10.9,6.2,-8,1,583,18],
  [590,20,13.0,6.6,-2,0,577,22],
  [596,-18,10.7,6.8,6,1,583,30],
  [612,28,11.4,8.8,-81,0,603,21],
  [624,-16,11.6,7.2,1,1,614,20],
  [628,14,9.7,5.9,2,0],
  [650,-20,14.2,8.1,-3,0,637,28],
  [681,-15,15.1,6.3,-1,1,670,23],
  [649,19,12.6,6.7,-5,1,661,17],
  [706,-27,10.9,8.9,88,1,697,26],
  [675,24,11.9,8.4,12,0,661,31],
  [728,-13,9.7,5.9,2,1],
  [786,-29,13.4,8.7,-13,1,798,24],
  [697,13,11.2,7.7,3,0,687,20],
];

export const edgeLots=[],edgeFences=[],edgeRoads=[],edgeViews=[];
export const crofts=[],fruitTrees=[];
function station(road,distance) {
  for(let i=1;i<road.length;i++) {
    const [x,z]=road[i-1],dx=road[i][0]-x,dz=road[i][1]-z;
    const length=Math.hypot(dx,dz);
    if(distance<=length) return [x+dx*distance/length,z+dz*distance/length,Math.atan2(dz,dx)];
    distance-=length;
  }
}
export const yards=[];
function plot(x,z,w,d,a,shed,kind='shed',doorU=0) {
  const lot=[x,z,w,d,a];
  edgeLots.push(lot);
  crofts.push({lot,shed,kind,doorU});
}

// The cottage can face the street or its own working yard. A gate serves
// the footpath as well as the cart lane, which passes the end of the house.
function frontages(road,sites) {
  const entrances=new Map();
  for(const [s,v,w,d,turn,flags,gate,depth] of sites) {
    const [cx,cz,theta]=station(road,s),offset=Math.abs(v);
    const facing=theta+(v>0?Math.PI:0),c=Math.cos(facing),r=Math.sin(facing);
    const at=(u,l)=>[cx+c*u+r*(l+offset),cz+r*u-c*(l+offset)];
    const side=gate?Math.sign((s-gate)*v):s%2?1:-1;
    const a=turn*Math.PI/180,angle=facing+a;
    const gable=Math.abs(turn)>60;
    const kind=gable?'gable':w>=14?'longhouse':w<10||s%4===0?'timber':'cottage';
    const doorU=kind==='longhouse'?(s%2?-.12:.11)*w:kind==='timber'?.065*w:0;
    plot(...at(0,0),w,d,angle,false,kind,doorU);

    const path=(u,l)=>at(u*Math.cos(a)-l*Math.sin(a),-u*Math.sin(a)-l*Math.cos(a));
    const step=path(doorU,d/2+.84);
    const [gx,gz,b]=station(road,gate??(s+turn*.55));
    const key=gate&&Math.sign(v)*gate;
    let fork=entrances.get(key);
    if(!fork) {
      const verge=Math.sign(v)*(gate?5.25:7);
      fork=[gx-Math.sin(b)*verge,gz+Math.cos(b)*verge];
      if(gate) {
        entrances.set(key,fork);
        edgeRoads.push([[[gx,gz],fork],2.65]);
      }
    }
    const lane=side*(gable?d/2+(flags&4?7.6:3.8):w/2+3.3);
    const elbow=at(lane,gable?0:-d/2-2.5);
    const drive=gable?[fork,at(lane,-w/2-2),elbow]:[fork,elbow];
    if(gable) {
      edgeRoads.push([[elbow,step],1.27]);
    } else if(gate) {
      edgeRoads.push([[elbow,path(doorU+side*1.3,d/2+1.75),step],1.31]);
    } else edgeRoads.push([[[gx,gz],fork,step],1.22]);

    if(depth) {
      // Some byres enclose one side of a court. Others stand across
      // the back, a little off the line of the dwelling.
      const flank=depth>=21 && s%3===0;
      const barn=depth>=26;
      const width=barn?11+s%5*.62:7.1+s%6*.52,length=barn?6.4:4.3+s%4*.45;
      const u=flank?-side*6.8:side*(s%7-3);
      const t=flank?-side*Math.PI/2:(s%9-4)*.044;
      const end=at(u-Math.sin(t)*(length/2+1.25),depth-Math.cos(t)*(length/2+1.25));
      plot(...at(u,depth),width,length,facing+t,true,barn?'barn':depth<19?'shed':'byre');
      const clear=(gable?w:d)/2+3;
      const mid=(clear+depth-length/2)/2;
      yards.push([...at(flank?side*2:side*1.1,mid),flank?10:width+1,Math.max(5,(depth-clear)*.8),facing]);
      drive.push(at(lane,clear),at(side*4,mid),end);
    }
    if(gate) edgeRoads.push([drive,2.28]);

    // The uncluttered bank opposite the cart lane sometimes carries a
    // short return. Older rails continue out into small orchards.
    const bound=-side*Math.max((gable?d:w)/2+3.6+s%4*.6,depth?10.7:8);
    const front=Math.max(6.5-offset,-(gable?w:d)/2-4.7);
    const rear=(depth||11)+9+s%13;
    if(flags&1) {
      edgeFences.push([...at(bound,front),...at(bound+(s%5-2),rear)]);
      if(offset>=18&&s%3) edgeFences.push([...at(bound,front),...at(-side*2.7,front)]);
      if(s%4===1) edgeFences.push([...at(bound+s%5-2,rear),...at(side*3,rear+1)]);
    }
    if(s%4!==0) {
      const row=(depth||9)+13+s%9+(flags&2?5:0);
      fruitTrees.push(at(-side*3,row));
      if(s%3) fruitTrees.push(at(side*3,row+2+s%5));
      if(s%5===0) fruitTrees.push(at(1,row+10),at(-5,row+11));
    }
    if(offset>19 && !gable && !(flags&8)) fruitTrees.push(at(-side*w*.32,9-offset));
  }
}
frontages(upperRoad,upper);
frontages(lowerRoad,lower);

// Plate IX shows the smith's granary and the coach shed behind the
// brick house. Keep the cart entrances on the east of both plots.
plot(...village(193,397),5.3,4.4,-.03,true);
plot(...village(801,468),10,5,0,true);
edgeRoads.push([[[212,405],[210,398],[199,397]].map(p=>village(...p)),1.52],
  [[[806,535],[817,518],[818,488],[815,470],[807,468]].map(p=>village(...p)),2.19]);

// A path round the priest's fence uses the gap west of the school.
// The uphill walk passes between the gate piers to the cemetery cross.
edgeRoads.push(
  [[[-779.59,-107.2],[-781,-110],[-787,-109],[-801,-110],[-811,-107],[-812,-77],[-810,-43],[-795,-30],[-765,-8],[-748,-9],village(272,371)],1.67],
  [[[-812,-77],[-824,-75],[-838,-74]],1.27],
  [[[-801,-110],[-813,-132],[-815,-176],[-797,-198],[-779,-206],[-742,-214],[-720,-218],village(737,459)],1.7]
);
for(const [label,road,distance,look] of [['Upper village',upperRoad,499,-1],['Eastern crofts',lowerRoad,550,1]]) {
  const [x,z,a]=station(road,distance);
  edgeViews.push({label,x,z,yaw:a+look*Math.PI/2+.2,pitch:.016});
}
edgeViews.push({label:'Burial ground',aliases:'cemetery churchyard graves cmentarz',x:-811.45,z:-77.05,yaw:-1.69,pitch:.01});
