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
  auto:'Automatic',clear:'Clear',overcast:'Overcast',light:'Light rain',
  heavy:'Heavy rain',mist:'Morning mist',snow:'Snowfall',storm:'Thunderstorm'
};
const skies={
  clear:[.035,0,0,.012],overcast:[.96,0,0,.17],light:[.78,.23,0,.26],
  heavy:[.98,.91,0,.69],mist:[.23,0,0,.35],snow:[.94,0,.79,.56],storm:[1,.97,0,.79]
};

// A held thermometer takes precedence over a weather preset. Keep
// the selected front so warming a snowfall brings rain and cooling it
// again restores snow, without changing the user's weather selection.
export function forecast(profile,history,mode,spell,minute,held=null) {
  const w={...profile,...history};
  if(mode!=='auto') {
    w.condition=weatherModes[mode];
    w.sky=skies[mode];
    if(held!==null) {
      const [cloud,rain,snow,haze]=w.sky;
      const amount=rain+snow,liquid=ramp(-1,2,held);
      w.sky=[cloud,amount*liquid,amount*(1-liquid),clamp(haze+.53*ramp(28,36,held))];
      w.storm=mode==='storm'?ramp(8,14,held):0;
      if(amount) {
        w.condition=w.storm>.16?'Thunderstorm':liquid===0?'Snowfall':liquid<1?'Sleet':
          amount>.5?'Heavy rain':'Light rain';
      }
      w.mist=mode==='mist'?1:0;
      w.temp=held;
      w.heat=ramp(24,34,held);
    } else {
      const [,rain,snow]=w.sky;
      w.storm=Number(mode==='storm');
      w.mist=Number(mode==='mist');
      if(snow) w.temp=Math.min(-.6,w.temp);
      if(rain) w.temp=Math.max(w.storm?14:2,w.temp);
      w.heat=ramp(24,34,w.temp);
      // Preserve the previous spell's surface state while the new sky
      // takes effect. A paused clock holds the amount of water and snow.
      const elapsed=Math.max(0,minute-spell.start);
      const {wet,roof}=spell;
      const melt=Math.exp(-elapsed*(.00065*Math.max(0,w.temp)+.009*rain));
      w.roof=snow?1-(1-Math.max(.32,roof))*Math.exp(-elapsed/74):roof*melt;
      w.wet=rain?1-(1-Math.max(wet,.36+.45*rain))*Math.exp(-elapsed*rain/22):
        clamp(wet*Math.exp(-elapsed/(mode==='clear'?67:145))+.37*roof*(1-melt)*Math.exp(-elapsed/145));
      if(snow) w.cycle[3]=Math.max(w.cycle[3],.84*w.roof);
      if(rain) w.cycle[3]*=melt;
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
