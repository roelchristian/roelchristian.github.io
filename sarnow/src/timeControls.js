import {climate,dateLabel,presets,sunPath} from './seasons.js';

const format=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const pad=n=>String(n).padStart(2,'0');

export function timeControls(clock,resetInput) {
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
  let minute,running,speed,day;
  function update() {
    const now=Math.floor(clock.minutes);
    const changed=day!==clock.day;
    if(changed) {
      day=clock.day;
      const {season}=climate(day),{rise,set}=sunPath(day);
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
    if(speed!==clock.speed) {
      speed=clock.speed;
      rates.forEach(button=>button.setAttribute('aria-pressed',+button.dataset.rate===speed));
      const seconds=86400/speed;
      const minutes=Math.floor(seconds/60), rest=seconds%60;
      duration.textContent=speed===1?'Real time':'A day in '+[minutes&&minutes+' min',rest&&rest+' s'].filter(Boolean).join(' ');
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
