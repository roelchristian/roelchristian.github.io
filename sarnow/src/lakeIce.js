import {tourDay} from './seasons.js';
import {weatherAt} from './weather.js';

// A simple cold reserve in degree-days, scaled to a ten-day winter.
// Open water must first cool. Background heat offsets weak frost and
// positive temperatures break up existing ice faster than it formed.
// These are simulation thresholds, not estimates of ice thickness.
const firstIce=5, solid=30, closeAt=14, reopenAt=10;
function coldRate(temp,length) {
  return Math.min(8,-temp-1.65-.85*Math.max(0,temp))*10/(24*length);
}
const iceCover=load=>Math.min(1,Math.max(0,(load-firstIce)/(solid-firstIce)));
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
      cold=Math.max(0,Math.min(34,cold+coldRate(temp,length)));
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
      cold:load,ice:iceCover(load),
      frozen:a.closed?load>reopenAt:load>=closeAt
    };
  };
}

// A manual reading describes an established spell, even with time paused.
// Bound the reserve instead of adding cold on every slider event. Preserve
// accumulated ice near zero, and never thaw a colder lake during a frost.
export function conditionSurface(state,temp) {
  const freeze=Math.min(34,Math.max(0,1.25*(-temp-2)));
  const thaw=bound((temp-1)/11);
  const cold=Math.min(34*(1-thaw),Math.max(state.cold,freeze));
  const frozen=state.frozen?cold>reopenAt:cold>=closeAt;
  const roof=Math.min(state.roof,1-thaw);
  const cover=Math.min(state.cover,1-thaw);
  const wet=Math.min(bound(state.wet+.59*(state.roof-roof)),bound((temp+3)/3));
  return {...state,cold,frozen,groundTemp:temp,roof,cover,wet};
}

// Carry the actual state forward as time passes. Rain wets the
// surface, frost cools it, and only precipitation adds fresh snow.
const bound=v=>Math.max(0,Math.min(1,v));
export function advanceSurface(state,air,minutes,seasonDays) {
  const {temp,sky:[cloud,rain,flakes]}=air,h=minutes/60;
  const cold=Math.max(0,Math.min(34,state.cold+h*coldRate(temp,seasonDays||94)));
  const frozen=state.frozen?cold>reopenAt:cold>=closeAt;
  const groundTemp=temp+(state.groundTemp-temp)*Math.exp(-h/10);
  const melt=Math.min(state.roof,h*(Math.max(0,temp+.2)*.038+rain*.32));
  const roof=bound(state.roof-melt+.53*flakes*h);
  const wet=bound(state.wet*Math.exp(-h*(.16+.39*(1-cloud)+.013*Math.max(0,temp)))+
    1.38*rain*h+.59*melt);
  const cover=bound(state.cover+h*(.32*flakes-.19*rain-.017*Math.max(0,groundTemp)));
  return {at:state.at+minutes,cold,frozen,groundTemp,roof,wet,cover};
}

export function readSurface(state,report) {
  const {cold,frozen,groundTemp,roof,wet,cover}=state;
  report.cycle[3]=cover;
  const ice=iceCover(cold);
  const mist=report.mist*(1-.87*ice);
  return {...report,cold,frozen,groundTemp,roof,wet,ice,mist,fx:[mist,wet,roof,report.storm]};
}
