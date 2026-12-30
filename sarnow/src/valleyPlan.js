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
export const lowerRoad=[highRoad.at(-1),...trace([[453,-438],[571,-386],[756,-329],
  [956,-257],[1220,-115],[1740,88],[2250,145]])];
export const valleyRoads=[[upperRoad,7.6],[lowerRoad,7.6]];
function track(width,...points) { valleyRoads.push([points,width]); }
// Mill timber road, the fork above the eastern bridge, and the eastern cart road.
track(5.4,[-309.09,797.27],[-288,890],[-400,1330],[-475,1555],[-540,2290]);
track(4.6,highRoad.at(-1),[-517,-401],[-581,-410],[-635,-410],[-702,-382],[-719.34,-376.73],
  [-833,-481],[-952,-605],[-978,-677],[-984,-723],[-1023,-802],[-1172,-983],[-1450,-1150],[-2300,-1690]);
track(4.5,[-329,-756],[135,-745],[443,-1010],[840,-1120],[1230,-1240],
  [1970,-1320],[2310,-1720]);
track(4.3,[135,-745],[191,-389],[189,-357]);
track(4.4,highRoad.at(-2),[-365,-328],[-209,-371],[43,-368],[86,-365],[153,-365],[162,-357]);
track(4.2,[422.73,-280.91],[542,-420],[870,-380],[1180,-88],[1550,380],
  [1750,770],[2310,1586]);
track(4.1,[1180,-88],[1336,-471],[1510,-970],[1970,-1320]);
track(4.4,[86,-365],[86,-357]);

// Beyond the final survey stations, carry the six outward roads into
// the forest. The same bends guide the horse, map and planting clearances.
export const forestRoads=[];
function extend(i,...bends) {
  const [line,width]=valleyRoads[i];
  forestRoads.push([[...line.slice(-2),...bends],width]);
  line.push(...bends);
}
extend(0,[-2360,2520],[-2510,2650],[-2620,2820],[-2704,2892]);
extend(1,[175,-2400],[206,-2590],[182,-2780],[197,-2930],[294,-3314]);
extend(2,[-550,2430],[-532,2570],[-568,2770],[-576,2980],[-547,3186]);
extend(3,[-2460,-1775],[-2600,-1825],[-2797,-1962]);
extend(4,[2450,-1830],[2600,-1880],[2764,-1979]);
extend(7,[2400,1690],[2560,1740],[2773,1862]);
const [[,,[x,z],[u,v]]]=forestRoads[2];
export const woodView={label:'Forest ride',x,z,yaw:Math.atan2(u-x,z-v),pitch:.03};
