import {routeControls,canGuide} from './routeControls.js';
import {gardenTransfers} from './gardenPlaces.js';
import {t} from './i18n.js';
import {stops,travelSpeed,reachableStop} from './planner.js';
import {yardDoors} from './yardPlan.js';

const send=(name,detail)=>document.dispatchEvent(new CustomEvent(name,{detail}));
const listen=(name,fn)=>document.addEventListener(name,e=>fn(e.detail));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const yards=yardDoors.filter(d=>['stable','coach','carriage'].includes(d.service));
const byId=id=>document.getElementById(id);
const write=(b,text)=>{if(b.textContent!==text)b.textContent=text;};
const gaits=[['Stroll','Walk','Brisk','Jog','Run'],['Trot','Canter','Gallop','Walk']];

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
  function expand(open){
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
    if(detail.legs?.length)sequence={legs:detail.legs,index:0,auto};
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
    if(distance(camera,{x:153.48,z:-115.3})<10)return camera.mounted?'Dismount':'Mount';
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
    lastRoute=r;next=now+200;
    context=localAction();
    prompt.hidden=!context;
    if(context)write(prompt,t(context));
    const resting=trip?.stage==='break';
    const show=!!(r||resting)&&!camera.carriage&&!coach.choosing();
    if(dock.hidden===show)dock.hidden=!show;
    document.body.classList.toggle('journey-active',show);
    document.body.classList.toggle('journey-auto',!!r?.auto&&!r.paused);
    if(!show){expand(false);return;}
    if(trip && r && trip.stage==='approach')trip.auto=r.auto;
    const dest=trip?.target||r?.target;
    if(!dest)return;
    const metres=camera.journeyMetres||0;
    const remaining=metres+(trip?.stage==='approach'?(trip.drive||0)+(trip.onward||0):0);
    const seconds=metres/travelSpeed(camera,mode())+(trip?.stage==='approach'?
      Math.max(0,trip.minutes*60-trip.approach/travelSpeed(camera,mode())):0);
    const d=remaining>=1000?(remaining/1000).toLocaleString(document.documentElement.lang,{maximumFractionDigits:2})+' km':Math.ceil(remaining)+' m';
    const info=resting?t('Return to carriage'):[r.paused?t('Paused'):r.target.carriageStop?t(r.target.label):'',d,'≈ '+Math.max(1,Math.ceil(seconds/60))+' min'].filter(Boolean).join(' · ');
    const title=trip?.lake&&!gardenTransfers[trip.lake]?[t(trip.lake==='grand'?'Lake and eastern park':trip.lake==='east'?'Eastern park':trip.lake==='guest'?'Lake house':trip.lake==='pond'?'Long Pond':'Great Lake'),t('Court')].join(' → '):t(dest.label);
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
  return {tick,pause,toggleAuto,interact};
}
