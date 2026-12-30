// The south elevation on XXIII. The wings have eight arched lights apiece.
// Dimensions are in metres above the garden walk, +x towards the parterre.
import {box,quad,tri,ring,TAU,surface,tint,randomStream} from './mesh.js';
import {housesUnderGlass} from './grounds.js';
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

// The opaque WebGL pass needs depth behind the outer bars. Recess the glass
// and place the shadowed planting between it and the ironwork.
function panes({p},span,bottom,top,cols,rows,depth,rand) {
  surface(22);
  for(let i=0;i<cols;i++) for(let j=0;j<rows;j++) {
    const at=(a,b)=>p(span*(a/cols-.5),bottom+(top-bottom)*b/rows,-depth);
    const col=tint(j?0x91b4b3:0x72928f,.93+.13*rand());
    quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),col);
  }
  surface(0);
}

function palm({p},u,h,v,size,rand) {
  const leaf=0x3c6253;
  quad(p(u-.17,.77,v),p(u+.17,.77,v),p(u+.12,h,v),p(u-.12,h,v),0x6a6850);
  for(let j=0;j<13;j++) {
    const angle=j*2.4,reach=size*(.7+.36*rand()),rise=size*(.47+.28*rand());
    // A ridged leaf blade curves back down from the tip of each petiole.
    const point=(t,k)=>p(u+reach*Math.cos(angle)*t+.23*k*Math.sin(t*Math.PI),
      h+rise*t*(2.8-3.15*t)-.11*k*k*Math.sin(t*Math.PI),v+.6*t*Math.sin(angle));
    const col=tint(leaf,.77+.57*rand());
    for(let i=0;i<5;i++) for(const k of [-1,1]) {
      const a=i/5,b=(i+1)/5,c=k===1?col:tint(col,.89);
      if(i!==0) tri(point(a,0),point(a,k),point(b,0),c);
      if(i!==4) tri(point(a,k),point(b,k),point(b,0),c);
    }
  }
}

// Cycads and broad leaves behind the lower range of glass. Their shallow
// projection keeps every leaf within the space behind the window frames.
function planting({p,block},u,v,r,rand) {
  block(u,.865,v,.57,.44,.39,0x8c5841);
  block(u,1.25,v,.63,.11,.44,0xb97e60);
  for(let j=0;j<15;j++) {
    const a=j*2.4,dx=r*Math.cos(a)*(.76+.28*rand());
    const dy=r*(.61+.65*rand()),dz=.24*Math.sin(a);
    const pt=(t,k)=>p(u+dx*t+.13*k*Math.sin(Math.PI*t),1.32+dy*t*(2.12-1.27*t),
                       v+dz*t+.058*Math.abs(k));
    const col=tint(0x426049,.71+.54*rand());
    for(const k of [-1,1]) {
      const c=k===1?col:tint(col,.83);
      tri(pt(0,0),pt(.48,k),pt(.50,0),c);
      quad(pt(.50,0),pt(.48,k),pt(.79,k),pt(.81,0),c);
      tri(pt(.81,0),pt(.79,k),pt(1,0),c);
    }
  }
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

function gallery(y,side,rand) {
  const x=-54.5,z=cz+side*20;
  box(x,y-.23,z,13.12,1.02,24,stone);
  box(x,y+.72,z,13.35,.17,24.1,light);
  box(x,y+5.63,z,13.42,.19,24.2,sage);
  box(x,y+5.82,z,13.53,.1,24.24,iron);
  for(const sign of [-1,1]) {
    const face=wall(x+6.5*sign,y,z,sign>0?0:Math.PI);
    const {p,block,bar,fan}=face;
    panes(face,24,.8,5.68,24,4,.73,rand);
    for(let i=0;i<8;i++) {
      const u=-10.5+3*i;
      if(sign>0 && i%3!==1) planting(face,u,-.37,.64+.53*rand(),rand);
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
      surface(22);
      quad(roof(u,0),roof(u+.5,0),roof(u+.5,1),roof(u,1),tint(0x98b7bb,.92+.13*rand()));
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
  panes(end,13,.83,5.65,13,5,.71,rand);
  const {block,bar,p}=end;
  for(const k of [-1,1]) {
    const u=k*6.74;
    tri(p(u,5.89,0),p(0,5.89,0),p(0,8.26,0),0x8baaae);
    bar([u,5.93],[0,8.26],.12,.09,iron);
  }
  for(let i=-12;i<=12;i++) bar([i*.5,Math.abs(i)<3?3.6:.86],[i*.5,8.24-Math.abs(i)*.174],i%4?.045:.117,.026,iron);
  for(let i=1;i<=5;i++) block(0,.82+i*.95,0,13,.061,.122,sage);
  block(0,.1,.06,2.28,3.52,.21,iron);
  for(const k of [-1,1]) block(k*.54,.89,.17,.94,2.58,.025,0x578080);
}

function entrance(face) {
  const {p,block,bar,fan}=face;
  for(let i=0;i<3;i++) block(0,.12*i,.93-.19*i,5.08-.2*i,.12,1.42-.38*i,i%2?stone:light);
  block(0,.36,.39,4.11,4.8,.49,iron);
  for(const side of [-1,1]) {
    const u=side*.93;
    block(u,.49,.65,1.71,.62,.072,sage);
    block(u,.58,.69,1.53,.44,.05,iron);
    surface(22);
    block(u,1.2,.64,1.7,3.81,.045,0x557777);
    surface(0);
    for(const a of [-.28,.28]) block(u+a,1.18,.69,.051,3.86,.068,sage);
    for(let h=2.14;h<5;h+=.96) block(u,h,.69,1.81,.064,.079,sage);
    // Stack the turned sections from the landing to the springing.
    let b=.36;
    for(const [r,h,t,col] of [[.25,.45,.22,base],[.22,.36,.18,light],[.18,3.93,.16,stone],
        [.16,.17,.26,bronze],[.26,.14,.26,light]]) {
      ring(...p(side*2.02,b,.56),r,h,t,col,10);
      b+=h;
    }
    block(.17*side,1.46,.74,.054,.44,.071,gold);
    for(const h of [1.46,1.86]) block(.17*side,h,.718,.083,.07,.12,bronze);
  }
  const arc=(i,r,v)=>p(r*Math.cos(i*Math.PI/18),5.16+r*Math.sin(i*Math.PI/18),v);
  for(let i=0;i<18;i++) {
    tri(p(0,5.16,.62),arc(i,1.91,.62),arc(i+1,1.91,.62),0x90b1af);
    quad(arc(i,1.91,.68),arc(i,2.1,.68),arc(i+1,2.1,.68),arc(i+1,1.91,.68),light);
    quad(arc(i,2.1,.68),arc(i,2.1,0),arc(i+1,2.1,0),arc(i+1,2.1,.68),stone);
  }
  fan(0,5.16,1.91,1.91,.7,12);
  bar([-2.23,5.37],[2.23,5.37],.065,.72,bronze);
}

// The springing of the vault sits above the two gallery ridges.
// The 16 m dimension excludes the little lantern and its gold weather ball.
function palmHouse(y,rand) {
  for(const [h,w,l,col] of [[-.18,16.18,.94,stone],[.76,16.38,.14,light],
      [8.66,16.33,.24,iron],[8.9,16.55,.18,light],[9.08,16.34,.17,sage]])
    box(cx,y+h,cz,w,l,w,col);
  for(let j=0;j<4;j++) {
    const a=j*TAU/4;
    const face=wall(cx+8*Math.cos(a),y,cz+8*Math.sin(a),a);
    const {block,bar}=face;
    panes(face,16,.86,8.71,16,5,2.23,rand);
    for(let i=-15;i<=15;i++) {
      const u=i*.5;
      if(i%4) bar([u,.84],[u,8.75],.045,0,iron);
      else block(u,.81,0,.118,7.86,.205,iron);
    }
    for(let i=1;i<=9;i++) block(0,.87+.78*i,.016,15.53,i===5?.14:.055,.11,sage);
    if(j%2) continue;
    for(const k of [-1,1]) {
      pier(face,k*7.78,9.02,false);
      planting(face,k*5.32,-.53,1.41,rand);
      planting(face,k*3.58,-.64,.93,rand);
      palm(face,k*5.25,6.68,-1.16,2.18,rand);
      palm(face,k*2.43,7.77,-1.22,2.48,rand);
    }
    for(const k of [-1,1]) block(k*7.71,.9,-.25,.43,7.79,.51,stone);
    entrance(face);
  }
  const n=48, courses=10;
  function dome(i,j,lift=0) {
    const a=i*TAU/n,t=j*1.344/courses,r=(8.07+lift)*Math.cos(t);
    return [cx+r*Math.cos(a),y+9.25+(6.75+lift)*Math.sin(t),cz+r*Math.sin(a)];
  }
  for(let i=0;i<n;i++) for(let j=0;j<courses;j++) {
    surface(22);
    quad(dome(i,j),dome(i+1,j),dome(i+1,j+1),dome(i,j+1),tint(0x83abad,.94+.09*rand()));
    surface(0);
    const w=i%4?.03:.063;
    quad(dome(i-w,j,.055),dome(i+w,j,.055),dome(i+w,j+1,.055),dome(i-w,j+1,.055),iron);
    quad(dome(i,j,.047),dome(i+1,j,.047),dome(i+1,j+.065,.047),dome(i,j+.065,.047),iron);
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

function forcingHouse([x,z,w,d],rand) {
  const y=terrain(x,z);
  box(x,y-.7,z,w,1.21,d,0xa57152);
  surface(22);
  box(x,y+.51,z,w,.9,d,0x659190);
  surface(0);
  box(x,y+1.38,z,w+.22,.1,d+.1,iron);
  box(x,y+2.9,z,.27,.12,d+.14,sage);
  for(const k of [-1,1]) {
    const at=(u,t,l=0)=>[x+k*(w/2+.1)*(1-t),y+1.48+t*1.44+l,z+u];
    for(let j=-d/2;j<d/2;j++) {
      surface(22);
      quad(at(j,0),at(j+1,0),at(j+1,1),at(j,1),tint(0x90b3b6,.9+.17*rand()));
      surface(0);
      quad(at(j,0,.04),at(j+.064,0,.04),at(j+.064,1,.04),at(j,1,.04),sage);
      const a=at(j,0),b=at(j+.058,0);
      quad(a,b,[b[0],y+.49,b[2]],[a[0],y+.49,a[2]],sage);
    }
    const end=wall(x,y,z+k*d/2,k*Math.PI/2);
    const {p,bar,block}=end;
    tri(p(-w/2,1.45,0),p(w/2,1.45,0),p(0,2.92,0),0x82a6a8);
    for(let i=-3;i<=3;i++) bar([i,.5],[i,2.92-.4*Math.abs(i)],.07,.04,sage);
    block(0,0,.075,1.44,2.26,.16,iron);
    block(0,.71,.17,1.18,1.4,.045,0x6d9395);
    block(0,.71,.21,.055,1.41,.048,sage);
    block(0,1.4,.21,1.23,.061,.05,sage);
  }
}

export function buildOrangery() {
  const rand=randomStream(189523), y=terrain(cx,cz);
  for(const side of [-1,1]) gallery(y,side,rand);
  palmHouse(y,rand);
  for(const lot of housesUnderGlass) forcingHouse(lot,rand);
}
