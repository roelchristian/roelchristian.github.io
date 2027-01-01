// Each turnout uses the same station as the road it joins. The mown
// strips and rides stay out of the carriage network even when broad.
import {northPaths} from './northWalk.js';
import {line,grassPaths,fruitWalk} from './parkWalks.js';
import {eastDrive,eastWalk,eastHalt,northEastHalt,northEastDrive,northWoodHalt,northWoodDrive} from './eastPark.js';

function nearest(road,x,z){
  const d=p=>(x-p[0])**2+(z-p[1])**2;
  return road.reduce((a,b)=>d(a)<d(b)?a:b);
}
function reach(road,a,b){
  const i=road.indexOf(a),j=road.indexOf(b);
  return i<=j?road.slice(i,j+1):road.slice(j,i+1).reverse();
}
const chain=(...lines)=>lines.flatMap((path,i)=>i?path.slice(1):path);
const reversed=path=>path.slice().reverse();

// Inside the ha-ha. The long sweep turns at the old pear trees, well
// outside the coach turn and the two footpaths on the ceremonial axis.
export const northBridle=line(northEastHalt,
  [[-419,-309],[-394,-324],[-353,-341]],
  [[-319,-354],[-297,-403],[-246,-423]],
  [[-190,-445],[-141,-417],[-101,-413]],
  [[-74,-411],[-57,-399],eastHalt]);

export function makeNorthTrails({lowerWalk,leatWalk,millRoad}){
  const northernTrails=[[northBridle,2.8]];
  grassPaths.add(northBridle);
  function trace(width,turf,...points){
    const path=line(...points);
    if(turf)grassPaths.add(path);
    northernTrails.push([path,width]);
    return path;
  }

  // Two circuits share the descent into the glade. Arrive on the open
  // side of the shelter, keeping the boarded rear and service side clear.
  const porch=[-582,685],fork=[-594,789],junction=nearest(northWoodDrive,-601,578);
  const glade=trace(1.9,false,northWoodHalt,
    [[-560,655],[-565,664],[-569,677]],
    [[-572,684],[-577,682],porch]);
  const edge=trace(1.65,false,porch,
    [[-582,705],[-546,702],[-546,732]],
    [[-546,771],[-574,777],fork]);
  const short=trace(1.55,false,fork,
    [[-630,797],[-649,751],[-646,704]],
    [[-644,652],[-617,648],junction]);
  const high=nearest(northWoodDrive,-480,797);
  const long=trace(1.55,false,fork,
    [[-627,829],[-673,877],[-631,952]],
    [[-605,998],[-534,993],[-505,946]],
    [[-474,896],[-519,851],high]);

  // Keep the meadow centre for the scythe. Join the western rim of the
  // northern drive, cross the old headland and return by the open oaks.
  const bend=nearest(northEastDrive,-472,-213),oak=nearest(northEastDrive,-360,-253);
  const hay=trace(1.85,true,bend,
    [[-465,-203],[-451,-198],[-445,-181]],
    [[-427,-155],[-380,-147],[-355,-171]],
    [[-343,-192],[-355,-228],oak]);
  const rise=nearest(eastDrive,-284,-301),pear=nearest(fruitWalk,-220,-338);
  const orchard=trace(1.75,true,fruitWalk[0],
    [[-75,-326],[-95,-288],[-115,-283]],
    [[-153,-270],[-192,-288],[-217,-303]],
    [[-227,-309],[-229,-327],pear]);
  trace(1.9,true,nearest(orchard,-217,-303),
    [[-235,-303],[-247,-276],[-263,-284]],
    [[-277,-290],[-278,-296],rise]);

  // A short turn on the dry shoulder above the nursery. Stay outside
  // the northern bosquets and the glasshouse service enclosure.
  const elbow=nearest(lowerWalk,-292,-110),avenue=lowerWalk.at(-1);
  const wicket=northPaths[0][0].slice(0,5);
  const lawn=trace(2.05,false,avenue,
    [[-252,-187],[-222,-177],[-203,-177]],
    [[-172,-177],[-154,-155],[-154,-121]],
    [[-154,-93],[-163,-70],[-153,-56]],
    [[-113,-73],[-118,-48],wicket.at(-1)]);
  const nursery=trace(1.8,true,nearest(lawn,-203,-177),
    [[-242,-173],[-289,-173],[-290,-153]],
    [[-291,-139],[-292,-120],elbow]);
  const west=nearest(millRoad,-423,62),east=nearest(millRoad,-368,215);
  const water=trace(1.7,true,west,
    [[-403,71],[-398,85],[-390,102]],
    [[-365,149],[-348,184],east]);
  trace(1.65,true,nearest(lowerWalk,-340,28),
    [[-359,23],[-374,-37],[-394,-30]],
    [[-418,-24],[-416,22],nearest(millRoad,-433,39)]);

  // Walks are concatenations of surveyed strips, so the automatic
  // guide cannot take a shorter chord across the glade or the crop.
  const turn=nearest(leatWalk,-352,233),lane=nearest(millRoad,...turn),halt=nearest(millRoad,-467,30);
  const northRounds={
    'glade-walk':chain(glade,edge,short,reach(northWoodDrive,junction,northWoodHalt)),
    'forester-walk':chain(glade,edge,long,reach(northWoodDrive,high,northWoodHalt)),
    'hay-walk':chain(reach(northEastDrive,northEastHalt,bend),hay,reach(northEastDrive,oak,northEastHalt)),
    'orchard-walk':chain(eastWalk,orchard,reach(fruitWalk,pear,fruitWalk[0]),reversed(eastWalk)),
    'lower-turn':chain(wicket,reversed(lawn),reach(lowerWalk,avenue,elbow),reversed(nursery),reach(lawn,nursery[0],lawn.at(-1)),reversed(wicket)),
    'mill-meadow':chain(reach(leatWalk,leatWalk[0],turn),reach(millRoad,lane,east),reversed(water),reach(millRoad,west,halt),reach(millRoad,halt,lane),reach(leatWalk,turn,leatWalk[0]))
  };
  return {northernTrails,northRounds};
}
