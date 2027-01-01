import {randomStream,TAU} from './mesh.js';
import {BELWEDER} from './hillPlan.js';
import {openingDay,sunPath} from './seasons.js';

const {sin,cos,atan2}=Math;
// Shared world-space routes. The instrument follows the middle of a company,
// never an individual wingbeat. Coordinates are metres above lake datum.
export const groups=[
  {name:'Rooks',kind:'rook',count:11,x:348,z:-137,y:91,rx:49,rz:83,rate:.156,range:285,hz:4.4},
  {name:'Buzzards',kind:'buzzard',count:2,x:495,z:-178,y:BELWEDER.y+58,rx:43,rz:48,rate:-.203,range:455,hz:3.1},
  {name:'White storks',kind:'stork',count:4,x:354,z:53,y:183,rx:74,rz:59,rate:.168,range:540,hz:2.7},
  {name:'Jackdaws',kind:'jackdaw',count:16,x:134,z:-200,y:91,rx:44,rz:54,rate:-.217,range:240,hz:5.6}
];
export function inSeason(group,day=openingDay) {
  return group.kind!=='stork' || day>=88 && day<=252;
}
export function daylight(day,minutes) {
  const sun=sunPath(day??openingDay);
  return minutes>=sun.rise && minutes<sun.set;
}

export function centre(g,t,seed,weather,out) {
  const phase=((Math.imul(seed,13759)>>>0)/4294967296-.5)*1.1;
  const a=t*g.rate+phase+.11*sin(t*.32),b=t*.039+phase;
  const speed=g.rate+.0352*cos(t*.32);
  const dx=-g.rx*speed*sin(a)+.546*cos(b),dz=g.rz*speed*cos(a)-.468*sin(b);
  const high=g.kind==='buzzard' || g.kind==='stork';
  const rain=weather.sky?.[1]??0;
  const lift=high?18:5;
  out.x=g.x+g.rx*cos(a)+14*sin(b);
  out.z=g.z+g.rz*sin(a)+12*cos(b);
  out.y=g.y+lift*sin(b*1.7)+2.1*cos(a*1.9)-(high?35:6)*rain;
  out.yaw=atan2(dx,-dz);
  out.pitch=atan2(lift*.0663*cos(b*1.7)-3.99*speed*sin(a*1.9),Math.hypot(dx,dz));
  out.bank=Math.atan2(g.rx*g.rz*speed*speed*speed,9.81*Math.hypot(dx,dz));
  return out;
}

export function airGroups(seed) {
  const random=randomStream(seed^0x4f51);
  let id=900;
  const flocks=groups.map(g=>{
    const large=g.kind==='buzzard'||g.kind==='stork';
    const members=Array.from({length:g.count},(_,i)=>{
      // Stagger both the spacing and the length of the glide. Broad-winged
      // birds spend most of the circle riding the updraught.
      const turn=2.4*i+random()*.31;
      const spread=large?(g.count===2?2.64:4.4):1.54*Math.sqrt(i+.2);
      return {id:id++,kind:g.kind,large,flight:1,stand:0,turn:0,size:.94+.12*random(),
        lag:large?(i-(g.count-1)/2)*.40:spread*cos(turn)*.108,
        across:large?spread*sin(i*3.14+1):spread*sin(turn),
        level:(large?1.8:3.4)*(random()-.5),phase:random()*TAU,
        freq:g.hz*(.94+.12*random()),beats:large?3:8,period:large?31+i*3:11+i%4};
    });
    return {g,members};
  });
  const mid={};
  return (t,camera,weather,range,show)=>{
    for(const {g,members} of flocks) {
      if(!inSeason(g,weather.day)) continue;
      const reach=camera.followBirds===g.kind?1800:g.range;
      const radius=reach*range;
      if((camera.x-g.x)**2+(camera.z-g.z)**2>(radius+120)**2) continue;
      centre(g,t,seed,weather,mid);
      if((camera.x-mid.x)**2+(camera.z-mid.z)**2>(radius+16)**2) continue;
      for(const b of members) {
        centre(g,t-b.lag,seed,weather,b);
        const drift=t*.63+b.phase;
        const across=b.across+.62*sin(drift);
        b.x+=across*cos(b.yaw);b.z+=across*sin(b.yaw);
        b.y+=b.level+.49*cos(drift*1.41);
        b.yaw+=.044*cos(drift);
        b.bank+=.074*sin(drift);
        const beat=(t*b.freq+b.phase)%b.period;
        b.flap=beat<b.beats?TAU*beat:0;
        show(b,reach);
      }
    }
  };
}
