import {climateChoices} from './weather.js';
import {COATS} from './coats.js';

// Keep only explicit choices so the touch and motion defaults can follow
// the device. Appearance has its own pre-paint storage key in index.html.
const key='sarnow-settings';
export function parsePreferences(text) {
  let saved;
  try { saved=JSON.parse(text); } catch { return {}; }
  if(!saved || typeof saved!=='object') return {};
  const result={};
  if(['compact','standard','expanded'].includes(saved.mapSize)) result.mapSize=saved.mapSize;
  if(['auto','north','heading'].includes(saved.mapOrientation)) result.mapOrientation=saved.mapOrientation;
  if(['basic','detailed','max'].includes(saved.detail)) result.detail=saved.detail;
  if(['en','pl','de'].includes(saved.language)) result.language=saved.language;
  for(const [name,choices] of Object.entries(climateChoices))
    if(choices.includes(saved[name])) result[name]=saved[name];
  for(const name of ['minimap','mapElevation','pads','swipeLook','hints','birdCalls','followRoads','thirdPerson','winterCoat','reducedMotion','renderStats','lockResolution']) {
    if(typeof saved[name]==='boolean') result[name]=saved[name];
  }
  if(COATS.some(c=>c.id===saved.coat)) result.coat=saved.coat;
  const {fov,sensitivity}=saved;
  if(Number.isInteger(fov) && fov>=45 && fov<=85) result.fov=fov;
  if(Number.isInteger(sensitivity) && sensitivity>=50 && sensitivity<=200 && sensitivity%10===0)
    result.sensitivity=sensitivity;
  return result;
}

export function preferences(touch,systemMotion) {
  let chosen={};
  try { chosen=parsePreferences(localStorage.getItem(key)); } catch {}
  function save() {
    try {
      if(Object.keys(chosen).length) localStorage.setItem(key,JSON.stringify(chosen));
      else localStorage.removeItem(key);
    } catch {} // Private windows may allow changes only for this visit.
  }
  return {
    current:()=>({detail:'basic',minimap:true,mapElevation:false,mapSize:'standard',mapOrientation:'auto',pads:touch,swipeLook:touch,hints:true,birdCalls:true,followRoads:true,thirdPerson:false,winterCoat:false,renderStats:false,lockResolution:false,reducedMotion:systemMotion.matches,
      coat:COATS[0].id,fov:57,sensitivity:100,...chosen}),
    set(name,value) { chosen[name]=value; save(); },
    reset() { chosen={}; save(); }
  };
}