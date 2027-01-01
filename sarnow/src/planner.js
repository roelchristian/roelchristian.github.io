import {snowPace} from './snowPace.js';
import {routeQueue} from './routeQueue.js';
import {routePoint,routeOptions,traveller,routeRevision} from './routeSnapshot.js';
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
  if(mode==='horse') return [5.5,11,16,1.8][horsePace]*snowPace(camera,true,horsePace);
  if(mode==='coach') return [1.62,3.92,4.85][camera.carriage?.pace??1];
  return (footPace===1 && camera.travelTouch?.()?4.4:[1.35,2.65,5.1,6.6,8.5][footPace])*snowPace(camera,false,footPace);
}

// The route engine deliberately plans only to the next floor change or
// transfer. Count an unfinished leg as an estimate, never as zero distance.
function measure(a,b) {
  const {points,via,railway,mode}=planRoute(a,b);
  const route={points,via,railway,mode};
  if(points.length<2) return {metres:gap(a,b),bearing:gap(a,b)>2,route};
  let metres=0;
  for(let i=1;i<points.length;i++)
    metres+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);
  if(via) {
    const [x,z]=points.at(-1);
    metres+=gap({x,z},b);
  }
  return {metres,bearing:false,route};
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
    if(!leg.bearing && (!best || leg.metres<best.metres)) best={i,metres:leg.metres,route:leg.route};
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
export function itinerary(camera,target,mode,lakeRide=false,preview) {
  if(mode!=='coach') {
    const leg=measure({...camera,mounted:mode==='horse'},target);
    if(preview){
      preview.route=leg.route;
      preview.paths=leg.route.points.length>1?[leg.route.points]:[];
    }
    return {metres:leg.metres,bearing:leg.bearing,minutes:leg.metres/travelSpeed(camera,mode)/60};
  }
  const first=access(camera),from=first.i;
  if(preview)preview.route=first.route;
  // Outbound palace rides stop at the nearest garden entrance. Retain
  // the selected walking destination through dismount and auto-routing.
  const branch=!lakeRide && from===0 && !first.bearing && gardenTransfer(target);
  if(branch){
    const [start,end]=lakeSpan(branch),drive=end-start,approach=first.metres;
    const last=measure(carriagePoint(end,1),target),onward=last.metres;
    const seconds=approach/travelSpeed(camera,camera.mounted?'horse':'foot')+
      driveSeconds(camera,start,end)+onward/travelSpeed(camera,'foot');
    if(preview)preview.paths=previewParts(first.route,start,end,last.route);
    return {from,to:0,lake:branch,approach,drive,onward,metres:drive+approach+onward,
      minutes:seconds/60,bearing:!!(first.bearing||last.bearing)};
  }
  if(lakeRide && from===0){
    const [start,end]=lakeSpan(lakeRide),drive=end-start,approach=first.metres;
    const seconds=approach/travelSpeed(camera,camera.mounted?'horse':'foot')+driveSeconds(camera,start,end);
    if(preview)preview.paths=previewParts(first.route,start,end);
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


// Sample the actual carriage line, including one-way circuits. The step
// cap limits preview memory even for the longest inter-village journey.
function coachLine(start,end){
  const n=Math.min(4096,Math.ceil(Math.abs(end-start)/5));
  const points=[];
  if(n)for(let i=0;i<=n;i++){
    const {x,z}=carriagePoint(start+(end-start)*i/n,Math.sign(end-start));
    points.push([x,z]);
  }
  return points;
}
function previewParts(first,start,end,last){
  return [first?.points,coachLine(start,end),last?.points].filter(p=>p?.length>1);
}

// Pure data in both directions so a denied module worker can run exactly
// the same calculation. Do not invent a straight link across a floor or lake.
export function solveJourney({start,options,mode,target,lake,outing}){
  const camera=traveller(start,options);
  if(mode==='leg'){
    const {points,mode,via,railway}=planRoute(camera,target);
    return {points,mode,via,railway};
  }
  if(outing){
    if(mode==='coach'){
      const [a,b]=lake?lakeSpan(lake):coachSpan(outing.from,outing.to);
      return {paths:[coachLine(a,b)],metres:Math.abs(b-a),
        minutes:driveSeconds(camera,a,b)/60,bearing:false};
    }
    let from=camera,metres=0,bearing=false;
    const parts=[],paths=[];
    for(const to of outing.legs){
      const leg=measure(from,to);
      metres+=leg.metres;
      bearing||=leg.bearing;
      parts.push(leg.route);
      if(leg.route.points.length>1)paths.push(leg.route.points);
      from=to;
    }
    return {paths,parts,metres,minutes:metres/travelSpeed(camera,mode)/60,bearing};
  }
  const details={};
  const leg=itinerary(camera,target,mode,lake,details);
  return {leg,...details};
}
const solver=routeQueue(solveJourney);
globalThis.window?.addEventListener?.('pagehide',event=>{if(!event.persisted)solver.dispose();});
export function requestLeg(camera,target,done){
  const start=routePoint(camera);
  return solver.request('navigation',{start,mode:'leg',options:{},target:routePoint(target)},route=>{
    done(route?{...route,target}:null);
  });
}


// The map and outing preview use the same geometry the visitor will
// follow. Reuse only a surveyed leg whose origin, destination, mode and
// live obstacles still match. Entries expire on consumption or selection.
let handoff,outingPlans=new WeakMap();
function origin(p,mounted=p.mounted){
  return [p.x,p.z,+!!mounted,p.palaceRise||0,p.railRise||0,p.courtRise||0,p.castleLevel||0,
    +!!p.inCastle,+!!p.inPalace,+!!p.inChurch,+!!p.inSee,+!!p.service,+!!p.boat].join('/');
}
function offer(from,to,route,rev,mounted){
  if(!route || !to || route.points.length>16384 || from.boat)return;
  return {from:origin(from,mounted),to,at:origin(to),route,rev};
}
export function takePreview(camera,target){
  const item=handoff?.to===target?handoff:outingPlans.get(target);
  if(!item)return;
  if(item===handoff)handoff=null;
  else outingPlans.delete(target);
  if(item.rev!==routeRevision() || item.from!==origin(camera) || item.at!==origin(target))return;
  return {...item.route,target,points:item.route.points.slice()};
}

export function previewOuting(start,trip,done){
  const {mode='foot',from,to,lake,legs=[]}=trip??{};
  outingPlans=new WeakMap();
  return solver.request('outing',{start:routePoint(start),options:routeOptions(start),mode,lake,
    outing:{from,to,legs:legs.map(routePoint)}},(result,rev)=>{
    if(!result)return done({paths:[],metres:0,minutes:0,bearing:true});
    let from=start,count=0;
    if(result.parts && legs.length<=32)for(let i=0;i<legs.length;i++){
      const part=result.parts[i];
      count+=part.points.length;
      if(count>16384)break;
      const item=offer(from,legs[i],part,rev,mode==='horse');
      if(item)outingPlans.set(legs[i],item);
      from=legs[i];
    }
    const {paths,metres,minutes,bearing}=result;
    done({paths,metres,minutes,bearing});
  });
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
    b.onclick=()=>{mode=key;request();};
    modes.append(b);
  }
  let pending=0,abandon,shown,serial=0;
  function reset(){
    serial++;
    cancelAnimationFrame(pending);
    pending=0;
    abandon?.();
    abandon=null;
    begin.onclick=null;
    if(shown){
      shown=null;
      emit('sarnowroutepreview',null);
    }
  }
  function cancel(){
    reset();
    cache={};
    target=null;
    summary.removeAttribute('aria-busy');
  }
  function request(){
    reset();
    const ticket=serial;
    for(const [key,b] of Object.entries(buttons)) b.setAttribute('aria-pressed',String(key===mode));
    begin.disabled=true;
    nav.hidden=hint.hidden=true;
    summary.setAttribute('aria-busy','true');
    summary.textContent=local('Finding route…','Wyznaczanie trasy…','Route wird berechnet…');
    const start=routePoint(camera),options=routeOptions(camera),from=origin(start);
    const cached=cache[mode];
    const apply=(result,rev)=>{
      if(ticket!==serial || card.hidden)return;
      if(from!==origin(camera))return request();
      abandon=null;
      summary.removeAttribute('aria-busy');
      if(!result?.leg || !Number.isFinite(result.leg.metres) || !Number.isFinite(result.leg.minutes)){
        summary.textContent=local('No route available. Choose another mode.','Brak trasy. Zmień środek podróży.','Keine Route. Andere Reiseart wählen.');
        return;
      }
      // At most three mode entries for this selection. A path point has
      // two coordinates. Keep at most 128 KiB of coordinates per mode.
      const item=shown={result,rev,from};
      if(result.paths.reduce((n,p)=>n+p.length,0)<=8192)cache[mode]=item;
      render();
      const {paths,leg}=result;
      const localTrip=mode==='coach' && !leg.lake && leg.from===leg.to;
      emit('sarnowroutepreview',{paths:localTrip?[]:paths,mode,target,...leg});
    };
    pending=requestAnimationFrame(()=>{
      if(ticket!==serial)return;
      if(cached && cached.from===from && cached.rev===routeRevision())return apply(cached.result,cached.rev);
      pending=requestAnimationFrame(()=>{
        if(ticket!==serial)return;
        abandon=solver.request('destination',{start,options,mode,target:routePoint(target),lake:lakeRide},apply);
      });
    });
  }
  function render() {
    if(!shown)return;
    const {result:{leg,route},rev,from}=shown;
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
    const parts=mode==='coach'?[leg.approach>0?t(camera.mounted?'Horseback':'On foot')+' '+metres(leg.approach):'',gardenTransfers[leg.lake]?[t('Court'),t(gardenTransfers[leg.lake])].join(' → '):leg.lake?[t('Court'),t(leg.lake==='west'?'Western park circuit':leg.lake==='north'?'Northern park circuit':leg.lake==='grand'?'Lake and eastern park':leg.lake==='east'?'Eastern park':leg.lake==='guest'?'Lake house':leg.lake==='pond'?'Long Pond':'Great Lake'),t('Court')].join(' → '):t(stops[leg.from].label)+' → '+t(stops[leg.to].label),
      leg.onward>4?t('On foot')+' '+metres(leg.onward):'']:[];
    summary.textContent=localTrip?local('Same stop. Choose another mode.','Ten sam przystanek. Zmień środek podróży.','Gleiche Haltestelle. Andere Reiseart wählen.'):
      [estimate,...parts,leg.bearing?t('Bearing only'):''].filter(Boolean).join(' · ');
    begin.onclick=()=>{
      if(!unavailable) try { localStorage.setItem('sarnow.journey.auto',guided?'1':'0'); } catch {}
      if(origin(camera)!==from || rev!==routeRevision())return request();
      const coach=mode==='coach';
      handoff=offer(camera,coach?stops[leg.from]:target,route,rev,coach?camera.mounted:mode==='horse');
      try {
        emit('beginjourney',{target:leg.lake&&!gardenTransfers[leg.lake]?stops[0]:target,mode,auto:guided,...leg});
      } finally {handoff=null;}
      close();
    };
  }
  own.onclick=()=>{automatic=false;render();};
  auto.onclick=()=>{automatic=true;render();};
  function prepare(v,preferred,lastSurvey,custom,lake=false,station=false){
    cancel();
    lakeRide=lake;
    try {automatic=localStorage.getItem('sarnow.journey.auto')==='1';} catch {}
    target=v;
    survey=lastSurvey;
    const locked=station || !!v.y || !!camera.carriage;
    nav.setAttribute('aria-label',t('Route guidance'));
    own.textContent=t('Follow');
    auto.textContent=t('Auto');
    jump.hidden=custom;
    jump.textContent=local('Jump here','Przenieś tutaj','Hierher springen');
    begin.textContent=local('Start route','W drogę','Route starten');
    modes.hidden=summary.hidden=nav.hidden=hint.hidden=begin.hidden=locked;
    if(locked) return jump;
    for(const [key,b] of Object.entries(buttons)) b.textContent=t(labels[key]);
    buttons.horse.textContent=local('Horse\u00adback','Konno','Reiten');
    buttons.horse.setAttribute('aria-label',t('Horseback'));
    buttons.horse.disabled=!!(survey||camera.boat||camera.inCastle||camera.inPalace||camera.inChurch||camera.inSee||camera.service||camera.footOnly);
    buttons.coach.disabled=!!(camera.boat||survey);
    mode=buttons[preferred] && !buttons[preferred].disabled?preferred:camera.mounted?'horse':'foot';
    request();
    return buttons[mode];
  }
  prepare.cancel=cancel;
  prepare.warm=solver.warm;
  return prepare;
}
