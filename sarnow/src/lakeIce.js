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
// Metres of settled snow. The first six centimetres close the turf.
// Keep a separate reserve for long storms and migrate older saves.
export const fullCover=.06, maxSnow=.30;
export function settledDepth(state) {
  const d=state.snowDepth;
  return Number.isFinite(d) && d>=0 && d<=maxSnow ? d : state.cover*fullCover;
}
// Fraction of the winter travel penalty. Full visual cover still leaves
// room for deeper snow. Older weather reports only supply coverage.
export function snowResistance(weather) {
  if(!weather) return 0;
  const depth=Number.isFinite(weather.snowDepth)?weather.snowDepth:
    fullCover*(weather.cover??weather.cycle?.[3]??0);
  const d=Math.max(0,Math.min(maxSnow,depth));
  return .32*Math.min(1,d/fullCover)+.68*Math.max(0,d-fullCover)/(maxSnow-fullCover);
}
// Frozen surface water is distinct from lake ice and deep drifts.
// Loose snow masks the glaze as it covers the ground.
export function slipperyGround(w) {
  return (w?.glaze??0)*(1-.85*(w?.cover??0));
}
export function iceDay(day,phase,serial,seed,options,snowBase=null) {
  const length=options.seasonDays || 94;
  const hours=[];
  let state={at:0,glaze:0,cold:0,frozen:false,wet:0,roof:0,cover:0,snowDepth:0,groundTemp:0};
  // Replay the same sequence as the clock, including across New Year.
  // Start in the preceding warm season so date jumps, saves and large
  // time steps need neither a frame history nor a second random stream.
  // Replaying the moving seasonal window must not subtract old storms
  // from a visitor's totals. Resume them at the last known midnight.
  const baseDay=Math.max(serial-2*length,snowBase?.serial??serial);
  for(let back=2*length;back>=0;back--) {
    if(serial-back===baseDay) {
      state.snowFall=snowBase?.snowFall??0;
      state.snowLoss=snowBase?.snowLoss??0;
    }
    const date=back===0?day:options.seasonDays?
      tourDay((phase+4-back/length)%4,length):1+(day-1-back+365)%365;
    for(let h=0;h<24;h++) {
      // Include two hours before midnight for links into an existing front.
      if(!back || (back===1 && h>=22)) hours.push(state);
      const air=weatherAt(date,60*h+30,serial-back,seed,options);
      state=advanceSurface(state,air,60,length);
    }
  }
  hours.push(state);
  return minute=>{
    const h=Math.min(23,Math.floor(minute/60)),a=hours[h+2],b=hours[h+3];
    const load=a.cold+(b.cold-a.cold)*(minute/60-h);
    const snowDepth=a.snowDepth+(b.snowDepth-a.snowDepth)*(minute/60-h);
    return {
      snowDepth,
      snowFall:a.snowFall+(b.snowFall-a.snowFall)*(minute/60-h),
      snowLoss:a.snowLoss+(b.snowLoss-a.snowLoss)*(minute/60-h),
      cover:bound(snowDepth/fullCover),
      groundTemp:a.groundTemp+(b.groundTemp-a.groundTemp)*(minute/60-h),
      glaze:a.glaze+(b.glaze-a.glaze)*(minute/60-h),
      wet:a.wet+(b.wet-a.wet)*(minute/60-h),
      roof:a.roof+(b.roof-a.roof)*(minute/60-h),
      cold:load,ice:iceCover(load),
      frozen:a.frozen?load>reopenAt:load>=closeAt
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
  // Changing the thermometer cannot remove a snowpack while paused.
  const wet=Math.min(state.wet,bound((temp+3)/3));
  const glaze=bound((state.glaze??0)+(state.wet-wet));
  return {...state,cold,frozen,groundTemp:temp,wet,glaze};
}

// Carry the actual state forward as time passes. Rain wets the
// surface, frost cools it, and only precipitation adds fresh snow.
const bound=v=>Math.max(0,Math.min(1,v));
export function advanceSurface(state,air,minutes,seasonDays) {
  const {temp,sky:[cloud,rain,flakes]}=air,h=minutes/60;
  const cold=Math.max(0,Math.min(34,state.cold+h*coldRate(temp,seasonDays||94)));
  const frozen=state.frozen?cold>reopenAt:cold>=closeAt;
  const groundTemp=temp+(state.groundTemp-temp)*Math.exp(-h/10);
  // Roof sheets cool quickly. Warm soil consumes the first flakes,
  // then insulates the remaining pack through short afternoon thaws.
  const warmth=Math.max(0,temp),soil=Math.max(0,groundTemp);
  const catchRate=1/(1+.16*soil+.6*warmth);
  const melt=Math.min(state.roof,h*(warmth*.038+rain*.32));
  const roof=bound(state.roof-melt+.46*flakes*h/(1+warmth));
  const reserve=settledDepth(state)/fullCover;
  const loss=Math.min(reserve,h*(.15*rain+.014*warmth+.007*soil+.0015));
  // Count deposition even on a full pack. Tracks can fill without the
  // visible amount of ground cover changing.
  const fresh=.29*flakes*h*catchRate;
  const snowFall=(state.snowFall??0)+fresh,snowLoss=(state.snowLoss??0)+loss;
  const snowDepth=Math.min(maxSnow,fullCover*(reserve-loss+fresh));
  const cover=bound(snowDepth/fullCover);
  const runoff=Math.max(0,loss-h*.0015)+.29*flakes*h*(1-catchRate);
  // Freeze only available moisture. Thaw returns it to the road,
  // allowing a second frost after sunset. Rates use estate hours.
  const previous=state.glaze??0;
  const thawed=previous*(1-Math.exp(-h*soil*.32));
  const water=bound(thawed+state.wet*Math.exp(-h*(.16+.39*(1-cloud)+.013*warmth))+
    1.38*rain*h+.59*melt+.85*runoff);
  const frozenWater=Math.min(1-previous+thawed,water*(1-Math.exp(h*Math.min(0,groundTemp)*.48)));
  const glaze=bound(previous-thawed+frozenWater),wet=bound(water-frozenWater);
  return {at:state.at+minutes,glaze,cold,frozen,groundTemp,roof,wet,cover,snowDepth,snowFall,snowLoss};
}

export function readSurface(state,report) {
  const {cold,frozen,groundTemp,roof,wet,cover,snowDepth,snowFall,snowLoss}=state;
  report.cycle[3]=cover;
  const ice=iceCover(cold);
  const mist=report.mist*(1-.87*ice);
  return {...report,glaze:state.glaze??0,cold,frozen,groundTemp,roof,wet,cover,snowDepth,snowFall,snowLoss,ice,mist,fx:[mist,wet,roof,report.storm]};
}
