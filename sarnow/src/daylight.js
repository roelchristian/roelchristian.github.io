import {iceDay} from './lakeIce.js';
import {climateChoices,defaults,weatherAt} from './weather.js';
import {cl,sl,openingDay,startDay,sunPath,phaseOf,dayAt,tourDay} from './seasons.js';

// The estate keeps local solar time. Water, riding and other motion keep
// real seconds even when a whole day passes in less than half a minute.
export const speeds=[1,60,300,900,3600];
const defaultSpeed=60;
export function estateClock(params=new URLSearchParams(),now=()=>performance.now()) {
  const start=/^([01]\d|2[0-3]):([0-5]\d)$/.exec(params.get('time'));
  let minutes=start ? 60*Number(start[1])+Number(start[2]) : 15*60;
  let day=startDay(params);
  let phase=phaseOf(day),serial=day;
  let options={...defaults},report,stamp,lake;
  const newSeed=()=>Math.floor(Math.random()*4294967296);
  let seed=newSeed();
  function invalidate() {
    lake=report=null;
  }
  function advance(count) {
    if(!count) return;
    serial+=count;
    if(options.seasonDays===0) {
      day=1+(day-1+count)%365;
      phase=phaseOf(day);
    } else {
      // Keep the fractional position across midnight and saved visits.
      phase=(phase+count/options.seasonDays)%4;
      if(Math.abs(phase-Math.round(phase))<1e-10) phase=Math.round(phase)%4;
      day=tourDay(phase,options.seasonDays);
    }
    invalidate();
  }
  const lapse=Number(params.get('lapse')??defaultSpeed);
  let running=speeds.includes(lapse), speed=running?lapse:defaultSpeed;
  let previous=now(), hidden=false, seeks=0;
  function tick() {
    const t=now();
    if(running && !hidden) {
      minutes+=Math.max(0,t-previous)*speed/60000;
      advance(Math.floor(minutes/1440));
      minutes%=1440;
    }
    previous=t;
    return minutes;
  }
  return {
    get options(){return options;},
    configure(values) {
      const next={...defaults};
      for(const [name,choices] of Object.entries(climateChoices))
        if(choices.includes(values[name])) next[name]=values[name];
      if(Object.keys(next).every(k=>next[k]===options[k])) return;
      tick();
      options=next;
      invalidate();
    },
    shuffle(){seed=newSeed();invalidate();},
    get weather(){
      const minute=Math.floor(minutes);
      if(!report || stamp!==minute) {
        lake??=iceDay(day,phase,serial,seed,options);
        report={...weatherAt(day,minute,serial,seed,options),...lake(minute)};
        stamp=minute;
      }
      return report;
    },
    snapshot(){return {minutes,day,running,speed,phase,serial,seed};},
    restoreCycle(saved){
      if(Number.isFinite(saved.phase) && saved.phase>=0 && saved.phase<4 &&
         (dayAt(saved.phase)===day || tourDay(saved.phase,options.seasonDays)===day))
        phase=saved.phase;
      if(Number.isSafeInteger(saved.serial) && saved.serial>0) serial=saved.serial;
      if(Number.isInteger(saved.seed) && saved.seed>=0 && saved.seed<4294967296) seed=saved.seed;
      invalidate();
    },
    get seeks(){return seeks;},
    get day(){return day;},
    setDay(value){
      if(!Number.isInteger(value) || value<1 || value>365) return;
      tick();
      seeks++;
      day=value;
      phase=phaseOf(day);
      serial=day;
      invalidate();
    },
    get minutes(){return minutes;},
    get running(){return running;},
    get speed(){return speed;},
    tick,
    setHidden(value){tick(); hidden=value;},
    setMinutes(value){
      if(!Number.isFinite(value)) return;
      seeks++;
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
