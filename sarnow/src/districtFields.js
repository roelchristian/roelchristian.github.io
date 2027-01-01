import {holdingAt,holdingBounds,holdingInk} from './holdingCover.js';
import {fieldTint} from './bereznicaPlan.js';
import {pondFieldTint,pondPost} from './pondFieldPlan.js';
import {sedgeWind} from './herbs.js';
import {bankDistance} from './lozy.js';
import {forestWorkBlocked,inCzertyz} from './czertyz.js';
// Słownik geograficzny Królestwa Polskiego, entries for the five villages
// and the district of Drohobycz. The reported land uses guide the balance
// of crops, hay and pasture. Lots, orchard rows and wayside objects are
// interpretations, not individual parcels taken from a cadastral survey.
import {register as nearby} from './exteriorDetail.js';
import {nahujStreets,districtRoutes,districtSites,northSites,northRoadStart,luzekRoadStart,districtRivers,districtBridges} from './districtPlan.js';
import {districtClearance,districtInside,villageNear} from './districtLand.js';
import {roadX,riverX} from './regionPlan.js';
import {originalStand as inWoods} from './forestPlan.js';
import {randomStream,treeWind,winterBoughs,leafQuad,ring,box,quad,tri,surface,tint} from './mesh.js';
import {drying,sheaves,stubble} from './harvestSeason.js';

export const districtPlots=[],districtFruit=[];
const fields=new Map(),obstacles=new Map(),markers=[],work=[];
const key=(i,j)=>i*512+j;
let random=randomStream(18850907);
const between=(a,b)=>a+(b-a)*random();
const sites=[...Object.values(districtSites),...Object.values(northSites)];
const linear=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function inside(plot,x,z){
  if(x<plot.minX||x>plot.maxX||z<plot.minZ||z>plot.maxZ)return false;
  const p=plot.points;
  for(let j=0;j<4;j++){
    const a=p[j],b=p[(j+1)%4];
    if((b[0]-a[0])*(z-a[1])<(b[1]-a[1])*(x-a[0]))return false;
  }
  return true;
}
const at=(x,z)=>fields.get(key(Math.floor(x/128),Math.floor(z/128)));
export function districtFieldTint(x,z){
  const farm=fieldTint(x,z);
  if(farm)return farm;
  const smallholding=pondFieldTint(x,z);
  if(smallholding)return smallholding;
  // Keep the outfields visible on coarse terrain outside the valley
  // texture and on the software renderer's grass and orchard meshes.
  const holding=holdingAt(x,z);
  if(holding&&!holding.legacy&&holding.kind!=='yard')return holdingInk(holding);
  if(Math.abs(x)<2000&&Math.abs(z)<2000)return 0;
  const bank=bankDistance(x,z);
  if(bank<33)return bank<3?0x706648:bank<11?0x596e3d:0x708549;
  const plots=at(x,z);
  if(plots)for(const p of plots)if(inside(p,x,z)){
    // Leave the outer baulk and the turning ground at both ends in
    // grass. The blue byte on the tilled ground still carries the
    // furrow angle for the lower-valley seasonal shader.
    const a=p.points[0],u=x-a[0],v=z-a[1];
    const across=p.ux*u+p.uz*v,along=p.vx*u+p.vz*v;
    if(across<1.7||across>p.width-1.7||along<3.6||along>p.depth-4)
      return p.kind==='meadow'?0x708147:0x7c8d4a;
    return p.colour;
  }
  return 0;
}
function register(index,box,size,item){
  for(let i=Math.floor(box.minX/size);i<=Math.floor(box.maxX/size);i++)
    for(let j=Math.floor(box.minZ/size);j<=Math.floor(box.maxZ/size);j++){
      const k=key(i,j);
      if(!index.has(k))index.set(k,[]);
      index.get(k).push(item);
    }
}
function obstacle(x,z,r){
  const m=r+.8;
  register(obstacles,{minX:x-m,maxX:x+m,minZ:z-m,maxZ:z+m},64,[x,z,r]);
}
export function districtFieldBlocked(x,z,mounted=false){
  if(x< -1700&&z< -760&&forestWorkBlocked(x,z,mounted))return true;
  const list=obstacles.get(key(Math.floor(x/64),Math.floor(z/64)));
  if(list)for(const [a,b,r] of list)if((x-a)**2+(z-b)**2<(r+(mounted?.61:.29))**2)return true;
  return false;
}

// The old tracks from the estate enter the new roads at these three
// forks. Leave their approaches unplanted, including room for turning.
obstacle(...pondPost,.14);
const forks=[[-2620,2820],[2773,1862],[2764,-1979]];
function clear(x,z,setback=17){
  // Includes sidings, goods roads and approaches beyond the switches.
  if(Math.abs(x+5100)<435&&Math.abs(z+15100)<105||
     Math.abs(x+10500)<105&&Math.abs(z+2750)<435)return false;
  if(Math.max(Math.abs(x),Math.abs(z))<2050||villageNear(x,z,216)||
    !districtInside(x,z)||districtClearance(x,z,setback)||inCzertyz(x,z)||inWoods(x,z))return false;
  if(z< -2250&&(Math.abs(x-roadX(z))<300||Math.abs(x-riverX(z))<65))return false;
  for(const [a,b] of forks)if((x-a)**2+(z-b)**2<360**2)return false;
  return true;
}
function intersects(a,b){
  if(a.maxX<=b.minX||a.maxZ<=b.minZ||a.minX>=b.maxX||a.minZ>=b.maxZ)return false;
  for(const plot of [a,b]){
    const p=plot.points,other=plot===a?b.points:a.points;
    for(let i=0;i<4;i++){
      const [x,z]=p[i],[u,v]=p[(i+1)%4];
      if(other.every(([m,n])=>(u-x)*(n-z)<=(v-z)*(m-x)))return false;
    }
  }
  return true;
}
let markerLimit=Infinity;
function parcel(points,kind,colour,nahuj=false){
  // Where the new lane cuts the headlands, keep the original outer
  // boundaries. Taper the kitchen plot and set back the cereal strip.
  // Fit these before measuring so harvest rows follow the new edges.
  const [corner]=points;
  if(kind==='garden' && Math.hypot(corner[0]-2645,corner[1]+560)<2){
    points[0]=linear(points[0],points[1],.24);
    points[3]=linear(points[3],points[2],.79);
  }else if(kind==='grain' && Math.hypot(corner[0]-2648,corner[1]+638)<2){
    points[1]=linear(points[1],points[0],.24);
    points[2]=linear(points[2],points[3],.12);
  }
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
  const plot={points,kind,colour,minX:Math.min(...xs),maxX:Math.max(...xs),
    minZ:Math.min(...zs),maxZ:Math.max(...zs)};
  const a=linear(points[0],points[1],.5),b=linear(points[3],points[2],.5);
  for(const f of [0,.5,1]){
    const p=linear(points[0],points[1],f),q=linear(points[3],points[2],f);
    for(const t of [0,.25,.5,.75,1]){
      const [x,z]=linear(p,q,t);
      if(nahuj? !districtInside(x,z)||inWoods(x,z)||districtClearance(x,z,20):!clear(x,z))return;
    }
  }
  for(let i=Math.floor(plot.minX/128);i<=Math.floor(plot.maxX/128);i++)
    for(let j=Math.floor(plot.minZ/128);j<=Math.floor(plot.maxZ/128);j++){
      const near=fields.get(key(i,j));
      if(near?.some(other=>intersects(plot,other)))return;
    }
  // A narrow stream or a railway may enter and leave a long lot
  // between the five cross-sections above. Check the perimeter too.
  for(let i=0;i<4;i++){
    const [x,z]=points[i],[u,v]=points[(i+1)%4],n=Math.ceil(Math.hypot(u-x,v-z)/16);
    for(let j=1;j<n;j++)if(districtClearance(x+(u-x)*j/n,z+(v-z)*j/n,17))return;
  }
  const [o,r,,l]=points,dx=r[0]-o[0],dz=r[1]-o[1],ex=l[0]-o[0],ez=l[1]-o[1];
  const width=Math.hypot(dx,dz),depth=Math.hypot(ex,ez),det=dx*ez-dz*ex;
  if(det<1)return;
  Object.assign(plot,{width,depth,ux:width*ez/det,uz:-width*ex/det,vx:-depth*dz/det,vz:depth*dx/det});
  districtPlots.push(plot);
  register(fields,plot,128,plot);
  if(nahuj){
    // Ground colour and the map carry every parcel. Only a handful
    // of harvest groups in the new valley need permanent geometry.
    if(work.length<harvestLimit+5 && kind==='grain' && fieldRandom()<.065)work.push([a,b,kind]);
    return;
  }
  if(kind==='orchard'){
    for(let i=0;i<3;i++)for(let j=0;j<5;j++){
      if(random()<.13)continue;
      const t=.5+(i-1)*.19+between(-.018,.018);
      const [x,z]=linear(linear(points[0],points[1],t),linear(points[3],points[2],t),.17+j*.159+between(-.02,.02));
      if(!clear(x,z))continue;
      districtFruit.push([x,z]);obstacle(x,z,.16);
    }
  }else if((kind==='meadow'||kind==='grain')&&random()<.27){
    work.push([a,b,kind]);
  }
  if(markers.length<markerLimit&&random()<.14){
    const [x,z]=points[0],angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
    const f=random(),u=x-13*Math.cos(angle),v=z-13*Math.sin(angle);
    if(!clear(u,v,7))return;
    markers.push([u,v,angle,f]);
    obstacle(u,v,.27);
    if(f>=.62)for(let k=.4;k<=2.21;k+=.4)obstacle(u+k*Math.cos(angle),v+k*Math.sin(angle),.12);
  }
}

// Different headlands on either side of the road. Each group has one
// general ploughing direction and a common grass baulk at the near end.
// The forest, water meadows and sharp changes of direction break a run.
const palettes={
  grain:[0xab9e56,0xb49c51,0xb19954,0xad8f47],
  garden:[0x83934c,0x788c45,0x879c54],
  orchard:[0x708345,0x738447],meadow:[0x768946,0x7f9255,0x829554]
};
function strips(id,start,end,depth,grass,side=0,seed){
  const line=districtRoutes[id][0];
  if(seed)random=randomStream(seed);
  for(const sign of side?[side]:[-1,1]){
    let i=side?start:start+Math.floor(random()*4);
    while(i<Math.min(end,line.length-1)){
      const next=Math.min(i+2+Math.floor(random()*3),line.length-1);
      const a=line[i],b=line[next],dx=b[0]-a[0],dz=b[1]-a[1],span=Math.hypot(dx,dz);
      i=next+(random()<.1?3:0);
      const u=dx/span,v=dz/span;
      const near=between(24,35),f=between(-.12,.12);
      const p=(s,d)=>[a[0]+(s+f*d)*u-d*v*sign,a[1]+(s+f*d)*v+d*u*sign];
      const [x,z]=p(span*.5,near);
      if(!clear(x,z))continue;
      let kind=random()<grass?'meadow':random()<.34?'garden':'grain';
      if(districtFruit.length<(id<7?127:180)&&random()<.19&&sites.some(([m,n])=>(m-x)**2+(n-z)**2<765**2))kind='orchard';
      if(id>=luzekRoadStart&&bankDistance(x,z)<56)kind='meadow';
      const palette=palettes[kind];
      let ink=palette[Math.floor(random()*palette.length)];
      // In the lower valley the blue byte encodes the furrow angle.
      if(z< -3420&&(kind==='grain'||kind==='garden'))
        ink=(ink&0xffff00)+Math.round(192+Math.min(58,Math.max(-34,100*v/(u||.01))));
      const reach=kind==='orchard'?54:between(.6,1.05)*depth;
      const far=near+reach;
      const pts=[p(2,near),p(span-2,near),p(span-3,far),p(3,far+between(-.06,.06)*reach)];
      parcel(sign<0?[pts[1],pts[0],pts[3],pts[2]]:pts,kind,ink);
    }
  }
}
// Mixed pasture on the Niedźwiedza side. The Zbór and Bar side changes
// from arable lots at Nahujowice to a high share of pasture at Uniatycze.
strips(0,4,112,185,.44);
strips(1,51,166,116,.42);
// Start each surviving row with its old seed, so the new strips do
// not move the holdings beside Staw Długi and the railway stations.
// The two omitted orchard groups formerly accounted for 28 trees.
strips(2,102,134,159,.28,-1,2227789615);
strips(2,179,216,159,.28,-1,1901404011);
strips(2,180,216,159,.28,1,1811232162);
strips(2,219,461,174,.56,0,3722645098);
// The cultivated side of Jasienica faces north-east. Keep the wooded
// south-western heights clear. Bronica has long runs of peasant tillage.
strips(3,171,428,201,.29,0,853681099);
strips(5,4,282,291,.14);
strips(5,290,515,203,.25);
strips(6,39,160,132,.32);

// Moist pastures north of Nowoszyce and below Prusy, long arable
// strips around Wola Jakubowa and finer market plots at Dobrowlany.
// Keep the grain running inland from the road and leave the banks free.
// Bound the new harvest meshes independently of the length of each road.
for(const [id,start,end,depth,grass] of [
  [7,0,98,178,.31],[7,98,186,122,.79],[7,186,Infinity,210,.29],
  [8,4,275,238,.24],[8,275,Infinity,156,.36],
  [9,0,162,145,.66],[9,162,Infinity,198,.33],
  [10,9,Infinity,184,.38]
]){
  const before=work.length;
  strips(northRoadStart+id-7,start,end,depth,grass);
  if(work.length>before+6)work.length=before+6;
}

// Long strips on the way to Kawna, shorter pasture against Łozy,
// meadow along the headwaters. Leave the working forest ride unploughed.
// Cap new geometry independently of the area covered by the soil tint.
markerLimit=markers.length+6;
const harvestLimit=work.length+4;
for(const [offset,depth,grass] of [[1,104,.59],[2,188,.27],[3,218,.2],[4,148,.39],[5,104,.67]]){
  strips(luzekRoadStart+offset,0,Infinity,depth,grass);
  if(work.length>harvestLimit)work.length=harvestLimit;
}

// The 1853 cadastral study (Parkhuts and Atroshko, figs. 4–5)
// distinguishes long, narrow north–south possessions from the shorter,
// scattered allotments of Słoboda. Derive their ends from the same
// channel and street vertices as the map. Leave grass at the water
// and avoid the southern wood ride and the back doors of every yard.
export const nahujPlots=[];
const fieldRandom=randomStream(18530319);
function acrossValley(line,z){
  const i=line.findIndex(p=>p[1]<=z);
  if(i<1)return line[i===0?0:line.length-1][0];
  const [x,a]=line[i-1],[u,b]=line[i];
  return x+(u-x)*(z-a)/(b-a);
}
function allot(z,side,span,length,skew){
  const centre=z+span*.5;
  const upper=centre>=2940,sloboda=centre<750;
  const line=sloboda?nahujStreets.sloboda:upper?nahujStreets.upper:
    centre<2120?nahujStreets.farms:nahujStreets.lower;
  const bank=t=>acrossValley(districtRivers[0][0],t);
  const start=t=>side===1?bank(t)+68:acrossValley(line,t)-(upper?125:95);
  const x=start(z),u=start(z+span);
  if(side===-1)length=Math.min(length,Math.min(x,u)-2400);
  if(length<90)return;
  const a=[x,z],b=[u,z+span],c=[u+length*side,z+span+skew*length],d=[x+length*side,z+skew*length];
  const pts=side===1?[b,a,d,c]:[a,b,c,d];
  const kind=fieldRandom()<.27?'meadow':fieldRandom()<(sloboda?.49:.11)?'garden':'grain';
  const palette=palettes[kind],colour=palette[Math.floor(fieldRandom()*palette.length)];
  const before=districtPlots.length;
  parcel(pts,kind,colour,true);
  if(before<districtPlots.length)nahujPlots.push(districtPlots.at(-1));
}
for(const side of [-1,1]){
  for(let z=20;z<4420;){
    const upper=z>2900,sloboda=z<750;
    const span=(upper?22:sloboda?55:35)*(1+.56*fieldRandom());
    const length=(sloboda?215:upper?415:490)*(.69+.34*fieldRandom());
    allot(z,side,span,length,side*(upper?.06:sloboda?-.08:-.04));
    z+=span+2.4;
  }
}

// Leave the four cattle descents open. The damp grass runs past their
// ends and along the opposite bank in narrow pieces between the arable
// headlands and the uncut river margin. Keep the river margin before Słoboda
// open for grazing. A bend or a road can shorten or interrupt a piece.
const bottomStart=nahujPlots.length;
const bankX=z=>acrossValley(districtRivers[0][0],z);
for(const sign of [-1,1]){
  for(let z=85;z<2650;){
    const end=z+55+31*fieldRandom();
    const edge=t=>bankX(t)+sign*31;
    const outer=t=>sign>0?bankX(t)+61:
      Math.max(bankX(t)-85,acrossValley(nahujStreets.lower,t)+76);
    const a=[edge(z),z],b=[edge(end),end],c=[outer(end),end],d=[outer(z),z];
    if(sign*(d[0]-a[0])>18&&sign*(c[0]-b[0])>18){
      const n=districtPlots.length;
      parcel(sign>0?[b,a,d,c]:[a,b,c,d],'meadow',0x78904b,true);
      if(districtPlots.length>n)nahujPlots.push(districtPlots.at(-1));
    }
    z=end+2.3;
  }
}

// Słownik geograficzny VI (1885), pp. 880–882. The small holdings
// comprised 2,162 morgi arable, 466 meadow and garden, 434 pasture
// and two of wood. Match proportions within the represented valley,
// without attributing the state forests to the smallholders. Keep the
// gardens nearest Słoboda, the mowing grass by the water and the rough
// grazing higher up. Both grass uses share the map's meadow wash.
const area=p=>Math.abs(p.points.reduce((sum,[x,z],i)=>{
  const [u,v]=p.points[(i+1)%4];
  return sum+x*v-u*z;
},0))/2;
function distributeGrass(){
  const total=nahujPlots.reduce((sum,p)=>sum+area(p),0);
  let pasture=total*434/3062,hay=total*466/3062;
  const grass=p=>{p.kind='meadow';p.pasture=true;p.colour=0x82954f;pasture-=area(p);};
  const mow=p=>{hay-=area(p);};
  for(const [i,p] of nahujPlots.entries()){
    if(i>=bottomStart){
      if(p.minZ>410&&p.minZ<870||p.points[0][0]<bankX(p.points[0][1]))grass(p);
      else mow(p);
    }else if(p.kind==='garden'&&p.maxZ<750)mow(p);
  }
  // Mix the two banks and heights before apportioning the remainder.
  // Otherwise the last reach of the valley becomes entirely arable.
  const rank=randomStream(18850324);
  const upland=nahujPlots.slice(0,bottomStart).map(p=>[p,rank()]);
  upland.sort((a,b)=>a[1]-b[1]);
  for(const [p] of upland){
    if(p.kind==='grain'||p.kind==='garden'&&p.maxZ<750)continue;
    if(p.kind==='meadow'&&pasture>area(p)*.5)grass(p);
    else if(hay>area(p)*.5)mow(p);
    else{
      p.kind='grain';
      p.colour=palettes.grain[Math.floor(fieldRandom()*palettes.grain.length)];
    }
  }
}
distributeGrass();

// The Sarnów lane lies inside the upper-valley parcel mask. Keep its
// surveyed strips and their furrow directions. A small orchard occupies
// the grass wedge after the first bend, with a missing tree in the row.
const laneStart=districtFruit.length;
const laneFruit=[[-760,-369],[-766,-375],[-778,-387],[-784,-393],
  [-767,-364],[-773,-370],[-779,-376],[-785,-382],[-791,-388]];
for(const [x,z] of laneFruit){
  districtFruit.push([x,z]);
  obstacle(x,z,.16);
}

// Mown ground above the bridge, then the open rise at the Upper Wood
// turn. Only the permanent stacks and drying frames impede passage.
const stacks=[[-845,-449,1.72],[-851,-454,1.39],[-1220,-1051,1.92]];
const racks=[[-920,-609,.38],[-927,-617,.59],[-934,-629,.18],
  [-1040,-775,.95],[-1046,-780,1.23]];
// Orchard fragments and drying frames at the village end of the strips.
// An opening in each row leaves room for a cart to turn. All positions
// use the parcel's own oblique axes, including the ends of the river lots.
const atStrip=({points:[a,b,c,d]},s,t)=>linear(linear(a,b,s),linear(d,c,s),t);
for(const p of nahujPlots.filter(p=>p.kind==='garden'&&p.maxZ<750).slice(0,3)){
  for(let j=0;j<5;j++){
    const [x,z]=atStrip(p,.18+.14*j,(9+fieldRandom()*2+(j%2)*6)/p.depth);
    districtFruit.push([x,z]);obstacle(x,z,.16);
  }
}
const grassPlots=nahujPlots.slice(bottomStart).sort((a,b)=>a.minZ-b.minZ);
let lastGrazing=-Infinity,lastMowing=-Infinity,groups=0;
for(const p of grassPlots){
  if(p.pasture){
    if(p.minZ-lastGrazing<300)continue;
    lastGrazing=p.minZ;
    const [x,z]=atStrip(p,.39,.55),angle=Math.atan2(p.points[1][1]-p.points[0][1],p.points[1][0]-p.points[0][0]);
    markers.push([x,z,angle,.8]);
    for(let j=0;j<=5;j++)obstacle(x+j*.44*Math.cos(angle),z+j*.44*Math.sin(angle),.13);
    continue;
  }
  if(p.minZ-lastMowing<320)continue;
  lastMowing=p.minZ;
  if(groups++%2){
    for(const t of [.26,.38,.49]){
      const [x,z]=atStrip(p,t,.62+.07*fieldRandom());
      racks.push([x,z,fieldRandom()]);
    }
  }else{
    const [x,z]=atStrip(p,.38,.6);
    stacks.push([x,z,1.3+.45*fieldRandom()]);
  }
}
// A handful of stones and winter ricks break the long upland baulks.
// Keep the turning headland free and distinguish the two sides of the
// upper street. Leave the treeless higher ground in grazing.
for(const [i,p] of nahujPlots.entries()){
  if(p.minZ<2700||i%5!==0)continue;
  const [x,z]=atStrip(p,.065,11/p.depth);
  if(p.pasture){
    stacks.push([x,z,1.33+fieldRandom()*.3]);
  }else{
    markers.push([x,z,0,.5]);
    obstacle(x,z,.23);
  }
}
for(const [x,z,r] of stacks)obstacle(x,z,r);
for(const [x,z] of racks)obstacle(x,z,.84);
// Reuse the local grain and hay windows. The cereal strip's long axis
// runs at right angles to its .12 cross-slope.
work.push([[-970,-780],[-957,-888],'grain'],[[-961,-773],[-950,-865],'grain'],
  [[-1082,-835],[-1126,-870],'meadow']);

// The orchards are intercropped. Double rows of standards alternate
// with broad, open beds. Reuse district trees, winter branches and the
// trunk index. Keep the existing seed stream of the other farms intact.
const holdingFruitStart=districtFruit.length,holdingWorkStart=work.length,holdingBeds=[];
function plantHoldings(){
  const counts=new Map(),groups=new Map();
  const rng=randomStream(18850331);
  for(const {plot,l,r,n,f} of holdingBounds){
    if(plot.legacy)continue;
    const {kind,farm,slope}=plot,c=1/Math.hypot(1,slope),s=c*slope;
    const cx=(l+r)/2,cz=(n+f)/2;
    const within=(x,z)=>holdingAt(x,z)===plot;
    // The raised beds, windrows and cut stalks have no collision
    // geometry. Fit each small terrace to its parent field and keep
    // at most two per use and farm in the exterior detail stream.
    const use=kind==='orchard'||plot.crop==='potatoes'?'garden':kind==='hay'?'meadow':
      ['wheat','barley','rye','oats'].includes(plot.crop)?'grain':null;
    const bedKey=farm+use;
    if(use&&(groups.get(bedKey)||0)<2){
      const corners=[[-9,-12],[9,-12],[9,12],[-9,12]].map(([u,v])=>[cx+c*u-s*v,cz+s*u+c*v]);
      if(within(cx,cz)&&corners.every(([x,z])=>within(x,z))){
        holdingBeds.push({cx,cz,corners,use});
        groups.set(bedKey,(groups.get(bedKey)||0)+1);
      }
    }
    if(kind==='orchard'){
      const depth=(f-n)*c+(r-l)*Math.abs(s),width=(r-l)*c+(f-n)*Math.abs(s);
      const limit=farm===0?120:42;
      // Leave two-thirds of each orchard for vegetables and the
      // turning ground. Spread rows across all the farms' gardens.
      const pitch=112;
      for(let i=-Math.floor(width/(2*pitch));i<=width/(2*pitch);i++){
        for(const u of [i*pitch-5,i*pitch+5])for(let v=-Math.floor(depth/24)*12;v<=depth/2;v+=12){
          if((counts.get(farm)||0)>=limit)break;
          const x=cx+u*c-v*s+rng()-.5,z=cz+u*s+v*c+rng()-.5;
          if(rng()<.08||!within(x,z)||!within(x+4,z)||!within(x-4,z)||
            !within(x,z-4)||!within(x,z+4)||districtClearance(x,z,4))continue;
          districtFruit.push([x,z]);obstacle(x,z,.16);
          counts.set(farm,(counts.get(farm)||0)+1);
        }
      }
    }else if(use==='meadow'||use==='grain'){
      const hay=kind==='hay',key=2*farm+Number(hay);
      if((groups.get(key)||0)>=(farm===0?8:4))continue;
      // Sample short runs inside the actual contour. The distance
      // between stooks is about 4 m and between haycocks about 8 m.
      for(let j=0;j<6;j++){
        const x=l+(.16+.68*rng())*(r-l),z=n+(.16+.68*rng())*(f-n);
        if(![-4,0,4,8,12,16,20,24].every(t=>within(x-t*s,z+t*c)))continue;
        const d=hay?56:85;
        work.push([[x,z],[x-d*s,z+d*c],hay?'meadow':'grain']);
        groups.set(key,(groups.get(key)||0)+1);
        break;
      }
    }
  }
}
plantHoldings();

function laneHarvest(terrain){
  for(const [x,z,r] of stacks){
    const y=terrain(x,z),h=2.1*r;
    surface(69);
    ring(x,y-.58,z,.89*r,.58+.45*h,r,0x89703f,8,.93,false);
    ring(x,y+.45*h,z,r,.31*h,.78*r,0xa8894c,8,.93,false);
    ring(x,y+.76*h,z,.78*r,.24*h,.09,0xbf9f5d,8,.93);
    surface(25);
    box(x,y+h-.24,z,.12,.66,.11,0x66432c);
    nearby([x,y+h*.55,z],3,()=>{
      surface(69);
      const rng=randomStream(-x);
      for(let j=0;j<42;j++){
        const a=j*2.4,t=.45+.26*rng(),d=r*(1-.71*(t-.45));
        const p=(b,v,s)=>[x+(d+s)*Math.cos(b),y+t*h+v,z+.93*(d+s)*Math.sin(b)];
        quad(p(a,0,.02),p(a+.088,0,.025),p(a+.071,-.39,.21),p(a,-.26,.16),
          tint(0xaf9153,.78+.44*rng()));
      }
    });
  }
  for(const [x,z,a] of racks){
    const y=terrain(x,z);
    surface(25);
    // Three splayed poles, lashed together above the top rail. Each
    // foot follows the slope independently.
    for(let j=0;j<3;j++){
      const b=a+j*Math.PI*2/3,u=Math.cos(b),v=Math.sin(b);
      const foot=terrain(x+u*.88,z+v*.88)-.34;
      for(const [m,n] of [[.057,0],[0,.057]]){
        const p=(r,h,s)=>[x+u*r+s*m,h,z+v*r+s*n];
        quad(p(.99,foot,-1),p(.99,foot,1),p(-.13,y+2.54,1),p(-.13,y+2.54,-1),0x735336);
      }
      box(x+.31*u,y+.64,z+.31*v,1.29,.081,.076,0x927552,b+Math.PI/2);
    }
    ring(x,y+2.16,z,.12,.095,.12,0x927650,5);
    surface(drying);
    ring(x,y+.46,z,1.21,1.29,.63,0x978848,7,1,false);
    ring(x,y+1.75,z,.63,.5,.16,0xbaa85d,7);
  }
}

// Roadside witness stones, occasional plank crosses and stiles at the
// ends of the strips. Their bases follow the local slope individually.
function post(x,z,angle,f,terrain){
  const y=terrain(x,z),oak=0x735336;
  if(f<.3){
    surface(16);
    box(x,y-.65,z,.44,1.31,.4,0x918374,angle);
    box(x,y+.66,z,.46,.11,.43,0xb1a78d,angle);
    surface(25);
    box(x,y+.72,z,.17,2.36,.14,oak,angle);
    box(x,y+2.36,z,1.37,.16,.16,oak,angle);
    box(x,y+2.86,z,.73,.084,.19,0x5a402c,angle);
  }else if(f<.62){
    surface(16);
    ring(x,y-.46,z,.22,.96,.185,0x938875,5);
    ring(x,y+.5,z,.188,.095,.116,0xb5ab92,5);
  }else{
    surface(25);
    const u=2.2*Math.cos(angle),v=2.2*Math.sin(angle);
    const a=terrain(x+u,z+v);
    box(x,y-.44,z,.13,1.46,.15,oak,angle);
    box(x+u,a-.44,z+v,.13,1.49,.15,oak,angle);
    for(const h of [.32,.71])for(const side of [-1,1]){
      const p=(t,k)=>[x+t*u-side*v*.043,y+(a-y)*t+h+k,z+t*v+side*u*.043];
      quad(p(0,0),p(1,0),p(1,.11),p(0,.11),0x927551);
    }
  }
}

// A few hand-worked beds near the headland, hay gathered into loose
// windrows, and rows of cut straw left between the stooks. Bound the
// number of groups, not the extent of the fields. These low, soft
// details use existing seasonal surfaces and add no collision shapes.
function headlands(terrain){
  for(const [i,{cx,cz,corners,use}] of holdingBeds.entries()){
    nearby([cx,terrain(cx,cz),cz],16,()=>{
      workRows(terrain,corners,use,18,24,randomStream(18850711+i));
    });
  }
  const rng=randomStream(18850703);
  const left={garden:32,meadow:24,grain:30,orchard:7};
  for(const {points,kind,width,depth,pasture} of districtPlots){
    const hay=kind==='meadow'||kind==='orchard',bed=kind==='garden';
    if(pasture||!left[kind]||rng()>(hay?.74:bed?.61:.33))continue;
    left[kind]--;
    // Only the short cut rows need individual geometry. The distant
    // field and its crop remain on the shared terrain in every tier.
    const side=rng()<.5?1:-1,seed=Math.floor(rng()*0xffffffff);
    const [x,z]=atStrip({points},side>0?6/width:1-6/width,12/depth);
    nearby([x,terrain(x,z),z],20,()=>{
      workRows(terrain,points,kind,width,depth,randomStream(seed),side);
    });
  }
  // Earlier districts exhaust the shared quota before the upper Zbór.
  // Keep this valley's windrows, ridged beds and stubble in their own
  // 16 m exterior cells. No loose hay is placed on grazing land.
  for(const [i,p] of nahujPlots.entries()){
    if(p.kind==='grain'&&i%3)continue;
    const seed=188503+i*7919,side=randomStream(seed)()<.5?1:-1;
    const [x,z]=atStrip(p,side>0?5/p.width:1-5/p.width,12/p.depth);
    nearby([x,terrain(x,z),z],16,()=>{
      const rng=randomStream(seed);
      if(!p.pasture)workRows(terrain,p.points,p.kind,p.width,p.depth,rng);
      else{
        // Coarser tufts left uneaten, with short wet rushes on the
        // bottomland. They bend and die back with the other sedges.
        for(let j=0;j<18;j++){
          const a=x+10*rng()-5,b=z+9*rng()-4.5,y=terrain(a,b)-.08;
          sedgeWind(72,y);
          for(let k=0;k<7;k++){
            const angle=k*2.4,r=.09+.26*rng(),u=r*Math.cos(angle),v=r*Math.sin(angle);
            const h=.21+rng()*(i>=bottomStart?.49:.24);
            tri([a+v*.18,y,b-u*.18],[a-v*.18,y,b+u*.18],[a+u,y+h,b+v],0x566132,0x687438,0xbaa55b);
          }
        }
        surface(0);
      }
    });
  }
}
function workRows(terrain,points,kind,width,depth,rng,side=rng()<.5?1:-1){
  const hay=kind==='meadow'||kind==='orchard',bed=kind==='garden';
  const [a,b,c,d]=points;
  const pitch=hay?2.8:bed?.82:1.7,count=hay?2:bed?6:3;
  const radius=hay?.54:bed?.32:.245;
  const length=Math.min(depth*.41,hay?16:bed?10:12);
  const low=hay?0x877a42:bed?0x62462e:0x948048;
  const high=hay?0xb1a465:bed?0x855f39:0xc5ac68;
  surface(hay?drying:bed?16:stubble);
  for(let row=0;row<count;row++){
    const offset=3.2+row*pitch,start=4.6+rng()*2.5;
    let prev;
    for(let j=0;j<=4;j++){
      const t=(start+length*j/4)/depth;
      const near=linear(a,d,t),far=linear(b,c,t);
      const across=offset+(hay?.47:.12)*(rng()-.5);
      const centre=linear(near,far,side>0?across/width:1-across/width);
      const [x,z]=centre,y=terrain(x,z),top=hay?.31:bed?.168:.14;
      const crown=[x,y+top*(j===0||j===4?.28:.87+.25*rng()),z];
      const edges=[-1,1].map(s=>{
        const f=s*radius/width;
        const u=x+(far[0]-near[0])*f,v=z+(far[1]-near[1])*f;
        return [u,y-.19,v];
      });
      // Break the row on abrupt changes of grade instead of spanning
      // the hollow. Sink the feet below the mesh on either flank.
      if(prev&&Math.abs(prev.y-y)<length*.034){
        quad(prev.edges[0],prev.crown,crown,edges[0],low);
        quad(prev.crown,prev.edges[1],edges[1],crown,high);
      }
      prev={edges,crown,y};
    }
  }
}

// Reed-free shallows at the small bridges. A few wind-responsive sedge
// clumps run out from each abutment on the low shelves, clear of the deck.
function streamSedges(terrain){
  const rng=randomStream(188412);
  for(const b of districtBridges){
    if(b.z< -5000||!(b.streamIndex===4||b.streamIndex===6))continue;
    const [line,width]=districtRivers[b.streamIndex];
    const i=line.findIndex(([x,z])=>z<=b.z);
    if(i<1)continue;
    const [a,c]=line[i-1],[d,e]=line[i],length=Math.hypot(d-a,e-c);
    const u=(d-a)/length,v=(e-c)/length;
    for(const sign of [-1,1])for(const side of [-1,1])for(let j=0;j<5;j++){
      const along=sign*(7+j*.88+rng()),across=side*(width*.5+1.4+1.2*rng());
      const x=b.x+along*u-across*v,z=b.z+along*v+across*u;
      if(districtClearance(x,z,1)||bankDistance(x,z)>5)continue;
      const y=terrain(x,z)-.09;
      sedgeWind(72,y);
      for(let k=0;k<9;k++){
        const t=k*2.4+j,h=.33+.42*rng(),r=.08+.4*rng();
        const p=(s,w,H)=>[x+s*Math.cos(t)-w*Math.sin(t),y+H,z+s*Math.sin(t)+w*Math.cos(t)];
        tri(p(.04,-.045,0),p(.04,.045,0),p(r,0,h),0x59672b,0x637631,tint(0x9d9c49,.86+.26*rng()));
      }
    }
  }
  surface(0);
}
// A pointed cap has just one triangle per side. A zero-width upper
// ring would emit a second, degenerate triangle at every apex.
function cap(x,y,z,r,h,n,colour){
  const at=j=>[x+r*Math.cos(j*2*Math.PI/n),y,z+r*Math.sin(j*2*Math.PI/n)];
  const apex=[x,y+h,z];
  for(let j=0;j<n;j++)tri(at(j),at(j+1),apex,colour);
}
export function buildDistrictFields(terrain){
  streamSedges(terrain);
  laneHarvest(terrain);
  headlands(terrain);
  const harvestRng=randomStream(18850821),fruitRng=randomStream(18850929),orchardRng=randomStream(18850311);
  for(const [i,[x,z]] of districtFruit.entries()){
    const rng=i<laneStart?harvestRng:i<holdingFruitStart?fruitRng:orchardRng;
    const y=terrain(x,z),h=4.1+2.4*rng(),r=h*(.32+.12*rng()),phase=rng()*3;
    const species=rng()<.68?'apple':'pear';
    if(i>=holdingFruitStart){
      // Retain trunk and crown at every distance. Load the extra forks
      // from the bounded exterior stream as the visitor enters a row.
      treeWind(species,y,h,()=>{
        surface(39);
        ring(x,y-.65,z,.17,.78*h+.65,.04,0x574132,3,1,false);
        const kind=70+Math.floor(10*randomStream(Math.round(x*9973+z*871))());
        for(let j=0;j<2;j++){
          const angle=phase+j*Math.PI/2,u=r*Math.cos(angle),v=r*Math.sin(angle);
          leafQuad([x-u,y+.29*h,z-v],[x+u,y+.29*h,z+v],[x+u,y+h,z+v],[x-u,y+h,z-v],
            tint(0x738342,.78+.37*rng()),4,kind,j);
        }
      });
      nearby([x,y+h*.5,z],5,()=>treeWind(species,y,h,()=>winterBoughs(x,y,z,h,r)));
      continue;
    }
    treeWind(species,y,h,()=>{
      surface(39);
      ring(x,y-.7,z,.16,.74*h+.7,.055,0x574132,5,1,false);
      const kind=winterBoughs(x,y,z,h,r);
      for(let j=0;j<3;j++){
        const angle=phase+j*Math.PI/3,u=r*Math.cos(angle),v=r*Math.sin(angle);
        leafQuad([x-u,y+.29*h,z-v],[x+u,y+.29*h,z+v],[x+u,y+h,z+v],[x-u,y+h,z-v],
          tint(0x738342,.78+.37*rng()),4,kind,j%2);
      }
    });
  }
  for(const [x,z,angle,f] of markers)post(x,z,angle,f,terrain);
  // Use the established harvest windows, including the second hay cut.
  // A bound sheaf has a narrow waist, the haycocks spread at the foot.
  const rng=harvestRng;
  for(const [index,[a,b,kind]] of work.entries()){
    const hay=kind==='meadow';
    const count=hay?3:5;
    for(let i=0;i<count;i++){
      const [x,z]=linear(a,b,.082+i*(hay?.14:.045)+.009*rng());
      const y=terrain(x,z),h=(hay?1.18:1.41)*(.87+.25*rng());
      const build=()=>{
        surface(hay?drying:sheaves);
        if(hay){
          ring(x,y-.51,z,1.65,h*.88+.51,.92,0x9b8d50,6,1,false);
          cap(x,y+h*.88,z,.92,h*.53,6,0xafa05f);
        }else{
          ring(x,y-.31,z,.74,h*.58+.31,.28,0xb3924c,5,1,false);
          ring(x,y+h*.58,z,.28,h*.37,.52,0xbda159,5,1,false);
          cap(x,y+h*.95,z,.52,h*.21,5,0xd2b873);
        }
      };
      if(index>=holdingWorkStart)nearby([x,y,z],3,build);
      else build();
    }
  }
  surface(0);
}
