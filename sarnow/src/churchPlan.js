import {roseAxis} from './roseWalk.js';
import {canWalkChapel,chapelRise} from './familyChapel.js';
import {canWalkCrypt,cryptFloor} from './gardenCrypt.js';
import {canWalkVault,vaultDepth} from './familyVault.js';
import {canWalkFunerary} from './funeraryChapel.js';
import {churchLots,funeralLot} from './villagePlan.js';

// Local u runs east towards the altar, v across the nave to the south.
export const [churchX,churchZ]=churchLots[0];
const [greekX,greekZ]=churchLots[4];
export const naveFloor=.74, westDoor=-17.5;
export const pewRows=Array.from({length:14},(_,i)=>-8.6+1.23*i+(i>=7?1.6:0));
export const churchView={label:'Latin church',x:churchX,z:churchZ+27.6,yaw:0,pitch:.28};
export const latin={label:'Latin church',x:churchX,z:churchZ,door:westDoor,floor:naveFloor};
export const greek={label:'Cerkiew',x:greekX,z:greekZ,door:-14,floor:.5};

// Optional walking starts, without extra pins in the village.
export const parishViews={
  immaculata:[-.86,25.5,.115,.51],
  'church-apse':[11,-37,-2.60,.35],
  'church-south':[21,10,-1.23,.39],
  'presbytery':[-19,1.6,-1.94,.116]
};
// At close range the burial-ground viewpoint used to claim the house
// and sacristy, both of which stand south of the cemetery fence.
export function parishPlace({x,z}) {
  const v=x-churchX,u=churchZ-z;
  if(v< -46 || v>25 || u< -31 || u>39) return null;
  if(v< -18 && u>=-23 && u<=30) return 'Presbytery';
  if(v< -8 && v>=-18 && u>3 && u<15) return 'Sacristy';
  if(v>=-18 && u>=-28 && Math.abs(v)<=24 && (u<30 || Math.abs(v)<15)) return latin.label;
  return null;
}

// Both outside doors lead to the same interior. In the sacristy the
// direction of approach is reversed, with the garden to the east.
export const family={label:'Family chapel',x:roseAxis,z:140};
export const crypt={label:'Sarnowski crypt',x:roseAxis,z:135.6};
export const hatch={name:'family crypt',upper:family};
export const funeral={label:'Sarnowski chapel',name:'funerary chapel',x:funeralLot[0],z:funeralLot[1],floor:.4};
export const vault={label:'Sarnowski vault',x:funeral.x,z:funeral.z,floor:funeral.floor-vaultDepth};
export const vaultHatch={name:'family vault',upper:funeral};
export const funeralSteps=(x,z)=>Math.abs(x-funeral.x)<1.55 && z>funeral.z+4.5 && z<funeral.z+5.68;
export const funeralSite=terrain=>({...funeral,y:terrain(funeral.x,funeral.z)+funeral.floor});
export const chapelDoors=[
  {chapel:true,name:'family chapel',x:roseAxis,z:148,sign:1,inset:3.6,outset:2.7,width:1.45},
  {chapel:true,name:'sacristy',x:roseAxis-5.75,z:135,sign:-1,inset:1.4,outset:2.2,width:.93}
];
// Each door's plane is the outside face of its wall. Clearances allow
// room for both the open leaves and a walker at the jamb. Keep the
// carriage and horse back from the stair while the rider dismounts.
export const churchPortals=[
  {parish:latin,x:churchX,z:churchZ-westDoor,dz:1,width:2.58,height:3.24,clear:.84,depth:1.56,approach:3.85},
  {parish:greek,x:greekX,z:greekZ-greek.door,dz:1,width:1.92,height:2.12,clear:.69,depth:1.56,approach:1.94},
  {parish:funeral,x:funeral.x,z:funeral.z+4.5,dz:1,width:1.62,height:2.32,clear:.54,depth:.77,approach:2.8},
  {parish:family,x:chapelDoors[0].x,z:chapelDoors[0].z,dz:1,width:1.52,height:2,clear:.51,depth:.91,approach:2.1},
  {parish:family,x:chapelDoors[1].x,z:chapelDoors[1].z,dz:-1,width:.91,height:2.03,clear:.27,depth:.91,approach:1.98,single:true}
];
const westLimit=Math.min(...churchPortals.map(p=>p.z))-5;
const eastLimit=Math.max(...churchPortals.map(p=>p.z))+5;
function portalAt(x,z,approach=false) {
  if(z<westLimit || z>eastLimit) return null;
  for(const p of churchPortals) {
    if(Math.abs(x-p.x)>=p.clear+(approach?.32:0)) continue;
    const d=(z-p.z)*p.dz;
    if(d>=-p.depth && d<(approach?p.approach:.95)) return p;
  }
  return null;
}
export const churchOnFoot=(x,z)=>!!portalAt(x,z,true);
export function churchOutside(x,z) {
  const p=portalAt(x,z);
  return !!p && (z-p.z)*p.dz>0;
}
export function churchPassage(camera,x,z) {
  if(camera.loft || camera.belfry || camera.stair) return null;
  const p=portalAt(x,z);
  if(!p || (camera.inChurch && (camera.parish||latin)!==p.parish)) return null;
  camera.inChurch=(z-p.z)*p.dz<=0;
  camera.parish=camera.inChurch?p.parish:null;
  return true;
}
export function churchApproachHeight(x,z,terrain) {
  if(Math.abs(x-greekX)<1.58) {
    const d=z-greekZ+greek.door;
    if(d>=0 && d<1.165) return terrain(greekX,greekZ)+(d<.29?.5:d<.765?.33:.14);
  }
  if(Math.abs(x-chapelDoors[0].x)<1.67 && z>=148 && z<148.59) return z<148.28?22.057:21.931;
  if(Math.abs(x-chapelDoors[1].x)<.86 && z<=135 && z>134.46) return 21.942;
  return null;
}

export const chapelHeight=(x,z)=>22+chapelRise(x,z);

export function churchFloor(site,x,z,terrain) {
  if(site===crypt) return cryptFloor;
  if(site===family) return chapelHeight(x,z);
  return terrain(site.x,site.z)+site.floor;
}

export function churchDoor({x,z,inChurch,parish,loft,stair,belfry},survey=false) {
  if(survey || loft || stair || belfry) return null;
  const dx=Math.abs(x-funeral.x),dz=z-funeral.z;
  if(parish===vault) return dx<.82 && dz> -2.34 && dz< -1.2?vaultHatch:null;
  if(parish===funeral && dx<1.1 && Math.abs(dz)<1.72) return vaultHatch;
  if(parish===crypt) return x>crypt.x+.7 && Math.abs(z-136.2)<.75?hatch:null;
  if(parish===family && x>family.x+.55 && z>135.23 && z<136.78) return hatch;
  if(!inChurch || parish===funeral) {
    const d=z-funeral.z-4.5;
    if(Math.abs(x-funeral.x)<1.22 && (inChurch?d<0 && d> -1.23:d>0 && d<3.6)) return funeral;
  }
  if(!inChurch || parish===family) for(const site of chapelDoors) {
    const d=(z-site.z)*site.sign;
    if(Math.abs(x-site.x)<site.width && (inChurch ? d<0 && d>-(site.inset-.2) : d>0 && d<3.8)) return site;
  }
  for(const site of [latin,greek]) {
    if(inChurch && (parish||latin)!==site) continue;
    const d=site.z-z-site.door;
    if(Math.abs(x-site.x)<2.35 && (inChurch ? d>0 && d<3 : d<0 && d>=-4.6)) return site;
  }
  return null;
}

export function crossThreshold(entering,site=latin) {
  if(site===vaultHatch) return entering
    ? {inChurch:true,parish:vault,x:vault.x+.26,z:vault.z-1.95,yaw:-Math.PI/2,pitch:-.32}
    : {inChurch:true,parish:funeral,x:funeral.x,z:funeral.z+1.49,yaw:Math.PI,pitch:0};
  if(site===hatch) return entering
    ? {inChurch:true,parish:crypt,x:crypt.x+1.05,z:136.2,yaw:-.46,pitch:-.115}
    : {inChurch:true,parish:family,x:family.x+1.2,z:136.2,yaw:-Math.PI/2,pitch:0};
  if(site===funeral) return {inChurch:entering,parish:entering?site:null,x:site.x,
    z:site.z+(entering?3.18:7.55),yaw:entering?0:Math.PI,pitch:entering?.06:0};
  if(site.chapel) return {inChurch:entering,parish:entering?family:null,x:site.x,
    z:site.z+site.sign*(entering?-site.inset:site.outset),
    yaw:(site.sign>0)===entering?0:Math.PI,pitch:entering?.095:0};
  return {inChurch:entering,parish:entering?site:null,x:site.x,
    z:site.z-site.door+(entering?-3.6:site===latin?4.05:2.7),yaw:entering?0:Math.PI,pitch:entering?.116:0};
}

export function inNave(x,z,site=latin) {
  const p=portalAt(x,z);
  if(p && p.parish===site && (z-p.z)*p.dz<=0) return true;
  if(site===vault) return canWalkVault(x-site.x,z-site.z);
  if(site===crypt) return canWalkCrypt(x,z);
  if(site===funeral) return canWalkFunerary(x,z,site);
  if(site===family) return canWalkChapel(x,z);
  const u=site.z-z, v=Math.abs(x-site.x);
  if(u<site.door+1.48) return false;
  if(site===greek) {
    if(u>3.4 || v>4.77) return false;
    if(u< -5.35) return v<(u< -6.7?3.13:2.07);
    if(Math.hypot(u-1.3,v)<.91) return false; // tetrapod
    return Math.hypot(u-2.7,v-2.63)>.68;
  }
  // West vestibule, aisles and cross passage. The rail closes the sanctuary.
  if(u< -13.5 && x<churchX-.85) return false; // foot of the tower stair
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
