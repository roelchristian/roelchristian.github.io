import {churchLots} from './villagePlan.js';

// Local u runs up the nave towards the altar, v across it to the south.
export const [churchX,churchZ]=churchLots[0];
export const naveFloor=.74, westDoor=-17.5;
export const pewRows=Array.from({length:14},(_,i)=>-8.6+1.23*i+(i>=7?1.6:0));
export const churchView={label:'Latin church',x:churchX,z:churchZ+27.6,yaw:0,pitch:.28};

export function atChurchDoor({x,z,inChurch},survey=false) {
  const distance=churchZ-z-westDoor;
  return !survey && Math.abs(x-churchX)<2.35 &&
    (inChurch ? distance>0 && distance<3 : distance<0 && distance>=-4.6);
}

export function crossThreshold(entering) {
  return {inChurch:entering,x:churchX,z:churchZ-westDoor+(entering?-3.6:2.7),
    yaw:entering?0:Math.PI,pitch:entering?.116:0};
}

export function inNave(x,z) {
  const u=churchZ-z, v=Math.abs(x-churchX);
  // West vestibule, aisles and cross passage. The rail closes the sanctuary.
  if(u<westDoor+1.48 || u>11.46 || v>4.95) return false;
  if(u< -10.44) return v<1.97;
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
