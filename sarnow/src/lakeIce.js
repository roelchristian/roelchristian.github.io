import {tourDay} from './seasons.js';
import {weatherAt} from './weather.js';

// A simple cold reserve in degree-days, scaled to a ten-day winter.
// Open water must first cool. Background heat offsets weak frost and
// positive temperatures break up existing ice faster than it formed.
// These are simulation thresholds, not estimates of ice thickness.
const firstIce=5, solid=30, closeAt=14, reopenAt=10;
export function iceDay(day,phase,serial,seed,options) {
  const length=options.seasonDays || 94;
  const hours=[];
  let cold=0,closed=false,wet=0,roof=0;
  // Replay the same sequence as the clock, including across New Year.
  // Start in the preceding warm season so date jumps, saves and large
  // time steps need neither a frame history nor a second random stream.
  for(let back=2*length;back>=0;back--) {
    const date=back===0?day:options.seasonDays?
      tourDay((phase+4-back/length)%4,length):1+(day-1-back+365)%365;
    for(let h=0;h<24;h++) {
      if(!back) hours.push({cold,closed,wet,roof});
      const {temp,sky:[cloud,rain,snow]}=weatherAt(date,60*h+30,serial-back,seed,options);
      // The same hourly history supplies runoff and snow load. Gravel
      // dries in hours, whereas undisturbed roofs can hold snow for days.
      const melt=Math.min(roof,Math.max(0,temp+.2)*.038+rain*.32);
      roof=Math.min(1,roof-melt+.53*snow);
      wet=Math.min(1,wet*Math.exp(-.16-.39*(1-cloud)-.013*Math.max(0,temp))
        +1.38*rain+.59*melt);
      const rate=Math.min(8,-temp-1.65-.85*Math.max(0,temp));
      cold=Math.max(0,Math.min(34,cold+rate*10/(24*length)));
      if(cold>=closeAt) closed=true;
      if(cold<=reopenAt) closed=false;
    }
  }
  hours.push({cold,closed,wet,roof});
  return minute=>{
    const h=Math.floor(minute/60),a=hours[h],b=hours[h+1];
    const load=a.cold+(b.cold-a.cold)*(minute/60-h);
    return {
      wet:a.wet+(b.wet-a.wet)*(minute/60-h),
      roof:a.roof+(b.roof-a.roof)*(minute/60-h),
      ice:Math.min(1,Math.max(0,(load-firstIce)/(solid-firstIce))),
      frozen:a.closed?load>reopenAt:load>=closeAt
    };
  };
}
