// A repeating civil calendar for 1895. All dates are ordinal, 1 to 365,
// independent of the visitor's time zone and of the browser's current year.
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

// IMGW-PIB, Lesko (12690), 1991–2020. Interpolate monthly mean air
// temperature between the fifteenths, including across New Year.
// https://klimat.imgw.pl/pl/climate-normals
const normals=[-2.2,-1,2.6,8.3,12.8,16.3,17.9,17.7,13,8.6,4.1,-.8];
export function climate(day) {
  const d=day<15?day+365:day;
  const i=starts.findIndex(a=>a+14>d)-1;
  const f=(d-starts[i]-14)/(starts[i+1]-starts[i]);
  const mean=normals[i]*(1-f)+normals[(i+1)%12]*f;
  // Fold the thaw and late autumn into the adjacent seasons. Individual
  // trees vary their leafing and fall by up to three weeks.
  const season=mean<=0?'winter':mean>=15?'summer':day<182?'spring':'autumn';
  const leaf=smooth(93,134,day)*(1-smooth(284,322,day));
  const flush=smooth(92,117,day)*(1-smooth(126,170,day));
  const colour=smooth(244,293,day)*(1-smooth(308,330,day));
  const snow=1-smooth(-1.65,2.3,mean);
  return {season,mean,cycle:[leaf,flush,colour,snow],day};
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
