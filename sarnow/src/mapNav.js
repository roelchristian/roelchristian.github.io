import {atticRise,cellarRise} from './backStairPlan.js';
import {storey} from './palaceStairs.js';
import {palaceDestinations} from './mapRooms.js';
import {palaceLevel} from './palaceAccess.js';
import {views} from './estate.js';
import {planRoute} from './mapRoutes.js';
import {t} from './i18n.js';
import {boardingRadius} from './carriage.js';
import {stops as carriageStops,takePreview,requestLeg} from './planner.js';

export function nearestCarriageStop(camera) {
  const d=p=>(p.x-camera.x)**2+(p.z-camera.z)**2;
  return carriageStops.reduce((a,b)=>d(a)<=d(b)?a:b);
}

export const destinations=views.concat(palaceDestinations);
export const normalise=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l').replace(/ß/g,'ss').replace(/[’']/g,'').trim();
const index=palaceDestinations.map(r=>normalise(r.aliases));
export function roomMatches(query) {
  const words=normalise(query).split(/\s+/);
  if(!words[0]) return [];
  const result=[];
  index.forEach((s,i)=>{
    if(words.every(w=>/^\d+$/.test(w)?palaceDestinations[i].number===w:s.includes(w)))
      result.push(i+views.length);
  });
  return result;
}
export function roomIds(level,camera) {
  const list=[];
  palaceDestinations.forEach((r,i)=>{if(r.level===level) list.push(i+views.length);});
  const d=i=>Math.hypot(camera.x-destinations[i].x,camera.z-destinations[i].z);
  return list.sort((a,b)=>d(a)-d(b));
}
export const nameOf=v=>[v.number,t(v.label),v.section].filter(Boolean).join(' · ');
const via={dismount:'Dismount at the station','stairs-up':'Go upstairs','stairs-down':'Go downstairs',entrance:'Palace entrance',exit:'Exit',board:'Board a boat',land:'Landing',bearing:'Bearing only'};
const mode=c=>[c.inPalace?palaceLevel(c.palaceRise):c.courtRise?'roof':'out',c.inCastle?c.castleLevel:'-',c.service,c.inSee,c.inChurch,c.mounted,!!c.boat,c.lakeFrozen].join('/');
const changedMount=(route,camera)=>(route.mode==='ride' && !camera.mounted) || (route.mode==='walk' && camera.mounted);
export function navigation(camera,status,stop,events=globalThis.document) {
  let lastMode='',lastCheck=0,origin,travelled=0,abandon;
  const touch=()=>camera.mapRevision=(camera.mapRevision||0)+1;
  function cancel(){
    abandon?.();
    abandon=null;
  }
  function end() {
    cancel();
    camera.mapRoute=null;
    camera.journeyMetres=0;
    status.hidden=stop.hidden=true;
    touch();
  }
  function start(target,auto=false) {
    cancel();
    const previous=camera.mapRoute;
    const prepared=takePreview(camera,target);
    if(prepared || typeof Worker!=='function' || target.promenade){
      install(prepared??planRoute(camera,target),auto);
      return;
    }
    // Do not run a new road or indoor search in the frame that crosses
    // a threshold. Until the reply arrives, accept free steering and pause
    // but never guide the visitor along a superseded leg.
    const pending={target,pending:true,points:[],context:mode(camera),
      mode:camera.mounted?'ride':camera.boat?'boat':'walk',auto:auto&&!camera.boat&&!camera.carriage};
    if(previous?.target===target){
      pending.paused=previous.paused;
      pending.rate=previous.rate;
      pending.heading=previous.heading;
    }
    camera.mapRoute=pending;
    camera.journeyMetres=Math.hypot(camera.x-target.x,camera.z-target.z);
    status.hidden=stop.hidden=false;
    status.textContent=t(target.label);
    touch();
    const {x,z}=camera;
    abandon=requestLeg(camera,target,route=>{
      abandon=null;
      if(camera.mapRoute!==pending)return;
      if(camera.carriage)return end();
      if(pending.context!==mode(camera) || camera.x!==x || camera.z!==z){
        // Manual travel continued during the solve. Wait for the next
        // position sample and discard this answer even if the target agrees.
        pending.retry=true;
        return;
      }
      install(route??{target,mode:pending.mode,points:[],via:'bearing'},pending.auto);
    });
  }
  function install(route,auto){
    const {target}=route,previous=camera.mapRoute;
    camera.mapRoute=route;
    if(camera.mounted) {
      // At the court a survey mark lies 10 cm behind the rider. Ignore
      // approach stubs inside the arrival tolerance, keeping both ends.
      const p=route.points;
      if(p.length>2 && Math.hypot(p[1][0]-camera.x,p[1][1]-camera.z)<.16) p.splice(1,1);
      if(p.length>2 && Math.hypot(p.at(-2)[0]-p.at(-1)[0],p.at(-2)[1]-p.at(-1)[1])<.16) p.splice(-2,1);
    }
    if(previous?.target===target) {
      route.paused=previous.paused;
      route.rate=previous.rate;
      route.heading=previous.heading;
    }
    camera.journeyMetres=Math.hypot(camera.x-target.x,camera.z-target.z);
    route.auto=auto && !target.crossing && route.points.length>1 && !camera.boat && !camera.carriage;
    route.context=mode(camera);
    origin=[camera.x,camera.z];
    travelled=0;
    lastMode=mode(camera);
    lastCheck=0;
    status.hidden=stop.hidden=false;
    touch();
  }
  function refresh() {
    const route=camera.mapRoute;
    if(!route || camera.stair) return;
    if(camera.carriage) return end();
    const rise=camera.palaceRise;
    if(camera.inPalace && rise>cellarRise+.02 && Math.min(Math.abs(rise),Math.abs(rise-storey),Math.abs(rise-atticRise))>.02) return;
    const now=performance.now();
    if(lastCheck && now-lastCheck<200) return;
    lastCheck=now;
    const {points,target}=route;
    if(route.pending){
      if(route.retry && !route.paused)start(target,route.auto);
      return;
    }
    const indoor=!!camera.inPalace;
    const distance=Math.hypot(target.x-camera.x,target.z-camera.z);
    if(!route.paused && target.carriageStop && distance<boardingRadius && !indoor && !camera.inSee && !camera.inChurch &&
      !camera.service && !camera.boat && !camera.water && !camera.footOnly) {
      end();
      events?.dispatchEvent(new Event('sarnowcarriagearrival'));
      return;
    }
    if(!route.paused && !target.carriageStop && !(target.crossing && camera.boat) && !camera.courtRise && Math.abs((target.railRise||0)-(camera.railRise||0))<.35 && distance<(route.auto ? .16 : (target.train || target.stationRoom) ? .65 : indoor ? 1.1 : 4) && !!target.inPalace===indoor &&
      (!indoor || target.level===palaceLevel(camera.palaceRise))) {
      end();
      events?.dispatchEvent(new CustomEvent('routearrival',{detail:{auto:target.crossing||route.auto,rate:route.rate}}));
      return;
    }
    if(!route.paused && lastMode!==mode(camera)) return start(target,route.auto);
    const dx=camera.x-origin[0],dz=camera.z-origin[1];
    // Forward input controls pace on the same line. Deliberate lateral
    // steering clears heading in main.js and restores free-route trimming.
    if((route.auto || route.heading!==undefined) && camera.mounted && points.length>1) {
      // Keep the map and distance current without moving the reference
      // line under the horse or jumping to a nearby branch at a fork.
      if(!route.paused && (points[0][0]!==camera.x || points[0][1]!==camera.z)) {
        origin=[camera.x,camera.z];
        route.legStart??=points[0];
        points[0]=[camera.x,camera.z];
        touch();
      }
    // On a return stair, two landings overlap in plan. While following
    // the line, let routeStep consume the turns in order. Nearest-segment
    // trimming can jump to the next landing before the climb has begun.
    } else if(!route.paused && !(indoor && (route.auto || route.following) &&
        (route.via==='stairs-up' || route.via==='stairs-down')) &&
        !(route.auto && (route.railway || camera.courtRise)) && dx*dx+dz*dz>(indoor?.09:1)) {
      route.legStart=undefined;
      origin=[camera.x,camera.z];
      travelled+=Math.hypot(dx,dz);
      let best=Infinity,next=0;
      // Trim travelled segments. Replan only after a meaningful deviation.
      for(let i=1;i<points.length;i++) {
        const [x,z]=points[i-1],u=points[i][0]-x,v=points[i][1]-z;
        const f=Math.max(0,Math.min(1,((camera.x-x)*u+(camera.z-z)*v)/(u*u+v*v||1)));
        const d=Math.hypot(camera.x-x-u*f,camera.z-z-v*f);
        if(d<best) {best=d;next=i;}
      }
      if(best>(indoor?1.2:7) && travelled>(indoor?1.4:8)) return start(target,route.auto);
      if(next) {
        if(next>1) {route.best=Infinity;route.stalled=0;}
        points.splice(0,next,[camera.x,camera.z]);
        touch();
      }
    }
    let metres=distance;
    if(points.length>1) {
      metres=0;
      for(let i=1;i<points.length;i++) metres+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);
    }
    camera.journeyMetres=metres;
    const instruction=route.via==='dismount' && !target.stationRoom && !target.train && !['ticket-hall','platform'].includes(target.slug) ? 'Dismount' : via[route.via];
    const guidance=route.paused?'Paused':instruction||(!camera.boat && points.length>1?
      route.auto?'Auto':route.following?'Follow':'Hold forward':'');
    const distanceLabel=metres<1000?Math.ceil(metres)+' m':
      (metres/1000).toLocaleString(globalThis.document?.documentElement?.lang,{maximumFractionDigits:2})+' km';
    const cue=[target.carriageStop && t('Carriage'),t(guidance)].filter(Boolean).join(' · ');
    const text=cue?cue+'\n'+distanceLabel:distanceLabel;
    status.title=[t('Open map'),t(target.label),instruction && t(instruction)].filter(Boolean).join(' · ');
    if(status.textContent!==text) status.textContent=text;
  }
  events?.addEventListener?.('sarnowcarriagestop',()=>{
    if(camera.carriage || camera.boat) return;
    start(nearestCarriageStop(camera));
    refresh();
  });
  stop.onclick=end;
  return {start,end,refresh};
}

// A rounded junction is a run of short chords. Pursue a point along the
// chosen route, carrying the stride over the survey marks between chords.
// Preview enough road to brake from a gallop, even before a very tight fork.
function ridingAim(camera,route) {
  const {points}=route;
  let [x,z]=points[1];
  const [a,b]=route.legStart??points[0],span=Math.hypot(x-a,z-b)||1;
  let u=(x-a)/span,v=(z-b)/span;
  let ahead=Math.max(0,(x-camera.x)*u+(z-camera.z)*v),pace=Infinity;
  // The planner has already rounded the turn. A second long chord
  // across that arc would put the horse on the inside verge.
  const reach=1.85;
  // Intersect a fixed circle about the rider with the chosen road.
  // Changing from one survey chord to the next then leaves the aim
  // continuous even when the rider is slightly inside the curve.
  const cross=(x-camera.x)*v-(z-camera.z)*u;
  const run=Math.sqrt(Math.max(.25,reach*reach-cross*cross));
  let aiming=ahead<=run;
  if(!aiming) {
    x-=(ahead-run)*u;
    z-=(ahead-run)*v;
  }
  for(let i=2;i<points.length && ahead<31 && i<64;i++) {
    const dx=points[i][0]-points[i-1][0],dz=points[i][1]-points[i-1][1];
    const length=Math.hypot(dx,dz);
    if(!length) continue;
    const cosine=(u*dx+v*dz)/length;
    if(cosine<.999) {
      // Allow 4.8 m/s² to shorten the stride. Closely spaced chords of a
      // tight curve call for the same caution as a single sharp corner.
      const radius=Math.min(length,3)/Math.sqrt(2-2*cosine);
      const speed=Math.max(2.5,Math.sqrt(4.8*radius));
      pace=Math.min(pace,Math.sqrt(speed*speed+9.6*Math.max(0,ahead-2.7)));
    }
    if(cosine<-.5) break; // turn back at an actual reversal
    if(aiming) {
      const rx=x-camera.x,rz=z-camera.z;
      const dot=(rx*dx+rz*dz)/length;
      const step=Math.sqrt(Math.max(0,dot*dot+reach*reach-rx*rx-rz*rz))-dot;
      const f=Math.min(1,Math.max(0,step/length));
      x+=dx*f;
      z+=dz*f;
      aiming=f===1;
    }
    ahead+=length;
    u=dx/length;
    v=dz/length;
  }
  route.cornerSpeed=pace;
  return [x-camera.x,z-camera.z];
}

// Supply only a heading and stride limits. Normal movement still handles
// gait, horse acceleration, doorways, gradients and every collision.
export function routeStep(camera,dt,manual,paused,assisted=false) {
  const route=camera.mapRoute;
  if(!route || route.pending || (!route.auto && !assisted)) return 0;
  if(manual || camera.boat || camera.carriage) {
    route.auto=false;
    return 0;
  }
  if(paused || route.paused || changedMount(route,camera) || camera.stair || dt<=0) return 0;
  const {points}=route;
  while(points.length>1) {
    const dx=points[1][0]-camera.x,dz=points[1][1]-camera.z;
    const distance=Math.hypot(dx,dz);
    const riding=camera.mounted && points.length>2;
    // Hand off at the angle bisector, including strides that crossed a
    // mark between frames. Keep precise stops at the final destination.
    let passed=false;
    if(riding && distance<2.7) {
      const [a,b]=route.legStart??points[0],[x,z]=points[1],[c,d]=points[2];
      const l=Math.hypot(x-a,z-b)||1,r=Math.hypot(c-x,d-z)||1;
      passed=dx*((x-a)/l+(c-x)/r)+dz*((z-b)/l+(d-z)/r)<0;
    }
    if(distance<.06 || passed) {
      points.shift();
      route.legStart=undefined;
      camera.mapRevision=(camera.mapRevision||0)+1;
      route.best=Infinity;
      route.stalled=0;
      continue;
    }
    route.cornerSpeed=Infinity;
    const [aimX,aimZ]=camera.mounted?ridingAim(camera,route):[dx,dz];
    const delta=Math.atan2(aimX,-aimZ)-camera.yaw;
    const angle=Math.atan2(Math.sin(delta),Math.cos(delta));
    const turn=Math.min(Math.abs(angle),dt*(camera.mounted?2.35:2.8));
    // Ease towards the next bearing without lagging on a coarse frame.
    const response=camera.mounted && Math.abs(angle)<.45 ? 1-Math.exp(-dt*12) : 1;
    camera.yaw+=Math.sign(angle)*Math.min(turn,Math.abs(angle)*response);
    if(Math.abs(angle)>turn+(camera.mounted?.45:0)) return 0;
    if(distance<(route.best??Infinity)-.01) {
      route.best=distance;
      route.stalled=0;
    } else if((route.stalled+=dt)>1.2) {
      route.auto=false;
      route.stalled=0;
      return 0;
    }
    return riding?Math.hypot(aimX,aimZ):distance;
  }
  // Wait for the map to replan after a threshold or a change of floor.
  if(mode(camera)===route.context && route.via!=='dismount') route.auto=false;
  return 0;
}
