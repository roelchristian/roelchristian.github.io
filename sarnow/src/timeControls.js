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
  let minute,running,speed;
  function update() {
    const now=Math.floor(clock.minutes);
    if(minute!==now) {
      minute=now;
      const value=pad(Math.floor(now/60))+':'+pad(now%60);
      display.textContent=value;
      toggle.setAttribute('aria-label','Time of day and time-lapse, '+value);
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
