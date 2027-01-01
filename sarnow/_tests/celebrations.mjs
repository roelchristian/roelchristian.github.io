import assert from 'node:assert/strict';
import {startDay,tourDay} from '../src/seasons.js';
import {birthdayWindow,estateEvents} from '../src/estateEvents.js';

for(const date of ['03-19','08-28']) {
  const day=startDay(new URLSearchParams({date}));
  for(const length of [1,3,7,10,30]) {
    const days=Array.from({length:length*4},(_,i)=>tourDay(i/length,length));
    assert.equal(days.filter(d=>d===day).length,1);
  }
  for(const speed of [1,60]) {
    const clock={day,minutes:1259,running:true,speed,seeks:0};
    const events=estateEvents(clock,{stop(){},ring(){},update(){}});
    assert.equal(events.update(0),undefined);
    clock.minutes=1260;
    for(const adjacent of [day-1,day+1]) assert.equal(birthdayWindow({...clock,day:adjacent}),false);
    const seconds=speed===1?1800:75;
    assert.equal(events.update(1000),1800-seconds);
    clock.minutes+=seconds*speed/60;
    assert.equal(events.update(1000+seconds*1000),undefined);
  }
  const clock={day,minutes:1260,running:true,speed:60,seeks:0};
  const events=estateEvents(clock,{stop(){},ring(){},update(){}});
  events.update(0);
  clock.minutes++;
  clock.speed=1;
  assert.equal(events.update(1000),60);
}
