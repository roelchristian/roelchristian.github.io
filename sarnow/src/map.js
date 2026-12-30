import {chapel,porch,sacristy,rectory} from './chapelPlan.js';
import {fountainRadius} from './fountain.js';
import {channels,bridges} from './waterways.js';
import {millBuildings,millRace} from './mill.js';
import {farmBuildings,farmBeds} from './farmPlan.js';
import {lake,island,trees,views,fall} from './estate.js';
import {limeSeat,rectoryHedges,gravelCourts,villageLots,fences,lodges,buildings,housesUnderGlass,walls,roads,roses,crossings,toHill} from './grounds.js';

// Atlas orientation. World +z is west, +x is south, yaw zero faces east.
export function project(x,z,centre,scale) {
  return [(centre.z-z)*scale,(x-centre.x)*scale];
}
export function heading(yaw) {
  return [Math.cos(yaw),Math.sin(yaw)];
}

const paper='#ebefe6', ink='#697d70', lakeInk='#83bbc9', water='#a6d8e3';
const lawn='#c8ddba', wall='#88786c', gravel='#fffefa';

// Each view belongs to its local map. The estate sheet is a short
// selection of landmarks at valley scale.
export const areas={
  estate:{x:-174,z:163,width:1510,height:1500,ids:[0,3,21,4,17,14,16,18]},
  palace:{x:-27,z:18,width:373,height:374,ids:[0,1,2,5,6,7,8,9]},
  park:{x:-18,z:231,width:1300,height:1170,ids:[3,4,10,11,12,13,14,15,16,17,18,19]},
  village:{x:-667,z:-134,width:504,height:394,ids:[21,22,23,24,27,20,25,28,26]}
};
const landmarks={0:'Palace',3:'Great Lake',21:'Village',4:'Estate survey'};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function nearest(point) {
  return views.reduce((best,v,i)=>distance(point,v)<distance(point,views[best])?i:best,0);
}
const region=i=>i===4?'estate':i>=20?'village':areas.palace.ids.includes(i)?'palace':'park';
const normalise=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
export function matches(query) {
  const q=normalise(query);
  return views.flatMap((view,i)=>{
    const names=[view.label,landmarks[i],region(i),i===23?'Greek Catholic church':'',i===9?'rectory sacristy':''];
    return names.some(name=>name && normalise(name).includes(q))?[i]:[];
  });
}

const walk=Array.from({length:48},(_,i)=>{
  const z=85+i*4.9;
  return [-9*fall(174,307,z),z];
});

function context(canvas) {
  const w=canvas.clientWidth, h=canvas.clientHeight;
  const ratio=Math.min(3,window.devicePixelRatio || 1);
  const W=Math.round(w*ratio), H=Math.round(h*ratio);
  if(canvas.width!==W || canvas.height!==H) {
    canvas.width=W;
    canvas.height=H;
  }
  const ctx=canvas.getContext('2d');
  ctx.setTransform(W/w,0,0,H/h,W/2,H/2);
  ctx.lineJoin='round';
  ctx.lineCap='round';
  return {ctx,w,h};
}

function draw(canvas,camera,viewport,survey,cache) {
  const {ctx,w,h}=context(canvas);
  const centre=viewport||camera;
  const span=survey?1150:215+175*fall(115,315,camera.z);
  const scale=viewport?viewport.scale:w/span;
  const full=!!viewport, detail=full && scale>.59;
  const point=(x,z)=>project(x,z,centre,scale);
  // Looking around only changes the heading. Reuse the paper and tree layer.
  if(cache && cache.x===camera.x && cache.z===camera.z && cache.scale===scale) {
    ctx.drawImage(cache.image,-w/2,-h/2,w,h);
    arrow(ctx,camera.yaw,0,0,22);
    return;
  }
  function line(points,stroke,width,fill) {
    ctx.beginPath();
    for(const p of points) ctx.lineTo(...point(...p));
    if(fill) {
      ctx.closePath();
      ctx.fillStyle=fill;ctx.fill();
    }
    ctx.lineWidth=width;
    ctx.strokeStyle=stroke;ctx.stroke();
  }
  function ellipse(x,z,a,b,fill,stroke=ink,weight=.7) {
    ctx.beginPath();
    ctx.ellipse(...point(x,z),b*scale,a*scale,0,0,Math.PI*2);
    ctx.fillStyle=fill;ctx.fill();
    ctx.lineWidth=weight;ctx.strokeStyle=stroke;ctx.stroke();
  }
  function rect(x,z,a,b,fill,stroke=ink) {
    line([[x,z],[x+a,z],[x+a,z+b],[x,z+b]],stroke,.73,fill);
  }
  ctx.fillStyle=paper;ctx.fillRect(-w/2,-h/2,w,h);
  for(const [points,width] of [...channels,[millRace,4]]) {
    line(points,lakeInk,width*scale+.93);
    line(points,water,width*scale);
  }
  line(lake,lakeInk,1.2,water);
  line(island,lakeInk,1,lawn);
  if(full) for(const [x,z,r] of trees) {
    if(Math.abs(x-centre.x)*scale>h*.5+8 || Math.abs(z-centre.z)*scale>w*.5+8) continue;
    if(r>1 || r<.49) continue;
    const radius=(r-.35)*14;
    if(radius*scale<.8) continue;
    ellipse(x,z,radius,radius,'#dae7d4','#dae7d4',.4);
  }
  for(const [x,z,w,d] of gravelCourts) rect(x-w/2,z-d/2,w,d,gravel,gravel);
  const routes=[[walk,5],...roads];
  for(const [path,width] of routes) {
    if(scale<.45 && width<2.1) continue;
    const weight=Math.max(width>=3?2.4:1.3,width*scale);
    line(path,'#d0d8cc',weight+.9);
    line(path,gravel,weight);
  }
  for(const [x,z,a,b,w] of [...bridges,[-442.73,232.58,0,1,4.4]]) {
    const d=x===-442.73?4.5:9;
    line([[x-a*d,z-b*d],[x+a*d,z+b*d]],'#845f40',Math.max(1,w*scale));
  }
  if(detail) for(const [x,z,a,b] of fences) line([[x,z],[a,b]],'#736448',.8);
  for(const [x,z,a,b,angle=0] of villageLots) {
    const c=Math.cos(angle),s=Math.sin(angle);
    line([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
      [x+u*c*a/2-v*s*b/2,z+v*c*b/2+u*s*a/2]),ink,.64,'#b6a99c');
  }
  for(const [x,z,a,b] of farmBeds) rect(x-a/2,z-b/2,a,b,lawn);
  for(const [x,z,a,b] of [...millBuildings,...farmBuildings,...lodges])
    rect(x-a/2,z-b/2,a,b,'#a39788');
  ellipse(0,-45.2,7.2,5.4,lawn);
  ellipse(-136.8,89.6,6.8,6.8,lawn);
  ellipse(-136.8,89.6,4.4,4.4,'#b1c99f');
  rect(-42,0,84,10,gravel);
  rect(-36.5,12.5,73,75,gravel,'#ab9a70');
  for(const x of [-29,3]) for(const z of [20.5,54.5]) {
    rect(x,z,26,27,lawn,'#a9be9f');
    ellipse(x+13,z+13.5,7.8,2.2,'#c1d4ad','#a6be9b',.5);
  }
  ellipse(0,51,fountainRadius,fountainRadius,water,lakeInk);
  line([[-42,-46],[-28,-46],[-28,-22],[-10,-22],[-10,-24.5],[10,-24.5],
        [10,-22],[28,-22],[28,-46],[42,-46],[42,2],
        [28,2],[28,0],[10,0],[10,2.5],[-10,2.5],[-10,0],[-28,0],[-28,2],[-42,2]],
        '#74685f',.9,wall);
  if(scale>.58) for(const [x,z,a,b] of walls) line([[x,z],[a,b]],ink,detail?1.1:.72);
  if(detail) line([limeSeat.slice(0,2),limeSeat.slice(2)],ink,.85);
  if(detail) for(const [a,b,c,d] of rectoryHedges) line([[a,b],[c,d]],'#61774b',detail?1.35:.7);
  for(const outline of [chapel,porch,sacristy,rectory]) line(outline,ink,.72,'#aa9888');
  if(detail) for(const [x,z] of roses) ellipse(x,z,2.9,2.9,'#e4b7ad','#cd9b91',.6);
  for(const [x,z] of housesUnderGlass) rect(x-3.5,z-9,7,18,'#9ebbb2');
  for(const [name,x,z,a,b] of buildings) {
    rect(x-a/2,z-b/2,a,b,['shed','coach','stable','carriage'].includes(name)?'#978670':'#aa9888');
  }
  for(const [x,z,a,b] of crossings) rect(x-a/2,z-b/2,a,b,'#cab186');
  rect(-61,17.5,13,64,'#90b3b5');
  ellipse(-54,49.5,8.4,8.4,'#a0caca');
  const hillRect=(a,b,u,v,fill)=>line([[a,b],[u,b],[u,v],[a,v]].map(p=>toHill(...p)),ink,.64,fill);
  hillRect(-25.5,10.4,25.5,15.2,gravel);
  hillRect(-25.5,-10.4,25.5,10.4,'#ab785f');
  hillRect(-5.25,-10.4,5.25,10.4,'#d8a37c');
  for(const sign of [-1,1]) hillRect(sign*12,-2,sign*16,2,paper);
  rect(-37,299,12,21,wall);
  rect(-10.7,312,3.4,31,wall);
  rect(-16,340,14,3,wall);
  ellipse(-27,255,5,5,'#957f60');
  ellipse(111,189,5.2,5.2,'#aa9888');
  ellipse(172,111,9.6,9.6,lawn);
  rect(162.6,109,4,4,wall);
  ellipse(-98,450,7,7,gravel,ink,1.4);
  if(cache) {
    cache.x=camera.x;cache.z=camera.z;cache.scale=scale;
    if(cache.image.width!==canvas.width || cache.image.height!==canvas.height) {
      cache.image.width=canvas.width;cache.image.height=canvas.height;
    }
    cache.image.getContext('2d').drawImage(canvas,0,0);
  }
  arrow(ctx,camera.yaw,...point(camera.x,camera.z),full?28:22);
}

// A single blue position marker is shared by the two maps.
function arrow(ctx,yaw,x,y,radius) {
  ctx.save();
  ctx.translate(x,y); ctx.rotate(yaw);
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,radius,-.55,.55);ctx.closePath();
  ctx.fillStyle='#196be336';ctx.fill();
  ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-6,-6);ctx.lineTo(-3,0);ctx.lineTo(-6,6);ctx.closePath();
  ctx.strokeStyle='white';ctx.lineWidth=4;ctx.stroke();
  ctx.fillStyle='#196be3';ctx.fill();ctx.restore();
}

// Place names beside their actual coordinates, leaving room for the
// position arrow and map tools. A crowded name stays in the directory.
export function labelBox(x,y,w,h,width,height,occupied) {
  for(const [left,top] of [[x+10,y-h/2],[x-w-10,y-h/2],[x-w/2,y+12],[x-w/2,y-h-12]]) {
    const right=left+w, bottom=top+h;
    if(left<5||top<5||right>width-5||bottom>height-5) continue;
    if(occupied.some(([a,b,c,d])=>left<c+4 && top<d+4 && right>a-4 && bottom>b-4)) continue;
    return [left,top,right,bottom];
  }
}

export function estateMap(camera,go,resetInput) {
  const $=s=>document.querySelector(s);
  const mini=$('#minimap'), plan=$('#plan'), toggle=$('#map-toggle');
  const panel=mini.querySelector('canvas'), sheet=$('.sheet canvas');
  const search=$('#search'), list=$('#places'), labels=$('#labels');
  const tabs=[...document.querySelectorAll('#regions button')];
  const cache={image:document.createElement('canvas')};
  let area='estate', viewport, ids=[], previous='', focus=-1, mapOnly=false;
  let dots=[];
  const current=()=>nearest(camera);
  const mapName=i=>!search.value.trim() && area==='estate' && landmarks[i] || views[i].label;
  const entries=views.map((view,i)=>{
    const row=document.createElement('button'),pin=document.createElement('button');
    pin.className='pin';
    // The parallel directory has a keyboard-accessible entry for every pin.
    pin.tabIndex=-1;
    row.hidden=pin.hidden=true;
    labels.append(pin);
    for(const button of [row,pin]) {
      button.onclick=()=>visit(i);
      button.onpointerenter=e=>{if(e.pointerType==='mouse') highlight(i);};
      button.onpointerleave=()=>highlight(-1);
    }
    row.onfocus=()=>highlight(i);
    row.onblur=()=>highlight(-1);
    return {row,pin};
  });
  function highlight(i) {
    if(i===focus) return;
    focus=i;
    entries.forEach(({row,pin},j)=>{
      row.classList.toggle('highlight',i===j);
      pin.classList.toggle('highlight',i===j);
    });
    if(plan.open && (i<0 || entries[i].pin.hidden)) paint();
  }
  function visit(i) {
    if(!mapOnly) {
      plan.close();
      go(i);
    }else{
      Object.assign(camera,views[i]);
      select(region(i));
      viewport.x=camera.x;viewport.z=camera.z;
      viewport.scale=Math.max(viewport.scale,Math.min(sheet.clientWidth,sheet.clientHeight)/225);
      paint();
    }
  }
  function directory() {
    focus=-1;
    list.replaceChildren();
    const q=search.value.trim();
    ids=q?matches(q):areas[area].ids;
    for(const tab of tabs) tab.setAttribute('aria-pressed',!q&&tab.dataset.area===area);
    entries.forEach(({pin,row})=>{
      row.classList.remove('highlight');
      pin.classList.remove('highlight');
      pin.hidden=true;
    });
    for(const i of ids) {
      const {row,pin}=entries[i];
      row.hidden=false;
      pin.textContent=row.textContent=mapName(i);
      row.setAttribute('aria-current',distance(camera,views[i])<4);
      list.append(row);
    }
    if(!ids.length) {
      const empty=document.createElement('p');
      empty.textContent='No places found.';
      list.append(empty);
    }
    list.scrollTop=0;
  }
  function fit(name) {
    const {x,z,width,height}=areas[name];
    viewport={x,z,scale:Math.min(sheet.clientWidth/width,sheet.clientHeight/height)};
  }
  function select(name) {
    area=name;
    search.value='';
    directory();
    fit(area);
    paint();
  }
  function open(name) {
    resetInput();
    plan.showModal();
    select(name);
  }
  function paint() {
    if(!plan.open||!viewport||!sheet.clientWidth||!sheet.clientHeight) return;
    const w=sheet.clientWidth,h=sheet.clientHeight;
    viewport.x=Math.max(-940,Math.min(550,viewport.x));
    viewport.z=Math.max(-490,Math.min(845,viewport.z));
    const scale=viewport.scale;
    draw(sheet,camera,viewport);
    const ctx=sheet.getContext('2d');
    const bar=[1,2,5,10,20,50,100,200,500,1000].filter(m=>m*scale<Math.min(w*.31,105)).at(-1)||1;
    $('#scale').textContent=bar+' m';
    $('#scale').style.width=bar*scale+'px';
    $('#zoom-out').disabled=scale<=minimum();
    $('#zoom-in').disabled=scale>=10;
    const [u,v]=project(camera.x,camera.z,viewport,scale);
    const taken=[[0,0,43,57],[w-63,h-145,w,h],[0,h-44,bar*scale+29,h],
      [w/2+u-10,h/2+v-10,w/2+u+10,h/2+v+10]];
    dots=[];
    const active=current();
    const sequence=[...new Set([focus,active,...ids])].filter(i=>ids.includes(i));
    // Measure all names in one layout pass, including after a font swap.
    for(const i of sequence) entries[i].pin.hidden=false;
    const sizes=sequence.map(i=>[entries[i].pin.offsetWidth,entries[i].pin.offsetHeight]);
    sequence.forEach((i,k)=>{
      const {pin}=entries[i],view=views[i];
      const [a,b]=project(view.x,view.z,viewport,scale);
      const x=a+w/2,y=b+h/2;
      pin.hidden=true;
      if(x<0||y<0||x>w||y>h) return;
      const isHere=distance(camera,view)<4;
      dots.push({x,y,i});
      if(!isHere) {
        ctx.beginPath();ctx.arc(a,b,i===focus?6:3.6,0,Math.PI*2);
        ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke();
        ctx.fillStyle='#176853';ctx.fill();
      }
      const box=labelBox(x,y,...sizes[k],w,h,taken);
      if(!box) return;
      taken.push(box);
      pin.classList.toggle('current',isHere);
      pin.style.left=box[0]+'px';
      pin.style.top=box[1]+'px';
      pin.hidden=false;
    });
  }
  const minimum=()=>Math.min(sheet.clientWidth/1620,sheet.clientHeight/1620);
  function zoom(factor,dx=0,dy=0) {
    const old=viewport.scale;
    viewport.scale=Math.max(minimum(),Math.min(10,old*factor));
    viewport.z+=dx*(1/viewport.scale-1/old);
    viewport.x-=dy*(1/viewport.scale-1/old);
    paint();
  }
  $('#zoom-in').onclick=()=>zoom(1.55);
  $('#zoom-out').onclick=()=>zoom(1/1.55);
  $('#locate').onclick=()=>{
    select(region(current()));
    viewport.x=camera.x;viewport.z=camera.z;
    paint();
  };
  sheet.onwheel=e=>{
    e.preventDefault();
    zoom(Math.exp(-Math.max(-.6,Math.min(.6,e.deltaY*.002))),e.offsetX-sheet.clientWidth/2,e.offsetY-sheet.clientHeight/2);
  };
  let drag=null;
  sheet.onpointerdown=e=>{
    if(e.button!==0||drag) return;
    sheet.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0};
  };
  sheet.onpointermove=e=>{
    if(drag?.id!==e.pointerId) return;
    drag.moved+=Math.hypot(e.clientX-drag.x,e.clientY-drag.y);
    viewport.z+=(e.clientX-drag.x)/viewport.scale;
    viewport.x-=(e.clientY-drag.y)/viewport.scale;
    drag.x=e.clientX;drag.y=e.clientY;
    paint();
  };
  sheet.onpointerup=e=>{
    if(drag?.id!==e.pointerId || drag.moved>5) return;
    const d=p=>Math.hypot(p.x-e.offsetX,p.y-e.offsetY);
    const dot=dots.slice().sort((a,b)=>d(a)-d(b))[0];
    if(dot && d(dot)<13) visit(dot.i);
  };
  sheet.onlostpointercapture=()=>{drag=null;};
  search.oninput=()=>{
    directory();
    const groups=new Set(ids.map(region));
    fit(!search.value.trim()?area:groups.size===1?region(ids[0]):'estate');
    paint();
  };
  search.onkeydown=e=>{
    if(e.key==='Enter' && ids.length) {e.preventDefault();visit(ids[0]);}
    if(e.key==='ArrowDown' && ids.length) {e.preventDefault();entries[ids[0]].row.focus();}
    if(e.key==='Escape' && search.value) {e.preventDefault();select(area);}
  };
  tabs.forEach(tab=>tab.onclick=()=>select(tab.dataset.area));
  $('#navigate').onclick=()=>open('estate');
  $('#location').onclick=()=>open(region(current()));
  mini.onclick=()=>open(region(current()));
  toggle.onclick=()=>{
    mini.hidden=!mini.hidden;
    toggle.setAttribute('aria-pressed',!mini.hidden);
    previous='';
  };
  plan.oncancel=e=>{if(mapOnly)e.preventDefault();};
  plan.onclick=e=>{
    if(e.target!==plan||mapOnly) return;
    const b=plan.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) plan.close();
  };
  new ResizeObserver(()=>{
    if(plan.open) {
      fit(search.value.trim()?'estate':area);
      paint();
    }
  }).observe(sheet);
  window.addEventListener('resize',()=>{previous='';cache.scale=null;});
  document.fonts.ready.then(paint);
  function update(survey) {
    if(plan.open || document.body.classList.contains('hide')) return;
    const key=[camera.x,camera.z,camera.yaw,survey].join(',');
    if(key===previous) return;
    previous=key;
    const i=current();
    const name=survey?camera.label:distance(camera,views[i])<36?views[i].label:
      region(i)==='village'?'Village':region(i)==='palace'?'Palace grounds':'Park';
    if($('#location span').textContent!==name) $('#location span').textContent=name;
    if(!mini.hidden) draw(panel,camera,null,survey,cache);
  }
  update.visit=visit;
  update.open=name=>{if(Object.hasOwn(areas,name)) open(name);};
  update.browse=()=>{
    mapOnly=true;
    document.body.classList.add('browse');
    $('#map-note').textContent='Map only. The 3D walk requires WebGL 2.';
    const requested=new URLSearchParams(location.search).get('map');
    open(Object.hasOwn(areas,requested)?requested:region(current()));
  };
  return update;
}
