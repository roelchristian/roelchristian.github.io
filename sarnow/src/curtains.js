import {survey} from './residenceSurvey.js';
import {principalFloors} from './residenceOpenings.js';
import {islandFeast,sunPath} from './seasons.js';
import {surface,quad} from './mesh.js';

// The household makes a round of rooms. Group adjoining lights on the
// same wall for sunshine, but use one rising time for a corner bedroom.
const faces={N:[-1,0],S:[1,0],E:[0,-1],W:[0,1]};
const byWindow=new Map();
export const curtainRows=[];
let count=0;
for(const [level,plan] of principalFloors.entries()) {
  const groups=new Map(),rooms=survey[level].rooms;
  for(const w of plan.windows) {
    const [e,s,side]=w,[nx,nz]=faces[side],x=s-.1*nx,y=11+e+.1*nz;
    const i=rooms.findIndex(([l,t,r,b])=>x>l && x<r && y>t && y<b);
    if(i<0) continue;
    const [,,,,kind,name]=rooms[i];
    // Leave staircases, circulation, sculleries and stores unobstructed.
    if(!name || 'PT'.includes(kind) || /hall|lobby|packing|intake/i.test(name)) continue;
    const staff=kind==='W';
    if(staff && !/maid|footmen|valet|attendant|porter|secretary|clerk|office|steward|butler’s room/i.test(name)) continue;
    const key=i+side;
    if(!groups.has(key)) {
      const row={level,side,name,nx,nz,seed:level*1000+i+1,staff,
        privateRoom:/bedroom|dressing|bath|maid|valet|footmen|attendant/i.test(name),
        protect:/library|archive|prints|picture|map room|catalogue|records/i.test(name),
        guest:kind==='G',bays:[]};
      groups.set(key,row);
      curtainRows.push(row);
    }
    const id=++count;
    if(id>255) throw new Error('Curtain survey exceeds the window byte');
    byWindow.set(w,id);
    groups.get(key).bays.push({x:s,z:-11-e,id});
  }
  for(const {bays,nx} of groups.values()) bays.sort((a,b)=>nx?a.z-b.z:a.x-b.x);
}

// The exterior retains the old, slightly different bay pitches. Match on
// the same wall only. Never transfer a blind around a corner or to a door.
export function curtainId(w) { return byWindow.get(w)??0; }
export function facadeCurtain(x,z,upper,side) {
  let best=2.46,id=0;
  for(const row of curtainRows) if(row.level===Number(upper) && row.side===side) {
    for(const bay of row.bays) {
      const a=Math.abs(bay.x-x),b=Math.abs(bay.z-z);
      const along=row.nx?b:a,across=row.nx?a:b;
      if(across<.05 && along<best) {best=along;id=bay.id;}
    }
  }
  return id;
}

function draw(seed,k) {
  let n=Math.imul(seed,0x9e3779b1)^Math.imul(k,0x85ebca6b);
  n=Math.imul(n^(n>>>16),0x7feb352d);
  n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)/4294967296;
}
const clamp=x=>Math.max(0,Math.min(1,x));

// Two bits per opening. 0 open, 1 holland part way down, 2 drawn pair.
// Davidis, Die Hausfrau (1870), p. 114, on protecting little-used rooms,
// and The Housemaid and Her Duties (c. 1870) on sun and partial blinds.
// The precise hours, weather thresholds and household habits are inferred.
export function curtainRound() {
  const mask=new Uint32Array(16);
  let lastWeather,lastMinute,lastDay;
  return (light,weather)=>{
    const minute=Math.floor(light.hour*60),day=weather.day;
    if(lastMinute===minute && lastWeather===weather && lastDay===day) return mask;
    lastWeather=weather;lastMinute=minute;lastDay=day;
    mask.fill(0);
    const {rise,set}=sunPath(day),[sx,sy,sz]=light.solar;
    const [cloud,rain,snow]=weather.sky,storm=weather.storm??0;
    const wind=(weather.windFrom??0)*Math.PI/180;
    const wx=-Math.cos(wind),wz=-Math.sin(wind);
    const cold=clamp((9-weather.temp)/18),heat=clamp((weather.temp-15)/15);
    const bleak=clamp(.35*cloud+.4*(rain+snow)+.35*storm);
    const direct=light.sunBand[3]*clamp((sy-.035)/.18)*(1-.78*(weather.mist??0));
    const date=weather.lunarDay??day;
    for(const row of curtainRows) {
      const {bays,nx,nz,seed,privateRoom,protect,guest,staff}=row,n=bays.length;
      const today=seed+4096*date;
      // Carry the evening choice across midnight until the morning round.
      const round=minute<720?today:today+4096;
      const open=Math.max(rise-20,staff?315:privateRoom?430:362)+
        38*draw(seed,1)+31*draw(today,2)+bleak*17;
      // Beeton (1861), §2352, allows a late airing in very warm weather.
      const airing=privateRoom && !staff ? clamp((weather.temp-22)/7)*(1-bleak)*57 : 0;
      const close=set+(staff?24:privateRoom?-12:5)+54*draw(today,3)-22*cold-31*bleak+airing;
      const across=Math.max(0,sx*nx+sz*nz);
      const glare=direct*across*(.44+.65*heat+(protect?.36:0)+.14*(weather.cycle?.[3]??0));
      const windward=Math.max(0,wx*nx+wz*nz)*clamp(((weather.windSpeed??0)-24)/34);
      const draught=windward*(.42*cold+.28*storm+.2*snow);
      const reverse=draw(today,5)<.5;
      const shade=glare+.22*(draw(today,6)-.5);
      const unused=guest && draw(today,8)<.58;
      const night=privateRoom || guest || draw(round,4)<(staff?.47:.79);
      for(let j=0;j<n;j++) {
        const rank=reverse?n-1-j:j, id=bays[j].id;
        const threshold=(rank+.2+.6*draw(today,10+rank))/n;
        let state=0;
        if((minute<open+rank*2 || minute>=close+rank*2) && (night || cold>.65)) state=2;
        else if(unused) state=1;
        else if(draught>.19+.67*threshold) state=2;
        else if(glare>.12 && shade>.08+.85*threshold) state=1;
        // Hold the lake-view bay for the evening illumination only.
        if(row.side==='W' && row.name==='Józef’s bedroom' && j===n-1 &&
           minute>=set && minute<1350 && islandFeast(day)) state=0;
        mask[id>>4]|=state<<((id&15)*2);
      }
    }
    return mask;
  };
}
export const curtainState=(mask,id)=>(mask[id>>4]>>>((id&15)*2))&3;
export const curtainGLSL=`
uniform highp uvec4 curtainMask[4];
int curtainState(int id) {
  highp uint bits=curtainMask[id>>6][(id>>4)&3];
  return int((bits>>uint(2*(id&15)))&3u);
}
`;

// Both faces occupy existing mesh batches. Paint bytes carry state,
// value and sash number. The outer fabric is seen through reflective glass.
export function hangCurtains(id,point,r,bottom,top,lamp,outside) {
  if(!id) return;
  surface(244,outside && lamp?lamp+60:lamp);
  const band=(state,value,l,h,a,b,d,f)=>quad(point(l,a,d),point(h,a,f),
    point(h,b,f),point(l,b,d),(state<<16)|(value<<8)|id);
  const hem=bottom+.4*(top-bottom);
  band(1,156,-r,r,hem,top,0,0);
  band(1,103,-r,r,hem-.027,hem,0,0);
  // Narrower folds at the meeting edges. Leave the arched light above
  // the transom free and keep the inner hem clear of the window stool.
  const folds=[0,.065,.18,.32,.48,.61,.77,.9,1];
  const values=[137,173,202,160,195,165,212,177];
  for(const sign of [-1,1]) for(let k=0;k<folds.length-1;k++) {
    const a=sign*r*folds[k],b=sign*r*folds[k+1];
    band(2,values[k],a,b,bottom,top,k%2,(k+1)%2);
  }
}
