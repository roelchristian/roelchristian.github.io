import {jozefBirthday} from './seasons.js';
import {createFireworkSound} from './fireworkSound.js';
import {showDuration} from './fireworks.js';

const showTime=21*60, showMinutes=30;

// Crossings use estate time. Once begun, the bells and rockets move in
// real seconds, including when the visitor holds the sky at a fixed hour.
export function estateEvents(clock,bell) {
  const reports=createFireworkSound();
  let previous,seek,stamp,show;
  function update(now,listener) {
    const {minutes,day,seeks,speed,running}=clock;
    const jump=seek!==seeks;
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
    if(hour && from<hour) bell.ring(speed);
    bell.update();

    // The estate clock gates the entire occasion, including direct entry.
    // Repeat the score at 1×, fit one at 60× and retain the finale in lapse.
    const elapsed=minutes-showTime;
    if(day!==jozefBirthday || elapsed<0 || elapsed>=showMinutes) {
      if(show!=null) reports.stop();
      show=undefined;
      return;
    }
    const progress=elapsed/showMinutes;
    const phase=!running ? ((show??progress*showDuration)+(jump?0:dt))%showDuration
      : speed===1 ? elapsed*60%showDuration
      : speed===60 ? progress*showDuration
      : 29.6+progress*5;
    if(show==null || phase<show) reports.stop(phase);
    show=phase;
    reports.update(show,listener,bell.audio);
    return show;
  }
  return {update,resetTimer(){stamp=undefined;reports.stop(show);}};
}
