// All parish furnishings use the eastward u and transverse v of nave.js.
// The temporary platforms stay behind the limit of the communion rail.
import {box,ring,surface,quad,tri,tint,TAU} from './mesh.js';
import {terrain} from './estate.js';
import {churchLots} from './villagePlan.js';
import {flowers,altarFittings} from './statuary.js';
import {panel,cross,rosette,gold,bronze,ivory,red,green,walnut,ebony} from './fittings.js';

const violet=0x533363, linen=0xfff9e6, signs=[-1,1];
function frame(x,z,y=terrain(x,z),a=0) {
  const c=Math.cos(a),s=Math.sin(a);
  const p=(u,h,v)=>[x+v*c+u*s,y+h,z+v*s-u*c];
  return {p,block:(u,h,v,d,k,w,col)=>box(...p(u,h,v),w,k,d,col,a),
    turn:(u,h,v,r,k,t,col,n=9)=>ring(...p(u,h,v),r,k,t,col,n)};
}
function taper({turn},u,h,v,k,lit=true,r=.033) {
  turn(u,h,v,r*2.3,.046,r*1.7,bronze);
  turn(u,h+.046,v,r*1.7,.025,r*1.9,gold);
  turn(u,h+.071,v,r,k,r*.92,ivory);
  turn(u,h+k+.071,v,.005,.024,.004,ebony,5);
  if(lit) {
    surface(254);
    turn(u,h+k+.084,v,.011,.022,.022,0xffd276,6);
    turn(u,h+k+.106,v,.022,.061,0,0xffec9d,6);
    surface(0);
  }
}
function veil({p},u,h,v,w,k,col=violet) {
  const n=Math.max(8,Math.ceil(w*8)*2);
  const edge=(i,t)=>p(u-(i%2)*.032-.047*(1-t),h+t*k-.025*(1-t)*Math.sin(i*1.4),v+w*(i/n-.5)*(1-.07*t));
  for(let i=0;i<n;i++) quad(edge(i,0),edge(i+1,0),edge(i+1,1),edge(i,1),tint(col,i%2?.79:1));
}
function branches({p,turn},u,h,v,k,evergreen=false) {
  turn(u,h,v,.115,.32,.172,0x8e5234);
  turn(u,h+.31,v,.16,.042,.168,bronze);
  turn(u,h+.35,v,.037,k-.35,.008,evergreen?ebony:linen);
  for(let i=0;i<42;i++){
    const t=i/42,a=i*2.4,r=k*(evergreen?.23:.19)*(1-.79*t);
    const tip=(b,y)=>p(u+Math.cos(a+b)*r,h+k*(.32+.65*t+y),v+Math.sin(a+b)*r);
    const root=p(u,h+k*(.32+.65*t),v);
    tri(root,tip(-.42,.012),tip(.19,evergreen?-.12:.13),i%2?green:evergreen?0x234233:0x699041);
    tri(root,tip(.34,.027),tip(.19,evergreen?-.12:.13),evergreen?0x2c5144:0x86a447);
  }
}

// Polychrome crib figures, with the travelling kings set beyond the posts.
function crib(a,magi) {
  const {p,turn,block}=a, v=4.47;
  block(11.86,.74,v,.67,.81,1.9,walnut);
  veil(a,11.53,.78,v,1.86,.76,green);
  block(11.84,1.55,v,.66,.06,1.93,0x676438);
  block(11.82,1.61,v,.05,1.32,1.88,0x263447);
  for(const s of signs) {
    block(11.65,1.61,v+s*.86,.08,.92,.084,walnut);
    const roof=(u,t)=>p(u,2.99-.53*t,v+s*.99*t);
    quad(roof(11.49,0),roof(11.86,0),roof(11.86,1),roof(11.49,1),ebony);
    for(let i=0;i<9;i++) {
      const t=i/9;
      quad(roof(11.47,t),roof(11.49,t),roof(11.49,t+.09),roof(11.47,t+.09),walnut);
    }
  }
  rosette(a,11.46,2.8,v,.145,8);
  const figure=(x,z,h,col,king=false)=>{
    const y=1.61;
    turn(x,y,z,.105,h*.72,.061,col);
    turn(x,y+h*.56,z,.115,h*.2,.068,tint(col,1.27));
    turn(x,y+h*.76,z,.05,h*.16,.066,0xe8b88a);
    turn(x,y+h*.91,z,.072,h*.1,king?.081:.025,king?gold:ivory);
    for(const s of signs) turn(x-.064,y+h*.53,z+.043*s,.026,.049,.021,0xe8b88a);
    if(king) turn(x-.087,y+h*.51,z,.04,.058,.051,gold);
  };
  figure(11.68,v-.214,.56,0x47678d);
  figure(11.68,v+.21,.73,0x844f33);
  figure(11.69,v-.665,.61,0x785f42);
  if(magi) for(const [i,d] of [.651,.451,-.455].entries())
    figure(11.6,v+d,.58+.055*i,[red,green,0x604375][i],true);
  for(const s of signs) {
    block(11.61,1.61,v+.084*s,.145,.11,.024,walnut);
    for(const d of [-.059,.059]) turn(11.64+d,1.61,v+s*.32,.012,.08,.012,ebony,5);
    turn(11.64,1.68,v+s*.32,.09,.088,.06,linen);
    turn(11.56,1.71,v+s*.32,.044,.064,.034,0xc1a48c);
  }
  block(11.61,1.72,v,.15,.055,.29,0xd5af60);
  block(11.61,1.775,v,.078,.058,.202,linen);
  turn(11.61,1.78,v-.093,.043,.063,.034,0xf6c6a4);
}

// The same recumbent figure is embroidered low on the Byzantine shroud.
function recumbent({block,turn},u,h,v,k) {
  turn(u,h,v-.56,.145,.019,.145,gold,18);
  turn(u,h+.019,v-.56,.115,.036*k,.095,ebony);
  turn(u,h+.019+.036*k,v-.55,.079,.052*k,.059,0xd4a884);
  block(u,h+.022,v-.18,.22,.07*k,.51,0xd4a884);
  block(u,h+.022,v+.335,.166,.052*k,.51,0xd4a884);
  block(u,h+.02,v+.057,.25,.098*k,.238,linen);
  for(const s of signs) {
    block(u+s*.126,h+.023,v-.21,.044,.035*k,.38,0xe3b895);
    turn(u+s*.126,h+.024+.035*k,v-.051,.013,.005,.013,red,6);
    turn(u+s*.05,h+.022,v+.59,.042,.095*k,.023,0xd4a884);
  }
}
function station(a,tomb,detailed) {
  const {block,turn}=a,v=4.47;
  veil(a,11.84,.94,v,1.98,4.32,tomb?0x383546:ivory);
  block(11.85,.74,v,.631,.61,1.85,ebony);
  block(11.84,1.35,v,.633,.059,1.88,ivory);
  veil(a,11.535,.78,v,1.85,.58,ivory);
  if(tomb) {
    recumbent(a,11.685,1.41,v,1);
    for(let i=0;i<=12;i++) {
      const t=i*Math.PI/12;
      turn(11.69,1.435+.53*Math.sin(t),v+.835*Math.cos(t),.135,.254,.119,i%2?0x877765:0xa69786,6);
    }
    block(11.69,2.16,v,.295,.073,.83,ivory);
    turn(11.68,2.233,v,.127,.25,.024,bronze);
    rosette(a,11.65,2.683,v,.288,28);
    // Sheer gauze suggested by its falling folds either side of the luna.
    for(const s of signs) veil(a,11.635,2.243,v+s*.162,.14,.593,linen);
    turn(11.68,2.62,v,.065,.13,.065,linen);
    cross(a,11.68,2.934,v,.167);
  } else {
    block(11.67,1.41,v,.28,.64,.66,gold);
    veil(a,11.526,1.406,v,.647,.655,linen);
    cross(a,11.431,1.543,v,.346);
  }
  for(const s of signs) {
    block(11.67,1.41,v+s*.647,.28,.976,.437,walnut);
    flowers(a,11.67,2.388,v+s*.69,.67,ivory,17+s,detailed);
    taper(a,11.59,2.388,v+s*.502,.42);
  }
}
function latinChurch(a,f) {
  const {block,turn}=a, family=frame(81,25,22);
  const bare=f.holyThursday||f.tomb;
  if(!bare || f.paschal) {
    block(18.05,2.588,0,1.324,.012,4.814,linen);
    for(const s of signs) block(12.48,1.95,s*4.47,.964,.012,1.944,linen);
    altarFittings(a,!f.lent&&!f.advent&&f.day!==306);
    surface(0);
  }
  const colour=f.day===306?0x28262a:f.lent||f.advent||f.passion?violet:f.pentecost?red:ivory;
  if(bare||f.lent||f.advent||f.passion||f.souls||f.crib||f.easter||f.corpus||f.pentecost||f.assumption) {
    veil(a,17.35,1.54,0,4.66,1.055,bare?walnut:colour);
    veil(family,-1.166,.438,0,2.72,1.021,bare?walnut:colour);
    if(!bare) {
      cross(a,17.25,1.743,0,.59);
      cross(family,-1.265,.684,0,.52);
    }
  }
  if(f.passion||f.holyThursday) {
    veil(a,17.85,3.466,0,2.59,2.967);
    veil(family,-.456,2.188,0,1.43,2.314);
    for(const s of signs) {
      veil(a,17.746,2.99,s*2.88,1.17,2.539);
      veil(a,11.89,1.93,s*4.47,1.975,2.67);
      veil(a,12.38,5.281,s*4.47,.46,.614);
      veil(frame(81+s*2.593,25.945,22,s*Math.atan(1.5)),-.924,1.013,0,1.927,2.623);
    }
  }
  if(f.tomb&&!f.passion) for(const s of signs) veil(a,11.89,1.93,s*4.47,1.975,2.67);
  if(bare) station(a,f.tomb,f.detailed);
  if(f.crib) crib(a,f.epiphany);
  if(f.advent) {
    taper(a,17.626,2.59,-.694,1.694,f.roraty,.067);
    turn(17.626,3.394,-.694,.071,.077,.071,0x6e98b1);
  }
  if(f.candlemas) for(let i=-5;i<=5;i++)
    turn(12.963,1.19,i*.058,.026,.53+.066*Math.cos(i),.025,ivory,7);
  if(f.paschal||f.easter) {
    turn(13.88,1.19,-2.019,.317,.18,.12,bronze);
    turn(13.88,1.37,-2.019,.11,1.08,.065,gold);
    turn(13.88,2.45,-2.019,.065,.147,.271,bronze);
    taper(a,13.88,2.597,-2.019,1.52,true,.103);
    cross(a,13.77,3.336,-2.019,.29,red);
  }
  if(f.easter) {
    turn(14,1.19,2,.244,.13,.203,walnut);
    turn(14,1.32,2,.215,.789,.125,ivory);
    turn(14,2.109,2,.099,.21,.092,0xe5bb88);
    turn(14,2.319,2,.103,.046,.077,ebony);
    block(14,2.002,2,.109,.092,.664,ivory);
    block(14,1.32,2.32,.032,1.687,.032,bronze);
    block(14,2.581,2.554,.02,.398,.474,linen);
    cross(a,13.974,2.601,2.554,.344,red);
  }
  for(const s of signs) {
    if(f.crib||f.pentecost||f.palm) branches(a,13.93,1.19,s*2.916,f.palm?1.54:2.368,f.crib);
    if(f.may) flowers(a,11.684,.74,-4.47+s*.55,1.195,0x507398,64+s,f.detailed);
    if(f.easter||f.may||f.corpus||f.assumption||f.crib) {
      flowers(family,-.856,1.46,s*.942,.72,ivory,47+s,f.detailed);
      flowers(a,16.446,1.35,s*2.415,1.13,ivory,82+s,f.detailed);
    }
    if(f.assumption||f.harvest) for(let i=0;i<21;i++) {
      const v=s*(1.7+.163*Math.sin(i));
      turn(12.49+.143*Math.cos(i),1.19,v,.019,.528+.126*Math.sin(i*.42),.005,i%2?0xc49e45:0x92874a,5);
    }
    if(f.day===306) taper(a,12.511,1.19,s*1.24,.92,true,.066);
  }
}
function cerkiew(a,f) {
  const {block}=a;
  const icon=f.eastChristmas?15:f.eastTheophany?17:f.eastPalm?19:f.eastEaster?20:f.eastPentecost?22:f.eastAssumption?23:null;
  if(icon===null&&!f.eastTomb) return;
  if(f.eastTomb) {
    block(1.302,1.589,0,.967,.069,1.724,red);
    block(1.302,1.658,0,.838,.014,1.614,ivory);
    recumbent(a,1.306,1.672,0,.23);
  } else panel(a,1.589,1.54,0,.515,.581,icon);
  for(const s of signs) {
    const v=s*(f.eastTomb?.682:.437);
    veil(a,.798,.758,v,.306,f.eastTomb?.9:.723,f.eastTomb?red:ivory);
    for(let i=0;i<3;i++) cross(a,.705,.936,v+i*.088-.088,.114,f.eastTomb?gold:red);
    taper(a,1.135,f.eastTomb?1.673:1.475,v,.387);
    if(f.eastPalm||f.eastPentecost||f.eastChristmas) branches(a,4.184,.8,s*4.39,2.057,f.eastChristmas);
    if(f.eastTomb||f.eastEaster||f.eastAssumption) flowers(a,4.238,.8,s*1.871,1.18,ivory,32+s,f.detailed);
  }
}
export function churchFeasts(f) {
  surface(0);
  const [[x,z],,,,[gx,gz]]=churchLots;
  latinChurch(frame(x,z),f);
  cerkiew(frame(gx,gz),f);
  surface(0);
}
