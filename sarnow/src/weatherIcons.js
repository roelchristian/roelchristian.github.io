import {t} from './i18n.js';

// All symbols share a 28-unit view box. The clearances beneath the cloud
// leave room for the different kinds of precipitation.
const cloud='M7 17a5 5 0 0 1-.1-10 7 7 0 0 1 13.4 2A4 4 0 0 1 21 17Z';
const sun='M19 14a5 5 0 1 1-10 0 5 5 0 1 1 10 0M14 3v3m0 16v3M3 14h3m16 0h3M6 6l2 2m12 12 2 2M6 22l2-2M20 8l2-2';
const dawn='M8 14a6 6 0 0 1 12 0M14 2v3M4 6l3 2m17-2-3 2M2 14h24';
const partly='M4 12a5 5 0 0 1 8-6M7 1v2m-5 1 1 1M2 10h1M10 22a4 4 0 1 1 0-8 6 6 0 0 1 11-1 4.5 4.5 0 0 1 0 9Z';
const flake='M14 2v24M4 8l20 12M4 20 24 8M11 5l3 3 3-3m-6 18 3-3 3 3M5 12l4-1-1-4m12 14-1-4 4-1M5 16l4 1-1 4m12-14-1 4 4 1';
const paths={
  moon:'M23.5 17A10.5 10.5 0 0 1 11 4a10.5 10.5 0 1 0 12.5 13Z',
  moonCloud:'M6 13a7 7 0 0 1 4-11 6 6 0 0 0 4 7M9 24a5 5 0 0 1 0-10 6.5 6.5 0 0 1 12-1 5.5 5.5 0 0 1 0 11Z',
  nightHaze:'M19 11A7 7 0 0 1 11 3a7 7 0 0 0-4 11M3 17h22M6 21h16M10 25h8',
  auto:'M24 12a10 10 0 0 0-18-4L4 11m0-6v6h6m-6 5a10 10 0 0 0 18 4l2-3m0 6v-6h-6M17 14a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  clear:sun,partly,overcast:cloud+'M8 21h12',
  haze:dawn+'M6 18h16M10 22h8',mist:'M5 10h17M2 14h14m4 0h6M6 18h18M3 22h13',
  fog:cloud+'M3 21h14m3 0h5M7 25h15',
  drizzle:cloud+'M9 20v.6M14 23v.6M19 20v.6',
  showers:cloud+'M8 21l-1 2m7-3-2 4m8-3-1 2',
  light:cloud+'M11 20l-2 5m10-5-2 5',
  heavy:cloud+'M7 20l-2 5m7-5-2 5m7-5-2 5m7-5-2 5',
  storm:'M9 17H7a5 5 0 0 1-.1-10 7 7 0 0 1 13.4 2A4 4 0 0 1 21 17h-2M15 12l-5 8h5l-2 6 6-9h-5Z',
  sleet:cloud+'M9 20l-2 5m11-5v6m-3-3h6',
  flurries:cloud+'M9 20v4m-2-2h4m8-1v4m-2-2h4',snow:flake,
  blizzard:cloud+'M7 20v4m-2-2h4m5 0v4m-2-2h4m5-6v4m-2-2h4',
  temperature:'M11 5a3 3 0 0 1 6 0v10a6 6 0 1 1-6 0ZM14 10v10m-1 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0M20 6h3m-3 4h2',
  wind:'M2 10h13a3.5 3.5 0 1 0-3.5-3.5M4 14h18a3 3 0 1 0-3-3M2 18h12a3 3 0 1 1-3 3',
  bearing:'M25 14a11 11 0 1 1-22 0 11 11 0 1 1 22 0ZM14 6l5 14-5-3-5 3Z'
};
function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 28 28"><path d="'+paths[name]+'"/></svg>';
}

// Short captions keep long compounds legible on narrow screens.
const captions={
  en:{storm:'Storm',showers:'Showers'},
  pl:{auto:'Auto',clear:'Pogodnie',partly:'Słońce i chmury',overcast:'Pochmurno',showers:'Przelotny deszcz',sleet:'Śnieg z deszczem',flurries:'Przelotny śnieg'},
  de:{auto:'Auto',partly:'Wolkig',showers:'Schauer',flurries:'Schnee­schauer',sleet:'Schnee­regen',drizzle:'Niesel­regen',snow:'Schnee­fall',mist:'Morgen­nebel',blizzard:'Starker Schnee'}
};

export function weatherPicker(modes,choose) {
  const group=document.getElementById('weather-mode');
  const symbols=document.querySelectorAll('.sky-symbol');
  const reading=document.getElementById('air-sky');
  const shortcut=document.getElementById('quick-weather');
  const afterDark={clear:'moon',partly:'moonCloud',haze:'nightHaze'};
  let shown;
  const byName=Object.fromEntries(Object.entries(modes).map(([key,name])=>[name,key]));
  const fallback={'Severe frost':'snow',Frost:'snow','Extreme heat':'clear',Mist:'mist',Cloudy:'overcast'};
  const buttons=Object.entries(modes).map(([key,name])=>{
    const button=document.createElement('button');
    button.type='button';
    button.dataset.mode=key;
    button.innerHTML=icon(key)+'<span></span>';
    button.onclick=()=>choose(key);
    group.append(button);
    return {button,key,name};
  });
  for(const [id,name] of [['thermometer','temperature'],['wind-speed','wind'],['wind-from','bearing']])
    document.querySelector('#'+id+' label').insertAdjacentHTML('afterbegin',icon(name));
  const needle=document.querySelector('#wind-from label svg');
  function translate() {
    const short=captions[document.documentElement.lang]||captions.en;
    for(const {button,key,name} of buttons) {
      button.title=t(name);
      button.setAttribute('aria-label',button.title);
      button.lastElementChild.textContent=short[key]||button.title;
    }
  }
  translate();
  let last,current;
  return {translate,show(mode,report,night=false) {
    if(last!==mode) {
      for(const {button,key} of buttons) button.setAttribute('aria-pressed',key===mode);
      last=mode;
    }
    const symbol=byName[report.condition]||fallback[report.condition]||mode;
    if(current!==symbol) {
      for(const el of symbols) el.innerHTML=icon(symbol);
      current=symbol;
    }
    // Temperature extremes describe the air, not precipitation.
    const cover=report.sky?.[0]??0;
    const sky=['Frost','Severe frost','Extreme heat'].includes(report.condition)
      ? (cover>.63?'overcast':cover>.37?'partly':'clear') : symbol;
    const glyph=(night && afterDark[sky])||sky;
    if(reading && shown!==glyph) {
      reading.innerHTML=icon(glyph);
      if(shortcut) shortcut.innerHTML=reading.innerHTML;
      shown=glyph;
    }
    if(reading && reading.title!==t(report.condition)) {
      reading.title=t(report.condition);
      reading.setAttribute?.('aria-label',reading.title);
    }
    needle.style.transform='rotate('+report.windFrom+'deg)';
  }};
}
