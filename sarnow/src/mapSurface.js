import {t} from './i18n.js';

// Screen x is westward -z, screen y is +x. Bound every real bend and
// leave room for the locator, scale and endpoint halo on a narrow screen.
export function routeFrame(paths,origin,target,w,h){
  if(!(w>0 && h>0) || !paths?.some(p=>p.length>1))return;
  let n=Infinity,s=-Infinity,e=Infinity,b=-Infinity;
  function include(x,z) {
    if(!Number.isFinite(x)||!Number.isFinite(z))return;
    n=Math.min(n,x);s=Math.max(s,x);e=Math.min(e,z);b=Math.max(b,z);
  }
  include(origin.x,origin.z);
  include(target.x,target.z);
  for(const line of paths)for(const [x,z] of line)include(x,z);
  if(!Number.isFinite(n))return;
  const dx=Math.min(w*.25,68),dy=Math.min(h*.25,52);
  const scale=Math.min((w-2*dx)/Math.max(b-e,24),(h-2*dy)/Math.max(s-n,24));
  return {x:(s+n)/2,z:(b+e)/2,scale};
}

export function previewLine(ctx,paths,point,{halo,route}) {
  ctx.save();
  ctx.beginPath();
  // A transfer or change of level must not draw a shortcut between legs.
  for(const line of paths){
    if(line.length<2)continue;
    ctx.moveTo(...point(...line[0]));
    for(let i=1;i<line.length;i++)ctx.lineTo(...point(...line[i]));
  }
  ctx.strokeStyle=halo;ctx.lineWidth=6;ctx.stroke();
  ctx.strokeStyle=route;ctx.lineWidth=3.5;ctx.stroke();
  ctx.restore();
}

export function nextSheet(state,dy){
  const stops=['compact','journey','details'];
  const i=stops.indexOf(state);
  return stops[Math.max(0,Math.min(2,i+(dy<0?1:-1)))];
}

const copy=(en,pl,de)=>({pl,de})[document.documentElement.lang]||en;
function button(id){
  const b=document.createElement('button');
  b.type='button';
  b.id=id;
  return b;
}

// A centred plan includes a margin of 12 m on each side. The enlarged
// palace can exceed the usual 180 m threshold on either screen orientation.
export const planMargin=12;
export function floorInView(building,{x,z,scale},w,h){
  if(!building)return false;
  const limit=Math.max(180,Math.max(building.width,building.height)+2*planMargin);
  return Math.min(w,h)<=limit*scale+.5 &&
    Math.abs(building.x-x)<(h/scale+building.height)/2 &&
    Math.abs(building.z-z)<(w/scale+building.width)/2;
}

// Plans run from the lowest storey upwards. Keep the original indices
// for previews, but place the highest storey first in the menu.
export function floorRows({levels,current},lang) {
  const below=['Cellar','Cellars','Crypt','Vault'].includes(levels[0].label);
  const ground=lang==='pl'?'P':lang==='de'?'EG':'G';
  return levels.map(({label},i)=>{
    const n=i-Number(below);
    return {i,label,here:i===current,code:n<0?'−1':n===0?ground:String(n)};
  }).reverse();
}

export function floorPicker(plan,select){
  const panel=plan.querySelector('#map-floors'),toggle=panel.querySelector('#floor-toggle');
  const menu=panel.querySelector('#floor-options'),badge=toggle.querySelector('span');
  let model,view;
  function close(refocus=false){
    if(menu.hidden)return false;
    menu.hidden=true;
    toggle.setAttribute('aria-expanded','false');
    if(refocus)toggle.focus({preventScroll:true});
    return true;
  }
  function focusRow(row){
    row.focus({preventScroll:true});
    row.scrollIntoView({block:'nearest'});
  }
  toggle.onclick=()=>{
    if(close(true))return;
    menu.hidden=false;
    toggle.setAttribute('aria-expanded','true');
    focusRow(menu.querySelector('[aria-pressed=true]'));
  };
  menu.onkeydown=e=>{
    const b=e.target;
    const next={ArrowUp:b.previousElementSibling,ArrowDown:b.nextElementSibling,
      Home:menu.firstElementChild,End:menu.lastElementChild}[e.key];
    if(next){e.preventDefault();focusRow(next);}
  };
  const outside=e=>{if(!menu.hidden && !panel.contains(e.target))close();};
  plan.addEventListener('pointerdown',outside,true);
  plan.addEventListener('focusin',outside);
  plan.addEventListener('close',()=>close());
  function mark(i){
    view=i;
    for(const row of menu.children){
      const active=Number(row.dataset.index)===i;
      row.setAttribute('aria-pressed',String(active));
      if(active){
        badge.textContent=row.dataset.code;
        toggle.title=toggle.ariaLabel=t('View floor plan')+' · '+t(model.levels[i].label);
      }
    }
  }
  function render(floors,selected=floors?.current){
    close();
    model=floors;
    panel.hidden=!floors;
    menu.replaceChildren();
    if(!floors)return;
    for(const {i,label,code,here} of floorRows(floors,document.documentElement.lang)){
      const row=document.createElement('button'),name=document.createElement('span');
      row.type='button';
      row.dataset.index=i;
      row.dataset.code=code;
      name.textContent=t(label);
      if(here){
        row.setAttribute('aria-current','true');
        const location=document.createElement('small');
        location.textContent=t('You are here');
        name.append(location);
      }
      row.append(name);
      row.onclick=()=>{close(true);select(i);};
      menu.append(row);
    }
    mark(selected);
  }
  return {render,mark,localise:()=>render(model,view),hideMenu:()=>close(true),
    visible(local){
      const hidden=!model || !local;
      if(hidden)close();
      if(panel.hidden!==hidden)panel.hidden=hidden;
    },
    label:()=>model?.levels[view]?.label};
}

export function mapSurface(plan,{levels,names,relief,card,locate,fit}){
  const head=plan.querySelector('.map-head'),surface=plan.querySelector('.sheet');
  const explore=button('map-explore'),layers=button('map-layers'),menu=document.createElement('section');
  const area=plan.querySelector('#map-area');
  menu.id='layer-options';
  menu.hidden=true;
  layers.setAttribute('aria-controls',menu.id);
  layers.setAttribute('aria-expanded','false');
  const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
  layers.innerHTML=icon('M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5');
  explore.innerHTML=icon('M7 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0H16a3.5 3.5 0 0 1 0 7H8a3.5 3.5 0 0 0 0 7H17m4 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0')+'<span></span>';
  explore.setAttribute('aria-haspopup','dialog');
  explore.setAttribute('aria-controls','excursions');
  area.after(explore,layers,menu);
  menu.append(levels,plan.querySelector('#overview'),names,relief);
  const nameLabel=document.createElement('span');
  names.append(nameLabel);
  function setMenu(open){
    menu.hidden=!open;
    layers.setAttribute('aria-expanded',String(open));
    if(open)menu.querySelector('button[aria-pressed="true"]:not([hidden])')?.focus({preventScroll:true});
  }
  layers.onclick=()=>setMenu(menu.hidden);
  menu.addEventListener('click',e=>{
    if(!e.target.closest('button'))return;
    setMenu(false);
    layers.focus({preventScroll:true});
  });
  plan.addEventListener('pointerdown',e=>{
    if(!menu.hidden && !menu.contains(e.target) && !layers.contains(e.target))setMenu(false);
  },true);
  plan.addEventListener('focusin',e=>{
    if(!menu.contains(e.target)&&!layers.contains(e.target))setMenu(false);
  });
  explore.onclick=()=>{setMenu(false);document.getElementById('excursion-open')?.click();};
  const marker=document.createElement('i'),height=document.createElement('span');
  marker.id='map-tap';marker.hidden=true;marker.setAttribute('aria-hidden','true');
  height.id='live-height';height.hidden=true;
  surface.append(marker,height);
  const handle=button('sheet-handle'),detail=document.createElement('section');
  detail.id='place-details';
  handle.setAttribute('aria-controls',card.id);
  card.prepend(handle);
  card.append(detail);
  const line=document.createElement('p'),nearby=document.createElement('section');
  const overview=button('preview-route'),inspect=button('inspect-place');
  line.hidden=true;overview.hidden=true;
  detail.append(line,overview,inspect,nearby);

  function state(which){
    plan.dataset.sheet=which;
    handle.setAttribute('aria-expanded',String(which!=='compact'));
    handle.setAttribute('aria-label',which==='details'?
      copy('Collapse place details','Zwiń szczegóły','Details einklappen'):
      copy('Expand place details','Rozwiń szczegóły','Details erweitern'));
    handle.textContent=which==='compact'?copy('Route','Trasa','Route'):which==='details'?
      copy('Less','Mniej','Weniger'):copy('Details','Szczegóły','Details');
    card.scrollTop=0;
  }
  state('journey');
  // Keep the handle accessible by keyboard and as a 44 px touch target.
  // Swiping anywhere else on the card still scrolls its contents normally.
  let grabbed,dragged=false;
  handle.onpointerdown=e=>{
    if(e.button!==0)return;
    grabbed={id:e.pointerId,y:e.clientY};
    dragged=false;
    handle.setPointerCapture(e.pointerId);
  };
  handle.onpointerup=e=>{
    if(grabbed?.id!==e.pointerId)return;
    const dy=e.clientY-grabbed.y;
    grabbed=null;
    if(Math.abs(dy)<14)return;
    dragged=true;
    state(nextSheet(plan.dataset.sheet,dy));
  };
  handle.onpointercancel=handle.onlostpointercapture=()=>{grabbed=null;};
  handle.onclick=e=>{
    if(dragged && e.detail){dragged=false;return;}
    state(plan.dataset.sheet==='details'?'compact':nextSheet(plan.dataset.sheet,-1));
  };
  handle.onkeydown=e=>{
    if(e.key!=='ArrowUp' && e.key!=='ArrowDown')return;
    e.preventDefault();
    state(nextSheet(plan.dataset.sheet,e.key==='ArrowUp'?-1:1));
  };
  overview.onclick=fit;
  inspect.onclick=locate;
  function localise(){
    layers.title=layers.ariaLabel=menu.ariaLabel=copy('Map extent and layers','Zasięg i warstwy mapy','Kartenausschnitt und Ebenen');
    explore.lastChild.textContent=copy('Tours','Trasy','Touren');
    explore.title=explore.ariaLabel=copy('Tours · walks, rides and carriage drives','Trasy · spacery, jazda konna i przejażdżki powozem','Touren · Spaziergänge, Ausritte und Kutschfahrten');
    nameLabel.textContent=copy('Names','Nazwy','Namen');
    inspect.textContent=copy('Show place','Pokaż miejsce','Ort zeigen');
    overview.textContent=copy('Whole route','Cała trasa','Ganze Route');
    state(plan.dataset.sheet);
  }
  localise();
  return {
    state,localise,
    hideMenu(){
      if(menu.hidden)return false;
      setMenu(false);layers.focus({preventScroll:true});return true;
    },
    mark(p){
      marker.hidden=!p;
      if(p)marker.style.transform='translate('+p.offsetX+'px,'+p.offsetY+'px)';
    },
    elevation(value){
      height.hidden=!value;
      if(height.textContent!==value)height.textContent=value;
    },
    describe(route){
      overview.hidden=line.hidden=!route?.paths?.some(p=>p.length>1);
      if(line.hidden)return;
      const p=route.paths.find(path=>path.length>1);
      const [x,z]=p[0];
      const goal=p.find(([a,b])=>Math.hypot(a-x,b-z)>5)??p.at(-1);
      const i=(8+Math.round(Math.atan2(z-goal[1],x-goal[0])*4/Math.PI))%8;
      const directions=copy(
        ['north','north-east','east','south-east','south','south-west','west','north-west'],
        ['północ','północny wschód','wschód','południowy wschód','południe','południowy zachód','zachód','północny zachód'],
        ['Norden','Nordosten','Osten','Südosten','Süden','Südwesten','Westen','Nordwesten']);
      line.textContent=route.bearing?copy('Direction only','Tylko kierunek','Nur Richtung'):
        copy('Set off towards the ','Rusz na ','Start Richtung ')+directions[i]+'.';
    },
    alternatives(list,choose){
      nearby.replaceChildren();
      if(!list.length)return;
      const title=document.createElement('h4');
      title.textContent=copy('Nearby','W pobliżu','In der Nähe');
      nearby.append(title);
      for(const {i,name,distance} of list){
        const b=document.createElement('button');
        b.type='button';
        b.textContent=name+' · '+Math.round(distance)+' m';
        b.onclick=()=>choose(i);
        nearby.append(b);
      }
    }
  };
}
