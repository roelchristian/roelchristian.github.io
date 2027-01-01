import {bellsSilent} from './feastCalendar.js';
import {jozefBirthday} from './seasons.js';
import {createFireworkSound} from './fireworkSound.js';
import {showDuration,shortProgramme} from './fireworks.js';

const showTime=21*60, showMinutes=30;

// A manual time selection pauses the sky. Give that preview the same
// one-minute programme and clock labels as the default 60× visit.
function showRate(clock,travelRate) {
  const rate=travelRate??clock.speed;
  return clock.running && rate>0?Math.max(1,rate):60;
}

export function birthdayWindow(clock,travelRate) {
  const elapsed=clock.minutes-showTime;
  return clock.day===jozefBirthday && elapsed>=0 &&
    elapsed<Math.max(showMinutes,shortProgramme*showRate(clock,travelRate)/60);
}

// Crossings use estate time. Once begun, the bells and rockets move in
// real seconds, including when the visitor holds the sky at a fixed hour.
export function estateEvents(clock,bell) {
  // Use the already unlocked bell context. No loop or audio nodes survive
  // a passing insect. The afternoon flight falls quiet in rain and cold.
  let nextFlight=0;
  function pollLimes(now,view) {
    if(now<nextFlight)return;
    nextFlight=now+600;
    const {day,minutes,weather}=clock;
    if(day<161 || day>205 || minutes<510 || minutes>1080 ||
       !view || !weather || weather.temp<14 || weather.sky?.[1]>.03 ||
       view.z< -310 || view.z> -144 || Math.abs(view.x)>28)return;
    const dx=Math.abs(view.x)-18.5, dz=Math.max(0,-299.5-view.z,view.z+155.5);
    const gain=.009*Math.max(0,1-Math.hypot(dx,dz)/12);
    const ctx=bell.audio;
    if(!gain || ctx?.state!=='running' || !ctx.createOscillator || globalThis.document?.hidden)return;
    nextFlight=now+2350+1450*(1+Math.sin(now));
    const t=ctx.currentTime,bee=ctx.createOscillator(),level=ctx.createGain();
    bee.type='triangle';
    const hz=202+21*Math.sin(now*.01);
    bee.frequency.setValueAtTime(hz,t);
    bee.frequency.linearRampToValueAtTime(hz+33,t+.48);
    bee.frequency.linearRampToValueAtTime(hz-17,t+1.55);
    level.gain.setValueAtTime(0,t);
    level.gain.linearRampToValueAtTime(gain,t+.57);
    level.gain.linearRampToValueAtTime(0,t+1.6);
    bee.connect(level).connect(ctx.destination);
    bee.onended=()=>{bee.disconnect();level.disconnect();};
    bee.start(t);bee.stop(t+1.65);
  }
  const reports=createFireworkSound();
  let silent=false,previous,seek,stamp,show,age,programmeRate,duration;
  function update(now,listener,travelRate) {
    const {minutes,day,seeks,speed,running}=clock;
    const jump=previous==null || seek!==seeks;
    const dt=stamp==null?0:Math.max(0,(now-stamp)/1000);
    stamp=now;
    if(jump) {
      if(seek!=null) {bell.stop(); reports.stop();}
      show=undefined;
      seek=seeks;
    }
    // Seeking directly to an event previews it. Scrubbing past the hour
    // must not sound every call between the old time and the new one.
    const from=jump?Math.floor(minutes)-1:previous>minutes?-1:previous;
    previous=minutes;
    const hour=Math.floor(minutes/360)*360;
    if(bellsSilent(day,minutes)) {
      if(!silent) bell.stop();
      silent=true;
    } else {
      silent=false;
      if(hour && from<hour) bell.ring(speed);
    }
    bell.update();
    pollLimes(now,listener);

    // The clock starts the display. Once launched it can outlive the
    // half-hour (even midnight in fast lapse). A deliberate seek cancels it.
    const elapsed=minutes-showTime;
    const rate=showRate(clock,travelRate);
    const start=show==null;
    if(start) {
      // Start only on entry, a deliberate seek, or crossing 21:00. A
      // wider window after changing speed must not replay a finished show.
      if(!(jump || from<showTime) || !birthdayWindow(clock,travelRate)) return;
      age=elapsed*60/rate;
      programmeRate=rate;
      duration=Math.max(shortProgramme,showMinutes*60/rate);
    } else {
      age+=dt;
      // Holding the sky or a carriage keeps the running score intact.
      // Only a real change of pace calls for a new estimate of the end.
      if(running && travelRate!==0 && rate!==programmeRate) {
        programmeRate=rate;
        const estateLeft=day===jozefBirthday && elapsed>=0?
          (showMinutes-elapsed)*60/rate:0;
        duration=Math.max(shortProgramme,age+estateLeft);
      }
    }
    const remaining=duration-age;
    if(remaining<=1e-8) {
      reports.stop();
      show=undefined;
      return;
    }
    const phase=showDuration-remaining;
    if(start || phase<show || phase-show>dt+.25) reports.stop(phase);
    show=phase;
    reports.update(show,listener,bell.audio);
    return show;
  }
  return {update,resetTimer(){stamp=undefined;reports.stop(show);}};
}
