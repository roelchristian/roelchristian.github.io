import {recordCase,sortingTop} from './northGround.js';
import {dining} from './southDining.js';
import {hallGroups,hallFurniture} from './halls.js';
import {buildUpperHall,upperHallFurniture} from './upperHall.js';
import {writingDesk,ledger,bookcase} from './southCount.js';
import {peonies,bath} from './southCountess.js';
import {suite,nightPot,waterCloset} from './southFittings.js';
import * as J from './jozefEffects.js';
import {display} from './stateApartments.js';
import {furniture as stacks,buildLibrary} from './library.js';
import {buildGreatSaloon,greatSaloonFurniture} from './greatSaloon.js';
import {filterTriangles} from './mesh.js';
import {storey} from './palaceStairs.js';
import {atticRise} from './backStairPlan.js';

export function relocate(move,draw) {
  filterTriangles(next=>(a,b,c,...args)=>next(move(a),move(b),move(c),...args),draw);
}
function privateSuite({place,detail,lamp}) {
  const slate=0x485f6a,green=0x31534c;
  const effect=(e,s,face,fn,...args)=>detail(e,s,face,f=>fn(f,...args));
  effect(-9,54.8,'S',J.carpet,4.5,4.4,slate);
  place(-9,52.75,'S',2.30,.83,J.fauteuil,slate);
  place(-9,54.05,'S',1.18,.77,J.table);
  effect(-9,54.05,'S',J.coffee);
  for(const e of [-10,-8])place(e,55.6,'N',.81,.81,J.fauteuil,slate);
  place(-6,53.2,'W',1.5,.48,J.table);
  place(-11.8,58.15,'N',.88,.86,J.stove,0xe1d8bc);
  effect(-6.39,61.22,'W',nightPot);
  place(-6.39,61.22,'W',.714,.652,J.table);
  for(const fn of [J.bedside,J.waterSet,J.oilLamp])effect(-6.39,61.22,'W',fn);
  place(-6.44,62.43,'W',1.393,2.19,J.bed);
  effect(-6.44,62.43,'W',J.slippers);
  effect(-8.3,62.43,'S',J.carpet,3.3,3.8,green);
  place(-9.8,65.48,'N',1.65,.57,J.commode);
  place(-11.87,60.13,'E',.807,.826,J.fauteuil,green,'wool');
  place(-11.85,61.46,'N',.91,.623,J.table);
  effect(-11.85,61.46,'N',J.reading);
  for(const s of [53.75,57.25,60.75,64.25])effect(-12.83,s,'E',J.curtains,1.52,0,s<59?slate:green);
  place(-.18,57.5,'W',1.914,.889,J.table,true);
  place(-1.42,57.5,'E',.6,.58,'chair',green);
  place(-2.68,58.55,'N',2.45,.48,'books');
  place(-2.82,56.44,'S',1.046,.427,J.letterPress);
  place(-3.86,65.49,'N',1.27,.59,J.washstand);
  effect(-3.86,65.49,'N',J.shaving,1.27,.59);
  place(-.07,63,'W',1.20,.607,'press');
  effect(-.07,63,'W',J.travellingCase);
  place(-.63,65.49,'N',1.388,.536,J.commode);
  place(-2.88,52.46,'S',.732,.309,J.coatStand);
  for(const [e,s] of [[-9,54.5],[-9,62.5],[-2,57.5],[-2,64]])lamp(e,s);
}
export function furnish(rooms,level) {
  const kit=suite(level===1,s=>s);
  const {place,lamp,rug,furniture}=kit;
  for(const [l,t,r,b,k,name] of rooms) {
    const e=(t+b)/2-11,s=(l+r)/2,w=r-l,d=b-t,a=t-11;
    const colour=k==='B'?0x35594b:k==='F'?0x536976:0x843e38;
    if(k==='J'||name==='Great saloon'||k==='T'||!name)continue;
    if(name==='Great dining room'||name==='Upper hall')continue;
    if(name==='Garden hall'||name==='Entrance hall') {
      rug(e,s,d*.55,w*.39,0x774539,true);
      continue;
    }
    if(level<2)lamp(e,s,k==='S');
    if(name==='Family archive') {
      place(-3.9,-44.8,'S',1.92,.89,sortingTop);
      for(const i of [-1,1])kit.detail(-3.9,-44.8+i*.215,i>0?'S':'N',f=>recordCase(f,1.87,.43,i>0?26:27,3));
      for(const x of [-47.55,-37.45])for(const y of [-8.8,-5.4,-2])
        place(y,x,x<-42?'S':'N',3.07,.49,(f,w,d)=>recordCase(f,w,d,Math.round(-x-y)));
      place(-8.43,-41,'E',2.1,.83,writingDesk,0x31534c);
      kit.detail(-8.43,-41,'E',ledger);
      place(-7.55,-41,'W',.6,.61,'chair',colour);
      continue;
    }
    if(name==='Map room')continue;
    if(name==='Library') {
      for(const x of [-43.8,-40.6]) {
        place(-4.8,x,'S',4.5,.62,'books');
        place(-4.8,x-.65,'N',4.5,.62,'books');
      }
      for(const x of [-46.45,-43.5,-40.55,-37.6,-31.25,-28.3,-25.35,-22.4])
        place(-.01,x,'W',2.75,.53,'books');
      for(const x of [-47.56,-21.24])for(const y of [-9,-2.4])
        place(y,x,x<-30?'S':'N',3.3,.54,'books');
      continue;
    }
    if(name==='Library gallery') {
      for(const x of [-44,-40.9,-37.8,-31,-27.9,-24.8])place(.05,x,'W',2.9,.45,'books');
      continue;
    }
    if(Math.min(w,d)>4&&k!=='W'&&k!=='R')rug(e,s,d*.55,w*.65,colour,w>7);
    if(/bedroom|Cousin |Guest |Visitors|^Cousins$|Companion|Valet|maid|Footmen|Maids|Attendant|Spare beds|Tutor/.test(name)) {
      const bedWidth=w<4.5?1:1.51;
      place(a+1.56,l+.35+bedWidth/2,'E',bedWidth,2.14,'bed');
      if(w>5)place(b-11.51,r-1.25,'W',1.49,.59,'press');
      if(w>6)place(a+2,r-.56,'N',1.3,.64,'wash');
      if(/Footmen|Maids|Valets|Spare beds/.test(name))place(a+1.56,r-1.14,'E',1.15,2.14,'bed');
    } else if(/dining|Breakfast|Card room|Family parlour|drawing room|Tea|Music|Retiring/.test(name)) {
      const dinner=/dining|Breakfast/.test(name);
      if(/drawing room|parlour/.test(name))kit.detail(e,s,'W',peonies);
      const span=dinner?Math.min(w*.58,10.8):1.62;
      place(e,s,'W',span,1.25,'table');
      for(const side of [-1,1]){
        const n=dinner?Math.floor(span/.92):2;
        for(let j=0;j<n;j++)place(e+side*1.28,s+(j-(n-1)/2)*span/n,side>0?'W':'E',.58,.56,'chair',colour);
      }
      if(!dinner&&w>6)place(e,l+.95,'S',2.24,.88,'sofa',colour);
      place(a+1.68,r-.61,'N',1.86,.62,display,name==='Music room'?'piano':'china');
    } else if(k==='B'||/study|archive|office|Clerk|Secretary|Steward|School|Books/.test(name)) {
      if(d>=6)for(const y of [a+1.6,b-12.6])place(y,l+.49,'S',2.26,.56,'books');
      if(w>=5) {
        place(e-.8,s,'E',1.86,.84,writingDesk,0x31534c);
        kit.detail(e-.8,s,'E',ledger);
        place(e+.14,s,'W',.58,.57,'chair',colour);
        if(d>6)place(a+1.77,r-.53,'N',1.88,.6,k==='F'?bookcase:display,k==='F'?0x684536:'archive');
      }
    } else if(k==='S') {
      for(const side of [-1,1]) {
        const face=side>0?'N':'S',x=s+side*(w/2-.66);
        for(const y of [a+1.98,b-12.98]) {
          place(y,x,face,1.76,.69,'sofa',colour);
          place(y,x+side*.47,face,1.67,.06,'picture',colour);
        }
      }
    } else if(name==='Closets')place(a+1.2,l+.78,'S',.67,.79,waterCloset);
    else if(name==='Bath'){
      place(a+1.48,l+1.28,'E',1.02,1.96,bath);
      place(b-12.44,r-.59,'N',1.33,.65,'wash');
    } else if(/Dressing|Wash/.test(name)){
      place(a+1.12,l+.58,'S',1.23,.61,'wash');
      if(w>3.6)place(b-12.14,r-.52,'N',1.2,.58,'chest');
    } else {
      if(w>3.5&&d>3.5)place(a+1.24,l+.5,'S',1.42,.6,/China|pantry|Plate/.test(name)?display:'press',/China|pantry|Plate/.test(name)?'china':0x71492d);
      if(w>4&&d>5)place(b-12.33,r-.64,'N',1.64,.77,'table');
    }
  }
  if(level===0)for(const [a,b,c,d] of hallFurniture) {
    const offset=a+c<0?-.65:19;
    furniture.push([a+offset,b,c+offset,d]);
  }
  if(level===1) {
    for(const [a,b,c,d] of dining.furniture)furniture.push([a+21.69,b+18.325,c+21.69,d+18.325]);
    for(const [a,b,c,d] of upperHallFurniture)furniture.push([a+18.55,b,c+18.55,d]);
    privateSuite(kit);
    furniture.push(...greatSaloonFurniture,...stacks.map(([a,b,c,d])=>{const offset=(b+d)/2< -20.8?38.12:17;return [a,b-offset,c,d-offset];}));
  }
  return {furniture,lights:kit.lights,presses:kit.presses,build(){
    if(level===2)relocate(([x,y,z])=>[x,y+atticRise,z],kit.build);
    else kit.build();
    if(level===0)hallGroups();
    if(level===1){
      relocate(([x,y,z])=>[x+18.325,y,z-21.69],dining.build);
      relocate(([x,y,z])=>[x,y,z-18.55],buildUpperHall);
      buildGreatSaloon();
      // The two original rooms shared a wall. Translate whole triangles
      // on each side to keep the globe, charts and cases together.
      filterTriangles(next=>(a,b,c,...rest)=>{
        const dx=(a[0]+b[0]+c[0])/3< -20.8?38.12:17;
        const move=([x,y,z])=>[x-dx,y+storey,z];
        next(move(a),move(b),move(c),...rest);
      },()=>buildLibrary(true));
    }
  }};
}
