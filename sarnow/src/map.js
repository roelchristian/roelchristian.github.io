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

const paper='#e9e7cc', ink='#4f523b', lakeInk='#5a878e', water='#abd1d2';
const lawn='#b9c492', wall='#895c46', gravel='#fff6dc';
const north={x:0,z:225};
const group=i=>i>=20?'village':i>=10?'park':i>=5?'upper':'all';
const number=i=>i>=10?String.fromCharCode(65+i-10):(i+1)%10;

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

function draw(canvas,camera,full,survey,cache) {
  const {ctx,w,h}=context(canvas);
  const tab=full && document.querySelector('#plan-title [aria-pressed=true]').id;
  const detail=tab==='upper';
  const village=tab==='village', estate=tab==='all';
  const centre=full?(village?{x:-674,z:-127}:detail?{x:-28,z:9}:estate?{x:-170,z:160}:north):camera;
  const span=survey?1150:225+175*fall(115,315,camera.z);
  const [ew,ns]=village?[496,435]:detail?[419,368]:estate?[1510,1460]:[1250,1090];
  const scale=full?Math.min(w/ew,h/ns):w/span;
  const point=(x,z)=>project(x,z,centre,scale);
  // Looking around only changes the heading. Reuse the paper and tree layer.
  if(cache && cache.x===camera.x && cache.z===camera.z && cache.scale===scale) {
    ctx.drawImage(cache.image,-w/2,-h/2,w,h);
    arrow(ctx,camera.yaw,0,0,w*.235);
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
  function label(text,x,z,size=13,colour=ink) {
    ctx.font='italic '+size+'px Georgia, serif';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.strokeStyle=paper;ctx.lineWidth=3;
    ctx.strokeText(text,...point(x,z));
    ctx.fillStyle=colour;ctx.fillText(text,...point(x,z));
  }

  ctx.fillStyle=paper;ctx.fillRect(-w/2,-h/2,w,h);
  ctx.lineWidth=.5;ctx.strokeStyle='#837e5433';
  const grid=scale>.46?50:100;
  for(let v=-1000;v<=1400;v+=grid) {
    const [x,y]=point(v,v);
    ctx.beginPath();ctx.moveTo(x,-h/2);ctx.lineTo(x,h/2);
    ctx.moveTo(-w/2,y);ctx.lineTo(w/2,y);ctx.stroke();
  }
  for(const [points,width] of [...channels,[millRace,4]]) {
    line(points,lakeInk,width*scale+.93);
    line(points,water,width*scale);
  }
  line(lake,lakeInk,1.2,water);
  line(island,lakeInk,1,lawn);
  for(const [x,z,r] of trees) {
    if(Math.abs(x-centre.x)*scale>h*.5+8 || Math.abs(z-centre.z)*scale>w*.5+8) continue;
    const radius=Math.max(.83/scale,r>1?1.3:(r-.35)*11);
    ellipse(x,z,radius,radius,'#8498617a','#5e794c99',.5);
  }
  for(const [x,z,w,d] of gravelCourts) rect(x-w/2,z-d/2,w,d,gravel,gravel);
  const routes=[[walk,5],...roads];
  for(const [path,width] of routes) {
    line(path,'#b7a67b',Math.max(2,width*scale+1));
    line(path,gravel,Math.max(1,width*scale));
  }
  for(const [x,z,a,b,w] of [...bridges,[-442.73,232.58,0,1,4.4]]) {
    const d=x===-442.73?4.5:9;
    line([[x-a*d,z-b*d],[x+a*d,z+b*d]],'#845f40',Math.max(1,w*scale));
  }
  for(const [x,z,a,b] of fences) line([[x,z],[a,b]],'#736448',.8);
  for(const [x,z,a,b,angle=0] of villageLots) {
    const c=Math.cos(angle),s=Math.sin(angle);
    line([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
      [x+u*c*a/2-v*s*b/2,z+v*c*b/2+u*s*a/2]),ink,.64,'#ae8060');
  }
  for(const [x,z,a,b] of farmBeds) rect(x-a/2,z-b/2,a,b,lawn);
  for(const [x,z,a,b] of [...millBuildings,...farmBuildings,...lodges])
    rect(x-a/2,z-b/2,a,b,'#a27d5a');
  ellipse(0,-45.2,7.2,5.4,lawn);
  ellipse(-136.8,89.6,6.8,6.8,lawn);
  ellipse(-136.8,89.6,4.4,4.4,'#d3967f');
  rect(-42,0,84,10,gravel);
  rect(-36.5,12.5,73,75,gravel,'#ab9a70');
  for(const x of [-29,3]) for(const z of [20.5,54.5]) {
    rect(x,z,26,27,lawn,'#59784f');
    ellipse(x+13,z+13.5,7.8,2.2,'#d69a80','#ab7865',.5);
  }
  ellipse(0,51,fountainRadius,fountainRadius,water,lakeInk);
  line([[-42,-46],[-28,-46],[-28,-22],[-10,-22],[-10,-24.5],[10,-24.5],
        [10,-22],[28,-22],[28,-46],[42,-46],[42,2],
        [28,2],[28,0],[10,0],[10,2.5],[-10,2.5],[-10,0],[-28,0],[-28,2],[-42,2]],
        '#593d2e',.9,wall);
  for(const [x,z,a,b] of walls) line([[x,z],[a,b]],ink,detail?1.1:.72);
  line([limeSeat.slice(0,2),limeSeat.slice(2)],ink,.85);
  for(const [a,b,c,d] of rectoryHedges) line([[a,b],[c,d]],'#61774b',detail?1.35:.7);
  for(const outline of [chapel,porch,sacristy,rectory]) line(outline,ink,.72,'#b68261');
  for(const [x,z] of roses) ellipse(x,z,2.9,2.9,'#e0a48b','#995943',.6);
  for(const [x,z] of housesUnderGlass) rect(x-3.5,z-9,7,18,'#9ebbb2');
  for(const [name,x,z,a,b] of buildings) {
    rect(x-a/2,z-b/2,a,b,['shed','coach','stable','carriage'].includes(name)?'#978670':'#b68261');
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
  ellipse(111,189,5.2,5.2,'#b68261');
  ellipse(172,111,9.6,9.6,lawn);
  rect(162.6,109,4,4,wall);
  ellipse(-98,450,7,7,gravel,ink,1.4);
  if(full) {
    const size=Math.min(17,w*.037);
    if(village) {
      label('Burial ground',-857,-78,size*.85);
      label('School',-814,-155,size*.84);
      label('Millstream',-587,20,size*.93,'#2d6470');
      label('Gardens',-760,-298,size*.86);
      label('Park gate',-482,-39,size*.87);
    }else if(detail) {
      label('Lake house',-178,99,size*.87);
      label('Lime walk',-68,-85,size*.89);
      label('Orangery',-102,46,size*.88);
      label('Rose garden',53,117,size*.85);
      label('Chapel',111,19,size*.85);
      label('Rectory',111,-45,size*.83);
      label('Court',-38,-54,size*.87);
      label('North drive',-136,-51,size*.83);
      label('Stables',77,-114,size*.91);
      label('Kitchen',57,-57,size*.83);
    }else{
      label('Great Lake',99,495,size,'#2d6470');
      label('Temple',-145,455,size*.87);
      label('Palace',-48,-97,size*.92);
      label('Beeches',-261,671,size*.86);
      label('Home farm',144,-249,size*.82);
      if(tab==='park') {
        label('Deer walk',395,183,size*.84);
        label('Lower park',-299,22,size*.88);
      }else{
        label('Sarnów',-796,-130,size);
        label('Lower mill',-419,157,size*.82);
        label('Deer walk',367,246,size*.86);
      }
    }
    ctx.fillStyle=ink;ctx.font='bold 14px Georgia, serif';ctx.textAlign='center';
    ctx.strokeStyle=paper;ctx.lineWidth=3;
    ctx.strokeText('N',-w/2+22,-h/2+18);
    ctx.fillText('N',-w/2+22,-h/2+18);
    ctx.beginPath();ctx.moveTo(-w/2+22,-h/2+30);
    ctx.lineTo(-w/2+17,-h/2+49);ctx.lineTo(-w/2+22,-h/2+44);
    ctx.lineTo(-w/2+27,-h/2+49);ctx.fill();
    ctx.strokeStyle=ink;ctx.lineWidth=1.3;
    const x=w/2-17,y=h/2-17,bar=detail?50:100;
    ctx.beginPath();ctx.moveTo(x,y-5);ctx.lineTo(x,y);
    ctx.lineTo(x-bar*scale,y);ctx.lineTo(x-bar*scale,y-5);ctx.stroke();
    ctx.font='12px Georgia, serif';
    ctx.strokeStyle=paper;ctx.lineWidth=3;
    ctx.strokeText(bar+' m',x-bar*scale/2,y-13);
    ctx.fillText(bar+' m',x-bar*scale/2,y-13);
    // Separate the three closely spaced garden and court markers with leaders.
    const markers=[[-187,183],[-202,-95],[225,52],[-126,329],[-371,63],
                   [-77,159],[22,101],[98,118],[3,-133],[128,77],
                   [-86,185],[106,298],[218,13],[-390,456],[-412,116],[342,308],[37,-294],[-350,-156],
                   [355,585],[-462,300],[-562,-112],[-634,-48],[-792,-19],[-771,-126],
                   [-716,-211],[-569,-304],[-501,-218],[-752,74],[-687,-329]];
    views.forEach((view,i)=>{
      // Keep the arrow clear even when walking under a numbered pin.
      const pin=document.querySelectorAll('.pin')[i];
      pin.hidden=tab!==group(i);
      if(pin.hidden) return;
      const [cx,cz]=markers[i];
      if(Math.hypot(camera.x-cx,camera.z-cz)*scale<26)
        markers[i]=[cx+(village?(cx< -680?44:-44):detail?(cx>0?-37:37):(cx>0?-108:108)),cz];
      const [u,v]=point(...markers[i]);
      pin.style.left=(50+100*u/w)+'%';
      pin.style.top=(50+100*v/h)+'%';
      line([[view.x,view.z],markers[i]],'#384a40',1);
      ellipse(view.x,view.z,2.4/scale,2.4/scale,'#22372d','#fff9dc');
    });
  }else{
    // Short bearings to the two principal destinations when off the sheet.
    const signs=(camera.x< -270?[[-685,-101,'Village'],[-467,-36,'Gate'],[-450,229,'Mill']]:
      [[0,-11,'Palace'],[-9,335,'Lake'],[-685,-101,'Village']])
      .map(([x,z,name])=>[...point(x,z),name])
      .sort(([a,b],[c,d])=>Math.hypot(a,b)-Math.hypot(c,d));
    let last;
    for(const [a,b,name] of signs) {
      const r=Math.hypot(a,b);
      if(r<w*.49) continue;
      const f=w*.313/r;
      const t=a*f, u=Math.max(-h/2+28,b*f);
      if(last && Math.abs(t-last[0])<39 && Math.abs(u-last[1])<15) continue;
      last=[t,u];
      ctx.font='italic 12px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.lineWidth=3;ctx.strokeStyle=paper;ctx.strokeText(name,t,u);
      ctx.fillStyle=ink;ctx.fillText(name,t,u);
    }
  }

  if(cache) {
    cache.x=camera.x;cache.z=camera.z;cache.scale=scale;
    if(cache.image.width!==canvas.width || cache.image.height!==canvas.height) {
      cache.image.width=canvas.width;cache.image.height=canvas.height;
    }
    cache.image.getContext('2d').drawImage(canvas,0,0);
  }
  arrow(ctx,camera.yaw,...point(camera.x,camera.z),full?30:w*.235);
}

function arrow(ctx,yaw,x,y,radius) {
  ctx.save();
  ctx.translate(x,y);
  const [dx,dy]=heading(yaw);
  ctx.transform(dx,dy,-dy,dx,0,0);
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,radius,-.52,.52);ctx.closePath();
  ctx.fillStyle='#c34a2438';ctx.fill();
  ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(-7,-7);ctx.lineTo(-4,0);ctx.lineTo(-7,7);ctx.closePath();
  ctx.strokeStyle='#fffbe7';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#b43822';ctx.fill();ctx.restore();
}

export function estateMap(camera,go,resetInput) {
  const mini=document.querySelector('#minimap'), plan=document.querySelector('#plan');
  const toggle=document.querySelector('#map-toggle');
  const panel=mini.querySelector('canvas'), sheet=plan.querySelector('canvas');
  const cache={image:document.createElement('canvas')};
  let previous='',survey=false;
  function expand() {
    resetInput();
    plan.showModal();
    select(camera.x< -519 && camera.z<125?'village':group(views.findIndex(v=>v.label===camera.label)));
  }
  const tabs=document.querySelectorAll('#plan-title button');
  function select(tab) {
    tabs.forEach(b=>b.setAttribute('aria-pressed',b.id===tab));
    document.querySelectorAll('#places button').forEach((b,i)=>{b.hidden=tab!==group(i);});
    sheet.setAttribute('aria-label',tab==='upper'?'The court and upper garden and chapel, Plates XVIII and XLV':
      tab==='village'?'Sarnów village and its two bridges, Plate IV':
      tab==='park'?'The pleasure grounds, Plate XVI':'Plan of the whole estate');
    draw(sheet,camera,true,survey);
  }
  tabs.forEach(b=>b.onclick=()=>select(b.id));
  mini.onclick=expand;
  toggle.onclick=()=>{
    mini.hidden=!mini.hidden;
    toggle.setAttribute('aria-pressed',!mini.hidden);
    previous='';
  };
  views.forEach(({label},i)=>{
    for(const pin of [true,false]) {
      const b=document.createElement('button');
      b.title='Go to '+label;
      b.setAttribute('aria-label',b.title);
      if(pin) {
        b.className='pin';
        b.textContent=number(i);
        plan.querySelector('.sheet').append(b);
      }else{
        const num=document.createElement('b');
        num.textContent=number(i);
        b.append(num,label);
        document.querySelector('#places').append(b);
      }
      b.onclick=()=>{plan.close();go(i);};
    }
  });
  plan.addEventListener('click',e=>{
    if(e.target===plan) {
      const box=plan.getBoundingClientRect();
      if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom) plan.close();
    }
  });
  window.addEventListener('resize',()=>{
    previous='';
    cache.scale=null;
    if(plan.open) draw(sheet,camera,true,survey);
  });
  return aerial=>{
    survey=aerial;
    if(mini.hidden || plan.open || document.body.classList.contains('hide')) return;
    const key=[camera.x,camera.z,camera.yaw,survey].join(',');
    if(key===previous) return;
    draw(panel,camera,false,survey,cache);
    previous=key;
  };
}
