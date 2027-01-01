import {brookWalks} from './erlenBrookPlan.js';

// Only the new gravel beds need surface grading. Bridge decks, the stone
// pier and existing woodland paths retain their surveyed profiles.
export const lakeFootBanks=[];

function bank(points){
  // Round bends twice, using shorter cuts near the ends of long straights.
  for(let pass=0;pass<2;pass++){
    const next=[points[0]];
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z;
      const f=Math.min(.25,6/Math.hypot(dx,dz));
      next.push([x+dx*f,z+dz*f],[x+dx*(1-f),z+dz*(1-f)]);
    }
    next.push(points.at(-1));
    points=next;
  }
  const line=[points[0]];
  for(const end of points.slice(1)){
    const [x,z]=line.at(-1),dx=end[0]-x,dz=end[1]-z,n=Math.ceil(Math.hypot(dx,dz)/4.5);
    for(let i=1;i<n;i++)line.push([x+i*dx/n,z+i*dz/n]);
    line.push(end);
  }
  return line;
}

export function makeLakeFoot({lakeCircuit,woodlandPromenades,parkRoads,throughWalks}){
  const at=(x,z)=>lakeCircuit.reduce((a,b)=>
    (b[0]-x)**2+(b[1]-z)**2<(a[0]-x)**2+(a[1]-z)**2?b:a);
  const [fishery,prospect,cove,headland,inlet]=woodlandPromenades;
  for(const line of woodlandPromenades)throughWalks.add(line);
  const landing=[[0,339.88],[0,336],[0,332],[0,328],[0,324],[0,320],[0,318],[0,316],[0,314],[0,312],[0,309],[0,306],[0,303]];
  const route=landing.slice();
  const add=line=>route.push(...line.slice(1));
  const walkTo=(end,bends,width=1.8)=>{
    const strip=bank([route.at(-1),...bends,end]);
    parkRoads.push([strip,width]);
    throughWalks.add(strip);
    lakeFootBanks.push(strip);
    add(strip);
  };
  const roadTo=end=>add(lakeCircuit.slice(lakeCircuit.indexOf(route.at(-1)),lakeCircuit.indexOf(end)+1));

  // Thread the boat shed and the little bay behind it. The rose lodge
  // stands on the next point, so pass inland of its garden.
  walkTo(at(-30,289),[[-12,302],[-22,298]],2.15);
  walkTo(at(-414,303),[[-43,292],[-56,304],[-72,315],[-84,310],[-98,296],
    [-119,292],[-142,298],[-157,308],[-173,324],[-185,319],[-198,312],[-207,315],[-222,334],
    [-242,329],[-258,327],[-278,329],[-296,323],[-322,319],[-336,341],
    [-355,344],[-373,337],[-394,328],[-406,317]],1.95);

  // Keep the crossings on their surveyed centre lines.
  roadTo(headland[0]);
  add(headland);
  roadTo(fishery[0]);
  add(fishery);
  // The upstream footbridge keeps walkers off the coach crossing.
  const brook=brookWalks[0];
  throughWalks.add(brook);
  roadTo(at(...brook[0]));
  add([...brook.slice(0,-1),at(...brook.at(-1))]);
  roadTo(prospect[0]);
  add(prospect);
  roadTo(cove[0]);
  add(cove);
  walkTo(at(503,619),[[326,557],[340,550],[363,554],[381,561],
    [404,552],[424,556],[446,565],[465,572],[481,585],[491,599]]);
  roadTo(inlet[0]);
  add(inlet);

  // Follow the long contour below the ice walk, leaving the steep
  // shoulder for the upper route. Return behind the Seehalle.
  walkTo(landing.at(-1),[[360,443],[340,454],[320,455],[301,449],[287,444],[278,448],
    [270,456],[255,443],[240,432],[220,418],[201,406],[180,392],[160,386],
    [140,382],[119,387],[104,386],[92,374],[82,357],[64,340],[48,328],
    [33,312],[22,306],[10,304]],1.95);
  add(landing.slice().reverse());
  return route;
}
