import {stagView} from './terracePlan.js';
import {walkingStick,bendView,mobileLoad} from './mobileTravel.js';
import {esplanadeFloor} from './esplanadePlan.js';
import {loggiaHeight} from './loggiaPlan.js';
import {roseCentre} from './roseWalk.js';
import {buildFinials} from './palaceFinials.js';
import {buildLoggias} from './palaceLoggias.js';
import {buildE2Exterior} from './e2Wings.js';
import {e2Plan} from './e2Plan.js';
import {woodlandDeck} from './landing.js';
import {seeDeck,seePier,seeArcadeRoof} from './seeWalk.js';
import {workingRoom} from './workingRooms.js';
import {inOffice} from './economyWorksPlan.js';
import {flightControls} from './flight.js';
import {overPoint} from './prospects.js';
import {insideBoundary} from './forestPlan.js';
import {airLanding} from './airLanding.js';
import {updatePonds,pondSnapshot} from './pondClimate.js';
import {snowMarks} from './snowMarks.js';
import {CASTLE,observingLevel,observingFloor,towerFloors} from './castlePlan.js';
import {walkCastleStair} from './castleTower.js';
import {railHeight} from './railFloors.js';
import {setMarketDay} from './market.js';
import {stationBlocked} from './stationPlan.js';
import {walkingCamera} from './jozefWalk.js';
import {excursions} from './excursions.js';
import {setupJourney} from './journey.js';
import {travelModes} from './travelModes.js';
import {carriageControls} from './carriage.js';
import {hillStops as summitStops} from './hillWalk.js';
import {obeliskView} from './belweder.js';
import {surveyProspects,towerProspects} from './belwederProspects.js';
const hillStops={...summitStops,...towerProspects};
import {benchmark} from './benchmark.js';
import {levelOf,rememberPath,savedPath} from './quality.js';
import {bindInterface,setLanguage,t} from './i18n.js';
import {palaceFloor,westTop,westFoot} from './palaceThresholds.js';
import {lakeWalk} from './courtPlan.js';
import {villageRooms} from './villageRoomsPlan.js';
import {telescope,bearing} from './telescope.js';
import {extensionLabels} from './stateApartments.js';
import {northViews} from './northViews.js';
import {yardPlans,yardViews} from './yardPlan.js';
import {doors as millDoors,mx as millX,mz as millZ,rise as millRise} from './millPlan.js';
import {serviceOnFoot,serviceDoors,crossService,serviceBase} from './servicePlan.js';
import {seeHeight} from './seeLevels.js';
import {seeOnFoot,seeDoors,crossSee,seeViews} from './seeAccess.js';
import {openJournal} from './journal.js';
import {finds,nearby} from './forestFinds.js';
import {warningEdge as toEdge} from './forestPlan.js';
import {warning,warningDistance} from './valleyPlan.js';
import {walkStair} from './belvedere.js';
import {previousFinds,readVisit,rememberVisit,position,resumePosition,resumeClock} from './tourState.js';
import {atticRise} from './backStairPlan.js';
import {secondFloorViews} from './mapRooms.js';
import {cellarViews} from './cellarPlan.js';
import {storey,armsView} from './palaceStairs.js';
import {palaceOnFoot,crossPalace,thresholds} from './palaceAccess.js';
import {createBoat,boatClear,boardingDock,boardBoat,stepBoat,nearDock,leaveBoat,returnBoat,moorAtIsland,moorAtWoodland,moorAtSeehaus} from './rowing.js';
import {shedFloor,atShedDoor} from './boathouse.js';
import {walkLoftStair} from './familyChapel.js';
import {latinApproach} from './villagePlan.js';
import {deck,landing,walkTower,toll} from './belfry.js';
import {latin,parishViews,churchDoor,churchOnFoot,crossThreshold,onSteps,funeralSteps,chapelDoors,churchFloor,family,funeral,crypt,hatch,vault,vaultHatch} from './churchPlan.js';
import {createThunder} from './thunder.js';
import {bellsSilent,observances} from './feastCalendar.js';
import {setSaloonTree} from './palacePlan.js';
import {createAngelus} from './angelus.js';
import {birthdayWindow,estateEvents} from './estateEvents.js';
import {estateClock,daylight} from './daylight.js';
import {sunPath} from './seasons.js';
import {timeControls,journeyReadings} from './timeControls.js';
import {buildPalace} from './palace.js';
import {walkSeed} from './birds.js';
import {buildNests,createWaterfowl} from './waterfowl.js';
import {parkSteps} from './park.js';
import {softwareRenderer} from './software.js';
import {renderer} from './renderer.js';
import {pixelRatio,viewDensity} from './frameBudget.js';
import {renderStats} from './renderStats.js';
import {graphicsRecovery,GraphicsError,openContext,waitForRestore} from './graphics.js';
import {gardenViews,glassRoom,atGardenDoor,setGardenDay} from './glassPlan.js';
import {peonyView} from './peonies.js';
import {nahujVisit,nahujOnFoot} from './districtVillages.js';
import {terrain,ground,views,clamp,onIsland} from './estate.js';
import {house,toHill} from './grounds.js';
import {estateMap} from './map.js';
import {routeStep} from './mapNav.js';
import {travel,eyeHeight,ridingRate} from './travel.js';
import {setLandscape} from './orientation.js';
import {walkingPads} from './pads.js';
import {createSettings} from './settings.js';
import {preferences} from './preferences.js';

const $=selector=>document.querySelector(selector);
const journal=$('#journal'),book=$('#journal-toggle');
const canvas=$('#world'), dialog=$('#guide'), plan=$('#plan'), hint=$('#hint');
const trail=snowMarks();
const keys=new Set(), camera={boats:[createBoat(),createBoat(true)]};
const boatAction=$('#boat-action');
const pads=walkingPads(camera);
const flight=flightControls(camera,()=>{
  if(!survey || crossingMap)return false;
  const point=airLanding(camera);
  if(!point)return false;
  depart(()=>{riding=false;go(point);});
  return true;
});
document.addEventListener('surveyhere',({detail})=>{
  const point=overPoint(detail,camera,terrain,insideBoundary);
  if(point)depart(()=>go(point));
});
const mapFade=$('#map-fade');
let crossingMap=false,viewReady;
const updateMap=estateMap(camera,go,resetInput,depart,changeSetting);
const bellButton=$('#toll');
bellButton.onclick=()=>{if(camera.belfry && !camera.stair && !bellsSilent(clock.day,clock.minutes)) toll();};
const ride=$('#ride-toggle'), door=$('#church-door');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let outside=null;
const followJozef=walkingCamera();
let drag=null, turned=false, survey=false, riding=false, motion={};
const stick=walkingStick(),anticipate=bendView(),pressure=mobileLoad();
const touch=matchMedia('(any-pointer:coarse)').matches;
if(touch) hint.textContent='Left pad to move · Swipe to look';
const defaultHint=hint.textContent;
const well=views.findIndex(v=>v.label==='Well');
if(!touch) setTimeout(()=>{hint.style.opacity=0;},5500);

const meter=renderStats($('#render-stats'));
const preferencesStore=preferences(touch,reducedMotion);
let treeDay,treeHour;
let settings,clock,landscape=false;
const scope=telescope(camera,resetInput,()=>settings.sensitivity/100,walkSeed);
const settingsButton=$('#settings-toggle');
settingsButton.addEventListener('click',resetInput);
const syncSettings=createSettings(changeSetting,()=>{
  clearLanguageLink();
  if(linkedDetail){
    linkedDetail=null;
    const url=new URL(location.href);
    url.searchParams.delete('detail');
    history.replaceState(history.state,'',url);
  }
  preferencesStore.reset();
  landscape=false;
  void setLandscape(false);
  window.setTheme('system');
});
const settingsDialog=$('#settings');
bindInterface();
let linkedDetail=new URLSearchParams(location.search).get('detail');
if(!['basic','detailed','max'].includes(linkedDetail)) linkedDetail=null;
let linkedLanguage=new URLSearchParams(location.search).get('lang');
if(!['en','pl','de'].includes(linkedLanguage)) linkedLanguage=null;
function clearLanguageLink() {
  if(!linkedLanguage) return;
  linkedLanguage=null;
  const url=new URL(location.href);
  url.searchParams.delete('lang');
  history.replaceState(history.state,'',url);
}
function applySettings() {
  settings=preferencesStore.current();
  if(linkedLanguage) settings.language=linkedLanguage;
  if(linkedDetail) settings.detail=linkedDetail;
  setLanguage(settings.language);
  clock?.configure(settings);
  meter.toggle(settings.renderStats);
  camera.max=settings.detail==='max';
  camera.detailed=camera.max || settings.detail==='detailed';
  camera.lockResolution=settings.lockResolution;
  camera.coat=settings.coat;
  camera.birdCalls=settings.birdCalls;
  camera.fov=settings.fov;
  document.body.classList.toggle('reduce-motion',settings.reducedMotion);
  $('#ride-help').hidden=!settings.hints && !camera.water;
  document.body.dataset.mapSize=settings.mapSize;
  document.body.dataset.mapOrientation=settings.mapOrientation;
  updateMap.setMinimap(settings.minimap,settings.mapElevation);
  const mobile=settings.pads && settings.swipeLook;
  camera.mobile=touch;
  if(!mobile && landscape) {
    landscape=false;
    void setLandscape(false);
  }
  document.body.classList.toggle('mobile-nav',mobile);
  document.body.classList.toggle('landscape-nav',landscape);
  pads.setVisible(settings.pads);
  syncSettings({...settings,landscape,theme:document.documentElement.dataset.appearance});
}
function changeSetting(key,value) {
  if(key==='detail' && linkedDetail){
    linkedDetail=null;
    const url=new URL(location.href);
    url.searchParams.delete('detail');
    history.replaceState(history.state,'',url);
  }
  if(key==='theme') return window.setTheme(value);
  if(key==='language') clearLanguageLink();
  // Fullscreen and orientation require a fresh gesture on each visit.
  if(key==='landscape') {
    landscape=value;
    void setLandscape(value);
  } else preferencesStore.set(key,value);
  applySettings();
}
window.addEventListener('themechange',applySettings);
reducedMotion.addEventListener('change',applySettings);
applySettings();
const coach=carriageControls(camera,ground,()=>settings.language,()=>{
  riding=false;motion={};resetInput();syncRide();
},true);

// Keep the chosen mode across destinations, suspending it in aerial views.
const indoors=()=>!!camera.inCastle||!!camera.service||camera.inSee||camera.inPalace||camera.inChurch;
const modes=travelModes(camera,coach,pads,ride,()=>({survey,indoors:indoors()}),resetInput);
camera.travelPaces=()=>pads.paces();
camera.travelWeather=()=>clock?.weather;
camera.travelTouch=()=>touch;
const journey=setupJourney(camera,coach,pads,modes,ride);
const outings=excursions(camera,modes,resetInput,depart,point=>{
  riding=false;
  go(point);
  coach.step(0,true,false,true);
},()=>clock);
function syncRide() {
  const afloat=!!camera.boat;
  camera.footOnly=undefined;
  camera.mounted=riding&&!survey&&!indoors()&&!afloat&&!camera.carriage;
  $('#ride-help').hidden=!settings.hints;
  document.body.classList.toggle('mounted',camera.mounted);
  describeRide(afloat);
  pads.setMounted(camera.mounted,survey,afloat);
  if(ride) {
    ride.disabled=!!camera.carriage||survey||indoors()||afloat;
    ride.setAttribute('aria-pressed',camera.mounted);
  }
  modes.refresh();
}
function describeRide(afloat=!!camera.boat) {
  hint.textContent=t(camera.parish===vault || camera.parish===crypt?
    (touch?'Tap the prompt at the stair to return':'WASD to move · X at the stair to return'):
    camera.parish===funeral?(touch?'Tap the prompt by the four lifting rings':'E at the four lifting rings · Walk out through the west door'):
    camera.inCastle?'Face the stairs and walk left to climb or right to descend':
    indoors()?'Walk through an outside door to leave':survey?'Choose a ground view to walk or ride':defaultHint);
  if(ride) {
    const localised=indoors() && settings.language && settings.language!=='en';
    ride.title=t(localised||camera.inCastle?'Step outside to ride':afloat?'Go ashore to ride':camera.service?'Leave the '+(yardPlans.get(camera.service)?.label??villageRooms.get(camera.service)?.label??camera.service)+' to ride':camera.inSee?'Leave the Seehaus to ride':camera.inPalace?'Leave the palace to ride':camera.parish===vault?'Leave the vault and chapel to ride':camera.parish===crypt?'Leave the crypt and chapel to ride':camera.parish===family||camera.parish===funeral?'Leave the chapel to ride':camera.inChurch?'Leave the church to ride':survey?'Choose a ground view to ride':riding?'Dismount (R)':'Ride a horse (R)');
  }
}
document.addEventListener('sarnowlanguage',()=>{
  describeRide();
  camera.footOnly=undefined;
  delete boatAction.dataset.action;
  delete note.dataset.state;
});
if(ride) ride.onclick=()=>{
  if(camera.carriage) return;
  coach.cancel();
  modes.close();
  riding=!riding;
  syncRide();
  hint.style.opacity=0;
};
const note=$('#boundary-note'),heading=note.querySelector('strong'),detail=note.querySelector('p');
const metres=note.querySelector('span');
let iceUntil=0;
function boundaryNotice(distance,now,found) {
  const state=now<iceUntil?'ice':distance<=warningDistance?'near':found?'find':'';
  if(state!==(note.dataset.state||'')) {
    if(!state || state==='find') {
      if(state) note.dataset.state=state;
      else delete note.dataset.state;
      heading.textContent=detail.textContent=metres.textContent='';
      return;
    }
    note.dataset.state=state;
    heading.textContent=t(state==='ice'?'Back on shore':'Survey limit');
    detail.textContent=t(state==='ice'?'Lake ice has closed the crossing. Your boat is back at its berth.':
      'Turn back or follow the edge of the surveyed country.');
    metres.textContent='';
  }
  // Only announce the change of state, not each metre travelled.
  if(state==='near') {
    const label=Math.ceil(distance)+' m';
    if(metres.textContent!==label) metres.textContent=label;
  }
}
// Cover the open map before moving the camera. The outgoing scene may
// still be queued on the GPU, so the render loop starts the reveal.
async function depart(move) {
  if(crossingMap) return;
  if(settings.reducedMotion || reducedMotion.matches || !mapFade?.showPopover) return move();
  crossingMap=true;
  try {
    mapFade.hidden=false;
    mapFade.showPopover();
    await mapFade.animate({opacity:[0,1]},{duration:170,easing:'ease-in-out'}).finished;
    move();
    if(!mapFade.matches(':popover-open')) return;
    await new Promise(resolve=>{viewReady=resolve;});
    await mapFade.animate({opacity:[1,0]},{duration:340,easing:'ease-out'}).finished;
  } finally {
    mapFade.hidePopover();
    mapFade.hidden=true;
    crossingMap=false;
  }
}

function go(i) {
  modes.close();
  document.dispatchEvent(new Event('endjourney'));
  iceUntil=0;
  resetInput();
  camera.railRise=0;
  camera.gallery=false;
  camera.belfry=false;
  camera.loft=false;
  camera.stair=null;
  camera.service=null; camera.serviceRise=0;
  camera.inCastle=false; camera.castleLevel=0;
  camera.inSee=false; camera.seeLevel=0; camera.seeRise=0;
  camera.inPalace=false;
  camera.palaceRise=0;
  camera.courtRise=0;
  camera.inChurch=false;
  camera.parish=null;
  // A map jump ends an excursion and returns the borrowed skiff to its berth.
  for(const b of camera.boats) if(!b.home) Object.assign(b,createBoat(b.inside));
  camera.boat=null;
  const room=typeof i==='object' && i.inPalace;
  const v=typeof i==='object'?i:views[i];
  if(onIsland(v.x,v.z)) moorAtIsland(camera.boats[0]);
  else if(v.slug==='woodland-landing') moorAtWoodland(camera.boats[0]);
  else if(v.slug===seePier.slug) moorAtSeehaus(camera.boats[0]);
  survey=!!v.y;
  camera.agl=v.agl;
  camera.aerial=survey;
  camera.slug=v.slug;
  motion={};
  camera.water='';
  if(room) {
    const {x,z,yaw,pitch,palaceRise,label}=v;
    Object.assign(camera,{x,z,yaw,pitch,palaceRise,label,inPalace:true,gallery:label==='Library gallery'});
  } else Object.assign(camera,v);
  updateDoor(true);
  camera.y=v.courtRise?palaceFloor+.055+v.courtRise+eyeHeight(false):room?palaceFloor+v.palaceRise+eyeHeight(false):v.y ?? (railHeight(camera)??ground(v.x,v.z))+eyeHeight(camera.mounted);
  $('#location span').textContent=t(v.label);
  updateBoatAction();
  canvas.focus({preventScroll:true});
}
function updateDoor(refresh=false, arrival=null) {
  const {x,z}=camera;
  const garden=!survey && glassRoom(x,z);
  const railway=z<-12650 && (!!camera.railRise||stationBlocked(x,z,true));
  const promenade=!!camera.courtRise || esplanadeFloor(x,z)!==undefined || loggiaHeight(x,z)!==undefined ||
    (Math.abs(x)<6.45 && z>=westTop && z<westFoot);
  const footOnly=promenade||nahujOnFoot(x,z)||workingRoom(x,z)===true||inOffice(x,z)||(Math.abs(z-CASTLE.z)<1.7 && x>CASTLE.x+4 && x<CASTLE.x+7.4)||railway||palaceOnFoot(x,z)||seeOnFoot(x,z)||serviceOnFoot(x,z)||churchOnFoot(x,z)||!!garden||atGardenDoor(x,z)||onIsland(x,z)||woodlandDeck(x,z)!==null||seeDeck(x,z)!==null||seeArcadeRoof(x,z)||atShedDoor(x,z)||shedFloor(x,z)!==null;
  // Capture once, before dismounting resets the gallop. Connected rooms,
  // stairs and a skiff trip from the boathouse belong to the same visit.
  const visiting=!survey && !!(indoors() || footOnly || camera.boat);
  if(visiting!==!!outside) {
    if(visiting) {
      outside=pads.validPaces(arrival) && typeof arrival.riding==='boolean'
        ? arrival : {riding,...pads.paces()};
      riding=false;
    } else {
      riding=outside.riding;
      pads.restorePaces(outside);
      outside=null;
    }
    motion={pace:0,phase:0,depth:0};
    camera.wake=camera.stride=camera.pace=0;
    refresh=true;
  }
  if(refresh) syncRide();
  const steps=!indoors()&&!survey&&(footOnly||funeralSteps(x,z)||onSteps(camera.x,camera.z));
  if(steps!==camera.footOnly) {
    camera.footOnly=steps;
    if(ride && !survey && !indoors() && !camera.boat && !camera.water) {
      ride.disabled=steps;
      ride.title=t(railway?'Return to the forecourt to ride':garden?'Step outside to ride':footOnly?'Return to the park to ride':steps?'Step down to the churchyard to ride':riding?'Dismount (R)':'Ride a horse (R)');
    }
  }
  bellButton.hidden=!camera.belfry || !!camera.stair;
  if(!door) return;
  const site=churchDoor(camera,survey);
  if(!site?.upper) {
    if(!door.hidden) door.hidden=true;
    return;
  }
  const key=doorKey(site);
  const label=t(camera.parish===site.upper?'Descend to the '+site.name:'Return to the chapel');
  if(!door.hidden && door.querySelector('span').textContent===label) return;
  door.setAttribute('aria-keyshortcuts',key);
  door.querySelector('kbd').textContent=key;
  door.querySelector('span').textContent=label;
  door.hidden=false;
}
function doorKey(site) {
  return site?.upper && camera.parish===site.upper?'E':indoors()?'X':'E';
}
function useDoor() {
  const site=churchDoor(camera,survey);
  if(site?.upper) passDoor(site);
}
function passDoor(site) {
  resetInput();
  motion={};
  Object.assign(camera,site.service?crossService(camera,site):site.see?crossSee(camera,site):site.palace?crossPalace(!camera.inPalace,site):crossThreshold(site.upper?camera.parish===site.upper:!camera.inChurch,site),{water:'',wake:0});
  updateDoor(true);
  camera.y=eyeHeight(camera.mounted)+(camera.service?serviceBase(camera.service,terrain):camera.inSee?seeHeight(camera.seeLevel):camera.inPalace?palaceFloor:camera.inChurch?churchFloor(camera.parish,camera.x,camera.z,terrain):ground(camera.x,camera.z));
  canvas.focus({preventScroll:true});
}
if(door) door.onclick=useDoor;
function mooredBoat() {
  if(survey || indoors() || camera.boat) return null;
  return camera.boats.find(b=>boardingDock(b,camera.x,camera.z));
}
function updateBoatAction() {
  if(!boatAction) return;
  const dock=camera.boat && nearDock(camera.boat);
  const boat=mooredBoat(),frozen=clock?.weather.frozen;
  const title=dock?t('Go ashore')+' · '+t(dock.label):!boat?'':t(!frozen?'Board boat':
    boat.home?'Lake ice · Rowing closed':'Return to shore');
  if(boatAction.dataset.action===title) return;
  boatAction.dataset.action=title;
  boatAction.hidden=!title;
  boatAction.disabled=!!(boat?.home && frozen);
  if(!title) return;
  const key=dock?'X':'E';
  if(boatAction.disabled) boatAction.removeAttribute('aria-keyshortcuts');
  else boatAction.setAttribute('aria-keyshortcuts',key);
  boatAction.querySelector('kbd').textContent=key;
  boatAction.querySelector('span').textContent=title;
}
function seatedView(b) {
  // Keep the eye behind the rowlocks even when looking abeam.
  camera.x=b.x-1.22*Math.sin(b.yaw);
  camera.z=b.z+1.22*Math.cos(b.yaw);
  camera.y=1.19;
}
function useBoat(automatic=false) {
  const b=camera.boat || mooredBoat();
  if(!b) return;
  const frozen=clock.weather.frozen;
  if(camera.boat || (frozen && !b.home)) {
    // A freeze returns an occupied boat immediately. Visitors already
    // ashore at any stage can choose the same transfer at the pier.
    const dock=frozen?returnBoat(b):leaveBoat(b);
    if(!dock) return;
    camera.boat=null;
    if(frozen) {
      iceUntil=performance.now()+6000;
      $('#location span').textContent=t(dock.label);
    }
    const {x,z}=dock;
    Object.assign(camera,{x,z,yaw:dock.label==='Island' || dock.slug==='woodland-landing' || dock.slug===seePier.slug?Math.PI:0,pitch:-.12});
  } else {
    if(!boardBoat(b,frozen)) return;
    // Visitors can walk back from the cove and take the other skiff.
    // Keep one excursion active, as in the tour save and map jump.
    for(const other of camera.boats) if(other!==b && !other.home) returnBoat(other);
    camera.boat=b;
    camera.yaw=b.yaw;
    camera.pitch=-.21;
    seatedView(b);
  }
  resetInput();
  motion={};
  Object.assign(camera,{water:'',wake:0,pace:0,stride:0});
  hint.style.opacity=0;
  updateDoor(true);
  if(!camera.boat) camera.y=ground(camera.x,camera.z)+eyeHeight(camera.mounted);
  updateBoatAction();
  if(!automatic) canvas.focus({preventScroll:true});
}
if(boatAction) boatAction.onclick=()=>useBoat();
function resetInput() {
  stick.reset();
  flight.reset(); keys.clear(); drag=null; turned=false; pads.clear(); pads.setShift(false);
}
function help() {
  resetInput();
  if(dialog.open) dialog.close(); else dialog.showModal();
}
function fullscreen() {
  if(document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(()=>{});
}
if(!document.fullscreenEnabled) $('#fullscreen').remove();
else $('#fullscreen').onclick=fullscreen;
$('#help').onclick=help;
window.addEventListener('blur',resetInput);
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey) return;
  if(scope.active || outings.open()) return;
  if(crossingMap) {e.preventDefault();return;}
  if(journal.open) {
    if(e.code==='KeyJ' && !e.repeat) journal.close();
    return;
  }
  if(e.code==='KeyJ' && !e.repeat && !settingsDialog.open && !dialog.open && e.target.tagName!=='INPUT') {
    book.click();
    return;
  }
  if(dialog.open) {
    if(e.code==='KeyH' && !e.repeat) help();
    return;
  }
  if(settingsDialog.open) {
    if(e.code==='KeyT' && !e.repeat && settingsDialog.dataset.section==='time') settingsDialog.close();
    if(e.code==='Comma' && !e.repeat) settingsDialog.close();
    return;
  }
  const shortcut=/^[0-9]$/.test(e.key) ? (Number(e.key)+9)%10 : -1;
  if(plan.open) {
    if(e.target.tagName==='INPUT') return;
    if(!e.repeat && !$('#route-pace').hidden && !plan.classList.contains('chosen')) {
      if(e.code==='KeyU') {journey.toggleAuto();return;}
      if(e.code==='KeyK') {journey.pause();return;}
    }
    if(e.code==='KeyM' && !document.body.classList.contains('browse')) plan.close();
    if(shortcut>=0 || e.code==='KeyV') updateMap.visit(shortcut>=0?shortcut:well);
    return;
  }
  if(e.code==='KeyG' && !e.repeat) {modes.toggle();return;}
  if(e.code==='Escape' && (modes.open() || coach.choosing())) {
    modes.close(true);coach.cancel();return;
  }
  if(modes.open() && e.code!=='Space' && e.code!=='Enter' && e.code!=='Tab' && !e.code.startsWith('Shift')) modes.close();
  if(e.code==='KeyH' && !e.repeat) {help();return;}
  if(e.code==='Space' && e.target.tagName==='BUTTON') return;
  if(e.code.startsWith('Arrow')||e.code==='Space') e.preventDefault();
  if(e.repeat) return;
  if(e.code==='Comma') {settingsButton.click();return;}
  if(e.code==='BracketLeft' || e.code==='BracketRight') {
    const delta=e.code==='BracketLeft'?-1:1;
    if(camera.carriage) coach.changePace(delta);
    else pads.changeFootPace(delta);
    return;
  }
  if(e.code==='KeyU') {journey.toggleAuto();return;}
  if(e.code==='KeyK') {journey.pause();return;}
  if(e.code==='KeyL') {pads.recentre();return;}
  if(e.code==='KeyO' && !survey && !$('#panorama').hidden) {scope.panorama();return;}
  if(e.code==='KeyE' && !survey && !$('#use-telescope').hidden) {
    scope.enter();
    return;
  }
  keys.add(e.code);
  if(e.code==='ShiftLeft'||e.code==='ShiftRight') pads.setShift(true,e.timeStamp);
  if(shortcut>=0) go(shortcut);
  if(e.code==='KeyV') go(well);
  if(e.code==='KeyF' && document.fullscreenEnabled) fullscreen();
  if(e.code==='KeyM') $('#navigate').click();
  if(e.code==='KeyE' || e.code==='KeyX') {
    if(camera.boat || mooredBoat()) {
      if(e.code===(camera.boat?'KeyX':'KeyE')) useBoat();
    } else if(!door.hidden && e.code==='Key'+doorKey(churchDoor(camera,survey))) useDoor();
    else if(e.code==='KeyE' && !survey) journey.interact();
  }
  if(e.code==='KeyB' && !bellButton.hidden) bellButton.click();
  if(e.code==='KeyR') ride?.click();
  if(e.code==='KeyP') changeSetting('thirdPerson',!settings.thirdPerson);
  if(e.code==='KeyC') changeSetting('pads',!settings.pads);
  if(e.code==='Space') {pads.clear();document.body.classList.toggle('hide');}
  if(e.code==='Escape') document.body.classList.remove('hide');
});
window.addEventListener('keyup',e=>{
  keys.delete(e.code);
  if(!keys.has('ShiftLeft')&&!keys.has('ShiftRight')) pads.setShift(false);
});

canvas.onpointerdown=e=>{
  if(drag) return;
  canvas.setPointerCapture(e.pointerId);
  // Touch navigation turns towards the swipe. Retain grab-and-drag for
  // a mouse (including on hybrid devices) and for the classic twin pads.
  const swipe=e.pointerType==='touch' && document.body.classList.contains('mobile-nav');
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,scale:swipe ? .0068 : -.0046};
};
canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId) return;
  const scale=drag.scale*settings.sensitivity/100;
  if(e.clientX!==drag.x) turned=true;
  camera.yaw+=(e.clientX-drag.x)*scale;
  camera.pitch=clamp(camera.pitch-(e.clientY-drag.y)*scale,survey?-Math.PI/2:-1.48,1.4);
  drag.x=e.clientX; drag.y=e.clientY;
  hint.style.opacity=0;
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(drag?.id===e.pointerId) drag=null;
};
document.addEventListener('visibilitychange',()=>{if(document.hidden) resetInput();});
matchMedia('(orientation: landscape)').addEventListener('change',resetInput);
const pressed=(...list)=>Number(list.some(k=>keys.has(k)));
// Limit acceleration at thresholds, tight bends and final approaches.
// Each accelerated step still uses the normal collision and steering solver.
function groundRate(dt) {
  const route=camera.mapRoute;
  if(!route || indoors() || camera.stair || camera.water || !(route.rate>1)) return 1;
  if(camera.mounted) return ridingRate(camera,route,dt);
  const [,b,c]=route.points;
  if(!b) return 1;
  const dx=b[0]-camera.x,dz=b[1]-camera.z,d=Math.hypot(dx,dz);
  if(!c && d<12) return 1;
  if(c && d<12) {
    const x=c[0]-b[0],z=c[1]-b[1];
    if(x*dx+z*dz<.92*d*Math.hypot(x,z)) return 1;
  }
  return Math.max(1,Math.min(8,Math.floor(route.rate)));
}
function step(dt,still) {
  motion.actualSpeed=0;
  flight.update(survey && !journal.open && !modes.open() && !dialog.open && !plan.open &&
    !settingsDialog.open && !crossingMap && !document.hidden);
  if(journal.open || modes.open() || outings.open()) return;
  if(camera.stair) {
    if(!dialog.open && !plan.open && !settingsDialog.open && !camera.mapRoute?.paused) {
      const walk=camera.stair.castle?walkCastleStair:camera.stair.tower?walkTower:camera.stair.chapel?walkLoftStair:walkStair;
      walk(camera,dt,eyeHeight(false),still);
      if(!camera.stair) {
        resetInput();
        updateDoor();
      }
    }
    return;
  }
  const pad=pads.read(dt);
  const turn=pad.turn+pressed('ArrowRight')-pressed('ArrowLeft');
  const look=dt*settings.sensitivity/100;
  camera.pitch=clamp(camera.pitch+pad.tilt*look*1.10,survey?-Math.PI/2:-1.48,1.4);
  if(turn || pad.tilt) hint.style.opacity=0;
  camera.yaw+=(camera.boat?pad.turn:turn)*look*1.49;
  let f=pad.y+pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown');
  let r=pad.x+pressed('KeyD')-pressed('KeyA');
  if(f||r) hint.style.opacity=0;
  if(camera.mapRoute?.auto && (camera.boat || camera.carriage)) camera.mapRoute.auto=false;
  if(coach.step(dt,still,survey||indoors()||camera.boat,dialog.open||plan.open||settingsDialog.open,camera.carriage ? clock.weather : null,clamp(f,-1,1))) return;
  if(camera.boat) {
    const b=camera.boat, heading=b.yaw;
    const steer=r+pressed('ArrowRight')-pressed('ArrowLeft');
    if(!dialog.open && !plan.open && !settingsDialog.open) stepBoat(b,dt,f,steer);
    camera.yaw+=b.yaw-heading;
    seatedView(b);
    updateBoatAction();
    turned=false;
    return;
  }
  const wasInPalace=camera.inPalace, wasInSee=camera.inSee, wasService=camera.service, wasParish=camera.parish;
  const paused=dialog.open || plan.open || settingsDialog.open || crossingMap || document.hidden;
  const route=camera.mapRoute;
  const held=paused || route?.paused;
  // Ignore a resting thumb. Pressing forward takes over the throttle while
  // lateral movement deliberately leaves the line. Looking never steers it.
  const manual=Math.hypot(f,r)>.14;
  const guided=route && !held && !survey && route.points.length>1 &&
    ((route.auto && !manual) || (f>.14 && Math.abs(r)<.30*f));
  if(touch && settings.swipeLook && !still && !held && !survey && !camera.mounted &&
     !route && f===pad.y && r===pad.x) {
    [r,f]=stick.sample(r,f,dt,indoors(),!door.hidden || camera.gallery || camera.belfry || camera.loft);
  } else stick.reset();
  if(route) route.following=!!guided;
  if(route && !held && (manual || survey)) route.auto=false;
  if(route && manual && !guided && !held) route.heading=undefined;
  const offset=guided?camera.yaw-(route.heading??camera.yaw):0;
  if(guided) camera.yaw-=offset;
  const rate=guided?groundRate(dt):1;
  if(route) route.effectiveRate=rate;
  const count=Math.ceil(rate),stepTime=dt*rate/count;
  const options={footPace:pad.footPace,walking:pad.walking,quick:pad.quick,galloping:pad.galloping,
    touch,survey,mounted:camera.mounted,still,followRoads:!guided && settings.followRoads,turn:turn || turned};
  for(let i=0;i<count;i++) {
    const remaining=guided?routeStep(camera,stepTime,false,false,true):0;
    options.f=guided?(remaining?(route.auto?1:f):0):held || (route && !manual)?0:f;
    options.r=guided || held || (route && !manual)?0:r;
    options.maxStep=remaining || Infinity;
    if(guided && camera.mounted) options.cornerSpeed=route.cornerSpeed;
    travel(camera,stepTime,options,motion);
    if(camera.stair || !!camera.inPalace!==!!wasInPalace || camera.inSee!==wasInSee || camera.service!==wasService || camera.parish!==wasParish || route?.points.length<2) break;
  }
  if(guided) {
    route.heading=camera.yaw;
    camera.yaw+=offset;
  }
  if(route?.via==='dismount' && route.points.length===1 && camera.mounted && !held) ride.click();
  turned=false;
  updateDoor(camera.inPalace!==wasInPalace || camera.inSee!==wasInSee || camera.service!==wasService || camera.parish!==wasParish);
  updateBoatAction();
  const water=motion.tooDeep?'deep':motion.wading?'ford':'';
  if(camera.water!==water) {
    camera.water=water;
    // Preserve the dismount and deep-water notices even with hints off.
    $('#ride-help').hidden=!settings.hints && !water;
    pads.setWater(water);
    if(ride && !survey) {
      ride.disabled=motion.wading;
      ride.title=t(motion.wading?'Return to dry ground to dismount':riding?'Dismount (R)':'Ride a horse (R)');
    }
  }
  camera.wake=still?0:Math.min(1,motion.depth*6)*Math.min(1,motion.pace*3);
  camera.stride=motion.phase;
  camera.pace=motion.pace;
}

// Survey metres east and south, then the direction of the view.
// Use the same surveyed landing as the indoor directory for deep links.
const addedViews=Object.fromEntries([false,true].flatMap(upper=>
  extensionLabels(upper).map(([e,s,,title])=>[
    title.toLowerCase().replaceAll('’','').replaceAll(' ','-'),
    [e,s,e>0?Math.PI:0,-.12,upper]
  ])));
const palaceViews={
  'chapel-interior':[-44,95,0,-.06,false],
  'sacristy':[-33,95,Math.PI,-.1,false],
  'chaplains-rooms':[-41,106,0,-.1,false],
  ...Object.fromEntries([false,true].flatMap(upper=>e2Plan(upper).labels
    .filter(r=>r[3]!=='Pavilion stair hall')
    .map(([e,x,,name])=>['pavilion-'+name.toLowerCase().replaceAll('’','').replaceAll(' ','-'),[e,x,Math.PI,-.12,upper]]))),
  'north-loggia':[-53,-101,Math.PI,-.19,true],
  'south-loggia':[-53,101,Math.PI,-.19,true],
  ...addedViews,
  'picture-gallery':[-5.37,-29.5,-1.47,.025,true],
  'muniment-gallery':[-5.37,-29.5,-1.47,-.05],
  'music-room':[-3.38,38.64,-1.78,-.08,true],
  'billiard-room':[-3.1,29.2,2.02,-.15],
  'saloon-lake':[-10.94,0,Math.PI,-.06,true],
  'main-passage':[.04,1.92,1.55,.064,true],
  'state-arms':armsView,
  'state-landing':[5.595,-12.25,-Math.PI/2,-.18,true],
  'tapestry':[7.62,7.3,1.53,.155,true],
  'anteroom':[2.06,7.84,.015,-.04,true],
  'retiring-room':[10.05,7.31,-.47,-.39,true],
  'upper-hall':[5.55,-5.04,1.22,.075,true],
  ...northViews,
  ...cellarViews,
  ...secondFloorViews,
  'dormer':[-7.74,21.14,Math.PI,-.091,atticRise],
  'south-service':[3.54,52.66,-1.8,-.24],
  'south-wing':[2.67,15.24,-.54,-.14],
  'count-study':[-7.07,50.54,-2.61,-.24],
  'count-bedroom':[-8.14,55.3,-1.98,-.24],
  'count-dressing':[-5.47,55.51,1.21,-.25],
  'count-cabinet':[-5.15,51.8,-1.31,-.18],
  'count-toilette':[-9.38,55.76,.57,-.25],
  'countess-dressing':[-3.44,56.25,-.83,-.32,true],
  'countess-boudoir':[-9.05,51.12,-1.96,-.28,true],
  'countess-clock':[-3.12,11.87,-.16,-.27,true],
  'wladyslaw-glasses':[18.04,-58.39,1.49,-.48,true],
  'wladyslaw-bedroom':[29.82,-57.93,-1.71,-.19,true],
  'jozef-dispatch':[-5.02,-60.12,1.75,-.4,true],
  'great-dining-room':[7.98,10.94,2.07,-.095,true],
  'countess':[-6.27,10.88,.89,-.095,true],
  'morning-room':[-6.54,19.93,-.36,-.24,true],
  'countess-bedroom':[-6.35,26.74,-.88,-.09,true],
  'former-room':[25.12,53.13,-1.19,-.11,true],
  'schoolroom':[32.43,59.16,-2.97,-.12,true],
  'great-saloon':[-6.2,-8.44,1.62,.087,true],
  'entrance-hall':[9.75,0,Math.PI,.053],
  'cloakroom':[2.29,7.83,.09,-.08],
  'garden-hall':[-2.96,0,2.3,.042],
  'blue-room':[-6.3,10.69,1.019,-.14],
  'small-dining-room':[-6.11,18.72,1.226,-.13],
  'waiting-room':[7.71,21.92,1.93,-.12],
  'table-linen':[12.4,53.31,-.91,-.08]
};

const diagnosticKey='sarnow-last-graphics-error';
function recordGraphicsError(message) {
  try {sessionStorage.setItem(diagnosticKey,message.slice(0,500));} catch {}
}
function graphicsStatus(mode,full,classic) {
  if(classic) {
    const lock=$('#settings input[name=lockResolution]');
    if(lock?.parentElement) lock.parentElement.hidden=true;
  }
  const retry=$('#retry-graphics');
  if(!full && retry) {
    const url=new URL(location.href);
    url.searchParams.set('graphics','classic');
    url.searchParams.delete('surface');
    url.searchParams.delete('fallback');
    url.searchParams.set('resume','1');
    retry.href=url.href;
    retry.hidden=false;
    const notice=$('#graphics-notice');
    if(notice && mode!=='Map') {
      notice.textContent=t(mode+' · Retry full graphics');
      notice.href=url.href;
      notice.onclick=event=>{
        if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if(location.href===url.href) location.reload();
        else location.replace(url);
      };
      notice.hidden=false;
    }
  }
  let message='';
  try {message=sessionStorage.getItem(diagnosticKey);} catch {}
  const status=$('#graphics-status');
  if(status) status.textContent=t('Renderer · '+mode)+(message?'\n'+t('Last graphics error')+' · '+message:'');
}

export async function start(reportStage) {
  const overlay=$('#status');
  function progress(text) {
    if(reportStage?.(text)) return;
    const line=overlay?.querySelector('#progress');
    if(line) line.textContent=text.startsWith('Loading the estate · ')?text.replace('Loading the estate',t('Loading the estate')):t(text);
  }
  const recovery=graphicsRecovery(location.href,url=>{
    const target=url.searchParams.get('graphics');
    progress(target==='full' || target==='classic'?'Restoring full graphics…':target==='light'?'Opening with lighter graphics…':
      target==='software'?'Opening the software 3D view…':'Opening the estate map…');
    if(overlay) document.body.append(overlay);
    location.replace(url);
  });
  if(recovery.refreshURL) {
    try {history.replaceState(history.state,'',recovery.refreshURL);} catch {}
  }
  let gl,restoring;
  function recover(error) {
    if(restoring) return restoring;
    recordGraphicsError(error.message);
    if(overlay) document.body.append(overlay);
    progress('Restoring the 3D view…');
    // After allocation, a restored context has no usable scene resources.
    // Allow WebKit to recover first, then rebuild once in a fresh document.
    restoring=(async()=>{
      if(gl?.isContextLost()) await waitForRestore(canvas,gl);
      recovery.recover(error);
      return false;
    })();
    return restoring;
  }
  try {
    if(!recovery.map && !recovery.software) {
      progress('Starting WebGL…');
      gl=await openContext(canvas,recovery,progress);
      if(!gl) recordGraphicsError('The browser could not create a WebGL 2 context.');
    }
    if(gl) recovery.calibrate(gl,navigator,devicePixelRatio);
    if(gl) canvas.addEventListener('webglcontextlost',event=>{
      event.preventDefault();
      try{sessionStorage.setItem('sarnow-losses',1+Number(sessionStorage.getItem('sarnow-losses')||0));}catch{}
      mapFade?.hidePopover?.();
      viewReady?.();
      viewReady=null;
      recover(new GraphicsError(event.statusMessage || 'WebGL lost its graphics context.'));
    },{once:true});
    return await openTour(recovery,gl,progress,recover);
  } catch(error) {
    if(!(error instanceof GraphicsError) && !gl?.isContextLost()) throw error;
    console.warn(error);
    return recover(error);
  }
}

async function openTour(recovery,webgl,progress,recover) {
  const params=new URLSearchParams(location.search);
  const entry=params.get('view');
  riding=params.has('ride');
  const destinations={refractor:'Belweder',panorama:'Belweder','tower-gallery':'Belweder','star-charts':'Belweder',ruins:'Belweder',postern:'Belweder',castle:'Belweder',observatory:'Belweder',zamczysko:'Belweder',telescope:'Belweder','lower-park':'Lower park',belweder:'Belweder',hill:'Belweder',summit:'Belweder',bridleway:'Bridleway',footpath:'Hill footpath',cemetery:'Burial ground',churchyard:'Burial ground',peonies:peonyView.label,kitchen:'Kitchen','kitchen-court':'Kitchen court',annexe:'Servants’ annexe',annex:'Servants’ annexe',wood:'Forest ride',belvedere:'Island Belvedere',island:'Island Belvedere',wolka:'Wólka Sarnowska',zalesie:'Zalesie farm',bereznica:'Bereźnica',upper:'Upper village',east:'Eastern crofts',deer:'Deer park',fields:'Long fields overlook',church:'Latin church',belfry:'Latin church','bell-stair':'Latin church','church-lane':'Latin church',cerkiew:'Cerkiew',fountain:'Parterre',garden:'Parterre','west-front':'Parterre',orangery:'Orangery',orangerie:'Orangery',seehaus:'Lake house','seehaus-garden':'Lake house','seehaus-terrace':'Lake house','seehaus-interior':'Lake house',boathouse:'Boathouse',landing:'Landing',boats:'Landing',seehalle:'Seehalle',pavilion:'Seehalle',stables:'Stable yard',granary:'Granary',orchard:'Orchard fork',folwark:'Home farm',farm:'Home farm',terrace:'Terrace','terrace-door':'Terrace',court:'Court','court-door':'Court',chapel:'Chapel','chapel-interior':'Chapel',sacristy:'Chapel',roses:'Rose garden',village:'Well',mill:'Lower mill',gate:'Main park gate',bridge:'Park bridge',survey:'Village survey'};
  destinations.gazebo=destinations['summer-house']='South summer house';
  destinations.grotto='Marian grotto';
  destinations['ice-house']='Ice-house';
  destinations.obelisk=destinations.carpathians=destinations.sunrise='Belweder';
  for(const name of Object.keys(hillStops)) destinations[name]='Belweder';
  destinations.moonlight=destinations.sunset='Landing';
  destinations['apple-trees']=destinations['family-orchard']='Family orchard';
  destinations['home-farm']='Home farm';
  destinations['seehaus-oval']='Lake house';
  if(Object.hasOwn(seeViews,entry)) destinations[entry]='Lake house';
  const serviceViews={
    'annexe-yard':[231,-176,Math.PI,.31],
    'estate-office':[-45,-540,Math.PI,.045],
    'cart-shed':[221.5,-302.8,-Math.PI/2,.08]
  };
  if(Object.hasOwn(serviceViews,entry)) destinations[entry]=entry==='estate-office'?'Estate administration':entry==='annexe-yard'?'Servants’ annexe':'Stable yard';
  destinations['rose-walk']='Terrace';
  destinations['old-roses']='Rose garden';
  destinations.stag=destinations.fountain='Stag fountain';
  destinations.meadows='Water meadows';
  const millViews={'mill-interior':[0,1.06,3.64,-2.77,-.12],'mill-gears':[1,-1.21,8.02,Math.PI,.022],'mill-stones':[2,-1.32,7.59,Math.PI,-.1]};
  if(entry==='millrace'||Object.hasOwn(millViews,entry)) destinations[entry]='Lower mill';
  Object.assign(destinations,{cottages:'Well',swans:'Landing',shore:'Landing',ducks:'Landing',inn:'Inn','inn-interior':'Inn','inn-kitchen':'Inn',crypt:'Chapel','funerary-chapel':funeral.label,'funerary-interior':funeral.label,'family-vault':funeral.label});
  if(entry==='garden-yard') destinations[entry]='Orangery';
  const garden=gardenViews.find(v=>v.slug===entry) ||
    (entry==='orangery-interior' || entry==='orangerie-interior' ? gardenViews[0] : null);
  const yard=yardPlans.get(entry==='stables-interior'?'stable':entry?.replace(/-interior$/,''));
  const place=entry==='halpern-study'?'halpern':entry?.replace(/-interior$/,'');
  const premises=villageRooms.get(({schoolhouse:'school',halperns:'halpern',surgery:'halpern','village-forge':'smith'})[place]??place);
  const visit=nahujVisit(entry);
  if(visit){
    const {street,...pose}=visit;
    go({...views.find(v=>v.slug===street),...pose});
  } else if(premises) {
    go(views.findIndex(v=>premises.id==='smith'?v.label==='Forge':v.slug===premises.id));
    if(entry.endsWith('-interior') || entry==='surgery' || entry==='halpern-study') {
      passDoor(premises.doors[0]);
      const [u,v,turn,pitch]=entry==='halpern-study'?[-3.44,-2.21,0,-.15]:premises.look,[x,z]=premises.world(u,v);
      Object.assign(camera,{x,z,yaw:premises.a+turn,pitch});
      updateDoor();
    }
  } else if(['hryniuk','hryniuks','hryniuk-interior','hryniuks-interior'].includes(entry)) {
    go(views.findIndex(v=>v.slug==='hryniuk'));
    if(entry.endsWith('-interior')) {
      passDoor(serviceDoors.find(d=>d.service==='cottage1'&&d.dx===-1));
      Object.assign(camera,{x:yardPlans.get('cottage1').x-3.55,z:yardPlans.get('cottage1').z-.4,yaw:1.42,pitch:-.205});
      updateDoor();
    }
  } else if(yard && entry!=='granary') {
    go(views.findIndex(v=>v.label===(yard.kind?'Home farm':'Stable yard')));
    passDoor(serviceDoors.find(site=>site.service===yard.id));
    if(yardViews.has(yard.id)) {
      const [a,b,yaw,pitch]=yardViews.get(yard.id);
      Object.assign(camera,{x:yard.x+a,z:yard.z+b,yaw,pitch});
      updateDoor();
    }
  } else if(entry==='roof-walk'){
    go({x:-30,z:(lakeWalk.back+lakeWalk.front)/2,yaw:2.85,pitch:-.23,courtRise:lakeWalk.height,label:'Roof walk'});
  } else if(garden) go(views.indexOf(garden));
  else go(Math.max(0,views.findIndex(v=>v.label===destinations[entry] || (entry && v.slug===entry))));
  if(Object.hasOwn(palaceViews,entry) || ['palace','first-floor','library','map-room','state-stair'].includes(entry)) {
    passDoor(thresholds.find(site=>site.court));
    if(Object.hasOwn(palaceViews,entry)) {
      const [e,x,yaw,pitch,floor=0]=palaceViews[entry];
      const palaceRise=floor===true?storey:floor;
      Object.assign(camera,{x,z:-11-e,yaw,pitch,palaceRise,y:palaceFloor+palaceRise+eyeHeight(false)});
    }
    if(entry==='library') Object.assign(camera,{x:-11.44,z:-5.01,yaw:-1.19,pitch:.44});
    if(entry==='map-room') Object.assign(camera,{x:-21.96,z:-5.26,yaw:-.97,pitch:-.14});
    if(entry==='state-stair') Object.assign(camera,{x:-10.82,z:-16.595,yaw:-Math.PI/2,pitch:.27});
    if(entry==='first-floor') Object.assign(camera,{palaceRise:storey,y:palaceFloor+storey+eyeHeight(false)});
  }
  if(entry==='kitchen'||entry==='annexe'||entry==='annex') {
    passDoor(serviceDoors.find(d=>d.service===(entry==='kitchen'?'kitchen':'annexe')));
    if(entry==='kitchen') Object.assign(camera,{x:98.15,z:-36.2,yaw:2.61,pitch:-.14});
  }
  if(entry==='carpathians') Object.assign(camera,bearing(4));
  if(Object.hasOwn(hillStops,entry)) {
    surveyProspects(terrain);
    const stop=hillStops[entry];
    Object.assign(camera,stop,{y:ground(stop.x,stop.z)+eyeHeight(camera.mounted)});
  }
  if(entry==='apple-trees') {
    const x=120.1,z=-187.87;
    Object.assign(camera,{x,z,y:ground(x,z)+eyeHeight(camera.mounted),yaw:.49,pitch:.311});
  }
  if(entry==='obelisk') {
    const pose=obeliskView();
    Object.assign(camera,pose,{y:ground(pose.x,pose.z)+eyeHeight(camera.mounted)});
  }
  if(entry==='millrace') {
    const x=-459.52,z=234.82;
    Object.assign(camera,{x,z,yaw:.466,pitch:-.293,y:ground(x,z)+eyeHeight(camera.mounted)});
  }
  if(Object.hasOwn(millViews,entry)) {
    passDoor(millDoors[0]);
    const [level,u,v,yaw,pitch]=millViews[entry];
    Object.assign(camera,{x:millX+u,z:millZ+v,yaw,pitch,serviceRise:level*millRise,y:camera.y+level*millRise});
    updateDoor();
  }
  if(entry==='inn-interior' || entry==='inn-kitchen') {
    passDoor(serviceDoors.find(d=>d.label===(entry==='inn-kitchen'?'Inn kitchen':'Inn')));
    if(entry==='inn-interior') camera.yaw-=.87;
  }
  if(entry==='funerary-interior' || entry==='family-vault') passDoor(funeral);
  if(entry==='family-vault') passDoor(vaultHatch);

  if(entry==='ruins' || entry==='postern') {
    const gate=entry==='postern',x=CASTLE.x+(gate?8:-8),z=CASTLE.z+(gate?11.6:9.2);
    Object.assign(camera,{x,z,y:ground(x,z)+eyeHeight(camera.mounted),yaw:gate?Math.PI/2:-1.79,pitch:gate?.06:.12});
  }
  if(entry==='castle' || entry==='zamczysko') {
    const x=CASTLE.x+13,z=CASTLE.z-9;
    Object.assign(camera,{x,z,y:ground(x,z)+eyeHeight(camera.mounted),yaw:Math.atan2(-13,-9),pitch:.51});
  }
  if(entry==='star-charts'||entry==='tower-gallery') {
    const castleLevel=entry==='star-charts'?4:3;
    Object.assign(camera,{x:CASTLE.x-.94,z:CASTLE.z+.32,y:CASTLE.y+towerFloors[castleLevel]+eyeHeight(false),
      inCastle:true,castleLevel,yaw:.39,pitch:-.21});
    updateDoor(true);
  }
  if(entry==='observatory'||entry==='panorama'||entry==='refractor') {
    Object.assign(camera,{x:CASTLE.x-1.38,z:CASTLE.z-.36,y:CASTLE.y+observingFloor+eyeHeight(false),
      inCastle:true,castleLevel:observingLevel,yaw:1.82,pitch:-.12});
    updateDoor(true);
  }
  if(entry==='belfry'||entry==='bell-stair') {
    passDoor(latin);
    if(entry==='belfry') Object.assign(camera,landing(true),{belfry:true,y:terrain(latin.x,latin.z)+deck+eyeHeight(false)});
    else Object.assign(camera,{...landing(false),x:latin.x+.58,yaw:-Math.PI/2,pitch:-.27});
    updateDoor();
  }
  if(Object.hasOwn(parishViews,entry)) {
    const [dx,dz,yaw,pitch]=parishViews[entry],x=latin.x+dx,z=latin.z+dz;
    Object.assign(camera,{x,z,y:ground(x,z)+eyeHeight(camera.mounted),yaw,pitch});
  }
  if(entry==='church-lane') {
    const [[x,z],[a,b]]=latinApproach;
    Object.assign(camera,{x,z,y:ground(x,z)+eyeHeight(camera.mounted),yaw:Math.atan2(a-x,z-b),pitch:.06});
  }
  if(entry==='cottages' || entry==='apothecary') {
    const [x,z,yaw,pitch]=entry==='cottages'?[-540.89,-319.51,-1.375,.11]:[-659.7,-217.8,-1.435,.23];
    Object.assign(camera,{x,z,yaw,pitch,y:ground(x,z)+eyeHeight(camera.mounted)});
    $('#location span').textContent=t(entry==='cottages'?'Village cottages':'Estate dispensary');
  }
  if(entry==='landing' && params.get('weather')==='mist') Object.assign(camera,{yaw:3.7,pitch:-.074});
  if(entry==='shore') {
    const x=-18,z=308;
    Object.assign(camera,{x,z,y:ground(x,z)+eyeHeight(camera.mounted),yaw:3.65,pitch:-.345});
  }
  if(entry==='ducks') Object.assign(camera,{yaw:3.55,pitch:-.16});
  if(entry==='boats') {
    Object.assign(camera,{x:4,z:341.55,yaw:3.96,pitch:-.52});
  }
  // Both starts face the water from firm ground.
  if(entry==='ford' || entry==='shallows') {
    const [x,z,yaw]=entry==='ford'?[-646,-143,Math.PI/2]:[-3,314,Math.PI];
    Object.assign(camera,{x,z,yaw,pitch:-.25,y:ground(x,z)+eyeHeight(camera.mounted)});
  }
  if(entry==='court-steps') {
    const x=-3.85,z=-48.4;
    Object.assign(camera,{x,z,y:ground(x,z)+eyeHeight(false),yaw:Math.atan2(-x,z+25.7),pitch:-.108});
  }
  if(entry==='court-door') {
    // Start just clear of the dismount zone with an unobstructed approach.
    const {x,z}=crossPalace(false,thresholds.find(site=>site.court));
    Object.assign(camera,{x,z,yaw:Math.PI,pitch:camera.mounted?-.29:-.19,y:ground(x,z)+eyeHeight(camera.mounted)});
    updateDoor();
  }
  if(entry==='rose-walk') {
    go({x:roseCentre,z:103,yaw:Math.PI,pitch:-.12,label:'Rose garden'});
  }
  if(entry==='terrace-door') Object.assign(camera,{yaw:0,pitch:.14});
  if(entry==='garden-yard') {
    const x=-214.25,z=-90.5;
    Object.assign(camera,{x,z,y:ground(x,z)+eyeHeight(camera.mounted),yaw:Math.PI-.035,pitch:.117});
  }
  if(entry==='west-front') {
    const x=-1.65,z=32;
    Object.assign(camera,{x,z,y:ground(x,z)+eyeHeight(camera.mounted),yaw:.055,pitch:.193});
  }
  if(entry==='old-roses') {
    const [x,z,yaw,pitch]=[roseCentre-.4,123.5,-1.59,-.303];
    Object.assign(camera,{x,z,y:ground(x,z)+eyeHeight(camera.mounted),yaw,pitch});
  }
  if(entry==='fountain'||entry==='stag'||entry===stagView.slug) {
    const {x,z,yaw,pitch}=stagView;
    Object.assign(camera,{x,z,y:ground(x,z)+eyeHeight(camera.mounted),yaw,pitch});
  }
  if(entry==='seehalle' || entry==='pavilion') {
    const x=camera.x,z=306;
    Object.assign(camera,{x,z,y:ground(x,z)+eyeHeight(camera.mounted),yaw:Math.PI,pitch:-.155});
  }
  // The directory retains the lake view. The arrival link faces the loggia.
  if(entry==='seehaus-interior') passDoor(seeDoors[0]);
  if(Object.hasOwn(seeViews,entry)) {
    passDoor(seeDoors[0]);
    const [e,s,seeLevel,angle,pitch]=seeViews[entry];
    const [x,z]=toHill(s,10.4-e),floor=seeHeight(seeLevel);
    Object.assign(camera,{x,z,y:floor+eyeHeight(false),yaw:house.angle+angle,pitch,
      seeLevel,seeRise:floor-house.floor});
    updateDoor(true);
  }
  if(entry==='seehaus-garden' || entry==='seehaus-terrace') {
    const garden=entry==='seehaus-garden';
    const [x,z]=garden?toHill(0,27):toHill(0,12.8);
    const yaw=house.angle+(garden?0:Math.PI);
    Object.assign(camera,{x,z,y:ground(x,z)+eyeHeight(camera.mounted),yaw,pitch:garden?.077:-.083});
  }
  if(Object.hasOwn(serviceViews,entry)) {
    const [x,z,yaw,pitch]=serviceViews[entry];
    Object.assign(camera,{x,z,y:ground(x,z)+eyeHeight(camera.mounted),yaw,pitch});
  }
  if(entry==='seehaus-oval') {
    const [x,z]=toHill(-14,-17.5);
    Object.assign(camera,{x,z,y:ground(x,z)+eyeHeight(camera.mounted),yaw:house.angle+Math.PI-.68,pitch:.06});
  }
  if(entry==='seehaus') {
    const [x,z]=toHill(0,-22);
    Object.assign(camera,{x,z,y:ground(x,z)+eyeHeight(camera.mounted),yaw:Math.PI+house.angle,pitch:.04});
  }
  const software=!recovery.map && !webgl && canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  if(!webgl) progress(software?"Preparing the grounds…":"Opening the estate map…");
  function* buildScene() {
    yield* parkSteps();
    buildPalace();
    yield 69;
    buildLoggias();
    buildFinials();
    buildE2Exterior();
    buildNests();
    yield 70;
  }
  let renderScale=1;
  const render=webgl?await renderer(canvas,resize,webgl,recovery.light,buildScene,meter,progress,recovery.classic,camera):
    software && softwareRenderer(canvas,software,buildScene,meter);
  if(software) await render.prepareOutside(camera,progress);
  const mode=software?'Software 3D':!webgl?'Map':recovery.light?'WebGL 2 · light':
    recovery.classic?'WebGL 2 · full · classic':'WebGL 2 · full';
  const refreshGraphics=()=>graphicsStatus(mode,webgl && recovery.full,webgl && recovery.classic);
  refreshGraphics();
  for(const button of document.querySelectorAll?.('#render-path button')??[]) {
    const path=button.dataset.path;
    button.setAttribute('aria-pressed',String(path===(params.get('graphics') || savedPath() || 'auto')));
    button.onclick=()=>{
      rememberPath(path);
      const url=new URL(location.href);
      for(const name of ['graphics','surface','fallback']) url.searchParams.delete(name);
      if(path!=='auto') url.searchParams.set('graphics',path);
      url.searchParams.set('resume','1');
      location.replace(url.href);
    };
  }
  document.addEventListener('sarnowlanguage',refreshGraphics);
  if(entry==='peonies') {
    if(!params.has('date') && !params.has('season')) params.set('date','06-07');
    if(!params.has('time')) params.set('time','08:30');
  }
  if(entry==='moonlight') {
    if(!params.has('date') && !params.has('season')) params.set('date','10-03');
    if(!params.has('time')) params.set('time','04:00');
  }
  clock=estateClock(params);
  clock.configure(settings);
  // A browser refresh replays the birthday link, even after switching
  // graphics. The switch itself and Reload model preserve the current walk.
  const birthdayLink=params.has('date') && params.has('time') && birthdayWindow(clock);
  const refresh=performance.getEntriesByType?.('navigation')[0]?.type==='reload';
  const saved=birthdayLink && refresh?undefined:readVisit();
  const restored=resumePosition(saved?.position);
  if(restored) {
    Object.assign(camera,restored);
    riding=saved.position.riding;
    survey=saved.position.survey;
    camera.aerial=survey;
    if(!survey)camera.agl=undefined;
    if(camera.boat) seatedView(camera.boat);
    // Discard any provisional arrival from the original URL.
    outside=null;
    pads.restorePaces(saved.paces);
    updateDoor(true,saved.outside);
    updateBoatAction();
  }
  const collection=openJournal(previousFinds(),resetInput),card=$('#wood-find');
  const showJournal=saved?saved.panel==='journal':params.has('journal');
  let lastFind=null;
  document.addEventListener('sarnowlanguage',()=>{lastFind=undefined;});
  function checkVerge(now) {
    const site=survey?null:nearby(camera.x,camera.z);
    camera.wayside=site;
    const d=site?Math.hypot(site.x-camera.x,site.z-camera.z):Infinity;
    const found=collection.visit(site,d,now);
    if(found===lastFind) return;
    lastFind=found;
    card.hidden=!found;
    if(!found) return;
    card.querySelector('b').textContent=t(site.title);
    card.querySelector('small').textContent=found.count+' '+t('of')+' '+finds.length;
    card.querySelector('div').textContent=t(site.line);
  }
  resumeClock(clock,saved?.clock);
  updatePonds(clock,saved?.clock?.ponds);
  let openingSky=!restored && (entry==='sunrise' || entry==='sunset' || entry==='moonlight');
  if(openingSky) {
    // Hold the chosen sky while the renderer prepares the first frame.
    clock.setHidden(true);
    const dawn=entry==='sunrise',{rise,set}=sunPath(clock.day);
    // Keep the lunar reflection clear of the boarding prompt.
    const moonlit=entry==='moonlight';
    const moon=moonlit && daylight(clock.minutes,clock.day,clock.weather).moon;
    const aim=moon && moon[1]>0 && moon[2]>.52 ? moon : daylight(dawn?rise+11:set-32,clock.day).solar;
    const [x,z]=dawn?[807,-315]:[-5.4,342.2];
    Object.assign(camera,{x,z,y:ground(x,z)+eyeHeight(camera.mounted),
      yaw:Math.atan2(aim[0],-aim[2])+(moonlit ? .227 : 0),pitch:moonlit ? .018 : dawn ? .096 : .079});
  }
  // Frame the lake and the highest crowns on direct birthday visits.
  // Hold the first cue while the terrain and sky are being prepared.
  const birthdayView=!restored && (!entry || entry==='terrace') && birthdayWindow(clock);
  if(birthdayView) {
    // Without a named view the ordinary parterre arrival faces the palace.
    if(!entry) go(views.findIndex(v=>v.label==='Terrace'));
    const following=settings.thirdPerson && !software && !camera.mounted;
    Object.assign(camera,{yaw:Math.PI-.016,pitch:following ? .55 : .205});
    openingSky=true;
    clock.setHidden(true);
  }
  // Start abeam of the pair, wherever their circuit began this visit.
  // On a frozen lake the link stays ashore at the landing.
  if(!restored && entry==='swans' && !clock.weather.frozen && !clock.weather.ice) {
    const boat=camera.boats[0];
    createWaterfowl(walkSeed)(0,camera,clock.minutes,clock.weather,settings.reducedMotion,b=>{
      if(b.kind!=='swan' || b.index!==0) return;
      const x=b.x-8,z=b.z-2;
      if(!boatClear(boat,x,z) || !boardBoat(boat)) return;
      Object.assign(boat,{x,z,yaw:0});
      Object.assign(camera,{boat,yaw:1.74,pitch:-.112});
      seatedView(boat);
      updateDoor(true);
      updateBoatAction();
      $('#location span').textContent=t('Great Lake');
    });
  }
  const snapshot=()=>({
    position:position(camera,riding,survey),paces:pads.paces(),outside,journey:journey.snapshot?.(),
    clock:{...clock.snapshot(),ponds:pondSnapshot()},finds:collection.snapshot(),
    map:updateMap.snapshot(),hidden:document.body.classList.contains('hide'),
    panel:journal.open?'journal':plan.open?'map':dialog.open?'guide':
      settingsDialog.open?(settingsDialog.dataset.section==='time'?'time':'settings'):null,
    weatherPage:settingsDialog.dataset.section==='weather',
    advanced:settingsDialog.dataset.section==='advanced'
  });
  if(!render) {
    updateMap.browse();
    if(recovery.map || recovery.light || recovery.software) {
      const note=$('#map-note'),retry=document.createElement('a');
      function showRetry() {
        const url=new URL(location.href);
        url.searchParams.set('graphics','software');
        retry.href=url.href;
        retry.textContent=t('Open software 3D walk');
        note.replaceChildren(t('3D graphics unavailable.')+' ',retry);
      }
      showRetry();
      document.addEventListener('sarnowlanguage',showRetry);
    }
    updateMap.restore(saved?.map,survey);
    if(showJournal) book.click();
    // The forced map is a fallback, not a panel to reopen over a recovered walk.
    rememberVisit(()=>({...snapshot(),panel:null,map:{...updateMap.snapshot(),open:false}}));
    return;
  }
  updateMap.restore(saved?.map,survey);
  if(restored && !survey) journey.restore?.(saved?.journey);
  if(!restored && !showJournal && !plan.open) outings.arrive(entry);
  const updateTime=timeControls(clock,changeSetting);
  const updateReadings=journeyReadings(ground);
  const angelus=createAngelus(camera),events=estateEvents(clock,angelus);
  const thunder=createThunder(walkSeed);
  function pose(label){
    const indoor={'State staircase':[-10.82,-16.595,-Math.PI/2,.27,0],
      Library:[-11.44,-5.01,-1.19,.44,0]};
    const [e,z,heading,angle]=northViews['jozef-bedroom'];
    indoor['Józef']=[z,-11-e,heading,angle,storey];
    const room=indoor[label],mounted=label==='Forest ride';
    const [x,b,yaw,pitch,rise]=room||[];
    const point=room?{x,z:b,yaw,pitch,y:palaceFloor+rise+eyeHeight(false)}:views.find(v=>v.label===label);
    return {...camera,...point,agl:point.agl,aerial:!!point.aerial,label,y:point.y??ground(point.x,point.z)+eyeHeight(mounted),
      mounted,boat:null,service:null,parish:null,inCastle:false,castleLevel:0,inChurch:false,inPalace:!!room,inSee:false,
      palaceRise:rise||0,scope:false,stair:null,fireworks:null,lightning:null,wake:0};
  }
  const stop=$('#stop-test');
  const tour=webgl ? benchmark(meter,pose,stop,stop,$('#tour-report')):null;
  for(const button of document.querySelectorAll?.('#test-tour button')??[]){
    button.disabled=!tour;
    button.onclick=()=>tour.start(Number(button.dataset.seconds),settings.detail+' · '+mode);
  }
  const visibility=()=>{
    tour?.pause();
    clock.setHidden(openingSky || document.hidden);
    events.resetTimer();
    thunder.resetTimer();
    if(meter.enabled) meter.reset();
  };
  visibility();
  document.addEventListener('visibilitychange',visibility);
  function resize(scale=renderScale) {
    renderScale=scale;
    const ratio=pixelRatio(innerWidth,innerHeight,devicePixelRatio,scale,!!software,recovery.light,!!webgl && recovery.classic,levelOf(camera));
    const w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio);
    if(canvas.width!==w) canvas.width=w;
    if(canvas.height!==h) canvas.height=h;
  }
  resize(); window.addEventListener('resize',()=>resize());
  const veil=$('#wood-veil');
  const softwareDensity=viewDensity();
  let previous=0,red=0,birdTime=0,lastScene=0;
  let sunDay,daylightHours,coveredAt=-Infinity,efficient=false;
  function frame(now) {
    if(recovery.pending || (webgl && webgl.isContextLost())) return;
    const run=tour?.tick(now);
    if(run){
      previous=now;
      try {
        render(run.view,now*.001,false,run.clock.minutes,false,run.clock.weather);
      } catch(error) {
        if(!(error instanceof GraphicsError) && !webgl?.isContextLost()) throw error;
        recover(error);
        return;
      }
      requestAnimationFrame(frame);
      return;
    }
    // The sheet manages its own gestures and paints. Do not poll doors,
    // particles, camera motion or terrain at display rate under an opaque map.
    const covered=plan.open && !openingSky && !crossingMap && !viewReady &&
      (camera.mobile || (plan.offsetWidth>=innerWidth && plan.offsetHeight>=innerHeight));
    if(touch) {
      const limited=pressure(now,covered || document.hidden);
      if(limited!==efficient) document.body.classList.toggle('economy-glass',efficient=limited);
      camera.economy=efficient;
    }
    if(covered && now-coveredAt<160) {
      previous=now;
      requestAnimationFrame(frame);
      return;
    }
    coveredAt=covered?now:-Infinity;
    journey.tick();
    const travelling=camera.carriage || camera.mapRoute;
    const held=travelling && (outings.open() || travelling.paused || modes.open() || journal.open || plan.open ||
      dialog.open || settingsDialog.open || scope.active || crossingMap);
    const rate=held?0:camera.carriage?.rate??(camera.mapRoute && !camera.boat?(camera.mapRoute.effectiveRate??1):undefined);
    const minutes=clock.tick(rate);
    updatePonds(clock);
    if(camera.belfry) bellButton.disabled=bellsSilent(clock.day,minutes);
    if(clock.day!==treeDay || (clock.day===358 && treeHour!==Math.floor(minutes/60))) {
      treeDay=clock.day;
      treeHour=Math.floor(minutes/60);
      setSaloonTree(observances(treeDay,minutes).tree);
    }
    if(sunDay!==clock.day) {
      daylightHours=sunPath(sunDay=clock.day);
      setMarketDay(clock.day,camera);
      setGardenDay(clock.day);
    }
    camera.mapNight=minutes<daylightHours.rise || minutes>daylightHours.set;
    camera.lakeFrozen=clock.weather.frozen;
    if(camera.boat && camera.lakeFrozen) useBoat(true);
    const still=settings.reducedMotion;
    const dt=Math.min(.1,(now-previous)*.001);
    if(covered) {
      previous=now;
      updateTime();
      updateMap(survey);
      requestAnimationFrame(frame);
      return;
    }
    if(!scope.active) {
      step(dt,still);
      scope.update(!survey && !crossingMap);
    }
    trail.update(camera,clock.weather,!survey && !indoors() && !camera.boat && !camera.stair &&
      !camera.gallery && !camera.belfry && !glassRoom(camera.x,camera.z) && (!motion.wading || !!camera.carriage),dt,clock.dateEdits);
    camera.snowMarks=trail;
    const remaining=toEdge(camera.x,camera.z);
    // Keep the eyepiece and flock on one clock, independent of time-lapse.
    if(!still && previous) birdTime+=Math.min(.5,(now-previous)*.001);
    previous=now;
    const view=scope.active?scope.look(dt,still?0:birdTime,minutes,clock.weather):motion.lean?{...camera,pitch:camera.pitch-.035*motion.lean}:camera;
    view.birdTime=still?0:birdTime;
    view.fireworks=events.update(now,view,rate);
    view.lightning=thunder.update(now,view,angelus.audio,clock.seeks,clock.weather.storm,still);
    updateTime();
    updateReadings(now,clock.weather.temp,camera,motion.actualSpeed,indoors()||camera.gallery||camera.stair,clock.minutes);
    // A full-screen map covers the scene. Leave the clock and route
    // running, and resume drawing immediately for a destination transition.
    if(plan.open && !openingSky && !crossingMap && !viewReady &&
       (now-lastScene<120 || (plan.offsetWidth>=innerWidth && plan.offsetHeight>=innerHeight))){
      updateMap(survey);
      requestAnimationFrame(frame);
      return;
    }
    lastScene=now;
    let ready;
    try {
      if(software) {
        const scale=softwareDensity(view,.68,now);
        if(scale!==renderScale) resize(scale);
      }
      const lookAhead=anticipate(camera,dt,still || survey || scope.active || !!drag || settings.thirdPerson || !!held);
      const frame=followJozef(lookAhead?{...view,yaw:view.yaw+lookAhead}:view,dt*(rate||1),settings.thirdPerson && !software && !survey && !scope.active,still);
      ready=render(frame,still?0:now*.001,still,minutes,clock.running,clock.weather);
    } catch(error) {
      if(!(error instanceof GraphicsError) && !webgl?.isContextLost()) throw error;
      recover(error);
      return;
    }
    if(ready && openingSky) {
      // Draw the entry cue immediately, then exclude first-frame preparation from its age.
      if(birthdayView) events.resetTimer();
      openingSky=false;
      requestAnimationFrame(()=>clock.setHidden(document.hidden));
    }
    if(ready && viewReady) {viewReady();viewReady=null;}
    // On a busy GPU the previous forest frame can still be on screen.
    if(!scope.active) {
      checkVerge(now);
      boundaryNotice(remaining,now,lastFind);
      updateMap(survey);
    }
    const opacity=survey?0:.16*warning(remaining);
    if(red!==opacity) {
      red=opacity;
      veil.style.opacity=red;
    }
    requestAnimationFrame(frame);
  }
  frame(performance.now());
  if(saved?.hidden===true) document.body.classList.add('hide');
  const panel=saved?saved.panel:params.has('map')?'map':params.has('settings')?'settings':null;
  if(showJournal) book.click();
  else if(panel==='map' && !plan.open) updateMap.open(params.get('map')||'here');
  else if(panel==='settings') {
    settingsButton.click();
    if(saved?.advanced || (!saved && params.get('settings')==='advanced')) settingsDialog.querySelector('[data-page=advanced]').click();
    else if(saved?.weatherPage || (!saved && params.get('settings')==='weather')) settingsDialog.querySelector('[data-page=weather]').click();
    else if(!saved && params.get('settings')==='time') settingsDialog.querySelector('[data-page=time]').click();
  } else if(panel==='guide') help();
  else if(panel==='time') $('#time-toggle').click();
  if(entry==='refractor' && !saved && !panel && !showJournal) scope.enter();
  if(entry==='panorama' && !panel && !showJournal) scope.panorama(params.get('sight'));
  if(entry==='telescope' && !saved && !panel && !showJournal) scope.enter(params.get('birds'),params.get('sight')==='carpathians');
  rememberVisit(snapshot);
}

// A visitor may still have the pre-loader HTML while this module revalidates.
if(!$('#progress')) {
  requestAnimationFrame(async()=>{
    try {
      if(await start()!==false) $('#status').remove();
    } catch(error) {
      $('#status').textContent='The estate could not open. '+error.message;
    }
  });
}
