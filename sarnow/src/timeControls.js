import {lift} from './gradeField.js';
import {upperLoggia} from './loggiaPlan.js';
import {feastPicker} from './feastCalendar.js';
import {palaceTemperature} from './palaceHeat.js';
import {weatherPicker} from './weatherIcons.js';
import {t} from './i18n.js';
import {climateChoices,weatherModes,windLimits,windValue,temperatureLimits,fixedTemperature} from './weather.js';
import {civilDate,dateLabel,presets,sunPath} from './seasons.js';

const format=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const pad=n=>String(n).padStart(2,'0');

export function timeControls(clock,changeSetting) {
  const toggle=document.getElementById('time-toggle');
  const panel=document.getElementById('time-panel');
  if(!toggle || !panel) return ()=>{};
  const display=toggle.querySelector('time');
  const exact=document.getElementById('time-value');
  const slider=document.getElementById('time-range');
  const lapse=document.getElementById('time-lapse');
  const quickLapse=document.getElementById('quick-lapse');
  const quickWeather=document.getElementById('quick-weather');
  const rates=panel.querySelectorAll('[data-rate]');
  const duration=document.getElementById('time-duration');
  const year=document.getElementById('year-range');
  const date=document.getElementById('estate-date');
  const hours=document.getElementById('sun-hours');
  const seasons=panel.querySelectorAll('[data-season]');
  const choices=document.querySelectorAll('#time-panel select[name],#weather-panel select[name]');
  const picker=weatherPicker(weatherModes,value=>{clock.setWeather(value);update();});
  const temperature=document.getElementById('temperature-value');
  const range=document.getElementById('temperature-range');
  const automatic=document.getElementById('temperature-auto');
  const limits=document.getElementById('temp-limits');
  const note=document.getElementById('temp-note');
  const {min,max}=temperatureLimits;
  const degrees=v=>v.toFixed(1).replace('.',document.documentElement.lang==='en'?'.':',').replace('-','−')+' °C';
  for(const input of [temperature,range]) {
    input.min=min;
    input.max=max;
  }
  function apply(value) {
    clock.setTemperature(value);
    update();
  }
  range.oninput=()=>apply(range.valueAsNumber);
  automatic.onclick=()=>apply(null);
  function finishTemperature() {
    const value=fixedTemperature(temperature.valueAsNumber);
    if(value!==null) apply(value);
    temperature.value=clock.weather.temp.toFixed(1);
  }
  temperature.onchange=finishTemperature;
  temperature.onblur=()=>{temperature.value=clock.weather.temp.toFixed(1);};
  temperature.onkeydown=e=>{
    if(e.key==='Enter') {e.preventDefault();temperature.blur();}
  };
  const windControls=Object.keys(windLimits).map(key=>{
    const id='wind-'+key+'-';
    const number=document.getElementById(id+'value'),bar=document.getElementById(id+'range');
    const auto=document.getElementById(id+'auto');
    for(const input of [number,bar]) {
      input.min=0;
      input.max=windLimits[key];
    }
    const current=()=>key==='speed'?clock.weather.windSpeed:clock.weather.windFrom;
    const set=value=>{clock.setWind(key,value);update();};
    auto.onclick=()=>set(null);
    bar.oninput=()=>set(bar.valueAsNumber);
    number.onchange=()=>{
      const value=windValue(key,number.valueAsNumber);
      if(value!==null) set(value);
      number.value=current();
    };
    number.onblur=()=>{number.value=current();};
    number.onkeydown=e=>{
      if(e.key==='Enter') {e.preventDefault();number.blur();}
    };
    return (wind,point)=>{
      const value=current();
      auto.setAttribute('aria-pressed',wind[key]===null);
      if(document.activeElement!==number) number.value=value;
      bar.value=value;
      bar.setAttribute('aria-valuetext',value+(key==='speed'?' km/h':'° '+point));
    };
  });
  const compass=document.getElementById('wind-compass');
  const pointLabel=document.getElementById('wind-point');
  const strength=document.getElementById('wind-strength');
  function showWind({windSpeed:v,windFrom:from}) {
    const german=document.documentElement.lang==='de';
    const point='N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW'.split(' ')[Math.round(from/22.5)%16];
    const label=german?point.replaceAll('E','O'):point;
    compass.children[1].textContent=german?'O':'E';
    pointLabel.textContent=label;
    strength.textContent=t(!v?'Calm':v<12?'Light wind':v<29?'Moderate wind':v<62?'Strong wind':'Gale');
    const wind=clock.wind;
    for(const display of windControls) display(wind,label);
  }
  const forecast=document.getElementById('conditions');
  const lake=document.getElementById('lake-status');
  const baseline=document.getElementById('climate-mean');
  const shuffle=document.getElementById('shuffle-weather');
  for(const select of choices) {
    if(select.name!=='seasonDays')
      for(const value of climateChoices[select.name]) select.add(new Option(t(value),value));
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
      showWind(report);
      const {rise,set}=sunPath(clock.day);
      picker.show(clock.weatherMode,report,clock.minutes<rise || clock.minutes>set);
      const skyTitle=t('Weather')+' · '+t(report.condition)+(clock.weatherMode==='auto'?' · '+t('Automatic'):'');
      if(quickWeather.title!==skyTitle) {
        quickWeather.title=skyTitle;
        quickWeather.setAttribute('aria-label',skyTitle);
        quickWeather.classList.toggle('fixed-sky',clock.weatherMode!=='auto');
      }
      shuffle.disabled=options.variability==='Off' || clock.weatherMode!=='auto';
      const auto=clock.temperature===null;
      automatic.setAttribute('aria-pressed',auto);
      range.value=report.temp.toFixed(1);
      range.setAttribute('aria-valuetext',degrees(report.temp));
      if(document.activeElement!==temperature) temperature.value=range.value;
      if(changed) {
        limits.firstElementChild.textContent=degrees(min);
        limits.lastElementChild.textContent='+'+degrees(max);
      }
      note.hidden=auto;
      const value=degrees(report.temp)+' · '+t(report.condition);
      if(forecast.textContent!==value) {
        forecast.textContent=value;
        document.getElementById('clock-conditions').textContent=value;
      }
      const rowing=t(report.frozen?(report.ice===1?'Lake frozen':'Lake ice')+' · Rowing closed':
        report.ice>0?'Ice at the banks · Rowing open':auto?'':'Lake open · Rowing available');
      const status=[report.glaze>=.15 && report.cover<.8?t('Icy ground'):'',rowing].filter(Boolean).join(' · ');
      if(lake.textContent!==status) {
        lake.hidden=!status;
        lake.textContent=status;
      }
      if(changed) baseline.textContent=t('Galicia · Historical mean '+report.mean.toFixed(1)+' °C');
    }
    if(changed) {
      day=clock.day;
      const {season}=report,{rise,set}=sunPath(day);
      date.textContent=t(dateLabel(day));
      document.getElementById('visit-date').textContent=date.textContent+' ';
      const civil=civilDate(day);
      document.getElementById('short-date').textContent=new Intl.DateTimeFormat(
        document.documentElement.lang==='en'?'en-GB':document.documentElement.lang,
        {day:'numeric',month:'short',timeZone:'UTC'}
      ).format(civil)+' ';
      year.value=day;
      year.setAttribute('aria-valuetext',date.textContent);
      seasons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.season===season));
      hours.textContent=t('Daylight '+format(rise)+'–'+format(set));
      const a=rise/14.4,b=set/14.4;
      slider.style.setProperty('--sky',`linear-gradient(90deg,#394876 ${a-6}%,#e19a7d ${a}%,#ffdb9b ${a+5}%,#80bde0 50%,#ffdb9b ${b-5}%,#e19a7d ${b}%,#394876 ${b+6}%)`);
    }
    if(changed || minute!==now) {
      minute=now;
      const value=format(now);
      display.textContent=value;
      toggle.setAttribute('aria-label',t('Date and time')+', '+date.textContent+', '+value);
      slider.value=now;
      slider.setAttribute('aria-valuetext',value);
      // Preserve a partly typed time, even during a fast time-lapse.
      if(document.activeElement!==exact) exact.value=value;
    }
    if(running!==clock.running || speed!==clock.speed) {
      const rate=clock.speed+'×';
      quickLapse.setAttribute('aria-checked',clock.running);
      quickLapse.setAttribute('aria-label',t('Time-lapse')+' · '+rate);
      quickLapse.title=t(clock.running?'Pause time-lapse':'Resume time-lapse')+' · '+rate;
      quickLapse.querySelector('span').textContent=rate;
    }
    if(running!==clock.running) {
      running=clock.running;
      toggle.classList.toggle('running',running);
      lapse.setAttribute('aria-checked',running);
      lapse.querySelector('span').textContent=t(running?'On':'Off');
    }
    if(configured || speed!==clock.speed) {
      speed=clock.speed;
      rates.forEach(button=>button.setAttribute('aria-pressed',+button.dataset.rate===speed));
      const seconds=86400/speed;
      function span(s) {
        const d=Math.floor(s/86400),h=Math.floor(s/3600)%24,m=Math.floor(s/60)%60;
        return [d&&d+' d',h&&h+' h',m&&m+' min',s%60&&(s%60)+' s'].filter(Boolean).join(' ');
      }
      duration.textContent=t((speed===1?'Real time':'Day '+span(seconds))+
        (options.seasonDays?' · Season '+span(seconds*options.seasonDays):' · 365-day year'));
    }
  }
  function seek(minutes) {
    clock.setMinutes(minutes);
    update();
  }
  feastPicker(clock,update);
  year.oninput=()=>{clock.setDay(year.valueAsNumber);update();};
  seasons.forEach(button=>{
    const target=presets[button.dataset.season];
    button.title=t(dateLabel(target));
    button.onclick=()=>{clock.setDay(target);update();};
  });
  slider.oninput=()=>seek(slider.valueAsNumber);
  exact.oninput=()=>{
    if(exact.validity.valid) seek(exact.valueAsNumber/60000);
  };
  exact.onblur=()=>{exact.value=display.textContent;};
  quickWeather.hidden=quickLapse.hidden=false;
  quickLapse.onclick=lapse.onclick=()=>{clock.setRunning(!clock.running);update();};
  rates.forEach(button=>{
    button.onclick=()=>{clock.setSpeed(+button.dataset.rate);update();};
  });

  const settings=document.getElementById('settings');
  function show(keyboard) {
    document.getElementById('settings-toggle').click();
    settings.querySelector('[data-page=time]').click();
    if(keyboard) slider.focus({preventScroll:true});
  }
  toggle.onclick=e=>show(e.detail===0);
  exact.onkeydown=e=>{
    if(e.key==='Enter') {e.preventDefault();settings.close();}
  };
  document.addEventListener('keydown',e=>{
    if(e.code!=='KeyT' || e.repeat || e.ctrlKey || e.metaKey || e.altKey ||
       document.querySelector('dialog[open]') || document.body.classList.contains('hide')) return;
    e.stopPropagation();
    show(true);
  });
  document.addEventListener('sarnowlanguage',()=>{
    picker.translate();
    for(const select of choices) {
      if(select.name!=='seasonDays') for(const option of select.options) option.text=t(option.value);
    }
    seasons.forEach(button=>{button.title=t(dateLabel(presets[button.dataset.season]));});
    report=day=running=speed=undefined;
    update();
  });
  update();
  return update;
}

// The lake is the estate's zero contour. Use the supporting surface so
// neither the rider's eye height nor the carriage springs affect elevation.
export function journeyReadings(ground) {
  const panel=document.getElementById('journey-readings');
  const temp=document.getElementById('air-temp'),height=document.getElementById('altitude');
  const speed=document.getElementById('road-speed'),shortTemp=document.getElementById('short-temp');
  let last=-Infinity,lastMode,lastLanguage;
  const put=(node,value)=>{if(node.textContent!==value) node.textContent=value;};
  return (now,temperature,camera,ridden=0,inside=false,minutes=900)=>{
    const c=camera.carriage,mode=c?(c.rate?'coach':'paused'):camera.mounted?'ride':'foot';
    const lang=document.documentElement.lang;
    if(now-last<200 && mode===lastMode && lang===lastLanguage) return;
    last=now;
    lastMode=mode;
    lastLanguage=lang;
    const decimal=n=>n.toFixed(1).replace('.',lang==='en'?'.':',').replace('-','−');
    const level=camera.boat?0:(inside?camera.y-1.69:ground(camera.x,camera.z))+lift(camera.x,camera.z);
    const indoor=camera.inPalace && inside && !upperLoggia(camera.x,camera.z);
    const label=lang==='pl'?'Wewnątrz':lang==='de'?'Innen':'Indoors';
    const degrees=indoor?palaceTemperature(camera,temperature,minutes):temperature;
    put(temp,(indoor?label+' ':'')+decimal(degrees)+' °C');
    if(shortTemp) {
      put(shortTemp,Math.round(degrees)+'°C');
      shortTemp.title=temp.textContent;
    }
    temp.title=indoor?(lang==='pl'?'Na zewnątrz':lang==='de'?'Außen':'Outside')+' '+decimal(temperature)+' °C':'';
    put(height,Math.round(348+level)+' m');
    const show=mode!=='foot';
    if(speed.parentElement.hidden===show) speed.parentElement.hidden=!show;
    const kph=3.6*(c?(c.rate?c.velocity:0):ridden);
    if(show) put(speed,decimal(kph)+' km/h');
    if(panel.hidden) panel.hidden=false;
  };
}
