import {cl,sl,openingDay,startDay,sunPath} from './seasons.js';

// The estate keeps local solar time. Water, riding and other motion keep
// real seconds even when a whole day passes in less than half a minute.
export const speeds=[1,60,300,900,3600];
export function estateClock(params=new URLSearchParams(),now=()=>performance.now()) {
  const start=/^([01]\d|2[0-3]):([0-5]\d)$/.exec(params.get('time'));
  let minutes=start ? 60*Number(start[1])+Number(start[2]) : 15*60;
  let day=startDay(params);
  const lapse=Number(params.get('lapse'));
  let running=speeds.includes(lapse), speed=running?lapse:300;
  let previous=now(), hidden=false;
  function tick() {
    const t=now();
    if(running && !hidden) {
      minutes+=Math.max(0,t-previous)*speed/60000;
      day=1+(day-1+Math.floor(minutes/1440))%365;
      minutes%=1440;
    }
    previous=t;
    return minutes;
  }
  return {
    get day(){return day;},
    setDay(value){
      if(!Number.isInteger(value) || value<1 || value>365) return;
      tick();
      day=value;
    },
    get minutes(){return minutes;},
    get running(){return running;},
    get speed(){return speed;},
    tick,
    setHidden(value){tick(); hidden=value;},
    setMinutes(value){
      if(!Number.isFinite(value)) return;
      previous=now();
      minutes=((value%1440)+1440)%1440;
      running=false;
    },
    setRunning(value){tick(); running=!!value;},
    setSpeed(value){if(speeds.includes(value)) {tick(); speed=value;}}
  };
}

// The atlas axes are south, up and west respectively.
function ramp(lo,hi,x) {
  const t=Math.min(1,Math.max(0,(x-lo)/(hi-lo)));
  return t*t*(3-2*t);
}
export function daylight(minutes,date=openingDay) {
  const {sd,cd}=sunPath(date);
  const hour=minutes/60, angle=(hour-12)*Math.PI/12;
  const meridian=cd*Math.cos(angle);
  const y=cl*meridian+sl*sd;
  const solar=[sl*meridian-cl*sd,y,cd*Math.sin(angle)];
  // A full moon opposite the sun. Exchange shadow casters while the
  // directional component is dark, retaining diffuse twilight.
  const sun=y>=0 ? solar : solar.map(v=>-v);
  const dusk=1-ramp(-.095,.05,y);
  const day=ramp(-.16,.29,y);
  const warm=ramp(-.14,.015,y)*(1-ramp(.015,.39,y));
  const ambient=[.18+.82*day+.19*warm,.235+.765*day+.038*warm,.335+.665*day-.038*warm];
  const direct=ramp(.005,.17,y), gold=ramp(.055,.45,y);
  const moon=1-ramp(-.28,-.055,y);
  const beam=[(.98-.33*gold)*direct+.092*moon,
              (.38+.16*gold)*direct+.139*moon,
              (.12+.25*gold)*direct+.246*moon];
  return {hour,solar,sun,dusk,ambient,beam};
}
