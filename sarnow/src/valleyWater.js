import {ribbon} from './current.js';
// Plate II. Each station gives south, west and water level above the pond.
// The upper wood brook skirts the east of the farm enclosure.
const mouth=[-630.504854368932,-574.7864077669904,-11.65];
// Upper Brook and Wood Brook now share the first shallow reach of
// the inlet. The two old Bereźnica crossing stations keep their level.
const fork=[542,605,1.02],springFork=[2046,2358,49.1];
const upper=[
  [520,585,0],fork,[550,618,1.38],[573,637,1.76],[582,656,2.19],
  [598,679,2.55],[609,700,3],[616,726,3.92],[638,754,4.7],
  [646,785,5.52],[666,812,6.54],[674,833,7],
  [702,870,7.63],[732,890,8.04],[750,913,8.51],[793,933,9.1],
  [814,956,9.42],[848,980,9.91],[884,1017,10.53],[923,1050,11],
  [947,1099,11.51],[950,1122,11.96],[986,1172,12.61],[992,1205,12.96],
  [1020,1233,13.39],[1044,1286,13.88],[1089,1345,14.76],[1123,1415,15.46],
  [1158,1454,16.08],[1207,1549,17.38],[1240,1590,18],
  [1286,1618,19.7],[1332,1617,20.65],[1395,1659,22.33],[1426,1667,23.6],
  [1499,1709,25.58],[1553,1714,27.73],[1605,1740,29.25],[1620,1760,30],
  [1637,1810,31.13],[1633,1849,32.05],[1651,1881,33.28],
  [1669,1970,35.67],[1698,2024,37.71],[1710,2080,40],
  [1768,2131,41.06],[1807,2141,42.25],[1841,2180,43.28],[1872,2193,44.07],
  [1907,2227,45.51],[1961,2310,47.34],[2012,2338,48.35],springFork,
  [2075,2396,51.72],[2078,2425,53.1],[2093,2448,54.95],
  [2108,2492,59.74],[2127,2514,62.93],[2137,2547,66.31],
  [2157,2573,70.39],[2173,2623,76.42]
];
// Seasonal seepage under the trees at the head of the western branch
// concentrates in a second, narrower spring line above the confluence.
const westSpring=[springFork,[2034,2396,51.2],[2010,2428,53.4],
  [2008,2462,55.7],[1982,2495,58.12],[1970,2539,61.43],[1973,2570,63.5],
  [1959,2594,65.19],[1957,2623,67.41],[1938,2655,69.45]];
const wood=[fork,[562,606,1.8],[582,598,2.98],[604,596,4.77],
  [632,585,6.95],[647,577,7.87],[662,566,8.85],[680,559,10.28],[691,552,11],
  [706,550,11.82],[734,533,13.78],[766,527,15.85],[787,510,17.2],
  [821,501,19.77],[838,486,21.03],[864,477,23],[907,485,25.08],
  [956,481,27.55],[1002,501,30.21],[1037,502,31.89],[1100,535,35.29],
  [1150,541,38],[1190,522,40.04],[1222,520,41.42],[1257,497,43.06],
  [1304,477,45],[1336,444,46.44],[1360,420,48],[1393,401,49.51],
  [1432,396,51.19],[1464,378,52.57],[1509,365.4,54.26],
  [1532.136,357.405,55.30],[1557,348.8,56.25],[1589,329,57.93],
  [1638,321,59.82],[1690,300,62],[1715,303,64.21],[1745,318,67.44]];
const alder=[[-137,845,0],[-133,863,.96],[-117,886,3.02],[-114,905,5.1],
  [-105,937,8],[-87,963,10.9],[-84,988,13.07],[-66,1020,16],
  [-46,1032,17.66],[-31,1055,19.77],[-4,1070,22.66],[6,1095,25.14],
  [27,1107,27.53],[51,1141,31.7],[65,1152,33.94],[74,1178,37.09]];
const reaches=[
  [7,[mouth,[-630,-661,-12.8],[-629,-840,-14],[-567,-1070,-15],[-412,-1470,-17],
    [-450,-1670,-19],[-447,-1960,-21],[-350,-2340,-23]]],
  [6,upper],[3,wood],
  [3,[[-630,-661,-12.8],[-722,-659,-11],[-892,-643,-6],[-1057,-749,-2],
    [-1188,-850,1],[-1310,-885,4],[-1352,-885,5],[-1440,-870,8],[-1500,-810,10],[-1690,-758,14]]],
  [4,alder],
  // Medweżanka. The geographical dictionary describes a north-easterly
  // headwater, turning east and receiving several small forest streams.
  // The local reach is interpolated between contours. Its last bend
  // passes into the wet woodland at the eastern edge of the valley sheet.
  [3.6,[[-1735,-128,32.75],[-1772,-167,32.6],[-1780,-198,32.52],
    [-1801,-218,32.4],[-1794,-259,32.26],[-1804,-279,32.14],
    [-1805,-322,32.05],[-1822,-354,31.9],[-1814,-382,31.83],
    [-1824,-423,31.71],[-1819,-479,31.64],[-1827,-505,31.55],
    [-1812,-551,31.43],[-1813,-574,31.35],[-1805,-596,31.25],
    [-1845,-615,31.13],[-1863,-648,30.83],[-1850,-701,30.11],
    [-1869,-743,29.47],[-1893,-769,28.87],[-1907,-827,27.85],
    [-1882,-899,26.34],[-1891,-955,25.42],[-1872,-1010,24.14],
    [-1880,-1043,23.72],[-1911,-1065,23.41],[-1921,-1113,22.96],
    [-1910,-1168,22.56],[-1924,-1231,22.26],[-1955,-1268,22.04],
    [-1986,-1340,21.81],[-1983,-1381,21.63],[-1996,-1425,21.41],
    [-1981,-1470,21.15],[-1934,-1536,20.74],[-1917,-1590,20.47],
    [-1884,-1604,20.02],[-1852,-1640,19.22],[-1802,-1676,18.4],
    [-1776,-1724,17.82],[-1782,-1761,17.25],[-1756,-1806,16.65],
    [-1737,-1820,16.37],[-1733,-1916,15.72],[-1720,-1950,15.43],
    [-1738,-2005,15.05],[-1727,-2045,14.81],[-1757,-2090,14.51],
    [-1766,-2172,14.18],[-1788,-2217,13.87]]],
  [2.7,[[-2238,-973,26.97],[-2180,-982,26.12],[-2122,-961,25.33],
    [-2063,-977,24.83],[-2033,-997,24.59],[-1994,-995,24.42],
    [-1934,-1031,23.94],[-1880,-1043,23.72]]],
  [2.6,[[-2108,-1857,20.61],[-2032,-1862,19.56],[-1973,-1838,18.92],
    [-1908,-1840,18.51],[-1841,-1817,18.12],[-1782,-1761,17.25]]],
  [2.1,westSpring]
];
// Full wetted widths in metres. Leave the surveyed stations in place,
// adding sections between them so a long straight can carry several bars.
export function sections(line,width,id) {
  const points=[],widths=[],depths=[],shifts=[];
  let distance=0;
  for(let i=1;i<line.length;i++) {
    const [x,z,y=0]=line[i-1],[a,b,h=0]=line[i],dx=a-x,dz=b-z,len=Math.hypot(dx,dz);
    const n=Math.ceil(len/(width<5?6:9));
    for(let j=i===1?0:1;j<=n;j++) {
      const t=j/n,s=distance+len*t,X=x+t*dx,Z=z+t*dz;
      const p=s/(width*1.24)+id*2.31,bar=Math.sin(p+.78*Math.sin(.42*p));
      const pool=.5+.34*bar+.16*Math.cos(.39*p+id);
      const feeder=id===4 || id===7;
      const taper=feeder?Math.min(1,s/(id===4?1570:205)):0;
      // The nearby Bar averages up to 2 m. Keep the upper brooks tight,
      // with local expansions on bars and a broader reach below junctions.
      const nominal=width===3?2.1:id===4?5-2.9*taper:width*(1-.46*taper);
      // Preserve the masonry throat and stop logs on the mill pound.
      const mill=id===0 && Z>216?Math.min(1,Math.abs(X+332)/14,Math.abs(X+443)/17):1;
      const mix=id===3?Math.max(0,Math.min(1,(-Z-2240)/100)):0;
      // Below two metres the coarse woodland mesh can bridge a shallow riffle.
      const w=Math.max(2,nominal*(1+mill*(.135*Math.sin(.29*p+1)+.065*Math.sin(1.71*p)-.09*bar)));
      // Preserve the gravel ford just upstream of the park bridge.
      const ford=id===0?Math.max(0,1-Math.abs(Z+143)/15):0;
      const depth=nominal*(.064+.125*pool)*(1-.38*ford*ford);
      points.push([X,Z,y+(h-y)*t]);
      widths.push(w+(7-w)*mix);
      depths.push(depth+(.85-depth)*mix);
      shifts.push(.31*Math.sin(p*.51+id)*(1-mix));
    }
    distance+=len;
  }
  // Bias the deep thread towards the outside bend, leaving a shoal opposite.
  for(let i=1;i<points.length-1;i++) {
    const [a,b]=points[Math.max(0,i-2)],[x,z]=points[i],[u,v]=points[Math.min(points.length-1,i+2)];
    const turn=((x-a)*(v-z)-(z-b)*(u-x))/(Math.hypot(x-a,z-b)*Math.hypot(u-x,v-z));
    shifts[i]=Math.max(-.47,Math.min(.47,shifts[i]-turn*.84));
  }
  // A common section at each join between the park and the survey.
  const end=id<3?points.length-1:0;
  const join=[0,1,2,0,2,-1,-1,1][id];
  if(join>=0) {
    widths[end]=[6.5,4.2,5][join];
    depths[end]=[1.21,.55,.92][join];
    shifts[end]=0;
  }
  // Blend the last three Medweżanka sections into the downstream bed.
  if(id===8)for(let i=0;i<3;i++){
    const k=points.length-1-i,t=1-i/3;
    depths[k]+=(.78-depths[k])*t;
    widths[k]+=(3.25-widths[k])*t;
    shifts[k]*=1-t;
  }
  return [points,width,widths,depths,shifts];
}

// Bucket the short sections once. Queries outside the valley need no
// segment scans, even with the broad transition to the terraces.
export function channelIndex(lines) {
  const cells=new Map(),key=(i,j)=>i*65536+j;
  for(const [line,,w,d,k] of lines) for(let i=1;i<line.length;i++) {
    const [x,z,y]=line[i-1],[u,v,h]=line[i],dx=u-x,dz=v-z;
    const seg={x,z,y,dx,dz,dy:h-y,inv:1/(dx*dx+dz*dz),r:w[i-1]/2,dr:(w[i]-w[i-1])/2,
      depth:d[i-1],dd:d[i]-d[i-1],shift:k[i-1],dk:k[i]-k[i-1],mass:Math.hypot(dx,dz)};
    for(let a=Math.floor((Math.min(x,u)-101)/64);a<=Math.floor((Math.max(x,u)+101)/64);a++)
      for(let b=Math.floor((Math.min(z,v)-101)/64);b<=Math.floor((Math.max(z,v)+101)/64);b++) {
        const id=key(a,b);
        if(!cells.has(id)) cells.set(id,[]);
        cells.get(id).push(seg);
      }
  }
  return (x,z,grade=false)=>{
    const list=cells.get(key(Math.floor(x/64),Math.floor(z/64)));
    if(!list) return null;
    let edge=95,hit,t,side;
    for(const s of list) {
      const u=x-s.x,v=z-s.z;
      if(Math.abs(u)>edge+15 || Math.abs(v)>edge+15) continue;
      const f=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)*s.inv));
      const e=Math.sqrt((u-f*s.dx)**2+(v-f*s.dz)**2)-(s.r+s.dr*f);
      if(e<edge) { edge=e;hit=s;t=f;side=s.dx*v-s.dz*u<0?-1:1; }
    }
    if(!hit) return null;
    const level=hit.y+hit.dy*t;
    const bias=side*(hit.shift+t*hit.dk);
    const rel=1+edge/(hit.r+t*hit.dr);
    // A rounded asymmetric section meets both banks at exactly zero.
    const bed=edge>=0?Math.min(.6,edge*(.29+bias*.24)):
      -(hit.depth+t*hit.dd)*(1-rel*rel)*(1+bias*rel*1.8);
    // On the dry flanks the two banks of a winding ravine may have
    // different nearest stations. Blend their levels before grading.
    // The wet section and all navigation queries use the exact level.
    if(grade && edge>6 && edge<94) {
      let n=0,total=0;
      for(const s of list) {
        const u=x-s.x-.5*s.dx,v=z-s.z-.5*s.dz,d=u*u+v*v;
        if(d>=10000)continue;
        const q=(10000-d)/(d+72),w=s.mass*q*q;
        n+=w;total+=w*(s.y+.5*s.dy);
      }
      if(n>0){
        const k=Math.min(1,(edge-6)/14);
        return {edge,level,bed:bed+(total/n-level)*k*k*(3-2*k)};
      }
    }
    return {edge,level,bed};
  };
}
export const valleyChannels=reaches.map(([width,line],i)=>sections(line,width,i+3));
// Keep the valley-wide query cheap and expose the local channel separately
// so road grading can restore the wetted cross-section after interpolation.
export const medChannels=valleyChannels.slice(5,8);
export const medCourse=channelIndex(medChannels);
const upperCourse=channelIndex([...valleyChannels.slice(0,5),valleyChannels[8]]);
export function watercourse(x,z,grade=false){
  if(x> -1620||z> -25||z< -2320)return upperCourse(x,z,grade && (x>460 || z>855));
  const b=medCourse(x,z),a=upperCourse(x,z);
  if(!b||a&&a.edge<b.edge)return a;
  b.med=true;
  return b;
}
export function streamStrips(inlets) {
  for(const [index,channel] of valleyChannels.entries()) {
    let [line,width,widths,depths]=channel;
    // Continue the two incoming brooks to the lake on the same clock.
    // The impounded mill reach keeps its own reflective water and weirs.
    const inlet=inlets?.[index===1?2:index===4?1:-1];
    if(inlet) {
      const [points,,w,d]=inlet;
      // Carry the ribbon just inside each bank so its submerged end
      // disappears into the lake rather than stopping on the gravel.
      const lip=points.findIndex(([x,z])=>index===1?x>=344:z>=654);
      line=points.slice(lip,-1).concat(line);
      widths=w.slice(lip,-1).concat(widths);
      depths=d.slice(lip,-1).concat(depths);
    }
    const reverse=line[0][2]<line.at(-1)[2],step=reverse?-1:1;
    const flow=ribbon(false,width);
    for(let i=reverse?line.length-1:0;i>=0 && i<line.length;i+=step) {
      const [x,z,y]=line[i],p=line[i-step]||line[i],q=line[i+step]||line[i];
      const a=Math.atan2(q[1]-p[1],q[0]-p[0]),r=widths[i]/2+.85;
      if(z===-2340) {
        // The first regional row is transverse to z, not the river axis.
        const half=widths[i]/2*Math.hypot(1,97/380)+.8;
        flow([x-half,y+.018,z],[x+half,y+.018,z],depths[i],widths[i]);
        continue;
      }
      const h=y+(inlet && i===0?-.01:.015);
      flow([x+r*Math.sin(a),h,z-r*Math.cos(a)],[x-r*Math.sin(a),h,z+r*Math.cos(a)],depths[i],widths[i]);
    }
  }
}
