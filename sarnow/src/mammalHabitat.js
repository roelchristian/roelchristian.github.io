import {canStand,wadeDepth} from './estate.js';

// Use the wider clearance around trunks and closed building footprints.
// A ridden horse may ford a shallow channel, the animals here keep dry.
export function safeGround(x,z) {
  return canStand(x,z,true) && wadeDepth(x,z)===null;
}

// Southing, westing and usual roaming radius in metres. Survey the sites
// once, avoiding a full set of collision and stream probes on entry.
// Each species starts with its valley sites, then the six forest rides
// in survey order and finally scattered sites beyond the tree line.
const sites={
  dog:[
    [45,-4330,16],
    [-684,-108,14],[-721,38,13],[101,-278,16],[-275,-900,17]
  ],
  cat:[
    [-661,-165,10],[-472,201,11],[82,-121,10],[-979,578,12],[419,-608,12]
  ],
  roe:[
    [330,-3500,22],[336,-3504,23],
    [359,1463,26],[355,1469,28],[-551,2454,20],[-552,2460,22],[-2356,2543,31],[-2595,2793,33],
    [205,-2643,32],[217,-2952,31],[219.68,-2955.91,24],[-514,1880,39],
    [-519,1981,38],[-547,2247,28],[-578,2771,38],[-1913,-1466,38],
    [-1916,-1470,24],[-2107,-1554,24],[-2112,-1555,24],
    [2043,-1421,33],[2377,-1755,25],[2382,-1756,24],[2540,-1865,26],[2544,-1868,24],
    [1929,998,32],[-1963,65,42],[587,-6230,42],[605,-6240,42],
    [3318,-6200,42],[965,-5950,42],[-2152,-1711,42],[472,-2866,42],[1906,-7840,42],
    [2707,-8540,42],[1723,-1879,42],[1799,-1132,42],[2677,-423,42],[2346,-6,42],
    [2278,271,42],[2809,-9058,42],[1948,1666,42],[1939,2814,42],[1037,-4590,42],
    [366.62,2103.78,42],[-41,1893,42],[-771,-3785,42],[-716,-4510,42],[-2209,2200,42],
    [-2380,2295,42],[-2355,585,42],[-2442,825,42],[1154,-3546,42]
  ],
  boar:[
    [1915,766,23],[-2306,2431,33],[166,-2430,27],[198,-2764,38],[199,-2769,24],
    [3635,-7230,32],[3300,-6460,24],[-531,2119,34],
    [2239,-1652,37],[2073,1260,36],[2137,1342,35],[2386,1648,37],[2422,1720,32],
    [2425,1724,24],[4100,-8850,42],[1997,-1275,42],[2419,2274,42],[1955,-7900,42],
    [-2352,1903,42],[2830,-9000,42]
  ],
  fox:[
    [-402,1322,35],[-2086,2152,23],[-552,2621,29],[-2197,-1632,39],[-2466,-1762,25],
    [2642,-1885,22],[-1525,-1967,42],[1969,-1131,42],[2716,-5755,42],[590,2145,42],
    [4677,-9509,42],[-1914,2458,42]
  ],
  hare:[
    [143,-4032,24],[-84,-4219,27],
    [890,-632,23],[-602,-729,23],[-301,917,22],[-2143,2279,38],[-2516,2639,24],
    [-592,2956,27],[-2331,-1691,31],[2167,-1578,38],[1988,1103,35],[2409,1692,39],
    [-1731,-1566,42],[-1623,-1570,42],[-1192,-2074,42],[-898,-2330,42],[-759,-2259,42],
    [-585.88,-2224.6,42],[-392,-2219,42],[-371,-2348,42],[-116,-2277,42],[493,-2099,42],
    [1038,-2057,42],[1726,-1491,42],[2275,-548,42],[1917,418,42],[1946,1151,42],
    [1964,1274,42],[1838,1560,42],[-48,1822,42],[-1010,2246,42],[-2343,1505,42],
    [-2044,525,42],[-1832,74,42]
  ]
};

export function mammalHomes() {
  const homes=[];
  for(const [kind,places] of Object.entries(sites))
    for(const [x,z,radius] of places) homes.push({kind,x,z,radius});
  // A pair graze the western meadow, apart from the feeding court.
  // Append them so that established residents retain their individual seeds.
  homes.push({kind:'roe',x:-35,z:730,radius:17},{kind:'roe',x:-29,z:726,radius:15});
  // Small home ranges on the estate, separate from the valley survey.
  for(const [kind,x,z,radius] of estateResidents) homes.push({kind,x,z,radius});
  return homes;
}

// Visiting roe, independent of the resident pair. The first three
// stations are in the feeding court, the others along the woodland edge.
export const parkRoe=[
  [362,1452],[369,1452],[373,1453],[378,1462],
  [350,1461],[382,1450],[367,1471]
].map(([x,z],i)=>({kind:'roe',x,z,radius:i<3?13:21,visitor:i}));

export const estateResidents=[
  ['cat',245,-284,7],['dog',248,-311,9],['cat',-181,-580,7],['dog',-200,-590,11],
  ['squirrel',-151,111,8],['squirrel',149,177,8],['squirrel',-250,120,9],
  ['squirrel',-400,60,7],['squirrel',-70,720,6],['squirrel',350,1447,7],
  ['roe',-361,180,24],['roe',-355,174,21],['roe',-379,-144,20],
  ['hare',-301,129,16],['hare',-229,-120,16],['hare',-250,210,14],
  ['rabbit',-157,186,8],['rabbit',-154,183,7],['rabbit',-394,66,9],
  ['rabbit',-397,57,8],['fox',-370,105,29],['fox',-256,210,26]
];
