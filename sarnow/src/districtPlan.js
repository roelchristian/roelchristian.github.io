// Plate I (1:100,000), north at the top. Positions read from the scale
// bar, rounded to tens of metres. X is southing, Z westing. Preserve the
// surveyed endpoints on Plate II and the existing town and station plans.
import {roadX,riverX,throughRail,regionalRoad} from './regionPlan.js';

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
// Shared with the last forest road on Plate II. Keep the approach
// clear of crofts before the district road starts at the fork.
export const nahujApproach=[[[2591,1709],westFork],4.2];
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

// Northern extension. The villages are road junctions, separate from
// both booking offices. Keep the existing district stop indices stable.
export const northSites={
  dublany:[-10900,-1940],kranzberg:[-10440,-3520],nowoszyce:[-7840,-4600],
  dobrowlany:[-5100,-13900],wola:[-5380,-10400],prusy:[-8690,-6760]
};
const {dublany,kranzberg,nowoszyce,dobrowlany,wola,prusy}=northSites;
export const northForecourts={dobrowlany:[-5100,-15040],dublany:[-10440,-2750]};
export const northRoadStart=districtRoutes.length;
// The Sambor highway crosses the Bystrzyca beyond Nowoszyce. The
// Dublany crossing clears the western points of the station loop.
road(7.2,[-5770,-4730],[-6180,-4510],[-6660,-4460],[-7180,-4580],nowoszyce,
  [-8020,-4530],[-8290,-4270],[-8600,-4020],[-9080,-3890],[-9620,-3810],
  [-10090,-3730],[-10330,-3640],kranzberg,[-10440,-3400],[-10440,-3130],
  [-10440,-2900],northForecourts.dublany,[-10440,-2590],[-10440,-2350],
  [-10440,-2110],[-10460,-2010],[-10500,-1970],[-10670,-1950],dublany,
  [-11180,-1800],[-11590,-1480],[-12110,-1110]);
// The Trudnica valley road stays on the northern terraces. Final bend
// runs alongside the forecourt, keeping the turning circle off the lane.
road(5.9,bronica,[-5150,-6170],[-5200,-6840],[-4990,-7690],[-4910,-8200],
  [-5020,-8930],[-5230,-9520],wola,[-5230,-11100],[-4970,-11600],
  [-4880,-12300],[-4940,-13000],dobrowlany,[-5270,-14310],[-5370,-14730],
  [-5360,-14900],[-5280,-15010],[-5210,-15040],northForecourts.dobrowlany,
  [-4960,-15040],[-4820,-15020],[-4680,-14880],[-4510,-14500],
  [-4550,-14260],[-4790,-14040],dobrowlany);
road(5.3,nowoszyce,[-8100,-5180],[-8200,-5680],[-8470,-6380],prusy,
  [-8440,-7370],[-7960,-7790],[-7420,-8390],[-7040,-8990],[-6430,-9570],
  [-5890,-9810],wola);
road(6.4,northFork,[540,-8090],[270,-9020],[-350,-10080],[-1030,-10930],
  [-1890,-11600],[-2630,-12510],[-3150,-13040],[-3660,-13240],
  [-4350,-13430],dobrowlany);

// Łużek Dolny, SGKP V (1884), pp. 835–836. Reconstructed local
// alignments tied to the existing 1880 ridge and Sambor road vertices.
// Keep the old route order, in particular the through lane at index 7.
export const luzekSites={luzek:[-6060,-2540],broniczary:[-4430,-3050],kawna:[-4960,-1640]};
const {luzek,broniczary,kawna}=luzekSites;
export const luzekRoadStart=districtRoutes.length;
road(3.05,[-3310,-2440],[-3400,-2430],[-3550,-2490],[-3660,-2620],
  [-3870,-2660],[-4010,-2760],[-4180,-2950],[-4320,-3030],broniczary);
road(3.45,broniczary,[-4520,-3010],[-4560,-2830],[-4550,-2600],
  [-4630,-2400],[-4690,-2100],[-4790,-1860],kawna);
road(4.3,kawna,[-5110,-1600],[-5330,-1680],[-5540,-1760],
  [-5680,-1900],[-5810,-2170],[-5900,-2410],luzek);
road(4.15,luzek,[-6090,-2730],[-6100,-2980],[-6210,-3250],[-6220,-3510],
  [-6250,-3820],[-6200,-4140],[-6180,-4510]);
road(4.7,luzek,[-6290,-2530],[-6600,-2650],[-6870,-2840],[-7050,-3160],
  [-7380,-3400],[-7540,-3780],[-7610,-4140],nowoszyce);
road(3.8,luzek,[-6120,-2320],[-6150,-2130],[-6100,-1800],[-5970,-1550],
  [-5860,-1180],[-5820,-850]);

// Nahujowice. The 1880 Spezialkarte, Zone 8 XXVIII–XXIX, shows
// the two church sites astride the sheet join, c. 1.8 km apart.
// Keep the old junction at the lower village. Attach each new lane at
// an actual road vertex so the walking and coach graphs share the pins.
export const nahujRoadStart=districtRoutes.length;
export const nahujSites={wyzne:[4210,3730],sloboda:[2910,180]};
const {wyzne,sloboda}=nahujSites;
const upperEnd=[3240,2940];
road(5.65,[4645,4540],[4530,4370],[4395,4100], [4310,3940],wyzne,
  [4040,3530],[3920,3460],[3730,3290],[3600,3210],[3410,3040],upperEnd);
road(5.15,[3440,4440],[3550,4290],[3730,4160],[3960,3950],wyzne,
  [4370,3570],[4570,3480],[4760,3260],[4970,2980],[5260,2810]);

// A street set slightly above the houses on the Zbór and the field
// road behind the farms. Break the frontage before the newer settlement.
const lowerEnds=[[3025,1730],[2960,1430],[2990,1160],[2940,880]];
const upperEnds=[[2780,1750],[2790,1440],[2780,1170],[2795,905]];
road(4.85,nahujowice,[3050,2150],[3040,1980],lowerEnds[0],lowerEnds[1],
  lowerEnds[2],lowerEnds[3],[2975,670],[2990,510],[2955,365],sloboda,
  [2830,90],[2720,50],[2630,16],[2580,-50]);
road(3.7,[2960,2180],[2860,2090],westFork,upperEnds[0],upperEnds[1],
  upperEnds[2],upperEnds[3],[2760,710],[2650,580],[2540,342]);
// Wide stock lanes from the rear field road to drinking places.
// Leave the last few metres of each descent in grass.
for(let j=0;j<4;j++){
  const [a,b]=upperEnds[j],[u,v]=lowerEnds[j];
  road(3.75,upperEnds[j],[(a+u)/2,(b+v)/2+13*Math.cos(j*3)],
    lowerEnds[j],[u+52,v-3],[u+102,v-13]);
}
const upperStreet=districtRoutes[nahujRoadStart][0];
const lowerStreet=districtRoutes[nahujRoadStart+2][0];
export const nahujStreets={
  upper:upperStreet,
  lower:[...districtRoutes[2][0].filter(([,z])=>z>2360),...lowerStreet.filter(([,z])=>z>=870)],
  farms:districtRoutes[nahujRoadStart+3][0].filter(([,z])=>z>=670),
  sloboda:lowerStreet.filter(([x,z])=>z<=470&&x>2700)
};

// The two new station tangents and the intervening curves approximate
// the gazetteer chainages of 13 and 29 km from Drohobycz.
// The Dniester line follows the developed approach curves at either
// end of the yard. The Borysław branch turns out of the southern throat.
const northEnd=[2620,throughRail(2620)],southEnd=[5260,throughRail(5260)];
export const districtRail=[
  alignment(24,[northEnd,[2470,-13172],[2260,-13300],[2110,-13580],
    [2070,-14100],[2030,-15250],[1960,-16218],[1790,-16648],[1500,-16938],
    [1130,-16998],[720,-16848],[220,-16240],[-490,-15490],[-1050,-15200],
    [-2200,-15100],[-3130,-15100],[-4170,-15100],[-4600,-15100],[-5100,-15100],
    [-5600,-15100],[-6100,-15100],[-7180,-15080],[-8110,-14910],[-8770,-14610],
    [-9340,-13980],[-9740,-13220],[-9910,-12000],[-10010,-10460],
    [-10180,-9350],[-10330,-8540],[-10470,-7660],[-10500,-6860],
    [-10500,-4410],[-10500,-3250],[-10500,-2750],[-10500,-2250],
    [-10500,-1700],[-10620,-480],[-11010,690],[-11760,2510]]),
  alignment(24,[southEnd,[5490,-13219]]),
  alignment(24,[[4500,throughRail(4500)],[4690,-12954],[4900,-12902],
    [5110,-12776],[5390,-12430],[5680,-11860],[6010,-11030],[6320,-10050],[6470,-9520]])
];
const liszniaFork=[riverX(-6320),-6320],tributary=[3270,-3180];
export const districtRivers=[
  [alignment(17,[[4870,4700],[4780,4480],[4670,4320],[4560,4070],[4530,3940],
    [4400,3760],[4375,3670],[4290,3590],[4150,3420],[4030,3350],[3920,3230],
    [3780,3160],[3670,3020],[3480,2910],[3360,2800],[3300,2660],[3240,2400],
    [3215,2300],[3170,2120],[3195,1890],[3165,1710],[3150,1570],[3100,1430],
    [3140,1240],[3120,1050],[3095,910],[3150,695],[3175,490],
    [3105,290],[3120,-70],[3200,-450],
    [3180,-880],[3210,-1370],[3260,-1900],[3310,-2260],[3270,-2700],tributary,
    [3200,-3550],[3155,-3980],[3020,-4510],[2870,-5050],[2800,-5410],
    [2710,-5750],[2570,-6050],liszniaFork]),2.2],
  [alignment(17,[[5720,2910],[5630,2590],[5420,2050],[5310,1600],[5190,1150],
    [5080,780],[4970,340],[4940,80],[4880,-430],[4800,-960],[4620,-1400],
    [4390,-1850],[4080,-2240],[3790,-2530],[3550,-2860],tributary]),2.15],
  // The Tyśmienica passes south of the town. The old survey bent
  // into the Bar here, several kilometres before their true meeting.
  [alignment(17,[[6400,-8060],[6320,-8200],[6170,-8680],[5800,-9340],
    [5640,-9820],[5400,-10300],[5156,-10600],[5130,-10760],[5200,-10910],
    [5170,-11160],[5260,-11380],[5210,-11510],[5270,-11700],[5190,-11900],
    [5270,-12170],[5298,-12565],[5265,-12730],[5315,-12900],[5318,-13155],
    [5260,-13320],[5050,-13580],[4990,-13710]]),8.2],
  // The gazetteer puts the Hryszne on the left bank of the Bar,
  // and Bronica near the sources of the Trudnica. These small reaches
  // interpolate between the roads and contours of the district sheet.
  [alignment(8,[[2380,-2600],[2428,-2654],[2480,-2669],[2545,-2734],
    [2590,-2735],[2640,-2779],[2710,-2784],[2750,-2777],[2810,-2790],
    [2865,-2753],[2920,-2750],[2960,-2727],[3050,-2750],[3120,-2710],
    [3200,-2724],[3270,-2700]]),3.4],
  [alignment(17,[[-5280,180],[-5370,-130],[-5340,-370],[-5500,-590],
    [-5480,-860],[-5540,-1120],[-5490,-1410],[-5440,-1610],[-5360,-1840],
    [-5310,-2010],[-5170,-2120],[-5090,-2330],[-4950,-2500],[-4900,-2730],
    [-4770,-3000],[-4850,-3260],[-4720,-3520],[-4690,-3720],
    [-4580,-3990],[-4620,-4190],[-4560,-4410],[-4670,-4810],
    [-4675,-4975],[-4755,-5300],[-4740,-5510],[-4690,-5740],[-4680,-5960],
    [-4600,-6170],[-4620,-6360],[-4540,-6650],[-4340,-6910],[-4220,-7280],
    [-4260,-7560],[-4140,-7810],[-4060,-8280],[-3920,-8630],[-3870,-9010],
    [-3920,-9300],[-3880,-9620],[-3960,-10030],[-3880,-10610],[-3600,-11200],
    [-3610,-11580],[-3480,-12170],[-3510,-12600],[-3420,-13040],[-3580,-13310],
    [-3950,-13520],[-4050,-13900],[-4110,-14260],[-3950,-14520],
    [-3830,-14910],[-3810,-15220],[-3690,-15560],[-3810,-16010],
    [-3610,-16370],[-3590,-16840],[-3480,-17260]]),5.4],
  // Bystrzyca: gravel reaches, meanders and a northward turn where the
  // railway crosses. Heights are assigned separately from the Trudnica.
  [alignment(23,[[-6810,3230],[-7020,2600],[-6940,2230],[-6960,1740],
    [-7310,1120],[-7200,610],[-7310,270],[-7690,-260],[-7580,-710],
    [-7720,-1320],[-7740,-1740],[-7940,-2140],[-7850,-2560],[-7980,-3110],
    [-7960,-3620],[-8170,-4180],[-8600,-4580],[-8680,-5170],[-8990,-5750],
    [-9040,-6290],[-9200,-6760],[-9130,-7310],[-9330,-7770],[-9680,-7890],
    [-10020,-7860],[-10560,-7770],[-10920,-8050],[-11070,-8490],
    [-11050,-9170],[-11360,-9740],[-11220,-10440],[-11370,-10830],
    [-11610,-11180],[-11520,-11640],[-11750,-12200],[-11810,-12830],
    [-12080,-13320],[-12370,-14120]]),16.5],
  // Broniczary rises south of the Trudnica. Shared mouth at the same datum.
  [alignment(14,[[-3830,-470],[-3910,-670],[-3860,-890],[-3980,-1100],
    [-4050,-1360],[-4010,-1570],[-4120,-1790],[-4070,-2000],
    [-4170,-2240],[-4200,-2500],[-4140,-2720],[-4250,-2860],
    [-4210,-3020],[-4300,-3240],[-4250,-3410],[-4360,-3650],
    [-4410,-3890],[-4380,-4120],[-4560,-4410]]),3.1],
  // Carry the last Medweżanka station into the Niedźwiedzińska valley,
  // below Czertyż. Tie in at a shared station on the right of Trudnica.
  [alignment(19,[[-1788,-2217],[-1828,-2295],[-1818,-2390],[-1890,-2530],
    [-1880,-2690],[-1930,-2840],[-1915,-2960],[-2005,-3100],[-2030,-3320],
    [-2120,-3470],[-2100,-3615],[-2165,-3760],[-2170,-3890],[-2270,-4080],
    [-2260,-4220],[-2330,-4360],[-2335,-4580],[-2440,-4790],[-2410,-4980],
    [-2520,-5150],[-2510,-5330],[-2640,-5510],[-2660,-5650],[-2760,-5820],
    [-2730,-6010],[-2870,-6240],[-2830,-6460],[-2940,-6690],[-2980,-6910],
    [-3080,-7050],[-3090,-7230],[-3210,-7360],[-3290,-7580],[-3460,-7680],
    [-3510,-7890],[-3680,-7970],[-3760,-8100],[-3990,-8210],[-4060,-8280]]),3.25]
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
for(const reach of [4,5,6]){
  if(reach===5)cross([districtRail[0],4.8],true,reach);
  for(let i=northRoadStart;i<districtRoutes.length;i++)cross(districtRoutes[i],false,reach);
}

cross(districtRoutes[nahujRoadStart+1],false,0);
cross(districtRoutes[5],false,7);
cross(districtRoutes[5],false);
cross(districtRoutes[11],false);
for(const line of districtRail)cross([line,4.8],true,2);
// The post road has its own existing bridge at the monastery bend.
cross([regionalRoad.filter(([,z])=>z< -6320),7.6],false);
export const postCrossing=districtBridges.find(b=>b.regional&&!b.rail&&b.width===7.6);

// Append only. Saved carriage stops use the original district indices.
export const coachSites=[...Object.values(districtSites),wola,dobrowlany,nowoszyce,prusy,
  dublany,kranzberg,northForecourts.dobrowlany,northForecourts.dublany];
