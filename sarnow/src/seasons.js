// A repeating civil calendar for 1885. All dates are ordinal, 1 to 365,
// independent of the visitor's time zone and of the browser's current year.
export const estateYear=1885;
export const civilDate=day=>new Date(Date.UTC(estateYear,0,day));
const months='January February March April May June July August September October November December'.split(' ');
const starts=[1,32,60,91,121,152,182,213,244,274,305,335,366];
export const presets={spring:125,summer:196,autumn:288,winter:15};
export const openingDay=219; // 7 August, close to the original +16° solar declination
export function startDay(params) {
  const date=/^(\d\d)-(\d\d)$/.exec(params.get('date'));
  if(date) {
    const m=Number(date[1]),d=Number(date[2]);
    if(d>0 && d<=starts[m]-starts[m-1]) return starts[m-1]+d-1;
  }
  const key=params.get('season')?.toLowerCase();
  return Object.hasOwn(presets,key)?presets[key]:openingDay;
}
export function dateLabel(day) {
  const i=starts.findIndex(d=>d>day)-1;
  return (day-starts[i]+1)+' '+months[i];
}

function smooth(a,b,x) {
  const t=Math.min(1,Math.max(0,(x-a)/(b-a)));
  return t*t*(3-2*t);
}

// Regional proxy, the midpoint of Kraków and Lwów in GUS, Mały Rocznik
// Statystyczny 1937, table 10. Monthly mean °C and monthly precipitation mm.
// https://istmat.org/files/uploads/51380/maly_rocznik_statystyczny_1937.pdf#page=40
const midpoint=(a,b)=>a.map((v,i)=>(v+b[i])/2);
const normals=midpoint(
  [-3.3,-2,2,7.9,13.3,17,18.7,17.8,13.9,8.8,2.4,-2.2],
  [-4,-2.8,1.1,7.5,13.4,17,18.4,17.8,13.8,8.7,2.3,-2.3]);
const precipitation=midpoint(
  [28,30,38,45,70,109,131,97,60,53,37,34],
  [32,33,36,46,66,107,108,74,54,54,41,39]);

export function climate(day) {
  // Interpolate between the fifteenths, including across New Year.
  const d=day<15?day+365:day;
  const i=starts.findIndex(a=>a+14>d)-1;
  const f=(d-starts[i]-14)/(starts[i+1]-starts[i]);
  const at=values=>values[i]*(1-f)+values[(i+1)%12]*f;
  const mean=at(normals),rainfall=at(precipitation);
  // Fold the thaw and late autumn into the adjacent seasons. Individual
  // trees vary their leafing and fall by up to three weeks.
  const season=mean<=0?'winter':mean>=15?'summer':day<182?'spring':'autumn';
  const leaf=smooth(93,134,day)*(1-smooth(284,322,day));
  const flush=smooth(92,117,day)*(1-smooth(126,170,day));
  const colour=smooth(244,293,day)*(1-smooth(308,330,day));
  const snow=1-smooth(-1.65,2.3,mean);
  return {season,mean,rainfall,cycle:[leaf,flush,colour,snow],day};
}

// Solar time, with the geometric horizon used by the sky shader.
// Approximate declination from the first three annual harmonics.
const latitude=49.4*Math.PI/180;
export const sl=Math.sin(latitude),cl=Math.cos(latitude);
export function sunPath(day) {
  const a=2*Math.PI*(day-1)/365;
  const decl=.006918-.399912*Math.cos(a)+.070257*Math.sin(a)
    -.006758*Math.cos(2*a)+.000907*Math.sin(2*a)
    -.002697*Math.cos(3*a)+.00148*Math.sin(3*a);
  const sd=Math.sin(decl),cd=Math.cos(decl);
  const half=720*Math.acos(-sl*sd/(cl*cd))/Math.PI;
  return {sd,cd,rise:Math.round(720-half),set:Math.round(720+half)};
}

// Use the four thermal intervals, keeping the longer and shorter parts
// of the Galician year equally accessible. Phase 0 is the start of spring.
const boundaries=[];
for(let day=2;day<=365;day++) {
  if(climate(day).season!==climate(day-1).season) boundaries.push(day);
}
boundaries.push(boundaries[0]+365);
export function phaseOf(day) {
  const d=day<boundaries[0]?day+365:day;
  const i=boundaries.findIndex(b=>b>d)-1;
  return i+(d-boundaries[i])/(boundaries[i+1]-boundaries[i]);
}
export function dayAt(phase) {
  const i=Math.floor(phase);
  const d=boundaries[i]+Math.floor((phase-i)*(boundaries[i+1]-boundaries[i])+1e-8);
  return (d-1)%365+1;
}

// In a short year each step represents a whole interval of the season.
// Keep both celebrations in their respective intervals. Leave the
// underlying phase unchanged so the other dates and year length hold.
export const jozefNameDay=78; // 19 March, St Joseph
export const jozefBirthday=240;
const celebrations=[jozefNameDay,jozefBirthday].map(day=>({day,phase:phaseOf(day)}));
export const fireworksDay=day=>day===jozefNameDay || day===jozefBirthday;
export function tourDay(phase,length) {
  if(length) {
    const slot=Math.floor(phase*length+1e-8);
    for(const event of celebrations) if(slot===Math.floor(event.phase*length)) return event.day;
    // A civil date can straddle two slots. Reserve it for the first.
    const day=dayAt(phase);
    return fireworksDay(day)?day+1:day;
  }
  return dayAt(phase);
}

// Use the display itself as well as its calendar date, including previews.
export function islandFeast(day,display=false) {
  return display || fireworksDay(day) || day===347 || (day>=358 && day<=360) ||
    day===365 || day===1 || day===6;
}
