// The only table of tier ceilings. Raising a ceiling never bypasses the frame governor.
export const profiles=Object.freeze([
  {name:'basic',dpr:2,pixels:5250000,af:2,shadow:2048,mirror:512,plants:84000,peak:126000},
  {name:'detailed',dpr:2.5,pixels:5500000,af:4,shadow:3072,mirror:896,plants:84000,peak:250000},
  {name:'max',dpr:3,pixels:6300000,af:8,shadow:4096,mirror:1280,plants:126000,peak:500000}
].map(Object.freeze));
export const levelOf=c=>c.max?2:c.detailed?1:0;
const key='sarnow-path-v1';
export function savedPath(){
  try {return localStorage.getItem(key);} catch {return null;}
}
export function rememberPath(path){
  try {if(path==='auto') localStorage.removeItem(key);else localStorage.setItem(key,path);} catch {}
}
// Keep desktop WebKit on its compatibility path unless deliberately selected.
// Mobile WebKit must pass real context checks, even on a high-density display.
export function mobileTrial(gl,nav,ratio){
  return nav.maxTouchPoints>0 && ratio>=3 && (nav.hardwareConcurrency>=6 || (nav.gpu && nav.hardwareConcurrency>=4)) &&
    gl.getParameter(gl.MAX_TEXTURE_SIZE)>=8192 &&
    gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)>=16 &&
    gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS)>=32 &&
    typeof gl.fenceSync==='function' && typeof gl.drawElements==='function';
}
export function targetSizes(level,scale,classic,light,maxTexture){
  const tier=profiles[level];
  const shadow=Math.min(maxTexture,light?1536:classic?3072:tier.shadow);
  const width=light?512:classic?640:scale<.82?512:scale<1?Math.min(896,tier.mirror):tier.mirror;
  return {shadow,width,height:width*5/8};
}
