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
  if(list)for(const b of list)if(Math.abs(x-b.x)<b.w/2+pad&&Math.abs(z-b.z)<b.d/2+pad)return true;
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
lot('belfry',4318,10440,10,10);
lot('synagogue',4293,10674,29,36);
const item=(kind,x,e,w,d)=>lot(kind,x,e,w,d,{},streetFurniture);
for(const x of [4397,4410,4423]) for(const e of [10511,10520,10529,10538,10562,10571,10580,10589])
  if(rng()>.15)item('stall',x,e,3.4,5);
for(const x of [4336,4362,4391,4426])for(const e of [10503,10597])item('lime',x,e,.74,.74);
for(const x of [4364,4389,4439])for(const e of [10521,10579])item('lamp',x,e,.3,.3);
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
