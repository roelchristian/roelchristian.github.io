import {changeFlightSpeed} from './flight.js';
import {t} from './i18n.js';
// A captured pointer can slide between the four directions or steer diagonally.
// A brief press still moves one short step, even between slow animation frames.
function pad(root,labels,hub=null,hold=null) {
  const buttons=labels.map((label,i)=>{
    const button=document.createElement('button');
    button.title=t(label);
    button.setAttribute('aria-label',button.title);
    button.style.left=[33.333,66.667,33.333,0][i]+'%';
    button.style.top=[0,33.333,66.667,33.333][i]+'%';
    button.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 15 12 8 19 15"/></svg>';
    button.firstChild.style.transform='rotate('+i*90+'deg)';
    button.onclick=e=>{
      if(e.detail===0) nudge(i);
    };
    root.append(button);
    return button;
  });
  let pointer=null,x=0,y=0,remaining=0,stick=null;
  function set(a,b) {
    x=a;y=b;
    buttons.forEach((button,i)=>button.classList.toggle('active',[y,x,-y,-x][i]>.34));
  }
  function nudge(i) {
    set([0,1,0,-1][i],[1,0,-1,0][i]);
    remaining=.14;
  }
  function steer(e) {
    if(pointer!==e.pointerId) return;
    const rect=stick?.rect ?? root.getBoundingClientRect();
    const a=e.clientX-rect.left-rect.width/2,b=rect.top+rect.height/2-e.clientY;
    const r=Math.hypot(a,b);
    if(stick) {
      // A centre tap changes pace. Once a drag starts, returning to centre
      // stops movement without treating release as a second command.
      if(stick.tap && Math.hypot(a-stick.a,b-stick.b)<7) return;
      stick.tap=false;
      const dead=rect.width*.065,limit=rect.width*.30;
      const gain=r<=dead?0:Math.min(1,(r-dead)/(limit-dead))/r;
      set(a*gain,b*gain);
      hub.style.transform='translate('+75*x+'%,'+(-75*y)+'%)';
    } else if(r<rect.width*.12) set(0,0);
    else set(Math.abs(a/r)<.21?0:a/r,Math.abs(b/r)<.21?0:b/r);
  }
  root.onpointerdown=e=>{
    if(e.button!==0 || pointer!==null || e.target.closest('.hub')) return;
    e.preventDefault();
    pointer=e.pointerId;
    root.setPointerCapture(pointer);
    if(hub && document.body.classList.contains('mobile-nav')) {
      const rect=root.getBoundingClientRect();
      const a=e.clientX-rect.left-rect.width/2,b=rect.top+rect.height/2-e.clientY;
      stick={rect,a,b,tap:Math.hypot(a,b)<=rect.width*.20};
      if(stick.tap && hold && !hub.disabled) {
        stick.timer=setTimeout(()=>{
          if(stick?.tap && !hub.disabled && hold()) clear();
        },480);
      }
      root.classList.toggle('steering',true);
      remaining=0;
      set(0,0);
    } else remaining=.115;
    steer(e);
  };
  root.onpointermove=steer;
  root.onpointerup=e=>{
    if(pointer!==e.pointerId) return;
    if(stick) {
      const tap=stick.tap;
      clear();
      if(tap && !hub.disabled) hub.click();
      return;
    }
    pointer=null;
    if(remaining<=0) set(0,0);
  };
  function clear() {
    if(stick) {
      if(stick.timer) clearTimeout(stick.timer);
      hub.style.transform='';
      root.classList.toggle('steering',false);
      stick=null;
    }
    pointer=null;remaining=0;set(0,0);
  }
  root.onpointercancel=root.onlostpointercapture=e=>{
    if(pointer===e.pointerId) clear();
  };
  root.oncontextmenu=e=>e.preventDefault();
  function describe(names) {
    buttons.forEach((button,i)=>{
      button.title=t(names[i]);
      button.setAttribute('aria-label',button.title);
    });
  }
  return {clear,describe,read(dt) {
    const result=[x,y];
    if(remaining>0) {
      remaining-=dt;
      if(remaining<=0 && pointer===null) set(0,0);
    }
    return result;
  }};
}

export function walkingPads(camera) {
  const onLand=['Move forward','Move right','Move backwards','Move left'];
  const afloat=['Row forward','Steer right','Back water','Steer left'];
  const pace=document.querySelector('#move .hub');
  const move=pad(document.querySelector('#move'),onLand,pace,()=>{
    if(camera.carriage || survey) return false;
    document.querySelector('#travel-toggle').click();
    return true;
  });
  const look=pad(document.querySelector('#look'),['Look up','Turn right','Look down','Turn left']);
  const pads=document.querySelector('#pads');
  const label=document.querySelector('#move span');
  const gait=document.querySelector('#gait'), hint=document.querySelector('#pace-hint');
  const foot=['Stroll','Walk','Brisk','Jog','Run'], saddle=['Trot','Canter','Gallop','Walk'];
  const saddleOrder=[3,0,1,2];
  const run=foot.length-1;
  let footPace=1, horsePace=0;
  let rowing=false, water='', shift=false, mounted=false, survey=false, lastTap=-Infinity;
  const footLimit=()=>camera.paceLimited?2:run;
  const horseLimit=()=>camera.paceLimited?1:saddleOrder.length-1;
  function nextPace() {
    if(!mounted) return (footPace+1)%(footLimit()+1);
    return saddleOrder[(saddleOrder.indexOf(horsePace)+1)%(horseLimit()+1)];
  }
  function refreshPace() {
    lastTap=-Infinity;
    footPace=Math.min(footPace,footLimit());
    horsePace=saddleOrder[Math.min(saddleOrder.indexOf(horsePace),horseLimit())];
    updatePace();
  }
  function current() {
    if(survey) return 0;
    if(camera.paceLimited) return mounted?(shift?0:horsePace):(shift?footLimit():footPace);
    if(mounted) return shift && horsePace!==2?1:horsePace;
    return shift?run:footPace;
  }
  function updatePace() {
    const names=mounted?saddle:foot;
    const selected=mounted?horsePace:footPace;
    const i=current(), name=survey?'Move':names[i];
    if(camera.carriage) {
      pace.disabled=false;
      pace.title=t('Change pace');
      pace.setAttribute('aria-label',pace.title);
      pace.dataset.speed=camera.carriage.pace;
      label.textContent=camera.carriage.paceLabel||t('Carriage');
      if(gait) gait.textContent=label.textContent;
      if(hint) hint.textContent='';
      return;
    }
    if(rowing) {
      pace.disabled=true;
      pace.title=t('Row and steer with the left control');
      pace.setAttribute('aria-label',pace.title);
      pace.dataset.speed=0;
      label.textContent=t('Row');
      if(gait) gait.textContent=t('Rowing');
      if(hint) hint.textContent=t(pads.hidden?'W S to row · A D to steer\nX at the jetty':'Left pad to row and steer\nSwipe to look');
      return;
    }
    if(water) {
      pace.disabled=true;
      pace.title=t('The horse walks through water');
      pace.setAttribute('aria-label',pace.title);
      pace.dataset.speed=0;
      label.textContent=t('Wade');
      if(gait) gait.textContent=t(water==='deep'?'Deep water':'Wading');
      if(hint) hint.textContent=t(water==='deep'?'Turn back towards the bank':'Reach dry ground to dismount');
      return;
    }
    if(survey) {
      pace.disabled=false;
      pace.title=t('Change pace');
      pace.setAttribute('aria-label',pace.title);
      pace.dataset.speed=0;
      label.textContent=t('Move');
      if(gait) gait.textContent='';
      if(hint) hint.textContent='';
      return;
    }
    const next=names[nextPace()];
    pace.disabled=false;
    pace.title=camera.paceLimited || mounted && (selected===2 || selected===3)?t(name)+' · '+t('Change pace'):t(name+' · Change to '+next);
    pace.setAttribute('aria-label',pace.title);
    pace.dataset.speed=mounted && i===3?'walk':i;
    label.textContent=t(name);
    if(gait) gait.textContent=t(name);
    if(hint) {
      if(camera.paceLimited) hint.textContent=pads.hidden?t('[ or ] to change pace'):t('Change pace')+' · '+t(next);
      else if(mounted && (selected===2 || selected===3) && !pads.hidden) hint.textContent=t('Change pace')+' · '+t(next);
      else if(mounted && selected===3) hint.textContent=t('[ or ] to change pace');
      else if(!pads.hidden && !shift) {
        hint.textContent=t('Tap the left pad’s centre\n'+(mounted?'to '+next.toLowerCase():'for '+next));
      } else if(!mounted) {
        if(shift && footPace!==run) hint.textContent=t('Release Shift for '+foot[footPace]);
        else hint.textContent=t('[ or ] to change pace'+(i===run?'':'\nHold Shift to run'));
      } else if(i===2) hint.textContent=t('Tap Shift to trot');
      else if(selected===1) hint.textContent=t('Double-tap Shift to gallop');
      else {
        const change=i===0?'Hold Shift to canter':'Release Shift to trot';
        hint.textContent=t(change+'\nDouble-tap Shift to gallop');
      }
    }
  }
  document.addEventListener('sarnowlanguage',()=>{
    move.describe(rowing?afloat:onLand);
    updatePace();
  });
  function setWater(state) {
    if(state===water) return;
    water=state;
    lastTap=-Infinity;
    updatePace();
  }
  function setMounted(riding, aerial=false, aboard=false) {
    if(rowing!==aboard) move.describe(aboard?afloat:onLand);
    rowing=aboard;
    water='';
    if(!riding && !aerial && horsePace===2) horsePace=0;
    mounted=riding;
    survey=aerial;
    lastTap=-Infinity;
    updatePace();
  }
  // A held Shift is momentary. A double tap selects the same gallop as the pad.
  function setShift(held, time) {
    if(held===shift) return;
    shift=held;
    if(held && mounted && !water && !camera.paceLimited) {
      if(horsePace===2) {
        horsePace=0;
        lastTap=-Infinity;
      } else if(time-lastTap<=350) {
        horsePace=2;
        lastTap=-Infinity;
      } else lastTap=time;
    }
    updatePace();
  }
  function clear() {
    move.clear();look.clear();
    lastTap=-Infinity;
  }
  function setVisible(visible) {
    if(visible===!pads.hidden) return;
    clear();
    pads.hidden=!visible;
    updatePace();
  }
  function changeFootPace(delta) {
    if(survey) return changeFlightSpeed(camera,delta);
    if(rowing || water) return;
    if(mounted) {
      horsePace=saddleOrder[Math.max(0,Math.min(horseLimit(),saddleOrder.indexOf(horsePace)+delta))];
      updatePace();
      return;
    }
    footPace=Math.max(0,Math.min(footLimit(),footPace+delta));
    updatePace();
  }
  pace.onclick=()=>{
    if(camera.carriage) return camera.carriage.cyclePace?.();
    if(survey) return changeFlightSpeed(camera,1,true);
    if(water) return;
    if(mounted) horsePace=nextPace();
    else footPace=nextPace();
    lastTap=-Infinity;
    updatePace();
  };
  function recentre() {
    look.clear();
    camera.pitch=survey?-.72:camera.carriage?-.22:0;
    camera.yaw=camera.boat?.yaw??camera.carriage?.heading??camera.mapRoute?.heading??camera.yaw;
  }
  document.querySelector('#look .hub').onclick=recentre;
  const validFoot=i=>Number.isInteger(i) && !!foot[i];
  const validHorse=i=>Number.isInteger(i) && !!saddle[i];
  const validPaces=saved=>validFoot(saved?.footPace) && validHorse(saved?.horsePace);
  function restorePaces(saved) {
    if(validFoot(saved?.footPace)) footPace=saved.footPace;
    if(validHorse(saved?.horsePace)) horsePace=saved.horsePace;
    refreshPace();
  }
  return {refreshPace,canSelect:(horse,i)=>i<=(horse?horseLimit():footLimit()),clear,recentre,setVisible,setMounted,setShift,setWater,changeFootPace,
    paces:()=>({footPace,horsePace}),validPaces,restorePaces,read(dt) {
    if(camera.carriage?.paceLabel && label.textContent!==camera.carriage.paceLabel) updatePace();
    const [x,y]=move.read(dt),[turn,tilt]=look.read(dt);
    const i=current();
    return {x,y,turn,tilt,footPace:mounted||survey?footPace:i,
      walking:mounted && i===3,quick:mounted?(i===1 || i===2):i===run,galloping:mounted && i===2};
  }};
}
