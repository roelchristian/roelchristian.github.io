// Plate II. Convert eastings and southings to the walk's south/west axes.
// Keep the final survey stations on IV and XVI at the joins.
import {highRoad} from './villagePlan.js';
export const valleyLimit=2180;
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

// Cut the continuing roads at the walkable boundary of the valley sheet.
for(const [line] of valleyRoads) {
  const [x,z]=line.at(-1),[a,b]=line.at(-2);
  if(Math.max(Math.abs(x),Math.abs(z))<=valleyLimit) continue;
  const t=Math.min(...[[x,a],[z,b]].map(([v,start])=>Math.abs(v)>valleyLimit?
    (Math.sign(v)*(valleyLimit-1)-start)/(v-start):1));
  line[line.length-1]=[a+(x-a)*t,b+(z-b)*t];
}
