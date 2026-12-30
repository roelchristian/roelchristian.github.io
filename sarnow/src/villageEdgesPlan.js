// Plates II–IV. Stations are taken from the two runs of frontages in
// settlement() in the atlas. Each starts where the detailed street ends.
// Metres along the road, signed setback, width, depth, turn in degrees,
// then the rear plot (1 boundary, 2 byre, 4 fruit tree, combined).
import {upperRoad,lowerRoad} from './valleyPlan.js';
import {village} from './villagePlan.js';
const upper=[
  [8,-21,11.7,8.6,6,7],
  [27,15,14.4,6.4,-7,7],[29,-13,15.8,6.6,-6,5],[47,19,11.3,6.4,3,1],[52,-21,14.6,6.9,-3,5],
  [72,-20,15.9,7.2,-5,5],[92,-14,13.2,8.9,0,3],[95,15,15.4,8.0,4,5],[119,-21,13.0,7.6,4,7],
  [119,14,10.3,6.0,-4,5],[140,-22,10.6,7.5,-5,3],[148,16,15.8,7.3,-6,7],[164,-16,10.9,6.2,6,5],
  [173,22,13.4,7.3,-3,7],[195,-22,12.5,7.8,8,7],[202,19,10.1,8.9,4,7],[222,-21,13.9,6.7,2,1],
  [228,20,13.0,8.0,0,7],[246,-14,15.1,7.6,4,3],[257,22,11.7,8.1,-3,5],[276,-22,12.1,7.8,-3,7],
  [300,-14,15.8,8.7,2,7],[318,16,10.3,6.9,6,5],[331,-14,11.9,7.6,5,5],[348,17,10.0,8.7,5,7],
  [355,-20,12.5,6.5,-7,3],[384,-21,10.7,8.1,-3,7],[407,-14,15.1,6.8,5,7],[410,15,15.9,7.1,1,7],
  [431,-16,13.0,8.0,4,1],[431,22,13.2,8.0,-1,7],[458,-18,12.0,7.1,3,7],[460,22,16.0,8.6,1,7],
  [486,-14,10.7,6.7,4,7],[513,22,12.8,6.9,1,3],[535,15,14.2,7.8,5,7],[548,-19,11.5,6.7,1,7],
  [559,16,10.3,6.4,1,7],[570,-14,14.6,8.3,4,5],[586,18,14.1,7.5,2,7],[595,-22,10.8,8.7,6,7],
  [613,19,10.7,7.5,-6,5],[625,-19,11.8,6.0,5,5],[638,14,10.0,7.4,1,7],[654,-19,13.0,8.5,-2,5],
  [659,16,15.9,7.4,-7,1],
];
const lower=[
  [19,-23,10.2,6.4,3,7],[64,15,11.3,8.7,2,5],[75,-20,10.7,8.1,2,7],[94,15,12.5,8.4,-3,7],
  [99,-14,10.7,7.0,-5,4],[119,14,10.8,8.3,-5,7],[120,-14,15.1,7.1,-6,7],[139,23,14.2,7.1,6,3],
  [148,-22,11.2,8.5,2,5],[163,20,11.0,6.3,7,7],[174,-18,15.7,8.0,-8,3],[196,-23,11.2,9.0,-7,7],
  [218,-18,11.8,6.5,7,7],[226,23,11.3,8.3,-5,5],[247,-14,10.1,7.5,4,5],[257,14,13.5,8.4,-8,7],
  [268,-14,12.1,7.0,6,7],[281,22,10.5,7.9,-5,7],[290,-19,14.6,8.3,-2,5],[304,22,11.1,6.6,8,7],
  [316,-17,13.5,7.5,-3,3],[341,-14,10.0,6.5,1,5],[363,17,11.0,7.1,-3,5],[365,-21,10.1,6.6,-8,3],
  [435,20,10.7,7.7,3,0],[440,-18,10.4,6.4,-2,5],[465,23,13.7,7.4,4,7],[470,-20,14.9,6.3,-2,3],
  [490,17,15.0,6.0,4,7],[494,-22,14.6,8.1,-6,7],[515,-18,10.7,7.0,4,7],[520,18,13.2,8.3,1,5],
  [539,-20,10.2,8.9,-5,7],[543,13,11.3,6.8,0,7],[573,19,10.5,8.0,2,7],[589,-16,10.9,6.2,-6,7],
  [593,14,13.0,6.6,-1,3],[609,-21,10.7,6.8,-5,7],[620,20,11.4,8.8,4,7],[630,-17,11.6,7.2,1,7],
  [650,19,12.8,8.9,2,5],[651,-20,14.2,8.1,1,7],[675,-16,15.1,6.3,-7,7],[677,22,12.6,6.7,8,7],
  [703,-14,10.9,8.9,0,7],[707,21,11.9,8.4,-8,7],[730,-22,13.0,7.3,-8,5],[771,-17,13.4,8.7,3,7],
  [771,16,11.2,7.7,8,3],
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
function plot(x,z,w,d,a,shed) {
  const lot=[x,z,w,d,a];
  edgeLots.push(lot);
  crofts.push({lot,shed});
}
function frontages(road,sites) {
  for(const [s,v,w,d,turn,back] of sites) {
    const [cx,cz,theta]=station(road,s);
    const facing=theta+(v>0?Math.PI:0),angle=facing+turn*Math.PI/180;
    const c=Math.cos(facing),r=Math.sin(facing),offset=Math.abs(v);
    const at=(u,l)=>[cx+c*u+r*(l+offset),cz+r*u-c*(l+offset)];
    plot(...at(0,0),w,d,angle,false);
    // A worn footway to the threshold. Leave space beside the house
    // for a cart to turn in off the road and reach the threshing floor.
    edgeRoads.push([[[cx,cz],at(0,-d/2-.45)],1.48]);
    if(back&1) {
      // Stop each short return at the wicket and leave the cart
      // entrance alongside it open to the full width of the lane.
      const front=offset>=16&&s%3!==1?-Math.min(offset-6,11.5):-5;
      edgeFences.push([...at(-9.2,front),...at(-9.2,41)]);
      if(front<-5) {
        edgeFences.push([...at(-9.2,front),...at(-1.6,front)]);
        edgeFences.push([...at(1.6,front),...at(5.1,front)]);
      }
    }
    if(back&2) {
      plot(...at(0,25),9.3,5.4,angle+.087,true);
      edgeRoads.push([[at(7,-offset),at(w/2+1.9,-8),at(w/2+1.9,7),at(4,18),at(0,21.45)],1.91]);
    }
    if(back&4) fruitTrees.push(at(0,41));
    // A few fruit trees also shade the forecourts. Keep the shared
    // cart entry and the road verge clear beneath the crowns.
    if(offset>=16 && s%5!==1) fruitTrees.push(at(-w*.39,-d/2-3.8));
    if(offset>=19 && s%3===2) fruitTrees.push(at(w*.29,-d/2-5.7));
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
