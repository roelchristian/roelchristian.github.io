import {worksBuildings,worksEquipment} from './economyWorksPlan.js';
import {terrain} from './estate.js';
import {frame} from './buildings.js';
import {quad,ring,surface,tint,tri} from './mesh.js';
import {register} from './exteriorDetail.js';
import {inscription} from './lettering.js';

const lime=0xe4d7b9,brick=0xa45d44,stone=0x928678,iron=0x3e3b33,oak=0x64432e,pine=0xa47850,slate=0x505655;
const signs={office:'KANCELARYA',records:'ARCHIWUM',spirit:'GORZELNIA',butter:'MAŚLARNIA',forester:'LEŚNICZÓWKA'};
// Plinths follow the slope even where the higher wall backs into the bank.
function datum([x,z,w,d,a]){
  const s=Math.sin(a),c=Math.cos(a);
  const levels=[terrain(x,z)];
  for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
    levels.push(terrain(x+u*c-v*s,z+u*s+v*c));
  return [Math.min(...levels)-.5,Math.max(...levels)+.12];
}
function building({kind,lot}){
  const [x,z,w,d,a]=lot,[low,y]=datum(lot);
  const {p,block,roof,bay}=frame(x,y,z,a);
  const office=kind==='office',spirit=kind==='spirit',plant=spirit||kind==='boiler';
  const quarters=kind==='quarters'||kind==='tenement',stable=['feed','coach','cask','moulding'].includes(kind);
  const timber=stable||['bunkhouse','guard','fisher'].includes(kind);
  const masonry=plant||kind==='tenement',H=spirit?6.2:office?4.45:plant?4.5:stable?3.6:3.16;
  const D=d/2,W=w/2,colour=masonry?brick:timber?0x926949:office?0xe6cd9e:lime;
  const cover=office||plant?slate:masonry||kind==='butter'?0x944e38:0x675446;
  surface(51);block(0,low-y,0,w+.21,y-low+.14,d+.21,stone);
  surface(timber?52:masonry?0:50,Math.min(127,Math.max(0,Math.round((y+12)*2))));
  block(0,.1,0,w,H-.1,d,colour);
  surface(52);block(0,H-.23,0,w+.32,.21,d+.32,office?lime:oak);
  const rise=Math.min(4,d*.4);
  roof(0,H,0,w+1.22,d+1.25,rise,w-d*(timber?.23:.77),.14,cover,false,42);
  if(!stable&&!plant)for(const u of quarters?[-6.2,6.2]:office?[-7,7]:[W*.5]){
    surface(0);block(u,H+rise-.92,0,.62,1.71,.75,brick);
    block(u,H+rise+.79,0,.79,.15,.9,stone);
  }
  // Use a common plane for the masonry reveals. Small glazing bars and
  // the recessed woodwork are collected in the existing nearby cells.
  function window(u,side,h=1,height=1.28,width=1.06){
    const at=(b,c,v)=>p(u+b,h+c,side*(D+v));
    const flat=(l,b,r,t,v,col)=>quad(at(l,b,v),at(r,b,v),at(r,t,v),at(l,t,v),col);
    const r=width/2;
    surface(0);flat(-r-.11,-.1,r+.11,height+.1,.021,timber?oak:lime);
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
  function entrance(u,barn=false){
    const width=barn?2.63:office?1.63:1.04,height=barn?2.84:office?2.58:2.11;
    surface(0);bay(u,.14,D,width,height,1,barn?'barn':'door');
    const [X,,Z]=p(u,0,D+.32),level=terrain(X,Z)-y;
    const n=Math.max(1,Math.ceil((.14-level)/.21));
    for(let i=0;i<n;i++){
      const bottom=level-.33,top=level+(.14-level)*(i+1)/n;
      block(u,bottom,D+.23+(n-1-i)*.26,width+.46,top-bottom,.45,stone);
    }
  }
  if(quarters){
    for(const u of [-9.3,-3.1,3.1,9.3]){
      const s=Math.sign(Math.sin(u*.5));
      entrance(u+s*1.24);window(u-s*1.22,1);window(u,-1);
      block(u+s*1.24,2.54,D+.26,1.75,.12,.68,oak);
    }
  }else{
    entrance(0,stable||plant);
    const n=Math.max(1,Math.floor((w-3)/6));
    for(const side of [-1,1]){
      if(side<0)window(0,side);
      for(let i=1;i<=n;i++)for(const s of [-1,1]){
        const u=s*(W-1.51)*i/n;
        if(stable&&side>0&&i===1&&n>1)entrance(u,true);
        else window(u,side,stable?1.9:1.03,stable?.69:plant?2.3:office?1.91:1.35,plant?1.56:1.12);
        if(spirit)window(u,side,4.1,1.16,1.56);
      }
    }
  }
  if(office){
    // A pay hatch, ledgers and the broad portico on the public front.
    block(0,3.73,D+.98,5.3,.28,2.66,lime);
    for(const s of [-1,1]){
      block(s*2.18,-1,D+1.94,.39,4.77,.39,lime);
      block(s*2.18,-1,D+1.94,.58,1.37,.58,stone);
      block(s*2.18,3.42,D+1.94,.57,.27,.57,lime);
    }
    block(6.66,.93,D+.39,2,.12,.77,oak);
    register(p(6.66,1,D),2,()=>{
      for(let j=0;j<3;j++){
        block(6.6,1+j*.071,D+.47,.51,.066,.34,j===1?oak:0x3b483a);
        block(6.6,1.01+j*.071,D+.49,.48,.044,.34,lime);
      }
    });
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
    const h=office?3.02:spirit?3.47:2.6;
    block(0,h-.09,D+.21,3.2,.51,.08,0x32483d);
    inscription(signs[kind],(u,v)=>p(u*.031,h+v*.031,D+.263),0xf6e6ba,95,true);
  }
  register(p(0,H*.5,0),Math.hypot(W,D,H),()=>{
    surface(0);
    for(const s of [-1,1]){
      if(office||plant)for(let j=0;j<8;j++)block(s*(W-.24),.24+j*(H-.48)/8,D,.54,(H-.48)/8-.036,.17,office?lime:0xb86e55);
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
