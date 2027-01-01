import {roadX,stationRoad} from './regionPlan.js';
// Local origin in the booking hall. The rails run north–south along x.
// The atlas fixes the carriage stop. The station precinct is interpretive.
export const X=4020,Z=-12935,Y=-62;
// Set out the passenger house on a 48 by 12 m grid. Depth is an
// estimate for the narrower building preceding the 1911 proposal.
export const depthScale=12/15;
export const rail=-19.5;
// Interpretive station throats. Keep the through road clear, with both
// the platform road and the goods siding accessible at either end.
const through=-27.5;
function stationLoop(z,end,join=through){
  const lead=side=>Array.from({length:21},(_,i)=>{
    const t=i/20;
    return [X+side*(end+4*i),Z+z+(join-z)*t*t*(3-2*t)];
  });
  return [...lead(-1).reverse(),...lead(1)];
}
export const stationRails=[
  [[X-398,Z+through],[X+398,Z+through]],
  stationLoop(rail,204),stationLoop(-32.5,292),
  stationLoop(-37.5,204,-32.5),stationLoop(-42.5,116,-37.5)
];
export const signals=[[-175,-15], [175,-15],[-388,-23],[388,-32]];
export const islandCrossing=[[X+36,Z-13.4],[X+36,Z-23.5]];
export const oilCars=[89.08,97.22];

// A compact two-axle third-class saloon with four opposed bench bays.
// The end platforms, steps, walkable envelope and couplers all follow the body.
let buffer=-9.435;
export const consist=[1,2,3,3].map((rank,i)=>{
  const third=rank===3,bays=third?4:rank===1?3:4;
  const bayPitch=1.60,body=third?bays*bayPitch+.2:10.7;
  const deck=third?body/2+.94:6.28,length=third?2*(deck+.43):13.4,x=buffer-length/2;
  const bayCentres=third?Array.from({length:bays},(_,j)=>(j-(bays-1)/2)*bayPitch):[];
  buffer-=length;
  return {x,length,rank,door:x+deck-.48,level:1.35,aisle:third?.215:.975,
    bays,seats:third?10*bays:rank===1?18:32,body,deck,bayCentres,bayPitch,
    openings:rank===1?[-3.5,-.58,.58,3.5]:rank===2?[-3,-1,1,3].map(k=>k*10.5/8):[],
    slug:['first-class','second-class','third-class','third-rear'][i],
    label:['First class','Second class','Third class','Third class · rear'][i]};
});
export const engine={x:-3.52,door:-3.52,level:1.65,slug:'engine-cab',label:'Locomotive cab'};
const vehicles=[engine,...consist];
export const stationViews=[
  {slug:'station',label:'Drohobycz station',x:X,z:Z+35,yaw:0,pitch:.135,aliases:'dworzec kolejowy Bahnhof railway stacja Drohobycz'},
  {slug:'ticket-hall',label:'Ticket hall',x:X,z:Z,yaw:-1.57,pitch:.02,aliases:'kasa bilety Fahrkarten waiting room poczekalnia'},
  {slug:'platform',label:'Railway platform',x:X+10,z:Z-15.9,yaw:-1.18,pitch:.07,aliases:'peron Bahnsteig train parowóz Lokomotive'},
  {slug:'station-salon',label:'First and second class waiting room',x:X+20.3,z:Z,yaw:0,pitch:-.18,stationRoom:true,aliases:'salon poczekalnia Wartesaal'},
  {slug:'station-buffet',label:'Third class waiting room',x:X+12.35,z:Z+1.48,yaw:.65,pitch:-.19,stationRoom:true,aliases:'bufet buffet poczekalnia Wartesaal'},
  {slug:'station-telegraph',label:'Station telegraph office',x:X-16.5,z:Z-2.4,yaw:-1.08,pitch:-.23,stationRoom:true,aliases:'telegram telegraf Telegraphenamt'},
  {slug:'island-platform',label:'Island platform',x:X+10,z:Z-23.5,yaw:-1.92,pitch:-.09,stationRoom:true,aliases:'peron wyspowy Mittelbahnsteig'},
  ...vehicles.map(v=>({slug:v.slug,label:v.label,x:X+v.x+(v.rank===3?v.bayCentres.at(-1):v.rank?v.openings.at(-1):-.49),
    z:Z+rail+(v.rank===3?v.aisle:v.rank?.39:0),
    yaw:v.rank===3?-1.57:v.rank?-.62:1.52,pitch:v.rank===3?-.34:v.rank?-.45:-.438,train:true,
    aliases:'Drohobycz train pociąg Zug '+(v.rank?'wagon Wagen klasa Klasse '+v.rank:'parowóz Führerstand')}))
];
// A dray can turn off between the last limes, reach the stores and
// return by the existing cross road without entering the cab stand.
// The earlier station's goods circulation is reconstructed.
const fork=stationRoad.find(([,z])=>z< -12765);
export const freightTurn=[X+86,Z+22];
export const drayRoad=[fork,[X+86,fork[1]],[X+86,Z+68],freightTurn];
export const freightBay=[[X+68,Z+22],freightTurn,[X+116,Z+22]];
export const dispatchLoads=[
  [70,57,5,3,'cases'],[69,66,4,2,'casks'],[71,75,4,2,'casks'],
  [97,62,5,3,'cases'],[98,72,4,2,'casks'],[112,36,5,3,'cases']
];
stationViews.push({slug:'drohobycz-goods',label:'Drohobycz goods yard',
  x:X+86,z:Z+68,yaw:-1.23,pitch:.08,aliases:'skład towarowy kolej magazyn Güterbahnhof Güterschuppen freight carts'});
export const stationRoads=[
  [[[X,Z+35],[X,Z+22],[X,Z+6]],5],
  [[[X-87,Z+22],[X-33,Z+22],[X,Z+22],[X+33,Z+22],freightBay[0]],6],
  [drayRoad,5.4],[freightBay,6],
  ...[-33,33].map(a=>[[[X+a,Z+22],[X+a,Z-11]],4])
];
export const stationLots=[],walls=[],benches=[],lamps=[],sheds=[],columns=[];
const blocks=[];
export const roomPlan=[];
function solid(x,z,w,d){
  if(Math.abs(z)<=7.51&&Math.abs(x)<=24){
    z*=depthScale;d*=depthScale;
    roomPlan.push([x,z,w,d]);
  }
  blocks.push([x,z,w/2,d/2]);
}
function lot(x,z,w,d){stationLots.push({x:X+x,z:Z+z,w,d})}
function wall(x,z,w,d){walls.push([x,z,w,d]);solid(x,z,w,d)}
function bench(x,z,f){benches.push([x,z,f]);solid(x,z,3.25,.65)}
for(const [x,z,w,d] of dispatchLoads){lot(x,z,w,d);solid(x,z,w,d)}
// A roofed tally bench beside the stacks, open on the road side.
lot(57,66,6,13);
solid(55,66,1.6,12);
for(const z of [60,66,72])for(const x of [54.3,59.7])solid(x,z,.18,.18);
lot(0,0,48,15*depthScale);
for(const {x,length} of consist)lot(x,rail,length-.82,2.9);
lot(-.605,rail,7.97,2.72);
lot(-7,rail,4.8,2.55);
for(const s of [-1,1]){
  wall(24*s,0,.4,15);
  // Open vestibule and waiting room doors.
  wall(-12.8,s*7.5,22.4,.4);
  wall(6.45,s*7.5,9.7,.4);
  wall(18.7,s*7.5,10.6,.4);
  wall(8,s*4.4,.32,6.2);
  bench(10.05,4.95*s,s);
  bench(10.05,2.57*s,s);
  if(s>0)bench(15.03,4.95,1);
  bench(s<0?-19:15,-8.45,1);
  for(const x of [6,18,32,52]){
    lamps.push(x*s);solid(x*s,14.5,.46,.46);
  }
  for(const x of [4.7,13.15]){
    columns.push([x*s,-14.8]);solid(x*s,-14.8,.34,.34);
  }
  columns.push([4.7*s,11.5]);solid(4.7*s,11.5,.34,.34);
}
// Keep the horses off the carriage turn and the footway to the hall.
export const cabStand={
  trough:[-16,28,3.3,.94],pump:[-18,28,.6,.6],hitch:[16,28,5,.2],
  beds:[-24,24].map(x=>[x,32,7.8,3.6])
};
for(const item of [cabStand.trough,cabStand.pump,cabStand.hitch,...cabStand.beds])solid(...item);
// Clear passage beside the ticket desk into the parcels office.
solid(-8,-.85,.45,13.3);
solid(-10.98,0,1.03,8.4);
export const fittings=[
  [-19,1,5.2,1.42],[-20.8,5.47,4,1.25],[-13.14,3.27,1.03,4.73],
  [-23.28,2,1,6],[15.1,-3.85,3.1,1.17],[5.7,-6.41,2.44,1.16],
  [20.46,5.46,3.35,.91],[20.46,-5.46,3.35,.91],
  [20,-16.18,.88,.88],[-53,-47.17,25,5.66],[87,-46.92,30,5.16]
];
for(const item of fittings)solid(...item);
// The waiting-room doors align with the through passage. Keep the
// sorting bench on the forecourt side of the telegraph office.
for(const s of [-1,1]){
  solid(17.25,4.25*s,.23,6.1);
  solid(20.46,3.84*s,1.27,1.27);
  for(const t of [-1,1])solid(20.46+t*1.05,3.84*s,.54,.58);
}
solid(-20.30,-1.65,7.0,.22);
solid(-13.05,-1.65,3.1,.22);
solid(-19.73,-4.54,3.58,1.37);
solid(-19.73,-3.38,.64,.58);
solid(-13.43,-6.86,2.9,.78);
solid(15.16,-6.8,3.06,.79);
solid(2.89,-5.71,.64,.64);
solid(15.33,6.62,.88,.88);
solid(-7.7,0,1.24,10);
solid(22.5,0,1.3,1.3);
solid(4.6,5.9,2.4,1.2);
solid(-11,-11.2,3.9,1.58);
for(const [x,z,w,d,h] of [[68,1,31,16,6],[-108,-4,12,12,4],[116,-2,26,14,5],[-53,-56.5,32,13,6],[87,-56.5,38,14,6]]){
  sheds.push([x,z,w,d,h]);solid(x,z,w,d);lot(x,z,w,d);
}
// Detached work rooms on the service side. The site drawing records
// small separate structures, but does not identify these trades in 1885.
export const workRooms=[[-41,0,7,5,'lamp'],[-79,-2,10,6,'way'],[-93,-1,9,5,'fuel']];
for(const [x,z,w,d] of workRooms){
  lot(x,z,w,d);
  solid(x,z-d/2,w,.22);
  for(const s of [-1,1]){
    solid(x+s*w/2,z,.22,d);
    solid(x+s*(w+2)/4,z+d/2,(w-2)/2,.22);
  }
  solid(x,z-d/2+.66,w-.28,1.1);
}
// A service building at the platform and staff quarters set back to
// the west. The site drawing is later, the dimensions are estimates.
export const staffHouses=[[-58,.2,21,12,2],[-58,38,24,11,3]];
for(const [x,z,w,d] of staffHouses){lot(x,z,w,d)}
for(const [x,z] of signals)solid(x,z,.88,.88);
for(let x=-180;x<=180;x+=30)solid(x,-66.5,.234,.234);
solid(-26,-54.5,8,8);
lot(-26,-54.5,8,8);
for(const [x,z,w,d] of fittings.slice(-2))lot(x,z,w,d);
for(const x of oilCars)lot(x,-42.5,7.16,2.46);
for(let k=0;k<6;k++)lot(31+9.82*k,-42.5,9.28,2.68);
stationLots.push({x:X,z:Z-23.5,w:170,d:3.6,kind:'island'});
// Lime avenue from the last workshops, opening out into the cab stand.
export const stationTrees=[];
for(const s of [-1,1]){
  for(let e=12674;e<12876;e+=17)stationTrees.push([roadX(-e)+s*11.7,-e,10+1.3*Math.sin(e*s)]);
  for(const a of (s<0?[24,43,74]:[24,43,64,78]))stationTrees.push([X+s*a,Z+32,11+Math.cos(a)]);
}
for(const [x,z,h] of stationTrees)solid(x-X,z-Z,h*.047,h*.047);
export function stationBlocked(x,z,mounted){
  x-=X;z-=Z;
  if(Math.abs(x)>400||z>270||z< -70)return false;
  if(z< -17.1&&z> -45){
    if(mounted)return true;
    if(islandAccess(x,z))return false;
    return !trainSpace(x,z-rail);
  }
  if(mounted&&Math.abs(x)<29&&z<12)return true;
  const r=mounted?.55:.28;
  for(const [a,b,w,d] of blocks)if(Math.abs(x-a)<w+r&&Math.abs(z-b)<d+r)return true;
  return false;
}

// Low island, reached at grade over the one track clear of rolling stock.
function islandAccess(x,z){
  return (Math.abs(x)<84.65&&Math.abs(z+23.5)<1.5)||
    (Math.abs(x-36)<.96&&z>=-23.5&&z<=-17.1);
}
// Local u runs along the rails and v towards the platform. The only gaps
// in the running-line exclusion are the five sets of boarding steps.
export function trainSpace(x,v){
  if(v< -1.04||v>2.41)return null;
  for(const car of vehicles){
    if(Math.abs(x-car.door)<=(car.rank?.30:.43)&&v>=-.24)return car;
    if(!car.rank){
      if(x>=-4.1&&x<=-2.99&&v<=1.01)return car;
      continue;
    }
    const u=x-car.x,a=Math.abs(u),third=car.rank===3;
    if(a>car.deck-.22||v>1.12)continue;
    if(a>=car.body/2+.16||Math.abs(v-car.aisle)<=(third?.115:.145))return car;
    if(third){
      // The narrow foot space between opposed benches is clear along
      // the centre of each bay. The benches themselves remain solid.
      if(car.bayCentres.some(c=>Math.abs(u-c)<.128))return car;
    }else if(v<car.aisle){
      const opening=car.openings.find(c=>Math.abs(c-u)<.24);
      if(opening===undefined&&v>.42)continue;
      if(car.rank===1){
        if(a<.42&&v<-.73)continue; // paired washstands
        if((a>.24&&a<.86)||Math.abs(a-3.5)<.83)return car;
      }else if(car.openings.some(c=>Math.abs(c-u)<.416))return car;
    }
  }
  return null;
}
export function trainFloor(x,z){
  if(islandAccess(x-X,z-Z))return Y+(z-Z>-21.7?.191:.245);
  const v=z-Z-rail,car=trainSpace(x-X,v);
  if(!car)return null;
  return Y+car.level-(car.level-.13)*Math.max(0,Math.min(1,(v-1.32)/1.08));
}
// Always turn onto a footboard squarely, including on a return journey.
export function platformExit(x,z){
  if(islandAccess(x-X,z-Z)){
    const path=z-Z>-22?[]:[[x,Z-23.5],islandCrossing[1]];
    return [...path,islandCrossing[0],[X,Z-13.4]];
  }
  const v=z-Z-rail,car=trainSpace(x-X,v);
  if(!car)return null;
  const out=[],door=X+car.door,lane=Z+rail+(car.aisle??0);
  if(Math.abs(x-door)>(car.rank?.30:.43)||v<-.24){
    // A compartment may be wider than its door. Reach the centre of the
    // opening before crossing the partition, then follow the side corridor.
    let exit=x;
    if(car.openings?.length&&v<.69){
      const nearest=car.openings.reduce((a,b)=>Math.abs(x-X-car.x-a)<Math.abs(x-X-car.x-b)?a:b);
      exit=X+car.x+nearest;
      out.push([exit,z]);
    }
    out.push([exit,lane],[door,lane]);
  }
  out.push([door,Z-13.4],[X,Z-13.4]);
  return out;
}
