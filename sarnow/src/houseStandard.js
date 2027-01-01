import {summerTower} from './loggiaPlan.js';
// A private custom of the house. Use the same 1885 calendar as the table
// settings and birthday fireworks. The rope stays in place on ordinary days.
import {jozefBirthday} from './seasons.js';
import {palaceFloor} from './palaceThresholds.js';
import {buildStandard,ridge,mastZ,lanternZ,spindle} from './palaceFinials.js';
import {localMesh} from './mesh.js';

export function fliesStandard(day,minutes) {
  // St Joseph, Easter Sunday, Józef's birthday, harvest thanksgiving, Christmas.
  return (day===78 || day===95 || day===jozefBirthday || day===249 || day===359) &&
    minutes>=8*60 && minutes<(day===jozefBirthday?22:18)*60;
}

// Allow the whole sweep, even when the staff itself is off screen.
const vane={l:137,r:143,n:summerTower.z-3,f:summerTower.z+3,b:palaceFloor+summerTower.crown+.65,t:palaceFloor+summerTower.crown+1.65};
const lanternVane={l:-1.7,r:1.7,n:lanternZ-1.7,f:lanternZ+1.7,b:spindle-.35,t:spindle+.35};
const cloth={l:-4.6,r:4.6,n:mastZ-4.6,f:mastZ+4.6,b:ridge,t:ridge+6.5};
export function houseStandard(prepare) {
  // A single replaceable mesh shared by the main view and the lake reflection.
  // On ordinary days the pair of vanes needs rebuilding only when the bearing changes.
  let block,previousAngle,previousSpeed,previousFrame,previousRaised;
  return (seen,weather,minutes,seconds,still)=>{
    const raised=fliesStandard(weather.day,minutes);
    if(!seen(vane) && !seen(lanternVane) && !(raised && seen(cloth))) return;
    const speed=raised?(weather.windSpeed??0):0;
    const angle=weather.windSpeed===0?(previousAngle??0):(weather.windFrom??0)*Math.PI/180;
    const frame=still || !speed?0:Math.floor(seconds*18);
    if(previousAngle!==angle || previousSpeed!==speed || previousFrame!==frame || previousRaised!==raised) {
      const phase=frame/18*(3+Math.min(6,speed*.14));
      const mesh=localMesh(()=>buildStandard(angle,speed,phase,raised));
      block=prepare(mesh,block);
      previousAngle=angle;
      previousSpeed=speed;
      previousFrame=frame;
      previousRaised=raised;
    }
    return block;
  };
}
