import {t} from './i18n.js';
import {nearestCarriageStop} from './mapNav.js';
import {canStand} from './estate.js';

const paces=[['Stroll','Walk','Brisk','Jog','Run'],['Walk','Trot','Canter','Gallop']];
const names=['On foot','Horseback','Carriage','Rowing','Aerial survey'];

// The toolbar reflects actual travel. Picking a stop never mounts the team
// until a destination has been selected.
export function travelModes(camera,coach,pads,ride,context,reset) {
  const el=id=>document.getElementById('travel-'+id);
  const picker=el('picker'),toggle=el('toggle'),menu=el('menu'),bar=el('paces');
  const options=['foot','horse','coach'].map(el);
  const buttons=paces[0].map(()=>{
    const button=document.createElement('button');
    bar.append(button);
    return button;
  });
  let shown=-1;
  menu.hidden=true;
  function refresh(force=false) {
    const {survey,indoors}=context();
    const mode=survey?4:camera.boat?3:camera.carriage?2:camera.mounted?1:0;
    if(mode!==shown || force) {
      shown=mode;
      toggle.querySelector('span').textContent=t(names[mode]);
      toggle.querySelector('svg').innerHTML=options[mode<3?mode:0].querySelector('svg').innerHTML;
      toggle.title=t('Travel mode')+' (G)';
      toggle.setAttribute('aria-label',t('Travel mode')+' · '+t(names[mode]));
    }
    if(menu.hidden) return;
    const stop=nearestCarriageStop(camera);
    const nearby=coach.available();
    const locked=survey?'Choose a ground view':camera.boat||camera.water?'Return to land first':
      camera.stair?'Finish the stairs first':'';
    const horseLock=locked || (mode===2 ? (!canStand(camera.x,camera.z,true)?'Step outside to ride':'') :
      ride.disabled?(ride.title||'Step outside to ride'):'');
    const coachLock=locked || (indoors?'Leave the building first':'');
    const status=[t(locked || (mode===2?'Alight and walk':'Explore paths and interiors')),
      t(horseLock || (mode===2?'Alight and ride':'Follow the road')),
      coachLock?t(coachLock):mode===2?t('Travel between stops'):nearby?t('Choose a destination'):
        t('Plan via')+' · '+t(stop.label)];
    options.forEach((b,i)=>{
      b.disabled=!![locked,horseLock,coachLock][i];
      b.setAttribute('aria-pressed',String(mode===i));
      b.querySelector('small').textContent=status[i];
    });
    document.getElementById('choose-route').hidden=mode>=2;
    bar.hidden=mode>1 || !!locked;
    if(bar.hidden) return;
    const key=mode?'horsePace':'footPace';
    const selected=pads.paces()[key];
    buttons.forEach((button,i)=>{
      const index=mode?[3,0,1,2][i]:i;
      const label=paces[mode][i];
      button.hidden=!label;
      if(!label) return;
      button.disabled=!pads.canSelect(mode,i);
      button.textContent=t(label);
      button.setAttribute('aria-pressed',String(index===selected));
      button.onclick=()=>{
        pads.restorePaces({[key]:index});
        close(true);
      };
    });
  }
  function close(focus=false) {
    menu.hidden=true;
    toggle.setAttribute('aria-expanded','false');
    if(focus) toggle.focus({preventScroll:true});
  }
  toggle.onclick=()=>{
    if(!menu.hidden) return close(true);
    coach.cancel();
    reset();
    menu.hidden=false;
    toggle.setAttribute('aria-expanded','true');
    refresh(true);
  };
  document.getElementById('choose-route').onclick=()=>{
    close();
    document.dispatchEvent(new CustomEvent('openplanner',{detail:{mode:camera.mounted?'horse':'foot'}}));
  };
  options.forEach((button,i)=>button.onclick=()=>{
    close(true);
    if(i===2) {
      if(!camera.carriage && !coach.choose()) document.dispatchEvent(new CustomEvent('openplanner',{detail:{mode:'coach'}}));
      return;
    }
    coach.cancel();
    if(camera.carriage) coach.exit();
    if(!!camera.mounted!==(i===1)) ride.click();
    refresh();
  });

  document.addEventListener('sarnowlanguage',()=>refresh(true));
  for(const type of ['pointerdown','focusin']) document.addEventListener(type,e=>{
    if(!menu.hidden && !picker.contains(e.target)) close();
  });
  return {refresh,close,open:()=>!menu.hidden,toggle:()=>toggle.click()};
}
