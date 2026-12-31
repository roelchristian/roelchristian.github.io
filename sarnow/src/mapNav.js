import {atticRise,cellarRise} from './backStairPlan.js';
import {storey} from './palaceStairs.js';
import {palaceDestinations} from './mapRooms.js';
import {palaceLevel} from './palaceAccess.js';
import {views} from './estate.js';
import {planRoute} from './mapRoutes.js';
import {t} from './i18n.js';
import {boardingPoints as stages,carriagePoint,boardingRadius} from './carriage.js';

// The Rynek viewpoint, for instance, is some distance from the actual
// boarding point. Keep route endpoints on the surveyed carriage line.
const stopNames=['Court','Monastery of St Elijah','Lisznia','Drohobycz outskirts','Drohobycz','Drohobycz station','Inn'];
const carriageStops=stages.map((s,i)=>{
  const {x,z}=carriagePoint(s,1);
  return {x,z,label:stopNames[i],carriageStop:true};
});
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
const mode=c=>[c.inPalace?palaceLevel(c.palaceRise):'out',c.inCastle?c.castleLevel:'-',c.service,c.inSee,c.inChurch,c.mounted,!!c.boat,c.lakeFrozen].join('/');
const changedMount=(route,camera)=>(route.mode==='ride' && !camera.mounted) || (route.mode==='walk' && camera.mounted);
export function navigation(camera,status,stop,events=globalThis.document) {
  let lastMode='',lastCheck=0,origin,travelled=0;
  const touch=()=>camera.mapRevision=(camera.mapRevision||0)+1;
  function end() {
    camera.mapRoute=null;
    camera.journeyMetres=0;
    status.hidden=stop.hidden=true;
    touch();
  }
  function start(target,auto=false) {
    const previous=camera.mapRoute;
    const route=camera.mapRoute=planRoute(camera,target);
    if(previous?.target===target) {
      route.paused=previous.paused;
      route.rate=previous.rate;
      route.heading=previous.heading;
    }
    camera.journeyMetres=Math.hypot(camera.x-target.x,camera.z-target.z);
    route.auto=auto && route.points.length>1 && !camera.boat && !camera.carriage;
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
    const indoor=!!camera.inPalace;
    const distance=Math.hypot(target.x-camera.x,target.z-camera.z);
    if(target.carriageStop && distance<boardingRadius && !indoor && !camera.inSee && !camera.inChurch &&
      !camera.service && !camera.boat && !camera.water && !camera.footOnly) {
      end();
      events?.dispatchEvent(new Event('sarnowcarriagearrival'));
      return;
    }
    if(!target.carriageStop && Math.abs((target.railRise||0)-(camera.railRise||0))<.35 && distance<(route.auto ? .16 : (target.train || target.stationRoom) ? .65 : indoor ? 1.1 : 4) && !!target.inPalace===indoor &&
      (!indoor || target.level===palaceLevel(camera.palaceRise))) {
      end();
      events?.dispatchEvent(new Event('routearrival'));
      return;
    }
    if(lastMode!==mode(camera)) return start(target,route.auto);
    const dx=camera.x-origin[0],dz=camera.z-origin[1];
    if(!(route.auto && route.railway) && dx*dx+dz*dz>(indoor?.09:1)) {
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
    const text=[route.auto && t('Auto'),target.carriageStop && t('Carriage'),t(target.label),via[route.via] && t(via[route.via]),Math.ceil(metres)+' m'].filter(Boolean).join(' · ');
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

// Supply only a heading and a stride limit. Normal movement still handles
// gait, horse acceleration, doorways, gradients and every collision.
export function routeStep(camera,dt,manual,paused,assisted=false) {
  const route=camera.mapRoute;
  if(!route || (!route.auto && !assisted)) return 0;
  if(manual || camera.boat || camera.carriage) {
    route.auto=false;
    return 0;
  }
  if(paused || route.paused || changedMount(route,camera) || camera.stair || dt<=0) return 0;
  const {points}=route;
  while(points.length>1) {
    const dx=points[1][0]-camera.x,dz=points[1][1]-camera.z;
    const distance=Math.hypot(dx,dz);
    if(distance<.06) {
      points.shift();
      camera.mapRevision=(camera.mapRevision||0)+1;
      route.best=Infinity;
      route.stalled=0;
      continue;
    }
    const delta=Math.atan2(dx,-dz)-camera.yaw;
    const angle=Math.atan2(Math.sin(delta),Math.cos(delta));
    const turn=Math.min(Math.abs(angle),dt*2.8);
    camera.yaw+=Math.sign(angle)*turn;
    if(Math.abs(angle)>turn) return 0;
    if(distance<(route.best??Infinity)-.01) {
      route.best=distance;
      route.stalled=0;
    } else if((route.stalled+=dt)>1.2) {
      route.auto=false;
      route.stalled=0;
      return 0;
    }
    return distance;
  }
  // Wait for the map to replan after a threshold or a change of floor.
  if(mode(camera)===route.context && route.via!=='dismount') route.auto=false;
  return 0;
}
