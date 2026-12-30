import {jozefBirthday} from './seasons.js';
import {createFireworkSound} from './fireworkSound.js';
import {showDuration} from './fireworks.js';

const showTime=21*60;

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

    if(day!==jozefBirthday || minutes<showTime) show=undefined;
    else if(from<showTime) {
      const available=running?(1440-showTime)*60/speed:showDuration;
      // At 3600× include the last three bursts before midnight.
      show=Math.min(29.6,Math.max(0,showDuration-available));
      reports.stop(show);
    } else if(show!=null) {
      show+=dt;
      if(show>=showDuration) show=undefined;
    }
    if(show!=null) reports.update(show,listener,bell.audio);
    return show;
  }
  return {update,resetTimer(){stamp=undefined;reports.stop(show);}};
}
