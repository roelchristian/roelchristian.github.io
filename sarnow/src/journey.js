import {destinations} from './mapNav.js';
import {finds} from './forestFinds.js';
import {journeyFor} from './excursions.js';
import {routeControls,canGuide} from './routeControls.js';
import {gardenTransfers} from './gardenPlaces.js';
import {t} from './i18n.js';
import {stops,travelSpeed,reachableStop} from './planner.js';
import {views} from './estate.js';
import {yardDoors} from './yardPlan.js';

const send=(name,detail)=>document.dispatchEvent(new CustomEvent(name,{detail}));
const listen=(name,fn)=>document.addEventListener(name,e=>fn(e.detail));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const mountingPlaces=views.filter(v=>['Stable yard','Covered riding school','Open manège','North paddock'].includes(v.label));
const yards=yardDoors.filter(d=>['stable','coach','carriage'].includes(d.service));
const byId=id=>document.getElementById(id);
const write=(b,text)=>{if(b.textContent!==text)b.textContent=text;};
const gaits=[['Stroll','Walk','Brisk','Jog','Run'],['Trot','Canter','Gallop','Walk']];

const local=(en,pl,de)=>({pl,de})[document.documentElement.lang]||en;

// Stops, rooms and collected journal finds are resolved afresh on reload.
// Retain identifiers and a leg index rather than serialising route meshes.
function bookmark(v){
  if(!v)return;
  const i=destinations.indexOf(v),j=stops.indexOf(v);
  if(i>=0)return {i,label:v.label,number:v.number};
  if(j>=0)return {j,label:v.label};
  const site=finds.find(f=>f.title===v.label&&f.x===v.x&&f.z===v.z);
  if(site)return {site:site.id};
  const halt=stops.findIndex(s=>s.x===v.x&&s.z===v.z);
  if(halt>=0)return {j:halt,label:stops[halt].label,walk:!v.carriageStop};
}
function destination(mark){
  if(!mark)return;
  if(mark.site){
    const f=finds.find(f=>f.id===mark.site);
    return f&&{label:f.title,x:f.x,z:f.z};
  }
  const v=Number.isInteger(mark.i)?destinations[mark.i]:Number.isInteger(mark.j)?stops[mark.j]:undefined;
  if(!v||v.label!==mark.label||v.number!==mark.number)return;
  return mark.walk?{...v,carriageStop:false}:v;
}
export function remainingOuting(saved,camera){
  if(!saved?.id || !Number.isInteger(saved.index) || saved.index<0)return;
  const selection=journeyFor(saved.id);
  if(!selection)return;
  const legs=[...(selection.trip?.legs??[])];
  if(saved.approach)legs.unshift(selection.start);
  const leg=legs[saved.index];
  if(!leg||leg.label!==saved.label)return;
  if(leg.promenade){
    const points=leg.promenade;
    // Use the nearest actual segment so a resumed circuit never cuts
    // across a cove or returns to the start of the previous quarter.
    let first=0,best=Infinity;
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],a=points[i][0]-x,b=points[i][1]-z;
      const f=Math.max(0,Math.min(1,((camera.x-x)*a+(camera.z-z)*b)/(a*a+b*b||1)));
      const d=Math.hypot(camera.x-x-a*f,camera.z-z-b*f);
      if(d<best){first=i;best=d;}
    }
    if(first&&best<.65)legs[saved.index]={...leg,promenade:[[camera.x,camera.z],...points.slice(first)]};
  }
  return {legs,index:saved.index,id:saved.id,approach:!!saved.approach};
}

const cues={dismount:'Dismount','stairs-up':'Go upstairs','stairs-down':'Go downstairs',entrance:'Palace entrance',exit:'Exit',board:'Board a boat',land:'Landing',bearing:'Bearing only'};
export function approachCue(camera,r,metres){
  if(!r || r.paused)return '';
  if(r.pending)return local('Finding route…','Wyznaczanie trasy…','Route wird berechnet…');
  if(r.via==='bearing'||r.points.length<2)return t(cues[r.via]||'');
  const lead=camera.mounted?40:camera.inPalace?6:16;
  if(r.via && metres<lead && cues[r.via])return t(cues[r.via]);
  const [a,b]=r.points[1];
  let dx=a-camera.x,dz=b-camera.z,d=Math.hypot(dx,dz);
  // Ignore short survey chords. Navigation cues refer to the road,
  // even while the visitor is looking backwards over a shoulder.
  for(let i=2;i<r.points.length&&i<16&&d<lead;i++){
    const [x,z]=r.points[i-1],[u,v]=r.points[i],ex=u-x,ez=v-z;
    const angle=Math.atan2(dx*ez-dz*ex,dx*ex+dz*ez);
    if(Math.hypot(dx,dz)>.1 && Math.abs(angle)>.68 && Math.abs(angle)<2.85)
      return (angle>0?local('Turn right','W prawo','Rechts abbiegen'):local('Turn left','W lewo','Links abbiegen'))+' · '+Math.max(1,Math.ceil(d))+' m';
    d+=Math.hypot(ex,ez);dx=ex;dz=ez;
  }
  return '';
}

// The destination survives the approach to a stop, the drive, a voluntary
// break and the last walk. Only the current leg belongs to the map solver.
export function setupJourney(camera,coach,pads,modes,ride) {
  let sequence=null,trip=null,next=0,context='',lastRoute;
  const dock=document.createElement('section'),prompt=document.createElement('button');
  dock.id='journey'; dock.hidden=true;
  prompt.id='journey-prompt'; prompt.className='context-action';prompt.hidden=true;
  prompt.setAttribute('aria-keyshortcuts','E');
  dock.innerHTML=`<button id="j-pause" class="route-pause" aria-keyshortcuts="K"></button>
    <button id="j-place"><strong></strong><small></small></button>
    <div class="route-modes"><button id="j-follow"></button><button id="j-auto"></button></div>
    <button id="j-more" aria-expanded="false" aria-controls="j-tools">•••</button>
    <div id="j-tools" hidden><button id="j-gait"></button><button id="j-rate"></button>
    <button id="j-face"></button><button id="j-change"></button><button id="j-return"></button><button id="j-walk"></button><button id="j-end"></button></div>`;
  document.body.append(dock,prompt);
  const hold=byId('j-pause'),place=byId('j-place'),more=byId('j-more');
  const tools=byId('j-tools');
  const [gait,rate,face,change,back,walk,end]=tools.querySelectorAll('button');
  const sync=routeControls(dock.querySelector('.route-modes'),hold,setMode,pause);
  let foldAfter=0;
  function reveal(){
    dock.classList.remove('folded');
    foldAfter=performance.now()+5400;
  }
  dock.addEventListener('focusin',reveal);
  function expand(open){
    reveal();
    tools.hidden=!open;
    more.setAttribute('aria-expanded',String(open));
  }
  more.onclick=()=>expand(tools.hidden);
  document.addEventListener('pointerdown',e=>{if(!tools.hidden&&!dock.contains(e.target))expand(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!tools.hidden)expand(false);});
  const route=(target,auto)=>send('routestart',{target,auto});
  const mode=()=>camera.mounted?'horse':'foot';
  function clear(){
    sequence=null;
    trip=null;
    coach.exit(false);
    send('routeclear');
    expand(false);
    next=0;
  }
  function board(){
    if(trip?.stage==='return' && coach.resume())return;
    if(trip?.stage==='approach' && coach.departTo(trip.to,trip.auto,false,trip.lake))return;
    coach.choose();
  }
  listen('beginjourney',detail=>{
    clear();
    const {target,mode,auto,from}=detail;
    if(detail.legs?.length)sequence={legs:detail.legs,index:0,auto,id:detail.outing,approach:!!detail.approach};
    if(mode==='coach') {
      trip={...detail,stage:'approach'};
      if(coach.available() && distance(camera,stops[from])<26) board();
      else route(stops[from],auto);
    } else {
      if(!!camera.mounted!==(mode==='horse') && !ride.disabled) ride.click();
      route(target,auto);
    }
  });
  listen('coachstart',({index,auto,lake})=>{
    sequence=null;
    // The excursion shares stop zero with ordinary return trips. A change
    // of service must discard any onward walk left from a parked carriage.
    if(!trip||trip.to!==index||(trip.lake||false)!==(lake||false)){
      const label=camera.carriage?.dir>0 && gardenTransfers[lake];
      trip={target:label?{...stops[index],label}:stops[index],to:index,lake};
    }
    Object.assign(trip,{stage:'drive',auto});
    send('routeclear');
    expand(false);
    next=0;
  });
  listen('coachend',({arrived,auto,discard})=>{
    if(discard){trip=null;return;}
    if(!trip)return;
    if(!arrived){trip.stage='break';trip.auto=auto;next=0;return;}
    const target=trip.target;
    trip=null;
    if(!target.carriageStop && (target.inPalace || distance(camera,target)>2)) route(target,auto);
  });
  listen('sarnowcarriagearrival',board);
  listen('endjourney',clear);
  listen('journeymode',setMode);
  listen('pausejourney',pause);
  listen('routearrival',({auto,rate}={})=>{
    next=0;
    if(!sequence)return;
    const target=sequence.legs[++sequence.index];
    if(target){
      // A visitor approaching the stables on foot mounts at the yard.
      if(target.mounted && !camera.mounted && !ride.disabled)ride.click();
      sequence.auto=auto??sequence.auto;
      route(target,sequence.auto);
      if(camera.mapRoute && rate!=null) camera.mapRoute.rate=rate;
    } else {
      const last=sequence.legs.at(-1);
      if(auto && !last.promenade && Number.isFinite(last.yaw)){
        camera.yaw=last.yaw;
        camera.pitch=last.pitch??0;
      }
      sequence=null;
    }
  });
  function toggleAuto(){
    const c=camera.carriage,r=camera.mapRoute;
    setMode(!(c||r)?.auto);
  }
  function setMode(automatic){
    reveal();
    const c=camera.carriage,r=camera.mapRoute;
    if(!canGuide(camera,c||r) || !!(c||r).auto===automatic)return;
    if(c)coach.setAuto(automatic);
    else if(r.target.promenade &&
      Math.hypot(camera.x-r.points[0][0],camera.z-r.points[0][1])<4.1) r.auto=automatic;
    else route(r.target,automatic);
    if(sequence && r) sequence.auto=!!camera.mapRoute?.auto;
    try {localStorage.setItem('sarnow.journey.auto',(c||camera.mapRoute)?.auto?'1':'0');}catch{}
    next=0;
  }
  function pause(){
    reveal();
    if(camera.carriage)coach.pause();
    else if(camera.mapRoute) {
      camera.mapRoute.paused=!camera.mapRoute.paused;
      pads.clear();
    }
    next=0;
  }
  function localAction(){
    if(camera.carriage || camera.boat || ride.disabled || camera.stair || camera.water ||
      coach.choosing() || coach.available() || modes.open() || !byId('church-door').hidden)return '';
    if(mountingPlaces.some(v=>distance(camera,v)<(v.label==='Stable yard'?10:4)))return camera.mounted?'Dismount':'Mount';
    for(const d of yards) if(distance(camera,d)<7 && (camera.x-d.x)*d.dx+(camera.z-d.z)*d.dz>0)
      return camera.mounted?'Dismount':d.service==='coach'?'Request carriage':'Mount';
    return '';
  }
  function interact(){
    if(coach.interact())return true;
    const act=localAction();
    if(!act)return false;
    if(act==='Request carriage'){
      clear();
      const i=reachableStop(camera);
      if(i===0)coach.request();
      route(stops[i],false);
    }else ride.click();
    return true;
  }
  prompt.onclick=interact;
  dock.setAttribute('aria-keyshortcuts','U');
  place.onclick=()=>byId('minimap').click();
  face.onclick=()=>{pads.recentre();expand(false);};
  gait.onclick=()=>{expand(false);modes.toggle();};
  rate.onclick=()=>{
    const r=camera.mapRoute;
    if(r)r.rate=r.rate===8?1:(r.rate||1)*2;
    next=0;
  };
  change.onclick=()=>{expand(false);send('openplanner',{mode:trip?'coach':mode()});};
  back.onclick=()=>{
    expand(false);
    const p=coach.parked();
    if(!p||coach.resume())return;
    trip.stage='return';
    route({x:p.x,z:p.z,label:'Return to carriage',carriageStop:true},trip.auto);
  };
  walk.onclick=()=>{
    const {target,auto}=trip;
    clear();
    if(camera.mounted)ride.click();
    route({...target,carriageStop:false},auto);
  };
  end.onclick=clear;
  function tick(){
    const now=performance.now(),r=camera.mapRoute;
    if(r===lastRoute && now<next)return;
    if(r!==lastRoute)reveal();
    lastRoute=r;next=now+200;
    context=localAction();
    prompt.hidden=!context;
    if(context)write(prompt,t(context));
    const resting=trip?.stage==='break';
    const show=!!(r||resting)&&!camera.carriage&&!coach.choosing();
    if(dock.hidden===show)dock.hidden=!show;
    document.body.classList.toggle('journey-active',show);
    document.body.classList.toggle('journey-auto',!!r?.auto&&!r.paused);
    if(!show){if(!tools.hidden)expand(false);return;}
    if(trip && r && trip.stage==='approach')trip.auto=r.auto;
    const dest=trip?.target||r?.target;
    if(!dest)return;
    const metres=camera.journeyMetres||0;
    const remaining=metres+(trip?.stage==='approach'?(trip.drive||0)+(trip.onward||0):0);
    const seconds=metres/travelSpeed(camera,mode())+(trip?.stage==='approach'?
      Math.max(0,trip.minutes*60-trip.approach/travelSpeed(camera,mode())):0);
    const d=remaining>=1000?(remaining/1000).toLocaleString(document.documentElement.lang,{maximumFractionDigits:2})+' km':Math.ceil(remaining)+' m';
    const cue=approachCue(camera,r,metres);
    const fold=r?.auto && !r.paused && !r.pending && tools.hidden && now>=foldAfter && !dock.querySelector('.route-modes').contains(document.activeElement);
    dock.classList.toggle('folded',!!fold);
    const info=resting?t('Return to carriage'):cue||[r.paused?t('Paused'):r.target.carriageStop?t(r.target.label):'',d,'≈ '+Math.max(1,Math.ceil(seconds/60))+' min'].filter(Boolean).join(' · ');
    const title=trip?.lake&&!gardenTransfers[trip.lake]?[t(trip.lake==='west'?'Western park circuit':trip.lake==='north'?'Northern park circuit':trip.lake==='grand'?'Lake and eastern park':trip.lake==='east'?'Eastern park':trip.lake==='guest'?'Lake house':trip.lake==='pond'?'Long Pond':'Great Lake'),t('Court')].join(' → '):t(dest.label);
    write(place.firstElementChild,sequence ? (sequence.index+1)+'/'+sequence.legs.length+' · '+title : title);
    write(place.lastElementChild,info);
    place.title=t('Open map')+' · '+title;
    rate.hidden=face.hidden=!r;
    sync(camera,r);
    more.title=t('Journey options');more.setAttribute('aria-label',more.title);
    write(rate,t('Journey speed')+' · '+(r?.rate||1)+'×');
    const p=pads.paces();
    write(gait,t(gaits[+!!camera.mounted][camera.mounted?p.horsePace:p.footPace]));
    write(face,t('Face forwards'));
    write(change,t('Change destination'));
    back.hidden=!resting;
    walk.hidden=!trip;
    write(back,t('Return to carriage'));
    write(walk,t('Continue on foot'));
    write(end,t('End route'));
  }
  function snapshot(){
    const r=camera.mapRoute,coachState=coach.snapshot?.();
    if(!r && !coachState)return;
    const {id,index,approach}=sequence??{};
    const state={version:1,coachState,auto:!!r?.auto,rate:r?.rate,
      active:bookmark(r?.target),outing:id&&r?{id,index,approach,label:r.target.label}:undefined};
    if(trip){
      const {from,to,lake,stage,drive,onward,approach,minutes,auto}=trip;
      state.trip={from,to,lake,stage,drive,onward,approach,minutes,auto,target:bookmark(trip.target)};
    }
    return state;
  }
  function restore(saved){
    if(saved?.version!==1 || camera.aerial)return;
    const data=saved.trip;
    const target=destination(data?.target);
    if(data && target && ['approach','break','return','drive'].includes(data.stage) &&
      Number.isInteger(data.to) && stops[data.to] && (data.stage!=='approach'||Number.isInteger(data.from)&&stops[data.from])){
      trip={...data,target};
    }
    if(saved.coachState){
      if(!coach.restore(saved.coachState))trip=null;
      if(camera.carriage)return;
    }
    if(trip?.stage==='drive' || (!coach.parked()&&['break','return'].includes(trip?.stage)))trip=null;
    sequence=remainingOuting(saved.outing,camera)??null;
    const parked=coach.parked();
    const active=sequence?.legs[sequence.index]??(trip?.stage==='return'&&parked?
      {x:parked.x,z:parked.z,label:'Return to carriage',carriageStop:true}:destination(saved.active));
    if(!active)return;
    route(active,!!saved.auto);
    if(camera.mapRoute){
      camera.mapRoute.paused=true;
      camera.mapRoute.rate=[1,2,4,8].includes(saved.rate)?saved.rate:1;
      if(sequence)sequence.auto=!!saved.auto;
    }
    next=0;
  }
  return {tick,pause,toggleAuto,interact,snapshot,restore};
}
