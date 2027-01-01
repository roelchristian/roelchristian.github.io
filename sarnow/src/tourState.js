import {palaceDestinations} from './mapRooms.js';
import {westHeight,westStep,chalet} from './westHousePlan.js';
import {westPier} from './westVisits.js';
import {seePier} from './seeWalk.js';
import {house} from './grounds.js';
import {woodlandPier} from './landing.js';
import {CASTLE,towerFloors} from './castlePlan.js';
import {BELWEDER} from './hillPlan.js';
import {castleStep,enterCastleStair,walkCastleStair} from './castleTower.js';
import {railSurface,railHeight} from './railFloors.js';
import {insideBoundary} from './forestPlan.js';
import {flight,e2Height,e2Plan} from './e2Plan.js';
import {palaceFloor,galleryLength,galleryStart,pavilionAxis,galleryEnd} from './palaceThresholds.js';
import {villageRooms} from './villageRoomsPlan.js';
import {yardPlans} from './yardPlan.js';
import {serviceStep,serviceBase,lower as lodgingPlan,flight as annexFlight,annexeStairs,serviceDoors,crossService} from './servicePlan.js';
import {seeHeight} from './seeLevels.js';
import {seeStep} from './seeAccess.js';
import {clearFloor,startStair,walkStair,upper} from './belvedere.js';
// A visit belongs to one tab. New links should still open at the place
// and time they request, even when the link itself is later refreshed.
import {flightHeight,flightSpeed} from './flight.js';
import {canStand,ground,terrain,views,onIsland} from './estate.js';
import {courtHeight} from './courtPlan.js';
import {palaceStep} from './palaceAccess.js';
import {loftHeight,onLoft,enterLoftStair,walkLoftStair} from './familyChapel.js';
import {deck,onDeck,enterTower,walkTower} from './belfry.js';
import {inNave,latin,greek,family,crypt,funeral,vault,churchFloor} from './churchPlan.js';
import {createBoat,boatClear} from './rowing.js';
import {eyeHeight} from './travel.js';
import {speeds} from './daylight.js';

const key='sarnow-tour-v1';
function address() {
  const params=new URLSearchParams(location.search);
  const keys=['view','ride','time','lapse','map','settings'];
  for(const k of ['temp','wind','from']) if(params.has(k)) keys.push(k);
  if(params.has('weather')) keys.push('weather');
  if(params.has('date') || params.has('season')) keys.push('date','season');
  return JSON.stringify([location.pathname,...keys.map(k=>params.get(k))]);
}
// Older versions only recorded finds in the current tab. Keep these even
// when a fresh link asks for a different starting point.
export function previousFinds() {
  try { return JSON.parse(sessionStorage.getItem(key))?.finds; } catch {}
}
export function readVisit() {
  try {
    const reload=performance.getEntriesByType('navigation')[0]?.type==='reload';
    const params=new URLSearchParams(location.search);
    if(!reload && !params.has('retry') && params.get('resume')!=='1') return;
    const saved=JSON.parse(sessionStorage.getItem(key));
    if(saved?.url===address()) return saved;
  } catch {} // Storage is optional.
}

export function rememberVisit(snapshot) {
  const url=address();
  let last;
  function save() {
    try {
      const text=JSON.stringify({url,...snapshot()});
      if(text!==last) sessionStorage.setItem(key,text);
      last=text;
    } catch {} // A full or inaccessible store must never interrupt the walk.
  }
  save();
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) save();});
  document.getElementById('world').addEventListener('webglcontextlost',save);
  // A discarded tab may get no final event. Keep storage out of the frame loop.
  setInterval(()=>{if(!document.hidden) save();},2000);
}

const mooredAt=(skiff,pier)=>!skiff.aboard && Math.hypot(skiff.x-pier.x,skiff.z-pier.z+2.3)<=.01;

export function position(camera,riding,survey) {
  // Save the landing and elapsed time, so the flight can be reconstructed
  // without treating the treads as ordinary ground or an open well.
  const {x,z,yaw,pitch}=camera.stair?.from??camera;
  const {parish,inPalace,gallery}=camera;
  // Routes can start at a named excursion stop with no matching bookmark.
  // The label only seeds the saved view. Coordinates are checked on restore.
  const label=camera.mapRoute || camera.carriage ?
    (views.find(v=>v.label===camera.label)?.label??views.find(v=>!!v.y===!!survey)?.label):camera.label;
  const b=camera.boats.find(boat=>!boat.home && (boat.aboard || !(riding || survey || inPalace || parish || camera.service || (camera.inSee && !mooredAt(boat,seePier)) || camera.inCastle)));
  return {westUpper:!survey && westHeight(camera)>chalet.y+chalet.sill+1.5 || undefined,courtRise:camera.courtRise||0,serviceNorth:96,kitchenWest:-29,palaceSpan:124,galleryLength,summitX:BELWEDER.x,x,z,yaw,pitch,label,inCastle:camera.inCastle,castleLevel:camera.castleLevel,railRise:camera.railRise,riding,survey,inPalace,service:camera.service,serviceRise:camera.serviceRise,inSee:camera.inSee,seeLevel:camera.seeLevel,seeRise:camera.seeRise,palaceRise:camera.palaceRise,parish:parish?.label,gallery,loft:camera.loft,belfry:camera.belfry,stairTime:camera.stair?.castle?undefined:camera.stair?.time,
    agl:survey?camera.agl:undefined,flightSpeed:survey?camera.flightSpeed:undefined,
    castleFlight:camera.stair?.castle?{dx:camera.stair.dx,dz:camera.stair.dz,time:camera.stair.time}:undefined,
    skiff:b && {inside:b.inside,aboard:b.aboard,x:b.x,z:b.z,yaw:b.yaw,stroke:b.stroke}};
}

// Only migrate a visitor inside a known earlier footprint. Several of the
// old courts are now gardens. An outdoor visitor stays on the same ground.
const formerRanges=new Map([
  ['annexe',[30,12,[231,-158],[112,-60]]],
  ['laundry',[11.6,20,[217,-181],[130,-182]]],
  ['store1',[18,27,[244.5,-180.5],[87,-165]]],
  ['stable',[14,22,[231,-273.2],[126,-94.2]]],
  ['carriage',[14,44,[231,-310.5],[126,-131.5]]],
  ['coach',[19,44,[270,-314],[184,-135]]],
  ['harness',[17.6,16,[273,-271],[187,-92]]],
  ['workhorses',[35,14.5,[268,-246.9],[198,-64.4]]],
  ...[-490,-524,-558,-592].map((z,i)=>['cottage'+(i+1),[10.5,22,[-322,z]]])
]);
function moveHousehold(saved) {
  const {service,serviceRise:rise,x,z}=saved;
  const lot=formerRanges.get(service);
  if(!lot||![x,z,rise].every(Number.isFinite))return saved;
  const [w,d,...centres]=lot;
  const old=centres.find(([a,b])=>Math.abs(x-a)<=w/2&&Math.abs(z-b)<=d/2);
  if(!old)return saved;
  const u=x-old[0],v=z-old[1];
  if(service==='annexe') {
    if(rise<0||rise>2*annexFlight)return saved;
    // Both staircases keep the same paired runs. Move a walker part-way
    // up with the actual flight. Return the others to the same floor.
    const level=Math.round(rise/annexFlight)*annexFlight;
    if(Math.abs(level-rise)>.001) {
      const rear=u>0,stair=annexeStairs[rear?1:0];
      return {...saved,x:lodgingPlan.north+u+w/2+stair.s-(rear?18.78:0),
        z:lodgingPlan.west+v-d/2-stair.e+(rear?.9:1.5)};
    }
    return {...saved,x:lodgingPlan.north+lodgingPlan.d/2,
      z:lodgingPlan.west-lodgingPlan.w/2,serviceRise:level};
  }
  const plan=yardPlans.get(service);
  if(!plan||rise!==0)return saved;
  const moved={...saved,x:plan.x+u,z:plan.z+v};
  if(serviceStep(moved,moved.x,moved.z))return moved;
  // A narrower range, a coach or a new partition may occupy the old spot.
  // Re-enter through the first working door, retaining the saved bearing.
  const door=serviceDoors.find(d=>d.service===service);
  if(!door)return saved;
  const entry=crossService({},door);
  return {...saved,x:entry.x,z:entry.z};
}
// Reconstruct references to the current floor plan and boat models. Recheck
// the spot against today's walls, trees and banks before putting the visitor there.
export function resumePosition(saved) {
  if(!saved) return;
  // Older saves measure wing rooms and offices from the former corners.
  if(!saved.palaceSpan && Number.isFinite(saved.x)) {
    const side=Math.abs(saved.x);
    const shift=saved.inPalace && side>=28 && side<=42 ? Math.sign(saved.x)*20 :
      saved.service==='kitchen' && saved.x>=52 && saved.x<=65 ? 20 :
      saved.service==='annexe' && saved.x>=59 && saved.x<=81 ? 10 : 0;
    if(shift) saved={...saved,x:saved.x+shift,palaceSpan:124};
  }
  if(saved.serviceNorth==null && (saved.service==='kitchen'||saved.service==='annexe') && Number.isFinite(saved.x))
    saved={...saved,x:saved.x+14};
  // Earlier cookhouse saves can now be inside the wall or an oven.
  if(saved.service==='kitchen' && saved.kitchenWest==null && Number.isFinite(saved.x) && Number.isFinite(saved.z))
    saved={...saved,x:97.37,z:-45,serviceRise:0,kitchenWest:-29};
  saved=moveHousehold(saved);
  // Follow the occupied bay, room or stair from both earlier gallery
  // lengths. Do not translate the chapel with the new pavilions.
  const oldLength=saved.galleryLength??14;
  if((oldLength===14 || oldLength===16) && Number.isFinite(saved.x)) {
    const s=Math.abs(saved.x),side=Math.sign(saved.x),end=galleryStart+oldLength;
    if(saved.inPalace && s>galleryStart && s<=end+12 && saved.z<=1) {
      const upper=(saved.palaceRise??0)>=2.69, off=s-end-6,e=-11-saved.z;
      const stairs=off>=3 && off<=5.1 && e>=flight.head && e<=flight.foot;
      const bay=s<end, east=bay?2.79:stairs?e:e<0?-12.6:2.79;
      const next=bay?galleryStart+(s-galleryStart)*galleryLength/oldLength:
        stairs?flight.inner+off-3:pavilionAxis+off;
      saved={...saved,x:side*next,z:-11-east,galleryLength};
    } else if(oldLength===14 && (saved.parish===family.label || saved.parish===crypt.label)) {
      saved={...saved,x:saved.x+2,galleryLength};
    }
  }
  // An earlier, undivided pavilion may have saved a position in
  // what is now a partition, dressing table or concert chair.
  if(saved.inPalace && Math.abs(saved.x)>66 && Math.abs(saved.x)<=112 &&
    saved.z>=-17 && saved.z<=39 && (saved.palaceRise??0)<=5.38) {
    const upper=(saved.palaceRise??0)>=2.69;
    if(e2Height(saved.x,saved.z,upper)===null){
      const distance=([e,x])=>Math.hypot(x-saved.x,-11-e-saved.z);
      const [e,x]=e2Plan(upper).labels.reduce((a,b)=>distance(a)<distance(b)?a:b);
      saved={...saved,x,z:-11-e,palaceRise:upper?5.38:0};
    }
  }
  // Migrate bookmarks made before the tower joined the summit.
  if(saved.label==='Castle Hill' || saved.inCastle && saved.x>1800) {
    const x=saved.x-1820,z=saved.z-980;
    const old=Math.abs(x)<40 && Math.abs(z)<40;
    saved={...saved,label:'Belweder',x:old?CASTLE.x+x:saved.x,z:old?CASTLE.z+z:saved.z};
  }
  // Move visitors with the old summit buildings. Only the terrace turned
  // towards the house, so keep the stair landings in the tower's own axes.
  if(saved.summitX==null && !saved.survey && [saved.x,saved.z,saved.yaw].every(Number.isFinite)) {
    const dx=saved.x-770,dz=saved.z+287;
    if(Math.hypot(dx-14,dz-14)<40) {
      const turn=Math.hypot(dx,dz)<5?BELWEDER.yaw-Math.atan2(-770,-287):0;
      const c=Math.cos(turn),s=Math.sin(turn);
      saved={...saved,x:BELWEDER.x+c*dx-s*dz,z:BELWEDER.z+s*dx+c*dz,yaw:saved.yaw+turn};
    }
  }
  // A saved visitor in an east-bank room retains the same position and
  // bearing in that room after the house has turned across the lake.
  if(saved.inSee && Math.hypot(saved.x+139,saved.z-176)<32) {
    const angle=house.angle+Math.atan2(41,254.5),c=Math.cos(angle),s=Math.sin(angle);
    const u=saved.x+139,v=saved.z-176;
    saved={...saved,x:house.x+c*u-s*v,z:house.z+s*u+c*v,yaw:saved.yaw+angle};
  }
  // The old garden chapel and crypt no longer have working exits.
  // Resume their bookmarks at the equivalent accessible destinations.
  if(saved.parish===family.label || saved.parish===crypt.label){
    const houseChapel=saved.parish===family.label;
    const entry=views.find(v=>v.label===(houseChapel?'Chapel':funeral.label));
    if(!entry || saved.survey || saved.riding || saved.skiff)return;
    saved={...saved,label:entry.label,x:entry.x,z:entry.z,yaw:entry.yaw,pitch:entry.pitch,
      parish:null,loft:false,stairTime:null,inPalace:houseChapel,palaceRise:0};
    if(houseChapel){
      const [e,x]=e2Plan(false).labels.find(q=>q[3]==='House chapel');
      saved.x=x;saved.z=-11-e;
    }
  }
  const inSee=saved.inSee===true, seeLevel=inSee?saved.seeLevel:0;
  if(![-1,0,1].includes(seeLevel)) return;
  let {x,z,yaw,pitch}=saved;
  const {label,riding,survey,inPalace,skiff}=saved;
  if(![x,z,yaw,pitch].every(Number.isFinite) || !insideBoundary(x,z) ||
     pitch<(survey?-Math.PI/2:-1.48) || pitch>1.4 || typeof riding!=='boolean' || typeof survey!=='boolean') return;
  const view=views.find(v=>v.label===label) || (inPalace && palaceDestinations.find(v=>v.label===label));
  const parish=[latin,greek,funeral,vault].find(p=>p.label===saved.parish) || null;
  if(!view || (saved.parish && !parish) || (survey && !view.y)) return;
  const service=saved.service??null;
  const inCastle=saved.inCastle===true,castleLevel=inCastle?saved.castleLevel:0;
  if(inCastle && (survey||riding||inSee||inPalace||parish||service||skiff||saved.gallery||saved.stairTime!=null||
      !Number.isInteger(castleLevel)||towerFloors[castleLevel]==null)) return;
  if(service!==null && ((!['kitchen','annexe','inn','mill'].includes(service)&&!villageRooms.has(service)&&!yardPlans.has(service))||survey||riding||parish||inSee||inPalace||skiff||saved.gallery||saved.stairTime!=null)) return;
  if(skiff && (survey || riding || parish || (inSee && !mooredAt(skiff,seePier)) || inPalace)) return;
  const boats=[createBoat(),createBoat(true)];
  let boat=null;
  if(skiff) {
    if(typeof skiff.inside!=='boolean' || typeof skiff.aboard!=='boolean' ||
       ![skiff.x,skiff.z,skiff.yaw,skiff.stroke].every(Number.isFinite)) return;
    const b=boats[Number(skiff.inside)];
    if(skiff.aboard) {
      if(!boatClear(b,skiff.x,skiff.z)) return;
      boat=b;
    } else if(!onIsland(x,z) && !mooredAt(skiff,westPier) && !mooredAt(skiff,woodlandPier) && !mooredAt(skiff,seePier)) return;
    Object.assign(b,{home:false,aboard:skiff.aboard,x:skiff.x,z:skiff.z,yaw:skiff.yaw,stroke:skiff.stroke});
  }
  if([survey,inSee,inPalace,parish,boat].filter(Boolean).length>1 || (riding && (boat||inSee||inPalace||parish))) return;
  // Earlier map arrivals in the library incorrectly saved the observatory flag.
  const gallery=saved.gallery===true && !inPalace, loft=saved.loft===true;
  const belfry=saved.belfry===true;
  if(belfry && parish!==latin) return;
  if(loft && parish!==family) return;
  if((gallery || (saved.stairTime!=null && parish!==family && parish!==latin)) && (survey || boat || riding || parish || inSee || inPalace)) return;
  let y, agl, serviceRise=0, palaceRise=0, seeRise=0;
  if(gallery) {
    if(!clearFloor(x,z,true)) return;
    y=upper+eyeHeight(false);
  } else if(survey) {
    const base=terrain(x,z);
    agl=flightHeight(Number.isFinite(saved.agl)?saved.agl:view.y-base);
    y=base+agl;
  }
  else if(boat) y=1.19;
  else if(service) {
    const step={service,serviceRise:saved.serviceRise};
    if(!Number.isFinite(step.serviceRise)||!serviceStep(step,x,z)||Math.abs(step.serviceRise-saved.serviceRise)>.001) return;
    serviceRise=step.serviceRise;
    y=serviceBase(service,terrain)+serviceRise+eyeHeight(false);
  } else if(inCastle) {
    const probe={inCastle,castleLevel};
    if(!castleStep(probe,x,z) || !probe.inCastle) return;
    y=CASTLE.y+towerFloors[castleLevel]+eyeHeight(false);
  } else if(inSee) {
    const step={seeLevel,seeRise:saved.seeRise??(seeHeight(seeLevel)-seeHeight(0))};
    if(!Number.isFinite(step.seeRise)||!seeStep(step,x,z)||step.seeLevel!==seeLevel) return;
    seeRise=step.seeRise;
    y=seeHeight(0)+seeRise+eyeHeight(false);
  } else if(inPalace) {
    const step={palaceRise:saved.palaceRise??0};
    if(!Number.isFinite(step.palaceRise)) return;
    if(!palaceStep(step,x,z)) {
      // A pre-B visit in a displaced room can now be in a wall or the void.
      if(x< -42 || x> -10 || z< -25 || z>1 || step.palaceRise<0 || step.palaceRise>5.38) return;
      // Validate the landing once. A later refurnishing can obstruct it too.
      x=-26.3;z=-4.9;yaw=-1.46;pitch=.03;step.palaceRise=5.38;
      if(!palaceStep(step,x,z))return;
    }
    palaceRise=step.palaceRise;
    y=palaceFloor+palaceRise+eyeHeight(false);
  } else if(belfry) {
    if(!onDeck(x,z)) return;
    y=terrain(latin.x,latin.z)+deck+eyeHeight(false);
  } else if(loft) {
    if(!onLoft(x,z)) return;
    y=22+loftHeight+eyeHeight(false);
  } else if(parish) {
    if(!inNave(x,z,parish)) return;
    y=churchFloor(parish,x,z,terrain)+eyeHeight(false);
  } else {
    if(saved.courtRise){
      const h=courtHeight(x,z,saved.courtRise);
      if(riding || !Number.isFinite(saved.courtRise) || h===null || Math.abs(h-saved.courtRise)>.01)return;
    }else if(saved.railRise){
      const h=railSurface(x,z,saved.railRise);
      if(riding||!Number.isFinite(saved.railRise)||typeof h!=='number'||Math.abs(h-saved.railRise)>.01)return;
    }else if(saved.westUpper===true){
      const upper={x,z,y:chalet.y+chalet.sill+3+eyeHeight(false)};
      if(riding || westHeight(upper)==null || !westStep(upper,x,z))return;
    }else if(!canStand(x,z,riding)) return;
    y=(saved.courtRise?palaceFloor+.055+saved.courtRise:railHeight(saved)??westHeight({x,z,y:saved.westUpper===true?chalet.y+chalet.sill+4.69:0})??ground(x,z))+eyeHeight(riding);
  }
  const camera={inCastle,castleLevel,courtRise:saved.courtRise&&!inPalace&&!survey&&!boat&&!service&&!parish&&!inSee&&!inCastle?saved.courtRise:0,railRise:saved.railRise||0,service,serviceRise,inSee,seeLevel,seeRise,x,y,z,yaw,pitch,label,palaceRise,inPalace:!!inPalace,inChurch:!!parish,parish,boats,boat,gallery,loft,belfry};
  if(survey) Object.assign(camera,{agl,flightSpeed:flightSpeed(saved.flightSpeed)});
  if(saved.castleFlight!=null) {
    // Recheck the original step across the threshold before replaying the turn.
    const {dx,dz,time}=saved.castleFlight;
    if(!inCastle || ![dx,dz,time].every(Number.isFinite) || time<0 ||
       Math.hypot(dx,dz)>.5 || !enterCastleStair(camera,dx,dz)) return;
    walkCastleStair(camera,time,eyeHeight(false));
  }
  if(saved.stairTime!=null) {
    if(!Number.isFinite(saved.stairTime) || saved.stairTime<0) return;
    if(parish===latin) {
      if(!enterTower(camera,belfry?0:-.18,belfry?.18:0)) return;
      walkTower(camera,saved.stairTime,eyeHeight(false));
    } else if(parish===family) {
      if(!enterLoftStair(camera,-.18,0)) return;
      walkLoftStair(camera,saved.stairTime,eyeHeight(false));
    } else {
      if(!startStair(camera)) return;
      walkStair(camera,saved.stairTime,eyeHeight(false));
    }
  }
  return camera;
}

export function resumeClock(clock,saved) {
  if(!saved || !Number.isFinite(saved.minutes) || !speeds.includes(saved.speed) ||
     typeof saved.running!=='boolean') return;
  clock.setMinutes(saved.minutes);
  clock.setDay(saved.day);
  clock.restoreCycle(saved);
  clock.setSpeed(saved.speed);
  clock.setRunning(saved.running);
}
