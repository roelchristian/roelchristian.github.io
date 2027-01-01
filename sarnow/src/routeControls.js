import {t} from './i18n.js';

// Both surfaces read the live route. Choosing the selected mode must never
// restart a leg, cancel a pause or invert the saved preference.
export function canGuide(camera,route) {
  return !!route && !route.target?.crossing && !camera.boat && (route===camera.carriage ||
    (route.via!=='bearing' && route.points.length>1));
}

export function routeControls(group,hold,choose,pause) {
  const [follow,auto]=group.querySelectorAll('button');
  group.setAttribute('role','group');
  follow.onclick=()=>choose(false);
  auto.onclick=()=>choose(true);
  hold.onclick=pause;
  let previous='';
  return (camera,route)=>{
    const guided=canGuide(camera,route);
    const key=[document.documentElement.lang,!!route,guided,!!route?.auto,!!route?.paused].join('/');
    if(previous===key)return;
    previous=key;
    group.hidden=!guided;
    hold.hidden=!route;
    if(!route)return;
    const label=t(route.paused?'Resume':'Pause');
    hold.title=label;
    hold.setAttribute('aria-label',label);
    hold.dataset.paused=String(!!route.paused);
    group.setAttribute('aria-label',t('Route guidance'));
    for(const button of [follow,auto]) {
      const automatic=button===auto;
      button.textContent=t(automatic?'Auto':'Follow');
      button.title=t(automatic?'Travel automatically':'Hold forward to follow the route');
      button.setAttribute('aria-label',button.textContent+' · '+button.title);
      button.setAttribute('aria-pressed',String(automatic===!!route.auto));
    }
  };
}
