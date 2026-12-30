import {climate,sunPath} from './seasons.js';

export const climateChoices={
  seasonDays:[1,3,5,10,20,0],
  severity:['Mild','Typical','Harsh','Extreme'],
  variability:['Off','Low','Natural','High']
};
// GUS, Mały Rocznik Statystyczny 1938, table 5. The Kraków 1886–1910
// envelope contains the Lwów readings in the same series.
export const temperatureLimits={min:-31.4,max:35.5};
export function fixedTemperature(value) {
  if(typeof value==='string' && /^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(value.trim()))
    value=Number(value.trim().replace(',','.'));
  if(!Number.isFinite(value)) return null;
  const {min,max}=temperatureLimits;
  return Math.round(clamp(value,min,max)*10)/10;
}
export const defaults={seasonDays:10,severity:'Typical',variability:'Natural'};
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
function ramp(a,b,x) {
  const t=clamp((x-a)/(b-a));
  return t*t*(3-2*t);
}

// Sample independent, smoothly joined sequences at simulated time. The
// number of frames, delays between ticks and rendering speed are immaterial.
function front(seed,channel,t) {
  const sample=k=>{
    let n=seed^Math.imul(channel,0x9e3779b1)^Math.imul(k,0x85ebca6b);
    n=Math.imul(n^(n>>>16),0x7feb352d);
    n=Math.imul(n^(n>>>15),0x846ca68b);
    return ((n^(n>>>16))>>>0)/4294967296;
  };
  const k=Math.floor(t),f=ramp(0,1,t-k);
  return sample(k)*(1-f)+sample(k+1)*f;
}

export function weatherAt(day,minute,serial,seed,options=defaults,held=null) {
  const profile=climate(day);
  const {mean,rainfall,cycle}=profile;
  const severity=climateChoices.severity.indexOf(options.severity);
  const variation=climateChoices.variability.indexOf(options.variability);
  const strength=[.55,1,1.35,1.8][severity];
  const spread=[0,.48,1,1.42][variation];
  const t=serial+minute/1440;
  const field=(id,period,when=t)=>front(seed,id,when/period);
  const summer=clamp((mean-7)/11,-1,1);
  // Slow air masses set the temperature anomaly. Occasional stronger
  // departures give several consecutive hours of exceptional heat or frost.
  const air=when=>{
    const block=field(1,2.3,when)*2-1;
    const short=field(2,.82,when)*2-1;
    const tail=Math.sign(block)*Math.abs(block)**8;
    return (block*3.7+short*2.6+tail*7.4)*(1-.17*summer);
  };
  const normal=mean+[-2.1,0,1.7,3.4][severity]*summer;
  const anomaly=spread*strength;
  // Temper an out-of-season cold snap in high summer and vice versa.
  const departure=when=>clamp(anomaly*air(when),-23+13*summer,18+8*summer);
  const daily=normal+departure(t);
  const wetSeason=clamp((rainfall-28)/95);
  const moisture=.65*field(3,.76)+.35*field(4,.23);
  const cloud=clamp(.27+spread*(1.32*(moisture-.4)+.12*wetSeason));
  const peak=field(6,.17);
  const rain=clamp(ramp(.66-.075*wetSeason,.88-.05*wetSeason,moisture)
    *spread*strength*(.44+.62*peak)*(.88+.22*wetSeason));
  const warmth=Math.cos(2*Math.PI*(minute/1440-.625));
  // The 1886–1910 Kraków station maxima and minima bound the simulation.
  const {min,max}=temperatureLimits;
  const temp=held??clamp(daily+(4.4+summer*1.3)*warmth*(1-.55*cloud),min,max);
  const snowFraction=1-ramp(-1,2,temp);
  const showers=rain*(1-snowFraction),flakes=rain*snowFraction;
  // A still, damp night favours shallow banks of vapour at sunrise.
  // Use the local sun throughout the year, including the short winters.
  const dawn=minute-sunPath(day).rise;
  const mist=clamp(spread*ramp(.41,.84,.74*field(5,1.3)+.26*moisture))
    *ramp(-140,8,dawn)*(1-ramp(29,197,dawn))*(1-ramp(.01,.26,rain));
  // Convective cells pass more quickly than the enclosing wet front.
  const storm=ramp(.42,.83,showers)*ramp(14,23,temp)*ramp(.42,.8,field(7,.085));
  const haze=clamp(.75*rain+.43*mist+.53*ramp(28,36,temp));
  // Ground cover responds more slowly than falling snow. A single cold
  // evening cannot turn a green field white, or a noon thaw clear a drift.
  const ground=normal+(departure(t-1)+departure(t-.5)+departure(t))/3;
  cycle[3]=clamp(1-ramp(-1.65,2.3,ground)+.3*flakes);
  profile.groundTemp=ground;
  const heat=ramp(24,34,temp);
  const condition=storm>.16?'Thunderstorm':mist>.26?'Morning mist':flakes>.6?'Heavy snow':flakes>.08?'Snow':
    showers>.66?'Downpour':showers>.08?'Rain':temp<=-15?'Severe frost':
    temp>=31?'Extreme heat':temp<0?'Frost':mist>.12?'Mist':
    cloud>.63?'Overcast':cloud>.37?'Cloudy':'Fair';
  return {...profile,temp,condition,sky:[clamp(cloud+.2*storm),showers,flakes,haze],heat,mist,storm};
}

// These are visit controls. A fixed sky leaves the seasonal clock and
// the underlying temperature history of the lake intact.
export const weatherModes={
  auto:'Automatic',clear:'Clear',partly:'Partly cloudy',overcast:'Overcast',
  haze:'Haze',mist:'Morning mist',fog:'Dense fog',drizzle:'Drizzle',
  showers:'Passing showers',light:'Light rain',heavy:'Heavy rain',storm:'Thunderstorm',
  sleet:'Sleet',flurries:'Snow flurries',snow:'Snowfall',blizzard:'Heavy snow'
};
const skies={
  partly:[.46,0,0,.055],haze:[.14,0,0,.52],fog:[.91,0,0,.96],
  drizzle:[.89,.088,0,.42],showers:[.62,.48,0,.31],
  sleet:[.97,.32,.32,.53],flurries:[.63,0,.18,.25],blizzard:[1,0,1,.92],
  clear:[.035,0,0,.012],overcast:[.96,0,0,.17],light:[.78,.23,0,.26],
  heavy:[.98,.91,0,.69],mist:[.23,0,0,.35],snow:[.94,0,.79,.56],storm:[1,.97,0,.79]
};

// Unevenly spaced breaks between cells, in estate minutes.
function passingCell(d) {
  return ramp(-.55,.67,.74*Math.cos(d*.132)+.48*Math.cos(d*.057));
}

// A held thermometer takes precedence over a weather preset. Keep
// the selected front so warming a snowfall brings rain and cooling it
// again restores snow, without changing the user's weather selection.
export function forecast(profile,history,mode,spell,minute,held=null) {
  const w={...profile,...history};
  if(mode!=='auto') {
    w.condition=weatherModes[mode];
    w.sky=skies[mode];
    const passing=mode==='showers' || mode==='flurries';
    if(passing) {
      const cell=passingCell(minute-spell.start);
      w.sky=[.45+.43*cell,w.sky[1]*cell,w.sky[2]*cell,.1+.26*cell];
    }
    if(held!==null) {
      const [cloud,rain,snow,haze]=w.sky;
      const amount=rain+snow,liquid=ramp(-1,2,held);
      w.sky=[cloud,amount*liquid,amount*(1-liquid),clamp(haze+.53*ramp(28,36,held))];
      w.storm=mode==='storm'?ramp(8,14,held):0;
      if(amount) {
        if(liquid>0 && liquid<1) w.condition='Sleet';
        else if(!liquid && rain) w.condition=mode==='showers'?'Snow flurries':'Snowfall';
        else if(liquid && snow) w.condition=mode==='flurries'?'Passing showers':amount>.5?'Heavy rain':'Light rain';
        else if(mode==='storm' && w.storm<=.16) w.condition='Heavy rain';
      }
      w.mist=Number(mode==='mist' || mode==='fog');
      w.temp=held;
      w.heat=ramp(24,34,held);
    } else {
      w.storm=Number(mode==='storm');
      w.mist=Number(mode==='mist' || mode==='fog');
      if(mode==='sleet') w.temp=.5;
      else if(skies[mode][2]) w.temp=Math.min(-.6,w.temp);
      else if(skies[mode][1]) w.temp=Math.max(w.storm?14:2,w.temp);
      w.heat=ramp(24,34,w.temp);
      // Preserve the previous spell's surface state while the new sky
      // takes effect. A paused clock holds the amount of water and snow.
      const elapsed=Math.max(0,minute-spell.start);
      const {wet,roof}=spell;
      if(passing) {
        // Hold moisture through the breaks. Integrate the recent cells
        // in short steps, with bounded work even after a long visit.
        const start=Math.max(0,elapsed-240);
        w.wet=wet*Math.exp(-start/145);
        w.roof=roof*Math.exp(-start*.00065*Math.max(0,w.temp));
        for(let m=start;m<elapsed;m+=5) {
          const dt=Math.min(5,elapsed-m);
          const cell=passingCell(m+.5*dt);
          const rain=skies[mode][1]*cell,snow=skies[mode][2]*cell;
          w.roof=clamp(w.roof*Math.exp(-dt*(.00065*Math.max(0,w.temp)+.009*rain))+dt*snow*.01);
          w.wet=clamp(w.wet*Math.exp(-dt/145)+dt*rain*.035);
        }
        w.cycle[3]=Math.max(w.cycle[3],.84*w.roof);
      } else {
        const [,rain,snow]=w.sky;
        const melt=Math.exp(-elapsed*(.00065*Math.max(0,w.temp)+.009*rain));
        w.roof=snow?1-(1-Math.max(.32,roof))*Math.exp(-elapsed/74):roof*melt;
        w.wet=rain?1-(1-Math.max(wet,.36+.45*rain))*Math.exp(-elapsed*rain/22):
          clamp(wet*Math.exp(-elapsed/(mode==='clear'?67:145))+.37*roof*(1-melt)*Math.exp(-elapsed/145));
        if(rain) w.cycle[3]*=melt;
        if(snow) w.cycle[3]=Math.max(w.cycle[3],.84*w.roof);
      }
    }
  }
  // Open leads give off less vapour as the ice closes over them.
  if(mode==='auto') {
    w.mist*=1-.87*w.ice;
    w.condition=({Downpour:'Heavy rain',Rain:'Light rain',Fair:'Clear',Snow:'Snowfall'})[w.condition]??w.condition;
  }
  if(held!==null && w.sky[1]>.01 && w.sky[2]>.01) w.condition='Sleet';
  w.fx=[w.mist,w.wet,w.roof,w.storm];
  return w;
}

// Speeds are mean km/h. Bearings run clockwise from north and name
// the source of the air, even when the visitor turns or uses the scope.
export const windLimits={speed:108,from:360};
export function windValue(key,value) {
  if(typeof value==='string' && /^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(value.trim())) value=Number(value);
  return Number.isFinite(value) && Object.hasOwn(windLimits,key)?
    clamp(Math.round(value),0,windLimits[key]):null;
}

export function localWind(w,time,seed,options,mode,wind) {
  const [cloud,rain,snow]=w.sky;
  const t=time/1440,variation=[0,.5,1,1.35][climateChoices.variability.indexOf(options.variability)];
  const heading=263+variation*(328*(front(seed,21,t/1.47)-.5)+46*(front(seed,22,t/.38)-.5));
  const synoptic=variation*(front(seed,23,t/.47)-.5)*13;
  const base=6+10*cloud+15*rain+9*snow+26*w.storm+synoptic;
  const exposure=mode==='fog' || mode==='mist' ? .19 :
    mode==='haze' ? .52 : mode==='blizzard' ? 1.64 : mode==='auto' ? 1-.6*w.mist : 1;
  w.windSpeed=wind.speed??Math.max(1,Math.round(exposure*base));
  w.windFrom=wind.from??Math.round((heading+360)%360)%360;
  // A brisk wind shreds the shallow banks first. A foggy air mass
  // still restricts visibility even after the lake vapour disperses.
  const scatter=ramp(6,52,w.windSpeed);
  w.mist*=1-.93*scatter;
  w.fx[0]=w.mist;
  w.fog=mode==='fog'?1-.62*scatter:0;
  if(w.fog) w.sky=[cloud,rain,snow,.47+.49*w.fog];
  return w;
}
