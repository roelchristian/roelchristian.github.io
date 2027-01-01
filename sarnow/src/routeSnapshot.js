// Only transfer things that affect a route. A live camera also owns DOM
// callbacks, animated props, a weather clock and sometimes a previous route.
import {trees,views,lake} from './estate.js';
import {roads} from './grounds.js';
import {gardenSummer,setGardenDay} from './glassPlan.js';
import {marketMask,setRouteMarket} from './market.js';
import {pondDrop,pondRevision,setRoutePonds} from './pondClimate.js';
import {ponds} from './ponds.js';
import {levels} from './schemePlan.js';

export function routePoint(p){
  const {x,z,label,slug,palaceRise,railRise,castleLevel,courtRise,inCastle,inPalace,
    inChurch,inSee,mounted,boat,stationRoom,train,footOnly,water,promenade}=p;
  return {x,z,label,slug,palaceRise,railRise,castleLevel,courtRise,inCastle,inPalace,
    inChurch,inSee,mounted:!!mounted,shedReady:p.shedReady??!!p.boats?.some(b=>b.inside && b.home),boat:boat?{x:boat.x,z:boat.z,inside:boat.inside}:null,
    stationRoom:!!stationRoom,train:!!train,footOnly:!!footOnly,water:!!water,
    service:!!p.service,crossing:!!p.crossing,promenade};
}
export function routeOptions(camera){
  const weather=camera.travelWeather?.();
  return {touch:!!camera.travelTouch?.(),paces:camera.travelPaces?.(),pace:camera.carriage?.pace,
    weather:weather && {wet:weather.wet,temp:weather.temp,cycle:[0,0,0,weather.cycle?.[3]??0]}};
}
export function traveller(start,options){
  return {...start,travelTouch:()=>options.touch,travelPaces:()=>options.paces,
    travelWeather:()=>options.weather,carriage:options.pace==null?null:{pace:options.pace}};
}

// Version the protocol as well as checking the surveyed geometry. Module
// workers cannot inherit the page's import map, so an older road or floor
// graph served from cache must fall back to the page's own solver.
let layout;
export function routeLayout(){
  if(layout) return layout;
  let stamp=0;
  const add=v=>{stamp=(Math.imul(stamp,31)+Math.round(1000*v))|0;};
  for(const {x,z} of views){add(x);add(z);}
  for(const [x,z] of lake){add(x);add(z);}
  for(const [line,width] of roads){
    add(width);add(line.length);
    for(const [x,z] of line){add(x);add(z);}
  }
  for(const group of levels.map(p=>p.solids))
    for(const [a,b,c,d] of group){add(a);add(b);add(c);add(d);}
  return layout='navigation-2/'+views.length+'/'+roads.length+'/'+stamp;
}

export const routeRevision=()=>[trees.length,gardenSummer,marketMask,pondRevision()].join('/');
export function routeState(sent){
  // The same append-only obstacle list feeds estate.js's spatial index.
  // Transfer each trunk or fixture once, retaining survey precision.
  if(trees.length>131072 || sent>trees.length) throw new Error('Route obstacle count');
  const added=new Float64Array((trees.length-sent)*3);
  for(let i=sent,j=0;i<trees.length;i++){
    const [x,z,r,tub]=trees[i];
    added[j++]=x;added[j++]=z;added[j++]=tub===true?-r:r;
  }
  return {sent,added,summer:gardenSummer,marketMask,drops:ponds.map((_,i)=>pondDrop(i))};
}
export function installRouteState(state){
  const {added,sent,summer}=state;
  if(trees.length!==sent || added.length%3 || sent+added.length/3>131072)
    throw new Error('Route obstacles out of sync');
  for(let i=0;i<added.length;i+=3){
    const r=added[i+2];
    trees.push([added[i],added[i+1],Math.abs(r),r<0]);
  }
  if(summer!==null) setGardenDay(summer?160:1);
  setRouteMarket(state.marketMask);
  setRoutePonds(state.drops);
}
