import {climateChoices,weatherModes} from './weather.js';
import {dateLabel,presets,sunPath} from './seasons.js';

const format=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const pad=n=>String(n).padStart(2,'0');

export function timeControls(clock,resetInput,changeSetting) {
  const toggle=document.getElementById('time-toggle');
  const panel=document.getElementById('time-panel');
  if(!toggle || !panel) return ()=>{};
  const display=toggle.querySelector('time');
  const exact=document.getElementById('time-value');
  const slider=document.getElementById('time-range');
  const lapse=document.getElementById('time-lapse');
  const rates=panel.querySelectorAll('[data-rate]');
  const duration=document.getElementById('time-duration');
  const year=document.getElementById('year-range');
  const date=document.getElementById('estate-date');
  const hours=document.getElementById('sun-hours');
  const seasons=panel.querySelectorAll('[data-season]');
  const choices=panel.querySelectorAll('select[name]');
  const mode=document.getElementById('weather-mode');
  for(const [value,label] of Object.entries(weatherModes)) mode.add(new Option(label,value));
  mode.value=clock.weatherMode;
  mode.onchange=()=>{clock.setWeather(mode.value);update();};
  const forecast=document.getElementById('conditions');
  const lake=document.getElementById('lake-status');
  const baseline=document.getElementById('climate-mean');
  const shuffle=document.getElementById('shuffle-weather');
  for(const select of choices) {
    if(select.name!=='seasonDays')
      for(const value of climateChoices[select.name]) select.add(new Option(value,value));
    select.onchange=()=>{
      changeSetting(select.name,select.name==='seasonDays'?Number(select.value):select.value);
      update();
    };
  }
  shuffle.onclick=()=>{clock.shuffle();update();};
  let minute,running,speed,day,options,report;
  function update() {
    const now=Math.floor(clock.minutes);
    const changed=day!==clock.day;
    const configured=options!==clock.options;
    if(configured) {
      options=clock.options;
      for(const choice of choices) choice.value=options[choice.name];
    }
    if(report!==clock.weather) {
      report=clock.weather;
      shuffle.disabled=options.variability==='Off' || clock.weatherMode!=='auto';
      const value=Math.round(report.temp)+' °C · '+report.condition;
      if(forecast.textContent!==value) forecast.textContent=value;
      const status=report.frozen?(report.ice===1?'Lake frozen':'Lake ice')+' · Rowing closed':
        report.ice>0?'Ice at the banks · Rowing open':'';
      if(lake.textContent!==status) {
        lake.hidden=!status;
        lake.textContent=status;
      }
      if(changed) baseline.textContent='Galicia · Historical mean '+report.mean.toFixed(1)+' °C';
    }
    if(changed) {
      day=clock.day;
      const {season}=report,{rise,set}=sunPath(day);
      date.textContent=dateLabel(day);
      document.getElementById('visit-date').textContent=date.textContent+' ';
      year.value=day;
      year.setAttribute('aria-valuetext',date.textContent);
      seasons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.season===season));
      hours.textContent='Daylight '+format(rise)+'–'+format(set);
      const a=rise/14.4,b=set/14.4;
      slider.style.setProperty('--sky',`linear-gradient(90deg,#394876 ${a-6}%,#e19a7d ${a}%,#ffdb9b ${a+5}%,#80bde0 50%,#ffdb9b ${b-5}%,#e19a7d ${b}%,#394876 ${b+6}%)`);
    }
    if(changed || minute!==now) {
      minute=now;
      const value=format(now);
      display.textContent=value;
      toggle.setAttribute('aria-label','Date and time, '+date.textContent+', '+value);
      slider.value=now;
      slider.setAttribute('aria-valuetext',value);
      // Preserve a partly typed time, even during a fast time-lapse.
      if(document.activeElement!==exact) exact.value=value;
    }
    if(running!==clock.running) {
      running=clock.running;
      toggle.classList.toggle('running',running);
      lapse.setAttribute('aria-checked',running);
      lapse.querySelector('span').textContent=running?'On':'Off';
    }
    if(configured || speed!==clock.speed) {
      speed=clock.speed;
      rates.forEach(button=>button.setAttribute('aria-pressed',+button.dataset.rate===speed));
      const seconds=86400/speed;
      function span(s) {
        const d=Math.floor(s/86400),h=Math.floor(s/3600)%24,m=Math.floor(s/60)%60;
        return [d&&d+' d',h&&h+' h',m&&m+' min',s%60&&(s%60)+' s'].filter(Boolean).join(' ');
      }
      duration.textContent=(speed===1?'Real time':'Day '+span(seconds))+
        (options.seasonDays?' · Season '+span(seconds*options.seasonDays):' · 365-day year');
    }
  }
  function seek(minutes) {
    clock.setMinutes(minutes);
    update();
  }
  year.oninput=()=>{clock.setDay(year.valueAsNumber);update();};
  seasons.forEach(button=>{
    const target=presets[button.dataset.season];
    button.title=dateLabel(target);
    button.onclick=()=>{clock.setDay(target);update();};
  });
  slider.oninput=()=>seek(slider.valueAsNumber);
  exact.oninput=()=>{
    if(exact.validity.valid) seek(exact.valueAsNumber/60000);
  };
  exact.onblur=()=>{exact.value=display.textContent;};
  lapse.onclick=()=>{clock.setRunning(!clock.running);update();};
  rates.forEach(button=>{
    button.onclick=()=>{clock.setSpeed(+button.dataset.rate);update();};
  });

  function show(open,keyboard=false) {
    panel.hidden=!open;
    toggle.setAttribute('aria-expanded',open);
    if(open) {
      panel.scrollTop=0;
      resetInput();
      (keyboard?slider:panel).focus({preventScroll:true});
    } else if(keyboard) document.getElementById('world').focus({preventScroll:true});
  }
  toggle.onclick=e=>show(panel.hidden,e.detail===0);
  function outside(e) {
    if(!panel.hidden && !panel.contains(e.target) && !toggle.contains(e.target)) show(false);
  }
  document.addEventListener('pointerdown',outside);
  document.addEventListener('focusin',outside);
  // Inputs must keep their arrow and number keys, including viewpoint shortcuts.
  panel.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==='Escape' || (e.key==='Enter' && e.target===exact) ||
       (e.code==='KeyT' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey)) {
      e.preventDefault();
      show(false,true);
    }
  };
  document.addEventListener('keydown',e=>{
    if(e.code!=='KeyT' || e.repeat || e.ctrlKey || e.metaKey || e.altKey ||
       document.querySelector('dialog[open]') || document.body.classList.contains('hide')) return;
    e.stopPropagation();
    show(panel.hidden,true);
  });
  update();
  return update;
}
