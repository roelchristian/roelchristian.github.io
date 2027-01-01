import {southernNames} from './districtCoach.js';
import {medNames} from './medPlan.js';
import {northStationViews} from './northStations.js';
import {districtViews,luzekViews} from './districtVillages.js';
import {planRoute} from './mapRoutes.js';
import {gardenTransfer,gardenTransfers} from './gardenPlaces.js';
import {ground} from './estate.js';
import {boardingPoints as stages,carriagePoint,boardingRadius,coachSpan,lakeSpan,roadLoad,roadSpeed} from './carriage.js';
import {t} from './i18n.js';

const names=['Court','Monastery of St Elijah','Lisznia','Drohobycz outskirts','Drohobycz','Drohobycz station','Inn',...[...districtViews.filter(v=>!luzekViews.includes(v)),...northStationViews].map(v=>v.label),...medNames,...luzekViews.map(v=>v.label),...southernNames];
export const stops=stages.map((s,i)=>({...carriagePoint(s,1),label:names[i],carriageStop:true}));
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function travelSpeed(camera,mode) {
  const {horsePace=0,footPace=1}=camera.travelPaces?.()??{};
  if(mode==='horse') return [5.5,11,16,1.8][horsePace];
  if(mode==='coach') return [1.62,3.92,4.85][camera.carriage?.pace??1];
  return footPace===1 && camera.travelTouch?.()?4.4:[1.35,2.65,5.1,6.6,8.5][footPace];
}

// The route engine deliberately plans only to the next floor change or
// transfer. Count an unfinished leg as an estimate, never as zero distance.
function measure(a,b) {
  const {points,via}=planRoute(a,b);
  if(points.length<2) return {metres:gap(a,b),bearing:gap(a,b)>2};
  let metres=0;
  for(let i=1;i<points.length;i++)
    metres+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);
  if(via) {
    const [x,z]=points.at(-1);
    metres+=gap({x,z},b);
  }
  return {metres,bearing:false};
}

// Straight-line distances are lower bounds. Only run another road search
// when a different stop could actually offer a shorter walk.
function access(p,arrival=false) {
  const order=stops.map((s,i)=>({i,d:gap(s,p)})).sort((a,b)=>a.d-b.d);
  let best;
  for(const {i,d} of order) {
    if(best && d>=best.metres) break;
    if(!arrival && d<boardingRadius && !(p.inCastle||p.inPalace||p.inChurch||p.inSee||p.service||p.footOnly||p.water))
      return {i,metres:0};
    const leg=arrival?measure(stops[i],p):measure(p,stops[i]);
    if(!leg.bearing && (!best || leg.metres<best.metres)) best={i,metres:leg.metres};
    // A failed local approach is common inside buildings. Avoid repeating
    // the same expensive failed search for stops across the district.
    if(!best && d>order[0].d+1200) break;
  }
  return best??{i:order[0].i,metres:order[0].d,bearing:true};
}
export const reachableStop=camera=>access(camera).i;

// Sample once per selection, including wet roads, grades and village limits.
function driveSeconds(camera,start,end) {
  const dir=Math.sign(end-start),weather=camera.travelWeather?.();
  const length=Math.abs(end-start);
  let seconds=0;
  for(let d=0;d<length;d+=80) {
    const span=Math.min(length-d,80);
    seconds+=span/roadSpeed(roadLoad(start+dir*(d+span/2),dir,ground),camera.carriage?.pace??1,weather);
  }
  return seconds;
}
export function itinerary(camera,target,mode,lakeRide=false) {
  if(mode!=='coach') {
    const leg=measure({...camera,mounted:mode==='horse'},target);
    return {...leg,minutes:leg.metres/travelSpeed(camera,mode)/60};
  }
  const first=access(camera),from=first.i;
  // Outbound palace rides stop at the nearest garden entrance. Retain
  // the selected walking destination through dismount and auto-routing.
  const branch=!lakeRide && from===0 && !first.bearing && gardenTransfer(target);
  if(branch){
    const [start,end]=lakeSpan(branch),drive=end-start,approach=first.metres;
    const last=measure(carriagePoint(end,1),target),onward=last.metres;
    const seconds=approach/travelSpeed(camera,camera.mounted?'horse':'foot')+
      driveSeconds(camera,start,end)+onward/travelSpeed(camera,'foot');
    return {from,to:0,lake:branch,approach,drive,onward,metres:drive+approach+onward,
      minutes:seconds/60,bearing:!!(first.bearing||last.bearing)};
  }
  if(lakeRide && from===0){
    const [start,end]=lakeSpan(lakeRide),drive=end-start,approach=first.metres;
    const seconds=approach/travelSpeed(camera,camera.mounted?'horse':'foot')+driveSeconds(camera,start,end);
    return {from,to:0,lake:lakeRide,approach,drive,onward:0,metres:drive+approach,
      minutes:seconds/60,bearing:!!first.bearing};
  }
  const last=access(target,true),to=last.i;
  const [start,end]=coachSpan(from,to);
  const approach=first.metres,onward=last.metres,drive=Math.abs(end-start);
  const seconds=approach/travelSpeed(camera,camera.mounted?'horse':'foot')+
    driveSeconds(camera,start,end)+onward/travelSpeed(camera,'foot');
  return {from,to,approach,onward,drive,metres:approach+drive+onward,minutes:seconds/60,
    bearing:!!(first.bearing||last.bearing)};
}

const language=()=>document.documentElement.lang;
const local=(en,pl,de)=>language()==='pl'?pl:language()==='de'?de:en;
const metres=m=>m<1000?Math.ceil(m)+' m':(m/1000).toLocaleString(language(),{maximumFractionDigits:2})+' km';
const emit=(name,detail)=>document.dispatchEvent(new CustomEvent(name,{detail}));
export function planner(card,camera,close) {
  const own=card.querySelector('#route-to'),auto=card.querySelector('#auto-route'),jump=card.querySelector('#travel-to');
  const nav=own.parentElement;
  const modes=document.createElement('div'),summary=document.createElement('output'),actions=document.createElement('div');
  const begin=document.createElement('button');
  modes.className='plan-modes';
  nav.className='plan-nav';
  nav.setAttribute('role','group');
  const hint=document.createElement('p');
  hint.id='guidance-hint';
  hint.setAttribute('aria-live','polite');
  nav.setAttribute('aria-describedby',hint.id);
  actions.className='plan-actions';
  begin.id='begin-journey';
  actions.append(begin);
  card.querySelector('strong').before(jump);
  nav.before(modes,summary);
  nav.after(hint,actions);
  const buttons={},labels={foot:'On foot',horse:'Horseback',coach:'Carriage'};
  let mode,target,automatic=false,cache,survey,lakeRide;
  for(const key of Object.keys(labels)) {
    const b=buttons[key]=document.createElement('button');
    b.id='plan-'+key;
    b.onclick=()=>{mode=key;render();};
    modes.append(b);
  }
  let pending=0;
  function cancel(){
    cancelAnimationFrame(pending);
    pending=0;
  }
  function render() {
    cancel();
    const leg=cache[mode]??=itinerary(camera,target,mode,lakeRide);
    for(const [key,b] of Object.entries(buttons)) b.setAttribute('aria-pressed',String(key===mode));
    const localTrip=mode==='coach' && !leg.lake && leg.from===leg.to;
    const unavailable=!!camera.boat || survey || leg.bearing;
    const guided=automatic && !unavailable;
    nav.hidden=localTrip||unavailable;
    hint.hidden=localTrip;
    hint.textContent=t(unavailable?'Direction only. Move manually.':guided?
      'Travel hands-free. Steer to take over.':'Hold forward to move. Release to stop.');
    auto.disabled=unavailable;
    own.setAttribute('aria-pressed',String(!guided));
    auto.setAttribute('aria-pressed',String(guided));
    begin.disabled=localTrip;
    const mins=Math.max(1,Math.ceil(leg.minutes));
    const estimate=metres(leg.metres)+' · ≈ '+mins+' min';
    const parts=mode==='coach'?[leg.approach>0?t(camera.mounted?'Horseback':'On foot')+' '+metres(leg.approach):'',gardenTransfers[leg.lake]?[t('Court'),t(gardenTransfers[leg.lake])].join(' → '):leg.lake?[t('Court'),t(leg.lake==='grand'?'Lake and eastern park':leg.lake==='east'?'Eastern park':leg.lake==='guest'?'Lake house':leg.lake==='pond'?'Long Pond':'Great Lake'),t('Court')].join(' → '):t(stops[leg.from].label)+' → '+t(stops[leg.to].label),
      leg.onward>4?t('On foot')+' '+metres(leg.onward):'']:[];
    summary.textContent=localTrip?local('Same stop. Choose another mode.','Ten sam przystanek. Zmień środek podróży.','Gleiche Haltestelle. Andere Reiseart wählen.'):
      [estimate,...parts,leg.bearing?t('Bearing only'):''].filter(Boolean).join(' · ');
    begin.onclick=()=>{
      if(!unavailable) try { localStorage.setItem('sarnow.journey.auto',guided?'1':'0'); } catch {}
      emit('beginjourney',{target:leg.lake&&!gardenTransfers[leg.lake]?stops[0]:target,mode,auto:guided,...leg});
      close();
    };
  }
  own.onclick=()=>{automatic=false;render();};
  auto.onclick=()=>{automatic=true;render();};
  function prepare(v,preferred,lastSurvey,custom,lake=false,station=false){
    lakeRide=lake;
    try {automatic=localStorage.getItem('sarnow.journey.auto')==='1';} catch {}
    target=v;
    cache={};
    survey=lastSurvey;
    const locked=station || !!v.y || !!camera.carriage;
    nav.setAttribute('aria-label',t('Route guidance'));
    own.textContent=t('Follow');
    auto.textContent=t('Auto');
    jump.hidden=custom;
    jump.textContent=t('Go there');
    begin.textContent=local('Begin journey','W drogę','Reise starten');
    modes.hidden=summary.hidden=nav.hidden=hint.hidden=begin.hidden=locked;
    if(locked) return jump;
    for(const [key,b] of Object.entries(buttons)) b.textContent=t(labels[key]);
    buttons.horse.textContent=local('Horse\u00adback','Konno','Reiten');
    buttons.horse.setAttribute('aria-label',t('Horseback'));
    buttons.horse.disabled=!!(survey||camera.boat||camera.inCastle||camera.inPalace||camera.inChurch||camera.inSee||camera.service||camera.footOnly);
    buttons.coach.disabled=!!(camera.boat||survey);
    mode=buttons[preferred] && !buttons[preferred].disabled?preferred:camera.mounted?'horse':'foot';
    // Let the name and the instant jump paint before finding a path.
    // A different selection, closing the card or changing mode cancels it.
    for(const [key,b] of Object.entries(buttons)) b.setAttribute('aria-pressed',String(key===mode));
    begin.disabled=true;
    nav.hidden=hint.hidden=true;
    summary.textContent=local('Finding route…','Wyznaczanie trasy…','Route wird berechnet…');
    pending=requestAnimationFrame(()=>{pending=requestAnimationFrame(render);});
    return buttons[mode];
  }
  prepare.cancel=cancel;
  return prepare;
}
