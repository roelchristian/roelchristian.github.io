// The south elevation on XXIII. The wings have eight arched lights apiece.
// Dimensions are in metres above the garden walk, +x towards the parterre.
import {box,quad,tri,ring,TAU,surface,tint,randomStream} from './mesh.js';
import {houses,walls,doors} from './glassPlan.js';
import {buildGardenRooms} from './glassRooms.js';
import {terrain} from './estate.js';

const iron=0x27453f, sage=0x698478, bronze=0xa47d49, gold=0xe1b65c;
const stone=0xdcc7a0, light=0xffebc2, base=0xaa9479;
const cx=-54, cz=49.5;

// Local u follows the wall, v measures relief towards the viewer.
function wall(x,y,z,angle) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const p=(u,h,v)=>[x+v*c-u*s,y+h,z+v*s+u*c];
  const block=(u,h,v,w,l,d,col)=>box(...p(u,h,v),d,l,w,col,angle);
  function bar(a,b,r,v,col) {
    const dx=b[0]-a[0],dy=b[1]-a[1],k=r/(2*Math.hypot(dx,dy));
    const edge=([u,h],q)=>p(u+q*dy*k,h-q*dx*k,v);
    quad(edge(a,1),edge(b,1),edge(b,-1),edge(a,-1),col);
  }
  function fan(u,h,w,r,v,n) {
    const arc=i=>[u+w*Math.cos(Math.PI*i/n),h+r*Math.sin(Math.PI*i/n)];
    for(let i=0;i<n;i++) {
      bar(arc(i),arc(i+1),.092,v,iron);
      if(i) bar([u,h],arc(i),.044,v,sage);
    }
    block(u,h-.06,v,w*2+.11,.12,.11,iron);
  }
  return {p,block,bar,fan};
}

function pier({block,p},u,h,finial) {
  block(u,.02,.01,.59,h,.58,stone);
  for(const [b,w,l,col] of [[-.08,.82,.26,base],[.18,.71,.17,light],
      [h-.43,.68,.11,base],[h-.32,.77,.13,light],[h-.19,.81,.19,stone]])
    block(u,b,.01,w,l,w,col);
  if(!finial) return;
  for(const [dy,r,l,t,col] of [[0,.3,.16,.2,bronze],[.16,.2,.26,.36,light],
      [.42,.36,.31,.12,stone],[.73,.12,.32,.025,gold]]) ring(...p(u,h+dy,0),r,l,t,col,10);
}

// Glass has its own final pass. Sections stop at the jambs, including
// the openings from the palm house into the winter galleries.
export function buildGlass() {
  const rand=randomStream(189523);
  surface(22);
  for(const b of walls) {
    const {site:s,x,z,w,d}=b;
    if(s.key==='wing' || s.key==='palm' || s.key==='vine'||s.key==='peach') {
      const y=terrain(s.x,s.z),low=s.h<2?.51:.84;
      const count=Math.ceil(Math.max(w,d)),rows=Math.ceil(s.h-low);
      const p=(i,j)=>[x+(w>d?w*(i/count-.5):0),y+low+(s.h-low)*j/rows,z+(d>w?d*(i/count-.5):0)];
      for(let i=0;i<count;i++) for(let j=0;j<rows;j++)
        quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),tint(0x94b8b5,.94+.1*rand()));
    }
  }
  const y=terrain(cx,cz);
  for(let i=0;i<48;i++) for(let j=0;j<10;j++)
    quad(dome(y,i,j),dome(y,i+1,j),dome(y,i+1,j+1),dome(y,i,j+1),tint(0x93b5bc,.94+.1*rand()));
  for(const s of houses) {
    if(!['wing','vine','peach'].includes(s.key)) continue;
    const wing=s.key==='wing',eave=wing?5.92:1.48,rise=wing?2.04:1.44;
    for(const side of [-1,1]) {
      const roof=(u,t)=>[s.x+side*(s.w/2+(wing?.25:.1)-(wing?5.87:3.6)*t),y+eave+t*rise,s.z+u];
      for(let i=-s.d/2;i<s.d/2;i+=.5)
        quad(roof(i,0),roof(i+.5,0),roof(i+.5,1),roof(i,1),tint(0x98b7bb,.95+.09*rand()));
      if(wing && side!==Math.sign(s.z-cz)) continue;
      const z=s.z+side*s.d/2;
      if(wing) tri([s.x-6.7,y+eave,z],[s.x+6.7,y+eave,z],[s.x,y+8.24,z],0x8baaae);
      else {
        // Leave the centre clear for the head of the forcing-house door.
        for(const k of [-1,1]) {
          const a=s.x+k*.81;
          tri([s.x+k*3.5,y+1.46,z],[a,y+1.46,z],[a,y+2.58,z],0x90b4b8);
          tri([a,y+2.58,z],[s.x,y+2.58,z],[s.x,y+2.92,z],0x90b4b8);
        }
      }
    }
  }
  for(const b of doors) {
    const s=b.site;
    if(!['palm','wing','vine','peach'].includes(s.key)) continue;
    const y=terrain(s.x,s.z),h=s.h<2?2.46:s.key==='palm'&&!b.inside?5.16:3.6;
    const at=(a,v)=>[b.x+(b.axis==='z'?a:0),y+v,b.z+(b.axis==='x'?a:0)];
    const a=b.opening/2;
    // Glazing within the folded door leaves.
    for(const k of [-1,1]) {
      const pane=(l,t)=>b.axis==='x'?[b.x-l*b.side,y+t,b.z+k*a]:[b.x+k*a,y+t,b.z-l*b.side];
      quad(pane(0,.88),pane(a,.88),pane(a,h-.12),pane(0,h-.12),0x92b5b0);
    }
    const top=s.h<2?2.58:s.h;
    quad(at(-a,h),at(a,h),at(a,top),at(-a,top),0x91b4b3);
  }
}

function gallery(y,side,rand) {
  const x=-54.5,z=cz+side*20;
  for(const k of [-1,1]) {
    box(x+k*6.5,y+5.63,z,.36,.19,24.2,sage);
    box(x+k*6.5,y+5.82,z,.48,.1,24.24,iron);
  }
  for(const sign of [-1,1]) {
    const face=wall(x+6.5*sign,y,z,sign>0?0:Math.PI);
    const {p,block,bar,fan}=face;
    for(let i=0;i<8;i++) {
      const u=-10.5+3*i;
      fan(u,4.56,1.37,1.02,.082,8);
      for(let j=-2;j<=2;j++) bar([u+j*.5,.84],[u+j*.5,4.54],.041,.01,iron);
      for(const k of [-1,1]) block(u+.75*k,.01,.075,1.465,.7,.07,tint(stone,.94+.1*rand()));
    }
    for(let j=1;j<8;j++) {
      const u=j*3-12;
      block(u,.82,0,.145,4.86,.25,iron);
      block(u,.92,.132,.063,4.61,.045,sage);
      block(u,4.41,.068,.235,.19,.23,bronze);
    }
    block(-side*sign*11.91,.78,0,.18,4.98,.21,iron);
    for(const h of [1.79,2.71,3.63]) bar([-11.88,h],[11.88,h],.056,.036,iron);
    pier(face,side*sign*11.77,6.49,true);
    // Principal rafters, intermediate glazing bars and ridge ventilator.
    const roof=(u,t,d=0)=>p(u,5.92+2.04*t+d,.25-5.87*t);
    for(let i=-24;i<24;i++) {
      const u=i*.5;
      surface(0);
      const w=i%6?.023:.066;
      quad(roof(u-w,0,.034),roof(u+w,0,.034),roof(u+w,1,.034),roof(u-w,1,.034),iron);
    }
    for(const t of [.25,.5,.75])
      quad(roof(-12,t,.042),roof(12,t,.042),roof(12,t+.011,.042),roof(-12,t+.011,.042),sage);
    for(const u of [-11,11]) {
      ring(...p(u,0,.19),.086,5.85,.086,iron,7);
      for(const h of [.45,2.5,5.51]) ring(...p(u,h,.19),.107,.11,.107,bronze,7);
    }
  }
  box(x,y+7.95,z,1.8,.28,24,sage);
  box(x,y+8.23,z,1.95,.11,24.14,iron);
  const end=wall(x,y,z+12*side,side*Math.PI/2);
  const {block,bar}=end;
  for(const k of [-1,1]) {
    const u=k*6.74;
    bar([u,5.93],[0,8.26],.12,.09,iron);
  }
  for(let i=-12;i<=12;i++) bar([i*.5,Math.abs(i)<3?3.6:.86],[i*.5,8.24-Math.abs(i)*.174],i%4?.045:.117,.026,iron);
  for(let i=1;i<=5;i++) for(const k of [-1,1])
    block(k*(i<3?3.82:3.25),.82+i*.95,0,i<3?5.36:6.5,.061,.122,sage);
  for(let i=-3;i<=3;i++) {
    box(x,y+5.53,z+i*3,13,.105,.13,iron);
    box(x,y+5.61,z+i*3,.09,2.35,.09,sage);
  }
}

function entrance(face) {
  const {p,block,bar,fan}=face;
  for(let i=0;i<3;i++) block(0,.12*i,.93-.19*i,5.08-.2*i,.12,1.42-.38*i,i%2?stone:light);
  for(const side of [-1,1]) {
    // Stack the turned sections from the landing to the springing.
    let b=.36;
    for(const [r,h,t,col] of [[.25,.45,.22,base],[.22,.36,.18,light],[.18,3.93,.16,stone],
        [.16,.17,.26,bronze],[.26,.14,.26,light]]) {
      ring(...p(side*2.02,b,.56),r,h,t,col,10);
      b+=h;
    }
  }
  const arc=(i,r,v)=>p(r*Math.cos(i*Math.PI/18),5.16+r*Math.sin(i*Math.PI/18),v);
  for(let i=0;i<18;i++) {
    quad(arc(i,1.91,.68),arc(i,2.1,.68),arc(i+1,2.1,.68),arc(i+1,1.91,.68),light);
    quad(arc(i,2.1,.68),arc(i,2.1,0),arc(i+1,2.1,0),arc(i+1,2.1,.68),stone);
  }
  fan(0,5.16,1.91,1.91,.7,12);
  bar([-2.23,5.37],[2.23,5.37],.065,.72,bronze);
}

// The springing of the vault sits above the two gallery ridges.
// The 16 m dimension excludes the little lantern and its gold weather ball.
function dome(y,i,j,lift=0) {
  const a=i*TAU/48,t=j*1.344/10,r=(8.07+lift)*Math.cos(t);
  return [cx+r*Math.cos(a),y+9.25+(6.75+lift)*Math.sin(t),cz+r*Math.sin(a)];
}
function palmHouse(y) {
  for(let j=0;j<4;j++) {
    const a=j*TAU/4;
    const face=wall(cx+8*Math.cos(a),y,cz+8*Math.sin(a),a);
    const {block,bar}=face;
    const offset=j%2?.5*Math.sin(a):0,head=j%2?3.6:5.16;
    for(let i=-15;i<=15;i++) {
      const u=i*.5,h=Math.abs(u-offset)<1.82?head:.84;
      if(i%4) bar([u,h],[u,8.75],.045,0,iron);
      else block(u,h,0,.118,8.71-h,.205,iron);
    }
    for(let i=1;i<=9;i++) {
      const h=.87+.78*i;
      for(const k of [-1,1]) {
        const l=h<head?1.79+k*offset:0;
        block(k*(8+l)*.5,h,.016,8-l,.062,.11,sage);
      }
    }
    for(const [h,w,l,col] of [[8.66,.36,.24,iron],[8.9,.55,.18,light],[9.08,.34,.17,sage]])
      block(0,h,0,16+w,l,w,col);
    // Pendentives close the four corners beneath the circular drum.
    const edge=i=>face.p(8*Math.sin(i*TAU/48),9.24,8*Math.cos(i*TAU/48)-8);
    for(const k of [-1,1]) {
      const corner=face.p(8*k,9.24,0);
      for(let i=0;i<6;i++) tri(corner,edge(k*i),edge(k*(i+1)),sage);
      if(j%2===0) pier(face,k*7.78,9.02,false);
    }
    if(j%2===0) entrance(face);
  }
  const p=(...args)=>dome(y,...args);
  for(let i=0;i<48;i++) for(let j=0;j<10;j++) {
    const w=i%4?.03:.063;
    for(const lift of [-.04,.055]) {
      quad(p(i-w,j,lift),p(i+w,j,lift),p(i+w,j+1,lift),p(i-w,j+1,lift),iron);
      quad(p(i,j,lift),p(i+1,j,lift),p(i+1,j+.065,lift),p(i,j+.065,lift),iron);
    }
  }
  const cap=(h,r,l,t,col)=>ring(cx,y+h,cz,r,l,t,col,24);
  cap(15.77,1.92,.16,1.92,iron);
  cap(15.93,1.74,.61,1.74,0xadc5be);
  for(let i=0;i<24;i++) {
    const a=i*TAU/24;
    ring(cx+1.76*Math.cos(a),y+15.92,cz+1.76*Math.sin(a),.054,.68,.054,iron,5);
  }
  cap(16.54,1.97,.14,1.97,iron);
  cap(16.68,1.97,.3,1.44,sage);
  cap(16.98,1.44,.22,.14,sage);
  cap(17.2,.1,1.27,.041,bronze);
  cap(17.52,.12,.22,.26,gold);
  cap(17.74,.26,.21,.09,gold);
}

function forcingHouse({x,z,w,d},y) {
  box(x,y+2.9,z,.27,.12,d+.14,sage);
  for(const k of [-1,1]) {
    box(x+k*3.5,y+1.38,z,.22,.1,d+.1,iron);
    const at=(u,t,l=0)=>[x+k*(w/2+.1)*(1-t),y+1.48+t*1.44+l,z+u];
    for(let j=-d/2;j<=d/2;j++) {
      for(const v of [-.024,.025]) quad(at(j,0,v),at(j+.064,0,v),at(j+.064,1,v),at(j,1,v),sage);
      box(x+k*3.5,y+.49,z+j,.09,.98,.062,sage);
    }
    const {bar,block}=wall(x,y,z+k*d/2,k*Math.PI/2);
    for(let i=-3;i<=3;i++) bar([i,i?.5:2.46],[i,2.92-.4*Math.abs(i)],.07,.04,sage);
    block(0,2.46,0,1.72,.13,.13,iron);

  }
}

export function buildOrangery() {
  const rand=randomStream(189523), y=terrain(cx,cz);
  for(const side of [-1,1]) gallery(y,side,rand);
  palmHouse(y);
  for(const s of houses) if(s.key==='vine'||s.key==='peach') forcingHouse(s,y);
  buildGardenRooms(terrain);
}
