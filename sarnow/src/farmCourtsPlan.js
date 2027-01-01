// Survey offsets are metres south and west from each gate court. A quarter
// turn faces the doors north. Keep access on the yard side of every range.
export const courtPlots=[],courtLanes=[],courtStops=[];
let farm,X,Z;
function site(i,x,z){farm=i;X=x;Z=z;}
function add(kind,u,v,w,d,n=0,turn=0){
  const x=X+u,z=Z+v,a=turn*Math.PI/2;
  courtPlots.push({farm,x,z,a,w,d,n,kind,c:Math.round(Math.cos(a)),s:Math.round(Math.sin(a)),lot:[x,z,w,d,a]});
}
function lane(...line){courtLanes.push([line.map(([u,v])=>[X+u,Z+v]),3.8]);}
function stop(label,u,v,turn,aliases){
  courtStops.push({label,slug:label.toLowerCase().replaceAll(' ','-'),x:X+u,z:Z+v,yaw:turn*Math.PI/2,pitch:.045,aliases});
}
function row(u,v,count,turn=0,spacing=32){
  for(let j=0;j<count;j++)add('quarters',u+(turn%2?0:j*spacing),v+(turn%2?j*spacing:0),25,8,4,turn);
}
const stock=(u,v,n,turn=0)=>add('fold',u,v,23,13,n,turn);
const stacks=(u,v,turn=0)=>add('ricks',u,v,26,16,0,turn);
// Beyond the old granary road. Separate the bedding and straw from the forge.
site(0,-255,-785);
lane([100,-5],[73,-18],[42,-21],[10,-21],[-39,-21],[-94,-21]);
lane([99,-96],[65,-101],[12,-101],[-39,-101],[-78,-101]);
lane([-47,20],[-39,-21],[-33,-43],[-39,-61],[-39,-101],[-39,-151]);
add('stable',18,-39,48,13,36);
add('ox',52,-3,32,11,20,2);
add('byre',-70,-42,58,14,64);
add('calves',-72,-4,34,12,40,2);
add('pigs',-85,-67,40,12,80,2);
add('manure',-52,-65,12,8);
stock(15,-61,9);
add('tools',57,-43,23,10);
add('cart',68,-73,36,12,0,2);
add('barn',20,-124,72,18);
add('oldbarn',-79,-122,48,14);
add('hay',15,-81,48,16,0,2);
add('straw',-10,-202,36,12);
stacks(-10,-167);stacks(24,-172);stacks(59,-171);
add('machine',-24,-84,11,7);
row(-111,55,2,-1);add('lodging',-111,127,24,9,24,-1);
lane([-86,181],[-97,145],[-97,127],[-97,86],[-97,45],[-79,15]);
for(let i=0;i<4;i++)add('clamp',-36+28*i,-597,24,12);
stop('Stock court',10,-21,.27,'draught horses oxen byre pigs obora stajnia wołownia Viehhof');
stop('Harvest court',12,-101,.22,'sheaves straw hay machinery młocka stodoła Dreschhof');
stop('Farm bunkhouse',-97,127,-1,'labourers quarters czworaki fornale Landarbeiter');
// North-west. Above the dairy lane and the existing eight cottages.
site(1,-789,716);
stop('Upper threshing lane',-140,120,1.38,'stodoła Dreschscheune sheaves');
lane([-145,23],[-140,68],[-140,120],[-140,161]);
add('stable',-125,50,28,12,18,1);
add('ox',-125,82,18,10,8,1);
add('oldbarn',-124,131,42,12,0,1);
row(-155,65,2,-1);
stock(-154,133,7,1);
// Zalesie. The hill flock winters behind the wool store.
site(2,411,-620);
stop('Sheepfold',-12,99,-1.35,'owczarnia Schafstall wool lambing');
lane([64,47],[59,96],[-12,99],[-66,99],[-118,99]);
add('sheep',-46,120,60,14,400,2);
add('wool',-80,145,18,9,0,2);
stock(-112,130,16);
add('stable',15,122,28,12,16,2);
add('ox',49,120,22,11,12,2);
row(-106,16,3,-1);row(-141,78,1,1);
lane([-66,99],[-71,52],[-71,6]);
// Bereźnica. The dry shoulder above the brook.
site(3,910,767);
stop('Brook granary',76,-86,-.55,'spichlerz Speicher grain');
lane([80,62],[75,20],[76,-34],[76,-86],[76,-88]);
add('grain',57,-102,32,12,0,-1);
add('barn',96,-66,49,14,0,1);
add('stable',95,-11,26,12,16,1);
add('ox',96,23,20,10,10,1);
stock(57,-134,8,1);
row(122,-105,4,-1);
lane([130,50],[143,7],[143,-64],[143,-118]);
// Oak Wood. Pigs and feed boiling on the timber side of the yard.
site(4,909,-1560);
stop('Woodland piggery',-38,100,-1.88,'chlewnia Schweinestall pigs');
lane([70,100],[22,100],[-38,100],[-98,100]);
add('pigs',-42,120,48,12,100,2);
stock(6,121,14);
add('stable',43,123,19,11,8,2);
add('ox',-85,121,20,11,10,2);
add('grain',-86,78,20,10);
row(-115,58,3,-1);
// Wólka. Cooling and calving lie across the lane from winter fodder.
site(5,-385,1555);
stop('Dairy court',4,98,1.46,'mleczarnia Molkerei calves cows');
lane([-27,51],[-29,75],[-49,98],[4,98],[61,98],[81,76],[81,8],[81,-51]);
add('byre',-23,119,52,14,52,2);
add('dairy',27,118,24,10,0,2);
add('calves',60,119,30,12,30,2);
add('hay',105,10,60,17,0,1);
add('stable',61,-39,22,11,10,-1);
add('ox',61,-7,16,10,6,-1);
stock(61,32,9,1);
row(130,-38,4,-1);
lane([81,-51],[92,-64],[151,-64],[151,-8],[151,49]);
// Upper Wood. Ox teams and timber carts share a repair shed.
site(6,-1352,-765);
stop('Timber teams',-33,-150,2,'woły Zugochsen cart oxen');
lane([0,-147],[-33,-150],[-72,-150],[-115,-150]);
add('ox',-36,-133,28,11,16,2);
add('stable',-70,-130,18,10,8,2);
add('cart',-109,-125,32,12,0,1);
add('tools',-108,-169,22,10);
stock(-55,-172,6);
row(-140,-176,3,-1);
lane([-115,-150],[-124,-139],[-124,-103]);
// Long Fields. Twin threshing floors with a separate traction yard.
site(7,1260,-459);
stop('Great threshing yard',-20,-101,-.52,'Long Fields stodoły młocka Dreschplatz');
lane([59,-40],[60,-83],[22,-101],[-20,-101],[-65,-101]);
add('barn',-42,-122,65,16);
add('oldbarn',24,-117,54,15);
add('machine',-21,-82,11,7);
stacks(-4,-85);stacks(-59,-89);
add('tools',81,-77,24,11,0,1);
lane([51,-41],[65,-8],[65,42],[65,93],[32,111],[-32,111],[-72,111]);
add('stable',-26,89,40,13,28);
add('ox',21,89,26,11,14);
stock(-65,89,7);
row(-69,132,5,2);
row(90,44,1,1);

// The same pads reserve the thresholds in the woodland and bed the sills
// into the local slope. Index once, including the rear domestic dependencies.
export const courtSymbols=new Map();
const courtCells=new Map(),laneCells=new Map();
const key=(x,z)=>(x>>5)*2048+(z>>5);
for(const b of courtPlots){
  b.home=b.kind==='quarters'||b.kind==='lodging';
  b.open=['machine','ricks','clamp','fold','manure'].includes(b.kind);
  courtSymbols.set(b.lot,b);
  const r=Math.ceil(Math.max(b.w,b.d)/2)+26;
  for(let x=b.x-r;x<b.x+r+32;x+=32)for(let z=b.z-r;z<b.z+r+32;z+=32){
    const k=key(x,z);
    if(!courtCells.has(k))courtCells.set(k,[]);
    courtCells.get(k).push(b);
  }
}
const empty=[];
function edge(b,x,z){
  const u=(x-b.x)*b.c+(z-b.z)*b.s,v=(z-b.z)*b.c-(x-b.x)*b.s;
  return Math.max(Math.abs(u)-b.w/2,v-b.d/2,-v-b.d/2-(b.kind==='quarters'?6:0));
}
export function courtClear(x,z,r=0){
  for(const b of courtCells.get(key(x,z))??empty)if(edge(b,x,z)<6+r)return true;
  return false;
}
// Shared stations give each fork one level. Fit the centreline first,
// then blend towards the individual barn pads on either side of the road.
for(const [line] of courtLanes)for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[a,b]=line[i],u=a-x,v=b-z;
  // Match the existing camber at the home and upper threshing forks.
  const taper=i===1&&(line===courtLanes[0][0]||line===courtLanes[1][0]||line===courtLanes[4][0]);
  const segment={x,z,u,v,len:u*u+v*v,taper,zalesie:i===1&&line===courtLanes[5][0],last:i===line.length-1};
  for(let j=Math.min(x,a)-8;j<Math.max(x,a)+40;j+=32)
    for(let k=Math.min(z,b)-8;k<Math.max(z,b)+40;k+=32){
      const id=key(j,k);
      if(!laneCells.has(id))laneCells.set(id,[]);
      laneCells.get(id).push(segment);
    }
}
function blend(d){
  const t=Math.max(0,Math.min(1,d));
  return t*t*(3-2*t);
}
export function courtGrade(x,z,h,raw){
  const id=key(x,z),plots=courtCells.get(id),lanes=laneCells.get(id);
  if(!plots&&!lanes)return h;
  let sum=0,weight=0;
  for(const b of plots??empty){
    const d=edge(b,x,z);
    if(d>=6)continue;
    const y=b.level??=raw(b.x,b.z);
    if(d<=.8)return y;
    const f=blend((6-d)/5.2);
    const w=f/(1.0001-f);
    sum+=y*w;
    weight+=w;
  }
  let y=(sum+h)/(1+weight),near=6,bed=y;
  for(const q of lanes??empty){
    const a=x-q.x,b=z-q.z;
    const t=Math.max(0,Math.min(1,(a*q.u+b*q.v)/q.len));
    const d=Math.hypot(a-t*q.u,b-t*q.v);
    if(d>=near)continue;
    near=d;
    const start=q.start??=raw(q.x,q.z),end=q.end??=raw(q.x+q.u,q.z+q.v);
    const rise=end-start,limit=.095*Math.sqrt(q.len);
    bed=start+t*(q.last?Math.max(-limit,Math.min(limit,rise)):rise);
    if(q.taper)bed=h+(bed-h)*blend(t*Math.sqrt(q.len)/12);
    // The sheep lane doubles back beside the Zalesie cart road. Keep
    // its bank off the existing wheel tracks until the two diverge.
    if(q.zalesie)bed=h+(bed-h)*blend(t*12)*blend((14*b/64-a)/2.4);
  }
  return y+(bed-y)*blend((6-near)/4);
}

// Worn earth extends beyond the entrance track to the turning space for
// laden wagons. Preserve grass at the back of the labourers’ dwellings.
export const courtAprons=courtPlots.filter(b=>!b.home&&!b.open).map(b=>{
  const span=Math.min(31,b.w-2),depth=10;
  return [b.x-b.s*(b.d/2+4),b.z+b.c*(b.d/2+4),b.s?depth:span,b.s?span:depth];
});
courtAprons.push([-245,-806,113,24],[-238,-888,126,23],[-324,-884,53,19],
  [1248,-559,98,16],[-400,1654,87,21]);
