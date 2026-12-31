import {t} from './i18n.js';
import {discoveries,finds} from './forestFinds.js';
import {buildWayside} from './wayside.js';
import {localMesh} from './mesh.js';

// One key per find keeps two simultaneous walks from overwriting each other.
const key=f=>'sarnow-discovery-v1-'+f.id;
export function journalCollection(previous,storage,onFind=()=>{}) {
  let persistent=true;
  const remembered=discoveries(previous);
  function save(f) {
    try { storage().setItem(key(f),'1'); }
    catch { persistent=false; }
  }
  for(const f of finds) {
    try {
      if(storage().getItem(key(f))==='1') remembered.include(f);
      else if(remembered.has(f)) save(f);
    } catch { persistent=false; }
  }
  const collection=discoveries(remembered.snapshot(),f=>{
    save(f);
    onFind(f);
  });
  return {
    collection,
    get persistent(){return persistent;},
    receive(name,value) {
      if(value!=='1') return;
      const f=finds.find(site=>key(site)===name);
      if(f && !collection.has(f)) {
        collection.include(f);
        onFind(f);
      }
    }
  };
}

// Small orthographic studies of the actual models, also available in map-only
// mode. Use a depth buffer so the bars of the cage and the key stay distinct.
const pictures=new Map();
function miniature(site) {
  if(pictures.has(site)) return pictures.get(site);
  const {data}=localMesh(()=>buildWayside(()=>0,[{id:site.id,x:0,z:0,angle:0}]));
  const size=256,canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d'),image=ctx.createImageData(size,size);
  const depth=new Float32Array(size*size).fill(-Infinity);
  const tilt=site.id==='pawns'?.55:.13,c=Math.cos(tilt),s=Math.sin(tilt);
  const points=[],normals=new Int8Array(data.bytes.buffer);
  let top=Infinity,bottom=-Infinity,width=0;
  for(let i=0;i<data.count;i++) {
    const x=data.xyz[i*5],y=data.xyz[i*5+1],z=data.xyz[i*5+2];
    const u=x*.98-z*.2,d=z*.98+x*.2,v=d*s-y*c;
    points.push([u,v,d*c+y*s,y]);
    if(y>=.875) {
      top=Math.min(top,v); bottom=Math.max(bottom,v); width=Math.max(width,Math.abs(u));
    }
  }
  const scale=(size-16)/Math.max(width*2,bottom-top);
  for(const p of points) {
    p[0]=size/2+p[0]*scale;
    p[1]=size/2+(p[1]-(top+bottom)/2)*scale;
  }
  for(let i=0;i<points.length;i+=3) {
    const [x,y,d,a]=points[i],[u,v,e,b]=points[i+1],[r,t,g,h]=points[i+2];
    if(Math.min(a,b,h)<.875) continue;
    const det=(u-x)*(t-y)-(v-y)*(r-x);
    if(Math.abs(det)<1e-6) continue;
    const k=i*20,bytes=data.bytes;
    const light=.68+Math.abs(-.34*normals[k+12]+.77*normals[k+13]+.58*normals[k+14])*.004;
    const right=Math.ceil(Math.max(x,u,r)),base=Math.ceil(Math.max(y,v,t));
    for(let j=Math.floor(Math.min(y,v,t));j<=base;j++) for(let l=Math.floor(Math.min(x,u,r));l<=right;l++) {
      const m=((l-x)*(t-y)-(j-y)*(r-x))/det,n=((j-y)*(u-x)-(l-x)*(v-y))/det;
      if(m<0 || n<0 || m+n>1) continue;
      const index=j*size+l,z=d+m*(e-d)+n*(g-d);
      if(z<=depth[index]) continue;
      depth[index]=z;
      for(let channel=0;channel<3;channel++) image.data[index*4+channel]=bytes[k+16+channel]*light;
      image.data[index*4+3]=255;
    }
  }
  ctx.putImageData(image,0,0);
  pictures.set(site,canvas);
  return canvas;
}

export function openJournal(previous,resetInput) {
  const $=id=>document.getElementById(id);
  const dialog=$('journal'),grid=$('journal-grid'),entry=$('journal-entry');
  const visit=document.createElement('button');
  visit.id='journal-route';
  entry.querySelector('p').after(visit);
  visit.onclick=()=>{
    if(!selected)return;
    const {title:label,x,z}=selected;
    dialog.close();
    document.dispatchEvent(new CustomEvent('openplanner',{detail:{target:{label,x,z}}}));
  };
  let selected;
  const store=journalCollection(previous,()=>localStorage,f=>{
    selected=f;
    if(dialog.open) render();
  });
  const {collection}=store;
  window.addEventListener('storage',e=>store.receive(e.key,e.newValue));
  function select(site) {
    selected=site;
    visit.hidden=!site;
    visit.textContent=t('Map')+' · '+t('Choose a destination');
    const picture=$('journal-picture');
    if(site) {
      const large=document.createElement('canvas');
      large.width=large.height=256;
      large.getContext('2d').drawImage(miniature(site),0,0);
      picture.replaceChildren(large);
    } else picture.textContent='✦';
    entry.querySelector('h3').textContent=t(site?.title||'The outer woods');
    entry.querySelector('p').textContent=t(site?.line||'Follow a gold star on the minimap. Come within 16 metres to record a discovery.');
    for(const button of grid.querySelectorAll('button'))
      button.setAttribute('aria-pressed',button.dataset.site===site?.id);
  }
  function render() {
    const count=collection.count;
    $('journal-count').textContent=t('{count} of {total} found').replace('{count}',count).replace('{total}',finds.length);
    $('journal-storage').textContent=t(store.persistent?'Saved in this browser.':'Browser storage is unavailable. New finds may be lost after this visit.');
    const slots=finds.map((site,i)=>{
      const slot=document.createElement('li');
      const number=document.createElement('small');
      number.textContent=String(i+1).padStart(2,'0');
      number.setAttribute('aria-hidden','true');
      if(collection.has(site)) {
        const button=document.createElement('button');
        button.dataset.site=site.id;
        button.title=t(site.title);
        button.setAttribute('aria-label',(i+1)+'. '+button.title);
        button.append(miniature(site),number);
        button.onclick=()=>select(site);
        slot.append(button);
      } else {
        slot.textContent='?';
        slot.setAttribute('aria-label',(i+1)+'. '+t('Undiscovered'));
        slot.append(number);
      }
      return slot;
    });
    const focused=document.activeElement?.dataset.site;
    grid.replaceChildren(...slots);
    if(focused) grid.querySelector('[data-site="'+focused+'"]')?.focus({preventScroll:true});
    select(selected||finds.find(collection.has));
  }
  document.addEventListener('sarnowlanguage',()=>{if(dialog.open) render();});
  $('journal-toggle').onclick=$('browse-journal').onclick=()=>{
    resetInput();
    render();
    dialog.showModal();
    dialog.scrollTop=0;
  };
  dialog.onclick=e=>{
    if(e.target!==dialog) return;
    const box=dialog.getBoundingClientRect();
    if(e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) dialog.close();
  };
  return collection;
}
