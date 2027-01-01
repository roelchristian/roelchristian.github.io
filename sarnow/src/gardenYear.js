// A single calendar for software, depth, reflections and the main view.
// Negative room bytes -64 through -94 are free on these outdoor finishes.
// Tree wind uses the same bytes on other materials. No extra vertex data.
import {surface} from './mesh.js';
const work=['hay0','hay1','hay2','swath0','swath1','swath2','cock0','cock1','cock2',
  'second0','second1','second2','frameOpen','frameShut','frameWinter','summerShade',
  'earlyCrop','lateCrop','harvestTray','tubMove','reading','boughs','frost','votive',
  'raking','iceWork','wet','summer','autumn'];
export function gardenSurface(material,name) {
  const n=work.indexOf(name);
  if(n<0 || ![0,3,16,22,24,36,61].includes(material)) throw Error('Garden finish '+material+' / '+name);
  surface(material,-64-n);
}
export function gardenMask({day,temp,sky,frozen,ice},hour) {
  let bits=0;
  for(let i=0;i<3;i++) {
    const cut=166+13*i;
    if(day>=132 && day<cut) bits|=1<<i;
    if(day>=cut && day<cut+2) bits|=8<<i;
    if(day>=cut+2 && day<cut+6) bits|=64<<i;
    if((day>=108 && day<132)||(day>=cut+11 && day<287)) bits|=512<<i;
  }
  const dry=sky[1]+sky[2]<.08,open=day>=110 && day<=268 && temp>=12 && dry && hour>=8 && hour<18;
  bits|=open?4096:8192;
  if(day<82 || day>305) bits|=1<<14;
  if(open && temp>=21 && sky[0]<.55 && hour>=11 && hour<16 && day>=152 && day<=243) bits|=1<<15;
  if(day>=97 && day<=168) bits|=1<<16;
  if(day>=196 && day<=282) bits|=1<<17;
  if(day>=239 && day<=304) bits|=1<<18;
  if((day>=128 && day<=136)||(day>=274 && day<=282)) bits|=1<<19;
  if(day>=135 && day<=278 && dry && hour>=7 && hour<18 && temp>=10) bits|=1<<20;
  if(day>=94 && day<=297) bits|=1<<21;
  if(day<79 || day>312) bits|=1<<22;
  if((day>=121 && day<=151)||(day>=225 && day<=232)) bits|=1<<23;
  if(day>=283 && day<=316) bits|=1<<24;
  if((frozen==null ? day<52 && temp< -3 : frozen && ice>.65) && hour>=7 && hour<17) bits|=1<<25;
  if(!dry) bits|=1<<26;
  if(day>=135 && day<=278) bits|=1<<27;
  if(day>258 && day<324) bits|=1<<28;
  return bits;
}
