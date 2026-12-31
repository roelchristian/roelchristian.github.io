import {roadX} from './regionPlan.js';
// Local origin in the booking hall. The rails run north–south along x.
// The atlas fixes the carriage stop. The station precinct is interpretive.
export const X=4020,Z=-12935,Y=-62;
export const stationViews=[
  {slug:'station',label:'Drohobycz station',x:X,z:Z+35,yaw:0,pitch:.135,aliases:'dworzec kolejowy Bahnhof railway stacja Drohobycz'},
  {slug:'ticket-hall',label:'Ticket hall',x:X,z:Z,yaw:-1.57,pitch:.02,aliases:'kasa bilety Fahrkarten waiting room poczekalnia'},
  {slug:'platform',label:'Railway platform',x:X+10,z:Z-15.9,yaw:-1.18,pitch:.07,aliases:'peron Bahnsteig train parowóz Lokomotive'}
];
export const stationRoads=[
  [[[X,Z+35],[X,Z+22],[X,Z+7.5]],5],
  [[[X-87,Z+22],[X-33,Z+22],[X,Z+22],[X+33,Z+22],[X+86,Z+22]],6],
  ...[-33,33].map(a=>[[[X+a,Z+22],[X+a,Z-11]],4])
];
export const stationLots=[],walls=[],benches=[],lamps=[],sheds=[],columns=[];
const blocks=[];
function solid(x,z,w,d){blocks.push([x,z,w/2,d/2])}
function lot(x,z,w,d){stationLots.push({x:X+x,z:Z+z,w,d})}
function wall(x,z,w,d){walls.push([x,z,w,d]);solid(x,z,w,d)}
function bench(x,z,f){benches.push([x,z,f]);solid(x,z,3.25,.65)}
lot(0,0,48,15);
for(const s of [-1,1]){
  wall(24*s,0,.4,15);
  // Open vestibule and waiting room doors.
  wall(-12.8,s*7.5,22.4,.4);
  wall(6.45,s*7.5,9.7,.4);
  wall(18.7,s*7.5,10.6,.4);
  wall(8,s*4.4,.32,6.2);
  for(const x of [10.1,18.7])bench(x,4.95*s,s);
  bench(s<0?-19:15,-8.45,1);
  for(const x of [6,18,32,52]){
    lamps.push(x*s);solid(x*s,14.5,.46,.46);
  }
  for(const x of [7,14,21,28]){
    columns.push([x*s,-14.8]);solid(x*s,-14.8,.34,.34);
  }
  columns.push([4.7*s,11.5]);solid(4.7*s,11.5,.34,.34);
}
// Clear passage beside the ticket desk into the parcels office.
solid(-8,-.85,.45,13.3);
solid(-10.98,0,1.03,8.4);
export const fittings=[
  [-19,1,5.2,1.42],[-21,-6.51,4,1.4],[-14,-6.51,4,1.4],
  [-23.28,2,1,6],[15.1,0,2.42,1.17],[5.7,-6.41,2.44,1.16],
  [23.15,4.6,1.05,3],[23.15,-4.6,1.05,3],
  [20,-16.18,.88,.88],[-53,-36,25,4.9],[87,-35.9,30,4.1]
];
for(const item of fittings)solid(...item);
solid(-7.7,0,1.24,10);
solid(22.5,0,1.3,1.3);
solid(4.6,5.9,2.4,1.2);
solid(-11,-11.2,3.9,1.58);
for(const [x,z,w,d,h] of [[-70,1,35,15,5.4],[68,1,31,16,6],[-108,-4,12,12,4],[116,-2,26,14,5],[-53,-45,32,13,6],[87,-45,38,14,6]]){
  sheds.push([x,z,w,d,h]);solid(x,z,w,d);lot(x,z,w,d);
}
for(const x of [-128,133]){
  solid(x,-15,1.5,1.5);
  solid(x,-35,1.5,1.5);
}
solid(-36,-43,8,8);
lot(-36,-43,8,8);
// Lime avenue from the last workshops, opening out into the cab stand.
export const stationTrees=[];
for(const s of [-1,1]){
  for(let e=12674;e<12876;e+=17)stationTrees.push([roadX(-e)+s*11.7,-e,10+1.3*Math.sin(e*s)]);
  for(const a of [24,43,64,78])stationTrees.push([X+s*a,Z+32,11+Math.cos(a)]);
}
for(const [x,z,h] of stationTrees)solid(x-X,z-Z,h*.047,h*.047);
export function stationBlocked(x,z,mounted){
  x-=X;z-=Z;
  if(Math.abs(x)>400||z>270||z< -60)return false;
  if(z< -17.1&&z> -34)return true;
  if(mounted&&Math.abs(x)<29&&z<12)return true;
  const r=mounted?.55:.28;
  for(const [a,b,w,d] of blocks)if(Math.abs(x-a)<w+r&&Math.abs(z-b)<d+r)return true;
  return false;
}
