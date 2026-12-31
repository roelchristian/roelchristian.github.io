import {atticRise,cellarRise} from './backStairPlan.js';
import {storey} from './palaceStairs.js';
import {palaceDestinations} from './mapRooms.js';
import {palaceLevel} from './palaceAccess.js';
import {views} from './estate.js';
import {planRoute} from './mapRoutes.js';
import {t} from './i18n.js';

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
const mode=c=>[c.inPalace?palaceLevel(c.palaceRise):'out',c.service,c.inSee,c.inChurch,c.mounted,!!c.boat,c.lakeFrozen].join('/');
export function navigation(camera,status,stop) {
  let lastMode='',lastCheck=0,origin,travelled=0;
  const touch=()=>camera.mapRevision=(camera.mapRevision||0)+1;
  function end() {
    camera.mapRoute=null;
    status.hidden=stop.hidden=true;
    touch();
  }
  function start(target) {
    camera.mapRoute=planRoute(camera,target);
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
    const rise=camera.palaceRise;
    if(camera.inPalace && rise>cellarRise+.02 && Math.min(Math.abs(rise),Math.abs(rise-storey),Math.abs(rise-atticRise))>.02) return;
    const now=performance.now();
    if(lastCheck && now-lastCheck<200) return;
    lastCheck=now;
    const {points,target}=route;
    const indoor=!!camera.inPalace;
    const distance=Math.hypot(target.x-camera.x,target.z-camera.z);
    if(distance<(indoor?1.1:4) && !!target.inPalace===indoor &&
      (!indoor || target.level===palaceLevel(camera.palaceRise))) return end();
    if(lastMode!==mode(camera)) return start(target);
    const dx=camera.x-origin[0],dz=camera.z-origin[1];
    if(dx*dx+dz*dz>(indoor?.09:1)) {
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
      if(best>(indoor?1.2:7) && travelled>(indoor?1.4:8)) return start(target);
      if(next) {
        points.splice(0,next,[camera.x,camera.z]);
        touch();
      }
    }
    let metres=distance;
    if(points.length>1) {
      metres=0;
      for(let i=1;i<points.length;i++) metres+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);
    }
    const text=[t(target.label),via[route.via] && t(via[route.via]),Math.ceil(metres)+' m'].filter(Boolean).join(' · ');
    if(status.textContent!==text) status.textContent=text;
  }
  stop.onclick=end;
  return {start,end,refresh};
}
