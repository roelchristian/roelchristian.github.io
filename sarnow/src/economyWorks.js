import {rooms} from './workingRooms.js';
import {furnish} from './roomFittings.js';
import {worksBuildings,worksEquipment,officeFit,officeLevels} from './economyWorksPlan.js';
import {terrain} from './estate.js';
import {frame} from './buildings.js';
import {quad,ring,surface,tint,tri} from './mesh.js';
import {register,roomCell} from './exteriorDetail.js';
import {inscription} from './lettering.js';

const lime=0xe4d7b9,brick=0xa45d44,stone=0x928678,iron=0x3e3b33,oak=0x64432e,pine=0xa47850,slate=0x505655;
const signs={rent:'ZARZĄD DÓBR SARNOWSKICH',pay:'KASA I WAGA',records:'ARCHIWUM',spirit:'GORZELNIA',butter:'MAŚLARNIA',forester:'LEŚNICZÓWKA'};
// Plinths follow the slope even where the higher wall backs into the bank.
function datum([x,z,w,d,a]){
  const s=Math.sin(a),c=Math.cos(a);
  const levels=[terrain(x,z)];
  for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
    levels.push(terrain(x+u*c-v*s,z+u*s+v*c));
  return [Math.min(...levels)-.5,Math.max(...levels)+.12];
}
export function building({kind,lot}){
  if(kind==='office')return countingHouse(lot);
  const [x,z,w,d,a]=lot,[low,y]=datum(lot);
  const {p,block,roof,bay}=frame(x,y,z,a);
  const spirit=kind==='spirit',plant=spirit||kind==='boiler';
  const admin=kind==='rent',villa=kind==='villa',pay=kind==='pay';
  const fire=kind==='fireDepot';
  const quarters=kind==='clerks'||kind==='quarters'||kind==='tenement',stable=fire||['feed','coach','cask','moulding'].includes(kind);
  const timber=stable||['bunkhouse','guard','fisher'].includes(kind);
  const masonry=plant||kind==='tenement',H=admin?7.74:kind==='clerks'?5.52:villa?4.05:pay?3.6:spirit?6.2:plant?4.5:stable?3.6:3.16;
  const D=d/2,W=w/2,colour=admin?0xdbc398:masonry?brick:timber?0x926949:lime;
  const cover=plant||kind==='rent'?slate:masonry||kind==='butter'?0x944e38:0x675446;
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
    if(pay){
      const u=1.51-W;
      block((left+u-1)/2,.14,D-.14,u-1-left,H-.14,.28,colour);
      block((l+u+1)/2,.14,D-.14,l-u-1,H-.14,.28,colour);
      block(u,.14,D-.14,2,.91,.28,colour);
      block(u,2.26,D-.14,2,H-2.26,.28,colour);
    }else block((left+l)/2,.14,D-.14,l-left,H-.14,.28,colour);
    // Business callers go directly into the study, clear of the family hall.
    const end=villa?9.85-width/2:right;
    block((b+end)/2,.14,D-.14,end-b,H-.14,.28,colour);
    if(villa){
      const edge=end+width;
      block((edge+right)/2,.14,D-.14,right-edge,H-.14,.28,colour);
      block(9.85,.14+height,D-.14,width,H-height-.14,.28,colour);
    }
    block(u,.14+height,D-.14,width,H-height-.14,.28,colour);
    surface(0);
    for(const u of villa?[0,9.85]:[centre+door]){
      for(const edge of [u-width/2,u+width/2])block(edge,.14,D-.14,.095,height,.41,oak);
      block(u,.14+height,D-.14,width+.31,.13,.43,oak);
      const grade=terrain(...r.point(u-centre,D+r.run))-y;
      const count=Math.max(2,Math.ceil((.14-grade)/.19));
      if(fire){
        // Wheels leave the shed over flush stone pitching. The same run
        // and corner levels drive the pedestrian ramp in workingRooms.
        const R=width/2+.18;
        const end=s=>p(s*R,terrain(...r.point(s*R,D+r.run))-y+.018,D+r.run);
        quad(p(-R,.14,D),p(R,.14,D),end(1),end(-1),stone);
        for(const s of [-1,1])
          quad(p(s*R,.14,D),end(s),p(s*R,low-y,D+r.run),p(s*R,low-y,D),stone);
      }else for(let i=0;i<count;i++){
        const t=r.run/count;
        block(u,grade-.36,D+t*(i+.5),width+.35,.36+(.14-grade)*(1-i/count),t+.002,stone);
      }
    }
    const loft=kind==='clerks';
    furnish(r,p,block,admin?3.8:loft?2.94:H);
    if(loft){
      const s=Math.sign(door),top=frame(x,y+2.94,z,a);
      furnish({...r,fit:r.upper,upperDeck:true},top.p,top.block,2.57);
      block(centre-s*.755,2.91,0,4.49,.17,9.52,oak);
      for(const [v,depth] of [[-3.5,2.52],[3.2,3.12]])
        block(centre+s*2.245,2.91,v,1.51,.17,depth,oak);
      const edge=centre+s*2.17;
      for(let i=0;i<17;i++){
        const h=.14+2.94*(i+1)/17,v=1.64-3.88*i/17;
        quad(p(edge-.61,h,v),p(edge+.61,h,v),p(edge+.61,h,v-3.88/17),p(edge-.61,h,v-3.88/17),pine);
        quad(p(edge-.61,h,v),p(edge+.61,h,v),p(edge+.61,h-2.94/17,v),p(edge-.61,h-2.94/17,v),oak);
      }
    }
    if(admin){
      const top=frame(x,y+3.8,z,a);
      furnish({...r,fit:r.upper,upperDeck:true},top.p,top.block,3.8);
      // Continuous side galleries, rear landing and a clear stair opening.
      for(const side of [-1,1])block(side*8.1,3.74,0,13.68,.2,14.64,oak);
      block(0,3.74,-6.31,2.52,.2,2.02,oak);
      block(0,3.74,3.66,2.52,.2,7.32,oak);
      for(let j=0;j<22;j++)block(0,.14,-(j+.5)*5.3/22,2.47,3.8*(j+1)/22,5.3/22+.001,oak);
      roomCell(p(0,3.8,0),18,()=>{
        surface(0);
        for(const h of [.14,3.94])for(const s of [-1,1])for(const v of [-1.3,1.3]){
          for(const u of [6.7,12.05]){
            block(s*u,h+2.42,v,1.8,1.2,.16,lime);
            block(s*u,h+2.37,v,1.95,.15,.27,oak);
            for(const k of [-1,1])block(s*u+k*.83,h,v,.11,2.42,.25,oak);
          }
        }
        for(let j=0;j<22;j++)for(const s of [-1,1]){
          block(s*1.15,1.06+3.8*(j+1)/22,-(j+.5)*5.3/22,.09,.09,.27,pine);
        }
      });
    }
    surface(timber?52:masonry?0:50,Math.min(127,Math.max(0,Math.round((y+12)*2))));
  }
  surface(52);if(kind!=='clerks')block(0,H-.23,0,w+.32,.21,d+.32,oak);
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
    roomCell(at(0,.6,0),2,()=>{
      surface(0);
      pane(-r-.07,-.07,r+.07,height+.07,-.29,oak);
      pane(-r,0,r,height,-.30,0xb4c5bd);
      pane(-.03,0,.03,height,-.31,oak);
      pane(-r,height*.56,r,height*.56+.05,-.315,oak);

      flat(-.033,0,.033,height,.06,plant?iron:lime);
      flat(-r,.59*height,r,.59*height+.049,.065,plant?iron:lime);
    });
    flat(-r-.11,-.1,r+.11,height+.1,.021,timber?oak:lime);
    flat(-r,0,r,height,.041,0x314347);
    register(at(0,.6,0),2,()=>{
      surface(0);
      for(const j of [-.5,.5])flat(r*j,0,r*j+.028,height,.07,plant?iron:lime);
      for(let j=1;j<4;j++)flat(-r,j*height/4,r,j*height/4+.023,.08,plant?iron:lime);
      block(u,h-.14,side*(D+.11),width+.36,.12,.29,stone);
    });
  }
  if(quarters){
    for(const {centre:u,door} of units){
      const s=Math.sign(door);
      window(u-s*1.22,1);window(u,-1);
      if(kind==='clerks')for(const side of [-1,1])window(u,side,3.68,1.09,1.12);
      block(u+door,2.54,D+.26,1.75,.12,.68,oak);
    }
  }else{

    const n=Math.max(1,Math.floor((w-3)/6));
    for(const side of [-1,1]){
      if(side<0)window(0,side);
      if(admin)window(0,side,4.81,1.95,1.44);
      for(let i=1;i<=n;i++)for(const s of [-1,1]){
        const u=s*(W-1.51)*i/n;
        if(villa&&side>0&&u>9)continue;
        if(admin){
          window(u,side,1.04,1.81,1.44);
          window(u,side,4.81,1.95,1.44);
        }else if(pay&&side>0&&s<0){
          for(const k of [-3,-2,-1,0,1,2,3])block(u+k*.245,1.42,D,.035,.84,.035,iron);
          block(u,1.40,D,2,.046,.052,iron);
          block(u,1.01,D+.26,2.4,.09,.63,oak);
          for(const k of [-1,1])block(u+k*1.49,1.03,D+.09,.92,1.26,.09,0x42594b);
        }else window(u,side,stable?1.9:1.03,stable?.69:plant?2.3:1.35,plant?1.56:1.12);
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
  if(admin||villa||pay){
    const cream=0xf0e4c9,green=0x395243;
    block(0,H-.43,0,w+.62,.17,d+.62,cream);
    if(villa)roomCell(p(0,2,0),14,()=>{
      surface(0);
      for(const side of [-1,1])for(const u of [-8.3,-3.5,3.5,8.3]){
        block(u,2.61,side*1.23,1.63,1.44,.16,lime);
        block(u,2.54,side*1.23,1.84,.13,.25,oak);
        for(const edge of [-.78,.78])block(u+edge,.14,side*1.23,.09,2.4,.23,oak);
      }
    });
    if(admin){
      block(0,3.84,0,w+.4,.21,d+.4,cream);
      for(const u of [-14.75,-2.12,2.12,14.75])block(u,.18,D,.48,H-.56,.29,cream);
      block(0,7.46,D-.66,3.48,1.93,1.74,cream);
      roof(0,9.39,D-.66,3.96,2.14,.97,.1,.1,slate);
      const face=(a,r,h)=>p(r*Math.sin(a),8.45+r*Math.cos(a),D+h);
      for(let j=0;j<24;j++){
        const a=j*Math.PI/12;
        tri(face(0,0,.24),face(a,.84,.24),face(a+Math.PI/12,.84,.24),cream);
      }
      roomCell(p(0,8.45,D),2,()=>{
        for(let j=0;j<12;j++){
          const a=j*Math.PI/6;
          quad(face(a-.033,.61,.25),face(a+.033,.61,.25),face(a+.033,.76,.25),face(a-.033,.76,.25),green);
        }
      });
    }
    const span=villa?10:pay?11:4.68;
    const level=admin?2.86:pay?2.75:3.13;
    block(0,level,D+1.14,span,.14,2.63,green);
    for(const s of [-1,1])for(const k of admin?[1]:[.36,1]){
      const u=s*k*(span/2-.19);
      block(u,low-y,D+2.12,.18,level+y-low,.18,villa?cream:oak);
      block(u,level-.22,D+2.12,.33,.22,.33,cream);
    }
    if(pay){
      block(3.34,.48,D+.75,3.35,.12,.45,oak);
      for(const u of [2.2,4.52])block(u,low-y,D+.75,.11,.48+y-low,.35,oak);
    }
    if(villa)for(const s of [-1,1]){
      block(s*3,low-y,D+1.16,4,y-low+.14,2.32,stone);
      block(s*3,1.01,D+2.22,4,.08,.1,cream);
      register(p(s*3,.6,D+2),3,()=>{
        for(let j=0;j<15;j++)block(s*(1.08+.27*j),.14,D+2.22,.063,.87,.065,cream);
      });
    }
  }
  if(signs[kind]){
    const h=admin?3.27:pay?3:spirit?3.47:2.6;
    block(0,h-.09,D+.21,admin?7.58:3.2,.51,.08,0x32483d);
    roomCell(p(0,h,D),4,()=>inscription(signs[kind],(u,v)=>p(u*.031,h+v*.031,D+.263),0xf6e6ba,admin?225:95,true));
  }
  if(admin||spirit||fire)publicBusiness(kind,p,block,D);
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
// A painted board on the public side of each threshold. Keep the more
// costly serifs, individual papers and survey lines in the near cells.
function publicBusiness(kind,p,B,D){
  const green=0x354d42,cream=0xf3e5bb,red=0x853627;
  function board(u,h,v,w,caption,side=1,colour=green){
    B(u,h,v,w,.34,.054,oak);
    B(u,h+.025,v+side*.03,w-.053,.29,.018,colour);
    inscription(caption,(x,y)=>p(u+side*x*.019,h+.081+y*.019,v+side*.044),cream,(w-.14)/.019,true);
  }
  if(kind==='rent'){
    roomCell(p(-7,1.7,0),12,close=>{
      surface(0);
      // The entrance and stairs still serve the business office above.
      // Read the four plaques from the central cross passage.
      for(const [u,s,name] of [[-12.05,1,'POCZEKALNIA'],[-6.7,1,'KANCELARYA'],
        [-6.7,-1,'REGISTRATURA'],[-12.05,-1,'PRZEŁOŻONY']])
        board(u,2.72,1.18*s,2.19,name,-s);
      board(-5.18,2.12,-1.415,1.72,'SKŁAD AKT',-1);
      // Public notices behind the waiting benches on the solid end wall.
      B(-14.658,1.19,4.18,.104,1.54,3.46,oak);
      B(-14.597,1.26,4.18,.031,1.4,3.31,green);
      for(let i=0;i<5;i++){
        const v=2.98+i*.59,h=1.53+(i%3)*.1;
        B(-14.574,h,v,.015,.81,.49,i===1?0xe6d1ad:cream);
        if(close){
          B(-14.563,h+.62,v,.012,.036,.28,iron);
          for(let j=0;j<7;j++)B(-14.563,h+.54-j*.052,v,.012,.011,.31-(i+j)%3*.033,oak);
          B(-14.563,h+.08,v-.12,.015,.062,.065,red);
        }
      }
      // District outline and folded cadastral sheets in the principal's room.
      B(-14.657,1.17,-3.76,.12,1.78,2.51,oak);
      B(-14.59,1.23,-3.76,.032,1.65,2.38,cream);
      if(close){
        for(let i=0;i<7;i++){
          B(-14.57,1.26+i*.243,-3.76,.014,.012,2.37,0xbba781);
          B(-14.57,1.24,-4.82+i*.36,.014,1.63,.011,0xbba781);
          const v=-4.55+i*.259,h=1.5+.24*Math.sin(i)+i*.122;
          B(-14.562,h,v,.015,.115+i%2*.08,.227,i%2?green:0xb79567);
        }
      }
    });
    roomCell(p(-1.32,1.84,D),3,()=>{
      surface(0);
      board(-1.29,1.92,D+.03,1.12,'PRZEŁOŻEŃSTWO');
      board(-1.29,1.58,D+.03,1.12,'OBSZARU DWORSKIEGO');
    });
  }else if(kind==='spirit'){
    roomCell(p(13.9,1.6,-2.52),5,()=>{
      surface(0);
      B(13.89,3.06,-2.54,3.81,.12,6.5,oak);
      B(13.58,2.36,.64,1.54,.71,.15,0xb18a60);
      for(const u of [12.84,14.32])B(u,.14,.64,.092,2.31,.216,oak);
      B(13.58,2.33,.64,1.66,.115,.238,oak);
      board(13.58,2.54,.736,2.7,'KONTROLA SKARBOWA');
    });
    roomCell(p(1.97,1.77,D),3,()=>{
      surface(0);
      board(2.22,1.85,D+.044,1.47,'KONTROLA');
      board(2.22,1.51,D+.044,1.47,'SKARBOWA');
    });
  }else{
    surface(0);
    // Iron-hung alarm bell projects clear of the wide cart doors.
    for(const u of [-1.47,1.47])B(u,.14,D+.033,.14,3.19,.19,red);
    B(0,3.04,D+.056,3.3,.35,.15,red);
    B(2.04,2.89,D+.36,.12,.13,.84,oak);
    B(2.04,2.24,D+.08,.11,.66,.14,oak);
    ring(...p(2.04,2.58,D+.66),.157,.31,.082,0x986239);
    ring(...p(2.04,2.5,D+.66),.22,.08,.157,0xb68240);
    ring(...p(2.04,2.425,D+.66),.042,.097,.044,iron);
    roomCell(p(0,2,D),5,close=>{
      surface(0);
      board(0,3.04,D+.152,3.11,'SZOPA OGNIOWA',1,red);
      if(close){
        for(const u of [-1.48,1.48])for(const h of [.33,2.68])B(u,h,D+.15,.21,.079,.058,iron);
        B(2.04,1.28,D+.66,.026,1.16,.026,oak);
        B(2.04,1.21,D+.66,.056,.082,.056,iron);
      }
    });
  }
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
        for(const v of trees?[-4,-2,0,2]:[-6,-4,-2,0,2,4]){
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
    case 'screen':
      base(1.47,0x425536);break;
    case 'standard':
      base(.46,stone);post(0,0,8.9,.095);
      block(0,8.9,0,.19,.22,.19,0xc4a064);break;
    case 'lime':case 'orchard':{
      const large=kind==='lime',r=large?2.73:1.61;
      for(const v of large?[0]:[-3.7,0,3.7]){
        const [X,,Z]=p(0,0,v),g=terrain(X,Z);
        ring(X,g-.16,Z,r*.08,r*1.5,.12,oak,6);
        ring(X,g+r,Z,r*.56,r*.96,r,0x495e35,7);
        ring(X,g+r*1.96,Z,r,r*1.29,.15,0x617844,7);
      }
      break;
    }
    case 'trough':
      base(.72,stone);block(0,.72,0,w-.24,.015,d-.24,0x547575);break;
    case 'privies':
      base(2.36,oak);roof(0,2.36,0,w+.51,d+.52,.66,w,.12,slate);
      for(const u of [-1,1])block(u,.06,d/2,1.06,2,.08,pine);break;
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
  // The clerk looks towards +v. Keep the small, flat details on single
  // faces so that ruled paper and veneer do not cost six faces per stroke.
  const sides=[-1,1],ink=0x493e36,gilt=0xd4b477,walnut=0x75492f;
  function line(pt,x,y,X,Y,w,c){
    const k=w/(2*Math.hypot(X-x,Y-y)),a=(Y-y)*k,b=(x-X)*k;
    quad(pt(x+a,y+b),pt(X+a,Y+b),pt(X-a,Y-b),pt(x-a,y-b),c);
  }
  const top=h=>(x,z)=>p(x,h,z);
  const front=z=>(x,h)=>p(x,h,z);
  function dial(pt,x,y,r,colour){
    for(let j=0;j<24;j++){
      const t=j*Math.PI/12,l=t+Math.PI/12;
      tri(pt(x,y),pt(x+r*Math.cos(t),y+r*Math.sin(t)),pt(x+r*Math.cos(l),y+r*Math.sin(l)),colour);
    }
  }
  // A narrow woven drugget stops short of the public counter.
  B(0,.002,2.22,1.47,.006,5.46,0x773d32);
  register(p(0,.01,2.22),3,()=>{
    const mat=top(.009);
    for(const s of sides){
      for(const x of [.59,.68])line(mat,s*x,-.48,s*x,4.92,.018,gilt);
      for(let i=0;i<26;i++){
        const z=-.43+i*.205;
        line(mat,s*.595,z,s*.675,z+.095,.018,cream);
        line(mat,s*.675,z+.095,s*.595,z+.19,.018,cream);
      }
    }
    for(let j=0;j<9;j++){
      const z=-.17+j*.598;
      for(const s of sides)for(const t of sides)
        line(mat,0,z+s*.24,t*.33,z,.033,0xb97c50);
      quad(...[[0,-.13],[.17,0],[0,.13],[-.17,0]].map(([x,d])=>mat(x,z+d)),green);
    }
  });
  for(const s of sides){
    // Deep plaster cornice and painted frieze returned into each room.
    for(const [h,r,c] of [[3.56,.048,green],[3.79,.08,cream],[3.85,.13,0xccb592]]){
      B(0,h,s*(5.06-r/2),22.1,.062,r,c);
      for(const x of [11.06-r/2,4.745-r/2,4.955+r/2])B(s*x,h,0,r,.062,10.12-2*r,c);
    }
    for(let j=-3;j<=3;j++){
      if(!j&&s>0)continue;
      const x=j*3.3;
      register(p(x,2,s*5),1.5,()=>{
        for(const t of sides){
          B(x+t*.73,1.015,s*5.025,.12,2.12,.073,cream);
          B(x+t*.79,1.015,s*4.985,.025,2.12,.03,0xb69872);
        }
        B(x,3.085,s*5,1.72,.105,.14,cream);
        B(x,3.19,s*4.97,1.81,.042,.19,0xcaba98);
        // Linen roller shades, drawn to different heights.
        const drop=.24+.09*((j+4+s)%4);
        B(x,3.06-drop,s*5.15,1.33,drop,.027,0xdbcaa4);
        B(x,3.04-drop,s*5.15,1.34,.031,.043,oak);
        B(x+.56,2.07,s*5.12,.009,.98,.009,dark);
        round(x+.56,2.01,s*5.12,.021,.06,.009,brass);
      });
    }
    // Architraves and room names, visible from the public office.
    const q=4.85*s;
    B(q,2.59,0,.39,.09,2.22,dark);
    B(q-s*.15,2.79,0,.1,.31,1.48,oak);
    register(p(q,2,0),2,()=>{
      for(const t of sides){
        B(q,0,t*1.012,.35,.27,.22,dark);
        B(q,.27,t*.98,.33,2.19,.057,pine);
        B(q,2.39,t*.97,.37,.09,.2,dark);
      }
      inscription(s>0?'KASA':'POMIARY',(i,j)=>p(q-s*.203,2.855+j*.019,s*i*.019),gilt,67,true);
    });
  }
  // Weight-driven regulator between rear windows, above the writing desk.
  const cx=-1.65;
  B(cx,1.57,-4.95,.59,1.59,.23,dark);
  B(cx,1.64,-4.82,.47,1.42,.04,0x343834);
  for(const h of [1.53,3.14])B(cx,h,-4.92,.73,.08,.32,walnut);
  register(p(cx,2.4,-4.8),1,()=>{
    for(const s of sides){
      B(cx+s*.26,1.63,-4.79,.055,1.47,.08,pine);
      round(cx+s*.21,3.22,-4.9,.054,.115,.017,brass);
    }
    B(cx,1.86,-4.774,.019,.73,.019,brass);
    dial(front(-4.75),cx,1.86,.117,brass);
    dial(front(-4.746),cx,1.86,.092,gilt);
    dial(front(-4.74),cx,2.8,.255,brass);
    dial(front(-4.736),cx,2.8,.232,cream);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,X=Math.cos(a),Y=Math.sin(a);
      line(front(-4.732),cx+.18*X,2.8+.18*Y,cx+.217*X,2.8+.217*Y,.015,ink);
    }
    line(front(-4.727),cx,2.8,cx-.119,2.86,.019,ink);
    line(front(-4.726),cx,2.8,cx+.145,2.89,.012,ink);
  });
  // A rod-mounted field sketch on the survey room end wall. This is
  // a working diagram, separate from the estate atlas.
  B(-11.017,1.28,2.69,.054,1.83,2.68,0xcfba91);
  for(const y of [1.24,3.09])B(-10.99,y,2.69,.112,.078,2.88,walnut);
  register(p(-11,2.2,2.69),1.8,()=>{
    const plane=x=>(z,h)=>p(x,h,z);
    const sheet=plane(-10.982),road=plane(-10.974);
    for(const s of sides){
      line(sheet,1.43,2.18+s*.806,3.95,2.18+s*.806,.014,oak);
      line(sheet,2.69+s*1.26,1.37,2.69+s*1.26,2.99,.014,oak);
    }
    const node=(i,j)=>[1.51+i*.29+.046*Math.sin(j+i),1.49+j*.27+.058*Math.cos(i+j)];
    for(let i=0;i<8;i++)for(let j=0;j<5;j++){
      const a=node(i,j),b=node(i,j+1),c=node(i+1,j+1),d=node(i+1,j);
      quad(...[a,b,c,d].map(q=>sheet(...q)),[0xb1ad7b,0xdcc690,0xb8b079,0xe1cca5,0x8d986b][(i*3+j*7)%5]);
      line(road,...a,...b,.009,oak);
      line(road,...a,...d,.009,oak);
      if(j===2)line(plane(-10.966),...b,...c,.041,paper);
      if(j===2&&i>2&&i<7)line(plane(-10.962),b[0],b[1]+.08,b[0]+.095,b[1]+.08,.061,red);
    }
    for(const t of sides)line(plane(-11.032),2.69,3.49,2.69+t*1.19,3.16,.016,dark);
  });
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
  board(0,3,5.57,'STARA KANCELARYA',3.58);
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
        for(let j=0;j<8;j++)for(let k=-1;k<=1;k++){
          const y=.30+j*.26,c=(j+k)%2?0x829274:0x798d70;
          if(j>1||k)B(u+k*.3,y,v+.523,.283,.247,.025,c);
          B(u-Math.sign(u)*.468,y,v+k*.332,.024,.247,.315,c);
        }
        B(u,.361,v+.571,.394,.388,.016,0x272628);
        for(let i=-2;i<=2;i++)B(u+i*.06,.39,v+.586,.019,.108,.02,iron);
        B(u+.17,.54,v+.59,.22,.044,.058,brass);
      });
      continue;
    }
    if(kind==='safe'){
      B(u,0,v,W,1.62,D,iron);
      B(u,.11,v+.59,1,1.38,.07,0x535754);
      B(u,1.62,v,W+.05,.049,D+.05,iron);
      register(p(u,1,v),1.6,()=>{
        for(const t of sides){
          B(u+t*.42,.18,v+.634,.023,1.235,.019,iron);
          B(u,.795+t*.616,v+.634,.86,.023,.019,iron);
        }
        dial(front(v+.646),u-.11,.84,.108,brass);
        dial(front(v+.651),u-.11,.84,.074,iron);
        B(u-.11,.825,v+.669,.12,.029,.044,brass);
        B(u,1.188,v+.635,.34,.103,.023,brass);
        inscription('KASA',(i,j)=>p(u+i*.007,1.205+j*.007,v+.65),dark,43,true);
      });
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
      }else{
        B(u,2.24,v,W+.088,.083,D+.16,oak);
        B(u,2.323,v,W+.15,.043,D+.21,pine);
        for(const s of sides)B(u+s*(W/2-.046),0,v+.414,.092,2.24,.13,walnut);
        for(let j=0;j<5;j++){
          B(u,.07+j*.43,v+.39,W,.05,.12,pine);
          const pitch=(W-.22)/13,b=.12+j*.43;
          for(let i=0;i<13;i++){
            if((j===4&&i>9)||(j===1&&i===4))continue;
            const x=u+pitch*(i-6),r=(i*17+j*13+(u>5?3:0))%11;
            const H=.285+.008*r,c=[green,oak,red,dark,0x766348,0x594336][(j+Math.floor(i/3)+r%2)%6];
            B(x,b,v+.403,pitch-.009,H,.102,c);
            register(p(x,b,v),1,()=>{
              const face=front(v+.457);
              for(const y of [.041,H-.036])line(face,x-pitch*.44,b+y,x+pitch*.44,b+y,.009,gilt);
              line(face,x,b+.192,x,b+.247,pitch*.73,r%3?paper:0xd7bd89);
              for(let k=0;k<2;k++)line(front(v+.46),x-.032,b+.21+.018*k,x+.028-.007*(r%4),b+.21+.018*k,.006,ink);
            });
          }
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
      else {
        for(const t of sides)B(u+t*(W/2-.049),.47,v-.211,.062,.52,.061,walnut);
        B(u,.854,v-.21,W,.128,.06,walnut);
        B(u,.47,v-.21,.125,.385,.04,pine);
        B(u,.47,v+.012,W-.065,.033,D-.102,green);
      }
      register(p(u,.5,v),1.6,()=>{
        for(const t of sides){
          B(u+t*(W/2-.079),.178,v,.042,.055,D-.13,dark);
          B(u,.313,v+t*(D/2-.081),W-.119,.09,.061,walnut);
        }
        if(kind==='bench'){
          const x=u+Math.sign(u)*.23;
          B(x,.88,v,.09,.052,D+.036,dark);
          for(let j=-2;j<=2;j++)B(x-Math.sign(u)*.038,.545,v+j*.51,.021,.265,.441,walnut);
        }
      });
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
      // A washed parcel survey with a winding stream and roadside crofts.
      B(u,h,v,2.64,.018,1.37,paper);
      const sheet=top(h+.02);
      const bank=(i,s)=>[u-1.22+i*.152,v+.16*Math.sin(.57*i)+s*.042];
      for(let i=0;i<16;i++){
        const a=bank(i,-1),b=bank(i,1),c=bank(i+1,1),d=bank(i+1,-1);
        quad(...[a,b,c,d].map(q=>sheet(...q)),0x719499);
        for(const s of sides){
          const edge=j=>[bank(j,s)[0]+.06*Math.sin(j),v+s*.586];
          quad(...[bank(i,s),bank(i+1,s),edge(i+1),edge(i)].map(q=>sheet(...q)),
            [0xcdb984,0xa7ac77,0xdcc79b,0x94a17e,0xd9ba83][(i+3*s+5)%5]);
          line(top(h+.022),...bank(i,s),...edge(i),.006,oak);
        }
      }
      B(u+.49,h+.025,v,.056,.027,1.5,oak);
      register(p(u,h,v),2,()=>{
        const plot=top(h+.024);
        for(const s of sides){
          line(plot,u-1.255,v+s*.624,u+1.255,v+s*.624,.006,ink);
          line(plot,u+s*1.255,v-.624,u+s*1.255,v+.624,.006,ink);
        }
        line(plot,u-1.22,v-.47,u+1.21,v+.45,.034,paper);
        for(let i=0;i<10;i++){
          const x=u-.95+i*.093;
          B(x,h+.025,v-.29+i*.035,.044,.003,.064,red);
        }
        for(let i=0;i<27;i++)line(top(h+.054),u+.463,v-.71+i*.054,u+.48+(i%5?0:.018),v-.71+i*.054,.004,gilt);
        // Open dividers with a knurled hinge.
        for(const s of sides)line(top(h+.029),u-.67,v+.48,u-.62+s*.115,v+.19,.017,brass);
        round(u-.67,h+.025,v+.48,.024,.018,.024,brass);
        for(const s of sides)round(u+s*1.19,h+.025,v-.54,.061,.046,.045,iron);
      });
      continue;
    }
    if(kind==='till'){
      // Divided cash tray, loose coin and a packet of receipts.
      B(u,h,v,1.21,.05,.56,dark);
      for(let j=-2;j<=2;j++)B(u+j*.29,h+.05,v,.035,.075,.55,oak);
      for(const side of [-1,1])B(u,h+.05,v+side*.26,1.2,.075,.04,oak);
      for(let j=0;j<4;j++)for(const side of [-1,1])
        round(u+(j-1.5)*.29,h+.05,v+side*.1,.028,.017+.013*((j+side+1)%4),.028,j%2?brass:0xb4afa5);
      register(p(u,h,v),1.4,()=>{
        for(let i=0;i<4;i++){
          const x=u+(i-1.5)*.29;
          for(let j=0;j<=i+1;j++)round(x+.071,h+.05+j*.009,v-.047,.023,.008,.023,i%2?brass:0xb4afa5);
        }
        B(u+.807,h,v,.295,.018,.428,green);
        B(u+.807,h+.018,v,.263,.005,.38,paper);
        for(let j=0;j<10;j++)line(top(h+.025),u+.7,v-.16+j*.034,u+.91,v-.16+j*.034,.004,ink);
      });
      B(u-.83,h,v,.32,.13,.48,paper);
      B(u-.83,h+.13,v,.026,.006,.49,red);
      continue;
    }
    // Office furniture is finished on both the public and working faces.
    const counter=kind==='counter',base=h+(counter?0:.009);
    B(u,h-.106,v,W-.043,.032,D-.043,dark);
    if(counter){
      B(u,0,v+.34,W-.09,.105,.09,dark);
      B(u,.79,v+.34,W-.09,.095,.09,walnut);
      // Two letter trays and an attendant's bell at the receiving end.
      for(let j=0;j<2;j++){
        const x=u-2.58+j*.55;
        B(x,h,v,.49,.034,.56,dark);
        for(const s of sides)B(x+s*.23,h+.034,v,.03,.081,.56,pine);
        B(x,h+.034,v,.37,.027+.04*j,.48,paper);
        B(x,h+.061+.04*j,v,.028,.004,.49,j?green:red);
      }
      round(u+2.48,h,v,.105,.035,.105,dark);
      round(u+2.48,h+.035,v,.097,.078,.037,brass);
      round(u+2.48,h+.113,v,.018,.032,.021,iron);
    }else{
      B(u,h-.23,v+D/2-.065,W-.17,.125,.055,walnut);
      B(u,h-.22,v-D/2+.08,W-.18,.115,.055,oak);
    }
    // Morocco covers and a recessed gutter beneath the opened leaves.
    B(u,base,v,.72,.018,.47,red);
    for(const s of sides){
      B(u+s*.17,base+.018,v,.327,.052,.44,0xceb48b);
      B(u+s*.17,base+.07,v,.329,.004,.441,paper);
    }
    const pile=u+(counter?-1.06:-.87);
    for(let i=0;i<(counter?2:u>0?1:3);i++){
      const x=pile+i*.017,y=h+i*.073,c=[green,red,dark][i];
      B(x,y,v,.41,.073,.32,c);
      B(x+.006,y+.011,v+.01,.407,.051,.315,paper);
    }
    const lamp=u+.91;
    round(lamp,h,v+.16,.126,.036,.09,brass);
    round(lamp,h+.036,v+.16,.035,.192,.029,brass);
    round(lamp,h+.228,v+.16,.088,.093,.058,green);
    round(lamp,h+.321,v+.16,.145,.113,.076,cream);
    round(lamp,h+.434,v+.16,.043,.128,.032,0xd3cdb0);
    B(u+.486,base,v+.116,.182,.024,.155,dark);
    round(u+.486,base+.024,v+.116,.061,.081,.045,0x263838);
    register(p(u,h,v),counter?3.6:1.6,()=>{
      surface(0);
      if(counter){
        for(let i=-3;i<=3;i++){
          const x=u+i*.94;
          B(x,.192,v+.359,.67,.52,.023,walnut);
          for(const s of sides)B(x+s*.414,.11,v+.354,.042,.67,.044,pine);
        }
        B(u,.89,v+.376,W-.06,.024,.027,brass);
      }else{
        const x=u-W*.31;
        for(let i=0;i<3;i++){
          B(x,.089+i*.21,v-D/2+.028,.63,.184,.045,walnut);
          B(x,.11+i*.21,v-D/2,.53,.136,.017,0x855638);
        }
        for(const s of sides){
          B(u+.14+s*.609,base,v,.006,.002,.616,gilt);
          B(u+.14,base,v+s*.304,1.22,.002,.006,gilt);
        }
      }
      const rule=top(base+.076),script=top(base+.078);
      for(const s of sides){
        const x=u+s*.17;
        for(let j=0;j<12;j++){
          const z=v-.174+j*.031;
          line(rule,x-.145,z,x+.145,z,.0025,j===10?red:0xad9b80);
          if(j>=9+(s<0?1:0))continue;
          line(script,x-.132,z+.012,x-.072+.016*((j*7+s+6)%5),z+.012,.005,ink);
          if(j%4)line(script,x+.083,z+.012,x+.123,z+.012,.005,ink);
        }
        for(const dx of [-.093,.062,.109])line(rule,x+dx,v-.18,x+dx,v+.174,.003,red);
      }
      B(u,base+.02,v-.065,.012,.005,.405,red);
      round(u+.486,base+.105,v+.116,.048,.017,.048,brass);
      round(u+.486,base+.122,v+.116,.032,.003,.032,ink);
      line(top(base+.002),u+.392,v-.236,u+.607,v-.026,.016,dark);
      line(top(base+.003),u+.607,v-.026,u+.625,v-.008,.01,brass);
      for(const [y,r] of [[.038,.051],[.193,.049],[.31,.076],[.43,.081]])
        round(lamp,h+y,v+.16,r,.015,r,brass);
      // Sealing wax at intake, a counting slip in the cash room,
      // a draughtsman's square beside the surveyor's folio.
      const x=lamp-.01,z=v-.164;
      if(counter||Math.abs(u)<3){
        B(x,h,z,.264,.009,.182,paper);
        round(x,h+.009,z,.035,.008,.032,red);
        round(x+.185,h,z,.034,.023,.034,brass);
        round(x+.185,h+.023,z,.012,.084,.032,dark);
      }else if(u>0){
        B(x,h,z,.24,.034,.157,paper);
        B(x,h+.034,z,.021,.005,.163,red);
        for(let i=0;i<3;i++)round(x+.178,h,z+i*.056,.023,.015+i*.013,.023,brass);
      }else{
        const tool=top(h+.004);
        line(tool,x-.107,z-.088,x+.127,z-.088,.024,pine);
        line(tool,x+.127,z-.088,x+.127,z+.079,.024,pine);
        line(tool,x+.127,z+.079,x-.107,z-.088,.024,pine);
      }
    });
  }
  surface(0);
}
