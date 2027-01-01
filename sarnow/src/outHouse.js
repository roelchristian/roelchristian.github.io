// Manager and household staff share the sień. The front office looks
// towards the yard. Small accounts and stores differ by farm.
import {register} from './exteriorDetail.js';
import {quad,ring,surface} from './mesh.js';

const pine=0xa47a4e, oak=0x664633, plaster=0xe3d3ad, linen=0xeee2cb, iron=0x373332;
const dyes=[0x844034,0x486061,0x956332,0x5b6748,0x764844,0x39556a,0x80603c];

export function furnishHouse({block,p,W,D,h,i,solid}) {
  const edge=D/2-.32, top=h-.2;
  function piece(x,z,w,d,y,c) {
    block(x,0,z,w,y,d,c);
    solid(x,z,w,d);
  }
  function patch(x,y,z,w,d,c) {
    quad(p(x-w/2,y,z-d/2),p(x-w/2,y,z+d/2),
         p(x+w/2,y,z+d/2),p(x+w/2,y,z-d/2),c);
  }
  function partition(x,doors) {
    let start=-edge;
    for(const z of doors) {
      piece(x,(start+z-.8)/2,.19,z-.8-start,top,plaster);
      block(x,2.21,z,.19,top-2.21,1.6,plaster);
      block(x,2.09,z,.25,.12,1.82,oak);
      for(const t of [-1,1]) block(x,0,z+t*.77,.24,2.09,.09,oak);
      start=z+.8;
    }
    piece(x,(start+edge)/2,.19,edge-start,top,plaster);
  }
  function trestle(x,z,w,d,y) {
    for(const t of [-1,1]) block(x+t*w*.38,0,z,.11,y-.08,d*.84,oak);
    block(x,y-.08,z,w,.08,d,pine);
    solid(x,z,w,d);
  }
  surface(0);
  for(const s of [-1,1]) {
    const variant=i+(s+1)/2, dye=dyes[variant%7];
    partition(1.94*s,[2.25]);
    partition(13.54*s,[-2.2,2.2]);
    piece((W/2-.32+13.64)*s/2,0,W/2-.32-13.64,.16,top,plaster);
    for(const u of [4,8,11.9,16,20]) block(s*u,top-.21,0,.18,.21,D-.6,oak);

    // Whitewashed masonry with a stepped shoulder, ash door and iron hob.
    const stove=11*s;
    piece(stove,0,2.1,1.56,1.02,plaster);
    block(stove,1.02,-.29,1.83,1.03,.98,0xcabd99);
    block(stove,2.05,-.29,2.01,.12,1.12,plaster);
    block(stove,2.17,0,.8,top-2.17,.71,plaster);
    register(p(stove,1,.4),1.7,()=>{
      block(stove,.24,.801,.57,.43,.07,iron);
      block(stove,.53,.85,.29,.04,.05,pine);
      // A poker and ash shovel hang against the masonry, beside the fire.
      block(stove-.7,.81,.8,.46,.066,.09,oak);
      for(const d of [-.82,-.59]){
        block(stove+d,.24,.856,.032,.59,.034,iron);
        block(stove+d,.79,.87,.058,.14,.058,pine);
      }
      block(stove-.82,.13,.856,.16,.18,.036,iron);
      block(stove,1.02,.48,1.66,.035,.54,iron);
      ring(...p(stove+.39*s,1.055,.49),.14,.26,.2,0x544738,8);
      ring(...p(stove+.39*s,1.315,.49),.21,.07,.08,iron,8);
    });

    // Long benches, a woven table runner and the remains of a meal.
    const x=s*(6.7+.42*(variant%3)),z=4.92;
    trestle(x,z,3.22,1.09,.81);
    for(const t of [-1,1]) trestle(x,z+t*.96,2.93,.38,.46);
    register(p(x,.9,z),1.9,()=>{
      patch(x,.813,z,.88,1.09,linen);
      // Plate, rye loaf, cut slices and eating spoons sit on the actual top.
      for(const t of [-1,1]){
        block(x+t*.62,.81,z+t*.12,.048,.024,.29,oak);
        ring(...p(x+t*.62,.81,z+t*.28),.052,.032,.061,pine,7);
      }
      for(const t of [-1,1]) patch(x,.816,z+.45*t,.88,.048,dye);
      ring(...p(x,.825,z),.22,.09,.18,0xb87d41,9);
      ring(...p(x,.915,z),.18,.05,.092,0x965729,9);
      block(x,.816,z,.49,.009,.5,pine);
      for(const t of [-1,1]) {
        ring(...p(x+t*.89,.81,z+t*.15),.088,.112,.17,t===1?dye:0xb68a63,8);
        ring(...p(x+t*.89,.923,z+t*.15),.148,.004,.148,0x735035,8);
      }
    });

    // A rear work table beside open shelves. The timber holdings keep
    // ledgers here, the dairying households pans and the others crocks.
    const a=5.8*s;
    trestle(a,-6.61,3.3,1.02,.84);
    trestle(a,-5.53,.58,.4,.45);
    register(p(a,.9,-6.61),1.4,()=>{
      if(s<0||i===2||i===3) {
        for(const t of [-1,1]) block(a+t*.192,.84,-6.6,.38,.036,.49,linen);
        block(a+.86,.84,-6.42,.42,.09,.54,dye);
        ring(...p(a-.62,.84,-6.82),.08,.14,.058,iron,6);
      } else {
        const milk=i===4;
        for(let j=-1;j<=1;j++) {
          const u=a+j*.84;
          ring(...p(u,.84,-6.6),milk?.22:.14,milk?.16:.33,milk?.33:.21,milk?0x817d71:0xa96443,8);
          ring(...p(u,milk?1:1.17,-6.6),milk?.31:.21,milk?.005:.14,milk?.31:.13,milk?linen:oak,8);
        }
      }
    });
    const b=s*9.65;
    solid(b,-7.42,2.3,.58);
    for(const t of [-1,1]) block(b+t*1.1,0,-7.42,.1,1.98,.58,oak);
    for(const y of [.14,.78,1.32,1.91]) block(b,y,-7.42,2.12,.08,.56,pine);
    register(p(b,1.3,-7.42),1.5,()=>{
      for(let j=0;j<3;j++) {
        block(b-.51,.86+j*.1,-7.42,.87,.1,.48,j===1?dye:linen);
        ring(...p(b-.66+j*.66,1.4,-7.42),.13,.31,.17,j===1?dye:0xb08052,7);
      }
    });

    for(const t of [-1,1]) {
      const cover=t===1?dye:dyes[(variant+3)%7];
      if(s<0&&t>0){
        // Estate accounts, locked cash chest, visiting tenants' bench.
        const large=i===0||i===6,desk=large?3.36:2.42;
        trestle(-17.85,4.84,desk,1.16,.81);
        trestle(-17.85,5.93,.54,.46,.48);
        trestle(-17.85,3.52,desk-.31,.36,.46);
        for(const k of [-1,1])block(-17.85+.24*k,.81,4.8,.47,.054,.67,linen);
        ring(...p(-17.14,.81,4.59),.08,.14,.063,iron,7);
        piece(-20.4,1.11,1.95,.98,.86,oak);
        for(const k of [-1,1])block(-20.4+k*.7,.86,1.11,.09,.025,.98,iron);
        block(-20.4,.68,1.62,.18,.26,.053,iron);
        register(p(-17.85,.94,4.84),2,()=>{
          const cover=dyes[i];
          // Daily wage book, ink, ruling edge and folded pay packets.
          block(-17.85,.865,4.8,.022,.004,.66,oak);
          for(const k of [-1,1])for(let row=0;row<8;row++)
            patch(-17.85+.24*k,.866,4.56+row*.068,.36,.008,cover);
          block(-18.67,.81,4.73,.44,.13,.54,cover);
          block(-18.67,.94,4.73,.32,.022,.21,linen);
          block(-17.82,.81,5.27,1.24,.024,.07,pine);
          ring(...p(-17.14,.95,4.59),.032,.22,.012,oak,5);
          for(const k of [-1,1]){
            block(-20.4+k*.29,.86,1.1,.42,.06,.32,linen);
            block(-20.4+k*.29,.92,1.1,.028,.008,.32,oak);
          }
        });
        if(large){
          piece(-20,7.53,3.42,.68,1.58,oak);
          register(p(-20,.89,7.14),2.2,()=>{
            for(let row=0;row<3;row++)for(let j=0;j<6;j++){
              const u=-21.35+j*.54;
              block(u,.18+row*.46,7.17,.5,.412,.07,pine);
              block(u,.36+row*.46,7.12,.21,.086,.035,linen);
            }
          });
        }
        continue;
      }
      if(s>0&&t>0){
        // Keep wool, cooperage supplies, milk vessels and seed samples
        // out of the servants' dormitory. Timber farms lay up saw stock.
        for(const k of [-1,1]){
          const u=18.22+k*1.85;
          piece(u,6.6,3.15,1.68,.19,oak);
          if(i===1){
            for(let j=0;j<3;j++){
              block(u,.19+j*.43,6.6,2.96,.43,1.56,linen);
              for(const r of [-1,1])block(u+r*.93,.19+j*.43,6.6,.08,.44,1.58,oak);
            }
          }else if(i===2||i===5){
            for(let j=0;j<8;j++)block(u,.19+j*.131,6.6,2.95-j*.042,.131,1.52,j%2?pine:oak);
          }else for(let j=-1;j<=1;j++){
            const v=u+j*.93;
            if(i===4){
              ring(...p(v,.19,6.6),.36,.74,.26,0x85847b,8);
              ring(...p(v,.93,6.6),.29,.066,.14,iron,8);
            }else if(i===3){
              ring(...p(v,.19,6.6),.36,.85,.39,pine,10);
              for(const h of [.33,.84])ring(...p(v,h,6.6),.402,.07,.403,iron,10);
            }else{
              ring(...p(v,.19,6.6),.37,.71,.4,linen,8);
              ring(...p(v,.9,6.6),.4,.19,.1,linen,8);
            }
          }
        }
        continue;
      }
      const beds=s<0?1:3;
      for(let j=0;j<beds;j++) {
        const u=s*(20.93-j*2.51),v=t*6.78,w=beds===1?1.53:1;
        piece(u,v,w,2.08,.41,oak);
        block(u,.41,v,w-.06,.17,2.03,linen);
        block(u,.41,v+t*1.02,w,.54,.09,pine);
        register(p(u,.6,v),1.4,()=>{
          block(u,.58,v+t*.69,w-.17,.145,.39,linen);
          block(u,.58,v-t*.29,w,.085,1.47,cover);
          for(const k of [0,.12]) patch(u,.668,v-t*(.74+k),w,.052,linen);
        });
      }
      const c=s*(t===1?16.2:20.7);
      piece(c,t*.64,1.59,.87,.64,cover);
      register(p(c,1,t*.64),1.6,()=>{
        // A basin, ewer and folded washing linen share the box lid.
        const u=c+s*.34,v=t*.64;
        ring(...p(u,.735,v),.185,.155,.295,0xb68a63,9);
        ring(...p(u,.89,v),.25,.004,.25,0x8da098,9);
        ring(...p(c-s*.15,.735,v),.11,.225,.158,cover,8);
        ring(...p(c-s*.15,.96,v),.158,.13,.079,cover,8);
        for(let j=0;j<3;j++)block(c-s*.53,.735+.057*j,v,.35,.057,.58,linen);
      });
      block(c,.64,t*.64,1.66,.095,.92,oak);
      block(c,.5,t*1.09,.13,.22,.04,iron);
      patch(s*17.85,.013,t*3.2,3.9,1.5,cover);
      for(const k of [-1,1]) patch(s*17.85+k*1.66,.016,t*3.2,.095,1.5,0xc4a67d);
    }
    trestle(1.39*s,5.94,.58,2.3,.46);
    // Peg rail above the entry bench, fixed into the partition. Keep
    // hanging clothes within the bench footprint and off the door jamb.
    register(p(1.6*s,1.42,5.94),1.76,()=>{
      block(1.8*s,1.69,5.94,.1,.16,2.3,oak);
      for(let j=-2;j<=2;j++){
        const v=5.94+.46*j;
        block(1.67*s,1.75,v,.24,.05,.048,pine);
        if((variant+j)%2)continue;
        const l=.76+.13*((variant+j+2)%3);
        block(1.63*s,1.76-l,v,.085,l,.35,j===0?linen:dye);
        block(1.57*s,1.76-l+.06,v,.04,.04,.35,oak);
      }
      for(const j of [-1,1]){
        block(1.39*s,.46,5.39+.115*j,.34,.11,.102,oak);
        block(1.48*s,.57,5.39+.115*j,.14,.26,.102,0x503928);
      }
    });
  }
}
