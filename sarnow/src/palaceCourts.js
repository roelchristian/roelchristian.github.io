// Scheme B. Both courts are reached independently from the carriage court.
// No furniture or room loading is needed for the two exterior staircases.
import {box,quad,surface,tri,sceneLayer} from './mesh.js';
import {palette as C} from './palacePalette.js';
import {palaceFloor as Y} from './palaceThresholds.js';
import {lakeWalk,courtLayer} from './courtPlan.js';
const deck=Y+lakeWalk.height+.055;
const shade=0xb9aa94;
function colonnade(f,span,n,opening=-1){
  const {block,panel,p}=f,bay=span/n;
  // Shallow glazing under stone lintels. The entrance and the stair bay
  // share the same upper register as their neighbouring lights.
  function light(u,y,h,w,arch=false){
    surface(16);
    panel(u,y-.12,.025,w+.39,h+.26,C.ivory);
    panel(u,y-.045,.045,w+.13,h+.11,C.recess);
    surface(15);
    panel(u,y,.064,w,h,C.glass);
    surface(16);
    panel(u,y,.082,.07,h,C.frame);
    for(const i of [1,2,3])panel(u,y+h*i/4,.08,w,.05,C.frame);
    block(u,y-.16,.13,w+.52,.14,.28,C.stone);
    if(arch)for(let j=0;j<8;j++){
      const a=(t,r)=>p(u+(w/2+r)*Math.cos(t*Math.PI/8),y+h+(.49+r)*Math.sin(t*Math.PI/8),.09);
      quad(a(j,0),a(j,.18),a(j+1,.18),a(j+1,0),C.ivory);
      tri(p(u,y+h,.09),a(j,0),a(j+1,0),C.glass);
    }
  }
  surface(12);
  panel(0,4,0,span,7.8,C.plaster);
  for(let j=0;j<n;j++){
    const u=(j+.5)*bay-span/2;
    if(j!==opening){
      surface(12);
      panel(u,.01,0,bay,3.99,C.ground);
      light(u,.99,3.24,1.42,true);
    }
    light(u,6.38,3.69,1.48);
    if(j)block(u-bay/2,.06,.08,.33,10.9,.22,C.ivory);
  }
  surface(16);
  for(const [h,d,w] of [[5.28,.16,.18],[5.51,.1,.23],[11,.14,.24],[11.43,.32,.39]])block(0,h,w/2,span,d,w,C.ivory);
}
function vault(x,z0,z1,w,base=Y+.055,drop=0){
  const l=x-w/2,r=x+w/2;
  surface(16);
  for(const s of [-1,1]){
    const wall=x+s*(w/2+.08);
    box(wall,Y-.32,(z0+z1)/2,.16,4.38,z1-z0,shade);
    box(wall,Y+2.95,(z0+z1)/2,.33,.12,z1-z0,C.ivory);
  }
  box(x,Y+3.96,(z0+z1)/2,w,.15,z1-z0,C.ground);
  quad([l,base-drop,z0],[r,base-drop,z0],[r,base,z1],[l,base,z1],C.stone);
  for(let i=0;i<4;i++){
    const z=z0+.11+(z1-z0-.22)*i/3;
    for(let j=0;j<10;j++){
      const v=(k,t)=>[x+(w/2)*Math.cos(k*Math.PI/10),Y+3.06+.84*Math.sin(k*Math.PI/10),z+t];
      quad(v(j,-.084),v(j+1,-.084),v(j+1,.084),v(j,.084),C.ivory);
      quad(v(j,-.084),v(j+1,-.084),[v(j+1,0)[0],Y+4,z-.084],[v(j,0)[0],Y+4,z-.084],C.stone);
    }
  }
}
// Only the top of a slab sees the sky. Material 238 marks the roof-walk
// margins and 239 its swept middle. Keep the lighting byte clear.
// Splitting the top lets Software 3D show both banks without a new pass.
function roofSlab(x,y,z,w,h,d,colour,walk=false) {
  const l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2;
  const base=[[l,y,b],[r,y,b],[r,y,f],[l,y,f]];
  const top=base.map(([a,t,c])=>[a,t+h,c]);
  surface(16);
  quad(...base,colour);
  for(let i=0;i<4;i++) {
    const j=(i+1)%4;
    quad(base[i],base[j],top[j],top[i],colour);
  }
  const panel=(u,v,m,n,kind)=>{
    surface(kind);
    quad([u,y+h,v],[m,y+h,v],[m,y+h,n],[u,y+h,n],colour);
  };
  if(!walk) panel(l,b,r,f,11);
  else if(w>d) {
    // The central 34.86 m passes under the mansard.
    panel(-17.43,b,17.43,f,17);
    for(const [a,c] of [[l,-17.43],[17.43,r]]) {
      panel(a,b,c,b+.4,238);
      panel(a,b+.4,c,f-.4,239);
      panel(a,f-.4,c,f,238);
    }
  } else {
    panel(l,b,l+.54,f,238);
    panel(l+.54,b,r-.54,f,239);
    panel(r-.54,b,r,f,238);
  }
  surface(16);
}
function stair(s){
  surface(16);
  const slab=(x,b,z,w,h,d,c)=>box((x+4)*s,Y+.055+b,z-4,w,h,d,c);
  for(const x of [41.1,47.85]){
    if(x<42){
      slab(x,-.08,-17.5,.2,16.64,13,C.plaster);
      slab(x,3.7,-25.5,.2,12.8,3,C.plaster);
    }else slab(x,0,-19,.3,16.55,16,C.ground);
  }
  slab(44.5,0,-26.95,7,16.5,.14,C.ground);
  slab(44.5,0,-11.04,7,16.5,.12,C.ground);
  for(let k=0;k<=3;k++) {
    const h=5.5*k,dir=k%2?-1:1,x=k===1?46:42.9;
    slab(44.5,h-.22,k%2?-12.5:-25.5,6.8,.22,3,C.stone);
    if(k===3)break;
    for(let j=0;j<32;j++){
      const z=-23+(j-15.5)*dir*10/32,top=h+(j+1)*5.5/32;
      const point=(side,v,d)=>[s*(x+4+side*1.27),Y+.055+top+v,z+d*dir*5/32];
      quad(point(-1,0,-1),point(1,0,-1),point(1,0,1),point(-1,0,1),C.stone);
      quad(point(-1,0,-1),point(1,0,-1),point(1,-5.5/32,-1),point(-1,-5.5/32,-1),shade);
      if(j%2===0)for(const a of [-1,1]){
        const rail=(v,d)=>[s*(x+a*1.21),Y+.055+top+v,z+d];
        quad(rail(0,-.031),rail(0,.031),rail(1.1,.031),rail(1.1,-.031),C.iron);
      }
    }
    for(const a of [-1,1]){
      const u=(x+4+a*1.21)*s;
      const p=(t,w)=>[u+w,Y+.055+h+1.16+t*5.5,-23+dir*10*(t-.5)];
      quad(p(0,-.06),p(0,.06),p(1,.06),p(1,-.06),C.oak);
    }
  }
  // Narrow screens through the central well and open railing to the court.
  slab(44.45,0,-19,.22,16.5,10,C.plaster);
  slab(44.5,16.5,-26.87,6.8,1.03,.18,C.stone);
  for(const x of [41.14,47.83])slab(x,16.5,-19,.18,1.05,16,C.stone);
  slab(46,16.5,-14,2.8,1.04,.16,C.stone);
  slab(44.51,16.5,-19,.17,1.03,10.2,C.stone);
  roofSlab(48.5*s,deck-.22,-9.53,3,.22,10.94,C.stone,true);
  for(const x of [43.14,45.86])slab(x,16.5,-5.59,.18,1.06,11.05,C.stone);
  for(const x of [42.03,46.97])slab(x,16.5,-11,2.02,1.04,.19,C.stone);
  for(const x of [41.5,47])roofSlab((x+4)*s,deck-.21,-9.53,2,.18,11,C.slate);
  slab(46,16.5,-25.4,2.8,1.06,.18,C.stone);
}
function promenade(){
  surface(16);
  roofSlab(0,deck-.24,-2.86,104,.24,2.4,0xb9a07c,true);
  for(let i=1;i<12;i++){
    const z=-4.06+i*.2;
    surface(17);
    box(0,deck-.001,z,34.86,.004,.009,0x795c40);
    surface(i>2 && i<10?239:238);
    for(const s of [-1,1])box(s*34.715,deck-.001,z,34.57,.004,.009,0x795c40);
  }
  surface(16);
  for(const s of [-1,1]){
    for(const z of [-1.66,-4.06]) {
      const length=z===-1.66?35:30;
      const mid=s*(17+length/2);
      for(const h of [.1,.89,1.026])box(mid,deck+h,z,length,.048,.054,C.iron);
      for(let i=0;i<=length*2;i++){
        const x=s*(17+i*.5);
        if(i%8===0)box(x,deck,z,.097,1.13,.097,C.iron);
        else quad([x-.02,deck,z],[x+.02,deck,z],[x+.02,deck+1.06,z],[x-.02,deck+1.06,z],C.iron);
      }
    }
    box(51.89*s,deck,-2.86,.18,1.16,2.41,C.stone);
    box(50.98*s,deck,-4.06,2.03,1.07,.16,C.stone);
    // A covered through passage beneath the central mansard.
    box(0,deck-.1,-2.86+s*1.28,34.8,2.94,.16,C.stone);
    for(let i=-7;i<=7;i++)box(i*2.4,deck,-2.86+s*1.17,.21,2.69,.08,C.ivory);
  }
  box(0,deck+2.62,-2.86,34.86,.16,2.86,C.plaster);
}
function innerCourt(face,x,s){
  surface(14);
  box(x,Y-.13,-23,28,.185,16,0xd9c7ab);
  box(x,Y+.054,-23,22,.016,10,0xcdb58f);
  for(let i=1;i<28;i++)for(const z of [-29.5,-16.5]){
    const joint=(d,v)=>[x-14+i+d,Y+.061,z+v];
    quad(joint(-.009,-1.5),joint(.009,-1.5),joint(.009,1.5),joint(-.009,1.5),shade);
  }
  const gate=face(x,-31,0);
  colonnade(gate,28,7,3);
  for(const t of [-1,1]){
    gate.block(t*2.075,0,.01,.65,4.01,.26,C.stone);
    gate.block(t*1.93,0,.14,.29,3.16,.32,C.ivory);
    gate.block(t*1.93,3.04,.17,.49,.13,.43,C.stone);
  }
  colonnade(face(x,-15,Math.PI),28,7);
  colonnade(face(s*17,-23,-s*Math.PI/2),16,4);
  const tower=face(s*44.99,-23,s*Math.PI/2);
  colonnade(tower,16,5,s===1?0:4);
  // Mark the first flight from across the court with a keyed arch.
  const axis=-6.4*s;
  for(const a of [-1,1]){
    tower.block(axis+a*1.375,.03,.12,.29,2.62,.31,C.stone);
    tower.block(axis+a*1.375,2.55,.17,.41,.18,.39,C.ivory);
    tower.block(axis+a*1.375,.04,.15,.38,.35,.38,C.plinth);
  }
  for(let j=0;j<12;j++){
    const arch=(i,r)=>tower.p(axis+(1.23+r)*Math.cos(i*Math.PI/12),
      2.69+(.74+r)*Math.sin(i*Math.PI/12),.31);
    const top=i=>tower.p(axis+1.52*Math.cos(i*Math.PI/12),4,.31);
    quad(arch(j,.29),arch(j+1,.29),top(j+1),top(j),C.ground);
    quad(arch(j,0),arch(j+1,0),arch(j+1,.29),arch(j,.29),j%2?C.ivory:C.stone);
  }
  tower.block(axis,3.36,.34,.29,.5,.24,C.ivory);
  for(const u of [-6.4,-3.2,0,3.2,6.4]){
    tower.panel(u,12.36,.02,1.86,2.48,C.ivory);
    tower.panel(u,12.52,.05,1.54,2.16,C.plinth);
    tower.panel(u,12.61,.08,1.36,1.98,C.ground);
  }
  tower.block(0,16.05,.19,16,.25,.39,C.ivory);
  stair(s);
}
export function buildCourtyards(face){
  vault(0,-44.5,-24,2.55,Y);
  for(const s of [-1,1]){
    const x=31*s;
    vault(x,-42,-31,3.5,Y+.055,.295);
    sceneLayer(courtLayer,s*34,-23,()=>innerCourt(face,x,s));
    surface(16);
    const east=face(x,-42,Math.PI);
    for(const t of [-1,1]){
      east.block(t*1.89,-.28,.21,.28,3.85,.42,C.ivory);
      east.block(t*1.89,3.48,.24,.47,.15,.52,C.stone);
    }
    east.block(0,3.51,.22,4.4,.36,.49,C.stone);
    roofSlab(s*15,Y+11.6,-23,4,.19,16,C.slate);
  }
  promenade();
  surface(0);
}
