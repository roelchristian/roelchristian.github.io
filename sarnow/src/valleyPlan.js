import {nahujApproach} from './districtPlan.js';
import {forestJoin} from './medPlan.js';
// Plate II. Convert eastings and southings to the walk's south/west axes.
// Keep the final survey stations on IV and XVI at the joins.
import {highRoad} from './villagePlan.js';
export {valleyLimit,toEdge} from './forestPlan.js';
export const warningDistance=450;
export const returnDistance=100;
export function warning(distance) {
  const t=Math.max(0,Math.min(1,(warningDistance-distance)/(warningDistance-returnDistance)));
  return t*t*(3-2*t);
}
const trace=points=>points.map(([e,s])=>[s,-e]);
export const upperRoad=[highRoad[0],...trace([[-218,-787],[-407,-911],[-586,-985],
  [-990,-1120],[-1690,-1730],[-2380,-2230]])];
// The older settlement follows the south bank. The first interruption
// in the croft frontages is the lane to the new threshing yards.
export const lowerRoad=[highRoad.at(-1),...trace([[470,-471],[571,-465],[778,-440],
  [956,-379],[1220,-230],[1740,88],[2250,145]])];
export const valleyRoads=[[upperRoad,7.6],[lowerRoad,7.6]];
// Ease the long cart-road bends through their fixed forks. Short chords
// either side of a bridge keep the central span exactly on the deck axis.
function track(width,...points) {
  const line=[];
  const length=([x,z],[u,v])=>Math.hypot(u-x,v-z);
  const tangent=(a,b,c)=>{
    const k=Math.min(length(a,b),length(b,c))/length(a,c);
    return [(c[0]-a[0])*k,(c[1]-a[1])*k];
  };
  for(let i=1;i<points.length;i++) {
    const a=points[i-1],b=points[i],n=Math.ceil(length(a,b)/16);
    const u=tangent(points[i-2]??a,a,b),v=tangent(a,b,points[i+1]??b);
    for(let j=0;j<n;j++) {
      const t=j/n,f=t*t*(3-2*t);
      line.push(a.map((x,k)=>x+(b[k]-x)*f+t*(1-t)*((1-t)*u[k]-t*v[k])));
    }
  }
  line.push(points.at(-1));
  valleyRoads.push([line,width]);
  return line;
}
// Timber carts and the Drohobycz road retain their original junctions.
export const timberRoad=track(5.4,[-340/1.1,877/1.1],[-299,862],[-308,974],
  [-356,1130],[-400,1330],[-475,1555]);
track(4.6,highRoad.at(-1),[-517,-401],[-581,-410],[-620,-410],[-635,-410],
  [-702,-382],[-719.34,-376.73],[-833,-481],[-952,-605],[-978,-677],[-984,-723],
  [-1023,-802],[-1172,-983],[-1450,-1150]);
const eastFork=[135,-745],fieldEnd=[1230,-1240];
track(4.5,lowerRoad[3],[-390,-778],[-302,-765],[-183,-750],[-65,-742],eastFork,[255,-837],[443,-1010],[840,-1120],
  fieldEnd,[1620,-1294],[1970,-1320]);
track(4.3,eastFork,[149,-605],[184,-465]);

// Skirt the eastern shoulder of the Belweder instead of cutting through
// the steep face. Between the pond and the head of the brook, swing
// round the foot of the long south-west spur before turning west.
const fieldFork=[1240,-635];
export const southRoad=track(nahujApproach[1],[465/1.1,-309/1.1],[431,-330],[467,-405],[526,-449],
  [551,-526],[578,-623],[632,-697],[708,-750],[784,-782],
  [852,-789],[918,-778],[976,-756],[1072,-700],[1154,-656],fieldFork,
  [1335,-578],[1380,-471],[1410,-296],[1470,-252],[1550,-207],[1630,-198],
  [1710,-165],[1810,-100],[1855,-49],[1864,6],[1862,59],[1874,122],
  [1880,184],[1862,288],[1857,388],[1854,460],[1850,579],[1867,682],
  [1885,770],[1886,801],[1893,923],[1910,1040],[2030,1178]);
// A short cross-field lane meets the eastern cart road at right angles.
export const fieldLane=track(3.7,fieldFork,[1257,-753],[1291,-906],[1277,-1082],fieldEnd);

// Beyond the final survey stations, carry the six outward roads into
// the forest. The same bends guide the horse, map and planting clearances.
export const forestRoads=[];
function extend(i,end,...bends) {
  const [line,width]=valleyRoads[i];
  if(end) line.push(end);
  // Set the southern wayside find back on the last forest straight.
  const start=line===southRoad?[1910,1040]:line.at(-2);
  forestRoads.push([[start,line.at(-1),...bends],width]);
  line.push(...bends);
}
extend(0,null,[-2360,2520],[-2510,2650],[-2620,2820],[-2704,2892]);
extend(1,null,[175,-2400],[206,-2590],[182,-2780],[197,-2930],[294,-3314]);
extend(2,[-540,2290],[-550,2430],[-532,2570],[-568,2770],[-576,2980],[-547,3186]);
extend(3,[-2300,-1690],[-2460,-1775],[-2600,-1825],[-2797,-1962]);
// Keep the forest ride endpoints, splitting its long straight at the lower village turn.
valleyRoads[3][0].splice(valleyRoads[3][0].length-4,0,forestJoin);
extend(4,[2310,-1720],[2450,-1830],[2600,-1880],[2764,-1979]);
// Ease the last descent across the face of the wooded divide.
extend(6,[2310,1586],[2400,1690],[2448,1722],[2461,1727],[2474,1726],
  [2566,1703],[2579,1704],...nahujApproach[0]);
const [[,,[x,z],[u,v]]]=forestRoads[2];
export const woodView={label:'Forest ride',x,z,yaw:Math.atan2(u-x,z-v),pitch:.03};

// Staw Długi. Two separate junctions on the south road keep the return
// lane clear of the outward drive. The path shares only its end points.
const reedHead=[1728,-394],spillEnd=[2083,-381],barTurn=[2103,-400];
export const pondDrive=track(3.85,[1380,-471],[1430,-466],[1515,-435],
  [1590,-454],[1660,-450],[1701,-421],reedHead,[1749,-368],[1770,-359],
  [1792,-360],[1810,-365],[1830,-361],[1860,-341],[1890,-337],
  [1910,-326],[1939,-311],[1974,-299],[2013,-292],[2046,-298],
  [2068,-311],[2077,-330],[2077,-356],spillEnd,
  // One short chord on each arm holds a true side turning at the dam.
  [2090,-394],barTurn,[2109,-387],
  [2127,-354],[2139,-312],[2131,-266],[2106,-239],[2067,-212],
  [2011,-183],[1930,-156],[1860,-165],[1790,-204],[1740,-202],[1710,-165]);
export const pondPath=track(1.35,reedHead,[1755,-411],[1793,-426],
  [1820,-430],[1856,-440],[1886,-435],[1915,-410],[1948,-392],
  [1985,-382],[2022,-394],[2051,-398],spillEnd);
export const keeperWalk=track(1.24,[1858,-315.5],[1852,-324],[1860,-341],[1865,-351],[1860,-361],[1860,-367.45]);

// Leave the return bend beyond the dam and square up to the Bar road.
export const pondLink=track(3.85,barTurn,[2148,-420],[2206,-417],[2260,-393],
  [2335,-410],[2420,-486],[2495,-537],[2560,-562],[2610,-568],[2670,-560]);

// Keep a bridleway from the pass to the Bereźnica fields. The last bend
// above the brook sets the rider squarely on the old timber deck.
export const brookRide=track(3.1,[1862,288],[1822,263],[1770,241],[1700,246],
  [1640,258],[1590,279],[1540,301],[1512,314],[1508,322],[1513,333.2],
  [1521,343.32],[1544,372.41],[1550,380],[1610,491],[1650,569],[1750,770]);
