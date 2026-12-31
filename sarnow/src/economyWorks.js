import {rooms} from './workingRooms.js';
import {furnish} from './roomFittings.js';
import {worksBuildings,worksEquipment,officeFit,officeLevels} from './economyWorksPlan.js';
import {terrain} from './estate.js';
import {frame} from './buildings.js';
import {quad,ring,surface,tint,tri} from './mesh.js';
import {register} from './exteriorDetail.js';
import {inscription} from './lettering.js';

const lime=0xe4d7b9,brick=0xa45d44,stone=0x928678,iron=0x3e3b33,oak=0x64432e,pine=0xa47850,slate=0x505655;
const signs={records:'ARCHIWUM',spirit:'GORZELNIA',butter:'MAŚLARNIA',forester:'LEŚNICZÓWKA'};
// Plinths follow the slope even where the higher wall backs into the bank.
function datum([x,z,w,d,a]){
  const s=Math.sin(a),c=Math.cos(a);
  const levels=[terrain(x,z)];
  for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
    levels.push(terrain(x+u*c-v*s,z+u*s+v*c));
  return [Math.min(...levels)-.5,Math.max(...levels)+.12];
}
function building({kind,lot}){
  if(kind==='office')return countingHouse(lot);
  const [x,z,w,d,a]=lot,[low,y]=datum(lot);
  const {p,block,roof,bay}=frame(x,y,z,a);
  const spirit=kind==='spirit',plant=spirit||kind==='boiler';
  const quarters=kind==='quarters'||kind==='tenement',stable=['feed','coach','cask','moulding'].includes(kind);
  const timber=stable||['bunkhouse','guard','fisher'].includes(kind);
  const masonry=plant||kind==='tenement',H=spirit?6.2:plant?4.5:stable?3.6:3.16;
  const D=d/2,W=w/2,colour=masonry?brick:timber?0x926949:lime;
  const cover=plant?slate:masonry||kind==='butter'?0x944e38:0x675446;
  surface(51);block(0,low-y,0,w+.21,y-low+.14,d+.21,stone);
  surface(timber?52:masonry?0:50,Math.min(127,Math.max(0,Math.round((y+12)*2))));
  const units=rooms.filter(r=>r.lot===lot);
  block(0,.14,-D+.14,w,H-.14,.28,colour);
  for(const side of [-1,1])block(side*(W-.14),.14,0,.28,H-.14,d-.56,colour);
  for(const r of units){
    const {centre,door,width,height}=r;
    const u=centre+door,l=u-width/2,b=u+width/2;
    const left=centre===units[0].centre?-W:centre-r.W;
    const right=r===units.at(-1)?W:centre+r.W;
    if(r!==units[0])block(left,.14,0,.16,H-.14,d-.56,0xcab998);
    block((left+l)/2,.14,D-.14,l-left,H-.14,.28,colour);
    block((b+right)/2,.14,D-.14,right-b,H-.14,.28,colour);
    block(u,.14+height,D-.14,width,H-height-.14,.28,colour);
    surface(0);
    for(const edge of [l,b])block(edge,.14,D-.14,.095,height,.41,oak);
    block(u,.14+height,D-.14,width+.31,.13,.43,oak);
    const grade=terrain(...r.point(door,D+r.run))-y;
    const count=Math.max(2,Math.ceil((.14-grade)/.19));
    for(let i=0;i<count;i++){
      const t=r.run/count;
      block(u,grade-.36,D+t*(i+.5),width+.35,.36+(.14-grade)*(1-i/count),t+.002,stone);
    }
    furnish(r,p,block,H);
    surface(timber?52:masonry?0:50,Math.min(127,Math.max(0,Math.round((y+12)*2))));
  }
  surface(52);block(0,H-.23,0,w+.32,.21,d+.32,oak);
  const rise=Math.min(4,d*.4);
  roof(0,H,0,w+1.22,d+1.25,rise,w-d*(timber?.23:.77),.14,cover,false,42);
  if(!stable&&!plant)for(const u of quarters?[-6.2,6.2]:[W*.5]){
    surface(0);block(u,H+rise-.92,0,.62,1.71,.75,brick);
    block(u,H+rise+.79,0,.79,.15,.9,stone);
  }
  // Use a common plane for the masonry reveals. Small glazing bars and
  // the recessed woodwork are collected in the existing nearby cells.
  function window(u,side,h=1,height=1.28,width=1.06){
    const at=(b,c,v)=>p(u+b,h+c,side*(D+v));
    const flat=(l,b,r,t,v,col)=>quad(at(l,b,v),at(r,b,v),at(r,t,v),at(l,t,v),col);
    const r=width/2;
    surface(0);
    const pane=(l,b,r,t,v,col)=>quad(at(r,b,v),at(l,b,v),at(l,t,v),at(r,t,v),col);
    pane(-r-.07,-.07,r+.07,height+.07,-.29,oak);
    pane(-r,0,r,height,-.30,0xb4c5bd);
    pane(-.03,0,.03,height,-.31,oak);
    pane(-r,height*.56,r,height*.56+.05,-.315,oak);
    flat(-r-.11,-.1,r+.11,height+.1,.021,timber?oak:lime);
    flat(-r,0,r,height,.041,0x314347);
    flat(-.033,0,.033,height,.06,plant?iron:lime);
    flat(-r,.59*height,r,.59*height+.049,.065,plant?iron:lime);
    register(at(0,.6,0),2,()=>{
      surface(0);
      for(const j of [-.5,.5])flat(r*j,0,r*j+.028,height,.07,plant?iron:lime);
      for(let j=1;j<4;j++)flat(-r,j*height/4,r,j*height/4+.023,.08,plant?iron:lime);
      block(u,h-.14,side*(D+.11),width+.36,.12,.29,stone);
    });
  }
  if(quarters){
    for(const u of [-9.3,-3.1,3.1,9.3]){
      const s=Math.sign(Math.sin(u*.5));
      window(u-s*1.22,1);window(u,-1);
      block(u+s*1.24,2.54,D+.26,1.75,.12,.68,oak);
    }
  }else{

    const n=Math.max(1,Math.floor((w-3)/6));
    for(const side of [-1,1]){
      if(side<0)window(0,side);
      for(let i=1;i<=n;i++)for(const s of [-1,1]){
        const u=s*(W-1.51)*i/n;
        window(u,side,stable?1.9:1.03,stable?.69:plant?2.3:1.35,plant?1.56:1.12);
        if(spirit)window(u,side,4.1,1.16,1.56);
      }
    }
  }
  if(plant){
    // Keep brick piers on the axes between bays so that the wide
    // delivery opening stays clear on both boiler and still houses.
    for(const side of [-1,1])for(const s of [-1,1]){
      block(s*(W-.23),.08,side*D,.42,H-.21,.35,0x8b4d38);
      if(spirit)for(const j of [1.5,2.5,3.5])
        block(s*(W-1.51)*j/4,.08,side*D,.42,H-.21,.35,0x8b4d38);
    }
    block(0,H-.54,0,w+.44,.14,d+.48,stone);
    if(spirit){
      block(0,H+rise-.52,0,14,1.45,1.73,oak);
      block(0,H+rise+.93,0,14.6,.21,2.23,slate);
      for(let s of [-1,1])for(let j=0;j<4;j++)block(0,H+rise+.14+j*.19,s*.89,13.8,.075,.15,pine);
    }
  }
  if(signs[kind]){
    const h=spirit?3.47:2.6;
    block(0,h-.09,D+.21,3.2,.51,.08,0x32483d);
    inscription(signs[kind],(u,v)=>p(u*.031,h+v*.031,D+.263),0xf6e6ba,95,true);
  }
  register(p(0,H*.5,0),Math.hypot(W,D,H),()=>{
    surface(0);
    for(const s of [-1,1]){
      if(plant)for(let j=0;j<8;j++)block(s*(W-.24),.24+j*(H-.48)/8,D,.54,(H-.48)/8-.036,.17,0xb86e55);
      if(timber)for(let j=0;j<14;j++)block(s*W,.23+j*(H-.2)/14,0,.042,.026,d,tint(oak,1.1));
      block(s*W,1.85,0,.051,.58,.68,oak);
      for(let j=0;j<4;j++)block(s*(W+.04),1.89+j*.126,0,.08,.042,.71,pine);
    }
  });
  surface(0);
}
function equipment({kind,lot}){
  const [x,z,w,d,a]=lot,[low,y]=datum(lot),{p,block,roof}=frame(x,y,z,a);
  const post=(u,v,h,r=.12)=>block(u,low-y,v,r,h+y-low,r,oak);
  const drum=(u,h,v,r,H,top,c,n=10)=>ring(...p(u,h,v),r,H,top,c,n);
  const base=(h,c)=>block(0,low-y,0,w,h+y-low,d,c);
  const close=make=>register(p(0,1,0),Math.hypot(w/2,d/2,3),make);
  const barrel=(u,v,h=0)=>{
    drum(u,h,v,.35,.51,.414,pine);drum(u,h+.51,v,.414,.51,.35,pine);
    for(const b of [.12,.81])drum(u,h+b,v,.387,.065,.387,iron);
  };
  const cover=H=>{
    for(const u of [-1,1])for(const v of [-1,1])post(u*(w/2-.12),v*(d/2-.12),H);
    roof(0,H,0,w+.83,d+.85,1.1,w-.4,.13,oak,false,42);
  };
  surface(0);
  switch(kind){
    case 'allotments':case 'nursery':{
      const trees=kind==='nursery';
      // Sample the corners rather than lifting the kitchen plots onto
      // a common platform. Leave an earth path between each family's beds.
      const on=(u,v,h=0)=>{
        const [X,,Z]=p(u,0,v);return [X,terrain(X,Z)+.073+h,Z];
      };
      for(let i=0;i<12;i++){
        const u=w*((i+.5)/12-.5),r=w/31;
        for(const v of [-4,-2,0,2]){
          const l=on(u-r,v),b=on(u+r,v),c=on(u+r,v+2),e=on(u-r,v+2);
          quad(l,e,c,b,0x70543d);
          const H=trees?.74:.28;
          const tip=pt=>[pt[0]+r,pt[1]+H,pt[2]];
          if(trees)tri(l,tip(l),b,0x385638);
          else if(i%4!==2)quad(l,e,tip(e),tip(l),i%3?0x6b763f:0x57683e);
        }
      }
      close(()=>{
        for(let i=0;i<12;i++)for(let j=-4;j<4;j++){
          const u=w*((i+.5)/12-.5),[X,h,Z]=on(u,j+.42);
          if(trees)ring(X,h,Z,.35,.65+.16*Math.cos(i+j),.018,0x395030,5);
          else if(i%4!==2)ring(X,h,Z,.14,.25,.31,0x687641,5);
        }
      });
      break;
    }
    case 'scale':
      base(.19,stone);cover(3.16);
      block(-.44,.2,0,2.4,.15,1.75,oak);
      block(.97,.2,0,.21,1.62,.19,iron);block(.98,1.73,0,1.83,.084,.1,iron);
      block(1.62,1.63,0,.21,.28,.28,iron);
      close(()=>{for(let i=0;i<5;i++)drum(-1.3+i*.38,.36,.44,.135,.31-i*.034,.1,iron);});
      break;
    case 'well':
      drum(0,low-y,0,.89,y-low+.79,.9,stone);
      drum(0,.79,0,.71,.014,.71,0x211e18);
      for(const u of [-.78,.78])post(u,0,2.5);
      block(0,1.62,0,1.89,.14,.15,oak);
      block(.93,1.34,0,.06,.31,.06,iron);
      roof(0,2.43,0,2.37,2,.83,2.24,.13,oak,false,42);break;
    case 'wood':case 'cordwood':
      base(.85,0x755036);
      for(let i=0;i<5;i++)block(0,.83+i*.14,0,w-i*.21,.137,d-i*.19,i%2?pine:oak);
      close(()=>{
        for(let u=-w/2+.17;u<w/2;u+=.32)
          for(let j=0;j<3;j++)block(u,.04+j*.26,d/2,.28,.225,.06,tint(pine,1+.17*Math.sin(u*7+j)));
      });break;
    case 'laundry':
      for(const u of [-3.45,3.45])post(u,0,1.98);
      block(0,1.91,0,w,.024,.02,oak);
      for(let j=0;j<6;j++)block(-2.7+j*1.02,.69+j%3*.18,0,.86,1.24-j%3*.18,.045,j===3?0x918886:lime);
      break;
    case 'stack':
      base(3.19,brick);
      drum(0,3.18,0,1.7,17.4,.83,brick,12);
      for(const h of [3.21,7,11,15,19,20.4]){
        const r=1.93-h*.05;drum(0,h,0,r,.15,r,h>20?stone:iron);
      }
      drum(0,20.58,0,.72,.01,.72,0x2a211c);break;
    case 'cooler':
      base(.47,stone);drum(0,.47,0,1.9,3.44,1.86,oak);
      for(const h of [.84,2.1,3.59])drum(0,h,0,1.94,.12,1.94,iron);
      drum(0,3.91,0,1.74,.016,1.74,0x48575a);
      block(4,3.81,0,5,.17,.17,iron);break;
    case 'wash':
      base(.83,stone);block(0,.827,0,w-.45,.02,d-.45,0x4a574a);
      block(0,.86,0,.24,.19,d,pine);block(3,.67,-1.4,.23,1.33,.24,iron);
      block(3,1.87,-1,.2,.14,1,iron);break;
    case 'clamp':
      base(.29,0x6b4c2f);
      for(let j=0;j<6;j++)block(0,.29+j*.22,0,w-.65*j,.23,d-.72*j,j%2?0x8c6947:0x87623e);
      for(const v of [-3,0,3])block(0,1.47,v,.37,.7,.38,oak);break;
    case 'barrels':
      base(.07,oak);
      for(const v of [-.44,.44])for(let j=0;j<5;j++)barrel(-1.78+j*.89,v,.07);
      break;
    case 'kiln':
      base(1.32,brick);
      for(let j=0;j<7;j++)block(0,1.32+j*.27,0,w-j*.73,.28,d-j*.64,tint(brick,.9-.06*j));
      for(let j=-2;j<=2;j++){
        block(1.73*j,0,-d/2,.75,.82,.11,0x251b16);
        block(1.73*j,.82,-d/2,.98,.13,.19,0x57382b);
      }
      close(()=>{
        for(let j=0;j<7;j++)for(let i=0;i<19;i++)
          block((i-9)*.5+.11*(j%2),j*.16+.04,d/2,.485,.147,.044,tint(brick,.82+.21*Math.sin(i*7+j)));
      });break;
    case 'bricks':
      base(.48,brick);
      for(let j=0;j<5;j++)block(0,.48+j*.15,0,w-.22*j,.13,d-.24*j,tint(brick,1.13-j*.05));break;
    case 'press':
      base(.15,stone);cover(3.13);
      for(const u of [-1.08,1.08])block(u,.15,0,.29,2.54,.43,oak);
      block(0,2.51,0,2.8,.28,.39,oak);block(0,.42,0,2.6,.17,1.05,pine);
      drum(0,.59,0,.67,.86,.67,pine);
      for(const h of [.71,1.28])drum(0,h,0,.7,.066,.7,iron);
      drum(0,1.45,0,.13,1.46,.13,iron);
      block(0,2.91,0,2.72,.093,.11,oak);
      barrel(1.85,.58,.15);
      close(()=>{for(let i=0;i<12;i++)drum(0,1.5+i*.082,0,.16,.027,.16,stone);});break;
    case 'cheese':case 'dryer':
      base(.36,kind==='dryer'?brick:stone);cover(2.54);
      for(let j=0;j<3;j++){
        block(0,.48+j*.51,0,w,.08,d*.82,oak);
        const cheese=kind==='cheese';
        for(let i=-2;i<=2;i++)drum(i*w/5,.56+j*.51,.14,cheese?.22:.35,cheese?.16:.09,cheese?.22:.41,cheese?0xe5bc6b:0xba6831,7);
      }
      if(kind==='dryer')block(w*.36,.24,0,.41,3.81,.41,brick);break;
    case 'charcoal':
      drum(0,low-y,0,4,y-low+.86,3.84,0x413b33);
      drum(0,.86,0,3.84,1.47,1.69,0x37332b);
      drum(0,2.33,0,1.69,.32,.58,0x50483a);
      for(let j=0;j<12;j++){
        const t=j*Math.PI/6;post(Math.cos(t)*3.84,Math.sin(t)*3.84,1.47);
      }
      break;
    case 'nets':
      for(const u of [-2.6,0,2.6])post(u,0,2.42);
      for(let j=0;j<7;j++)block(0,.45+j*.31,0,5.22,.032,.044,oak);
      for(let j=-9;j<=9;j++)block(j*.26,.45,0,.029,1.86,.028,0x554a36);
      close(()=>{
        for(let i=-18;i<18;i++)for(const s of [-1,1]){
          const u=i*.128;
          quad(p(u,.47,.01),p(u+.014,.47,.01),p(u+s*.24+.014,2.31,.01),p(u+s*.24,2.31,.01),0x5f5543);
        }
      });break;
    case 'fishbox':
      base(.66,oak);
      for(let i=-6;i<=6;i++)block(i*.193,.67,0,.14,.05,d,pine);break;
    case 'sled':
      for(const s of [-1,1]){
        block(s*.55,low-y,0,.12,y-low+.18,2.77,oak);
        block(s*.55,.14,1.39,.125,.36,.14,iron);
      }
      for(let i=-3;i<=3;i++)block(0,.18,i*.36,1.41,.098,.31,pine);
      block(.33,.29,0,.1,.088,2.81,oak);block(.33,.3,1.3,.52,.16,.09,iron);break;
  }
  surface(0);
}
export function buildEconomyWorks(){
  for(const item of worksBuildings)building(item);
  for(const item of worksEquipment)equipment(item);
}

// Three offices under the existing slate hip. Keep the substantial joinery
// in the common mesh. Fine fittings are made only near their own window bay.
function countingHouse([x,z,w,d,a]){
  const {floor,low,grade}=officeLevels(terrain);
  const {block:B,p,roof}=frame(x,floor,z,a);
  const wash=0xe6cfaa,green=0x435849,paper=0xeee1bf,brass=0xbb904d,
    dark=0x422f26,red=0x873f32,cream=0xeae0c7;
  const round=(u,h,v,r,t,R,col)=>ring(...p(u,h,v),r,t,R,col,8);
  function board(u,h,v,label,width,side=1){
    B(u,h,v,width,.36,.065,green);
    inscription(label,(i,j)=>p(u+side*i*.021,h+.083+j*.021,v+side*.037),paper,(width-.13)/.021,true);
  }
  surface(51);
  B(0,low-floor,0,w+.22,floor-low-.01,d+.22,stone);
  surface(52);
  B(0,-.012,0,w,.012,d,0x99714d);
  surface(0);
  B(0,4.04,0,w+.34,.27,d+.34,cream);
  roof(0,4.31,0,w+1.22,d+1.25,4,w-d*.77,.14,slate,false,42);
  surface(0);
  for(const side of [-1,1]){
    B(side*9.35,5.46,0,.67,3.54,.73,brick);
    B(side*9.35,9,0,.83,.15,.9,stone);
    B(side*11.28,0,0,.44,4.04,11,wash);
    B(side*11,0,0,.12,.91,10.18,oak);
    B(side*11,.91,0,.17,.07,10.18,dark);
    const v=side*5.28;
    let last=-11.06;
    for(let j=-3;j<=3;j++){
      const u=j*3.3,door=j===0&&side===1,r=door?.98:.67;
      B((last+u-r)/2,0,v,u-r-last,4.04,.44,wash);
      last=u+r;
      const top=door?2.67:3.08;
      B(u,top,v,2*r,4.04-top,.44,wash);
      if(door){
        for(const s of [-1,1]){
          B(.954*s,0,v,.088,2.67,.51,dark);
          B(1.13*s,0,5.58,.26,2.93,.21,cream);
        }
        B(0,2.62,v,1.96,.05,.51,dark);
        B(0,2.78,5.6,2.78,.16,.32,cream);
        continue;
      }
      B(u,0,v,1.34,.99,.44,wash);
      B(u,.93,v,1.58,.085,.77,stone);
      const sill=side===1&&j===2?1.68:1;
      B(u,sill,v,1.34,3.08-sill,.048,0x40565b);
      B(u,sill,v-side*.029,1.34,3.08-sill,.007,side>0?0xb4c7c7:0x9baeb6);
      for(const off of [-.63,0,.63])B(u+off,off===0?sill:1,v,.08,3.08-(off===0?sill:1),.14,cream);
      for(const h of [1,1.68,2.37,3])B(u,h,v,1.34,.074,.15,cream);
      B(u,3.1,side*5.56,1.68,.1,.22,cream);
      register(p(u,2,v),2,()=>{
        surface(0);
        for(const s of [-1,1]) {
          B(u+s*.74,.99,side*5.54,.13,2.11,.11,cream);
          B(u+s*.31,sill,v,.026,3.06-sill,.11,cream);
        }
        B(u,2.03,v-side*.086,.035,.16,.04,brass);
      });
    }
    B((last+11.06)/2,0,v,11.06-last,4.04,.44,wash);
    const q=4.85*side;
    B(q,3.89,0,.44,.15,10.12,0xd6c6a9);
    B(0,3.89,side*4.98,22.1,.15,.16,0xd6c6a9);
    for(const s of [-1,1]){
      const span=side>0?10.04:11.05,mid=s*(11.05-span/2);
      B(mid,0,side*5.035,span,.18,.08,dark);
      B(mid,.86,side*5.023,span,.052,.086,oak);
    }
    // Alternating narrow boards on the public face of the partitions.
    register(p(q,1,0),5.6,()=>{
      surface(0);
      for(const s of [-1,1])for(let j=0;j<15;j++)
        B(q-side*.138,.08,s*(1.08+j*.27),.024,.78,.255,j%3?0x855b3c:0x805638);
    });
    for(const s of [-1,1]){
      B(q,0,2.99*s,.21,4.04,4.14,cream);
      B(q,0,2.99*s,.26,.9,4.14,0x886042);
      B(q,.9,2.99*s,.31,.08,4.14,dark);
      B(q,0,.89*s,.32,2.55,.095,oak);
    }
    B(q,2.55,0,.21,1.49,1.84,cream);
    B(q,2.46,0,.32,.13,2,oak);
  }
  // Milk-glass pendants over the counter and the two worktables.
  for(const u of [-8.16,1.1,8.94]){
    const v=u===1.1?-1.4:2.42;
    round(u,3.93,v,.12,.11,.19,brass);
    round(u,2.88,v,.016,1.05,.016,iron);
    round(u,2.78,v,.14,.10,.05,brass);
    round(u,2.58,v,.32,.20,.12,cream);
    round(u,2.55,v,.33,.03,.33,brass);
    round(u,2.43,v,.07,.12,.12,paper);
  }
  // A framed notice of the week's work beside the public benches.
  B(-4.69,1.23,3.16,.12,1.13,1.94,dark);
  B(-4.62,1.29,3.16,.04,1.01,1.82,green);
  for(let j=0;j<3;j++){
    const v=2.62+j*.54,h=1.43+j*.062;
    B(-4.59,h,v,.025,.61,.42,paper);
    B(-4.57,h+.56,v,.02,.031,.031,red);
    register(p(-4.57,h,v),1,()=>{
      for(let i=0;i<7;i++)B(-4.574,h+.09+i*.062,v,.012,.009,.28-.023*(i%3),oak);
    });
  }
  // The pay window has a shelf on either side of the reveal.
  B(6.6,.91,5.57,2,.105,1.29,oak);
  for(let i=-3;i<=3;i++)B(6.6+i*.172,1.68,5.43,.027,1.39,.027,iron);
  board(6.6,3.3,5.55,'KASA',1.35);
  board(0,3,5.57,'KANCELARYA',2.98);
  B(0,3.59,6.48,5.3,.28,2.66,cream);
  B(0,3.87,6.48,5.52,.11,2.82,slate);
  const n=Math.max(1,Math.ceil((floor-grade)/.18));
  for(let i=0;i<n;i++){
    const top=(grade-floor)*i/n;
    B(0,low-floor,5.85+(i+.5)*1.65/n,3.1,top+floor-low,1.65/n,stone);
  }
  B(0,low-floor,5.68,3.1,floor-low,.36,stone);
  for(const [kind,u,v,W,D] of officeFit){
    if(kind==='post'){
      B(u,low-floor,v,W,floor-low+.34,D,stone);
      B(u,.34,v,.39,3.02,.39,cream);
      B(u,3.36,v,.56,.23,.56,cream);
      continue;
    }
    B(u,.003,v,W+.05,.004,D+.05,0x715137);
    if(kind==='stove'){
      B(u,0,v,1.11,.13,1.18,stone);
      B(u,.13,v,W,2.38,D,0x697c62);
      for(const h of [.2,.95,2.43,2.56])B(u,h,v,1,.087,1.11,0x465841);
      B(u,.32,v+.53,.48,.49,.07,iron);
      round(u,2.64,v,.16,1.4,.16,iron);
      B(u-Math.sign(u)*.48,4.31,v,.99,.44,.51,brick);
      register(p(u,1.3,v),2,()=>{
        for(let j=0;j<8;j++)for(let k=-1;k<=1;k++)
          B(u+k*.3,.30+j*.26,v+.523,.283,.247,.025,(j+k)%2?0x829274:0x798d70);
        B(u+.17,.54,v+.59,.22,.044,.058,brass);
      });
      continue;
    }
    if(kind==='safe'){
      B(u,0,v,W,1.62,D,iron);
      B(u,.11,v+.59,1,1.38,.07,0x535754);
      round(u,1.62,v,.13,.09,.11,brass);
      for(const h of [.3,1.18])B(u-.48,h,v+.65,.09,.21,.07,iron);
      B(u+.27,.72,v+.66,.07,.3,.09,brass);
      continue;
    }
    if(kind==='files'||kind==='plans'){
      B(u,0,v,W,kind==='files'?2.24:1.02,D,dark);
      if(kind==='plans'){
        for(let j=0;j<6;j++){
          B(u,.08+j*.15,v+.52,W-.13,.132,.07,oak);
          for(const s of [-1,1])B(u+s,.13+j*.15,v+.57,.22,.04,.045,brass);
        }
        for(let i=0;i<4;i++)round(u+1.34+i*.13,1.02,v,.06,.55+i*.067,.06,paper);
      }else for(let j=0;j<5;j++){
        B(u,.07+j*.43,v+.39,W,.05,.12,pine);
        for(let i=0;i<11;i++){
          const a=u+W*(i-5)/12,b=.12+j*.43;
          B(a,b,v+.4,W/13,.29+.03*((i+j)%3),.1,[green,oak,red,dark][(i+j*3)%4]);
          register(p(a,b,v),1,()=>B(a,b+.2,v+.454,.091,.048,.015,paper));
        }
      }
      continue;
    }
    const seat=kind==='chair'||kind==='bench',h=seat?.47:kind==='counter'?1.04:.82;
    for(const i of [-1,1])for(const j of [-1,1])
      B(u+i*(W/2-.079),0,v+j*(D/2-.08),.085,h-.06,.085,oak);
    B(u,h-.075,v,W,.075,D,kind==='chart'?pine:oak);
    if(seat){
      if(kind==='bench')B(u+Math.sign(u)*.23,.46,v,.067,.42,D,oak);
      else B(u,.46,v-.22,W,.51,.065,oak);
      continue;
    }
    if(kind==='counter'){
      B(u,0,v+.26,W-.16,h-.07,.12,oak);
      for(let i=-3;i<=3;i++)B(u+i*.94,.12,v+.333,.79,.67,.045,0x805638);
    }else if(kind==='desk'){
      B(u-W*.31,.06,v,.69,.69,D-.09,oak);
      for(let j=0;j<3;j++)B(u-W*.31,.19+j*.21,v-D/2,.17,.036,.04,brass);
      B(u+.14,h,v,1.25,.009,.64,green);
    }
    if(kind==='chart'){
      B(u,h,v,2.64,.018,1.37,paper);
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
        B(u+i*.74,h+.018,v+j*.38,.69,.008,.34,[0xcbb477,0x9ba279,0xc1b187][(i+j+3)%3]);
      B(u,h+.026,v,2.61,.011,.087,0x849c9f);
      B(u+.41,h+.04,v,.058,.027,1.5,oak);
      continue;
    }
    if(kind==='till'){
      // Divided cash tray, loose coin and a packet of receipts.
      B(u,h,v,1.21,.05,.56,dark);
      for(let j=-2;j<=2;j++)B(u+j*.29,h+.05,v,.035,.075,.55,oak);
      for(const side of [-1,1])B(u,h+.05,v+side*.26,1.2,.075,.04,oak);
      for(let j=0;j<4;j++)for(const side of [-1,1])
        round(u+(j-1.5)*.29,h+.05,v+side*.1,.061,.034+.016*((j+side+1)%4),.061,j%2?brass:0xb4afa5);
      B(u-.83,h,v,.32,.13,.48,paper);
      B(u-.83,h+.13,v,.026,.006,.49,red);
      continue;
    }
    // Open daybook, inkstand and an uneven pile of bound volumes.
    B(u,h,v,.72,.055,.47,red);
    for(const s of [-1,1])B(u+s*.17,h+.055,v,.327,.031,.44,paper);
    round(u+.48,h+(kind==='desk'?.01:0),v+.09,.069,.089,.048,iron);
    for(let i=0;i<3;i++)B(u-.75+i*.027,h+i*.073,v,.41,.073,.32,[green,red,dark][i]);
    register(p(u,h,v),2,()=>{
      surface(0);
      for(const s of [-1,1])for(let j=0;j<8;j++)
        B(u+s*.17,h+.087,v-.15+j*.042,.23+.018*(j%3),.002,.008,0x96846a);
      B(u+.39,h+.012,v-.125,.28,.013,.014,dark);
      round(u+.76,h,.11+v,.13,.04,.097,brass);
      round(u+.76,h+.04,.11+v,.04,.25,.04,brass);
      round(u+.76,h+.29,.11+v,.15,.14,.08,cream);
      round(u+.76,h+.43,.11+v,.046,.15,.04,0xd3cdb0);
    });
  }
  surface(0);
}
