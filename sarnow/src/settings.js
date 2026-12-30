import {COATS} from './coats.js';

const colour=n=>'#'+n.toString(16).padStart(6,'0');

function swatch({id,name,body,crest,mane}) {
  return `<label title="${name}">
    <input type="radio" name="coat" value="${id}" aria-label="${name}">
    <span class="coat-${id}" style="--body:${colour(body)};--crest:${colour(crest)};--mane:${colour(mane[2])}"></span>
  </label>`;
}

function toggle(name,label,hint) {
  return `<label class="setting-switch">
    <span>${label}${hint ? `<small id="${name}-hint">${hint}</small>` : ''}</span>
    <input type="checkbox" role="switch" name="${name}"
      ${hint ? `aria-label="${label}" aria-describedby="${name}-hint"` : ''}>
  </label>`;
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
      <h2 id="settings-heading">Settings</h2>
      <button class="close" aria-label="Close settings">×</button>
    </div>
    <div class="settings-body">
      <fieldset class="appearance">
        <legend>Appearance</legend>
        <div class="choices">
          <label><input type="radio" name="theme" value="system"><span>System</span></label>
          <label><input type="radio" name="theme" value="light"><span>Light</span></label>
          <label><input type="radio" name="theme" value="dark"><span>Dark</span></label>
        </div>
      </fieldset>
      <fieldset class="appearance" aria-describedby="detail-hint">
        <legend>Scene detail</legend>
        <div class="choices">
          <label><input type="radio" name="detail" value="basic" checked><span>Basic</span></label>
          <label><input type="radio" name="detail" value="detailed" disabled><span>Detailed</span></label>
          <label><input type="radio" name="detail" value="max" disabled><span>Max</span></label>
        </div>
        <small id="detail-hint">Detailed and Max are not yet available.</small>
      </fieldset>
      ${toggle('minimap','Minimap')}
      ${toggle('pads','On-screen controls')}
      ${toggle('hints','Walking and riding hints')}
      ${toggle('followRoads','Follow roads on horseback','Hold forward to follow the road. Steer to leave it.')}
      ${toggle('birdCalls','Bird calls','Hear nearby birds in the park and on the lake.')}
      ${toggle('reducedMotion','Reduce motion')}
      <details>
        <summary>Advanced <small>Horse, camera and performance</small>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
        </summary>
        ${toggle('lockResolution','Keep full resolution','Keep the picture sharp while moving. This can lower the frame rate.')}
        ${toggle('renderStats','Show FPS and rendering statistics','Frame rate, peak frame time, draw calls, triangles and resolution.')}
        <small id="graphics-status"></small>
        <a id="retry-graphics" hidden>Retry full WebGL graphics</a>
        <fieldset>
          <legend>Horse coat <output></output></legend>
          <div class="choices coats">${COATS.map(swatch).join('')}</div>
        </fieldset>
        ${slider('sensitivity','Look sensitivity',50,200,10)}
        ${slider('fov','Field of view',45,85,1)}
      </details>
      <div class="settings-buttons">
        <button class="reset">Restore defaults</button>
        <button class="done">Done</button>
      </div>
    </div>`;
  document.body.append(dialog);

  document.getElementById('settings-toggle').addEventListener('click',()=>dialog.showModal());
  dialog.querySelector('.close').onclick=dialog.querySelector('.done').onclick=()=>dialog.close();
  dialog.querySelector('.reset').onclick=()=>onReset();
  const details=dialog.querySelector('details');
  details.ontoggle=()=>{
    if(details.open) details.scrollIntoView({block:'start'});
  };
  dialog.oninput=({target})=>{
    const value=target.type==='checkbox'?target.checked:
                target.type==='range'?target.valueAsNumber:target.value;
    onChange(target.name,value);
  };

  const inputs=dialog.querySelectorAll('input');
  const coatName=dialog.querySelector('legend output');
  return function sync(settings) {
    for(const input of inputs) {
      const value=input.name==='detail'?'basic':settings[input.name];
      if(input.type==='checkbox') input.checked=value;
      else if(input.type==='radio') input.checked=input.value===value;
      else {
        input.value=value;
        const display=value+(input.name==='fov'?'°':'%');
        input.setAttribute('aria-valuetext',display);
        input.parentElement.querySelector('output').value=display;
      }
    }
    coatName.value=COATS.find(coat=>coat.id===settings.coat)?.name||'';
  };
}
