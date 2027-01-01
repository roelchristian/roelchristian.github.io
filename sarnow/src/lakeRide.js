// Private grass rides, in metres south and west of the palace. The road
// register supplies the same lines to map, path clearance and route finding.
import {grassPaths,southWicket} from './parkWalks.js';
import {northWoodDrive} from './eastPark.js';
export const rideTurf=new Set();

function nearest(line,x,z){
  const d=p=>(p[0]-x)**2+(p[1]-z)**2;
  return line.reduce((a,b)=>d(a)<d(b)?a:b);
}

// Ease the two approaches to a turn, keeping the actual gate stones and
// junctions at the ends of the curve. Subdivide only the longer chords.
function round(points){
  for(let n=0;n<2;n++){
    const q=[points[0]];
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[a,b]=points[i];
      for(const t of [.25,.75])q.push([x+t*(a-x),z+t*(b-z)]);
    }
    q.push(points.at(-1));
    points=q;
  }
  const line=[points[0]];
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i],steps=Math.ceil(Math.hypot(a-x,b-z)/6);
    for(let k=1;k<steps;k++)line.push([x+(a-x)*k/steps,z+(b-z)*k/steps]);
    line.push(points[i]);
  }
  return line;
}

export function makeLakeRide({lakeCircuit,parkRoads,throughWalks,southDrive,lowerWalk}){
  const ride=[lowerWalk.at(-1)];
  function follow(line,end){
    const i=line.indexOf(nearest(line,...ride.at(-1))),j=line.indexOf(end);
    for(let k=i;k!==j;){
      k+=Math.sign(j-i);
      ride.push(line[k]);
    }
  }
  function turf(...points){
    const line=round([ride.at(-1),...points]);
    rideTurf.add(line);
    grassPaths.add(line);
    throughWalks.add(line);
    parkRoads.push([line,2.8]);
    ride.push(...line.slice(1));
  }
  const lake=(x,z)=>nearest(lakeCircuit,x,z);

  // Leave the lime avenue at its fork, pass above the mill cottages
  // and cross the embankment on the main carriage road.
  follow(lowerWalk,nearest(lowerWalk,-334,62));
  turf([-336,86],[-338,117],[-349,152],[-351,208],[-364,250],[-359,277],lake(-376,312));
  follow(lakeCircuit,lake(-447,382));
  follow(northWoodDrive,nearest(northWoodDrive,-480,797));

  // Round the head of the Alder Brook above the spring. The narrow upper
  // bridge, covered walk and Seehaus garden remain entirely pedestrian.
  turf([-438,821],[-393,901],[-332,952],[-249,976],[-184,1053],[-137,1131],
    [-66,1197],[0,1220],[82,1227],[176,1198],[254,1147],[309,1050],
    [327,970],[336,866],[362,777],[396,716],[381,673],[348,636],[350,597],lake(379,577));
  follow(lakeCircuit,lake(559,550));

  // Skirt the split-oak pale on the pasture side. Approach the wicket
  // squarely from the meadow, without using the iron footbridge.
  turf([568,516],[559,466],[496,425],[436,376],[412,337],[407,294],
    [387,278],[373,280],southWicket);
  turf([349,280],[330,266],[318,228],[296,209],[285,169],nearest(southDrive,275,141));
  follow(southDrive,southDrive[0]);
  return ride;
}
