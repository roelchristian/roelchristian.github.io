import {iceDay,advanceSurface,readSurface} from './lakeIce.js';
import {windValue,localWind,fixedTemperature,weatherModes,forecast,climateChoices,defaults,weatherAt} from './weather.js';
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
  let held=fixedTemperature(params.get('temp')),surface=null;
  let wind={speed:windValue('speed',params.get('wind')),from:windValue('from',params.get('from'))};
  const requested=params.get('weather');
  let mode=Object.hasOwn(weatherModes,requested)?requested:'auto',spell=null;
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
  const instant=()=>serial*1440+Math.floor(minutes);
  function checkpoint(w) {
    const {cold,frozen,wet,roof,groundTemp}=w;
    surface={at:instant(),cold,frozen,wet,roof,groundTemp,cover:w.cycle[3]};
  }
  function startSurface() {
    lake??=iceDay(day,phase,serial,seed,options);
    const m=Math.floor(minutes);
    checkpoint({...weatherAt(day,m,serial,seed,options),...lake(m)});
  }
  function airAt(time) {
    const n=Math.floor(time/1440),back=serial-n;
    const date=!back?day:options.seasonDays?
      tourDay(((phase-back/options.seasonDays)%4+4)%4,options.seasonDays):
      1+((day-1-back)%365+365)%365;
    const air=weatherAt(date,time%1440,n,seed,options,held);
    return forecast(air,{ice:0},mode,spell,time,held);
  }
  function temperatureReport(time) {
    // Sample brief showers more often than a steady front. Commit only
    // whole steps so changing frame rate never changes the accumulation.
    const step=mode==='showers' || mode==='flurries'?5:60;
    while(surface.at+step<=time)
      surface=advanceSurface(surface,airAt(surface.at+step/2),step,options.seasonDays);
    const remaining=time-surface.at;
    const current=remaining?advanceSurface(surface,airAt(surface.at+remaining/2),remaining,options.seasonDays):surface;
    return readSurface(current,airAt(time));
  }
  function tick() {
    if(held!==null && !surface) startSurface();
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
    get wind(){return {...wind};},
    setWind(key,value) {
      const next=windValue(key,value);
      if((next===null && value!==null) || !Object.hasOwn(wind,key) || wind[key]===next) return;
      tick();
      wind={...wind,[key]:next};
      report=null;
    },
    get temperature(){return held;},
    setTemperature(value) {
      const next=fixedTemperature(value);
      if((next===null && value!==null) || next===held) return;
      tick();
      checkpoint(this.weather);
      held=next;
      report=null;
    },
    get weatherMode(){return mode;},
    setWeather(value) {
      if(!Object.hasOwn(weatherModes,value) || value===mode) return;
      tick();
      const {wet,roof}=this.weather;
      if(surface) checkpoint(this.weather);
      mode=value;
      spell=mode==='auto'?null:{start:serial*1440+Math.floor(minutes),wet,roof};
      report=null;
    },
    configure(values) {
      const next={...defaults};
      for(const [name,choices] of Object.entries(climateChoices))
        if(choices.includes(values[name])) next[name]=values[name];
      if(Object.keys(next).every(k=>next[k]===options[k])) return;
      tick();
      if(surface) checkpoint(this.weather);
      options=next;
      invalidate();
    },
    shuffle(){
      tick();
      if(surface) checkpoint(this.weather);
      seed=newSeed();
      invalidate();
    },
    get weather(){
      const minute=Math.floor(minutes);
      if(!report || stamp!==minute) {
        const time=instant();
        if(held!==null && !surface) startSurface();
        if(surface) {
          if(mode!=='auto' && !spell) spell={start:time,wet:surface.wet,roof:surface.roof};
          report=localWind(temperatureReport(time),time,seed,options,mode,wind);
          stamp=minute;
          return report;
        }
        lake??=iceDay(day,phase,serial,seed,options);
        const history=lake(minute);
        // Links start during an established spell. Let it continue
        // accumulating as the clock runs, just like a manual selection.
        if(mode!=='auto' && !spell) spell={start:time-120,wet:0,roof:history.roof};
        report=forecast(weatherAt(day,minute,serial,seed,options),history,mode,spell,time);
        localWind(report,time,seed,options,mode,wind);
        stamp=minute;
      }
      return report;
    },
    snapshot(){
      if(surface || held!==null) void this.weather;
      return {minutes,day,running,speed,phase,serial,seed,mode,spell,held,surface,wind:{...wind}};
    },
    restoreCycle(saved){
      if(Object.hasOwn(weatherModes,saved.mode)) mode=saved.mode;
      const s=saved.spell;
      spell=s && Number.isSafeInteger(s.start) && [s.wet,s.roof].every(v=>Number.isFinite(v) && v>=0 && v<=1)?s:null;
      if(Number.isFinite(saved.phase) && saved.phase>=0 && saved.phase<4 &&
         (dayAt(saved.phase)===day || tourDay(saved.phase,options.seasonDays)===day))
        phase=saved.phase;
      if(Number.isSafeInteger(saved.serial) && saved.serial>0) serial=saved.serial;
      if(Object.hasOwn(saved,'held')) held=fixedTemperature(saved.held);
      if(saved.wind) wind={speed:windValue('speed',saved.wind.speed),from:windValue('from',saved.wind.from)};
      const v=saved.surface;
      surface=v && Number.isSafeInteger(v.at) && v.at<=instant() && instant()-v.at<60 &&
        typeof v.frozen==='boolean' && Number.isFinite(v.cold) && v.cold>=0 && v.cold<=34 &&
        Number.isFinite(v.groundTemp) && Math.abs(v.groundTemp)<65 &&
        [v.wet,v.roof,v.cover].every(n=>Number.isFinite(n) && n>=0 && n<=1)?{...v}:null;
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
      spell=surface=null;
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
      const next=((value%1440)+1440)%1440;
      if(held!==null && !surface) startSurface();
      if(surface && next<minutes) {
        checkpoint(this.weather);
        surface.at=serial*1440+Math.floor(next);
        report=null;
      }
      minutes=next;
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
