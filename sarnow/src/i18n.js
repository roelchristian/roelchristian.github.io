import {controlText,dynamicControlText} from './controlText.js';
import {placeText} from './placeText.js';
import {tourText} from './tourText.js';

const messages={...controlText,...placeText,...tourText};
let language='en';
export function t(source) {
  if(language==='en' || !source) return source;
  const key=source.trim().replace(/\s+/g,' ');
  if(Object.hasOwn(messages,key)) return messages[key][language==='pl'?0:1];
  return dynamicControlText(key,language)??source;
}

// Record only the original interface, once. Updating existing text nodes keeps
// icons, keyboard focus, form values and listeners intact on language changes.
// Changing messages (clock, travel, map, etc.) are translated at their source.
const bindings=[];
export function bindInterface() {
  if(!document.createTreeWalker) return;
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  for(let node=walker.nextNode();node;node=walker.nextNode()) {
    if(!node.data.trim() || node.parentElement.closest('script,style,noscript,svg,option[lang],#hint,#location,#gait,#pace-hint,#move span,#progress')) continue;
    const source=node.data;
    const key=source.trim();
    if(Object.hasOwn(messages,key.replace(/\s+/g,' ')))
      bindings.push(()=>{node.data=source.replace(key,()=>t(key));});
  }
  for(const attr of ['aria-label','title','placeholder']) {
    for(const el of document.querySelectorAll('['+attr+']')) {
      if(el.matches('#ride-toggle[title]') && attr==='title') continue;
      if(el.matches('#move button,#time-toggle[aria-expanded]') && attr!=='title') continue;
      const source=el.getAttribute(attr);
      bindings.push(()=>el.setAttribute(attr,t(source)));
    }
  }
  const title=document.title;
  bindings.push(()=>{document.title=t(title);});
}

export function setLanguage(value) {
  const next=value==='pl'||value==='de'?value:'en';
  if(next===language) return;
  language=next;
  document.documentElement.lang=next;
  for(const update of bindings) update();
  document.dispatchEvent(new Event('sarnowlanguage'));
}
