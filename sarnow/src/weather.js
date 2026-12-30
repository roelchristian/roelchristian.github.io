import {climate} from './seasons.js';

export const climateChoices={
  seasonDays:[1,3,5,10,20,0],
  severity:['Mild','Typical','Harsh','Extreme'],
  variability:['Off','Low','Natural','High']
};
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

export function weatherAt(day,minute,serial,seed,options=defaults) {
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
  const temp=clamp(daily+(4.4+summer*1.3)*warmth*(1-.55*cloud),-31.4,35.5);
  const snowFraction=1-ramp(-1,2,temp);
  const showers=rain*(1-snowFraction),flakes=rain*snowFraction;
  const haze=clamp(.75*rain+.6*spread*ramp(.58,.92,field(5,1.3))*
    (1-ramp(.18,.46,Math.abs(minute/1440-.25)))+.53*ramp(28,36,temp));
  // Ground cover responds more slowly than falling snow. A single cold
  // evening cannot turn a green field white, or a noon thaw clear a drift.
  const ground=normal+(departure(t-1)+departure(t-.5)+departure(t))/3;
  cycle[3]=clamp(1-ramp(-1.65,2.3,ground)+.3*flakes);
  const heat=ramp(24,34,temp);
  const condition=flakes>.6?'Heavy snow':flakes>.08?'Snow':
    showers>.66?'Downpour':showers>.08?'Rain':temp<=-15?'Severe frost':
    temp>=31?'Extreme heat':temp<0?'Frost':haze>.32?'Mist':
    cloud>.63?'Overcast':cloud>.37?'Cloudy':'Fair';
  return {...profile,temp,condition,sky:[cloud,showers,flakes,haze],heat};
}
