import {estateClock} from './daylight.js';
import {quantiles} from './instruments.js';
import {t} from './i18n.js';
export const stops=['Court','State staircase','Library','Józef','Rose garden','Well','Forest ride','Landing','Belweder'];
const climates=[['clear',176,22],['snow',15,-8],['heavy',216,16]];
// Isolated virtual camera and clock. Never teleport the visitor or overwrite the saved walk.
export function benchmark(meter,pose,button,banner,output){
  let index=-1,at,previous,elapsed=0,duration=0,view,clock,frames=[],rows=[],old;
  function finish(){
    index=-1;meter.listen(null);meter.toggle(old);meter.reset();
    banner.hidden=true;
    output.hidden=false;
    output.textContent=rows.join('\n')||'—';
    try{localStorage.setItem('sarnow-benchmark',output.textContent);}catch{}
    document.getElementById('settings-toggle').click();
    document.querySelector('[data-page=advanced]')?.click();
  }
  function advance(){
    if(index>=0){
      const times=frames.map(f=>f.ms);
      const avg=fn=>frames.reduce((s,f)=>s+fn(f),0)/Math.max(1,frames.length);
      const fps=1000/avg(f=>f.ms);
      rows.push([view.label,clock.weatherMode,Number.isFinite(fps)?fps.toFixed(1):'—',
        ...quantiles(times).map(x=>x.toFixed(1)),Math.round(avg(f=>f.triangles)),Math.round(avg(f=>f.calls)),
        avg(f=>f.cpu).toFixed(1),frames.length].join(' · '));
    }
    if(++index===stops.length*climates.length){finish();return;}
    const [weather,day,temp]=climates[Math.floor(index/stops.length)];
    clock=estateClock(new URLSearchParams({weather,time:'12:00',lapse:'0',temp:String(temp)}));
    clock.setDay(day);clock.restoreCycle({...clock.snapshot(),seed:1895});
    view=pose(stops[index%stops.length]);
    frames=[];elapsed=0;at=view.yaw;
    banner.textContent=(index+1)+'/27 · '+t(view.label)+' · '+t('Stop');
  }
  function start(seconds,quality){
    if(index>=0) return;
    document.getElementById('settings').close();
    duration=seconds*1000/27;previous=undefined;old=meter.enabled;
    meter.toggle(true);meter.reset();
    rows=[quality+' · '+seconds+' s · '+innerWidth+'×'+innerHeight,
      'View · Sky · FPS · p50/p95/p99 ms · △ · calls · CPU ms · n'];
    meter.listen(f=>{if(elapsed>Math.min(1500,duration*.25))frames.push(f);});
    banner.hidden=false;
    advance();
  }
  button.onclick=finish;
  try{const stored=localStorage.getItem('sarnow-benchmark');if(stored){output.textContent=stored;output.hidden=false;}}catch{}
  return {
    start,
    get active(){return index>=0;},
    pause(){previous=undefined;},
    tick(now){
      if(index<0 || document.hidden) return;
      if(previous!==undefined) elapsed+=Math.max(0,now-previous);
      previous=now;
      if(elapsed>=duration) advance();
      if(index<0) return;
      view.yaw=at+.54*Math.sin(2*Math.PI*elapsed/duration);
      view.birdTime=now/1000;
      return {view,clock};
    }
  };
}
