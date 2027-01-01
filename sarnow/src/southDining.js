import {drop,swag} from './looms.js';
// Plate XXXII, 4 and 5. Ten guests along each side, leaving both ends
// clear of the doors from the anteroom and the two serving pantries.
import {suite} from './southFittings.js';
import {quad} from './mesh.js';
import {cover,posy,linen,compote,decanters,diningChair,cruet} from './salons.js';

export const dining=suite(true);
const {place,detail,lamp,rug}=dining;
const damask=0xfff8e5, oak=0x674638, gilt=0xb39262, silver=0xc5ccce;
const e=5.31,s=15.675;
place(e,s,'S',2.08,7.6,(f,w,d)=>{
  const {B,use}=f;
  for(const i of [-1,1]) for(const j of [-3.48,0,3.48]) {
    B(.86*i,j,0,.119,.119,.741,oak);
    B(.86*i,j,.079,.151,.151,.076,0x483329);
  }
  linen(f,w,d,true);
  for(const side of [-1,1]) compote(f,side*3.02,.828);
  use(123);
  B(0,0,.822,.44,7.52,.006,0x9b8974);
  for(const i of [-1,1]) B(.188*i,0,.828,.012,7.52,.003,gilt);
});
rug(e,s,4.62,8.88,0x61544a,false,'wilton');
for(const side of [-1,1]) {
  for(let j=0;j<10;j++) {
    const south=s+(j-4.5)*.76;
    place(e+side*1.39,south,side>0?'W':'E',.517,.517,diningChair,true);
    detail(e+side*.782,south,side>0?'E':'W',f=>cover(f,true));
  }
  lamp(e,s+side*1.93,true);
  detail(e,s+side*1.93,'S',candelabrum);
  for(const i of [-1,1]) detail(e,s,'S',f=>cruet(f,i*.355,side*1.13));
}
detail(e,s,'S',f=>posy(f,.828));
place(2.26,11.02,'E',.96,.98,'stove',0xeeddb3);
for(const y of [13.14,18.79]) {
  place(1.988,y,'E',2.24,.722,'chest',oak);
  if(y<15) place(1.56,y,'E',1.84,.08,'picture','palace');
  else detail(1.988,y,'E',plateDresser);
  detail(1.988,y,'E',f=>{
    const {R,B,use}=f;
    if(y<15) return decanters(f,.95);
    use(69);
    B(0,0,.95,1.28,.462,.034,silver);
    for(const x of [-.37,.37]) {
      R(x,0,.984,.167,.131,.236,silver,14);
      R(x,0,1.115,.237,.102,.055,0xe2ddcb,14);
      R(x,0,1.115,.242,.013,.242,gilt,16);
      R(x,0,1.217,.048,.024,.028,gilt);
      R(x,0,1.241,.028,.044,.05,gilt);
      for(const i of [-1,1]) {
        scroll((a,b,h)=>f.p(x+b,a,h),[[.195,1.075],[.245,1.103],[.284,1.094],[.287,1.065],[.245,1.047],[.188,1.049]]
          .map(([z,h])=>[0,i*z,h]),.011);
      }
      serviceSpoons(f,Math.sign(x)*.835);
    }
  });
}
place(3.61,10.23,'S',1.25,.08,'picture',0xa78254);
place(7.62,10.23,'S',1.88,.08,'picture',0x68795b);
place(5.94,21.11,'N',1.42,.08,'mirror');
for(const y of [11.3,14.7,18.9]) detail(y<13?11.99:8.99,y,'W',({B,p,use})=>{
  for(const i of [-1,1]) {
    drop(p,use,i,0,[[.071,.968,.41,.058],[.33,.977,.39,.047],
      [1.5,.98,.262,.027],[4.79,.965,.49,.059]],0x705953,'rep');
    use(69);
    B(i*.98,0,1.459,.288,.112,.06,gilt);
  }
  B(0,0,4.775,2.72,.207,.076,gilt);
  swag(p,use,2.61,.099,4.78,.275,0x705953,'rep');
});

// Sweep a round section in the local vertical plane. The same profile
// gives the branches of the lights and the loop handles on the covers.
function scroll(p,points,radius) {
  let prev;
  for(let i=0;i<points.length;i++) {
    const [x,z,y]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(i+1,points.length-1)];
    const angle=Math.atan2(b[2]-a[2],b[1]-a[1]);
    const next=[];
    for(let j=0;j<6;j++) {
      const t=j*Math.PI/3,r=radius*Math.sin(t);
      next.push(p(x+radius*Math.cos(t),z-r*Math.sin(angle),y+r*Math.cos(angle)));
    }
    if(prev) for(let j=0;j<6;j++) {
      const k=(j+1)%6;
      quad(prev[j],prev[k],next[k],next[j],gilt);
    }
    prev=next;
  }
}

function candelabrum({R,p,use}) {
  use(69);
  R(0,0,.828,.13,.024,.128,gilt,16);
  R(0,0,.852,.111,.041,.052,0xd6b879,12);
  R(0,0,.893,.045,.135,.022,gilt);
  R(0,0,1.028,.038,.059,.057,0xe1bd79);
  R(0,0,1.087,.057,.037,.026,gilt);
  R(0,0,1.124,.026,.21,.016,gilt);
  for(const i of [-1,1]) {
    scroll(p,[[0,1.06],[.074,1.012],[.15,1.005],[.215,1.04],[.247,1.103],
      [.236,1.154],[.212,1.187],[.212,1.224]].map(([z,h])=>[0,i*z,h]),.013);
    scroll(p,[[.11,1.009],[.133,1.06],[.121,1.104],[.078,1.116],
      [.056,1.089],[.076,1.065]].map(([z,h])=>[0,i*z,h]),.008);
  }
  for(const z of [-.212,0,.212]) {
    const h=z?1.221:1.33,length=z<0?.218:z?.226:.242;
    use(69);
    R(0,z,h,.024,.024,.065,gilt,12);
    R(0,z,h+.024,.065,.008,.065,0xe4c584,12);
    R(0,z,h+.032,.028,.048,.033,gilt);
    use(0);
    R(0,z,h+.08,.022,length,.018,damask,8);
    R(0,z,h+.08+length,.003,.013,.002,0x45312a,5);
  }
}

// Spare serving spoons laid in the baize at the ends of the slab.
function serviceSpoons({B,R,use},x) {
  use(61);
  B(x,0,.95,.266,.47,.025,oak);
  use(0);
  B(x,0,.975,.246,.448,.004,0x334d42);
  use(69);
  for(const i of [-1,1]) {
    const u=x+i*.055;
    B(u,.049,.979,.019,.27,.009,silver);
    R(u,.17,.979,.021,.009,.021,silver,8);
    R(u,-.114,.979,.032,.015,.049,silver,10);
    R(u,-.114,.994,.041,.002,.041,0x879392,10);
  }
}

// The dresser grows out of the existing base. Its shallow gallery leaves
// the whole front of the slab available for the two covered dishes.
function plateDresser({B,R,use}) {
  B(0,-.309,.95,2.18,.07,1.75,0x402b23);
  for(const i of [-1,1]) {
    B(i*1.045,-.174,.95,.082,.265,1.726,oak);
    R(i*1.043,-.042,.95,.068,.112,.048,oak);
    R(i*1.043,-.042,1.062,.042,1.492,.035,0x885437);
    R(i*1.043,-.042,2.554,.042,.094,.082,gilt);
    R(i*1.043,-.148,2.792,.073,.15,.017,oak);
  }
  B(0,-.174,2.648,2.242,.342,.081,oak);
  B(0,-.174,2.729,2.308,.364,.063,0x906040);
  for(const y of [1.448,2.032]) {
    use(61);
    B(0,-.143,y,2.013,.287,.049,oak);
    B(0,.004,y+.009,2,.013,.012,gilt);
    use(0);
    for(let j=-3;j<=3;j++) {
      const x=j*.277,h=y+.049;
      if((j===0 || Math.abs(j)===3) && y>2) {
        R(x,-.137,h,.068,.162,.12,0xf2e9d4);
        R(x,-.137,h+.162,.12,.119,.056,0x284758);
        R(x,-.137,h+.281,.056,.067,.077,damask);
        R(x,-.137,h+.348,.077,.012,.077,gilt);
      } else {
        for(let k=0;k<3+(j&1);k++) {
          R(x,-.134,h+k*.039,.083,.033,.117,damask,12);
          R(x,-.134,h+k*.039+.033,.117,.006,.117,0x284758,12);
        }
      }
    }
  }
}

// Marble slab for dishing up, plate racks, salvers, and a hot cupboard.
// The pantry door at 3.43 leads straight to the turn from C.
for(const x of [3.46,7.37]) lamp(x,24.77);
place(2.04,26.47,'E',1.97,.76,'chest',oak);
// Three stacks of napery tied in blue tape.
detail(2.04,26.47,'E',({B,use})=>{
  use(0);
  for(const [x,n] of [[-.593,4],[0,2],[.58,3]]) {
    for(let i=0;i<n;i++) {
      B(x+.009*(i%2),0,.95+i*.068,.486,.51,.066,i%2?damask:0xeaddc6);
      B(x,.256,.969+i*.068,.471,.006,.01,0xcbbda6);
    }
    B(x,0,.95,.034,.529,.068*n,0x446079);
  }
});
place(2.04,22.36,'E',1.35,.76,'press',oak);
place(4.92,26.39,'W',1.83,.73,'table',oak);
detail(4.92,26.39,'W',({B,R,use})=>{
  use(0);
  B(0,0,.79,1.88,.75,.075,damask);
  for(const x of [-.56,0,.56]) {
    R(x,0,.865,.197,.058,.216,silver,12);
    R(x,0,.923,.202,.148,.089,silver,12);
    R(x,0,1.071,.029,.058,.044,oak,8);
  }
});
place(8.74,24.61,'W',4.83,.53,'shelf',oak);
detail(8.74,24.61,'W',({R,B,use})=>{
  use(0);
  for(let i=0;i<4;i++) for(let j=-3;j<=3;j++) {
    if((i+j)%3===0) B(j*.62,0,.2+i*.44,.521,.38,.216,damask);
    else {
      R(j*.62,0,.2+i*.44,.128,.114,.161,0xd2d2bb);
      R(j*.62,0,.314+i*.44,.164,.027,.184,damask);
      R(j*.62,0,.341+i*.44,.16,.008,.16,0x406286);
    }
  }
});
place(6.27,22.81,'E',1.82,.75,'chest',oak);
// A baize-lined cutlery tray beside the two silver cups.
detail(6.27,22.81,'E',({B,R,use})=>{
  B(-.425,0,.95,.759,.486,.072,oak);
  use(0);
  B(-.425,0,1.022,.716,.444,.005,0x304f40);
  for(const i of [-1,1]) {
    B(-.425+i*.1225,0,1.027,.017,.457,.024,oak);
    const x=i*.197+.413;
    R(x,0,.95,.094,.047,.064,silver);
    R(x,0,.997,.071,.14,.154,silver,12);
    R(x,0,1.137,.136,.004,.136,0x83847d,12);
    B(x+.15,0,1.079,.113,.033,.028,gilt);
  }
  for(let i=0;i<12;i++) {
    const x=-.425+(Math.floor(i/4)-1)*.245+(i%4-1.5)*.05;
    B(x,.034,1.027,.018,.248,.012,silver);
    B(x,-.13,1.027,.035,.105,.012,silver);
  }
});
place(6.27,26.44,'E',1.89,.75,'press',oak);

// Back lobby beyond the pantries, with the dish cupboards set well
// back from the turn into the south passage.
place(1.96,31.08,'E',3.58,.697,'press',oak);
place(6.17,29.57,'E',1.79,.68,'chest',oak);
place(8.76,32.35,'W',2.31,.68,'table',oak);
detail(8.76,32.35,'W',({B,R,use})=>{
  use(0);
  for(const x of [-.66,0,.66]) {
    B(x,0,.79,.55,.42,.071,damask);
    R(x,0,.861,.172,.039,.198,silver,12);
  }
});
lamp(3.71,31.29);
lamp(7.85,32.52);
