import {frameGlass} from './workGardens.js';
import {gardenSurface} from './gardenYear.js';
// The south elevation on XXIII. The wings have eight arched lights apiece.
// Dimensions are in metres above the garden walk, +x towards the parterre.
import {box,quad,tri,ring,TAU,surface,tint,randomStream} from './mesh.js';
import {houses,walls,doors,palm,perron,landingDepth,landingHalf,perronLevel} from './glassPlan.js';
import {buildGardenRooms,gardenCloseWork} from './glassRooms.js';
import {terrain} from './estate.js';

const iron=0x27453f, sage=0x698478, bronze=0x797256, gold=0xb99a5a;
const stone=0xd9cdb6, light=0xece5d2, base=0xb0a38c;
const {x:cx,z:cz}=palm;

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
// Hinged lights share an axis with the timber frames. Rotate the
// lower edge by about 17 degrees, keeping the length of the pane.
const vents=[-5.5,.5,6.5];
function sashPoint(at,u,t,h,open) {
  if(!open)return at(u,t,h);
  const run=.972-t;
  return at(u,t-.071*run,h+1.16*run);
}

export function buildGlass() {
  frameGlass();
  const rand=randomStream(189523);
  surface(22);
  for(const b of walls) {
    const {site:s,x,z,w,d}=b;
    if(s.key==='wing' || s.key==='palm' || s.key==='vine'||s.key==='peach') {
      const y=terrain(s.x,s.z),low=s.h<2?.51:.84;
      // Split at the glazing bars, including the short lights against a jamb.
      if(s.key==='palm'||s.key==='wing') {
        const wing=s.key==='wing',along=w>d,length=Math.max(w,d),centre=along?s.x:s.z;
        const start=(along?x:z)-length/2,stop=start+length;
        const rails=wing?(along?[.84,1.77,2.72,3.67,4.62,5.63]:[.84,1.79,2.71,3.63,4.56,5.63]):
          [.84,1.65,2.43,3.21,3.99,4.77,5.55,6.33,7.11,7.89,8.66];
        const cuts=[start];
        for(let t=centre+Math.ceil((start-centre+.001)*2)/2;t<stop-.001;t+=.5) cuts.push(t);
        cuts.push(stop);
        const at=(i,j)=>[along?cuts[i]:x,y+rails[j],along?z:cuts[i]];
        for(let i=1;i<cuts.length;i++) for(let j=1;j<rails.length;j++)
          quad(at(i-1,j-1),at(i,j-1),at(i,j),at(i-1,j),tint(0x98b7b1,.941+.107*rand()));
        continue;
      }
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
    const y=terrain(s.x,s.z);
    const wing=s.key==='wing',eave=wing?5.92:1.48,rise=wing?2.04:1.44;
    for(const side of [-1,1]) {
      const roof=(u,t)=>[s.x+side*(s.w/2+(wing?.25:.1)-(wing?5.87:3.6)*t),y+eave+t*rise,s.z+u];
      const rows=wing?4:1;
      for(let i=-s.d/2;i<s.d/2;i+=.5) for(let j=0;j<rows;j++){
        const hue=tint(0x98b7bb,.95+.09*rand());
        if(!wing && vents.some(a=>Math.abs(i+.25-a)<1)) {
          for(const [lo,hi] of [[0,.56],[.972,1]])
            quad(roof(i,lo),roof(i+.5,lo),roof(i+.5,hi),roof(i,hi),hue);
          const at=(u,t,h)=>{const p=roof(u,t);p[1]+=h;return p;};
          for(const open of [false,true]){
            gardenSurface(22,open?'frameOpen':'frameShut');
            const pane=(a,t)=>sashPoint(at,a,t,.015,open);
            quad(pane(i,.56),pane(i+.5,.56),pane(i+.5,.972),pane(i,.972),hue);
          }
          surface(22);
        } else quad(roof(i,j/rows),roof(i+.5,j/rows),roof(i+.5,(j+1)/rows),roof(i,(j+1)/rows),hue);
      }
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
    // Exterior glazing moves with its hinges.
    if(b.inside) for(const k of [-1,1]) {
      const pane=(l,t)=>b.axis==='x'?[b.x-l*b.side,y+t,b.z+k*a]:[b.x+k*a,y+t,b.z-l*b.side];
      quad(pane(0,.88),pane(a,.88),pane(a,h-.12),pane(0,h-.12),0x92b5b0);
    }
    const top=s.h<2?2.58:s.h;
    quad(at(-a,h),at(a,h),at(a,top),at(-a,top),0x91b4b3);
  }
}

// The tie beams take the thrust of the paired principal rafters. The
// shallow scrolls occupy the triangular space above the springing.
function roofBay(x,y,z) {
  const beam=(a,h,b,t,w,col)=>{
    const l=Math.hypot(b-a,t-h),u=w*(h-t)/l,v=w*(b-a)/l;
    const p=(r,s,k)=>[x+r+u*s,y+k+v*s,z];
    for(const side of [-1,1]) {
      const q=(r,s,k)=>{const point=p(r,s,k);point[2]+=side*.052;return point;};
      quad(q(a,-1,h),q(a,1,h),q(b,1,t),q(b,-1,t),col);
    }
    for(const sign of [-1,1])
      quad([x+a+u*sign,y+h+v*sign,z-.052],[x+a+u*sign,y+h+v*sign,z+.052],
        [x+b+u*sign,y+t+v*sign,z+.052],[x+b+u*sign,y+t+v*sign,z-.052],tint(col,.74));
  };
  for(const k of [-1,1]) {
    beam(k*6.5,5.754,k*.86,7.722,.079,iron);
    beam(k*3.68,5.601,0,7.572,.036,sage);
    beam(k*3.68,5.601,k*3.68,6.764,.033,iron);
    beam(k*6.43,4.394,k*5.072,5.55,.057,iron);
    for(const [a,h] of [[6.41,4.409],[5.12,5.547],[3.68,5.59],[3.68,6.744]]) {
      box(x+k*a,y+h-.112,z,.212,.224,.143,iron);
      for(const s of [-1,1]) box(x+k*a,y+h+s*.064,z,.041,.034,.166,bronze);
    }
    let a=5.37,h=5.53;
    for(let i=0;i<=16;i++) {
      const t=i*.417,r=.366-.018*i,b=5.984+r*Math.sin(t),v=5.224+r*Math.cos(t);
      beam(k*a,h,k*b,v,.021,0x426157);
      a=b;h=v;
    }
  }
  box(x,y+5.47,z,.26,.22,.19,bronze);
  box(x,y+7.527,z,.224,.416,.187,iron);
}

// Deep ribs and the compression ring are visible on the inside of the
// dome. Narrow cover strips protect the edges of the outer sheets.
function domeFrame(y) {
  const p=(...args)=>dome(y,...args);
  for(let i=0;i<48;i++) {
    const main=i%4===0;
    for(let j=0;j<10;j++) {
      if(main) {
        for(const k of [-1,1]) {
          const n=i+k*.045;
          quad(p(n,j,-.028),p(n,j+1,-.028),p(n,j+1,-.21),p(n,j,-.21),iron);
        }
        quad(p(i-.092,j,-.209),p(i+.092,j,-.209),p(i+.092,j+1,-.209),p(i-.092,j+1,-.209),sage);
        if(j%2===0) {
          quad(p(i-.156,j,-.222),p(i+.156,j,-.222),p(i+.156,j+.165,-.222),p(i-.156,j+.165,-.222),bronze);
        }
      }
      if(j%2===0) quad(p(i,j,-.038),p(i+1,j,-.038),p(i+1,j,-.132),p(i,j,-.132),0x3e5a50);
    }
    quad(p(i,0,-.28),p(i+1,0,-.28),p(i+1,.25,-.28),p(i,.25,-.28),iron);
    if(main) {
      const a=i*TAU/48;
      const f=wall(cx+7.76*Math.cos(a),y,cz+7.76*Math.sin(a),a);
      f.block(0,9.066,.071,.43,.194,.398,sage);
      f.block(0,9.197,.046,.487,.072,.43,bronze);
      for(const k of [-1,1]) f.block(.134*k,9.105,-.132,.044,.045,.041,gold);
    }
  }
}

function gallery(y,side,rand) {
  const x=cx-.5,z=cz+side*20;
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
      // Two dressed blocks per light, an older splash-stained lower
      // course and a projecting coping under the cast-iron shoes.
      surface(16);
      for(const k of [-1,1]) {
        const shade=tint(stone,.94+.1*rand());
        block(u+.75*k,.252,.093,1.485,.452,.124,shade);
        block(u+.75*k,.006,.111,1.489,.172,.155,tint(shade,.77));
      }
      surface(0);
    }
    for(let j=1;j<8;j++) {
      const u=j*3-12;
      block(u,.82,0,.145,4.86,.25,iron);
      block(u,.92,.132,.063,4.61,.045,sage);
      block(u,4.41,.068,.235,.19,.23,bronze);
      // Flared cast feet and bolted shoes at the stone kerb.
      block(u,.79,.079,.314,.143,.322,iron);
      block(u,.924,.064,.213,.322,.241,sage);
      block(u,1.238,.074,.257,.053,.263,iron);
      for(const k of [-1,1]) block(u+k*.091,.842,.249,.036,.036,.039,bronze);
    }
    block(-side*sign*11.91,.78,0,.18,4.98,.21,iron);
    for(const h of [1.79,2.71,3.63]) bar([-11.88,h],[11.88,h],.056,.036,iron);
    pier(face,side*sign*11.77,6.49,true);
    surface(16);
    block(0,.162,.098,23.87,.092,.172,base);
    block(0,.714,.121,23.87,.124,.212,light);
    surface(0);
    block(0,5.667,.249,24.26,.111,.14,sage);
    // The glass returns into the rebate on both sides of each upright.
    for(let j=0;j<8;j++) {
      const u=j*3-10.5;
      block(u,4.514,-.074,2.944,.072,.095,iron);
      for(let i=-2;i<=2;i++) block(u+i*.5,.843,-.031,.026,3.678,.053,sage);
      for(const h of [1.79,2.71,3.63]) block(u,h,-.047,2.966,.028,.051,sage);
      for(const k of [-1,1]) {
        block(u+k*1.39,4.484,-.049,.168,.131,.188,iron);
        block(u+k*1.39,4.537,-.153,.045,.045,.038,bronze);
      }
    }
    block(0,5.767,.307,24.24,.041,.228,0x637570);
    block(0,5.797,.402,24.24,.102,.036,iron);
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
    roofBay(x,y,z+i*3);
    box(x,y+5.53,z+i*3,13,.105,.13,iron);
    box(x,y+5.61,z+i*3,.09,2.35,.09,sage);
  }
}

// Large limestone flags with broken joints. Only the centre advances
// beyond the urns. The short side flights meet the gallery promenade.
function gardenLanding(y) {
  const {x,z,flight,tread}=perron;
  const rand=randomStream(14736),half=flight/2;
  const p=(u,v,l,offset=0)=>[x+v,y+perronLevel(v,l)+offset,z+u];
  surface(16);
  // Bedding remains visible through the fine joints between flags.
  for(let row=0;row<4;row++) {
    const v=row*landingDepth/4,w=(row+1)*landingDepth/4;
    const h=landingHalf;
    quad(p(-h,v,3,-.009),p(-h,w,3,-.009),p(h,w,3,-.009),p(h,v,3,-.009),base);
    for(let a=-h;a<h-.01;) {
      const b=Math.min(h,a+(a===-h && row%2?.575:1.15));
      const stain=Math.abs((a+b)/2)>3.4 && row>1;
      const shade=tint(stain?0xc8bfab:0xd7d0c0,.96+.069*rand());
      quad(p(a+.004,v+.004,3),p(a+.004,w-.004,3),p(b-.004,w-.004,3),p(b-.004,v+.004,3),shade);
      a=b;
    }
  }
  // Front faces of the two low cheeks below the vase plinths.
  for(const sign of [-1,1]) {
    const edge=(u,h)=>p(sign*u,landingDepth,3,-h);
    quad(edge(half,0),edge(landingHalf,0),edge(landingHalf,.39),edge(half,.39),0xb9ae97);
    box(x+landingDepth,y+.339,z+sign*(half+landingHalf)/2,.07,.071,landingHalf-half,0xd3c9b7);
  }
  function flightStones(sign,start,end,count) {
    const point=(a,d,l,h=0)=>sign?p(sign*(landingHalf+d),a,l,h):p(a,landingDepth+d,l,h);
    for(let i=0;i<3;i++) {
      const level=3-i,outer=i*tread,inner=outer-tread;
      const at=(a,d,h=0)=>point(a,d,level,h);
      if(i) quad(at(start,inner,-.009),at(start,outer,-.009),at(end,outer,-.009),at(end,inner,-.009),base);
      for(let j=0;j<count;j++) {
        const a=start+(end-start)*j/count,b=start+(end-start)*(j+1)/count;
        const shade=tint(0xd9d1bf,.975+.05*rand());
        if(i) quad(at(a+.004,inner),at(a+.004,outer),at(b-.004,outer),at(b-.004,inner),shade);
        // Small chamfer and a recessed shadow beneath the worn nosing.
        const wear=!sign && Math.abs((a+b)/2)<1.4?.016:.009;
        const strip=(d,h,e,k,c)=>quad(at(a,d,h),at(b,d,h),at(b,e,k),at(a,e,k),c);
        strip(outer,0,outer+.016,-wear,0xe6ddca);
        strip(outer+.016,-wear,outer+.016,-.045,shade);
        strip(outer+.016,-.045,outer,-.05,0x968b78);
        strip(outer,-.05,outer,-.13,tint(shade,.84));
      }
      if(i) for(const a of [start,end])
        quad(at(a,inner),at(a,outer),point(a,outer,0,-.01),point(a,inner,0,-.01),base);
    }
  }
  flightStones(0,-half,half,6);
  for(const sign of [-1,1]) flightStones(sign,0,landingDepth,4);
}

function entrance(face,front) {
  const {p,block,bar,fan}=face;
  surface(16);
  if(!front) for(let i=0;i<3;i++) block(0,.12*i,.93-.19*i,5.08-.2*i,.12,1.42-.38*i,i%2?stone:light);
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
  // Separate voussoirs, a narrow iron bead and two cast spandrels.
  for(let i=0;i<18;i++) {
    const a=i+.036,b=i+.964;
    quad(arc(a,1.92,.69),arc(a,2.106,.69),arc(b,2.106,.69),arc(b,1.92,.69),i%3?stone:light);
  }
  block(0,7.03,.708,.29,.347,.181,light);
  surface(0);
  fan(0,5.16,1.91,1.91,.7,12);
  bar([-2.23,5.37],[2.23,5.37],.065,.72,bronze);
  for(const k of [-1,1]) {
    block(k*2.142,5.36,.202,.106,2.162,.212,iron);
    block(k*2.142,7.39,.221,.229,.145,.259,sage);
    block(k*1.062,7.477,.191,2.162,.072,.216,iron);
    // A scroll braces each upper corner of the rectangular frame.
    let a=[k*2.132,6.38];
    for(let j=0;j<=22;j++) {
      const t=j*.301,r=.403-.014*j;
      const b=[k*(1.757+r*Math.cos(t)),7.032+r*Math.sin(t)];
      bar(a,b,.045,.322,iron);
      a=b;
    }
    for(let i=0;i<3;i++) {
      const u=k*(3.945+i*1.992);
      block(u,.744,.114,1.942,.096,.208,light);
      block(u,.29,.135,1.77,.276,.116,base);
      block(u,.312,.204,1.68,.225,.037,stone);
    }
  }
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
    // Paired flange and step moulding around the underside of the drum.
    block(0,8.594,-.196,16.04,.102,.197,iron);
    block(0,8.685,-.272,16.08,.079,.127,bronze);
    for(let i=-3;i<=3;i++) {
      block(i*2,7.45,-.111,.168,1.149,.125,iron);
      block(i*2,8.315,-.155,.265,.161,.217,sage);
      block(i*2,8.452,-.161,.357,.15,.266,iron);
      for(const sign of [-1,1])
        bar([i*2,7.61],[i*2+sign*.86,8.631],.058,-.135,iron);
    }
    // Pendentives close the four corners beneath the circular drum.
    const edge=i=>face.p(8*Math.sin(i*TAU/48),9.24,8*Math.cos(i*TAU/48)-8);
    for(const k of [-1,1]) {
      const corner=face.p(8*k,9.24,0);
      for(let i=0;i<6;i++) tri(corner,edge(k*i),edge(k*(i+1)),sage);
      if(j%2===0) pier(face,k*7.78,9.02,false);
    }
    if(j%2===0) entrance(face,j===0);
  }
  const p=(...args)=>dome(y,...args);
  for(let i=0;i<48;i++) for(let j=0;j<10;j++) {
    const w=i%4?.03:.063;
    for(const lift of [-.04,.055]) {
      quad(p(i-w,j,lift),p(i+w,j,lift),p(i+w,j+1,lift),p(i-w,j+1,lift),iron);
      quad(p(i,j,lift),p(i+1,j,lift),p(i+1,j+.065,lift),p(i,j+.065,lift),iron);
    }
  }
  domeFrame(y);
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
  box(x,y+3.016,z,.148,.046,d+.22,0x64786d);
  for(const side of [-1,1]) {
    const Z=z+side*d/2;
    for(const sign of [-1,1]) {
      box(x+sign*.86,y+.12,Z,.109,2.403,.166,iron);
      box(x+sign*.86,y+.09,Z,.164,.365,.221,base);
    }
    box(x,y+2.548,Z,1.94,.044,.204,sage);
    ring(x,y+3.036,Z,.082,.11,.052,iron,8);
    ring(x,y+3.146,Z,.052,.097,.007,bronze,8);
  }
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
    for(const side of [-1,1]) {
      block(side*2.16,.439,.105,2.65,.11,.147,base);
      block(side*2.16,1.013,.055,2.64,.046,.093,iron);
    }
    // Zinc eaves trough with paired outlets and a narrow backing board.
    const X=x+k*(w/2+.145);
    box(X,y+1.364,z,.158,.036,d+.22,0x455754);
    box(X+k*.071,y+1.398,z,.019,.082,d+.22,0x64736c);
    for(const side of [-1,1]) {
      const Z=z+side*(d/2-.26);
      ring(X,y+.065,Z,.047,1.32,.047,0x4e5e5b,9);
      ring(X,y+1.252,Z,.061,.117,.08,0x7f8c82,9);
      for(const h of [.38,1.06]) box(X,y+h,Z,.159,.034,.117,iron);
      box(X,y+.04,Z,.129,.065,.155,base);
    }
    // Lapped panes, putty lines and the iron purlin beneath the roof.
    for(const t of [.204,.408,.612,.816])
      quad(at(-d/2,t,.009),at(d/2,t,.009),at(d/2,t+.004,.009),at(-d/2,t+.004,.009),0x91a49a);
    box(...at(0,.501,-.084),.074,.089,d,iron);
    for(let i=-8;i<=8;i+=4) {
      const q=(t,h)=>at(i,t,h);
      quad(q(.018,-.065),q(.04,-.065),q(.489,-.109),q(.466,-.134),sage);
      // Knee brace from upright to rafter.
      quad(q(.021,-.51),q(.021,-.434),q(.224,-.028),q(.206,-.038),iron);
      box(...q(.496,-.055),.104,.112,.086,0x415f54);
    }
    // The jointed vent stays follow the ridge and clear the central walk.
    box(...at(0,.762,-.189),.038,.036,d-.72,0x5c665a);
    for(const open of [false,true]){
      gardenSurface(0,open?'frameOpen':'frameShut');
      const pane=(u,t)=>sashPoint(at,u,t,.043,open);
      for(const u of vents) {
        for(const j of [-1,1]){
          const a=u+j*.928;
          quad(pane(a,.56),pane(a+.052,.56),pane(a+.052,.972),pane(a,.972),iron);
          const v=u+j*.664;
          quad(at(v,.764,-.19),at(v+.031,.764,-.19),pane(v+.031,.56),pane(v,.56),iron);
        }
        for(const t of [.56,.964]) quad(pane(u-.928,t),pane(u+.98,t),
          pane(u+.98,t+.019),pane(u-.928,t+.019),iron);
      }
    }
    // External woven shades cover only the sunny lower lights.
    if(k>0){
      gardenSurface(61,'summerShade');
      for(const u of [-6,-2,2,6]){
        for(let i=0;i<12;i++){
          const t=.01+i*.043;
          quad(at(u-1.9,t,.106),at(u+1.9,t,.106),at(u+1.9,t+.038,.106),at(u-1.9,t+.038,.106),
            i%2?0xb49a69:0xbda777);
        }
        for(const v of [-1.5,1.5]){
          quad(at(u+v,.01,.113),at(u+v+.029,.01,.113),at(u+v+.029,.53,.113),at(u+v,.53,.113),0x71583b);
        }
      }
    }
    surface(0);
  }
}

export function buildOrangery() {
  const rand=randomStream(189523), y=terrain(cx,cz);
  for(const side of [-1,1]) gallery(y,side,rand);
  palmHouse(y);
  gardenLanding(y);
  surface(0);
  for(const s of houses) if(s.key==='vine'||s.key==='peach') forcingHouse(s,terrain(s.x,s.z));
  buildGardenRooms(terrain);
  gardenCloseWork(terrain);
}
