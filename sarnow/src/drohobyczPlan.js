// The atlas fixes the centre of the Rynek and the course of the post road.
// The frontages, yards and side streets are an interpretation at that scale.
import {roadX} from './regionPlan.js';
import {randomStream} from './mesh.js';
export const townViews=[
  {slug:'drohobycz',label:'Drohobycz',x:4403,z:-10550,yaw:-Math.PI/2,pitch:.32,aliases:'Drohobych Дрогобич Rynek market square Ratusz Rathaus'},
  {slug:'drohobycz-church',label:'St Bartholomew',x:4329,z:-10465,yaw:-2.07,pitch:.25,aliases:'Bartłomiej farny Bartholomäus'},
  {slug:'drohobycz-synagogue',label:'Great Synagogue',x:4329,z:-10640,yaw:-.98,pitch:.22,aliases:'Wielka Synagoga Choralna Synagoge'}
];
export const townRoads=[],townLots=[],streetFurniture=[];
const rows=new Map(),rng=randomStream(189509);
function lot(kind,x,e,w,d,extra={},group=townLots){
  const b={kind,x,z:-e,w,d,...extra};
  group.push(b);
  for(let j=Math.floor((e-d/2-1)/24);j<=Math.floor((e+d/2+1)/24);j++){
    if(!rows.has(j))rows.set(j,[]);
    rows.get(j).push(b);
  }
}
export function townBlocked(x,z,mounted){
  const list=rows.get(Math.floor(-z/24)),pad=mounted?.56:.29;
  if(list)for(const b of list)if(!(b.kind==='belfry'&&Math.abs(x-b.x)<2.1-pad)&&Math.abs(x-b.x)<b.w/2+pad&&Math.abs(z-b.z)<b.d/2+pad)return true;
  return false;
}
function crossStreet(e,x,a,width){
  townRoads.push([[[x,-e],[roadX(-e),-e],[a,-e]],width]);
}
crossStreet(10465,4250,4494,6);
crossStreet(10640,4250,4494,6);
crossStreet(10550,4361,4494,7);
for(const x of [4329,4438]) townRoads.push([[[x,-10465],[x,-10550],[x,-10640]],6]);
lot('hall',4349,10550,21,39,{levels:2});
lot('church',4291,10432,22,43);
lot('belfry',4318,10440,13,13);
lot('synagogue',4293,10674,29,36);
const item=(kind,x,e,w,d)=>lot(kind,x,e,w,d,{},streetFurniture);
for(const x of [4397,4410,4423]) for(const e of [10511,10520,10529,10538,10562,10571,10580,10589])
  if(rng()>.15)item('stall',x,e,3.4,5);
for(const x of [4336,4362,4391,4426])for(const e of [10503,10597])item('lime',x,e,.74,.74);
for(const x of [4364,4389,4442])for(const e of [10521,10579])item('lamp',x,e,.3,.3);
item('well',4409,10543,3.1,3.1);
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
    frontage(x,10550+s*68,12.4,15,-s,true,rng()<.68?2:3);
  }
}
for(const e of [10150,10310,10840,11008,11176,11344,11512,11848,12016,12184,12352,12520]){
  crossStreet(e,roadX(-e)-112,roadX(-e)+112,5.5);
}
const cuts=townRoads.filter(([,w])=>w===5.5).map(([line])=>-line[0][1]);
// Densest between the approach and the shops east of the market. The
// street widens towards the railway goods yards and tenements give way
// to lower workshops and walled gardens.
for(const s of [-1,1]){
  for(let e=10018;e<12634;){
    const city=e<11490,d=12+8*rng(),w=10+6*rng(),a=roadX(-e);
    if((e<10385||e>10720)&&!cuts.some(k=>Math.abs(e-k)<d/2+5)){
      const outside=s>0?Math.max:Math.min;
      const edge=outside(a,roadX(-e-d/2),roadX(-e+d/2));
      const x=edge+s*(w/2+9+rng()*(city?3:12));
      frontage(x,e,w,d,-s,false,city?2+(rng()<.22):1+(rng()<.23));
      if(rng()<(city?.76:.46))frontage(a+s*(58+rng()*8),e,15,d,-s,false,1+(city&&rng()<.55),true);
      if(!city&&rng()<.43)item('lime',a+s*9,e,.54,.54);
    }
    e+=d+4.8+rng()*(city?3:13);
  }
}

// Plots behind the lower houses remain productive almost to the railway.
// Occupy individual terraces, leaving open ends along the cross streets.
for(const [e,side,count] of [[10081,-1,4],[10258,1,3],[10930,-1,4],
  [11104,1,4],[11263,-1,5],[11430,1,3],[11622,-1,5],[11694,1,6],
  [11898,-1,3],[12091,1,5],[12255,-1,4],[12430,1,4],[12568,-1,4]]){
  const x=roadX(-e)+side*(94+6*rng());
  for(let i=0;i<count;i++){
    const u=x+(i%2)*10*side+rng(),v=e+Math.floor(i/2)*10-10+rng();
    item(i===0?'walnut':rng()<.6?'apple':'pear',u,v,.47,.47);
  }
  // Side walls leave the end of each holding open to the lane.
  for(const s of [-1,1])item('garden-wall',x+side*4,e+18*s,26,.36);
}

// Drohobycz, 1853 cadastral sketch (TsDIAL, Gesher Galicia), central
// sheet reproduced by Drohobych.City, article 453521. Interpret the
// courts, narrow plots and diverging lanes within the atlas control points.
// Eastings are positive here, x increases southwards. Outlying distances
// are compressed, especially between Zawizna and the Rynek.
townViews.push(
  {slug:'drohobycz-salt',label:'Drohobycz saltworks',x:4483,z:-10020,yaw:-.72,pitch:.14,aliases:'Żupa salina Salzwerk Zawizna солеварня'},
  {slug:'drohobycz-george',label:'St George’s wooden church',x:4563,z:-10112,yaw:.65,pitch:.21,aliases:'Cerkiew św. Jura Georgskirche Юра'},
  {slug:'drohobycz-east',label:'Eastern market',x:4404,z:-10722,yaw:-1.96,pitch:.12,aliases:'Targ Ostmarkt Drohobycz'}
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
lane(5,[4494,10465],[4568,10422],[4631,10368],[4600,10249]);
// Outer streets enclose the short, tightly divided burgage plots.
lane(5,[4250,10465],[4234,10531],[4242,10601],[4250,10640],[4246,10709],[4229,10720],[4201,10772],[roadX(-10840)-112,10840]);
lane(4.5,[4250,10465],[4213,10414],[4175,10361],[roadX(-10310)-112,10310]);
lane(4,[4234,10531],[4162,10564],[4109,10624],[4085,10724],[roadX(-10840)-112,10840]);
lane(4,[4250,10640],[4183,10622],[4109,10624]);
lane(5,[4494,10465],[4494,10550],[4494,10640],[4482,10715],[4448,10794],[4423,10840],[roadX(-10840)+112,10840]);
lane(4.5,[4494,10550],[4561,10523],[4611,10441],[4631,10368]);
lane(4,[4494,10640],[4560,10659],[4581,10585],[4561,10523]);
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

// Test each proposed plot against all the streets, including oblique
// corners and the existing station approach. This runs only at start-up.
const segments=[];
for(const [line,width] of townRoads)for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i];
  segments.push([x,-z,u-x,z-v,width/2]);
}
function free(x,e,w,d){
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
