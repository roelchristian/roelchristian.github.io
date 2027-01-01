// Scheme B. Southings and westings, metres from the house.
export const westMeadow=[
  [-105,1385],[-84,1382],[-63,1378],[-43,1373],[-23,1367],[-4,1357],
  [14,1346],[32,1334],[50,1322],[68,1312],[86,1304],[105,1301],
  [125,1301],[146,1305],[168,1310],[190,1318],[212,1327],[234,1337],
  [253,1349],[268,1363],[278,1379],[281,1398],[277,1418],[267,1439],
  [254,1457],[238,1473],[220,1486],[200,1495],[179,1500],[158,1502],
  [137,1498],[116,1492],[96,1486],[75,1481],[55,1482],[35,1488],
  [15,1499],[-4,1511],[-23,1520],[-42,1523],[-60,1518],[-77,1505],
  [-90,1487],[-101,1466],[-106,1444],[-108,1424],[-107,1403],
];
// The meadow is convex in each north–south strip along the westing axis.
// Pre-index east/west limits at one-metre intervals for the forest workers.
const east=new Float32Array(390).fill(Infinity),west=new Float32Array(390).fill(-Infinity);
for(let i=0;i<westMeadow.length;i++){
  const [x,z]=westMeadow[i],[X,Z]=westMeadow[(i+1)%westMeadow.length];
  for(let u=Math.min(x,X);u<=Math.max(x,X);u++){
    const h=z+(Z-z)*(u-x)/(X-x),j=u+108;
    east[j]=Math.min(h,east[j]);west[j]=Math.max(h,west[j]);
  }
}
export function inWestMeadow(x,z){
  if(x< -108||x>281||z<1301||z>1523)return false;
  const i=Math.round(x)+108;
  return z>=east[i]&&z<=west[i];
}
// Split rails round the kitchen garden, with a wicket towards the house.
export const kitchenPlot=[-277,1467,25,18];
export const billets=[[139,1865],[-109,1640],[276,1725]];
export function westLandClear(x,z,r=0){
  if(z>1630&&billets.some(([u,v])=>Math.abs(x-u)<3+r&&Math.abs(z-v)<4+r))return true;
  if(z>1844&&z<1884&&x>111&&x<166)return true;
  if(z<648||z>1605||x< -338||x>294)return false;
  if(z>1280){
    if(inWestMeadow(x,z))return true;
    if(Math.abs(x+274)<48+r && Math.abs(z-1430)<46+r)return true;
    if(Math.abs(x-178)<28+r && Math.abs(z-1560)<29+r)return true;
  }
  // Keep the reciprocal window to the palace narrow at the chalet.
  if(z>785&&z<1563&&Math.abs(x-178*z/1560)<12+r+.015*(1563-z))return true;
  if(z<820){
    if(((x-80)/(36+r))**2+((z-689)/(29+r))**2<1)return true;
    if(((x-35)/75)**2+((z-757)/61)**2<1)return true;
  }
  return Math.abs(x-74)<6+r&&Math.abs(z-1180)<6+r ||
    Math.abs(x-65)<13+r&&Math.abs(z-997)<12+r;
}
export const pavilionY=3.59,landingY=.54;
export function westLandGrade(x,z,h){
  if(x<69||x>91||z<668||z>704)return h;
  const end=z<680;
  const t=Math.min(1,Math.max(0,end?Math.abs(x-80)-1.6:Math.abs(x-80)-4.65,
    end?Math.abs(z-671.5)-.45:Math.abs(z-694)-3.25)/(end?2.4:5));
  return h+((end?landingY-.08:pavilionY-.14)-h)*(1-t)*(1-t)*(1+2*t);
}
export function westLandShelter(x,z){return Math.abs(x-80)<4.5&&Math.abs(z-694)<3;}
export function westLandFloor(x,z){
  if(x<75.5||x>84.5)return null;
  if(z>=660&&z<=671&&Math.abs(x-80)<=1.6)return landingY;
  return westLandShelter(x,z)?pavilionY:null;
}
export function westLandBlocked(x,z,mounted=false){
  if(z>1456 && z<1478 && x> -292 && x< -262){
    const u=Math.abs(x+277),v=Math.abs(z-1467),r=mounted?.69:.27;
    if(u<1 && Math.abs(z-1458)<r)return mounted;
    return Math.abs(u-12.5)<r && v<9+r || Math.abs(v-9)<r && u<12.5+r;
  }
  if(z>1630)return billets.some(([u,v])=>Math.abs(x-u)<1.06&&Math.abs(z-v)<2.08);
  if(z<659||z>1182||x< -11||x>86)return false;
  if(z>1178)return Math.abs(x-74)<1.28&&Math.abs(z-1180.42)<1.32;
  if(z>990&&z<1000)return Math.abs(x-59)<1.62&&Math.abs(z-995)<1.33;
  if(z>832&&z<838)return Math.abs(Math.abs(x+7)-2.16)<.52&&Math.abs(z-835.35)<.55;
  const u=Math.abs(x-80),v=Math.abs(z-694);
  if(z<672)return Math.abs(u-1.42)<.36&&Math.abs(z-660.55)<.38;
  if(u>4.8||v>3.3)return false;
  if(mounted)return true;
  return (u<1.85&&v<1.47)||(u<1.28&&z>695.98)||
    (Math.abs(v-2.85)<.35&&(Math.abs(u-4.34)<.35||Math.abs(u-1.91)<.35))||
    (Math.abs(u-4.34)<.35&&v<.35);
}
