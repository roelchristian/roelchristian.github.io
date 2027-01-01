import {workerHomes,workerRanges,workerFittings} from './villageWorkersPlan.js';
import {building} from './economyWorks.js';
import {house} from './villageGrowth.js';
import {frame} from './buildings.js';
import {terrain} from './estate.js';
import {register} from './exteriorDetail.js';
import {ring,quad,surface} from './mesh.js';

const oak=0x65442f,pine=0x966843,stone=0x938472,iron=0x39373a;

// Four separate doors and two common stacks on each range. The trained
// fruit trees behind them are planted by buildFarm along the garden ends.
function quarters(range,index){
  building(range);
  const {lot:[x,z]}=range;
  for(const u of [-10.5,-2,2,10.5]){
    // A plot for each household, each separately reached from the end passage.
    const center=x+10.5, row=z+Math.sign(u)*(Math.abs(u)>6?9.2:3.1);
    const soil=(i,j,h=0)=>[center+i,terrain(center+i,row+j)+.042+h,row+j];
    surface(0);
    for(const j of [-1.55,0,1.55])
      quad(soil(-4,j-.61),soil(4,j-.61),soil(4,j+.61),soil(-4,j+.61),0x68513b);
    register(soil(0,0),5,()=>{
      surface(0);
      for(const j of [-1.55,0,1.55])for(let i=-3.6;i<4;i+=.84)
        quad(soil(i-.25,j),soil(i+.25,j),soil(i+.34,j+.29,.23),soil(i-.31,j+.24,.19),
          index%2?0x788449:0x5c763b);
    });
  }
}

function fitting({kind,lot:[x,z,w,d,a]}){
  const y=terrain(x,z),{p,block,roof}=frame(x,y,z,a);
  surface(52);
  if(kind==='well'){
    ring(x,y-.36,z,.8,1.14,.8,stone,10);
    ring(x,y+.79,z,.65,.01,.65,0x34302a,10);
    for(const side of [-1,1])block(.74*side,.37,0,.12,1.9,.14,oak);
    block(0,1.69,0,1.9,.16,.16,pine);
    roof(0,2.17,0,2.16,1.85,.73,2,.1,0x604839);
    register(p(0,1,0),2,()=>{
      block(.94,1.39,0,.063,.46,.06,iron);
      block(1.05,1.35,0,.28,.07,.075,oak);
      block(.06,.7,0,.027,.99,.03,pine);
      ring(x-.31,y+.79,z+.43,.15,.32,.19,oak,7);
    });
  }else if(kind==='scale'){
    block(0,-.55,0,w,.86,d,stone);
    block(0,.31,0,w-.26,.14,d-.25,oak);
    block(0,.45,-.91,.17,1.32,.16,iron);
    block(.21,1.67,-.91,2.37,.09,.095,iron);
    block(.81,1.52,-.91,.31,.33,.25,iron);
    for(const u of [-1.23,-.69])ring(x+u,y+.45,z+.35,.24,.76,.17,0xb4a171,7);
  }else{
    const rack=kind==='rack',h=rack?2.19:1.57;
    block(0,-.77,-d*.46,w,h+.77,.18,oak);
    for(const side of [-1,1])block(side*(w/2-.1),-.75,0,.2,h+.75,d,pine);
    for(let i=-1;i<=1;i++)block(w*i*.32,-.53,d*.46,.16,h+.53,.16,oak);
    if(rack){
      for(let i=-1;i<=1;i++)block(i*w*.31,-.5,0,w*.29,i===1?1.28:1.91,d*.77,i?pine:0x795437);
    }else{
      for(let k=0;k<3;k++)block(0,.12+k*.28,d*.48,w,.19,.1,pine);
      block(0,-.18,d*.36,2.6,.51,.49,stone);
    }
    roof(0,h,0,w+.51,d+.68,.92,w-.42,.16,0x675344,false,42);
    register(p(0,1,0),w*.6,()=>{
      surface(52);
      if(rack)for(let j=-1;j<=1;j++)
        for(let k=1;k<(j===1?5:9);k++)block(j*w*.31,.15*k,d*.392,w*.29,.047,.06,oak);
      else for(let j=-5;j<=5;j++)block(j*.56,-.48,d*.48,.072,1.43,.09,oak);
      surface(0);
    });
  }
  surface(0);
}
export function buildVillageWorkers(){
  workerHomes.forEach((home,i)=>house(home,410+i));
  workerRanges.forEach(quarters);
  workerFittings.forEach(fitting);
}
