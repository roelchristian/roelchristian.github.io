import {surface} from './mesh.js';

// Plate XXXI. The two faces use the same leaves, set into the stone
// arch on the terrace and the square internal lining in the garden hall.
// The caller supplies the glazing behind the joinery.
export function terraceDoor(block,width,head,inside) {
  const r=width/2, oak=0x704329, deep=0x40271d, mould=0x936041;
  const brass=0xe1b762, bronze=0x9b672e;
  const wood=()=>surface(inside?61:17,inside?3:0);
  const metal=()=>surface(inside?0:18,inside?3:0);
  const base=inside?.018:.1, rail=1.24, top=3.12;
  wood();
  block(0,base,.096,width,rail-base,.057,deep);
  block(0,top,.122,width,.14,.088,oak);
  block(0,top+.14,.142,width+.08,.044,.114,mould);
  block(0,top+.17,.109,.082,head-top-.17,.073,oak);
  for(const s of [-1,1]) {
    const u=s*r/2;
    wood();
    // Raised lower field, lock rail, meeting and hanging stiles.
    block(u,base+.022,.133,r-.016,rail-base-.022,.057,oak);
    block(u,base+.176,.166,r-.29,.762,.028,deep);
    block(u,base+.202,.184,r-.342,.71,.028,mould);
    block(u,base+.241,.201,r-.42,.632,.023,oak);
    block(u,rail-.048,.181,r-.032,.079,.072,mould);
    for(const edge of [.075,r-.071]) block(s*edge,rail,.128,.134,top-rail,.089,oak);
    block(u,rail,.136,.042,top-rail,.048,mould);
    for(const y of [1.877,2.495]) block(u,y,.133,r-.24,.044,.061,mould);
    block(s*(r-.038),top+.174,.119,.072,head-top-.174,.079,oak);
    // Flush brass foot plate, paired handles and exposed hinge knuckles.
    metal();
    block(u,base+.041,.167,r-.076,.083,.014,bronze);
    for(const y of [.28,1.55,2.79]) block(s*(r-.036),y,.182,.042,.192,.056,bronze);
    block(s*.111,.867,.175,.091,.302,.034,bronze);
    block(s*.111,.895,.197,.062,.246,.02,brass);
    block(s*.111,.941,.211,.014,.048,.014,deep);
    block(s*.111,1.054,.238,.051,.056,.103,bronze);
    block(s*.195,1.059,.287,.211,.044,.043,brass);
    block(s*.292,1.05,.287,.042,.062,.054,bronze);
  }
  surface(inside?0:16,inside?3:0);
}
