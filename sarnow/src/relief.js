import {roseGrade} from './roseWalk.js';
import {palaceFloor,palaceLift,westFoot,courtDrop} from './palaceThresholds.js';
import {ranges} from './farmPlan.js';
import {buildings} from './grounds.js';

// XXIX, upper park. The 360–377 m contour lines and spot heights are
// interpolated with a thin-plate spline. Grid values are centimetres
// above the 348 m water datum, at 25 m intervals. Rows run south from
// x = −300, columns west from z = −450. Blend out the extrapolated edges.
const grid=[
  [1090,1012,935,857,781,709,644,588,546,519,506,507,519,537,559,581,602,619,632,639,638,627,606,573,528,470,401],
  [1213,1136,1058,978,900,824,754,696,653,627,619,627,647,672,700,728,752,772,786,793,791,780,757,721,670,605,529],
  [1340,1264,1186,1106,1025,945,871,809,764,741,740,757,785,819,854,885,912,933,947,952,949,935,909,868,811,738,653],
  [1470,1396,1319,1239,1157,1074,996,930,884,863,870,899,939,981,1021,1056,1085,1105,1117,1118,1110,1091,1060,1013,947,864,770],
  [1602,1530,1455,1377,1296,1212,1132,1064,1016,998,1017,1060,1111,1160,1204,1242,1271,1290,1297,1291,1274,1245,1204,1149,1074,980,875],
  [1735,1665,1592,1517,1438,1357,1281,1216,1170,1156,1189,1246,1303,1353,1396,1432,1458,1472,1473,1459,1432,1391,1336,1268,1183,1079,967],
  [1866,1799,1730,1656,1580,1505,1438,1384,1352,1354,1393,1449,1498,1540,1578,1611,1635,1645,1639,1616,1578,1526,1458,1373,1271,1162,1046],
  [1995,1932,1865,1794,1722,1652,1592,1549,1531,1542,1585,1639,1674,1705,1739,1772,1797,1804,1791,1758,1710,1647,1568,1469,1353,1235,1113],
  [2120,2060,1996,1928,1858,1792,1737,1699,1684,1696,1732,1775,1805,1834,1871,1909,1939,1948,1926,1879,1824,1755,1664,1554,1429,1301,1172],
  [2238,2182,2121,2054,1985,1921,1867,1828,1809,1811,1830,1858,1887,1922,1967,2016,2058,2075,2042,1973,1915,1848,1745,1622,1492,1356,1219],
  [2348,2294,2236,2170,2100,2036,1980,1936,1907,1895,1898,1912,1935,1975,2030,2090,2144,2180,2148,2013,1986,1934,1809,1662,1533,1395,1254],
  [2447,2395,2338,2273,2202,2136,2077,2026,1986,1960,1950,1951,1967,2008,2071,2132,2183,2225,2226,2004,2016,2005,1861,1678,1557,1418,1276],
  [2534,2482,2425,2360,2289,2223,2161,2102,2051,2013,1994,1991,2005,2046,2105,2155,2188,2200,2221,2036,2008,2011,1898,1730,1579,1433,1289],
  [2607,2554,2496,2430,2362,2298,2235,2171,2108,2058,2035,2036,2056,2094,2143,2180,2202,2239,2244,2033,2008,2009,1922,1772,1604,1446,1298],
  [2670,2611,2550,2484,2418,2359,2301,2235,2163,2103,2078,2084,2106,2141,2182,2215,2232,2246,2199,2078,2065,2050,1959,1807,1625,1458,1305],
  [2723,2659,2591,2521,2456,2402,2352,2293,2219,2158,2127,2127,2147,2178,2212,2238,2252,2249,2213,2167,2150,2115,2005,1841,1645,1469,1313],
  [2771,2700,2626,2549,2478,2422,2377,2330,2265,2204,2168,2161,2178,2206,2235,2258,2272,2271,2256,2236,2213,2157,2040,1868,1663,1482,1324],
  [2818,2742,2662,2578,2497,2436,2390,2349,2296,2239,2198,2188,2204,2231,2258,2281,2296,2302,2299,2285,2253,2185,2065,1890,1686,1500,1338],
  [2867,2788,2704,2617,2534,2468,2417,2373,2323,2271,2232,2219,2235,2260,2287,2310,2327,2336,2336,2321,2283,2210,2087,1909,1703,1518,1356],
  [2921,2840,2755,2669,2589,2520,2458,2411,2361,2314,2281,2270,2280,2301,2325,2347,2364,2374,2372,2352,2308,2229,2104,1922,1717,1534,1377],
  [2980,2898,2815,2731,2652,2582,2520,2466,2417,2375,2346,2334,2339,2355,2374,2394,2410,2417,2410,2384,2332,2245,2114,1937,1732,1557,1407],
  [3043,2963,2882,2800,2722,2651,2588,2533,2486,2447,2421,2408,2409,2420,2435,2450,2462,2465,2454,2423,2363,2270,2137,1964,1763,1595,1450],
  [3110,3033,2955,2876,2799,2728,2665,2610,2563,2526,2501,2488,2486,2492,2501,2510,2515,2515,2504,2472,2409,2312,2180,2011,1822,1654,1509],
  [3180,3104,3029,2953,2879,2809,2747,2692,2647,2611,2585,2570,2564,2565,2568,2571,2571,2566,2551,2516,2453,2357,2228,2068,1891,1726,1579],
  [3251,3177,3103,3030,2959,2892,2831,2778,2733,2697,2670,2652,2642,2637,2635,2632,2626,2614,2591,2550,2483,2389,2265,2117,1956,1799,1653],
  [3324,3252,3180,3109,3041,2976,2917,2865,2820,2784,2755,2734,2719,2708,2700,2690,2677,2657,2626,2578,2509,2416,2299,2162,2015,1867,1726],
];

// Catmull–Rom interpolation keeps a continuous slope at grid boundaries.
function cubic(a,b,c,d,t) {
  return b+t*.5*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
}
function row(i,j,t) {
  const r=grid[i];
  return cubic(r[j-1],r[j],r[j+1],r[j+2],t);
}
function ground(x,z) {
  const u=Math.max(1,Math.min(23.99999,(x+300)/25));
  const v=Math.max(1,Math.min(24.99999,(z+450)/25));
  const i=Math.floor(u),j=Math.floor(v),t=v-j;
  return cubic(row(i-1,j,t),row(i,j,t),row(i+1,j,t),row(i+2,j,t),u-i)*.01;
}

function fade(a,b,x) {
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return t*t*(3-2*t);
}
// The nursery paths meet at the edge of the hollow above the Seehaus.
// Spread the descent along both approaches, leaving the glasshouse
// thresholds and the carriage sweep level. The park path turns west.
export function nurseryGrade(x,z,h) {
  if(x<=-118 || x>=-77 || z<=40 || z>=94) return h;
  const lane=-332/3.56-10.5, elbow=304/3.56;
  const along=elbow+.49*Math.max(0,lane-x);
  const walk=15.24+4.84*fade(-114.5,-84,x);
  const rear=20.44+(walk-20.44)*fade(45,elbow,z);
  h+=(rear-h)*(1-fade(1,4.2,Math.abs(x-lane)))*fade(40,48,z)*(1-fade(elbow,elbow+3,z));
  h+=(walk-h)*(1-fade(.97,3.38,Math.abs(z-along)))*fade(-118,-114.5,x)*(1-fade(-85,-81,x));
  // Ease the short spur running between the two rows of forcing houses.
  if(z<elbow && x> -91 && x< -84) {
    const spur=20.72+(walk-20.72)*fade(78,elbow,z);
    h+=(spur-h)*(1-fade(1,3.4,Math.abs(x+87.6)));
  }
  // Carry the northern peach-house sill out to a narrow barrow walk.
  // Let it fall along the wall to the aisle, keeping the lower park
  // path on its surveyed line and the glasshouse foundations level.
  if(z>80 && z<elbow && x> -99 && x< -86) {
    const shelf=20.72-.65*fade(-94,-87.6,x)*fade(79,83.2,z);
    const weight=fade(80,81.75,z)*fade(-99,-96,x)*(1-fade(-87.6,-86,x))*(1-fade(83.9,elbow,z));
    h+=Math.max(0,shelf-h)*weight;
  }
  if(z>81.75 && z<elbow && x> -84 && x< -77) {
    const shelf=20.72+(h-20.72)*Math.max(0,(z-82.82)/(elbow-82.82));
    h+=(shelf-h)*(1-fade(1,3,Math.abs(x+80.8)));
  }
  return h;
}

function bench(h,y,x,z,x0,x1,z0,z1,margin) {
  const d=Math.max(x0-x,x-x1,z0-z,z-z1);
  return d>=margin?h:d<=0?y:y+(h-y)*fade(0,margin,d);
}

// Small cut-and-fill benches follow the individual building footprints.
// The road between them retains the fall to the orchard and subsequent
// climb to the granary shown in the longitudinal section B–B′ on XXX.
const plots=ranges.map(r=>r.slice(0,4));
for(const [kind,x,z,w,d] of buildings) {
  if(['stable','office','shed','carriage','harness','coach'].includes(kind))
    plots.push([x,z,w,d]);
}
const pads=plots.map(([x,z,w,d])=>[x-w/2,x+w/2,z-d/2,z+d/2,ground(x,z),10]);
// On adjoining ranges, share the cut between the two foundations and
// finish the slope before it reaches the next building.
for(const a of pads) for(const b of pads) {
  if(a===b) continue;
  const gap=Math.max(a[0]-b[1],b[0]-a[1],a[2]-b[3],b[2]-a[3]);
  a[5]=Math.min(a[5],gap);
  if(gap<7 && a[4]>b[4]+.06*gap) {
    const cut=(a[4]-b[4]-.06*gap)/2;
    a[4]-=cut;
    b[4]+=cut;
  }
}
const iceLevel=ground(172,111);

export function rise(x,z,old) {
  if(x<=-380 || x>=390 || z<=-560 || z>=230) return old;
  const weight=fade(-380,-240,x)*fade(390,268,x)*fade(-560,-380,z)*fade(230,129,z);
  let h=ground(x,z);

  if(x>-8 && x<281 && z< -45 && z> -370) {
    for(const [l,r,t,b,y,margin] of pads) {
      if(x<l-10 || x>r+10 || z<t-10 || z>b+10) continue;
      h=bench(h,y,x,z,l,r,t,b,margin);
    }
  }

  // The transverse slope would leave a small hollow on the lane.
  // Give the metalled stretch by the orchard a continuous fall to the fork.
  if(z< -161 && z> -225) {
    const t=(-161-z)/64,offset=Math.abs(x-(87-29*t));
    if(offset<10) {
      const surface=21.55-.35*t;
      h+=(surface-h)*(1-fade(1.8,10,offset))*fade(0,.1,t)*fade(1,.9,t);
    }
  }

  // Retaining terraces at the palace, covered passages and kitchens.
  if(x>-123 && x<126 && z>-80 && z<120) {
    h=bench(h,22,x,z,39,120,-66,1,6);                // service wing
    h=bench(h,22,x,z,74,89,-14,4,12);               // rectory
    h=bench(h,21.8,x,z,74,86,23,54,11);             // chapel and lime
    const bank=11+15*fade(18,63,z);
    h=bench(h,20.72,x,z,-99.5,-42,17.5,82,bank);     // glasshouses
    h=bench(h,20.72,x,z,40,68,18,66,7);             // rose garden
    h=bench(h,22,x,z,-65,65,-70,0,7);               // open entrance court
    const platform=22-1.28*fade(0,13,z);
    h=bench(h,platform,x,z,-64,64,-62,11,5);
    h=bench(h,20.72,x,z,-44,44,13,87.5,5);
    // Keep the fuel yard on the nursery level. Feather the northern
    // edge down to the surveyed spot by the privy, outside the store.
    h=bench(h,20.72,x,z,-89.5,-65.8,-18,16,1.35);
    // Carry the north door of the coal store level to the barrow turn.
    h=bench(h,20.72,x,z,-91.1,-86,2.5,12,9.1);
    // Retain the landing under the extended stair and grade the gravel to the parterre.
    if(z>13.5) {
      const garden=z>=20.5?20.3:20.72-.42*Math.max(0,z-westFoot)/(20.5-westFoot);
      h=bench(h,garden,x,z,-36.5,36.5,13.5,88,4.5);
    }
  }

  h=bench(h,iceLevel,x,z,161,183,100,122,18);
  h=old+(h-old)*weight;
  const hill=Math.hypot(x+130,z-111.3);
  if(hill<62) {
    // Keep the glasshouse foundations clear of the hollow by the lake
    // house. The shortest bank between these terraces is about 11 m.
    const upper=Math.hypot(Math.max(0,-99.5-x),Math.max(0,z-82));
    const lower=Math.max(0,hill-31);
    const grade=15.24+5.48*lower/(upper+lower);
    const park=15.24+(h-15.24)*fade(31,56,hill);
    h=grade+(park-grade)*fade(25,31,upper+lower);
  }
  // The west gallery now reaches the transverse walk. Keep the last
  // bays and their three steps level all the way to the gravel edge.
  if(x> -80 && x< -49 && z>81 && z<91)
    h=bench(h,20.72,x,z,-75.75,-53,81,86.3,4);
  // The long approach takes
  // up the rise gradually, with a shorter bank towards the stables.
  // Stop at the fuel yard, stable yards and lower garden walks.
  if(x> -106 && x<133 && z> -138 && z<18) {
    const approach=fade(-138,-70,z), yard=fade(-82,-69,z);
    const front=approach+(yard-approach)*fade(6,32,x);
    const north=fade(-106,-65,x)*(1-fade(-32,-5,z)*fade(-64,-65.8,x));
    const south=fade(133,120,x)*(1-fade(-53,-57,z)*fade(112,115.5,x));
    const flank=fade(44,74,x);
    h+=palaceLift*front*north*south*fade(13+5*flank,4*flank,z);
    // At the south end bring the turf flush with the paving of the
    // terrace, then fall away behind the balustrade returns.
    const side=Math.abs(x);
    // Lower only the carriage court. Recover the original benches along
    // both wings and taper the cut out along the existing avenue.
    if(side<48 && z< -18 && z> -87)
      h-=courtDrop*fade(48,36,side)*fade(-87,-70,z)*fade(-18,-24.5,z);
    if(x>37 && x<70 && z>0 && z<13)
      h+=(palaceFloor-h)*fade(37,41,side)*fade(70,62,side)*fade(13,6.7,z);
  }
  // Keep the working-stable thresholds level along the full yard, with
  // the change in elevation taken up beyond the annexe’s south door.
  if(x>112 && x<154 && z> -77 && z< -53)
    h=bench(h,22.77,x,z,115.5,150.5,-71.65,-57.15,3.5);
  // Blend the avenue into the gate apron without a dip at the
  // intersection with the stable lane.
  if(z>-100 && z< -70 && Math.abs(x)<19) {
    const level=22.68-.95*((z+70)/30)**2;
    h+=(level-h)*fade(19,7,Math.abs(x))*fade(-100,-85,z);
  }
  return roseGrade(h,x,z);
}
