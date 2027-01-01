// These entries refer to the fixed household register in villageGrowthPlan.
// Each trade has its own working floor. All freestanding equipment occupies
// the same footprint on the indoor sheet and in the walking survey.
import {quad,surface,TAU} from './mesh.js';

export const trades=[
  [11,'draper','Draper’s shop','Sklep bławatny','Schnittwarenhandlung'],
  [16,'bakehouse','Village bakery','Piekarnia wiejska','Dorfbäckerei'],
  [17,'village-saddler','Saddler’s workshop','Warsztat rymarski','Sattlerei'],
  [25,'cooper','Cooper’s workshop','Warsztat bednarski','Binderei'],
  [27,'wheelwright','Wheelwright’s workshop','Warsztat kołodziejski','Wagnerei'],
  [191,'lower-smith','Lower forge','Kuźnia dolna','Untere Schmiede']
];
export const names={
  'Cloth store':['Skład tkanin','Stofflager'],
  'Bread shop':['Sklep z pieczywem','Brotladen'],
  'Bake room':['Izba piekarska','Backstube'],
  'Harness store':['Skład uprzęży','Geschirrlager'],
  'Stave store':['Skład klepek','Daubenlager'],
  'Wheel stock':['Skład kół','Radlager'],
  'Iron store':['Skład żelaza','Eisenlager']
};
export function fitTrade(index,{wall,item,room,lamps},plan){
  const U=plan.w/2,V=plan.d/2;
  const label=trades.find(t=>t[0]===index)[2];
  // Keep the whole centre aisle clear, including the open shop door.
  function divide(x,at,opening,left,right){
    wall(true,x,-V+.26,V-.26,[[at,opening]]);
    room(left,-U,x,-V,V);
    room(right,x,U,-V,V);
  }
  if(index===11){
    divide(1.78,-1.07,1.52,label,'Cloth store');
    item('goods',-2.09,-.16,5.51,.96);
    item('trade-cloth',-4.85,-1.84,2.26,.63,0,-1);
    item('trade-cloth',-.24,-2.82,2,.65);
    item('trade-bolts',4.47,-1.76,1.32,2.09);
    item('chest',3.47,2.53,2.3,.76);
    item('settle',-4.85,1.84,2.06,.62,0,-1);
    item('stool',-2.53,-1.2,.44,.44);
    lamps.push([-1.37,.47],[3.76,-.63]);
  }else if(index===16){
    divide(-1.37,.34,1.68,'Bake room','Bread shop');
    item('trade-oven',-3.51,-1.91,2.84,2.33);
    item('trade-knead',-3.31,2.45,3.04,1.04);
    item('trade-bread',1.11,-.21,3.92,.89);
    item('trade-shelf',4.83,.91,3.71,.62,0,1);
    item('sacks',.19,-2.31,2.28,1.39);
    item('tub',3.81,-2.42,.98,.98);
    lamps.push([-3.35,1.12],[1.35,.69]);
  }else if(index===17){
    divide(2.02,1.03,1.4,label,'Harness store');
    item('trade-leather',-1.66,-1.65,3.35,1.16);
    item('stool',-1.24,-.58,.47,.47);
    item('trade-harness',-4.87,-.88,4.04,.61,0,-1);
    item('trade-saddle',-3.12,1.2,1.46,1.03);
    item('trade-saddle',3.45,-1.86,1.46,1.03);
    item('trade-harness',4.85,.42,4.49,.63,0,1);
    item('chest',3.03,2.76,1.61,.65);
    lamps.push([-1.63,-.68],[3.32,.59]);
  }else if(index===25){
    divide(2.22,.31,1.9,label,'Stave store');
    item('trade-shave',-2.2,-1.91,3.63,.94);
    item('trade-barrel',-2.52,.74,1.37,1.37);
    item('trade-barrel',-.42,-.39,1.12,1.12,1);
    item('trade-staves',3.68,-1.76,2.13,1.41);
    item('keg',4.45,2.34,.98,.98);
    item('keg',3.26,2.36,.98,.98);
    item('tub',-4.48,2.16,.95,.95);
    item('trade-barrel',-4.52,-.71,1.12,1.12,2);
    lamps.push([-1.56,.08],[3.69,.23]);
  }else if(index===27){
    divide(-2.4,.11,2.36,'Wheel stock',label);
    item('wheel',-3.87,-2.57,1.73,.46);
    item('wheel',-4.89,-.16,1.73,.46,0,-1);
    item('wheel',-3.84,2.51,1.73,.46);
    item('trade-hub',1.99,.49,2.11,2.11);
    item('trade-shave',.3,-2.28,3.82,.97);
    item('trade-staves',4.51,-1.31,2.69,1.12,1,1);
    item('stool',3.69,1.97,.49,.49);
    lamps.push([1.35,-.84],[-3.81,.32]);
  }else{
    divide(2.42,-.51,1.71,label,'Iron store');
    item('forge',-3.87,-1.99,2.44,1.89);
    item('anvil',-2.23,.29,1.17,.79);
    item('tub',-4.56,.14,.95,.95);
    item('coal',-4.25,2.56,1.86,.89);
    item('tools',-.11,-2.6,3.72,1);
    item('trade-iron',4.19,-2.2,2.29,1.65);
    item('trade-shoes',5.26,1.06,3.83,.56,0,1);
    item('wheel',3.78,2.93,1.73,.46);
    lamps.push([-.66,.49],[3.89,.73]);
  }
}

const oak=0x95643a,elm=0xc39258,walnut=0x583522,beam=0x403024,brass=0xbb934e,
  iron=0x433f39,steel=0x979285,linen=0xeaddbf,blue=0x354964,oxblood=0x763c32,
  green=0x374b44,leather=0x854226,black=0x292421;
const cloth=[blue,linen,green,oxblood,0xb29868,0x615459];
const sides=[-1,1];
function equipment({b,r,p},kind,w,d,k,H){
  const trestle=h=>{
    for(const i of sides){
      for(const j of sides)b(i*(w*.5-.14),0,j*(d*.5-.14),.113,h,.114,walnut);
      b(i*(w*.5-.14),.16,0,.09,.09,d-.12,oak);
      b(0,h-.18,i*(d*.5-.17),w-.13,.11,.082,oak);
    }
    b(0,.18,0,w-.24,.095,.09,beam);
    for(let i=-1;i<=1;i++)b(0,h-.087,i*d/3,w,.087,d/3-.006,i?oak:elm);
  };
  const bread=(x,y,z)=>{
    r(x,y,z,.114,.108,.167,0xb3672a,9);
    r(x,y+.108,z,.167,.068,.105,0xd7984b,9);
    for(let i=-1;i<=1;i++)b(x+.054*i,y+.176,z,.016,.006,.123,linen,.37);
  };
  const rack=kind==='cloth'||kind==='shelf';
  if(rack){
    b(0,0,-d/2+.035,w,2.21,.069,walnut);
    for(const s of sides)b(s*(w/2-.037),0,0,.074,2.21,d,oak);
    for(let row=0;row<5;row++){
      const h=.29+row*.43;
      b(0,h-.06,0,w,.06,d,elm);
      if(kind==='shelf'){
        for(let j=0;j<8-row%3;j++)bread(-1.48+.414*j,h,.05);
      }else for(let j=0;j<3;j++){
        const x=(j-1)*(w-.2)/3;
        for(let i=0;i<3+(j+row)%2;i++){
          b(x,h+i*.083,.035,(w-.33)/3,.082,.47,cloth[(i+j*2+row)%6]);
          b(x-.1,h+i*.083,.274,.043,.081,.012,i%2?brass:linen);
        }
      }
    }
  }else if(kind==='bolts'){
    for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++){
      const h=1.02+.13*((j+3+i)%4),x=.38*i,z=.39*j;
      r(x,0,z,.18,h,.17,cloth[(j+4+i)%6],9);
      r(x,h,z,.051,.031,.051,walnut,8);
      for(const y of [.17,h-.24])r(x,y,z,.181,.032,.181,linen,9);
    }
  }else if(kind==='oven'){
    // Brick springing around the mouth. The cheeks of the oven rest on
    // a solid masonry base, leaving the ash pit below the baking stone.
    surface(37);
    b(0,0,0,w,.84,d,0x93543e);
    b(0,.33,d/2,.78,.39,.055,black);
    b(0,.84,0,w,.927,d-.47,0xe1ccaa);
    b(0,1.767,-.18,w-.29,.34,d-.63,0xd7be98);
    b(0,2.107,-.49,.85,H-2.107,.69,0x9a694b);
    const front=d*.5-.224;
    b(0,.827,front,1.68,.107,.41,iron);
    b(0,.931,front,1.11,.45,.057,black);
    for(let i=0;i<13;i++){
      const t=i*Math.PI/12;
      b(.608*Math.cos(t),1.235+.291*Math.sin(t),front+.023,.153,.149,.11,0xa26144);
    }
    surface(62);
    for(let j=-4;j<=4;j++)b(j*.109,.94,front+.033,.101,.052+(j*j%3)*.025,.02,j%2?0xbe482c:0xed9b3e);
    surface(61);
    b(1.09,.01,d/2-.17,.063,1.72,.061,elm);
    b(1.09,1.65,d/2-.17,.33,.48,.047,oak);
  }else if(kind==='bread'||kind==='knead'){
    trestle(.91);
    if(kind==='bread'){
      for(let i=-2;i<=2;i++)for(const s of sides)bread(i*.377,.91,s*.188);
      b(-1.44,.91,0,.67,.14,.47,walnut);
      b(-1.44,1.05,0,.71,.05,.49,oak);
      b(-1.44,.94,.24,.131,.04,.04,brass);
      r(1.29,.91,0,.205,.076,.166,brass);
      for(let i=0;i<4;i++)r(1.29,.987+i*.014,0,.075,.014,.072,brass,8);
    }else{
      b(0,.91,0,w-.08,.113,.82,elm);
      for(const s of sides){
        b(0,1.023,s*.39,w-.08,.26,.061,oak);
        b(s*(w*.5-.077),1.023,0,.068,.26,.8,oak);
      }
      for(let j=-3;j<=3;j++)r(.315*j,1.023,0,.221,.197-.014*j,.123,linen,9);
    }
  }else if(kind==='harness'||kind==='shoes'){
    for(const h of [1.32,2.04])b(0,h,-.18,w,.119,.094,oak);
    for(let j=-3;j<=3;j++){
      const x=j*w/8,col=j%2?leather:beam;
      b(x,2.072,0,.056,.053,.315,iron);
      if(kind==='harness'){
        for(const s of sides){
          b(x+s*.089,.83+j*.064,.093,.049,1.23-j*.064,.039,col);
          b(x+s*.089,1.36,.119,.072,.081,.013,brass);
        }
        b(x,.814+j*.064,.093,.21,.051,.037,col);
        b(x,2.053,.095,.214,.069,.043,col);
      }else for(const y of [1.37,2.09]){
        b(x,y,0,.056,.05,.32,iron);
        const pt=(i,r)=>p(x+Math.cos(i*.34)*r,y-.09+Math.sin(i*.34)*r,.12);
        for(let i=1;i<13;i++)quad(pt(i,.12),pt(i+1,.12),pt(i+1,.083),pt(i,.083),iron);
      }
    }
  }else if(kind==='saddle'){
    for(const i of sides){
      b(.49*i,0,0,.12,1.1,.12,walnut);
      b(.49*i,0,0,.16,.09,.94,oak);
      b(0,.48,.3*i,.91,.598,.087,leather);
      b(.13,.24,i*.36,.064,.757,.043,beam);
      b(.13,.187,i*.36,.21,.069,.119,brass);
    }
    b(0,.98,0,1.38,.15,.36,oak);
    for(let j=-5;j<=5;j++) b(j*.105,1.05,0,.113,.148+j*j*.009,.66-.023*Math.abs(j),j===5?beam:leather);
  }else if(kind==='leather'||kind==='shave'){
    trestle(.833);
    if(kind==='leather'){
      for(let i=0;i<4;i++)b(-.84,.833+i*.021,0,.914,.021,.83,leather,.037*i);
      for(let i=-1;i<=1;i++)r(1.06,.833,.31*i,.113,.148,.111,i?linen:beam);
      for(let i=-1;i<=1;i++)b(.35,.833,i*.128,.811,.028,.078,walnut);
    }else{
      for(let j=0;j<4;j++)b(-.65,.833+j*.111,-.13,1.94,.108,.24,j%2?elm:oak);
      for(const s of sides)b(1+s*.23,.834,.11,.051,.068,.39,beam);
      b(1,.873,0,.51,.036,.096,steel);
    }
  }else if(kind==='barrel'){
    const radius=w*.433,h=k===1?1.11:1.35;
    // Leave a few staves out of the cask being raised.
    for(let j=0;j<(k===1?11:16);j++){
      const a=j*TAU/16;
      b(Math.cos(a)*radius,0,Math.sin(a)*radius,.06,h,radius*.377,j%2?elm:oak,a);
    }
    for(const y of [.103,h*.37,h*.73,h-.14]){
      if(k===1 && y>h*.5)continue;
      const pt=(i,t)=>p((radius+.042)*Math.cos(i*TAU/16),y+t,(radius+.042)*Math.sin(i*TAU/16));
      for(let j=0;j<16;j++)quad(pt(j,0),pt(j+1,0),pt(j+1,.063),pt(j,.063),iron);
    }
    if(k===2)r(0,h-.02,0,radius,.02,radius,oak,16);
  }else if(kind==='staves'||kind==='iron'){
    for(const s of sides)b(s*w*.36,0,0,.138,.21,d,beam);
    for(let j=0;j<6;j++)for(let i=-2;i<=2;i++)
      b(0,.21+.113*j,i*d*.182,w-.02*((i+j+2)%4),.111,d*.16,kind==='iron'?iron:(i+j)%2?elm:oak);
  }else if(kind==='hub'){
    r(0,0,0,.35,.77,.29,walnut,10);
    r(0,.76,0,.157,.453,.18,elm,12);
    for(let i=0;i<12;i++){
      const t=i*TAU/12;
      b(.52*Math.cos(t),.918,.52*Math.sin(t),.84,.077,.062,elm,t);
      if(i<8)b(.89*Math.cos(t),.892,.89*Math.sin(t),.101,.127,.482,oak,t);
    }
    r(0,1.215,0,.094,.007,.096,black);
  }
}
export function tradeDetail(index,plan,y,join){
  for(const {kind,u,v,w,d,turn,variant} of plan.levels[0].items){
    if(!kind.startsWith('trade-'))continue;
    surface(61);
    equipment(join(plan,y,u,v,turn*Math.PI/2),kind.slice(6),turn%2?d:w,turn%2?w:d,variant,plan.levels[0].height);
  }
  surface(0);
}
