import {bellsSilent} from './feastCalendar.js';
import {jozefBirthday} from './seasons.js';
import {createFireworkSound} from './fireworkSound.js';
import {showDuration,shortProgramme} from './fireworks.js';

const showTime=21*60, showMinutes=30;

// Crossings use estate time. Once begun, the bells and rockets move in
// real seconds, including when the visitor holds the sky at a fixed hour.
export function estateEvents(clock,bell) {
  const reports=createFireworkSound();
  let silent=false,previous,seek,stamp,show,age,finished=false;
  function update(now,listener,travelRate) {
    const {minutes,day,seeks,speed,running}=clock;
    const jump=seek!==seeks;
    const dt=stamp==null?0:Math.max(0,(now-stamp)/1000);
    stamp=now;
    if(jump) {
      if(seek!=null) {bell.stop(); reports.stop();}
      show=undefined;
      finished=false;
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

    // The clock starts the display. Once launched it can outlive the
    // half-hour (even midnight in fast lapse). A deliberate seek cancels it.
    const elapsed=minutes-showTime;
    const eligible=day===jozefBirthday && elapsed>=0 && elapsed<showMinutes;
    if(!eligible) finished=false;
    const start=show==null;
    if(start) {
      if(!eligible || finished) return;
      // A direct visit previews the corresponding point of the programme.
      age=jump?elapsed/showMinutes*shortProgramme:0;
    } else age+=dt;
    const rate=travelRate??speed;
    const estateLeft=eligible && running && rate>0?(showMinutes-elapsed)*60/Math.max(1,rate):0;
    const remaining=Math.max(shortProgramme-age,estateLeft);
    if(remaining<=0) {
      reports.stop();
      show=undefined;
      finished=true;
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
