import {barns,stacks} from './northwestPlan.js';
import {fieldHay,fieldGate} from './bereznicaPlan.js';
import {bush,flowers,sward} from './botany.js';
import {hearth} from './hearths.js';
// Plate II supplies the yard centres. The four elevations are reconstructed
// from the working ranges on the home farm. The timber yards have long
// boarded sheds, the arable farms a loft with a loading hood over the doors.
import {terrain} from './estate.js';
import {box,quad,tri,ring,surface,tint,TAU,randomStream} from './mesh.js';
import {frame} from './buildings.js';
import {farmCraft} from './outCraft.js';
import {furnishHouse} from './outHouse.js';
import {furnishStore} from './outStores.js';
import {register} from './exteriorDetail.js';
import {bereznicaSheds,bereznicaLogs,bereznicaSeats,bereznicaHay,hillSheds,hillRicks,slopeRails,farmTurns,rangeAccess,orchardTrees,originalRails,ranges,loads} from './outfarmPlan.js';

const wood=0x684b37,stone=0xb6a58e,brick=0xa96043,cream=0xf0dfbf,iron=0x393e3a;
// From north, then clockwise round the standing for the carts.
const uses=[
  ['barn','byre','house','loft'],
  ['loft','byre','house','barn'],
  ['barn','shed','house','byre'],
  ['shed','byre','house','barn'],
  ['byre','barn','house','shed'],
  ['byre','shed','house','barn'],
  ['loft','barn','house','byre']
];
const roofColours=[0x705749,0x965d47,0x62594c,0x58514a,0x736455,0x5a514c,0x776057];

function range([x,z,w,d,k,i]) {
  // The court is always on the positive side of the local frame.
  const a=farmTurns[k]*Math.PI/2,y=terrain(x,z),W=Math.max(w,d),D=Math.min(w,d);
  const {block,roof,bay,p}=frame(x,y,z,a);
  const use=uses[i][k],home=use==='house',loft=use==='loft',byre=use==='byre';
  const timber=use==='barn'||use==='shed';
  const h=home?3.57:loft?6.7:byre?4.15:use==='shed'?4.4:5.25;
  const r=D*(home?.33:i%2?.39:.43),ridge=W-D*(timber?.37:.88);
  const finish=timber?52:loft?55:50;
  const footing=finish===50?Math.min(127,Math.round((y+12)*2)):0;
  const roofCol=tint(roofColours[i],1-.057*k);
  const {items}=rangeAccess[i*4+k];
  items.length=0;
  const solid=(u,v,w,d)=>items.push([u,v,w/2+.31,d/2+.31]);
  const entry=home?1.66:byre?2.72:4.03,head=home?2.41:Math.min(h-.76,4.21);
  const face=D/2, half=(W-entry)/2;
  const wall=timber?tint(0x946e4b,.88+.04*i):loft?brick:home?0xe7d7b6:0xd6c09c;
  surface(13);
  block(0,-1.1,0,W+.13,1.06,D+.13,stone);
  surface(home?25:13);
  block(0,-.055,0,W,.14,D,home?0x966e47:byre?0x827563:0x997d59);
  surface(finish,footing);
  block(0,0,-face+.15,W,h,.3,wall);
  block(0,head,face-.15,entry,h-head,.3,wall);
  for(const s of [-1,1]) {
    const u=s*(W+entry)/4;
    block(s*(W/2-.15),0,0,.3,h,D-.6,wall);
    block(u,0,face-.15,half,h,.3,wall);
    solid(u,face-.15,half,.3);
    surface(13);
    block(u,-.1,face-.13,half,.44,.38,stone);
    block(s*(W/2-.13),-.1,0,.38,.44,D,stone);
    surface(finish,footing);
  }
  surface(0);
  block(0,-.1,-face+.13,W,.44,.38,stone);
  block(0,head,face-.15,entry+.42,.18,.56,wood);
  for(const s of [-1,1]) {
    block(s*(entry/2+.03),0,face-.15,.17,head,.52,wood);
    if(home) solid(s*1.39,face+1.49,.22,.22);
    if(home && s>0) continue;
    // Leaves folded against the reveal on the inside.
    const width=home?1.5:entry/2, u=s*(entry/2+.06),v=face-.34-width/2;
    surface(25);
    block(u,.1,v,.09,head-.13,width,wood);
    solid(u,v,.09,width);
    surface(0);
    for(const t of [.34,head-.31]) block(u-s*.053,t,v,.024,.084,width*.93,iron);
    register(p(u,1,v),3,()=>{
      for(let j=1;j<8;j++) block(u-s*.047,.11,v+width*(j/8-.5),.007,head-.16,.012,0x412e21);
    });
  }
  const kit={block,p,W,D,h,i,use,solid};
  farmCraft(kit);
  const inside=frame(x,y+.085,z,a);
  (home?furnishHouse:furnishStore)({...kit,block:inside.block,p:inside.p,h:h-.085});
  surface(0);
  block(0,h-.41,0,W+.26,.26,D+.26,timber?wood:cream);
  roof(0,h,0,W+1.4,D+1.4,r,ridge,.12,roofCol,false,i===1&&!timber?54:42);
  register(p(0,h,0),W/2+3,()=>{
    surface(52);
    for(const s of [-1,1]) {
      // Weather side of the eaves and the braced ends of the upper doors.
      block(0,h-.16,s*(face+.71),W+1.44,.13,.064,home?(i===1?0x45594c:0x65524b):0x523b2a);
      if(home) {
        block(1.39*s,1.07,face+.83,.112,.094,1.34,wood);
        for(let j=1;j<=6;j++) block(1.39*s,.12,face+.2*j,.052,.98,.068,0x976f4d);
        const at=(u,v)=>p(s*u,v,face+1.53);
        quad(at(1.32,1.91),at(1.32,2.12),at(.94,2.56),at(.73,2.56),wood);
      }
    }
    surface(0);
  });
  block(0,h+r-.06,0,ridge+.3,.18,.25,tint(roofCol,1.23));
  // Stone sills, shuttered openings and a little pentice on the dwelling.
  if(home) {
    for(const s of [-1,1]) {
      block(s*11,h,0,.83,r+1.2,.88,brick);
      block(s*11,h+r+1.1,0,1.02,.21,1.08,cream);
      {
        surface(55);
        block(s*11,h+r+1.305,0,.88,.17,.81,brick);
        surface(0);
        block(s*11,h+r+1.474,0,.56,.017,.51,0x342c25);
        hearth(p(s*11,h+r+1.49,0));
      }
      for(let b=-5;b<=5;b++) {
        const door=b===0||(s<0&&b===-3);
        if(!b && s>0) continue;
        inside.bay(b*3.87,door?0:.875,s*(face-.3),door?1.35:1.13,door?2.33:1.5,-s,door?'door':'window');
        bay(b*3.87,door?.12:.96,s*D/2,door?1.35:1.13,door?2.41:1.5,s,
          door?'door':s>0?'shutter':'window');
      }
      const end=frame(x,y,z,a+Math.PI/2);
      for(const t of [-1,1]) {
        end.bay(3.8*t,.96,s*W/2,1.1,1.5,s);
        end.bay(3.8*t,.96,s*(W/2-.3),1.1,1.5,-s);
      }
      block(1.39*s,.06,D/2+1.49,.18,2.65,.18,wood);
      block(1.39*s,2.55,D/2+.75,.17,.19,1.7,wood);
    }
    block(0,-.22,D/2+.95,3.32,.35,1.9,stone);
    roof(0,2.73,D/2+.8,3.8,2.47,1.01,.12,2.47,roofCol);
    return;
  }

  const n=W>70?13:W>60?11:9;
  // The wall hides the backs of these uprights and the sill and
  // fascia cover both ends. Retain the three visible planes.
  function upright(u,v) {
    const at=(t,z,y)=>p(u+t,y,v+Math.sign(v)*z),colour=timber?wood:cream;
    quad(at(-.125,.16,.33),at(.125,.16,.33),at(.125,.16,h-.29),at(-.125,.16,h-.29),colour);
    for(const t of [-.125,.125]) quad(at(t,0,.33),at(t,.16,.33),at(t,.16,h-.29),at(t,0,h-.29),colour);
  }
  // The slats are painted across the openings, with solid posts between
  // bays and the door leaves hung separately under a continuous lintel.
  function vent(u,v,b,width) {
    const panel=(h,H,w,t,col)=>{
      const z=v+Math.sign(v)*t;
      quad(p(u-w/2,h,z),p(u+w/2,h,z),p(u+w/2,h+H,z),p(u-w/2,h+H,z),col);
    };
    panel(b-.1,1.04,width+.2,.027,timber?wood:cream);
    panel(b,.84,width,.047,0x352f28);
    for(let j=1;j<=3;j++) panel(b+.2*j,.067,width,.078,timber?0x987455:wood);
  }
  for(const s of [-1,1]) {
    const v=s*D/2;
    for(let j=0;j<n;j++) {
      const u=W*((j+.5)/n-.5),mid=Math.abs(j-(n-1)/2);
      const door=!mid||s>0&&(mid===Math.floor(n/3)||use==='shed'&&mid%2===0);
      if(door) {
        if(mid || s<0) {
          bay(u,.04,v,entry,head,s,'barn');
          bay(u,.085,s*(face-.3),entry,head-.045,-s,'barn');
        }
      }
      else {
        const bottom=byre?1.6:loft?1.77:h-1.98,width=byre?1.95:1.48;
        vent(u,v,bottom,width);
        const depth=s*(face-.32);
        quad(p(u-width/2,bottom,depth),p(u+width/2,bottom,depth),
             p(u+width/2,bottom+.84,depth),p(u-width/2,bottom+.84,depth),0x574536);
        for(let j=0;j<4;j++) {
          const y=bottom+.08+.2*j,z=depth-.01*s;
          quad(p(u-width/2,y,z),p(u+width/2,y,z),p(u+width/2,y+.07,z),p(u-width/2,y+.07,z),0xb7bab0);
        }
      }
      if(loft && (mid||s<0)) vent(u,v,4.73,1.48);
      upright(u-W/(2*n),v);
    }
    upright(W/2-.12,v);
    const end=frame(x,y,z,a+Math.PI/2);
    if(timber) end.bay(0,.04,s*W/2,3.65,h-.9,s,'barn');
    else for(const q of [-1,1]) end.bay(q*D*.23,1.42,s*W/2,1.07,1.26,s);
    if(byre) {
      block(s*W*.235,h,0,1.43,r+1.23,1.35,wood);
      for(let j=0;j<4;j++) block(s*W*.235,h+r+.45+j*.18,0,1.57,.096,1.49,0x9c7b57);
      roof(s*W*.235,h+r+1.23,0,2,1.94,.69,.16,.15,roofCol);
    }
  }
  if(loft) {
    bay(0,4.65,D/2,2.39,1.47,1,'barn');
    block(0,4.46,D/2+.64,3.1,.2,1.4,wood);
    block(0,h-.51,D/2+1.12,.19,.23,2.32,wood);
    register(p(0,h-1,face+2),3,()=>{
      const v=face+2.08;
      for(const s of [-1,1]) {
        block(s*.12,h-.91,v,.049,.51,.098,iron);
        const brace=(u,t)=>p(s*1.21,4.45-t,face+u);
        quad(brace(.11,.98),brace(.11,.78),brace(1.06,0),brace(1.32,0),wood);
      }
      const wheel=(j,t)=>p(t,h-.86+.196*Math.cos(j*TAU/12),v+.196*Math.sin(j*TAU/12));
      for(let j=0;j<12;j++) {
        quad(wheel(j,-.08),wheel(j,.08),wheel(j+1,.08),wheel(j+1,-.08),iron);
        for(const t of [-.08,.08]) tri(wheel(j,t),wheel(j+1,t),p(t,h-.86,v),wood);
      }
      for(const s of [-1,1]) block(0,4.05,v+s*.196,.037,h-4.91,.037,0xb89968);
      block(0,4.04,v,.066,.067,.43,iron);
      block(0,3.81,v,.06,.25,.055,iron);
      block(0,3.8,v+.07,.06,.058,.16,iron);
      block(0,3.85,v+.14,.06,.093,.054,iron);
    });
    roof(0,h-.19,D/2+.6,3.67,3,1.36,.14,3,roofCol);
  }
}

// Sawlogs stacked on skids, the pale cut ends showing against the bark.
function logs(x,y,z) {
  for(const s of [-1,1]) box(x+s*2.86,y,z,.38,.31,5,wood);
  for(let row=0;row<4;row++) for(let j=0;j<7-row;j++) {
    const Z=z+.67*(j-3+row/2),Y=y+.61+row*.58;
    const L=4.2+.22*Math.sin(row*5+j*7);
    const point=(s,t)=>[x+s*L,Y+.33*Math.sin(t),Z+.33*Math.cos(t)];
    surface(39);
    for(let b=0;b<6;b++) {
      const a=b*TAU/6,c=(b+1)*TAU/6;
      quad(point(-1,a),point(-1,c),point(1,c),point(1,a),wood);
    }
    surface(0);
    for(const s of [-1,1]) for(let j=1;j<5;j++)
      tri(point(s,0),point(s,j*TAU/6),point(s,(j+1)*TAU/6),0xd3ad78);
  }
}

function equipment([x,z,kind,i]) {
  const y=terrain(x,z);
  if(kind==='logs') return logs(x,y,z);
  if(kind==='trough') {
    box(x,y-.17,z,1.48,.74,4.86,stone);
    box(x,y+.56,z,1.36,.08,4.79,0x617773);
    for(const s of [-1,1]) {
      box(x+s*.74,y+.49,z,.18,.29,5.08,stone);
      box(x,y+.49,z+s*2.45,1.39,.29,.18,stone);
    }
  } else if(kind==='well') {
    ring(x,y-.2,z,1.19,1.06,1.19,stone,10);
    ring(x,y+.86,z,1.31,.2,1.31,cream,10);
    ring(x,y+1.06,z,.93,.02,.93,0x3b3932,10);
    for(const s of [-1,1]) box(x+s*1.41,y-.24,z,.2,2.92,.22,wood);
    box(x,y+1.9,z,3.32,.21,.21,wood);
    box(x+1.69,y+1.54,z,.13,.47,.1,iron);
    box(x+1.86,y+1.54,z,.38,.08,.09,wood);
    box(x,y+1,z,.04,.92,.04,wood);
    frame(x,y,z).roof(0,2.64,0,3.76,2.5,1.07,3.76,.13,roofColours[i]);
  } else {
    const hay=kind==='hay',col=hay?0xaaa362:0xd3a456;
    const h=(hay?2.23:3.23)+.27*Math.cos(x);
    ring(x,y-.1,z,2.17,h,2.47,col,11,1,false);
    ring(x,y+h-.16,z,2.61,1.31,1.48,tint(col,.93),11,1,false);
    ring(x,y+h+1.11,z,1.58,1.46,.23,tint(col,1.04),11);
    box(x,y+h+2.53,z,.14,.58,.14,wood);
  }
}

export function buildOutfarms(tree) {
  // Small orchard strips behind the west windows, with a gap at the back door.
  if(tree) for(const [a,b,i,j] of orchardTrees)
    tree(a,b,6.7+1.2*Math.sin(j+i),false,j%2?0x657b3a:0x536e35);
  for(const r of ranges) range(r);
  for(const load of loads) equipment(load);
  for(const shed of hillSheds) dependency(shed);
  hillRicks.forEach(hayBarrack);
  for(const shed of barns) dependency(shed);
  stacks.forEach(hayBarrack);
  fieldMargins();
  bereznicaCountry();
  for(const [x,z,u,v] of originalRails) {
    const y=terrain(x,z),n=Math.ceil(Math.hypot(u-x,v-z)/3.45);
    for(let j=0;j<=n;j++) box(x+(u-x)*j/n,y-.3,z+(v-z)*j/n,.17,1.65,.17,wood);
    for(const t of [.45,1.05]) box((x+u)/2,y+t,(z+v)/2,Math.abs(u-x)+.1,.13,Math.abs(v-z)+.1,0x8a6d50);
  }
}

// Cartwright's bay at Zalesie, grain handling at Long Fields, and a
// lower, rough-boarded shelter between them. No raised floor across the
// middle bay: the cart track runs straight onto the beaten ground.
function dependency({lot:[x,z,w,d,a],kind}) {
  const y=terrain(x,z),{block,p,roof}=frame(x,y,z,a);
  const fold=kind==='fold',grain=kind==='grain',U=w/2,V=d/2;
  const H=fold?2.86:grain?4.84:kind==='press'?3.72:3.96,R=fold?1.59:grain?3.35:2.62;
  const oak=0x614330,deal=0xaa8054,plank=fold?0x766149:grain?0x976d43:0x89613e;
  const rng=randomStream(x*17);
  surface(52);
  // The rear sill descends into the bank, the front stands on padstones.
  block(0,-.56,-V+.09,w,H+.56,.16,tint(plank,.78));
  for(const s of [-1,1]) {
    block(s*(U-.09),-.54,0,.17,H+.54,d,plank);
    block(0,H-.23,s*(V-.1),w+.43,.22,.24,oak);
    for(const h of [.37,H*.56]) block(s*(U-.19),h,0,.14,.14,d,oak);
  }
  for(let i=-3;i<=3;i+=2) {
    const u=i*(U-.12)/3;
    surface(51);
    block(u,-.58,V-.12,.46,1,.46,stone);
    surface(52);
    block(u,.38,V-.12,.246,H-.39,.248,oak);
    block(u,H-.12,0,.2,.2,d+.98,oak);
    for(const s of [-1,1]) if(Math.abs(i+s)<4) {
      const at=(t,h)=>p(u+s*t,H-h,V-.17);
      quad(at(.1,1.09),at(.1,.84),at(.76,.22),at(1.02,.22),deal);
    }
    block(u,.02,-V+.21,.22,H-.08,.18,oak);
  }
  for(let j=0;j<Math.floor(w/.62);j++) {
    const u=-U+.36+j*.62;
    // Only the cut end and underside project beyond the lintel.
    const end=(t,h,v)=>p(u+t,H+h,V+v);
    quad(end(-.05,-.25,.59),end(.05,-.25,.59),end(.05,-.09,.59),end(-.05,-.09,.59),deal);
    quad(end(-.05,-.25,.59),end(.05,-.25,.59),end(.05,-.25,0),end(-.05,-.25,0),oak);
    const v=-V-.044;
    quad(p(u-.03,-.33,v),p(u+.03,-.33,v),p(u+.03,H-.05,v),p(u-.03,H-.05,v),tint(plank,.8+.32*rng()));
  }
  const ridge=w-(fold?1.4:grain?3.1:2.26);
  roof(0,H,0,w+1.39,d+1.4,R,ridge,.14,fold?0x8f7348:grain?0x79503a:0x665241,false,fold?53:42);
  surface(52);
  block(0,H+R-.05,0,ridge+.32,.17,.28,oak);
  if(kind==='stable'){
    for(const u of [-6,-3,0,3,6]){
      block(u,.04,-1.14,.12,1.36,3.97,oak);
      block(u,0,.83,.2,1.83,.2,deal);
    }
    for(const u of [-4.5,-1.5,1.5,4.5]){
      block(u,.68,-2.66,2.72,.36,.68,deal);
      block(u,1.06,-2.66,2.57,.14,.55,0xbfa454);
      block(u,.1,-1.12,2.54,.09,2.04,0xb99d5d);
    }
  } else if(kind==='dry'){
    surface(51);
    block(-2.53,-.46,-.62,2.51,1.43,2.55,stone);
    block(-2.53,.23,.67,.72,.48,.12,iron);
    block(-3.3,.97,-1.5,.72,H+R,.75,brick);
    surface(52);
    for(let j=0;j<5;j++){
      block(-2.21,1.12+.28*j,-.48,2.65,.08,1.94,deal);
      block(-2.21,1.21+.28*j,-.48,2.54,.06,1.83,j%2?0x7c4c48:0xab773e);
    }
    for(const u of [-3.63,-.8])block(u,.93,.55,.14,1.65,.14,oak);
  } else if(kind==='saw') sawBay({p,block});
  else if(kind==='press') orchardBay({p,block});
  else if(fold) {
    // Continuous hay manger against the dry rear wall.
    for(const s of [-1,1]) {
      const u=s*w/3;
      block(u,.19,-V+.82,3.15,.15,.76,oak);
      block(u,.34,-V+.78,3,.48,.72,0xb39a54);
      block(u,1.04,-V+1.24,3.21,.12,.11,deal);
      for(let j=-6;j<=6;j++) {
        const b=u+j*.245;
        quad(p(b,.28,-V+1.08),p(b+.07,.28,-V+1.08),p(b+.07,1.11,-V+1.26),p(b,1.11,-V+1.26),oak);
      }
    }
  } else if(grain) {
    // Loft doors above the passage, split bins and tied sacks below.
    block(0,3.32,0,w-.34,.18,d-.21,oak);
    block(0,3.48,V-.14,w-.27,1.21,.14,plank);
    for(const s of [-1,1]) {
      block(.67*s,3.49,V+.02,1.3,1.15,.13,oak);
      for(const h of [3.61,4.41]) block(.67*s,h,V+.1,1.29,.093,.057,deal);
      const u=s*w/3;
      for(const v of [-3.78,-1.12]) for(let k=0;k<5;k++)
        block(u,.05+k*.245,v,4.42,.228,.13,tint(plank,.88+.07*k));
      for(const t of [-1,0,1]) block(u+t*2.15,.02,-2.47,.14,1.32,2.79,oak);
      block(u,1.08,-2.45,4.23,.055,2.46,0xc79e59);
      for(let j=0;j<8;j++) {
        const X=u+((j%4)-1.5)*.84,Z=-.32+Math.floor(j/4)*.91;
        const c=tint(0xc5a97d,.83+rng()*.27),h=.72+rng()*.23;
        surface(0);
        ring(...p(X,-.08,Z),.31,h,.38,c,8);
        ring(...p(X,h-.08,Z),.38,.2,.064,c,8);
        ring(...p(X,h+.12,Z),.06,.105,.133,c,8);
      }
    }
  } else {
    // A light four-wheeled farm wagon, parked shafts outwards.
    const u=-w/3;
    block(u,.86,-.88,1.52,.15,3.56,plank);
    for(const s of [-1,1]) {
      block(u+s*.55,.71,-.88,.13,.15,3.33,oak);
      block(u+s*.61,.61,.37,.16,.14,.24,iron);
      for(const v of [-2.5,.76]) {
        const post=(t,h)=>p(u+s*t,h,v);
        quad(post(.68,.98),post(.8,.98),post(.99,1.69),post(.87,1.69),oak);
      }
    }
    for(const s of [-1,1]) {
      block(u+s*.49,.73,1.79,.094,.098,3.18,oak);
      for(let k=0;k<4;k++) block(u+s*(.75+.055*k),1+k*.17,-.88,.079,.13,3.58,deal);
      for(const v of [-2.14,.37]) {
        const r=v<0?.71:.56;
        if(s===1) block(u,r-.065,v,2.18,.13,.14,oak);
        const at=(i,t,b)=>p(u+s*b,r+t*Math.sin(i*TAU/14),v+t*Math.cos(i*TAU/14));
        for(let i=0;i<14;i++) {
          quad(at(i,r,1),at(i+1,r,1),at(i+1,r,1.13),at(i,r,1.13),iron);
          quad(at(i,r,1.13),at(i+1,r,1.13),at(i+1,r-.059,1.13),at(i,r-.059,1.13),oak);
          tri(at(i,r-.05,1.07),at(i+.23,r-.05,1.07),at(i,0,1.07),deal);
        }
        block(u+s*1.08,r-.1,v,.24,.2,.2,iron);
      }
    }
    for(let j=0;j<6;j++) {
      const b=w/3;
      block(b,.12+j*.208,-1,3.66,.147,4.25,tint(deal,.81+.042*j));
      for(const s of [-1,1]) block(b,.267+j*.208,-1+s*1.45,3.44,.061,.11,oak);
    }
    for(const t of [-1,1]) block(w/3+t*1.27,-.14,-1,.19,.26,4.33,oak);
  }
  surface(0);
  register(p(0,H/2,0),U+2,()=>{
    surface(52);
    for(let j=0;j<Math.floor(w/.62);j++) {
      const u=-U+.36+j*.62;
      for(const s of [-1,1]) {
        const a=u+.05*s,b=u+.03*s;
        quad(p(a,H-.25,V),p(a,H-.25,V+.59),p(a,H-.09,V+.59),p(a,H-.09,V),deal);
        quad(p(b,-.33,-V),p(b,-.33,-V-.044),p(b,H-.05,-V-.044),p(b,H-.05,-V),oak);
      }
    }
    for(let k=-3;k<=3;k+=2) block(k*(U-.12)/3,H-.14,V+.42,.14,.091,.19,deal);
    for(const s of [-1,1]) {
      for(let j=.11;j<d;j+=.247)
        block(s*(U+.012),-.3,j-V,.031,H+.21,.036,tint(oak,.96+.19*Math.sin(j*46)));

    }
    surface(0);
  });
}

// Four uprights carry a pegged cap above the hay. Different fill levels
// leave unequal lengths of pole showing above the roof on the hillside.
function hayBarrack([x,z,w],i) {
  const y=terrain(x,z),h=[3.52,2.42,3.13,2.83,3.78][i];
  const {roof,block}=frame(x,y,z),c=i%2?0xaa9056:0xb69c5e;
  surface(52);
  for(const s of [-1,1]) {
    for(const t of [-1,1]) {
      block(s*2.05,-.84,t*2.05,.17,5.61,.17,wood);
      block(s*2.05,h-.16,t*2.05,.38,.093,.14,0xb58e5c);
    }
    block(s*2.05,h-.11,0,.16,.17,4.55,wood);
    block(0,h-.08,s*2.05,4.55,.18,.17,wood);
    block(0,.34,s*1.42,4.18,.21,.22,wood);
  }
  for(let j=-4;j<=4;j++) block(j*.448,.48,0,.39,.14,4.14,0x836344);
  surface(53);
  for(let j=0;j<6;j++) {
    const r=1.91+.12*Math.sin(j*.78+i);
    ring(x,y+.59+j*(h-.62)/6,z,r,(h-.62)/6+.037,r+.07,tint(c,.85+j*.027),12,1,j===5);
  }
  roof(0,h+.06,0,w+.36,w+.36,1.99,.36,.28,0x937346,false,53);
  surface(52);
  block(0,h+1.97,0,.27,.42,.27,wood);
  register([x,y+2.3,z],4.7,()=>{
    // Peg holes and the ends of loose hay catching at the platform.
    surface(52);
    for(const s of [-1,1]) for(const t of [-1,1]) {
      for(let k=1;k<=12;k++) {
        const H=1.46+k*.25;
        if(Math.abs(H-h)>.16) block(s*2.05,H,t*2.139,.04,.043,.015,0x352a1e);
      }
    }
    surface(0);
    for(let j=0;j<62;j++) {
      const a=j*2.39996,u=1.91*Math.cos(a),v=1.91*Math.sin(a);
      tri([x+u,y+.82,z+v],[x+u+.062,y+.86,z+v+.033],
        [x+u*1.15,y+.36+.12*Math.cos(j),z+v*1.15],j%2?0xb8a167:0x877048);
    }
  });
  surface(0);
}

// The orchard pales and field boundaries follow each local fall. Breaks
// between runs leave room for a wagon and the turning head of the plough.
function fieldMargins() {
  const rng=randomStream(85132),posts=new Set();
  for(const [x,z,a,b] of slopeRails) {
    const L=Math.hypot(a-x,b-z),n=Math.ceil(L/2.83),c=(a-x)/L,s=(b-z)/L;
    const garden=(x<500&&z<0)||x>1200||z>820;
    let prev;
    for(let i=0;i<=n;i++) {
      const u=x+(a-x)*i/n,v=z+(b-z)*i/n,y=terrain(u,v);
      const at=(h,t=0)=>[u-s*t,y+h,v+c*t];
      surface(52);
      // At a change of direction the two rails share a single post.
      const height=1.49+rng()*.19,colour=tint(wood,.87+rng()*.26);
      const key=u+','+v;
      if(!posts.has(key)) {
        posts.add(key);
        box(u,y-.33,v,.13,height,.14,colour);
      }
      if(prev) {
        for(const h of [.39,.91]) {
          for(const t of [-.04,.04]) quad(prev(h,t),at(h,t),at(h+.106,t),prev(h+.106,t),0x89633f);
          quad(prev(h+.106,-.04),at(h+.106,-.04),at(h+.106,.04),prev(h+.106,.04),0xa88459);
        }
        if(garden) for(let j=1;j<=6;j++) {
          const A=u-c*L*j/(7*n),B=v-s*L*j/(7*n),H=terrain(A,B);
          const at=(t,h)=>[A+c*t,H+h,B+s*t],top=1+rng()*.21;
          quad(at(-.073,.09),at(.073,.09),at(.073,top),at(-.073,top),0x997456);
        }
      }
      prev=at;
      if(i===0||i===n) continue;
      if(!garden && rng()<.61) bush(u-.52*s,y,v+.52*c,.61+.68*rng());
      for(let k=0;k<6;k++) {
        const X=u+(rng()-.5)*2,Z=v+(rng()-.5)*2,h=terrain(X,Z);
        if(k===0) flowers(X,h,Z,.19+.15*rng(),garden?0:1);
        else sward(X,h,Z,.19+.24*rng());
      }
    }
  }
  surface(0);
}
// The saw bay has a clear central gangway, with dressed boards on
// stickers opposite a pair of trestles and a beam under the frame saw.
function sawBay({p,block}) {
  const oak=0x67442b,deal=0xbc905b;
  surface(52);
  for(const z of [-1.92,1.29]) {
    for(const s of [-1,1]) {
      const at=(u,h,v)=>p(-5+s*u,h,z+v);
      for(const v of [-.078,.078])
        quad(at(.86,-.02,v),at(.65,-.02,v),at(.22,1.04,v),at(.43,1.04,v),oak);
      quad(at(.86,-.02,-.078),at(.86,-.02,.078),at(.43,1.04,.078),at(.43,1.04,-.078),deal);
    }
    block(-5,.98,z,2.18,.16,.24,oak);
    block(-5,.39,z,1.48,.11,.12,deal);
  }
  block(-5,1.14,-.39,.49,.39,5.28,deal);
  for(const s of [-1,1]) block(-5+s*.78,1.53,.25,.08,1.19,.08,oak);
  block(-5,2.58,.25,1.64,.09,.09,oak);
  block(-5,1.73,.25,1.63,.085,.085,oak);
  surface(0);
  block(-5,1.53,.25,1.56,.068,.018,iron);
  surface(52);
  for(let j=0;j<8;j++) {
    const y=.08+j*.22;
    for(const z of [-2.46,1.86]) block(5,y-.09,z,2.72,.102,.13,oak);
    block(5,y,-.29,2.6,.142,5.76+.18*Math.cos(j),tint(deal,.82+.17*Math.sin(j*4)));
  }
  register(p(-5,1.2,0),3.9,()=>{
    surface(0);
    for(let j=0;j<35;j++) {
      const a=-5.7+j*.04;
      tri(p(a,1.532,.26),p(a+.037,1.532,.26),p(a+.027,1.505,.26),iron);
      const u=-4.3+.51*Math.sin(j),v=1.15+Math.cos(5*j);
      tri(p(u,.017,v),p(u+.13,.024,v),p(u+.04,.047,v+.05),deal);
    }
  });
}

// Hand press and slatted picking crates beside the fruit trees.
function orchardBay({p,block}) {
  const oak=0x705035,deal=0xb88c55;
  surface(52);
  for(const s of [-1,1]) {
    block(-4.2+s*1.08,-.15,0,.22,2.96,.35,oak);
    block(-4.2+s*.71,-.1,0,.18,.76,1.65,oak);
  }
  block(-4.2,2.58,0,2.86,.29,.4,oak);
  block(-4.2,.64,0,2.34,.13,1.79,deal);
  block(-4.2,.66,1.16,.19,.084,.63,oak);
  for(let j=0;j<24;j++) {
    const t=j*TAU/24;
    box(...p(-4.2+.74*Math.cos(t),.77,.74*Math.sin(t)),.082,.94,.166,j%2?deal:oak,t);
  }
  surface(0);
  for(const h of [.86,1.49]) ring(...p(-4.2,h,0),.794,.063,.794,iron,24,1,false);
  ring(...p(-4.2,1.59,0),.68,.1,.68,oak,18);
  ring(...p(-4.2,1.69,0),.108,1.71,.108,iron,10);
  block(-4.2,2.16,0,1.84,.084,.084,deal);
  ring(...p(-4.2,-.04,1.43),.22,.54,.31,oak,12);
  ring(...p(-4.2,.5,1.43),.276,.015,.276,0x433328,12);
  surface(52);
  for(const u of [3.33,4.89]) for(let k=0;k<(u<4?3:2);k++) {
    const h=.52*k;
    block(u,h,-.29,1.38,.064,1.02,oak);
    for(const s of [-1,1]) {
      block(u+s*.64,h,-.29,.086,.52,.93,oak);
      for(let j=0;j<3;j++) block(u,h+.068+j*.163,-.29+s*.49,1.38,.12,.054,deal);
    }
  }
  register(p(-4.2,2,0),2,()=>{
    surface(0);
    for(let i=0;i<19;i++) ring(...p(-4.2,1.75+i*.085,0),.13,.031,.13,0x857963,9,1,false);
  });
}

function bereznicaCountry() {
  fieldHay.forEach(hayBarrack);
  for(const [[x,z],[a,b]] of fieldGate) {
    const y=terrain(x,z),h=terrain(a,b),angle=Math.atan2(b-z,a-x);
    surface(52);
    box(x,y-.37,z,.25,2.16,.25,wood);
    box(a,h-.1,b,.12,1.55,.12,wood);
    for(const t of [.25,.77,1.29])
      box((a+x)/2,(y+h)/2+t,(b+z)/2,Math.hypot(x-a,z-b),.115,.12,0x93673f,angle);
    for(const t of [.25,1.29]) ring(x,y+t,z,.19,.104,.19,iron,8);
  }
  for(const shed of bereznicaSheds) dependency(shed);
  bereznicaHay.forEach((lot,i)=>hayBarrack(lot,i+1));
  for(const [x,z] of bereznicaLogs) logs(x,terrain(x,z),z);
  for(const [x,z] of bereznicaSeats) {
    const y=terrain(x,z);
    surface(52);
    for(const s of [-1,1]) box(x+s*.87,y-.36,z,.18,.84,.52,wood);
    box(x,y+.48,z,2.4,.11,.53,0x956947);
  }
  surface(0);
}
