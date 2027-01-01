import {iceDay,settledDepth,conditionSurface,advanceSurface,readSurface} from './lakeIce.js';
import {windValue,localWind,fixedTemperature,weatherModes,forecast,climateChoices,defaults,weatherAt} from './weather.js';
import {civilDate,cl,sl,openingDay,startDay,sunPath,phaseOf,dayAt,tourDay} from './seasons.js';

// The estate keeps local solar time. Water, riding and other motion keep
// real seconds even when a whole day passes in less than half a minute.
export const speeds=[1,60,300,900,3600];
const defaultSpeed=60;
export function estateClock(params=new URLSearchParams(),now=()=>performance.now()) {
  const start=/^([01]\d|2[0-3]):([0-5]\d)$/.exec(params.get('time'));
  let minutes=start ? 60*Number(start[1])+Number(start[2]) : 15*60;
  let day=startDay(params);
  const entry=params.get('view');
  if(!start && (entry==='sunrise' || entry==='sunset')) {
    const {rise,set}=sunPath(day);
    minutes=entry==='sunrise'?rise-22:set-54;
  }
  let phase=phaseOf(day),serial=day;
  let options={...defaults},report,stamp,lake,snowBase=null;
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
    if(lake && !surface) {
      const {snowFall,snowLoss}=lake(1440);
      snowBase={serial:serial+1,snowFall,snowLoss};
    }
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
  let previous=now(), hidden=false, seeks=0, dateEdits=0;
  const instant=()=>serial*1440+Math.floor(minutes);
  function checkpoint(w) {
    const {cold,frozen,wet,roof,groundTemp,snowFall,snowLoss}=w;
    surface={at:instant(),glaze:w.glaze??0,cold,frozen,wet,roof,groundTemp,snowDepth:settledDepth(w),cover:w.cover??w.cycle[3],snowFall,snowLoss};
  }
  function startSurface() {
    lake??=iceDay(day,phase,serial,seed,options,snowBase);
    const m=Math.floor(minutes);
    if(mode!=='auto' && !spell) {
      const duration=held===null?120:0;
      spell={start:instant()-duration,wet:0,roof:lake(m).roof};
    }
    // Replace the final part of the reconstructed history with the
    // selected front. Do not count those hours twice on the lake.
    const back=held===null && spell?Math.min(120,Math.max(0,instant()-spell.start)):0;
    checkpoint(lake(m-back));
    surface.at-=back;
    if(held!==null) surface=conditionSurface(surface,held);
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
    const step=mode==='showers' || mode==='flurries'?5:15;
    while(surface.at+step<=time)
      surface=advanceSurface(surface,airAt(surface.at+step/2),step,options.seasonDays);
    const remaining=time-surface.at;
    // Use a fixed sample for each complete or partial interval. Moving
    // the midpoint during a passing flurry could unbury a print.
    const current=remaining?advanceSurface(surface,airAt(surface.at+step/2),remaining,options.seasonDays):surface;
    const w=readSurface(current,airAt(time));
    if(held===null && w.sky[1]>0) w.fx[1]=w.wet=Math.max(w.wet,.36*w.sky[1]);
    return w;
  }
  // Anchor the Moon to the chosen date and advance one lunar day per
  // elapsed day. Interpolate the seasonal orbit across skipped dates
  // so the Moon does not jump at midnight in a short year.
  function completeReport(w,time) {
    // Hoarfrost whitens exposed grass without adding snow to the roofs.
    w.rime=Math.min(1,Math.max(0,(-Math.max(w.temp,w.groundTemp)-1)/17))*(1-w.cycle[3]);
    w.lunarDay=serial;
    if(options.seasonDays) {
      const next=tourDay((phase+1/options.seasonDays)%4,options.seasonDays);
      const step=(next-day+365)%365;
      w.skippedDays=step-1;
    }
    return localWind(w,time,seed,options,mode,wind);
  }
  function tick(travelRate) {
    if(!surface && (held!==null || mode!=='auto')) startSurface();
    const t=now();
    if(running && !hidden) {
      minutes+=Math.max(0,t-previous)*(travelRate??speed)/60000;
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
      if(!surface || surface.at!==instant()) checkpoint(this.weather);
      held=next;
      if(held!==null) surface=conditionSurface(surface,held);
      report=null;
    },
    get weatherMode(){return mode;},
    setWeather(value) {
      if(!Object.hasOwn(weatherModes,value) || value===mode) return;
      tick();
      const {wet,roof}=this.weather;
      if(!surface || surface.at!==instant()) checkpoint(this.weather);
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
        if(!surface && (held!==null || mode!=='auto')) startSurface();
        if(surface) {
          if(mode!=='auto' && !spell) spell={start:time,wet:surface.wet,roof:surface.roof};
          report=completeReport(temperatureReport(time),time);
          stamp=minute;
          return report;
        }
        lake??=iceDay(day,phase,serial,seed,options,snowBase);
        const history=lake(minute);
        report=completeReport(forecast(weatherAt(day,minute,serial,seed,options),history,mode,spell,time),time);
        stamp=minute;
      }
      return report;
    },
    snapshot(){
      if(surface || held!==null || mode!=='auto') void this.weather;
      return {minutes,day,running,speed,phase,serial,seed,mode,spell,held,surface,snowBase,conditioned:true,wind:{...wind}};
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
      const total=n=>Number.isFinite(n) && n>=0?n:0;
      if(surface) {
        surface.glaze=Number.isFinite(v.glaze)?Math.max(0,Math.min(1,v.glaze)):0;
        surface.snowDepth=settledDepth(surface);
        surface.snowFall=total(surface.snowFall);
        surface.snowLoss=total(surface.snowLoss);
      }
      const base=saved.snowBase;
      snowBase=base && Number.isSafeInteger(base.serial) && base.serial<=serial ?
        {serial:base.serial,snowFall:total(base.snowFall),snowLoss:total(base.snowLoss)}:null;
      // Only older visits lack the initial thermal adjustment.
      if(surface && held!==null && !saved.conditioned) surface=conditionSurface(surface,held);
      if(Number.isInteger(saved.seed) && saved.seed>=0 && saved.seed<4294967296) seed=saved.seed;
      invalidate();
    },
    get dateEdits(){return dateEdits;},
    get seeks(){return seeks;},
    get day(){return day;},
    setDay(value){
      if(!Number.isInteger(value) || value<1 || value>365) return;
      tick();
      seeks++;
      dateEdits++;
      day=value;
      phase=phaseOf(day);
      serial=day;
      spell=surface=snowBase=null;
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
      if(!surface && (held!==null || mode!=='auto')) startSurface();
      if(surface && next<minutes) {
        if(surface.at!==instant()) checkpoint(this.weather);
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
// Short lunar series (degrees, J2000.0). The estate uses local solar
// time at 49.4 N. Approximate the Galician meridian by 22 E. This is a
// lighting model, not a prediction of eclipses or occultations.
const rad=Math.PI/180, epoch=(civilDate(1).getTime()-Date.UTC(2000,0,1,12))/86400000;
const sind=a=>Math.sin(a*rad);
const obliquity=23.453*rad;
const ce=Math.cos(obliquity),se=Math.sin(obliquity);
function solarLongitude(d) {
  const g=357.529+.98560028*d;
  return 280.459+.98564736*d+1.915*sind(g)+.020*sind(2*g);
}
export function lunarPosition(minutes,serial,orbit=serial) {
  const d=epoch+serial-1+minutes/1440-22/360;
  const D=297.8502+12.19074912*d;
  const M=357.5291+.98560028*d;
  const m=134.9634+13.06499295*d;
  const F=93.2721+13.22935024*d;
  const longitude=218.31645+13.17639648*d+
    6.289*sind(m)+1.274*sind(2*D-m)+.658*sind(2*D)+.214*sind(2*m)
    -.186*sind(M)-.114*sind(2*F)+.059*sind(2*D-2*m)+.057*sind(2*D-M-m)
    +.053*sind(2*D+m)+.046*sind(2*D-M)+.041*sind(m-M)-.035*sind(D);
  const lat=rad*(5.128*sind(F)+.280*sind(m+F)+.277*sind(m-F)+.173*sind(2*D-F)
    +.055*sind(2*D+F-m)+.046*sind(2*D-F-m)+.033*sind(2*D+F)+.017*sind(2*m+F));
  const elongation=(longitude-solarLongitude(d))*rad;
  const fraction=(1-Math.cos(elongation)*Math.cos(lat))*.5;
  // Compressed seasons advance the Sun along the ecliptic faster than
  // the phase clock. Retain the angular separation of the two bodies.
  const sunLon=solarLongitude(d+orbit-serial)*rad;
  const lon=sunLon+elongation;
  const x=Math.cos(lon)*Math.cos(lat),y=Math.sin(lon)*Math.cos(lat),z=Math.sin(lat);
  const sd=y*se+z*ce;
  const hourAngle=(minutes-720)*Math.PI/720;
  const sidereal=hourAngle+Math.atan2(ce*Math.sin(sunLon),Math.cos(sunLon));
  // The terminator must follow the same continuous orbit as the Moon,
  // even when a whole season is condensed into a single day.
  const sinDec=se*Math.sin(sunLon),cosDec=Math.sqrt(1-sinDec*sinDec);
  const noon=cosDec*Math.cos(hourAngle);
  const moonSun=[sl*noon-cl*sinDec,cl*noon+sl*sinDec,cosDec*Math.sin(hourAngle)];
  const c=Math.cos(sidereal),s=Math.sin(sidereal);
  const meridian=x*c+(y*ce-z*se)*s;
  const south=sl*meridian-cl*sd, west=x*s-(y*ce-z*se)*c;
  // Topocentric parallax matters most at moonrise. Distance in Earth radii.
  const distance=60.36-3.28*Math.cos(m*rad)-.58*Math.cos((2*D-m)*rad)-.46*Math.cos(2*D*rad);
  const up=cl*meridian+sl*sd-1/distance;
  const length=Math.hypot(south,up,west);
  const moon=[south/length,up/length,west/length];
  return {moon,moonSun,fraction,sidereal,radius:.2725/(distance*length)};
}

export function daylight(minutes,date=openingDay,weather) {
  const {sd,cd}=sunPath(date);
  const hour=minutes/60, angle=(hour-12)*Math.PI/12;
  const meridian=cd*Math.cos(angle);
  const y=cl*meridian+sl*sd;
  const solar=[sl*meridian-cl*sd,y,cd*Math.sin(angle)];
  const serial=weather?.lunarDay??date;
  const orbit=weather?.skippedDays==null?serial:date+weather.skippedDays*minutes/1440;
  const {moon,moonSun,fraction,sidereal,radius}=lunarPosition(minutes,serial,orbit);
  const dusk=1-ramp(-.095,.05,y);
  const day=ramp(-.16,.29,y);
  const warm=ramp(-.14,.015,y)*(1-ramp(.015,.39,y));
  // The high clouds still catch light when the valley is in shadow.
  // Refraction lifts the visible limb only, leaving solar time, weather
  // and the shadow projection on the original astronomical path.
  const evening=ramp(-.32,.32,solar[2]);
  const lift=.0091*(1-ramp(-.018,.115,y));
  const colour=ramp(-.18,-.035,y)*(1-ramp(.028,.295,y));
  const direct=ramp(.005,.134,y), gold=ramp(.034,.42,y);
  // Strong extinction low on the horizon. A half disc throws much
  // less than half the light of a full Moon. Values are display tints.
  const altitude=Math.max(0,moon[1]);
  const lunar=fraction**2.45*ramp(.0,.16,altitude)*Math.sqrt(altitude);
  const sunlight=y>=0;
  const sun=sunlight?solar:altitude>0?moon:solar.map(v=>-v);
  const ray=lunar*(1-ramp(-.20,-.035,y));
  const beam=[(.98-.33*gold)*direct+.101*ray,
              (.38+.16*gold)*direct+.131*ray,
              (.12+.25*gold)*direct+.171*ray];

  // Twilight persists near the June solstice. In winter the Sun
  // descends much farther and the valley spends longer in deep night.
  const deep=1-ramp(-.31,-.065,y);
  const cloud=weather?.sky?.[0]??0, haze=weather?.sky?.[3]??0;
  const snow=weather?.cycle?.[3]??0;
  const clear=(1-ramp(.32,.98,cloud))*(1-.74*haze);
  const diffuse=lunar*(.11+.89*clear)*(1+.25*snow);
  const floor=(.063+.038*ramp(-.72,-.23,y))*(1-.26*cloud*cloud);
  const blue=floor+.094*diffuse;
  const transmission=clear*(1-.92*(weather?.fog??0));
  const sunBand=[lift,evening,colour,transmission];
  const goldHour=warm*transmission;
  const cool=colour*(1-evening)*.043;
  const ambient=[.18+.82*day+(.156+.056*evening)*goldHour-cool,
    .235+.765*day+.019*goldHour,.335+.665*day+cool-.041*goldHour];
  // Let the house and trees catch the first low, amber light before
  // the colour of direct sunlight approaches its midday value.
  const low=direct*(1-ramp(.018,.235,y));
  beam[1]+=(.12-.062*evening)*low;
  beam[2]+=.051*(1-evening)*low;
  for(let i=0;i<3;i++) {
    ambient[i]+=deep*(blue*(.82+.285*i)-ambient[i]);
    beam[i]*=1-deep*(1-clear);
  }
  const nightSky=1-deep*(1-(.22+.20*ramp(-.65,-.21,y)+.39*diffuse)*(1-.38*cloud*cloud));
  return {hour,solar,sun,sunBand,dusk,ambient,beam,moon,moonSun,fraction,sidereal,radius,nightSky,lunar,deep};
}
