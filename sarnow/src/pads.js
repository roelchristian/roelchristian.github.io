// A captured pointer can slide between the four directions or steer diagonally.
// A brief press still moves one short step, even between slow animation frames.
function pad(root,labels) {
  const buttons=labels.map((label,i)=>{
    const button=document.createElement('button');
    button.title=label;
    button.setAttribute('aria-label',label);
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
  let pointer=null,x=0,y=0,remaining=0;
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
    const rect=root.getBoundingClientRect();
    const a=e.clientX-rect.left-rect.width/2,b=rect.top+rect.height/2-e.clientY;
    const r=Math.hypot(a,b);
    if(r<rect.width*.12) set(0,0);
    else set(Math.abs(a/r)<.21?0:a/r,Math.abs(b/r)<.21?0:b/r);
  }
  root.onpointerdown=e=>{
    if(e.button!==0 || pointer!==null || e.target.closest('.hub')) return;
    e.preventDefault();
    pointer=e.pointerId;
    root.setPointerCapture(pointer);
    remaining=.115;
    steer(e);
  };
  root.onpointermove=steer;
  root.onlostpointercapture=e=>{
    if(pointer!==e.pointerId) return;
    pointer=null;
    if(remaining<=0) set(0,0);
  };
  function clear() {
    pointer=null;remaining=0;set(0,0);
  }
  root.onpointercancel=clear;
  root.oncontextmenu=e=>e.preventDefault();
  return {clear,read(dt) {
    const result=[x,y];
    if(remaining>0) {
      remaining-=dt;
      if(remaining<=0 && pointer===null) set(0,0);
    }
    return result;
  }};
}

export function walkingPads(camera) {
  const move=pad(document.querySelector('#move'),['Move forward','Move right','Move backwards','Move left']);
  const look=pad(document.querySelector('#look'),['Look up','Turn right','Look down','Turn left']);
  const pads=document.querySelector('#pads'),toggle=document.querySelector('#pad-toggle');
  const pace=document.querySelector('#move .hub');
  const label=document.querySelector('#move span');
  const gait=document.querySelector('#gait'), hint=document.querySelector('#pace-hint');
  const foot=['Walk','Run'], saddle=['Trot','Canter','Gallop'];
  let water='', selected=0, shift=false, mounted=false, survey=false, lastTap=-Infinity;
  function current() {
    return survey?0:Math.max(selected,Number(shift));
  }
  function updatePace() {
    const names=mounted?saddle:foot;
    const i=current(), name=survey?'Move':names[i];
    if(water) {
      pace.disabled=true;
      pace.title='The horse walks through water';
      pace.setAttribute('aria-label',pace.title);
      pace.dataset.speed=0;
      label.textContent='Wade';
      if(gait) gait.textContent=water==='deep'?'Deep water':'Wading';
      if(hint) hint.textContent=water==='deep'?'Turn back towards the bank':'Reach dry ground to dismount';
      return;
    }
    pace.disabled=survey;
    pace.title=survey?'Fixed survey speed':name+' · Change to '+names[(selected+1)%names.length];
    pace.setAttribute('aria-label',pace.title);
    pace.dataset.speed=i;
    label.textContent=name;
    if(gait) gait.textContent=mounted?name:'';
    if(hint) {
      if(!mounted) hint.textContent='';
      else if(!pads.hidden && !shift) {
        const next=saddle[(selected+1)%saddle.length].toLowerCase();
        hint.textContent='Tap the left pad’s centre\nto '+next;
      } else if(i===2) hint.textContent='Tap Shift to trot';
      else if(selected===1) hint.textContent='Double-tap Shift to gallop';
      else {
        const change=i===0?'Hold Shift to canter':'Release Shift to trot';
        hint.textContent=change+'\nDouble-tap Shift to gallop';
      }
    }
  }
  function setWater(state) {
    if(state===water) return;
    water=state;
    lastTap=-Infinity;
    updatePace();
  }
  function setMounted(riding, aerial=false) {
    water='';
    if(!riding && !aerial && selected===2) selected=0;
    mounted=riding;
    survey=aerial;
    lastTap=-Infinity;
    updatePace();
  }
  // A held Shift is momentary. A double tap selects the same gallop as the pad.
  function setShift(held, time) {
    if(held===shift) return;
    shift=held;
    if(held && mounted && !water) {
      if(selected===2) {
        selected=0;
        lastTap=-Infinity;
      } else if(time-lastTap<=350) {
        selected=2;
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
    toggle.setAttribute('aria-pressed',visible);
    updatePace();
  }
  pace.onclick=()=>{
    selected=(selected+1)%(mounted?saddle.length:foot.length);
    lastTap=-Infinity;
    updatePace();
  };
  document.querySelector('#look .hub').onclick=()=>{look.clear();camera.pitch=0;};
  return {clear,setVisible,setMounted,setShift,setWater,read(dt) {
    const [x,y]=move.read(dt),[turn,tilt]=look.read(dt);
    return {x,y,turn,tilt,quick:current()>0,galloping:current()===2};
  }};
}
