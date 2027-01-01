// South-bank working stage. All heights refer to the lake datum.
// A low fixed sill takes the removable ice slide. There is no boat berth.
import {box,quad,tri,tint,surface} from './mesh.js';
import {gardenSurface} from './gardenYear.js';

export const iceLandingView={
  label:'Ice harvest landing',slug:'ice-harvest',x:168.5,z:395,yaw:-2.72,pitch:.24,
  aliases:'ice cutting winter sledge lake lodownia wyrąb lodu Eisernte Eissäge'
};
const x0=166, z0=400.5, top=.75;
export function iceLandingFloor(x,z) {
  return Math.abs(x-x0)<=1.8 && Math.abs(z-z0)<=1.25 ? top : null;
}
export function iceLandingBlocked(x,z,mounted) {
  const u=Math.abs(x-x0);
  // The tool and sledge cradle is permanent, even outside the cutting season.
  if(Math.abs(x-162.8)<1.01 && Math.abs(z-399)<1.92)return true;
  if(mounted && u<2.23 && Math.abs(z-z0)<1.82)return true;
  if(u<1.21 && z>401.56 && z<402.93)return true;
  return Math.abs(u-1.62)<.34 && Math.abs(z-401.52)<.34;
}

export function buildIceLanding(spar) {
  const oak=0x75543b, grey=0x887864, tar=0x43372e, iron=0x393b39,
    rope=0xad905b, steel=0x969c99, ash=0xac804b;
  surface(0);
  // Oak piles, tarred bearers and roughly matched cross planks.
  for(const x of [164.38,166,167.62]) {
    for(const z of [399.46,401.52]){
      const h=z>401 && x!==166?1.18:.56;
      box(x,.14,z,.19,h-.14,.19,tar);
      if(h>1){
        box(x,1.06,z,.203,.052,.203,iron);
        box(x,h,z,.19,.016,.19,grey);
      }
    }
    box(x,.52,z0,.16,.15,2.55,oak);
  }
  for(let i=0;i<10;i++)box(x0,top-.08,399.375+i*.25,3.6,.08,.244,tint(grey,.9+i*7%5*.04));
  for(const x of [165.23,166.77])box(x,.14,402.14,.15,.41,.16,tar);
  box(x0,.55,402.14,1.94,.064,.18,oak);
  // A spare sledge rests on trestles above the wet bank. The turned-up
  // ends of the runners face inland, ready to haul the blocks uphill.
  for(const z of [398.12,399.93]){
    for(const x of [162.33,163.27])box(x,.24,z,.115,.62,.115,tar);
    box(162.8,.86,z,1.29,.09,.14,grey);
  }
  for(const x of [162.39,163.21]){
    box(x,.95,399.19,.104,.12,2.41,oak);
    spar([x,1.01,398],[x,1.23,397.55],.101,oak);
    spar([x,1.23,397.55],[x,1.34,397.5],.095,oak);
    box(x,.95,399.19,.108,.018,2.41,iron);
    for(const z of [398.12,399.93])box(x,1.07,z,.115,.16,.14,oak);
  }
  for(const z of [398.12,399.93])box(162.8,1.23,z,1.18,.08,.15,ash);
  for(let i=0;i<5;i++)box(162.8+(i-2)*.21,1.31,399,.194,.06,2.24,tint(oak,.94+i*.04));
  // Rear posts with a high rail for hanging the saw and pike poles.
  for(const z of [397.71,400.29])box(162.15,.23,z,.105,2.54,.105,oak);
  box(162.15,2.58,399,.12,.14,2.89,grey);

  gardenSurface(0,'iceWork');
  // Two broad timber skids and their iron shoes. The gap between them
  // takes the hauling line. The shore end bears on the fixed crossbar.
  for(const x of [165.58,166.42]){
    const plank=(w,h,c,offset)=>{
      const a=[x-w,top+offset,401.75],b=[x+w,top+offset,401.75],
        d=[x-w,.068+offset,406.02],e=[x+w,.068+offset,406.02];
      const low=([x,y,z])=>[x,y-h,z];
      quad(a,b,e,d,c);
      for(const [p,q] of [[a,d],[d,e],[e,b]])quad(p,q,low(q),low(p),tint(c,.74));
    };
    plank(.316,.074,oak,0);
    plank(.076,.008,steel,.008);
  }
  // Toothed saw, ash cross-grip and a pair of steel-shod ice poles.
  const point=(z,y)=>[162.29,y,z];
  box(162.23,2.62,399,.19,.04,.045,iron);
  box(162.31,2.64,399,.07,.07,.66,ash);
  quad(point(398.91,2.64),point(399.09,2.64),point(399.02,1.48),point(398.91,1.48),steel);
  for(let i=0;i<14;i++){
    const y=2.64-.082*i,z=399.09-.005*i;
    tri(point(z-.007,y),point(z+.046,y-.07),point(z-.012,y-.082),steel);
  }
  for(const z of [398.09,399.91]){
    spar([162.34,1.37,z],[162.22,3.33,z],.046,ash);
    spar([162.22,3.33,z],[162.18,3.56,z],.032,iron);
    spar([162.2,3.43,z],[162.2,3.34,z+.104],.029,iron);
    box(162.235,2.61,z,.16,.052,.075,rope);
  }
  // Two scored blue cakes, separated by straw on the slatted bed.
  for(const z of [398.58,399.39]){
    box(162.82,1.37,z,.78,.052,.79,0xb99a53);
    box(162.82,1.422,z,.695,.34,.736,0x8baeb6);
    box(162.82,1.762,z,.695,.022,.736,0xd7e6e8);
    tri([163.169,1.7,z-.3],[163.169,1.74,z-.13],[163.169,1.45,z+.25],0xbdd4db);
  }
  surface(0);
}
