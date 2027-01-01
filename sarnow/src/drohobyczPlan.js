// The atlas fixes the centre of the Rynek and the course of the post road.
// The frontages, yards and side streets are an interpretation at that scale.
import {roadX} from './regionPlan.js';
import {randomStream} from './mesh.js';
export const townViews=[
  {slug:'drohobycz',label:'Drohobycz',x:4335,z:-10570,yaw:2.02,pitch:.22,aliases:'Drohobych Дрогобич Rynek market square Ratusz Rathaus'},
  {slug:'drohobycz-church',label:'St Bartholomew',x:4329,z:-10465,yaw:-2.07,pitch:.25,aliases:'Bartłomiej farny Bartholomäus'},
  {slug:'drohobycz-synagogue',label:'Great Synagogue',x:4329,z:-10640,yaw:-.98,pitch:.22,aliases:'Wielka Synagoga Choralna Synagoge'}
];
export const townRoads=[],townLots=[],streetFurniture=[];
const rows=new Map();
let rng=randomStream(189509);
function lot(kind,x,e,w,d,extra={},group=townLots){
  const b={kind,x,z:-e,w,d,...extra};
  group.push(b);
  for(let j=Math.floor((e-d/2-1)/24);j<=Math.floor((e+d/2+1)/24);j++){
    if(!rows.has(j))rows.set(j,[]);
    rows.get(j).push(b);
  }
}
// Local metres from the middle of the west front, u south, t east.
// One schedule drives masonry, fittings and pedestrian clearances.
export const faraParts=[];
function fit(kind,u,t,w,d){faraParts.push({kind,u,t,w,d});}
for(const s of [-1,1]){
  fit('wall',10.95,11.5+s*1.85,1.1,1.1);
  fit('wall',s*6.4,.55,10.2,1.1);
  fit('wall',s*8.45,22.5,6.1,1);
  for(const end of [-1,1])fit('wall',s*10.95,11.5+end*6.95,1.1,9.1);
  for(const t of [7.7,15.3])fit('pier',s*4.5,t,1.18,1.18);
  for(const t of [5.7,17.25])for(let i=-2;i<=2;i++)fit('pew',s*2.83,t+i*1.06,3.15,.81);
  for(const t of [7.7,15.3])fit('side',s*8,t,3.2,1.26);
  fit('stall',s*3.57,29.36,1.36,5.46);
  fit('rail',s*2.68,33.06,3.38,.22);
  fit('chapelWall',-15.7,11.5+s*3.65,8.4,.7);
  fit('vestryWall',-8.45,29+s*5.65,5.9,.7);
}
fit('chapelWall',-19.55,11.5,.7,8);
fit('vestryWall',-11.05,29,.7,12);
fit('choirWall',5,30.9,1,15.8);
fit('choirWall',-5,24,1,2);
fit('choirWall',-5,32.8,1,12);
fit('high',0,38.75,6.6,3.25);
fit('rosary',-18,11.5,2.2,5.1);
fit('font',-14.1,9.3,1.1,1.1);
fit('chest',-9.95,29.1,1.28,7.6);
fit('press',-7.5,34,3.7,.9);
fit('tomb',-5.41,21.24,2.95,1.35);
fit('pulpit',5.35,21.2,1.76,1.76);
fit('confessional',3.65,25.03,1.45,2.9);

function faraBlocked(u,t){
  if(t>38.52 && t<42.29 && Math.abs(u)<5.8 && Math.abs(u)+t>43.55 && Math.abs(u)+t<44.88)return true;
  return faraParts.some(b=>Math.abs(u-b.u)<b.w/2+.28&&Math.abs(t-b.t)<b.d/2+.28);
}
export function faraRise(x,z){
  const u=x-4291,t=-10411-z;
  if(Math.abs(u)<1.3&&t<0)return Math.max(0,Math.min(.47,.47+t*.34));
  if(Math.abs(t-11.5)<1.3&&u>11.5)return Math.max(0,.47-(u-11.5)*.34);
  if(t>=32.32&&t<42&&Math.abs(u)<5.5&&Math.abs(u)+t<44.3)return t<32.7?.62:.77;
  return (Math.abs(u)<=11.5&&t>=0&&t<=23 || Math.abs(u)<=5.5&&t>23&&t<42&&Math.abs(u)+t<44.3 ||
    u<=-11.5&&u>=-19.9&&Math.abs(t-11.5)<4 || u<=-5.5&&u>=-11.4&&Math.abs(t-29)<6)?.47:0;
}
export function townBlocked(x,z,mounted){
  const list=rows.get(Math.floor(-z/24)),pad=mounted?.56:.29;
  const walk=!mounted&&x>4270&&x<4305&&z<-10409&&z>-10454;
  if(walk&&faraBlocked(x-4291,-10411-z))return true;
  if(list)for(const b of list)if(!(walk&&b.fara)&&!(b.kind==='belfry'&&Math.abs(x-b.x)<2.1-pad)&&Math.abs(x-b.x)<b.w/2+pad&&Math.abs(z-b.z)<b.d/2+pad){
    if(mounted||!b.office)return true;
    const u=b.face*(b.turned?x-b.x:b.z-z),v=b.face*(b.turned?z-b.z:x-b.x);
    for(const t of b.office.parts)if(Math.abs(u-t.u)<t.w/2+pad&&Math.abs(v-t.v)<t.d/2+pad)return true;
  }
  return false;
}
function crossStreet(e,x,a,width){
  townRoads.push([[[x,-e],[roadX(-e),-e],[a,-e]],width]);
}
crossStreet(10465,4250,4494,6);
crossStreet(10640,4250,4494,6);
// The westward offset of the old hall leaves a broad trading ground
// to the east. Bend the transverse approach around its eastern end.
townRoads.push([[[roadX(-10566),-10566],[4418,-10566],[4438,-10550],[4494,-10550]],6]);
for(const x of [4329,4438]) townRoads.push([[[x,-10465],[x,-10550],[x,-10640]],6]);
lot('hall',4402,10536,24,39,{levels:2});
// Mańkowski fig. 16. Separate lots leave the recesses beside the choir open.
// Keep the union of the survey rectangles. Where a buttress returns
// around a corner, only its projections belong to the exterior obstacle.
// Work in millimetres so adjacent survey edges coincide exactly.
const churchFaces=[];
function masonry(kind,x,e,w,d,extra){
  let pieces=[[x-w/2,e-d/2,x+w/2,e+d/2].map(v=>Math.round(v*1000))];
  for(const [l,t,r,b] of churchFaces){
    pieces=pieces.flatMap(([a,c,u,v])=>{
      if(u<=l||a>=r||v<=t||c>=b)return [[a,c,u,v]];
      const lo=Math.max(a,l),hi=Math.min(u,r);
      return [[a,c,lo,v],[hi,c,u,v],[lo,c,hi,t],[lo,b,hi,v]]
        .filter(([i,j,k,m])=>i<k&&j<m);
    });
  }
  for(const [a,c,u,v] of pieces){
    // Inset by a micrometre to keep centre/half-width rounding inside the face.
    lot(kind,(a+u)/2000,(c+v)/2000,(u-a)/1000-.000002,(v-c)/1000-.000002,extra);
  }
  if(extra?.fara)churchFaces.push(...pieces);
}
masonry('church',4291,10422.5,23,23,{fara:true});
masonry('outline',4291,10441.9,11,15.8,{fara:true});
masonry('outline',4291,10450.6,9.4,1.6,{fara:true});
masonry('outline',4291,10452.2,6.2,1.6,{fara:true});
masonry('outline',4275.3,10422.5,8.4,8,{fara:true});
masonry('outline',4282.55,10440,5.9,12,{fara:true});
for(const s of [-1,1]){
  masonry('outline',4291+s*12.14,10410.36,1.85,1.85);
  masonry('outline',4291+s*12.4,10433.5,2,1.12);
  masonry('outline',4291+s*6.36,10449.82,2,1.4);
  masonry('outline',4291+s*2.56,10453.8,1.42,2);
}
for(const e of [10418.7,10426.3])masonry('outline',4303.4,e,2,1.12);
for(const e of [10439,10444.4])masonry('outline',4297.4,e,2,1.12);
lot('belfry',4318,10440,13,13);
lot('synagogue',4293,10674,29,36);
const item=(kind,x,e,w,d)=>lot(kind,x,e,w,d,{},streetFurniture);
// Leave room for wheels and shafts between the standings. Preserve the
// random stream for the established town outside the market.
for(let i=0;i<24;i++)rng();
for(const [x,e,trade] of [
  [4322,10508,4],[4322,10515,4],[4322,10523,4],[4322,10531,3],
  [4322,10571,3],[4322,10579,3],[4322,10587,3],
  [4431,10509,2],[4431,10517,2],[4431,10526,2],[4431,10534,1],
  [4431,10572,0],[4431,10580,0],[4431,10588,1],
  [4348,10598,1],[4356,10598,1],[4364,10598,0],[4402,10598,2],[4411,10598,2]
])lot('stall',x,e,3.4,5,{trade},streetFurniture);
for(const x of [4336,4369,4391,4426])for(const e of [10503,10597])item('lime',x,e,.74,.74);
for(const x of [4336,4386,4442])for(const e of [10521,10579])item('lamp',x,e,.3,.3);
item('well',4353,10543,3.1,3.1);
const fronts=['APTEKA','SUKNO','PIEKARNIA','KSIĘGARNIA','NAFTA','KRAWIEC','HOTEL','WINO','KAWA','PAPIER','TYTOŃ','HERBATA'];
function frontage(x,e,w,d,face,turned,levels,back=false){
  const style=Math.floor(1e6*rng());
  const sign=back||levels===1||rng()<.29?'':fronts[style%fronts.length];
  lot('house',x,e,w,d,{style,sign,face,turned,levels,back});
}
// The short sides of the square leave a gap for each approach.
for(const s of [-1,1]){
  for(const e of [10501,10517,10533,10567,10583,10599]){
    frontage(s<0?4309:4451,e,15,15.35,-s,false,rng()<.55?2:3);
  }
  for(const x of [4343,4356,4400,4413,4426]){
    if(x===4356&&s===1)continue;
    frontage(x,10550+s*68,12.4,15,s,true,rng()<.68?2:3);
  }
}
// Early Rynek views show a largely two-storey cornice broken by a
// handful of taller houses. Narrow shop plots have adjoining party walls.
// Trade labels are representative, not an 1885 directory of tenants.
const rynekTrades=['APTEKA','WINO','KSIĘGARNIA','SUKNO','KRAWIEC','KAWA',
  'HOTEL','PIEKARNIA','PAPIER','SKŁAD','WINO',
  'KORZENIE','TYTOŃ','SUKNO','PIEKARNIA','KAPELUSZE','GALANTERYA',
  'ZEGARMISTRZ','NAFTA','OBUWIE','KRAWCOWA'];
let shop=0;
for(const b of townLots)if(b.kind==='house'){
  b.levels=b.style%11===0?3:2;
  b.sign=rynekTrades[shop++];
  if(b.turned)b.w=12.98;
  else b.d=15.98;
  b.rynek=true;
}
const cuts=[10150,10310,10840,11008];
for(const e of cuts)crossStreet(e,roadX(-e)-112,roadX(-e)+112,5.5);
// Keep the established seeds of the two sides and rear courts independent
// of the number of buildings on the railway road.
for(const side of [-1,1]){
  rng=randomStream(side<0?437777782:1878120378);
  for(let e=10018;e<10995;){
    const d=12+8*rng(),w=10+6*rng(),a=roadX(-e);
    if((e<10385||e>10720)&&!cuts.some(k=>Math.abs(e-k)<d/2+5)){
      const edge=(side>0?Math.max:Math.min)(a,roadX(-e-d/2),roadX(-e+d/2));
      const x=edge+side*(w/2+9+rng()*3);
      const levels=2+(rng()<.22);
      frontage(x,e,w,d,-side,false,e>10840?2:levels);
      if(rng()<.76)frontage(a+side*(58+rng()*8),e,15,d,-side,false,1+(rng()<.55),true);
    }
    e+=d+4.8+rng()*3;
  }
}
rng=randomStream(2132439429);
for(const [e,side,count] of [[10081,-1,4],[10258,1,3],[10930,-1,4]]){
  const x=roadX(-e)+side*(94+6*rng());
  for(let i=0;i<count;i++){
    const u=x+(i%2)*10*side+rng(),v=e+Math.floor(i/2)*10-10+rng();
    item(i===0?'walnut':rng()<.6?'apple':'pear',u,v,.47,.47);
  }
  // Side walls leave the end of each holding open to the lane.
  for(const s of [-1,1])item('garden-wall',x+side*4,e+18*s,26,.36);
}

rng=randomStream(1499904671);
// Drohobycz, 1853 cadastral sketch (TsDIAL, Gesher Galicia), central
// sheet reproduced by Drohobych.City, article 453521. Interpret the
// courts, narrow plots and diverging lanes within the atlas control points.
// Eastings are positive here, x increases southwards. Outlying distances
// are compressed, especially between Zawizna and the Rynek.
townViews.push(
  {slug:'drohobycz-salt',label:'Drohobycz saltworks',x:4483,z:-10020,yaw:-.72,pitch:.14,aliases:'Żupa salina Salzwerk Zawizna солеварня'},
  {slug:'drohobycz-george',label:'St George’s wooden church',x:4563,z:-10112,yaw:.65,pitch:.21,aliases:'Cerkiew św. Jura Georgskirche Юра'},
  {slug:'drohobycz-east',label:'Eastern market',x:4404,z:-10722,yaw:-2.57,pitch:.08,aliases:'Targ Ostmarkt Drohobycz'}
);
// A compound has several solid footprints. Keep the passages open
// and use the same individual outlines on the map.
function compound(kind,x,e,w,d,parts){
  townLots.push({kind,x,z:-e,w,d,compound:true});
  for(const [u,v,a,b] of parts)lot('outline',x+u,e-v,a,b);
}
compound('saltworks',4480,10030,90,72,[[-20,-18,42,16],[21,-17,31,14],
  [1,21,35,13],[-29,9,13,13],[30,12,16,13],[-9,0,10,10]]);
compound('george',4580,10135,32,24,[[0,0,14,21],[11,7,6,6]]);
function lane(width,...points){
  const path=points.map(([x,e])=>[x,-e]);
  townRoads.push([path,width]);
}
// Salt carts come in past the churchyard. A second fork rejoins
// the post road, leaving strips for detached houses with orchards.
lane(6,[4494,10465],[4502,10396],[4480,10310],[4461,10219],[4474,10150],[4483,10075],[4483,10030]);
lane(4.8,[roadX(-10310)+112,10310],[4480,10310],[4543,10295],[4600,10249],[4610,10150],[4612,10097],[4522,10078],[4483,10075]);
lane(4,[roadX(-10150)+112,10150],[4474,10150],[4527,10117],[4563,10112],[4612,10097]);
lane(3.2,[4580,10107],[4580,10122]);
lane(5,[4494,10465],[4577,10438],[4631,10368],[4600,10249]);
// Outer streets enclose the short, tightly divided burgage plots.
lane(5,[4250,10465],[4234,10531],[4242,10601],[4250,10640],[4246,10709],[4229,10720],[4201,10772],[roadX(-10840)-112,10840]);
lane(4.5,[4250,10465],[4213,10414],[4175,10361],[roadX(-10310)-112,10310]);
lane(4,[4234,10531],[4162,10564],[4109,10624],[4085,10724],[roadX(-10840)-112,10840]);
lane(4,[4250,10640],[4183,10622],[4109,10624]);
lane(5,[4494,10465],[4494,10550],[4494,10640],[4482,10715],[4448,10794],[4423,10840],[roadX(-10840)+112,10840]);
lane(4.5,[4494,10550],[4589,10554],[4611,10441],[4631,10368]);
lane(4,[4494,10640],[4560,10659],[4581,10585],[4589,10554]);
// Open eastern trading space, with a lane back behind the synagogue.
lane(6,[4438,10640],[4415,10681],[4404,10722],[4409,10784],[4423,10840]);
lane(4,[4246,10709],[4302,10711],[roadX(-10710),10710]);
lane(4,[roadX(-10710),10710],[4371,10711],[4404,10722],[4482,10715]);
lane(4,[roadX(-10840)+112,10840],[4359,10919],[roadX(-11008)+112,11008]);
lane(4,[roadX(-10840)-112,10840],[4097,10898],[roadX(-11008)-112,11008]);
for(const e of [10677,10689,10701]){
  for(const x of [4370,4384,4397])item('stall',x,e,3.4,5);
}
item('well',4391,10670,3.1,3.1);
for(const [x,e] of [[4562,10134],[4599,10126],[4599,10148],[4565,10151],[4445,10680],[4419,10709]])item('lime',x,e,.74,.74);

// South-west of the Rynek, the former Carmelite precinct was already
// in Basilian hands. Keep the covered way from the lane to the school.
compound('trinity',4535,10499,74,84,[[0,-12,38,22],[13,10,12,22],
  [-10,4.5,10,11],[-10,22.5,10,17],[4,26,18,10]]);
lane(3.4,[4494,10487],[4510,10487],[4535,10487]);
lane(4,[4494,10511],[4514,10511]);
for(const [x,e] of [[4506,10472],[4506,10530],[4513,10530],[4563,10470]])item('lime',x,e,.65,.65);
// Minor courts north of the market. Leave the cultivated interiors of
// the blocks open, as on the 1853 cadastral sheet.
lane(4.6,[4213,10414],[4131,10449],[4089,10522],[4109,10624]);
lane(3.6,[4131,10449],[4162,10564]);
lane(4.2,[4560,10659],[4551,10737],[4497,10843],[4423,10840]);
lane(4,[4482,10715],[4551,10737]);

// Interpret the oil and mineral-wax factories described by Franko
// (Jewish industrial elites in Drohobych and Boryslav, pp. 79–80).
// A representative group on the river side of the station approach.
// Offsets use the mesh axes; footprints also drive collisions and the map.
export const worksPlan=[
  ['still',-49,-46,55,21],['press',24,-49,61,18],
  ['candles',-10,45,62,19],['cooper',53,40,33,15],
  ['office',-74,22,21,19],['forge',74,-36,18,28],
  ['stores',-52,-20,35,10],['stores',17,21,26,9],
  ['chimney',-18,-60,5,5],['chimney',60,-53,4.6,4.6],
  ['tank',11,-21,13,13],['tank',30,-21,12,12],['tank',47,-21,11,11],
  ['casks',-49,19,9,5],['casks',51,23,10,4],['casks',71,-15,9,4],
  ['palisade',-89,-35,0.4,57],['palisade',-89,35,0.4,57],
  ['gate',-89,-6,1,1],['gate',-89,6,1,1]
];
compound('refinery',4300,12416,186,134,worksPlan.map(([,u,v,w,d])=>[u,v,w,d]));
lane(6,[roadX(-12352)+112,12352],[4156,12386],[4182,12416],[4211,12416],[4300,12416],[4380,12416]);
lane(5,[4182,12416],[4164,12479],[roadX(-12520)+112,12520]);
lane(4.8,[4156,12386],[4193,12337],[4299,12337],[4399,12355],[4404,12416],[4380,12416]);
lane(4.4,[4404,12416],[4391,12493],[4298,12502],[4164,12479]);
townViews.push(
  {slug:'drohobycz-trinity',label:'Holy Trinity and the Basilian school',x:4489,z:-10515,yaw:1.72,pitch:.36,aliases:'Bazylianie cerkiew Trójcy szkoła Dreifaltigkeitskirche Трійці'},
  {slug:'drohobycz-refinery',label:'Oil and wax works',x:4194,z:-12416,yaw:1.23,pitch:.14,aliases:'Rafineria nafty parafina wosk świec Stearin Paraffin Erdöl ozokerite ропа'}
);

// Stryjska. Short access lanes turn towards the holdings. Two heavier
// cart roads connect the works to the town and the passenger station.
const holdings=[];
for(const [e,side,turn,length] of [[11106,1,24,105],[11239,-1,-31,96],
  [11468,1,-33,114],[11642,-1,48,109],[11978,1,37,112],[12156,-1,-28,116]]){
  const a=roadX(-e);
  holdings.push([a+side*length,e+turn,side]);
  lane(3.3,[a,e],[a+side*31,e+turn*.16],[a+side*72,e+turn*.66],[a+side*length,e+turn]);
}
for(const e of [12352,12520]){
  const a=roadX(-e);
  lane(5.3,[a,e],[a+54,e+(e===12352?8:-12)],[a+112,e]);
}
// Test each proposed plot against all the streets, including oblique
// corners and the existing station approach. This runs only at start-up.
const segments=[];
for(const [line,width] of townRoads)for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i];
  segments.push([x,-z,u-x,z-v,width/2]);
}
function free(x,e,w,d){
  // The market and churchyard are public open ground. Do not allow
  // inferred side-street houses or their rear sheds to spill into either.
  if(townViews.some(v=>Math.abs(x-v.x)<w/2+4&&Math.abs(e+v.z)<d/2+4))return false;
  if(Math.abs(x-4380)<w/2+63&&Math.abs(e-10550)<d/2+60)return false;
  if(Math.abs(x-4297)<w/2+31&&Math.abs(e-10432)<d/2+30)return false;
  // Preserve the forecourt and diagonal view from the synagogue stop.
  if(Math.abs(x-4319)<w/2+16&&Math.abs(e-10659)<d/2+17)return false;
  if(x<4418&&e>10655&&e<10732&&x>4354)return false;
  for(const t of [-d/2,0,d/2])if(Math.abs(x-roadX(-e-t))<w/2+11)return false;
  for(const b of townLots)if(Math.abs(x-b.x)<(w+b.w)/2+1.1&&Math.abs(e+b.z)<(d+b.d)/2+1.1)return false;
  for(const b of streetFurniture)if(Math.abs(x-b.x)<(w+b.w)/2+2&&Math.abs(e+b.z)<(d+b.d)/2+2)return false;
  for(const [a,b,u,v,r] of segments){
    const l=w/2+r+1.5,h=d/2+r+1.5,p=x-a,q=e-b;
    if(Math.abs(p-u/2)>l+Math.abs(u)/2||Math.abs(q-v/2)>h+Math.abs(v)/2)continue;
    if(Math.abs(p*v-q*u)<=l*Math.abs(v)+h*Math.abs(u))return false;
  }
  return true;
}
const plots=randomStream(188503);
for(const [a,b,u,v,r] of segments){
  const length=Math.hypot(u,v),turned=Math.abs(u)>Math.abs(v);
  if(b<10060||b>11010||length<24)continue;
  for(const side of [-1,1]){
    const face=side*(turned?Math.sign(u):Math.sign(v));
    for(let t=8,step;t<length;t+=step){
      const outer=b<10380||a<4210||a>4520||b>10838;
      step=(outer?20:11)+plots()*(outer?15:5);
      const span=Math.min(16,step-1.6),depth=10+plots()*6;
      const offset=r+depth/2+2+Math.min(Math.abs(u),Math.abs(v))/length*7+plots()*(outer?6:1);
      const x=a+(u*t-v*side*offset)/length,e=b+(v*t+u*side*offset)/length;
      const w=turned?span:depth,d=turned?depth:span;
      if(!free(x,e,w,d))continue;
      frontage(x,e,w,d,face,turned,outer?1+(plots()<.17):1+(plots()<.71));
      const k=depth/2+10+plots()*5,xx=x-(turned?0:face*k),ee=e+(turned?face*k:0);
      if(!free(xx,ee,9,8))continue;
      if(outer&&plots()<.52)item(plots()<.5?'apple':'pear',xx,ee,.5,.5);
      else frontage(xx,ee,9,8,face,turned,1,true);
    }
  }
}


// Indicative, not enumerated plots. The later Stryjska postcard is used
// for the inner street only. Do not project the later Polmin estate back
// onto the gardens, farm strips and refinery approaches of 1885.
const suburbs=randomStream(188512);
function holding(e,side,type,setback){
  const villa=type==='villa',shop=type==='shop',cottage=type==='cottage';
  const levels=shop||villa&&[11085,11283,11397].includes(e)?2:1;
  const w=(cottage?6.1:villa?12:9)+suburbs()*2.5;
  const d=(cottage?9:villa?16:12)+suburbs()*3;
  const edge=(side>0?Math.max:Math.min)(roadX(-e),roadX(-e-d/2),roadX(-e+d/2));
  const x=edge+side*(setback+w/2),style=Math.floor(suburbs()*1e6);
  if(!free(x,e,w,d))return;
  lot('house',x,e,w,d,{home:type,style,levels,sign:shop?(e>12000?'GOSPODA':e===11027?'PIEKARNIA':'SKŁAD'):'',
    face:-side,turned:false,back:false});
  if(shop)return;
  if(villa)lot('outline',x-side*(w/2+.68),e,1.36,3.48);
  // A break opposite the front door, with fruit behind the house.
  const fenceX=x-side*(w/2+(villa?7:4)),length=d/2-1.65;
  if(villa||style%3!==0)for(const k of [-1,1]){
    const v=e+k*(1.65+length/2);
    if(free(fenceX,v,.26,length))lot('yard-fence',fenceX,v,.26,length,
      {turned:true,side,style:villa?1:style},streetFurniture);
  }
  for(let i=0;i<(villa?6:3);i++){
    const u=x+side*(w/2+8+10*Math.floor(i/2)+3*suburbs()),v=e+(i%2?1:-1)*(4+suburbs()*4);
    if(free(u,v,5,5))item(i===0&&villa?'walnut':suburbs()<.55?'pear':'apple',u,v,.5,.5);
  }
  if(villa){
    for(const k of [-1,1]){
      const u=fenceX+side*(w/2+7),v=e+k*(d/2+2.2);
      if(free(u,v,w+13,.26))lot('yard-fence',u,v,w+13,.26,
        {turned:false,side:k,style:1},streetFurniture);
    }
    const v=e+(style%2?1:-1)*5.6;
    if(free(fenceX+side*3.2,v,2,2))item('lime',fenceX+side*3.2,v,.6,.6);
  }
}
for(const [side,shops,houses,villas] of [
  [-1,[11027,11048,11114],[11079,11143,11168,11215],[11283,11354,11495]],
  [1,[11042,11127,12542],[11063,11154,11202,11236,12312],[11085,11178,11397]]
]){
  for(const e of shops)holding(e,side,'shop',11.5);
  for(const e of villas)holding(e,side,'villa',20+suburbs()*7);
  for(const e of houses)holding(e,side,'house',13+suburbs()*5);
}
// Farmsteads collect at lane mouths. Leave the long bend and intervening
// cultivated strips open, then tighten the spacing again by the works.
for(const [side,sites] of [
  [-1,[11261,11317,11397,11420,11528,11620,11666,11694,11931,11972,12125,12178,12284,12330,12372,12413,12441,12502,12527,12578,12616]],
  [1,[11270,11298,11353,11440,11495,11518,11601,11765,11795,11949,11998,12023,12116,12240,12269,12383,12410,12463,12584,12607]]
])for(const e of sites)holding(e,side,'cottage',14+suburbs()*(e>12270?9:22));
for(const [e,side] of [[10858,-1],[10988,1],[11116,-1],[11254,1],[11482,-1],[11966,-1],[12343,1],[12531,1],[12627,-1]])
  item('lamp',roadX(-e)+side*6.1,e,.3,.3);

// An outbuilding or orchard gives the farm lanes a destination.
// Break up the roadside tree cover, leaving the view across the bend.
for(const [x,e,side] of holdings){
  for(const k of [-1,1]){
    if(free(x,e+k*8,2.45,4.7))lot('yard-shed',x,e+k*8,2.45,4.7,
      {turned:true,side,style:Math.floor(suburbs()*1e5)},streetFurniture);
    for(let i=0;i<4;i++){
      const a=x-side*(10+i*6+suburbs()*2),v=e+k*(18+suburbs()*7);
      if(free(a,v,4,4))item(i%2?'apple':'pear',a,v,.5,.5);
    }
  }
}
for(const [e,side,n] of [[11187,-1,2],[11331,1,3],[11464,-1,2],[11565,1,4],
  [11679,-1,2],[11809,1,3],[11912,-1,2],[12053,1,4],[12212,-1,3],[12467,-1,2],[12566,1,2]]){
  for(let i=0;i<n;i++){
    const v=e+i*8+3*suburbs(),u=roadX(-v)+side*(13+suburbs()*7);
    if(free(u,v,3,3)&&!townLots.some(b=>b.home&&Math.abs(b.z+v)<3.8))item('lime',u,v,.56,.56);
  }
}

// Lower workers’ houses and workshops on the approach to the gate.
for(const [x,e,face,turned] of [[4120,12346,1,true],[4140,12357,1,true],
  [4150,12429,1,false],[4144,12459,1,false],[4188,12454,-1,false],
  [4212,12317,-1,true],[4236,12317,-1,true],[4270,12317,-1,true],
  [4198,12504,1,true],[4221,12510,1,true],[4253,12516,1,true],
  [4314,12518,1,true],[4335,12518,1,true]]){
  if(free(x,e,15,12))frontage(x,e,15,12,face,turned,1);
}

// Long narrow gardens with scattered service buildings appear behind the
// frontages in the 1853 cadastral sketch. Keep their entrances open. The
// fittings of individual yards are conjectural, including the railway lots.
function layOutYards(){
  function place(kind,x,e,turned,length,depth,side,style){
    const w=turned?depth:length,d=turned?length:depth;
    if(e-d/2<9990||e+d/2>12640||!free(x,e,w,d))return false;
    lot('yard-'+kind,x,e,w,d,{turned,side,style},streetFurniture);
    return true;
  }
  // Put the kitchen plots in the spaces between trees, never over the
  // roots. A rail or rack occupies one end of some of the short rows.
  for(const tree of streetFurniture.filter(b=>b.kind==='walnut'||b.kind==='apple'||b.kind==='pear')){
    const style=Math.round(tree.x*61-tree.z*43);
    if(style%3!==0)continue;
    for(const s of [-1,1]){
      if(place('bed',tree.x,-tree.z+5*s,false,5.1,1.7,s,style))break;
    }
  }
  for(const b of townLots){
    if(b.kind!=='house'||b.back||b.style%7<4)continue;
    const {x,z,face,turned,w,d,style}=b;
    if(Math.abs(x-4380)<82&&Math.abs(z+10550)<83)continue;
    const out=turned?d:w,span=turned?w:d;
    // Work down one side of each holding. Leave a path to the rear door
    // even where another house backs directly on to this one.
    const s=(style>>4)%2?1:-1;
    function part(kind,l,t,edge,offset){
      const a=out/2+l/2+offset,v=(span/2-edge)*s;
      return place(kind,x+(turned?v:-face*a),-z+(turned?face*a:-v),turned,l,t,-s,style);
    }
    const fence=part('fence',8.4+style%6,.26,.25,1.7)||part('fence',5,.26,.25,1.6);
    if(fence&&style%4===1)continue;
    const offset=fence?4.6:2;
    if(style%3===1&&part('shed',4.7,2.45,offset,1.6))continue;
    if(style%3===2&&part('store',2.7,1.15,offset,1.7))continue;
    if(!fence)part('store',2.7,1.15,2.6,1.6);
  }
}
layOutYards();

// Sightline along the northern house row to the old bell gate.
townViews.push({slug:'drohobycz-rynek',label:'Rynek shopfronts',x:4329,z:-10603,
  yaw:-3.07,pitch:.11,aliases:'Ringplatz Drohobycz kamienice handel Rynek'});

// Planted former cemetery; gates on the walks and a clear route through the tower.
for(const [x,e] of [[4273,10454],[4283,10457],[4298,10457],[4309,10458],[4270,10448],[4271,10412],[4275,10411],[4307.8,10407.6],[4316,10411],[4322,10421]])item('lime',x,e,.52,.52);
// The east-west returns meet a post already carried by the cross rail.
// End their clearance rectangles at its face and carry just the rails
// through to its centre. Gate openings stay at the surveyed ends.
for(const [x,e,w] of [[4290,10460,44],[4277,10406,18],[4310,10406,28]])
  item('church-fence',x,e,w,.26);
for(const [x,e,d,join=0] of [[4268,10451,18,-1],[4268,10421,30,1],
    [4324,10417,22,1],[4324,10431,4],[4311,10449,5]]){
  const trim=join?.131:0;
  lot('church-fence',x,e+join*trim/2,.26,d-trim,{join,trim},streetFurniture);
}

export const churchWalks=[
  [[[4318,-10465],[4318,-10433],[4315,-10427],[4310,-10422.5],[4302.95,-10422.5]],3.8,.064,0xb2a38c],
  [[[4310,-10422.5],[4307,-10414],[4306,-10408.3],[4291,-10408],[4291,-10402]],2.65,.059,0xa89980],
  [[[4291,-10410.6],[4291,-10408],[4276,-10408.25],[4269.8,-10415],[4269.6,-10431],[4272,-10438],[4279.3,-10438]],2.1,.056,0xb2a38c],
  [[[4266,-10439],[4272,-10438]],1.75,.061,0xa89980],
  [[[4307,-10423],[4306,-10434],[4301,-10440],[4301,-10449],[4305,-10455],[4318,-10455]],2.1,.057,0xa89980]
];

// SGKP II, Drohobycz pp.150ff., lists these institutions, not their
// addresses. Восьмі наукові Драганівські читання, pp.21–22,29: judges
// sat in the Ratusz from 1855. An 1890 report places the court by a
// pedestrian space at the SE corner of the Rynek. Its exact plot and
// the other tenancies are conjectural. Do not import the later Stryjska
// courthouse or the 1930s post office into the 1885 town.
// Fit existing plots after the town has been laid out, so neither the
// cadastral footprint nor the random sequence of rear yards changes.
export const districtOffices=[];
function publicRooms(x,e,id,label,sign,aliases,offset) {
  const b=townLots.find(t=>t.x===x&&t.z===-e&&!t.compound);
  const hall=id==='magistrat',salt=id==='salina';
  if(hall||salt)Object.assign(b,{turned:false,face:-1});
  const {turned,face}=b,A=(turned?b.w:b.d)/2,B=(turned?b.d:b.w)/2;
  const parts=[],add=(kind,u,v,w,d)=>parts.push({kind,u,v,w,d});
  const point=(u,v)=>turned?[x+face*u,-e+face*v]:[x+face*v,-e-face*u];
  b.office={id,sign,A,B,parts};
  districtOffices.push(b);
  const [px,pz]=point(0,B+offset);
  townViews.push({slug:'drohobycz-'+id,label,x:px,z:pz,
    yaw:turned?(face===1?0:Math.PI):-face*Math.PI/2,pitch:.13,
    aliases:'Drohobycz '+sign+' '+aliases});
  // Clear full-width landings in front of each door. All moving
  // clearances use the same local coordinates as the joinery.
  for(const s of [-1,1]){
    add('wall',s*(A-.18),0,.36,2*B);
    for(const k of [-1,1]){
      if(k<0&&!hall)continue;
      add('wall',s*(A+1.2)/2,k*(B-.2),A-1.2,.4);
    }
  }
  if(!hall)add('wall',0,-B+.2,2*A,.4);
  if(hall){
    for(const s of [-1,1]){
      for(const k of [-1,1])add('partition',s*2.55,k*(B+1.25)/2,.25,B-1.25);
      add('table',s*10.5,-1,6.5,1.54);
      for(const k of [-1,1])add('bench',s*10.5,-1+k*1.6,5.7,.44);
      add('press',s*10,-B+.81,6,.76);
      add('desk',s*9.3,6.2,3.2,1.12);
      add('stove',s*(A-1.3),-B+1.34,1.16,1.16);
      add('bench',s*(A-.8),2,.47,5.2);
    }
    add('scale',-14.5,6.1,2,1.12);
    add('rail',11.5,2,7.6,.18);
    return;
  }
  // Vestibule with a public counter to one side, heated office behind.
  for(const s of [-1,1]){
    add('partition',s*(A+1.1)/2,.54,A-1.1,.2);
    add('press',s*A*.51,-B+.79,3.2,.69);
  }
  add('bench',-A+.82,4.1,.5,3.4);
  add('stove',A-1.2,-1.05,1,1);
  add(id==='post'?'sort':id==='tax'?'safe':'press',-A*.57,1.02,2.7,.64);
  add(id==='post'?'mail':id==='salina'?'scale':'desk',A*.52,3.12,3.33,1.02);
  add('chair',A*.55,2.04,.53,.53);
  if(id==='court'){
    add('bench',0,-4.8,3.5,.49);
    add('dais',0,-3.87,4.64,1.03);
    add('rail',-.9,-1.4,5.6,.19);
  }else if(id==='rada'){
    add('table',0,-3.31,5.5,1.31);
    for(const s of [-1,1])add('bench',0,-3.31+s*1.4,4.9,.4);
  }else{
    add(id==='post'?'morse':id==='forest'||id==='tax'?'survey':'desk',-.42,-3.42,3.35,1.39);
    add('chair',-.4,-4.6,.56,.57);
  }
}
publicRooms(4402,10536,'magistrat','Drohobycz town hall','MAGISTRAT','Ratusz Rathaus urząd cechowniczy miar i wag Eichamt weights measures Gericht sąd',6);
publicRooms(4309,10567,'starostwo','District governor’s office','C. K. STAROSTWO','Bezirkshauptmannschaft Rada szkolna okręgowa school board староство',7);
publicRooms(4451,10599,'court','District court','C. K. SĄD POWIATOWY','Bezirksgericht суд notaryusz notary',6);
publicRooms(4451,10567,'tax','District tax office','C. K. URZĄD PODATKOWY','Steueramt kataster land valuation komisya szacunkowa',6);
publicRooms(4309,10599,'post','Drohobycz post and telegraph','C. K. POCZTA I TELEGRAF','Postamt Telegraphenamt пошта mail telegrams',7);
publicRooms(4413,10482,'rada','District council','RADA POWIATOWA','Bezirksrat Wydział powiatowy',6);
publicRooms(4426,10482,'forest','State forests and domains','C. K. ZARZĄD LASÓW I DOMEN','Forstverwaltung forest domains forestry',6);
publicRooms(4510,10018,'salina','Salt administration','C. K. ZARZĄD SALINARNY','Salinenverwaltung żupa sale salt office',5);

// Short final approaches for pedestrians. The council and forest office
// share a pavement. Keep the centre of the Rynek open to carts.
export const officeWalks=[
  [[[roadX(-10536),-10536],[4390,-10536]],2.9],
  ...[10567,10599].flatMap(e=>[
    [[[4329,-e],[4316.5,-e]],2.2],[[[4438,-e],[4443.5,-e]],2.2]
  ]),
  [[[4438,-10495.5],[4426,-10495.5],[4413,-10495.5],[4413,-10489.5]],2.2],
  [[[4426,-10495.5],[4426,-10489.5]],2.2],
  [[[4483,-10030],[4491,-10027],[4497,-10018],[4502,-10018]],2.5]
];
