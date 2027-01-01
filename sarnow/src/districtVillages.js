// Plate I fixes the five settlements and marks a church at each.
// Individual holdings, the form of the timber churches and the extent of
// cultivation are interpretations. Use one plan for the map and the walk.
import {buildNahujPlan,nahujBlocked,cottage,lowerChurchRoof,forestOffice} from './nahujowice.js';
import {planNahujRooms,roomBlocked,buildNahujRoom,villageVisit} from './nahujRooms.js';
import {parishChurch,bellDetail,setParishes,parishBlocked} from './nahujParish.js';
export {nahujowiceViews} from './nahujowice.js';
import {districtClearance} from './districtLand.js';
import {addLuzek,parishDetails} from './luzekVillage.js';
import {districtRoutes,districtSites,northSites,luzekRoadStart} from './districtPlan.js';
import {brookRide,pondLink,valleyRoads} from './valleyPlan.js';
import {box,hip,quad,randomStream,ring,surface,tint,treeWind,leafQuad,winterBoughs} from './mesh.js';
import {drying,sheaves} from './harvestSeason.js';

export const districtViews=[],districtBuildings=[];
export const villages=[];
const signs=[-1,1];
const oak=0x593d2b,stone=0x867962,cream=0xe5d8b9;
// Slug, common name in all three editions, search forms, reach of the
// frontages, interval between holdings, local roof palette and church type.
const profiles=[
  ['niedzwiedza','Niedźwiedza','Niedzwiedza Niedźwiedzia Medweża Medvezha Медвежа',127,26,0x826748,0],
  ['uniatycze','Uniatycze','Uniatychi Унятичі',174,23,0x92805b,1],
  ['nahujowice','Nahujowice','Nahuievychi Nagujowice Нагуєвичі',180,21,0x84694c,2],
  ['jasienica','Jasienica Solna','Yasenytsia Silna Ясениця-Сільна',142,28,0x695340,3],
  ['bronica','Bronica','Bronytsia Брониця',163,25,0x988057,4],
  // Northern roadside groups are representative holdings. The parish
  // and school provision follows Słownik geograficzny II, VII, IX, XIII.
  ['wola','Wola Jakubowa','Volia Yakubova Воля Якубова',146,28,0x938155,1],
  ['dobrowlany','Dobrowlany','Dobrivliany Добрівляни',164,25,0xa08453,3],
  ['nowoszyce','Nowoszyce','Novoshychi Новошичі Dolina',111,31,0x8c7957,0],
  ['prusy','Prusy','Bystrytsia Пруси Бистриця',124,27,0x94784a,4],
  ['dublany','Dublany','Dubliany Дубляни',170,23,0x7f674c,1],
  ['kranzberg','Kranzberg','Krancberg Кранцберг',159,27,0x817357,0]
];
for(const [slug,label,aliases,reach,spacing,roof,style] of profiles){
  const north=!!northSites[slug],colony=slug==='kranzberg';
  const [x,z]=districtSites[slug]??northSites[slug],rng=randomStream(1885+x*13+z);
  const lots=[],trees=[],stooks=[],roads=[],points=[];
  const yard=[];
  villages.push({x,z,slug,lots,trees,stooks,roads,roof,style,yard});
  if(slug==='nahujowice'){
    const [a,b]=buildNahujPlan(villages.at(-1),districtBuildings);
    setParishes(lots);
    planNahujRooms(lots);
    districtViews.push({label,slug,aliases:aliases+' Nahujowice Niżne Nizne Lower Нижні',x,z,yaw:Math.atan2(a-x,z-b),pitch:.055});
    continue;
  }
  // Sample all arms of each fork. Avoid placing even the backs of
  // outbuildings across a second road or the upper farm approach.
  for(const [line,width] of [...districtRoutes.slice(0,luzekRoadStart),...valleyRoads]){
    // Remote lanes add no frontages. Preserve the seed for every village.
    if(line===districtRoutes[7][0] || line===pondLink || line===brookRide)continue;
    let next=spacing*rng();
    for(let i=1;i<line.length;i++){
      const [u,v]=line[i-1],[a,b]=line[i],dx=a-u,dz=b-v;
      if(Math.min(u,a)>x+260||Math.max(u,a)<x-260||Math.min(v,b)>z+260||Math.max(v,b)<z-260)continue;
      const length=Math.hypot(dx,dz);
      if(!length)continue;
      roads.push([u,v,dx,dz,length*length,width/2]);
      for(;next<length;next+=spacing*(.82+.42*rng())){
        const X=u+next*dx/length,Z=v+next*dz/length,r=Math.hypot(X-x,Z-z);
        if(r<reach)points.push([X,Z,-dz/length,dx/length,r]);
      }
      next-=length;
    }
  }
  function clear(X,Z,w,d){
    const radius=Math.hypot(w,d)*.5+3.5;
    if(north&&districtClearance(X,Z,radius+1))return false;
    for(const [u,v,dx,dz,l,h] of roads){
      const t=Math.max(0,Math.min(1,((X-u)*dx+(Z-v)*dz)/l));
      if((X-u-t*dx)**2+(Z-v-t*dz)**2<(h+radius)**2)return false;
    }
    return !lots.some(([a,b,c,e])=>Math.abs(X-a)<(w+c)/2+3.2&&Math.abs(Z-b)<(d+e)/2+3.2);
  }
  function place(X,Z,w,d,type){
    if(!clear(X,Z,w,d))return false;
    lots.push([X,Z,w,d,type,rng()]);
    districtBuildings.push([X,Z,w,d]);
    return true;
  }
  points.sort((a,b)=>a[4]-b[4]);
  let church,school,latin;
  for(const [a,b,u,v] of points){
    for(const side of signs){
      const dx=side*u,dz=side*v;
      // The colony shared the Latin parish in Dublany. Its filial school
      // marks the centre of the regular street in place of a parish church.
      if((colony||slug==='dublany')&&!school){
        const p=a+dx*23,q=b+dz*23;
        if(place(p,q,16,8,'school'))school=[p,q];
        continue;
      }
      if(slug==='dublany'&&!latin){
        const p=a+dx*42,q=b+dz*42;
        if(place(p,q,12,27,'church'))latin=[p,q];
        continue;
      }
      if(!colony&&!church&&(slug!=='dublany'||Math.hypot(a-latin[0],b-latin[1])>68)){
        const p=a+dx*32,q=b+dz*32;
        if(place(p,q,9.4,20,'church'))church=[p,q];
        continue;
      }
      if(rng()<(colony?.06:.18))continue;
      const setback=colony?20+rng()*2:14+rng()*14,X=a+dx*setback,Z=b+dz*setback;
      const narrow=5.9+rng()*1.8,long=10.8+rng()*4.6;
      const across=colony?Math.abs(dx)<.707:(Math.abs(dx)>.707)!=(rng()<.21);
      if(!place(X,Z,across?narrow:long,across?long:narrow,'house'))continue;
      const offset=17+8*rng();
      if(rng()<(colony?.94:.6))place(X+offset*dx,Z+offset*dz,across?12:7,across?7:12,'barn');
    }
  }
  const focus=latin||church||school;
  districtViews.push({label,slug,aliases,x,z,yaw:focus?Math.atan2(focus[0]-x,z-focus[1]):0,pitch:.09});
  for(const [X,Z,,,kind] of lots){
    for(let j=0;j<(kind==='church'?7:2);j++){
      const a=6.28*rng(),r=11+9*rng(),p=X+Math.cos(a)*r,q=Z+Math.sin(a)*r;
      if(!clear(p,q,2,2)||trees.some(([u,v])=>(u-p)**2+(v-q)**2<21))continue;
      if(kind==='barn'&&j===0)stooks.push([p,q]);
      else trees.push([p,q,kind==='church'?11+6*rng():4.5+3*rng(),rng()]);
    }
  }
  // The district plate omits outlying places of worship recorded in
  // parish accounts. Seat these on separate arms of the village street.
  // Plot offsets and the sizes of the precincts are conjectural.
  const free=(p,q,w,d)=>clear(p,q,w,d)&&
    !trees.some(([u,v])=>Math.abs(p-u)<w/2+1.6&&Math.abs(q-v)<d/2+1.6)&&
    !stooks.some(([u,v])=>Math.abs(p-u)<w/2+2.4&&Math.abs(q-v)<d/2+1.6)&&
    !yard.some(([u,v,W,D])=>Math.abs(p-u)<(w+W)/2+.68&&Math.abs(q-v)<(d+D)/2+.68);
  function append(p,q,w,d,kind,form){
    lots.push([p,q,w,d,kind,form]);
    districtBuildings.push([p,q,w,d]);
  }
  function precinct(a,b,form){
    // St Nicholas at Medvezha has a north belfry. The upper church
    // at Bronica has its detached tower to the south-east.
    const [tx,tz]=[[-14,0],[-13,5],[-14,2],[13,4],[15,-6],[-12,4],[-12,6],[13,2]][form];
    const size=form===2?5.8:form===6?3.6:4.8;
    if(form!==5){
      let best,score=Infinity;
      for(let i=-19;i<=19;i++)for(let j=-19;j<=19;j++){
        const s=(i-tx)**2+(j-tz)**2;
        if(s>=score||Math.abs(i)<6&&j>0||!free(a+i,b+j,size,size))continue;
        score=s;best=[a+i,b+j];
      }
      if(best)append(...best,size,size,'belfry',form);
    }
    // Old grave markers flank the apse and the nave. Keep the west
    // approach and both side passages open. No later memorial tablets.
    const count=form===1?12:form===5?2:5;
    for(let i=0,made=0;i<32&&made<count;i++){
      const p=a+(i%2?1:-1)*(7.5+2.1*Math.floor(i/12)),q=b-10.4+3.25*(Math.floor(i/2)%6)+.29*Math.sin(i);
      if(!free(p,q,.76,.46))continue;
      yard.push([p,q,.76,.46,i%4===1,1+.38*Math.cos(i*1.8)]);
      made++;
    }
  }
  if(church)precinct(...church,style);
  if((slug==='niedzwiedza'||north)&&(church||school)){
    // Keep the street and the church green intact. Give a few holdings
    // a return wing at the back, with its door facing the house. Record
    // the same footprint for the foundations, map and walking mesh.
    let count=0;
    for(const [a,b,w,d,type,f] of lots){
      if(type!=='house'||count===(north?3:6))continue;
      let nearest=Infinity,front;
      for(const [u,v,dx,dz,len] of roads){
        const t=Math.max(0,Math.min(1,((a-u)*dx+(b-v)*dz)/len));
        const X=u+t*dx-a,Z=v+t*dz-b,r=X*X+Z*Z;
        if(r<nearest){nearest=r;front=[X,Z];}
      }
      const grain=count%2===0;
      const rearX=Math.abs(front[0])>Math.abs(front[1]);
      for(const alongX of [rearX,!rearX]){
        const depth=grain?3.65:4.3,length=grain?5.1:7.2;
        const side=front[alongX?0:1]>0?1:-1;
        const offset=side*((alongX?w:d)/2+6.2+depth/2);
        const p=a-(alongX?offset:(f-.5)*w),q=b-(alongX?(f-.5)*d:offset);
        const W=alongX?depth:length,D=alongX?length:depth;
        if(Math.hypot(p-x,q-z)>169||Math.hypot(p-focus[0],q-focus[1])<24||
          !free(p,q,W+2,D+2))continue;
        append(p,q,W,D,grain?'granary':'byre',side);
        count++;
        break;
      }
    }
  }
  const extra={jasienica:[163,-40,6],bronica:[-135,63,7]}[slug];
  if(extra){
    const [dx,dz,form]=extra,w=form===5?6.8:7.4,d=form===5?13:15;
    let next,score=Infinity;
    for(let i=-45;i<=45;i+=3)for(let j=-45;j<=45;j+=3){
      const a=x+dx+i,b=z+dz+j,s=i*i+j*j;
      if(s>=score||Math.hypot(dx+i,dz+j)>194||!free(a,b,w+5,d+5))continue;
      score=s;next=[a,b];
    }
    if(next){
      append(...next,w,d,'chapel',form);
      precinct(...next,form);
    }
  }
}

addLuzek(villages,districtViews,districtBuildings);
export const luzekViews=districtViews.slice(-3);

const nahujLots=villages.find(v=>v.slug==='nahujowice').lots;
export const nahujVisit=entry=>villageVisit(entry,nahujLots);
const interiors=nahujLots.filter(p=>['church','chapel','school','forge','forestry'].includes(p[4])||p[7]==='smithHome');
export function nahujShelter({x,z,aerial}){
  if(aerial||x<2700||z<0||z>4300)return false;
  for(const [a,b,w,d,kind] of interiors){
    const u=Math.abs(x-a),v=z-b;
    if(u>w/2||Math.abs(v)>d/2)continue;
    if(kind==='chapel'&&Math.abs(v)>d*.2||kind==='church'&&v< -d*.2)return u<=w*.375;
    return true;
  }
  return false;
}
export function nahujOnFoot(x,z){
  if(x<2700||z<0||z>4300)return false;
  return roomBlocked(x,z,true)===true||parishBlocked(x,z,true)===true;
}

export function districtBlocked(x,z,mounted=false){
  if(x>2400&&z> -200){
    const parish=parishBlocked(x,z,mounted);
    if(parish!==null)return parish;
    const room=roomBlocked(x,z,mounted);
    if(room!==null)return room;
    if(nahujBlocked(x,z))return true;
  }
  for(const village of villages){
    if(village.slug==='nahujowice'||Math.abs(x-village.x)>245||Math.abs(z-village.z)>245)continue;
    for(const [a,b,w,d] of village.lots)
      if(Math.abs(x-a)<w*.5+.4&&Math.abs(z-b)<d*.5+.4)return true;
    for(const [a,b,w,d] of village.yard)
      if(Math.abs(x-a)<w*.5+.26&&Math.abs(z-b)<d*.5+.26)return true;
    for(const [a,b,h] of village.trees)
      if(Math.abs(x-a)<.36+h*.026&&Math.abs(z-b)<.36+h*.026)return true;
  }
  return false;
}

// Timber fabric after the local inventories collected by V. Hromyk and
// V. Slobodian. The number of divisions, upper works and detached towers
// varies. Do not reproduce the later sheet-metal roof at Bronica (1909),
// rebuilt lower church there (1903), or the 1938 replacement at Uniatycze.
const iron=0x3f3832,shingles=0x51483d;
function cross(x,y,z,h,c){
  box(x,y,z,.056*h,h,.051*h,c);
  box(x,y+h*.64,z,h*.54,.058*h,.058*h,c);
}
function crown(x,y,z,r,form){
  const helm=form===5||form===0,step=form===1||form===7;
  const h=r*(form===0?.99:helm?.54:.78),roof=step?0x4d4033:shingles;
  ring(x,y,z,r,h,r,0x79573b,8);
  for(let i=0;i<8;i++){
    const a=Math.PI*(i+.5)/4;
    box(x+.924*r*Math.cos(a),y+.16*h,z+.924*r*Math.sin(a),.09,.64*h,r*.21,0x323c3c,a);
  }
  const base=y+h;
  const course=helm?[[1.12,.25,1.01],[1.01,.29,.69],[.69,.17,.15]]:
    step?[[1.13,.49,.74],[.74,.2,.74],[.84,.92,.1]]:
    [[1.13,.2,1.01],[1.01,.46,.89],[.89,.4,.52],[.52,.17,.18]];
  let t=base;
  for(const [a,b,c] of course){
    ring(x,t,z,a*r,b*r,c*r,roof,8,1,false);
    t+=b*r;
  }
  const lantern=Math.max(.22,.18*r);
  ring(x,t,z,lantern,.77,lantern,oak,8);
  ring(x,t+.77,z,1.55*lantern,.26,1.28*lantern,roof,8);
  ring(x,t+1.03,z,1.28*lantern,.49,.065,roof,8);
  cross(x,t+1.48,z,1.26,iron);
}
function church(x,y,z,w,d,form,foot){
  const wood=[0xa27953,0x69513c,0x7d5e41,0x896145,0x966d47,0x775438,0x624934,0x624d3d][form];
  const central=d*.4,end=d*.3,small=d<17;
  const triple=form===3;
  // The sanctuary faces east (negative z). A skirt of shingles shades
  // the lower logs, leaving the high nave windows above the eaves.
  for(const i of [-1,0,1]){
    const Z=z+i*(central+end)*.5,W=i?w*.75:w,D=i?end:central;
    const h=(i?4.81:5.91)-(small?.77:0)-(form===1?.45:0);
    surface(16);
    box(x,foot,Z,W+.16,y+.45-foot,D,stone);
    surface(25);
    box(x,y+.43,Z,W,h-.43,D,wood);
    box(x,y+.48,Z,W+.21,.22,D+.08,oak);
    for(const s of signs){
      const X=x+s*W/2;
      for(let row=0;row<8;row++){
        const t=y+.78+.22*row;
        quad([X+s*.012,t,Z-D/2],[X+s*.012,t+.025,Z-D/2],[X+s*.012,t+.025,Z+D/2],[X+s*.012,t,Z+D/2],oak);
      }
      for(const a of signs){
        box(X,y+.54,Z+a*(D/2-.14),.19,1.93,.27,tint(wood,.82));
        box(X+s*.3,y+2.27,Z+a*(D/2-.14),.89,.18,.22,oak);
      }
      const lights=i?[0]:[-D*.19,D*.19];
      for(const u of lights){
        const t=y+3.21,H=Math.min(1.53,h-3.46);
        box(X,t,Z+u,.14,H,1.01,0x394544);
        box(X,t,Z+u,.2,H,.065,0xb69365);
        box(X,t+H*.57,Z+u,.21,.076,1.05,0xb69365);
        box(X,t-.1,Z+u,.33,.11,1.22,oak);
        box(X,t+H,Z+u,.31,.1,1.19,oak);
      }
      if(form===4)for(let k=-3;k<=3;k++)
        box(X+s*.024,y+3.05,Z+k*.72,.065,h-3.05,.048,oak);
    }
    hip(x,y+2.42,Z,W+2.13,D+.94,.61,W-.04,D-.14,shingles);
    const high=!i||triple;
    const r=W*(i?.282:form===5?.39:.346);
    const rise=high?(i?1.62:1.35):W*.42;
    hip(x,y+h,Z,W+1.31,D+.98,rise,high?r*1.97:.13,high?r*1.97:D*.69,shingles);
    if(high)crown(x,y+h+rise-.05,Z,r,form);
    else cross(x,y+h+rise-.1,Z,.97,iron);
  }
  if(form===4)for(const s of signs){
    const X=x+s*(w*.42),Z=z-d*.34;
    box(X,foot,Z,1.6,y+2.57-foot,4.91,0x80583a);
    hip(X,y+2.57,Z,2.4,5.67,1.04,.22,3.12,shingles);
  }
  const west=z+d*.5;
  box(x,y+.29,west+.05,2.08,2.23,.16,oak);
  box(x,y+.3,west+.15,.072,2.19,.085,iron);
  for(const s of signs){
    box(x+s*1.1,y+.25,west+.11,.15,2.29,.23,wood);
    for(const t of [.63,2])box(x+s*.71,y+t,west+.15,.67,.082,.06,iron);
  }
  if(form===0){
    // A little projecting, bracketed lintel under the shingle skirt
    // and a framed devotional panel high on the west wall.
    box(x,y+2.45,west+.24,2.64,.16,.54,oak);
    for(const s of signs){
      box(x+s*1.09,y+2.25,west+.28,.21,.21,.45,wood);
      box(x+s*1.09,y+2.14,west+.18,.19,.12,.32,oak);
    }
    box(x,y+3.19,west+.05,1.06,1.29,.13,oak);
    box(x,y+3.28,west+.13,.9,1.12,.06,0x42505b);
    box(x,y+3.36,west+.17,.77,.96,.042,0x873e2c);
    for(const [u,v,w,h] of [[0,3.46,.053,.75],[0,3.94,.47,.056],[0,4.08,.25,.042]])
      box(x+u,y+v,west+.2,w,h,.039,0xd9b361);
    hip(x,y+4.48,west+.14,1.43,.64,.24,.12,.52,shingles);
    for(const s of signs){
      const X=x+s*w/2;
      // Ventilation gaps beneath the eaves of the high nave.
      for(let i=-3;i<=3;i++){
        const t=Z=>[X+s*.023,y+5.11,Z],b=Z=>[X+s*.023,y+5.46,Z];
        const a=z+i*.92;
        quad(t(a-.08),t(a+.08),b(a+.08),b(a-.08),0x392e23);
      }
    }
  }
  // Narrow planking behind the iron straps.
  for(const sign of signs){
    for(let j=1;j<=4;j++){
      const a=x+sign*j*.202;
      quad([a,y+.34,west+.14],[a+.018,y+.34,west+.14],
        [a+.018,y+2.42,west+.14],[a,y+2.42,west+.14],0x392a20);
    }
  }
  surface(18);
  for(const sign of signs){
    const a=x+sign*.19;
    box(a,y+1.16,west+.15,.105,.24,.05,iron);
    box(a,y+1.23,west+.19,.069,.085,.093,0x9b7c4e);
  }
  surface(16);
  box(x,y+.15,west+.19,2.4,.18,.47,stone);
}

function belfry(x,y,z,w,form,foot){
  const stages=form===2?3:2,dark=form===1||form===7;
  const timber=dark?0x654934:0x876244;
  surface(16);
  box(x,foot,z,w,y+.38-foot,w,stone);
  surface(25);
  // Leave a plank door in the lower boarding and cut its two hinge
  // straps clear of the battens. The opening belongs to the solid shell.
  const west=z+w*.5;
  box(x,y+.33,west+.04,1.44,2.23,.105,oak);
  box(x,y+.39,west+.103,1.19,2.01,.029,tint(timber,.77));
  for(const q of [.71,2.1])box(x-.22,y+q,west+.132,.78,.067,.031,iron);
  let top=y+.38;
  for(let level=1;level<stages;level++){
    const h=level===1?3.44:2.59;
    box(x,top,z,w,h,w,timber);
    for(const s of signs){
      for(let j=-3;j<=3;j++){
        box(x+s*w*.5,top,z+j*w*.129,.086,h,.084,oak);
        const gap=level===1&&s===1&&Math.abs(j*w*.129)<.73?2.17:0;
        box(x+j*w*.129,top+gap,z+s*w*.5,.084,h-gap,.086,oak);
      }
    }
    hip(x,top+h,z,w+1.1,w+1.1,.77,w*.78,w*.78,shingles);
    top+=h+.74;w*=.78;
  }
  box(x,top,z,w+.49,.19,w+.49,oak);
  for(const s of signs){
    for(const q of signs)box(x+s*w*.47,top,z+q*w*.47,.24,2.52,.24,timber);
    box(x,top+.2,z+s*w*.47,w,.55,.14,timber);
    box(x+s*w*.47,top,z,.14,.76,w,timber);
    box(x+s*w*.47,top,z,.18,2.51,.18,oak);
  }
  box(x,top+2.2,z,w+.13,.23,.27,oak);
  surface(18);
  for(const s of signs){
    const X=x+s*w*.22,k=s>0?.38:.51;
    ring(X,top+1.99-1.4*k,z,k,1.4*k,k*.54,0x685c3a,9);
    ring(X,top+1.89-1.4*k,z,k*1.2,.12,k,0x8c794e,9);
    ring(X,top+1.66-1.4*k,z,.064,.3,.065,iron,6);
    box(X,top+1.97,z,.13,.28,.13,iron);
  }
  surface(25);
  hip(x,top+2.38,z,w+1.23,w+1.23,w*.82,.18,.18,shingles);
  cross(x,top+2.33+w*.82,z,.96,iron);
}

// Franko's account of his childhood home describes rye thatch and
// south-facing lights. Give the sunny wall more windows where the
// building lies east–west. Use flat joinery panels for the small details.
function dwelling(x,y,z,w,d,barn,f,roof,foot,style,forge){
  const h=barn?3.52+f*.43:2.6+f*.49,across=d>w,L=Math.max(w,d),B=Math.min(w,d);
  const dark=barn||f<[.22,.35,.39,.46,.26][style];
  const straw=!forge&&(style===2||f<.71),wood=tint(0x785439,.8+f*.35);
  const thatch=tint(straw?roof:0x64503e,.86+.32*f);
  const pitch=B*(straw?.52:.405),ridge=L-B*(straw?.71:.29);
  surface(16);
  box(x,foot,z,w,y+.34-foot,d,stone);
  surface(dark?25:30);
  box(x,y+.32,z,w,h-.32,d,dark?wood:tint(cream,.85+.14*f));
  surface(25);
  box(x,y+h-.14,z,w+.29,.18,d+.29,oak);
  hip(x,y+h,z,w+1.55,d+1.55,pitch,across?.39:ridge,across?ridge:.39,thatch);
  box(x,y+h+pitch-.07,z,across?.46:ridge+.27,.21,across?ridge+.27:.46,tint(thatch,.78));
  const trim=[0xb6a27a,0xb8a47e,0xc1b991,0x9f9a79,0xb4a77d][style];
  for(const s of signs){
    const p=(l,k,t)=>across?[x+s*t,y+k,z+l]:[x+l,y+k,z+s*t];
    const panel=(u,v,a,b,c,step)=>{
      const t=B/2+step;
      quad(p(u-a/2,v,t),p(u+a/2,v,t),p(u+a/2,v+b,t),p(u-a/2,v+b,t),c);
    };
    // A dark, unevenly weathered lower course beneath the rye bundles.
    // The edge of the thatch is thicker than the edge of a shingle roof.
    const e=B*.5+.77,l=L*.5+.77;
    quad(p(-l,h,e),p(l,h,e),p(l,h-(straw?.195:.079),e),
      p(-l,h-(straw?.195:.079),e),tint(thatch,straw?.69:.56));
    if(straw&&style===2)for(const t of [.16,.32,.49,.68]){
      const a=l*(1-t)+ridge*.5*t,b=e*(1-t)+.195*t+.028;
      quad(p(-a,h+t*pitch,b),p(a,h+t*pitch,b),
           p(a,h+t*pitch+.035,b),p(-a,h+t*pitch+.035,b),tint(thatch,.79));
    }
    if(dark){
      for(let k=1;k<9;k++)
        panel(0,.32+k*(h-.41)/9,L,.031,oak,.012);
    }else panel(0,.34,L,.21,f>.85?0x635a4e:0x857659,.012);
    for(const q of signs)panel(q*(L/2-.11),.34,.19,h-.38,dark?0x503729:trim,.028);
    const a=barn?3.78:1.24,b=barn?3.03:2.08;
    panel(0,.31,a+.28,b+.13,oak,.042);
    panel(0,.31,a,b,wood,.059);
    for(const q of signs){
      const t=barn?a*.25:a*.21;
      panel(q*t,.35,.045,b-.05,oak,.078);
      panel(q*a*.36,.56,a*.26,.071,iron,.09);
      panel(q*a*.36,b-.03,a*.26,.071,iron,.09);
      if(barn){
        const u=q*.16,v=q*(a*.48),r=B/2+.085;
        quad(p(u,.43,r),p(v,b-.1,r),p(v,b+.09,r),p(u,.62,r),oak);
      }
    }
    if(style===0){
      // Vary the street elevations. Notched ends of the tie beams
      // stand proud of the limewash, just below the projecting thatch.
      for(const q of signs){
        const u=q*(L/2-.21);
        panel(u,h-.37,.27,.19,.123,wood);
        panel(u,h-.25,.34,.12,.17,oak);
      }
      if(!barn){
        panel(0,.31,.07,b,.093,oak);
        panel(.38,1.22,.14,.23,.1,iron);
        panel(.32,1.31,.19,.041,.112,0xb49b6c);
        if(f>.54){
          const t=B/2+.03;
          quad(p(-.95,2.55,t),p(.95,2.55,t),p(1,2.4,t+.47),p(-1,2.4,t+.47),shingles);
          for(const q of signs){
            const u=q*.75;
            quad(p(u,2.17,t),p(u,2.26,t),p(u,2.47,t+.39),p(u,2.39,t+.39),oak);
          }
        }
      }
    }
    if(barn){
      // Through ventilation over hay bays. The smithy has a hooded
      // smoke vent on the hearth side in place of the narrow slots.
      for(const q of signs){
        const a=q*L*.347;
        if(forge&&q===1){
          panel(a,1.4,1.72,1.57,0x302c27,.051);
          panel(a,1.48,1.54,1.22,0x1f2220,.066);
          const r=B/2+.09;
          quad(p(a-.94,2.99,r),p(a+.94,2.99,r),p(a+1,2.83,r+.28),p(a-1,2.83,r+.28),iron);
        }else for(const t of [2.22,2.53])panel(a,t,1.33,.11,0x30281f,.043);
      }
      continue;
    }
    const count=across&&s<0?1:f>.62?4:3;
    for(const u of [-L*.31,L*.31,-L*.16,L*.16].slice(0,count)){
      panel(u,.92,1.19,1.31,oak,.037);
      panel(u,1,.98,1.14,0x425459,.059);
      panel(u,.99,.069,1.16,trim,.078);
      panel(u,1.64,1.03,.071,trim,.078);
      panel(u,.91,1.29,.12,trim,.09);
      if(f>.74)for(const q of signs)panel(u+q*.78,1,.36,1.15,0x506465,.049);
    }
    const T=L/2+.02;
    const end=(a,b,t=T)=>across?[x+a,y+b,z+s*t]:[x+s*t,y+b,z+a];
    if(s>0||f>.3)for(const q of signs){
      const a=q*B*.19;
      quad(end(a-.49,1),end(a+.49,1),end(a+.49,2.09),end(a-.49,2.09),0x415255);
      const r=T+.031;
      quad(end(a-.038,1,r),end(a+.038,1,r),end(a+.038,2.09,r),end(a-.038,2.09,r),trim);
      quad(end(a-.49,1.61,r),end(a+.49,1.61,r),end(a+.49,1.68,r),end(a-.49,1.68,r),trim);
    }
  }
  if(forge){
    const X=x+(across?0:L*.34),Z=z+(across?L*.34:0),top=y+h+pitch;
    surface(16);
    box(X,top-2.05,Z,1.01,3.39,.95,0x805340);
    box(X,top+1.31,Z,1.14,.18,1.09,0x624232);
    box(X,top+1.49,Z,.88,.29,.84,0x403834);
  }
  if(!barn&&f>(style===2?.5:.22)){
    surface(16);
    const X=x+(across?0:1.45),Z=z+(across?1.45:0);
    box(X,y+h+pitch-1.07,Z,.54,1.87,.62,0xb29176);
    box(X,y+h+pitch+.78,Z,.68,.14,.77,0x94593f);
  }
}

// At Niedźwiedza the granaries rest on short stone piers. The lower,
// longer cattle houses have a limewashed base and paired air slots.
function farmWing(x,y,z,w,d,grain,side,foot){
  const across=d>w,L=Math.max(w,d),B=Math.min(w,d);
  const h=grain?2.9:2.42,base=grain?.58:.21;
  const point=(u,k,r)=>across?[x+side*r,y+k,z+u]:[x+u,y+k,z+side*r];
  const panel=(u,k,l,H,r,c)=>{
    const a=u-l/2,b=u+l/2,t=B/2+r;
    quad(point(a,k,t),point(b,k,t),point(b,k+H,t),point(a,k+H,t),c);
  };
  surface(16);
  if(grain){
    for(const i of signs)for(const j of signs)
      box(x+i*(w/2-.38),foot,z+j*(d/2-.38),.56,y+base-foot,.57,stone);
  }else box(x,foot,z,w,y+base-foot,d,0xb0a583);
  surface(25);
  box(x,y+base,z,w,h-base,d,grain?0x886343:0x67503a);
  box(x,y+base-.06,z,w+.18,.19,d+.18,oak);
  const cap=grain?shingles:0x8c724e;
  hip(x,y+h,z,w+1.37,d+1.37,grain?1.62:2.03,across?.17:L-1.6,across?L-1.6:.17,cap);
  const door=grain?0:-1.42,width=grain?1.16:1.7;
  for(let i=1;i<9;i++)panel(0,base+.23*i,L,.028,.012,oak);
  panel(door,base,width+.23,1.93,.036,0x372a21);
  panel(door,base,width,1.8,.057,grain?0xa07b50:0x846343);
  for(let i=-2;i<=2;i++)panel(door+i*width/6,base,.023,1.8,.073,oak);
  for(const k of [.27,1.55])panel(door-width*.29,base+k,width*.39,.064,.09,iron);
  for(const t of signs){
    panel(grain?t*1.51:1.32+t*.74,grain?2.06:1.53,.92,grain?.16:.36,.031,0x342c23);
    if(grain)panel(t*1.51,2.23,1.03,.095,.059,oak);
  }
  if(grain)for(let i=0;i<2;i++){
    const [a,b,c]=point(0,-.29,B/2+.1+i*.195);
    box(a,b,c,across?.21:1.41,.69-i*.2,across?1.41:.21,0x765239);
  }
}

// Brick Latin church, Dublany, 1737. The material and parish are
// documented (Słownik geograficzny II, p.192). The dimensions, lime
// render, window bays and ridge turret are interpretive.
function latinChurch(x,y,z,foot){
  const plaster=0xd7bd90,high=0xeee0c2,slate=0x54463b;
  surface(16);
  for(const [offset,w,d,h] of [[3,12,21,9.5],[-10.5,8.8,6,7.75]]){
    const Z=z+offset;
    box(x,foot,Z,w+.15,y+.64-foot,d,stone);
    surface(30);
    box(x,y+.63,Z,w,h-.63,d,plaster);
    box(x,y+h-.44,Z,w+.55,.43,d+.28,high);
    for(const sign of signs){
      const X=x+sign*w*.5;
      for(let i=0;i<(d>10?4:1);i++){
        const a=Z+(i-(d>10?1.5:0))*5;
        box(X,y+3.23,a,.14,4.19,2.1,high);
        box(X,y+3.44,a,.24,3.77,1.68,0x354243);
        box(X,y+3.44,a,.28,3.77,.084,oak);
        box(X,y+5.78,a,.28,.084,1.74,oak);
        box(X,y+.58,a-2.21,.47,h-.96,.63,high);
      }
    }
    surface(25);
    hip(x,y+h,Z,w+1,d+.87,w*.41,.19,d-3,slate);
  }
  box(x,y,z+13.51,3.62,5.11,.28,high);
  box(x,y,z+13.67,2.76,4.64,.24,oak);
  for(const side of signs)box(x+side*4.89,y+.52,z+13.5,.9,8.5,.54,cream);
  box(x,y+5.86,z+13.54,1.76,2.09,.16,0x374044);
  ring(x,y+13.71,z-3,1.05,2.82,.9,0x665441,8);
  ring(x,y+16.53,z-3,1.33,1.18,.93,slate,8);
  ring(x,y+17.71,z-3,.93,1.53,.1,slate,8);
  cross(x,y+19.19,z-3,1.62,iron);
}

// End windows on the ordered gable fronts of the colony. The long
// walls of the two schoolrooms have a closer run of taller lights.
function schoolOrGable(x,y,z,w,d,school){
  const across=d>w;
  for(const side of signs){
    const n=school?6:2;
    for(let j=0;j<n;j++){
      const off=school?(j-2.5)*2.47:(j-.5)*2.35;
      const X=across||school?x+off:x+side*w/2;
      const Z=across||school?z+side*d/2:z+off;
      const frame=(depth,width,h,k,c)=>box(X,y+k,Z,across||school?width:depth,h,across||school?depth:width,c);
      frame(.18,1.36,1.68,1,cream);
      frame(.23,1.11,1.43,1.12,0x3e5255);
      frame(.25,.067,1.43,1.12,oak);
      frame(.25,1.12,.077,2.02,oak);
    }
  }
}

export function buildDistrictVillages(_m,height){
  for(const {slug,lots,trees,stooks,style,roof,yard} of villages){
    for(const lot of lots){
      const [x,z,w,d,kind,f]=lot;
      // On the Bar slope carry the masonry sill high enough to keep
      // the uphill lights above ground, with a deeper downhill plinth.
      let y=height(x,z),foot=y-1;
      for(const a of signs)for(const b of signs){
        const h=height(x+a*w/2,z+b*d/2);
        y=Math.max(y,h-.64);
        foot=Math.min(foot,h-.95);
      }
      if(style===2&&buildNahujRoom(lot,y,foot))continue;
      if(slug==='dublany'&&kind==='church'&&w===12)latinChurch(x,y,z,foot);
      else if(kind==='school'){
        surface(16);
        box(x,foot,z,w,y+.53-foot,d,stone);
        surface(30);
        box(x,y+.5,z,w,3.54,d,cream);
        surface(25);
        hip(x,y+4,z,w+1,d+1,3.39,w-3,.28,shingles);
        box(x-4,y+6.1,z,.61,2.32,.58,0x965e42);
        for(const sign of signs)box(x+sign*w/2,y,z,.23,2.75,1.75,oak);
        schoolOrGable(x,y,z,w,d,true);
      }
      else if(style===2&&(kind==='church'||kind==='chapel'))parishChurch(lot,y,foot,height,lowerChurchRoof,crown);
      else if(kind==='church'||kind==='chapel')church(x,y,z,w,d,kind==='chapel'?f:style,foot);
      else if(kind==='forestry')forestOffice(x,y,z,w,d,foot);
      else if(kind==='forge')dwelling(x,y,z,w,d,true,f,roof,foot,style,true);
      else if(style===2&&kind!=='belfry')cottage(x,y,z,w,d,kind,f,foot);
      else if(kind==='granary'||kind==='byre')farmWing(x,y,z,w,d,kind==='granary',f,foot);
      else if(kind==='belfry'){
        belfry(x,y,z,w,f,foot);
        if(style===2)bellDetail(x,y,z,w);
      }
      else dwelling(x,y,z,w,d,kind==='barn',f,roof,foot,style,false);
      if(slug==='luzek')parishDetails(x,y,z,w,d,kind);
      if(slug==='kranzberg'&&kind==='house')schoolOrGable(x,y,z,w,d,false);
    }
    for(const [x,z,,,masonry,h] of yard){
      const y=height(x,z);
      surface(masonry?16:25);
      if(masonry)box(x,y-.23,z,.63,.52,.42,stone);
      cross(x,y+(masonry?.25:-.25),z,h+.42,masonry?0xaa9d84:oak);
    }
    for(const [x,z,h,f] of trees){
      const y=height(x,z),r=h*.33;
      treeWind(h>10?'lime':f<.5?'apple':'pear',y,h,()=>{
        surface(39);
        ring(x,y-.55,z,.026*h,h*.99,.038,oak,5);
        const kind=winterBoughs(x,y,z,h,r);
        for(let i=0;i<4;i++){
          const a=i*2.4+f,u=r*Math.cos(a),v=r*Math.sin(a);
          leafQuad([x-u,y+.34*h,z-v],[x+u,y+.34*h,z+v],[x+u,y+h,z+v],[x-u,y+h,z-v],
            tint(0x758741,.8+.32*f),4,kind,i&1);
        }
      });
    }
    for(const [x,z] of stooks)for(let i=-1;i<=1;i++){
      const p=x+i*1.62,y=height(p,z);
      surface(i?sheaves:drying);
      ring(p,y-.24,z,.81,1.31,.45,0xb09858,6);
      ring(p,y+1.07,z,.46,.52,.025,0xccac64,6,1,false);
    }
  }
  surface(0);
}
