import {box,tri,surface} from './mesh.js';
import {palaceLight} from './illumination.js';

const oak=0x704329, deep=0x40271d, mould=0x936041;
const brass=0xe1b762, bronze=0x9b672e, rail=1.24, top=3.12;

// Plate XXXI. Only the fanlight and frame are fixed to the wall.
export function terraceDoor(block,width,head,inside) {
  surface(inside?61:17,inside?3:0);
  block(0,top,.122,width,.14,.088,oak);
  block(0,top+.14,.142,width+.08,.044,.114,mould);
  block(0,top+.17,.109,.082,head-top-.17,.073,oak);
  for(const s of [-1,1]) {
    block(s*(width/2-.038),top+.174,.119,.072,head-top-.174,.079,oak);
    if(!inside) block(s*(width/2-.018),.03,.1,.036,top-.03,.12,oak);
  }
  surface(inside?0:16,inside?3:0);
}

// Both sides of one leaf, measured from the hanging stile. The muntins
// and single sheet of moving glass use the same pivot and clearances.
export function terraceLeaf(span) {
  const u=span/2;
  surface(17);
  box(u,.042,0,span-.006,rail-.042,.096,oak);
  for(const edge of [.067,span-.067]) box(edge,rail,0,.13,top-rail-.009,.09,oak);
  box(u,rail,0,.042,top-rail-.009,.056,mould);
  box(u,top-.092,0,span-.006,.083,.081,oak);
  for(const y of [1.877,2.495]) box(u,y,0,span-.24,.044,.061,mould);
  for(const s of [-1,1]) {
    const block=(x,y,z,w,h,d,c)=>box(span-x,y,z*s,w,h,d,c);
    surface(17);
    block(u,.218,.051,span-.29,.762,.028,deep);
    block(u,.244,.069,span-.342,.71,.028,mould);
    block(u,.283,.086,span-.42,.632,.023,oak);
    block(u,rail-.048,.056,span-.032,.079,.072,mould);
    surface(18);
    block(u,.083,.052,span-.076,.083,.014,bronze);
    block(.111,.867,.056,.091,.302,.034,bronze);
    block(.111,.895,.078,.062,.246,.02,brass);
    block(.111,.941,.092,.014,.048,.014,deep);
    block(.111,1.054,.119,.051,.056,.103,bronze);
    block(.195,1.059,.168,.211,.044,.043,brass);
    block(.292,1.05,.168,.042,.062,.054,bronze);
  }
  for(const y of [.28,1.55,2.79]) box(0,y,-.058,.042,.192,.056,bronze);
}

export function terraceGlass(span) {
  surface(66,palaceLight(0,1,false));
  const a=[.1,rail,0],b=[span-.1,rail,0],l=[.1,top-.06,0],r=[span-.1,top-.06,0];
  tri(a,b,r,0,0xff0000,0xffff00);
  tri(a,r,l,0,0xffff00,0x00ff00);
}
