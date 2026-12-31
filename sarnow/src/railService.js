// The two-storey service house survives on the north side of the station.
// Rotchniak, Architectural Studies 12(2), figs 2–3. The later project is
// evidence for local functions, not a survey of these particular rooms.
import {X,Y,Z} from './stationPlan.js';
import {box,hip,ring,surface} from './mesh.js';

const cx=-58,cz=.2,sides=[-1,1],bounds=[cx,cz,21,12];
const doors=[[-1.42,0,.2,6.2],[3.28,0,.2,6.2]];
for(const s of sides)for(const x of [-1.42,3.28])doors.push([x,s*5.4,.2,1.2]);
doors.push([-5.92,0,8.8,.18],[6.86,0,6.96,.18]);

// The public desk faces the forecourt. The duty clerks and the
// instruction room look over the rails. Accounts and registers are above.
const rooms=[
  [['counter',-6.1,2.6],['bench',-6,5.15],['case',-8.4,.44],
   ['desk',-7.95,-3.3],['desk',-4.6,-3.3],['case',-5,-.43],
   ['desk',6.1,2.75],['bench',7,5.12],['case',7.8,.44],
   ['instruction',7,-2.92],['stove',-2.35,-.97],['stove',4.3,1.1]],
  [['desk',-7.95,2.1],['desk',-4.65,2.1],['case',-6.5,.45],
   ['desk',-6.6,-3.05],['case',-8.3,-.44],['case',-5.65,-.44],
   ['case',5.6,.45],['case',8.23,.45],['table',7,3.07],
   ['table',6.9,-3.21],['case',8.2,-.44],['stove',-2.35,-.97],['stove',4.3,1.1]]
];
const sizes={counter:[4.3,.82],desk:[2.12,.99],case:[2.44,.59],bench:[2.8,.48],
  stove:[.77,.77],instruction:[3.3,2.9],table:[2.8,1.18]};
export const floors=rooms.map((fixtures,level)=>{
  const blocks=[[0,-6,21,.36],[-10.5,0,.36,12],[10.5,0,.36,12],...doors];
  if(level)blocks.push([0,6,21,.36]);
  else for(const s of sides)blocks.push([s*5.8,6,9.4,.36]);
  for(const [type,x,z] of fixtures){
    blocks.push([x,z,...sizes[type]]);
    if(type==='desk')blocks.push([x,z+.85,.51,.53]);
    if(type==='table')for(const s of sides)blocks.push([x,z+s,.51,.53]);
    if(type==='counter')blocks.push([x,z-.85,.51,.53]);
  }
  return {key:'service',level,y:.12+level*3.61,bounds,
    blocks:blocks.map(([x,z,w,d])=>[cx+x,cz+z,w,d]),
    view:level?[-60.9,-3.8,-1.86]:[-61.4,4.2,-1.09],
    slug:level?'rail-accounts':'rail-service',
    label:level?'Railway accounts office':'Railway service building',
    pl:level?'Rachuba kolejowa':'Budynek służbowy kolei',
    de:level?'Rechnungsbüro der Bahn':'Bahndienstgebäude'};
});

const oak=0x5c3e2d,wood=0x926440,plaster=0xd6b68c,cream=0xf2dfbb,iron=0x342e29,
  brass=0xb88a52,ink=0x1d2c31,paper=0xe7d9b9,green=0x304d41;
function b(x,y,z,...args){box(X+cx+x,Y+y,Z+cz+z,...args)}
function shell(){
  surface(25);
  b(0,-.09,0,21,.21,12,0x9d7a59);
  // Upper floor wraps the 1.8 × 6 m stair opening.
  b(-4.7,3.51,0,11.6,.22,12,0x967455);
  b(6.7,3.51,0,7.6,.22,12,0x967455);
  for(const t of sides)b(2,3.51,t*4.5,1.8,.22,3,0x967455);
  surface(16);
  b(0,7.18,0,21.45,.66,12.45,cream);
  surface(42);hip(X+cx,Y+7.84,Z+cz,22.28,13.18,3.17,18,.13,0x8c4935);
  for(const s of sides){
    surface(16);
    b(s*5.46,9.77,0,.82,2.21,.87,0x89523b);
    b(s*5.46,11.98,0,1.01,.19,1.08,cream);
    for(const {level,y} of floors){
      // Seven sash axes on the long face, three on each return.
      for(const end of [false,true]){
        const step=end?3.1:2.625,n=end?1:3,limit=end?6:10.5;
        const span=(u,v,w,h,d,c)=>end?b(s*10.5,y+v,u,d,h,w,c):b(u,y+v,s*6,w,h,d,c);
        let left=-limit;
        for(let j=-n;j<=n;j++){
          const x=j*step,entry=!level&&!j&&s===1&&!end,r=entry?1.1:.64;
          surface(30);span((left+x-r)/2,0,x-r-left,3.61,.36,plaster);
          left=x+r;
          span(x,3.08,2*r,.53,.36,plaster);
          if(entry){
            surface(25);
            for(const t of sides)span(t*1.08,0,.09,3.1,.43,oak);
            span(0,2.81,2.2,.27,.42,oak);
            surface(16);span(0,3.08,2.58,.19,.6,cream);
            continue;
          }
          span(x,0,1.28,1.15,.36,plaster);
          surface(25);
          for(const a of [-.61,0,.61])span(x+a,1.15,.06,1.93,.12,oak);
          span(x,2.46,1.28,.067,.12,oak);
          surface(56);span(x,2.52,1.28,.56,.04,0x59656a);
          surface(16);span(x,1.04,1.53,.11,.57,cream);
          span(x,3.08,1.55,.15,.48,cream);
        }
        surface(30);span((left+limit)/2,0,limit-left,3.61,.36,plaster);
        surface(16);span(0,3.38,limit*2+.4,.21,.52,cream);
      }
    }
  }
  for(const {y} of floors){
    for(const [x,z,w,d] of doors){
      surface(30);b(x,y,z,w,3.39,d,0xdfcfb3);
      surface(25);b(x,y,z,w+.02,.14,d+.02,oak);
      b(x,y+.98,z,w+.03,.058,d+.03,wood);
    }
    for(const s of sides)for(const x of [-1.42,3.28]){
      const z=s*3.95;
      surface(30);b(x,y+2.4,z,.2,.99,1.7,0xdfcfb3);
      surface(25);b(x,y+2.34,z,.28,.12,1.93,oak);
      for(const t of sides)b(x,y,z+t*.84,.28,2.34,.1,oak);
    }
  }
}
function seat(x,y,z,s,w){
  surface(25);b(x,y+.42,z,w,.06,.45,wood);
  for(const t of sides){
    b(x+t*(w/2-.057),y,z-.17*s,.068,.42,.068,oak);
    b(x+t*(w/2-.057),y,z+.17*s,.068,.94,.068,oak);
  }
  b(x,y+.74,z+.175*s,w,.17,.046,wood);
}
function ledger(x,y,z,detail){
  if(!detail){
    surface(25);b(x,y,z,.63,.048,.38,0x6c3828);
    surface(0);b(x,y+.048,z,.6,.02,.36,paper);
    return;
  }
  surface(0);
  for(const t of sides){
    b(x+t*.15,y+.069,z,.29,.005,.35,paper);
    b(x+t*.15,y+.076,z,.009,.003,.3,0x975041);
    for(let j=-2;j<3;j++)b(x+t*.15,y+.076,z+j*.058,.24,.004,.007,0x7c7b67);
  }
  b(x+.47,y,z,.082,.082,.082,ink);
  b(x+.35,y+.013,z+.13,.202,.012,.018,iron,-.28);
}
function fixture([type,x,z],y,detail){
  const [w,d]=sizes[type],s=Math.sign(z);
  if(type==='bench'){if(!detail)seat(x,y,z,s,w);return}
  if(type==='stove'){
    if(detail){
      surface(18);b(x,y+.35,z+.38,.42,.42,.055,iron);
      b(x+.13,y+.52,z+.43,.135,.038,.054,brass);
      for(let i=1;i<7;i++)b(x,y+i*.29,z,.77,.014,.77,0x625d47);
    }else{
      surface(16);b(x,y,z,.77,1.99,.77,0x8f967b);
      b(x,y+1.99,z,.87,.105,.87,cream);
      surface(18);ring(X+cx+x,Y+y+2.095,Z+cz+z,.104,1.3,.104,iron,8);
    }
    return;
  }
  if(type==='case'){
    if(!detail){
      surface(25);b(x,y,z,w,2.24,d,oak);
      b(x,y+2.24,z,w+.12,.11,d+.07,wood);
      for(let k=0;k<4;k++){
        b(x,y+.59+k*.415,z+s*.301,2.29,.35,.04,iron);
        for(let i=0;i<5;i++)b(x+.445*(i-2),y+.6+k*.415,z+s*.324,.384,.25+.03*((i+k)%3),.06,(i+k)%3?0xb39868:0x9b835f);
      }
    }else{
      surface(0);
      for(let k=0;k<4;k++)for(let i=0;i<5;i++){
        const a=x+.445*(i-2);
        b(a,y+.73+k*.415,z+s*.357,.18,.072,.015,paper);
        b(a,y+.73+k*.415,z+s*.367,.098,.012,.009,ink);
      }
    }
    return;
  }
  if(type==='instruction'){
    if(!detail){
      surface(25);b(x,y+1.06,-.128,3.08,1.59,.08,wood);
      surface(0);b(x,y+1.13,-.18,2.96,1.45,.05,green);
      for(const a of [-.74,.74]){
        seat(x,y,z+a-.39,-1,3.3);
        surface(25);b(x,y+.76,z+a+.19,3.3,.079,.53,wood);
        for(const t of sides)b(x+t*1.38,y,z+a+.19,.098,.76,.45,oak);
      }
    }else{
      // Chalk track diagram and a pair of sidings.
      surface(0);
      for(const a of [1.65,2.01]){
        b(x,y+a,-.217,2.55,.023,.013,cream);
        b(x+.35,y+a-.135,-.217,.48,.024,.013,cream);
      }
      for(const t of sides)b(x+t*.56,y+1.65,-.217,.023,.36,.013,cream);
    }
    return;
  }
  const counter=type==='counter',table=type==='table',h=counter?1.06:.8;
  if(!detail){
    surface(25);b(x,y+h-.08,z,w,.08,d,wood);
    for(const t of sides){
      b(x+t*(w*.5-.21),y,z,.23,h-.08,d-.14,oak);
      if(table||t===(counter?-1:1))seat(x,y,z+t*(table?1:.85),t,.48);
    }
    if(counter){
      surface(25);b(x,y,z+.29,w-.14,.99,.14,oak);
      for(const a of [-1.93,0,1.93])b(x+a,y+h,z,.094,1.28,.094,oak);
      b(x,y+h+1.28,z,w,.15,.14,oak);
      for(const a of [-.96,.96]){
        surface(56);b(x+a,y+h+.63,z,1.84,.65,.055,0x51625d);
      }
    }
    surface(0);b(x,y+h,z,.81,.012,.58,green);
  }
  if(type==='desk'){
    if(!detail){
      surface(25);
      for(const t of sides)b(x+t*.738,y+.07,z,.45,.648,.855,oak);
      b(x+.684,y+h,z-.082,.365,.088,.43,0x734531);
      surface(0);b(x+.684,y+h+.088,z-.082,.338,.061,.4,paper);
    }else{
      // Paired pedestals with brass bail handles, ink and case papers.
      for(const t of sides)for(let i=0;i<3;i++){
        const u=x+t*.738,v=y+.103+i*.194;
        surface(25);b(u,v,z+.44,.39,.161,.036,wood);
        surface(18);b(u,v+.07,z+.48,.114,.029,.041,brass);
      }
      surface(25);b(x+.684,y+h+.149,z-.082,.364,.023,.43,0x65442f);
      surface(0);b(x+.684,y+h+.172,z-.082,.17,.006,.094,paper);
    }
  }
  ledger(x,y+h+.012,z,detail);
  if(detail){
    // Brass oil lamp with flared opal shade.
    const a=X+cx+x-.74,v=Y+y+h,u=Z+cz+z;
    surface(18);ring(a,v,u,.14,.08,.046,brass,8);
    ring(a,v+.08,u,.042,.22,.061,brass,8);
    surface(0);ring(a,v+.30,u,.172,.177,.088,cream,10);
    ring(a,v+.477,u,.048,.084,.049,paper,8);
  }
}
export function render(detail=false){
  if(!detail)shell();
  for(const {level,y} of floors)for(const item of rooms[level])fixture(item,y,detail);
  surface(0);
}
