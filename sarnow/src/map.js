import {lake,island,trees,views,fall} from './estate.js';

// Atlas orientation. World +z is west, +x is south, yaw zero faces east.
export function project(x,z,centre,scale) {
  return [(centre.z-z)*scale,(x-centre.x)*scale];
}
export function heading(yaw) {
  return [Math.cos(yaw),Math.sin(yaw)];
}

const paper='#e9e7cc', ink='#4f523b', lakeInk='#5a878e', water='#abd1d2';
const lawn='#b9c492', wall='#895c46', gravel='#fff6dc';
const north={x:0,z:326};
const turns=[[0,-156],[0,-46],[0,-25]];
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
  const centre=full?north:camera;
  const span=survey?1150:225+175*fall(115,315,camera.z);
  const scale=full?Math.min(w/1080,h/950):w/span;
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
  line(lake,lakeInk,1.2,water);
  line(island,lakeInk,1,lawn);
  for(const [x,z,r] of trees) {
    if(Math.abs(x-centre.x)*scale>h*.5+8 || Math.abs(z-centre.z)*scale>w*.5+8) continue;
    const radius=Math.max(.83/scale,(r-.35)*11);
    ellipse(x,z,radius,radius,'#8498617a','#5e794c99',.5);
  }
  for(const [path,width] of [[walk,5],[turns,10],[ [[-54,-53],[54,-53]],10 ]]) {
    line(path,'#b7a67b',Math.max(2,width*scale+1));
    line(path,gravel,Math.max(1,width*scale));
  }
  rect(-28,-65,56,43,gravel,'#ab9a70');
  ellipse(0,-46,7.2,5.4,lawn);
  rect(-42,0,84,10,gravel);
  rect(-36.5,12.5,73,75,gravel,'#ab9a70');
  for(const x of [-29,3]) for(const z of [20.5,54.5]) {
    rect(x,z,26,27,lawn,'#59784f');
    ellipse(x+13,z+13.5,7.8,2.2,'#d69a80','#ab7865',.5);
  }
  ellipse(0,51,5.52,5.52,water,lakeInk);
  line([[-42,-46],[-28,-46],[-28,-22],[-10,-22],[-10,-24.5],[10,-24.5],
        [10,-22],[22,-22],[22,-36.5],[28,-36.5],[28,-46],[42,-46],[42,2],
        [28,2],[28,0],[10,0],[10,2.5],[-10,2.5],[-10,0],[-28,0],[-28,2],[-42,2]],
        '#593d2e',.9,wall);
  rect(-62,16,14,65,'#999988');
  rect(-37,299,12,21,wall);
  rect(-10.7,312,3.4,31,wall);
  ellipse(-98,450,7,7,gravel,ink,1.4);
  if(full) {
    const size=Math.min(17,w*.037);
    label('Great Lake',99,495,size,'#2d6470');
    label('Temple',-145,455,size*.87);
    label('Orangery',-102,60,size*.86);
    label('Palace',102,-69,size);
    label('Avenue',35,205,size*.86);
    ctx.fillStyle=ink;ctx.font='bold 14px Georgia, serif';ctx.textAlign='center';
    ctx.strokeStyle=paper;ctx.lineWidth=3;
    ctx.strokeText('N',-w/2+22,-h/2+18);
    ctx.fillText('N',-w/2+22,-h/2+18);
    ctx.beginPath();ctx.moveTo(-w/2+22,-h/2+30);
    ctx.lineTo(-w/2+17,-h/2+49);ctx.lineTo(-w/2+22,-h/2+44);
    ctx.lineTo(-w/2+27,-h/2+49);ctx.fill();
    ctx.strokeStyle=ink;ctx.lineWidth=1.3;
    const x=w/2-17,y=h/2-17;
    ctx.beginPath();ctx.moveTo(x,y-5);ctx.lineTo(x,y);
    ctx.lineTo(x-100*scale,y);ctx.lineTo(x-100*scale,y-5);ctx.stroke();
    ctx.font='12px Georgia, serif';
    ctx.strokeStyle=paper;ctx.lineWidth=3;
    ctx.strokeText('100 m',x-50*scale,y-13);
    ctx.fillText('100 m',x-50*scale,y-13);
    // Separate the three closely spaced garden and court markers with leaders.
    const markers=[[-187,165],[-189,-87],[184,73],[-109,292],[-302,105]];
    views.forEach((view,i)=>{
      // Keep the arrow clear even when walking under a numbered pin.
      const [cx,cz]=markers[i];
      if(Math.hypot(camera.x-cx,camera.z-cz)*scale<26) markers[i]=[cx+(cx>0?108:-108),cz];
      const [u,v]=point(...markers[i]);
      const pin=document.querySelectorAll('.pin')[i];
      pin.style.left=(50+100*u/w)+'%';
      pin.style.top=(50+100*v/h)+'%';
      line([[view.x,view.z],markers[i]],'#384a40',1);
      ellipse(view.x,view.z,2.4/scale,2.4/scale,'#22372d','#fff9dc');
    });
  }else{
    // Short bearings to the two principal destinations when off the sheet.
    const signs=[[0,-11,'Palace'],[-9,335,'Lake']]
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
    draw(sheet,camera,true,survey);
  }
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
        b.textContent=i+1;
        plan.querySelector('.sheet').append(b);
      }else{
        const num=document.createElement('b');
        num.textContent=i+1;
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
