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
  let cold=0,closed=false;
  // Replay the same sequence as the clock, including across New Year.
  // Start in the preceding warm season so date jumps, saves and large
  // time steps need neither a frame history nor a second random stream.
  for(let back=2*length;back>=0;back--) {
    const date=back===0?day:options.seasonDays?
      tourDay((phase+4-back/length)%4,length):1+(day-1-back+365)%365;
    for(let h=0;h<24;h++) {
      if(!back) hours.push({cold,closed});
      const {temp}=weatherAt(date,60*h+30,serial-back,seed,options);
      const rate=Math.min(8,-temp-1.65-.85*Math.max(0,temp));
      cold=Math.max(0,Math.min(34,cold+rate*10/(24*length)));
      if(cold>=closeAt) closed=true;
      if(cold<=reopenAt) closed=false;
    }
  }
  hours.push({cold,closed});
  return minute=>{
    const h=Math.floor(minute/60),a=hours[h],b=hours[h+1];
    const load=a.cold+(b.cold-a.cold)*(minute/60-h);
    return {
      ice:Math.min(1,Math.max(0,(load-firstIce)/(solid-firstIce))),
      frozen:a.closed?load>reopenAt:load>=closeAt
    };
  };
}
