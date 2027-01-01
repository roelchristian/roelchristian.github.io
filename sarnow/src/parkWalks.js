// Metres south and west of the house. Use the same short chords for the
// ground, the cartography and the route finder, including the shared descent.
import {seePoint,seePaths} from './seeWalk.js';
import {eastWalk} from './eastPark.js';
function line(start,...curves){
  const points=[start];
  for(const [a,b,c] of curves){
    const p=points.at(-1),d=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1]);
    const steps=Math.ceil((d(p,a)+d(a,b)+d(b,c))/4);
    for(let i=1;i<steps;i++){
      const t=i/steps,r=1-t;
      points.push(p.map((v,k)=>r*r*r*v+3*r*t*(r*a[k]+t*b[k])+t*t*t*c[k]));
    }
    points.push(c);
  }
  return points;
}

export const highSeat=[-7,836],woodSeat=[179.2,817.7];
export const descent=[246.1,739.6];
export const highWalk=line([92.413360751398,720.473932400427],
  [[62.6,740.9],[35.3,732.2],[5.6,761.9]],
  [[-9.3,774.3],[-71.3,763.2],[-64.4,794.2]],
  [[-58.9,814],[-34.1,804.1],[-7,839]],
  [[27.9,872.3],[76.3,845],[115.9,838.8]],
  [[137,835.1],[159.3,837.6],[179.2,820.7]],
  [[205.2,794.2],[207.7,760.7],descent],
  [[299.4,711.1],[257.3,708.6],[277.1,688.8]],
  [[306.9,659],[196.5,680.1],[147.6617223417553,644.2606767718297]]);
export const woodReturn=line(highWalk[15],
  [[57.7,755.7],[91.1,747.1],[127.1,764.4]],
  [[163.1,781.7],[190.3,775.6],descent]);
// The covered walk takes the place of the former woodland cut-through.
export const {arcade:alderLink,stage:landingWalk,exedra:exedraWalk,bank:seeBankWalk}=seePaths(seePoint);
export const fruitWalk=line([-51,-327],
  [[-103.5,-308.1],[-137,-292],[-180.4,-319.3]],
  [[-223.8,-346.6],[-260.5,-335.4],[-235,-366.4]],
  [[-201.5,-372.6],[-120.9,-336.6],eastWalk[2]]);
export const meadowWalk=line(fruitWalk[0],[[3.1,-317.2],[57.7,-304.5],[105.9453125,-373.81640625]]);
export const ponyRide=line([104.8,-230],
  [[98,-248],[87,-260],[70.1,-267.2]],
  [[116.4,-273.8],[145.3,-286.6],[156.9,-305.6]],
  [[163.5,-327.1],[148.6,-342],[112.2,-350.3]]);
export const ponyTurf=line([77.5,-237.4],
  [[42,-264],[8,-278],[-24.2,-280.8]],
  [[-24.2,-289],[-24.2,-297],[-24.2,-305.6]],
  [[25.4,-292],[66.3,-320.5],[108.5,-366.4]],
  [[207.7,-349],[207.7,-269.7],[138.3,-253.6]],
  [[116,-249],[95,-244],[77.5,-237.4]]);
// Travel north up the stable lane, then west between the limes.
export const returnSweep=line([39.41394622905973,-249.610209984172],
  [[17,-268],[0,-249.8],[0,-227.5]]);
export const grassPaths=new Set([fruitWalk,meadowWalk,woodReturn,ponyRide]);

// Leave the camera just in front of the furniture, facing the prospect.
export const parkVisits=[
  {label:'High walk',slug:'high-walk',x:-7,z:834.5,yaw:.0084,pitch:-.02,aliases:'western heights upper seat'},
  {label:'Woodland prospect',slug:'woodland-prospect',x:178.9,z:816.3,yaw:-.217,pitch:-.01,aliases:'beech wood high seat'},
  {label:'Beech shelter',slug:'beech-shelter',x:135,z:835.2,yaw:0,pitch:.08,aliases:'western walk rain'},
  {label:'Willow cove',slug:'willow-cove',x:181,z:631,yaw:.46,pitch:.09,aliases:'picnic woodland landing'},
  {label:'Fruit walk',slug:'fruit-walk',x:-180.4,z:-319.3,yaw:-.99,pitch:.04,aliases:'ha-ha pears apples'},
  {label:'Pony meadow',slug:'pony-meadow',x:70.1,z:-267.2,yaw:1.05,pitch:.06,aliases:'riding turf horses'}
];

// The beech wood climbs round the head of the alder brook. Both junctions
// lie on surveyed stones of the high ride. Below the spring the direct
// northern shortcut would descend through the watercourse and its steep bank.
import {southernPromenade} from './hillPlan.js';
const beechFork=highWalk.reduce((a,b)=>Math.hypot(a[0]-96,a[1]-845)<Math.hypot(b[0]-96,b[1]-845)?a:b);
export const beechRise=line(beechFork,
  [[73,899],[37,939],[65,997]],
  [[91,1052],[151,1045],[176,1115]],
  [[201,1185],[148,1234],[93,1243]],
  [[55,1249],[36,1245],[8,1240]]);
export const oakReturn=line([27,1288],
  [[99,1302],[172,1298],[226,1250]],
  [[280,1202],[345,1191],[337,1090]],
  [[330,1002],[272,1002],[231,961]],
  [[190,920],[217,877],[179.2,820.7]]);
// A wicket in the old split-oak boundary leads back to the Deer Walk.
// Tie the eastern end to the far landing, clear of both bridge parapets.
export const southWicket=[363.38461538461536,280];
export const pastureWalk=line(southernPromenade[36],
  [[373,46],[382,72],[386,105]],
  [[390,138],[415,181],[406,214]],
  [[397,247],[381,264],southWicket],
  [[350,292],[335,301],[(921-565)/1.1,(953-617)/1.1]]);
// Join the existing chapel walk and breakfast gate. The lawn is a single
// sweep of turf, with the handcart way hidden beyond the eastern hornbeams.
export const lawnWalk=line([114,-50.5],
  [[119,-71],[116,-115],[142,-125]],
  [[168,-135],[182,-107],[180,-71]],
  [[178,-35],[173,-8],[139.203125,10.90625]]);
export const outerWalks=[[beechRise,2.35],[oakReturn,2.3],[pastureWalk,1.95],[lawnWalk,2.25]];
export const outerVisits=[
  {label:'Beech glade',slug:'beech-glade',x:65,z:997,yaw:2.3,pitch:.02,aliases:'western woodland clearing west park'},
  {label:'Oak shelter',slug:'oak-shelter',x:226,z:1250,yaw:-1.1,pitch:-.025,aliases:'west wood high ride shelter'},
  {label:'Upper hay walk',slug:'upper-hay-walk',x:406,z:214,yaw:-2.76,pitch:-.052,aliases:'south park pasture Belweder'},
  {label:'Deer wicket',slug:'deer-wicket',x:381,z:263.4,yaw:-2.29,pitch:-.065,aliases:'south park walk timber gate'}
];
