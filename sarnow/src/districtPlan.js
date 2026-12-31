// Plate I (1:100,000), north at the top. Positions read from the scale
// bar, rounded to tens of metres. X is southing, Z westing. Preserve the
// surveyed endpoints on Plate II and the existing town and station plans.
import {roadX,riverX,throughRail} from './regionPlan.js';

export const districtSites={
  niedzwiedza:[-1500,-1100],uniatycze:[2670,-3030],nahujowice:[3080,2360],
  jasienica:[5400,-1250],bronica:[-5000,-5600]
};
const {niedzwiedza,uniatycze,nahujowice,jasienica,bronica}=districtSites;
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

// Interpolate through each junction. Unit bisectors avoid the influence
// of a long adjacent leg on a short chord at a bridge or a town entrance.
function alignment(interval,points){
  const line=[],directions=points.map((p,i)=>{
    const a=points[i-1]||p,b=points[i+1]||p;
    const v=p.map((x,k)=>(x-a[k])/(distance(a,p)||1)+(b[k]-x)/(distance(p,b)||1));
    const scale=Math.hypot(...v)||1;
    return v.map(x=>x/scale);
  });
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],d=distance(a,b),n=Math.ceil(d/interval);
    for(let j=0;j<n;j++){
      const t=j/n,f=t*t*(3-2*t);
      line.push(a.map((x,k)=>x+(b[k]-x)*f+d*t*(1-t)*((1-t)*directions[i-1][k]-t*directions[i][k])));
    }
  }
  line.push(points.at(-1));
  return line;
}
export const districtRoutes=[];
function road(width,...nodes){districtRoutes.push([alignment(20,nodes),width]);}

// The road towards Sambor branches on the north side of the upper wood
// farm. The monastery fork is just west of the walled precinct.
const hearth=[-1450,-1150],cloister=[-219,-4160];
road(5.8,[-2620,2820],[-2560,2440],[-2390,1990],[-2240,1400],[-2090,770],
  [-1950,380],[-1900,-70],[-1840,-530],[-1750,-780],niedzwiedza,hearth);
road(6.4,hearth,[-1390,-1340],[-1250,-1760],[-1090,-2200],[-938,-2640],
  [-857,-2980],[-694,-3470],[-520,-3770],[-354,-4010],cloister,
  [-139,-4274],[-91,-4367],[-44,-4394],[roadX(-4394),-4394]);

// The southern road follows the north bank of the Bar. Join the ends of
// the long fields and Bereźnica tracks, including their wooded sections.
const westFork=[2773,1862],eastFork=[2764,-1979];
const barBridge=[riverX(-6000),-6000];
road(6.2,[3240,2940],nahujowice,[2960,2180],westFork,[2680,1450],
  [2645,1040],[2570,630],[2540,342],[2580,-50],[2670,-560],[2685,-1110],
  [2745,-1500],[2815,-1800],eastFork,[2680,-2160],[2650,-2400],uniatycze,[2600,-3690],[2480,-4280],
  [2390,-4850],[2340,-5370],[2276,-5790],[2212,-5920],barBridge,
  [2084,-6080],[2032,-6143],[1982,-6183],[1910,-6165],[1820,-6147],[1770,-6157],[roadX(-6191),-6191]);

// Forks into the foothills. Both routes meet at the western crossing
// before continuing through the salt village and the wooded saddle.
const saltFork=[5000,610];
road(5.8,nahujowice,[3270,2190],[3470,2010],[3700,1770],[4160,1430],
  [4600,980],saltFork,[5140,304],[5250,-180],[5350,-810],jasienica,
  [5250,-1510],[4740,-2090],[4370,-2640],[4060,-3100],[3790,-3440],
  [3590,-3580],[3330,-3460],[3060,-3280],[2930,-3140],[2790,-3070],uniatycze);
road(4.6,jasienica,[5700,-1380],[6070,-1430],[6420,-1500]);

// Bronica stands on the separate northern approach, not on the station
// road. Connect to the western cross street outside the market frontages.
const northFork=[940,-7380];
road(7.2,[-5770,-4730],[-5420,-5090],[-5270,-5350],bronica,
  [-4690,-5740],[-4120,-5860],[-3430,-6000],[-2660,-6220],[-1820,-6420],
  [-1150,-6680],[-620,-6810],[60,-7090],northFork,[1390,-7660],
  [1950,-8070],[2460,-8460],[2930,-8820],[3420,-9370],[3770,-9900],
  [3910,-10083],[4000,-10143],[roadX(-10150)-112,-10150]);
road(5.5,cloister,[-278,-4202],[-324,-4260],[-329,-4320],[-281,-4490],[-198,-4620],[-122,-4900],[64,-5310],
  [224,-5710],[480,-6270],[870,-6640],[1060,-6940],[1050,-7140],northFork);

// Drohobycz, Zone 8 Col. XXIX (1880), north-west quadrant.
// Fit the surveyed bends between the existing village and highway.
// Reuse a highway vertex so the through road keeps its exact profile.
export const czertyzSites={nadKinskim:[-2720,-1120],holoka:[-3750,-3910]};
const forestFork=districtRoutes[5][0].find(([x])=>x>=-3160);
road(3.3,niedzwiedza,[-1536,-1107],[-1570,-1121],[-1610,-1140],[-1740,-1140],
  [-1970,-1106],[-2220,-1127],[-2480,-1102],czertyzSites.nadKinskim,
  [-2790,-1290],[-2920,-1500],[-2950,-1720],[-2970,-1920],
  [-3100,-2050],[-3230,-2210],[-3310,-2440],[-3340,-2730],
  [-3390,-2980],[-3500,-3130],[-3600,-3250],[-3620,-3410],
  [-3550,-3840],[-3470,-4130],[-3440,-4410],[-3420,-4680],
  [-3340,-5050],[-3250,-5420],[-3210,-5740],forestFork);

// The Dniester line follows the developed approach curves at either
// end of the yard. The Borysław branch turns out of the southern throat.
const northEnd=[2620,throughRail(2620)],southEnd=[5260,throughRail(5260)];
export const districtRail=[
  alignment(24,[northEnd,[2470,-13156],[2030,-13208],[1490,-13154],
    [880,-13003],[138,-12800],[-570,-12460],[-1450,-11900],[-2340,-11060],
    [-3170,-9960],[-3880,-8790],[-4610,-7430],[-5240,-6100],[-5740,-4830]]),
  alignment(24,[southEnd,[5490,-13219],[5700,-13232],[6020,-13215],[6240,-13190]]),
  alignment(24,[[4500,throughRail(4500)],[4690,-12954],[4900,-12902],
    [5110,-12776],[5390,-12430],[5680,-11860],[6010,-11030],[6320,-10050],[6470,-9520]])
];
const barMouth=[riverX(-6320),-6320],tributary=[3270,-3180];
export const districtRivers=[
  [alignment(17,[[3440,2940],[3490,2700],[3420,2440],[3460,2120],[3350,1760],
    [3270,1350],[3160,1060],[3110,770],[3150,320],[3120,-70],[3200,-450],
    [3180,-880],[3210,-1370],[3260,-1900],[3310,-2260],[3270,-2700],tributary,
    [3200,-3550],[3155,-3980],[3020,-4510],[2870,-5050],[2800,-5410],
    [2710,-5750],[2570,-6050],barMouth]),6.8],
  [alignment(17,[[5720,2910],[5630,2590],[5420,2050],[5310,1600],[5190,1150],
    [5080,780],[4970,340],[4940,80],[4880,-430],[4800,-960],[4620,-1400],
    [4390,-1850],[4080,-2240],[3790,-2530],[3550,-2860],tributary]),4.2],
  [alignment(17,[[6400,-8060],[6320,-8200],[6170,-8680],[5800,-9340],
    [5640,-9820],[5400,-10300],[riverX(-10600),-10600]]),8.2],
  // The gazetteer puts the Hryszne on the left bank of the Bar,
  // and Bronica near the sources of the Trudnica. These small reaches
  // interpolate between the roads and contours of the district sheet.
  [alignment(8,[[2380,-2600],[2428,-2654],[2480,-2669],[2545,-2734],
    [2590,-2735],[2640,-2779],[2710,-2784],[2750,-2777],[2810,-2790],
    [2865,-2753],[2920,-2750],[2960,-2727],[3050,-2750],[3120,-2710],
    [3200,-2724],[3270,-2700]]),3.4],
  [alignment(17,[[-4430,-3910],[-4530,-4100],[-4560,-4410],[-4670,-4810],
    [-4675,-4975],[-4755,-5300],[-4740,-5510],[-4690,-5740],[-4680,-5960],
    [-4600,-6170],[-4620,-6360],[-4540,-6650],[-4340,-6910],[-4220,-7280],
    [-4260,-7560],[-4140,-7810],[-4060,-8280],[-3920,-8630],[-3870,-9010],
    [-3920,-9300],[-3880,-9620],[-3960,-10030],[-3880,-10610],[-3600,-11200],
    [-3610,-11580],[-3480,-12170],[-3510,-12600],[-3420,-13040],[-3420,-13610]]),5.4]
];

// Resolve bridge positions from actual interpolated centre-lines, so that
// road, bank, map and collision data agree even on the skew crossings.
export const districtBridges=[];
function cross([line,width],rail,streamIndex=-1){
  // Each salt-road crossing has a known reach on Plate I. Restrict
  // exact intersections to overlapping southing ranges of both lines.
  const segment=streamIndex<0?null:districtRivers[streamIndex];
  const limits=segment?.[0].map(([x])=>x);
  const first=limits?Math.min(...limits):-Infinity,last=limits?Math.max(...limits):Infinity;
  for(let j=1;j<line.length;j++){
    const [x,z]=line[j-1],[u,v]=line[j],dx=u-x,dz=v-z,d=Math.hypot(dx,dz);
    const xmin=Math.min(x,u),xmax=Math.max(x,u),zmin=Math.min(z,v),zmax=Math.max(z,v);
    if(xmax<first||xmin>last)continue;
    function deck(t,span,sine,regional){
      const length=Math.max(18,Math.ceil((span+9)/Math.max(.2,sine)));
      if(districtBridges.some(b=>Math.hypot(b.x-x-t*dx,b.z-z-t*dz)<.01))return;
      districtBridges.push({x:x+t*dx,z:z+t*dz,dx:dx/d,dz:dz/d,width,length,rail,regional,streamIndex});
    }
    if(!segment&&zmin<-2340){
      const a=x-riverX(z),b=u-riverX(v);
      if(a*b<=0&&a!==0){
        const t=a/(a-b),q=z+t*dz,m=(riverX(q+1)-riverX(q-1))/2;
        deck(t,13,Math.abs(dx-m*dz)/d/Math.hypot(1,m),true);
      }
    }
    if(!segment)continue;
    const [stream,span]=segment;
    for(let i=1;i<stream.length;i++){
      const a=stream[i-1],b=stream[i];
      if(Math.min(a[0],b[0])>xmax||Math.max(a[0],b[0])<xmin||
         Math.min(a[1],b[1])>zmax||Math.max(a[1],b[1])<zmin)continue;
      const ex=b[0]-a[0],ez=b[1]-a[1],det=dx*ez-dz*ex;
      if(!det)continue;
      const t=((a[0]-x)*ez-(a[1]-z)*ex)/det,s=((a[0]-x)*dz-(a[1]-z)*dx)/det;
      if(t>0&&t<=1&&s>=0&&s<1)deck(t,span,Math.abs(det)/d/Math.hypot(ex,ez),false);
    }
  }
}
cross(districtRoutes[2],false);
cross(districtRoutes[3],false,0);
cross(districtRoutes[3],false,1);
for(const line of districtRail)cross([line,4.8],true);

cross(districtRoutes[2],false,3);
cross(districtRoutes[5],false,4);
cross([districtRail[0],4.8],true,4);
