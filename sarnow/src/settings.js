import {t} from './i18n.js';
import {COATS} from './coats.js';

const colour=n=>'#'+n.toString(16).padStart(6,'0');

function swatch({id,name,stableName,body,crest,mane}) {
  return `<label title="${name}">
    <input type="radio" name="coat" value="${id}">
    <span class="coat-${id}" style="--body:${colour(body)};--crest:${colour(crest)};--mane:${colour(mane[2])}"></span>
    <strong>${stableName}</strong>
    <small>${name}</small>
  </label>`;
}

function toggle(name,label,hint) {
  return `<label class="setting-switch">
    <span>${label}${hint ? `<small id="${name}-hint">${hint}</small>` : ''}</span>
    <input type="checkbox" role="switch" name="${name}"
      ${hint ? `aria-label="${label}" aria-describedby="${name}-hint"` : ''}>
  </label>`;
}

// The disclosure and switch are independent touch targets.
function expandable(name,label,options) {
  return `<div class="setting-fold">
    <button type="button" aria-expanded="false" aria-controls="${options}">${label}</button>
    <label class="setting-switch"><input type="checkbox" role="switch" name="${name}" aria-label="${label}"></label>
  </div>`;
}

function slider(name,label,min,max,step) {
  return `<div class="setting-range">
    <label for="setting-${name}">${label}</label>
    <output for="setting-${name}"></output>
    <input id="setting-${name}" type="range" name="${name}" min="${min}" max="${max}" step="${step}">
  </div>`;
}

export function createSettings(onChange,onReset) {
  const dialog=document.createElement('dialog');
  dialog.id='settings';
  dialog.setAttribute('aria-labelledby','settings-heading');
  dialog.innerHTML=`
    <div class="settings-head">
      <h2 id="settings-heading"><span>Settings</span><span>Weather</span></h2>
      <button class="close done" title="Close settings">Done</button>
    </div>
    <div class="settings-pages" role="group" aria-labelledby="settings-heading">
      <button data-page="general" aria-controls="settings-general">General</button>
      <button data-page="time" aria-controls="time-panel">Time</button>
      <button data-page="weather" aria-controls="weather-panel">Weather</button>
      <button data-page="advanced" aria-controls="settings-advanced">Advanced</button>
    </div>
    <div class="settings-body">
      <section id="settings-general">
        <label class="setting-language">Language
          <select name="language">
            <option lang="en" value="en">English</option>
            <option lang="pl" value="pl">Polski</option>
            <option lang="de" value="de">Deutsch</option>
          </select>
        </label>
        <fieldset class="appearance">
          <legend>Appearance</legend>
          <div class="choices">
            <label><input type="radio" name="theme" value="system"><span>System</span></label>
            <label><input type="radio" name="theme" value="light"><span>Light</span></label>
            <label><input type="radio" name="theme" value="dark"><span>Dark</span></label>
          </div>
        </fieldset>
        ${expandable('minimap','Minimap','map-options')}
        <div id="map-options">
          ${toggle('mapElevation','Elevation overlay','Show shaded relief, contours and heights in metres above sea level on both maps.')}
          <label class="setting-language">Map size
            <select name="mapSize"><option value="compact">Compact</option><option value="standard">Standard</option><option value="expanded">Expanded</option></select>
          </label>
          <label class="setting-language">Orientation
            <select name="mapOrientation"><option value="auto">Automatic</option><option value="north">North up</option><option value="heading">Heading up</option></select>
          </label>
          <small>Hold to enlarge. Pinch to zoom, tap with two fingers to reset. Automatic turns the map when riding or rowing.</small>
        </div>
        ${expandable('pads','On-screen controls','touch-options')}
        <div id="touch-options">
          ${toggle('swipeLook','Swipe to look','Move with your left thumb and swipe across the scene with your right. Turn off for two pads.')}
          <div id="landscape-option">
            ${toggle('landscape','Landscape navigation','Use compact controls for this visit. If the view stays upright, turn your phone sideways.')}
          </div>
        </div>
        ${toggle('thirdPerson','Follow Józef on foot','Third-person view · P')}
        ${toggle('winterCoat','Józef’s winter coat','Visible in third-person view')}
        ${toggle('hints','Walking and riding hints')}
        ${toggle('followRoads','Follow roads on horseback','Hold forward to follow the road. Steer to leave it.')}
        ${toggle('birdCalls','Bird calls','Hear nearby birds in the park and on the lake.')}
        ${toggle('reducedMotion','Reduce motion')}
        <div class="settings-tools"></div>
        <div class="settings-tools">
          <button type="button" id="reload-model" aria-describedby="reload-hint">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10a8 8 0 1 0 0 5M20 4v6h-6"/></svg>
            Reload model
          </button>
        </div>
        <small id="reload-hint">Load the latest version and keep your position and settings.</small>
      </section>
      <section id="settings-advanced" hidden>
        <fieldset class="appearance" aria-describedby="detail-hint">
          <legend>Scene detail</legend>
          <div class="choices">
            <label><input type="radio" name="detail" value="basic" checked><span>Basic</span></label>
            <label><input type="radio" name="detail" value="detailed"><span>Detailed</span></label>
            <label><input type="radio" name="detail" value="max"><span>Max</span></label>
          </div>
          <small id="detail-hint">Detailed adds architectural ornament, roof and masonry textures, foliage and wildflowers in WebGL.</small>
          <small>Max increases resolution, planting and interior detail when performance permits.</small>
        </fieldset>
        ${toggle('lockResolution','Keep full resolution','Keep the picture sharp while moving. This can lower the frame rate.')}
        ${toggle('renderStats','Show FPS and rendering statistics','Frame rate, peak frame time, draw calls, triangles and resolution.')}
        <fieldset><legend>Rendering path</legend>
          <div class="choices" id="render-path">
            <button type="button" data-path="auto">Auto</button>
            <button type="button" data-path="adaptive">Adaptive</button>
            <button type="button" data-path="classic">Classic</button>
          </div>
          <small>Changing the renderer reloads the walk. Auto resets the saved choice.</small>
        </fieldset>
        <small id="graphics-status"></small>
        <pre id="render-report"></pre>
        <fieldset><legend>Rendering benchmark</legend>
          <div class="choices" id="test-tour">
            <button type="button" data-seconds="135">2 min 15 s</button>
            <button type="button" data-seconds="900">15 min</button>
          </div>
          <small>Nine views in sunshine, snow and heavy rain. Results stay on this device.</small>
          <pre hidden id="tour-report"></pre>
        </fieldset>
        <a id="retry-graphics" hidden>Retry full WebGL graphics</a>
        <fieldset>
          <legend>Horse coat <output></output></legend>
          <div class="choices coats">${COATS.map(swatch).join('')}</div>
        </fieldset>
        ${slider('sensitivity','Look sensitivity',50,200,10)}
        ${slider('fov','Field of view',45,85,1)}
      </section>
      <button class="reset">Restore defaults</button>
    </div>
    <button id="all-weather" type="button">Weather settings</button>`;

  // Only preference inputs belong to this form. The clock keeps its own
  // handlers, including a partly typed time while the estate clock runs.
  const inputs=dialog.querySelectorAll('input');
  const language=dialog.querySelector('[name=language]');
  const coatName=dialog.querySelector('legend output');
  const clock=document.getElementById('time-panel');
  const clockButton=document.getElementById('time-toggle');
  const advanced=dialog.querySelector('#settings-advanced');
  const weather=document.getElementById('weather-panel');
  advanced.before(clock,weather);
  const tools=dialog.querySelector('.settings-tools');
  const help=document.getElementById('help');
  const full=document.getElementById('fullscreen');
  help.textContent='Tour controls';
  help.setAttribute('aria-haspopup','dialog');
  const fullText=document.createTextNode('Full screen');
  full.append(fullText);
  function syncFullscreen() {
    const active=!!document.fullscreenElement;
    fullText.data=t(active?'Exit full screen':'Full screen');
    full.setAttribute('aria-label',fullText.data);
    full.title=t(active?'Exit full screen (F)':'Full screen (F)');
  }
  document.addEventListener('fullscreenchange',syncFullscreen);
  document.addEventListener('sarnowlanguage',syncFullscreen);
  tools.append(help,full);
  dialog.querySelector('#reload-model').onclick=()=>{
    // pagehide saves the visit. Close first so the walk resumes unobstructed.
    dialog.close();
    const url=new URL(location.href);
    url.searchParams.set('retry',Date.now());
    location.replace(url);
  };
  document.body.append(dialog);

  const pages=dialog.querySelectorAll('[data-page]');
  const body=dialog.querySelector('.settings-body');
  const folds=Array.from(dialog.querySelectorAll('.setting-fold button'),button=>{
    const input=button.parentElement.querySelector('input');
    const panel=dialog.querySelector('#'+button.getAttribute('aria-controls'));
    function sync() {
      button.disabled=!input.checked;
      if(button.disabled) button.setAttribute('aria-expanded','false');
      panel.hidden=button.getAttribute('aria-expanded')!=='true';
    }
    button.onclick=()=>{
      button.setAttribute('aria-expanded',panel.hidden);
      sync();
    };
    return sync;
  });
  function selectPage(name,quick=false) {
    dialog.classList.toggle('quick-sky',quick);
    dialog.dataset.section=name;
    for(const button of pages) {
      const selected=button.dataset.page===name;
      button.setAttribute('aria-pressed',selected);
      dialog.querySelector('#'+button.getAttribute('aria-controls')).hidden=!selected;
    }
    clockButton.setAttribute('aria-expanded',name==='time');
    body.scrollTop=0;
  }
  for(const button of pages) button.onclick=()=>selectPage(button.dataset.page);
  function showWeather() {
    selectPage('weather');
    dialog.querySelector('[data-page=weather]').focus({preventScroll:true});
  }
  document.getElementById('weather-shortcut').onclick=showWeather;
  dialog.querySelector('#all-weather').onclick=showWeather;
  function openSettings() {
    selectPage('general');
    dialog.showModal();
  }
  const settingsButton=document.getElementById('settings-toggle');
  settingsButton.addEventListener('click',openSettings);
  // In map-only mode the usual toolbar is behind a permanent modal.
  const mapSettings=settingsButton.cloneNode(true);
  mapSettings.id='map-settings';
  mapSettings.removeAttribute('aria-keyshortcuts');
  mapSettings.title='Settings';
  mapSettings.onclick=openSettings;
  document.getElementById('overview').after(mapSettings);
  dialog.onclose=()=>{if(!dialog.open) selectPage('general');};
  dialog.querySelector('.done').onclick=()=>dialog.close();
  const skyButton=document.getElementById('quick-weather');
  skyButton.onclick=()=>{
    settingsButton.click();
    selectPage('weather',true);
  };
  weather.querySelector('#weather-mode').addEventListener('click',event=>{
    if(dialog.classList.contains('quick-sky') && event.target.closest('[data-mode]')) dialog.close();
  });
  // Dismiss on a backdrop tap, never on the end of a slider drag.
  let outside=false;
  const onBackdrop=e=>{
    if(e.target!==dialog) return false;
    const r=dialog.getBoundingClientRect();
    return e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom;
  };
  dialog.onpointerdown=e=>{outside=onBackdrop(e);};
  dialog.onclick=e=>{if(outside && onBackdrop(e)) dialog.close();};
  dialog.querySelector('.reset').onclick=()=>onReset();
  dialog.oninput=({target})=>{
    if(clock.contains(target) || weather.contains(target)) return;
    const value=target.type==='checkbox'?target.checked:
                target.type==='range'?target.valueAsNumber:target.value;
    onChange(target.name,value);
  };

  return function sync(settings) {
    dialog.querySelector('#landscape-option').hidden=!settings.swipeLook;
    for(const key of ['mapSize','mapOrientation']) dialog.querySelector('[name='+key+']').value=settings[key];
    language.value=settings.language||'en';
    for(const input of inputs) {
      const value=settings[input.name];
      if(input.type==='checkbox') input.checked=value;
      else if(input.type==='radio') input.checked=input.value===value;
      else {
        input.value=value;
        const display=value+(input.name==='fov'?'°':'%');
        input.setAttribute('aria-valuetext',display);
        input.parentElement.querySelector('output').value=display;
      }
    }
    for(const sync of folds) sync();
    const chosen=COATS.find(coat=>coat.id===settings.coat);
    coatName.value=chosen ? `${chosen.stableName} · ${t(chosen.name)}` : '';
  };
}