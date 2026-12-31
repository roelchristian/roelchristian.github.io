// Plate II supplies the footprints. The four elevations are reconstructed
// from the working ranges on the home farm. The timber yards have long
// boarded sheds, the arable farms a loft with a loading hood over the doors.
import {terrain} from './estate.js';
import {box,quad,tri,ring,surface,tint,TAU} from './mesh.js';
import {frame} from './buildings.js';
import {farmCraft} from './outCraft.js';
import {furnishHouse} from './outHouse.js';
import {furnishStore} from './outStores.js';
import {register} from './exteriorDetail.js';
import {farmTurns,rangeAccess,outCentres,outFences,ranges,loads} from './outfarmPlan.js';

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
  surface(timber?25:loft?37:30);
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
    surface(timber?25:loft?37:30);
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
  roof(0,h,0,W+1.4,D+1.4,r,ridge,.12,roofCol);
  block(0,h+r-.06,0,ridge+.3,.18,.25,tint(roofCol,1.23));
  // Stone sills, shuttered openings and a little pentice on the dwelling.
  if(home) {
    for(const s of [-1,1]) {
      block(s*11,h,0,.83,r+1.2,.88,brick);
      block(s*11,h+r+1.1,0,1.02,.21,1.08,cream);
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
      block(u-W/(2*n),.33,v,.25,h-.62,.32,timber?wood:cream);
    }
    block(W/2-.12,.33,v,.26,h-.62,.32,timber?wood:cream);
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
    block(0,h-1.29,D/2+2.13,.06,.84,.06,iron);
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
    ring(x,y-.1,z,2.17,h,2.47,col,11);
    ring(x,y+h-.16,z,2.61,1.31,1.48,tint(col,.93),11);
    ring(x,y+h+1.11,z,1.58,1.46,.23,tint(col,1.04),11);
    box(x,y+h+2.53,z,.14,.58,.14,wood);
  }
}

export function buildOutfarms(tree) {
  // Small orchard strips behind the west windows, with a gap at the back door.
  if(tree) for(const [i,[x,z]] of outCentres.entries()) {
    for(let j=0;j<5+i%3;j++) {
      const a=x-7+7*j,b=z+60+4*Math.cos(j*1.5+i);
      tree(a,b,6.7+1.2*Math.sin(j+i),false,j%2?0x657b3a:0x536e35);
    }
  }
  for(const r of ranges) range(r);
  for(const load of loads) equipment(load);
  for(const [x,z,u,v] of outFences) {
    const y=terrain(x,z),n=Math.ceil(Math.hypot(u-x,v-z)/3.45);
    for(let j=0;j<=n;j++) box(x+(u-x)*j/n,y-.3,z+(v-z)*j/n,.17,1.65,.17,wood);
    for(const t of [.45,1.05]) box((x+u)/2,y+t,(z+v)/2,Math.abs(u-x)+.1,.13,Math.abs(v-z)+.1,0x8a6d50);
  }
}
