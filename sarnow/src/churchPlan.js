import {churchLots} from './villagePlan.js';

// Local u runs east towards the altar, v across the nave to the south.
export const [churchX,churchZ]=churchLots[0];
const [greekX,greekZ]=churchLots[4];
export const naveFloor=.74, westDoor=-17.5;
export const pewRows=Array.from({length:14},(_,i)=>-8.6+1.23*i+(i>=7?1.6:0));
export const churchView={label:'Latin church',x:churchX,z:churchZ+27.6,yaw:0,pitch:.28};
export const latin={label:'Latin church',x:churchX,z:churchZ,door:westDoor,floor:naveFloor};
export const greek={label:'Cerkiew',x:greekX,z:greekZ,door:-14,floor:.5};

export function churchDoor({x,z,inChurch,parish},survey=false) {
  if(survey) return null;
  for(const site of [latin,greek]) {
    if(inChurch && (parish||latin)!==site) continue;
    const d=site.z-z-site.door;
    if(Math.abs(x-site.x)<2.35 && (inChurch ? d>0 && d<3 : d<0 && d>=-4.6)) return site;
  }
  return null;
}

export function crossThreshold(entering,site=latin) {
  return {inChurch:entering,parish:entering?site:null,x:site.x,
    z:site.z-site.door+(entering?-3.6:2.7),yaw:entering?0:Math.PI,pitch:entering?.116:0};
}

export function inNave(x,z,site=latin) {
  const u=site.z-z, v=Math.abs(x-site.x);
  if(u<site.door+1.48) return false;
  if(site===greek) {
    if(u>3.4 || v>4.77) return false;
    if(u< -5.35) return v<(u< -6.7?3.13:2.07);
    if(Math.hypot(u-1.3,v)<.91) return false; // tetrapod
    return Math.hypot(u-2.7,v-2.63)>.68;
  }
  // West vestibule, aisles and cross passage. The rail closes the sanctuary.
  if(u>11.46 || v>4.95) return false;
  if(u>7.8 && x<churchX-4.6) return false; // pulpit stair
  if(u>9.22 && u<10.5 && Math.abs(v-2.57)<.61) return false; // prie-dieu
  if(Math.hypot(u+14.3,v-2.08)<.58) return false; // holy water
  if(u< -10.44) return v<1.97;
  if(Math.hypot(u+9.96,v-1.75)<.54) return false;
  if(v<.97 || v>4.09) return true;
  return !pewRows.some(row=>Math.abs(u-row)<.54);
}

// The horse stops at the foot of the five treads. A walker can climb them.
export function onSteps(x,z) {
  const d=z-churchZ+westDoor;
  return d>0 && d<2.28 && Math.abs(x-churchX)<2.07+.23*d;
}
export function stepHeight(z) {
  return Math.min(naveFloor,.044+.174*Math.floor((2.28-(z-churchZ+westDoor))/.36));
}
