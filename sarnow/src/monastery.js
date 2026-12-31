// Monastyr Liszniański. St Elijah's west gallery, carved supports and
// detached belfry inform the silhouette. The precinct, cloister walk and
// working farm are interpreted for Sarnów, not a cadastral reconstruction.
import {box,hip,quad,ring,surface,tint,treeWind,tri,winterBoughs,randomStream,TAU} from './mesh.js';
import {spray} from './canopy.js';
import {panel,chandelier,cross,rosette,candle,gold,bronze,green,red,ivory} from './fittings.js';

const timber=0x85573a, dark=0x4d382d, roof=0x625749, stone=0xb1a287, lime=0xe1d2ae;
const origin=-4500, nave=-38, signs=[-1,1];
const solids=[], posts=[], trees=[], obstacles=[];
// Coordinates are metres south and west of the gate. Share the collision
// plan between walking, riding and every rendering tier, even pre-upload.
function wall(x,z,w,d,h,c=timber,material=61) {
  solids.push({x,z,w,d,h,c,material});
}
function post(x,z,w,h,c=dark) { posts.push({x,z,w,h,c}); }
for(const s of signs) {
  wall(0,s*41,.64,76,1.82,stone,51);
  wall(-59,s*79,118,.64,1.82,stone,51);
  wall(0,s*3,.95,.95,3.69,lime,16);
  obstacles.push({x:-1.25,z:s*2.67,w:2.5,d:.12},{x:6,z:s*8,w:4.4,d:.2});
  // Nave, west doorway, carved gallery columns, benches.
  wall(nave+s*4.38,0,.32,18,6.95);
  wall(nave+s*2.82,8.88,3.36,.31,6.95);
  wall(nave+s*3.88,-1,.55,7,.94,dark);
  for(const x of [1.7,4.98]) post(nave+s*x,11.88,.25,2.72);
  for(const z of [8,5.4]) post(nave+s*4.98,z,.24,2.72);
}
wall(-118,0,.64,158,1.82,stone,51);
wall(nave,-6.88,8.6,4.25,6.95,dark);
wall(nave,-2.67,1.12,.79,1.05,dark);
wall(-17,15,5.9,5.9,5.6,0x796049,52);
const ranges=[[-88,0,8,40],[-70,-16,28,8],[-70,16,28,8],[-96,55,12,31],[-69,66,26,9]];
for(const [x,z,w,d] of ranges) wall(x,z,w,d,3.24,x===-96?timber:lime,x===-96?52:50);
for(const s of signs) for(let i=0;i<7;i++) {
  post(-81+4*i,s*9,.24,2.66);
  post(-81,1.8*s*(i+1),.19,2.66);
}
obstacles.push({x:-70,z:0,w:1.75,d:1.75});
for(const x of [-12,-29,-46,-63,-80,-97]) for(const z of [-30,33]) trees.push([x,z,11+Math.sin(x)*3,'lime']);
const random=randomStream(1775);
for(let i=0;i<6;i++) for(let j=0;j<5;j++) {
  trees.push([-13-i*7+random(),-42-j*7+random(),4.6+random()*2,i%3?'apple':'pear']);
}
for(const [x,z,h] of trees) post(x,z,h*.052,0);
for(let i=0;i<5;i++) obstacles.push({x:-108,z:37+i*7,w:4.8,d:4.8});
obstacles.push(...solids);

export function monasteryBlocked(x,z,mounted=false) {
  z-=origin;
  if(x>9||x< -120||Math.abs(z)>81) return false;
  if(mounted && ((Math.abs(x-nave)<5.5 && z>=-10 && z<=12.8) ||
    (x< -55&&x> -85&&Math.abs(z)<13))) return true;
  const r=mounted?.59:.28;
  for(const a of obstacles) if(Math.abs(x-a.x)<a.w*.5+r && Math.abs(z-a.z)<a.d*.5+r) return true;
  for(const a of posts) if(Math.abs(x-a.x)<a.w*.5+r && Math.abs(z-a.z)<a.w*.5+r) return true;
  return false;
}

function church(y,detail) {
  // The icon screen faces west. Reuse the estate's painted icon atlas.
  const p=(u,h,v)=>[nave+v,y+h,origin-u];
  const block=(u,h,v,w,t,d,c)=>box(...p(u,h,v),d,t,w,c);
  const f={p,block};
  if(!detail) {
    surface(61);
    block(0,0,0,18,.09,9,0x946e4e);
    block(-8.88,2.4,0,.32,4.55,2.4,timber);
    block(-10.55,2.7,0,3.19,.2,10.45,dark);
    block(-12.1,2.9,0,.18,.98,10.33,timber);
    // Continuous plates carry the overhang above the carved gallery.
    block(-11.88,5.49,0,.27,.24,10.26,dark);
    block(-12.11,3.87,0,.31,.1,10.49,0x996b43);
    block(-9.11,2.35,0,.26,.24,2.88,dark);
    for(const s of signs) {
      block(-8.79,5.49,s*4.98,6.37,.24,.26,dark);
      block(-8.79,3.87,s*5.1,6.78,.1,.29,0x996b43);
      block(0,6.81,s*4.59,18.46,.18,.29,dark);
      block(0,.12,s*4.54,18.19,.26,.23,0x56402e);
      block(4.39,.17,s*.37,.12,2.72,.69,0x813628);
    }
    block(0,6.83,0,18,.15,9,0x694935);
    for(const u of [-5.4,-2.7,0,2.7,5.4]) block(u,6.51,0,.2,.4,8.68,dark);
    for(const s of signs) {
      block(-7.14,2.7,s*4.82,3.76,.2,.8,dark);
      for(const u of [-11.88,-9,-5.7]) block(u,3.82,s*4.98,.21,1.84,.21,timber);
      block(-11.88,3.82,s*1.7,.21,1.84,.21,timber);
      block(-8.8,2.9,s*5.1,6.66,.98,.16,timber);
      block(-9.52,.09,s*1.13,1,2.3,.12,dark);
      block(-9.05,.05,s*1.2,.25,2.38,.19,dark);

      for(const u of [-4,1.6,5.8]) for(const outer of [false,true]) {
        surface(outer?2:41);
        block(u,4.11,s*(outer?4.56:4.2),1.27,1.81,.056,outer?0x425459:ivory);
        surface(61);
        for(const k of [-1,0,1]) {
          block(u+k*.64,4.05,s*(outer?4.6:4.15),.07,1.91,.07,lime);
          block(u,5+k*.9,s*(outer?4.6:4.15),1.39,.07,.07,lime);
        }
      }
    }
    surface(42);
    hip(...p(0,6.95,0),10.75,19.62,4.52,.09,11.3,roof);
    block(0,11.4,0,11.59,.17,.24,0x514338);
    // Open centres preserve an unobstructed view of the sanctuary.
    function skirt(west,east,h) {
      for(const s of signs) quad(p(west,h,s*5.79),p(east,h,s*5.79),
          p(east-1.35,h+.89,s*4.46),p(west+1.35,h+.89,s*4.46),roof);
      for(const u of [west,east]) {
        const v=u===west?u+1.35:u-1.35;
        quad(p(u,h,5.79),p(u,h,-5.79),p(v,h+.89,-4.46),p(v,h+.89,4.46),roof);
      }
    }
    skirt(-12.9,-5.25,5.12);
    quad(p(-11.55,6.01,-4.46),p(-11.55,6.01,4.46),p(-9,6.01,4.46),p(-9,6.01,-4.46),roof);
    for(const s of signs) quad(p(-5.4,2.52,s*5.79),p(10.35,2.52,s*5.79),
      p(9,3.41,s*4.46),p(-5.4,3.41,s*4.46),roof);
    quad(p(10.35,2.52,-5.79),p(10.35,2.52,5.79),p(9,3.41,4.46),p(9,3.41,-4.46),roof);
    surface(18);
    for(const u of [-5.62,5.62]) {
      ring(...p(u,11.31,0),.23,.38,.32,bronze,8);
      ring(...p(u,11.69,0),.32,.27,.47,gold,8);
      ring(...p(u,11.96,0),.47,.71,.042,gold,8);
      cross(f,u,12.67,0,1.16,dark);
    }
    surface(17);
    block(4.72,.08,0,.31,4.95,8.6,green);
    block(4.52,.1,0,.13,2.83,1.56,red);
    for(const h of [.26,.99,2.96,3.2,4.66]) block(4.47,h,0,.28,.105,8.4,bronze);
    for(const s of signs) for(const v of [1.66,3.21]) panel(f,4.36,1.26,s*v,1.17,1.46,1.5+(v<2?.5:1.5)*s);
    panel(f,4.31,3.4,0,1.32,1.04,6);
    cross(f,4.37,4.83,0,1.46);
    cross(f,4.18,1.19,0,1.29);
    block(2.67,1.05,0,.84,.045,1.18,ivory);
    block(2.67,1.1,0,.49,.07,.34,red);
    chandelier(f,-.86,6.82,4.3,.63,6);
  } else {
    surface(61);
    for(const s of signs) {
      surface(61);
      // Raised seat boards and a narrow moulding along the bench backs.
      block(1,.44,s*3.72,7.11,.087,.67,0x9b704b);
      block(1,.94,s*3.89,7.13,.078,.59,0x785135);
      for(let i=0;i<6;i++) block(-1.95+i*1.17,.11,s*3.58,.095,.33,.13,timber);
      // Alternating projecting log ends at the four corners.
      for(let i=0;i<24;i++) {
        const h=.39+i*.263;
        const c=tint(timber,.77+.21*Math.cos(i*3.3));
        for(const u of [-8.84,8.84])
          block(u,h,s*4.41,i%2?.32:1.03,.249,i%2?.84:.32,c);
        // Hewn faces stand just proud of the continuous wall. Leave
        // the rebate in shadow and bevel the lower edge of each course.
        const spans=h+.261>4.06 && h<5.94
          ?[[-8.73,-4.7],[-3.3,.9],[2.3,5.1],[6.5,8.73]]:[[-8.73,8.73]];
        const depth=.016+.006*Math.sin(i*7+s);
        const log=(face,a,b)=>{
          const v=face(a,h+.039,depth),w=face(b,h+.039,depth);
          quad(face(a,h+.014,.002),face(b,h+.014,.002),w,v,tint(c,.76));
          quad(v,w,face(b,h+.261,depth),face(a,h+.261,depth),
            tint(0x886347,.91+.085*Math.sin(i*2.3+s)+.025*Math.cos(i*7)));
        };
        for(const [a,b] of spans) log((u,t,r)=>p(u,t,s*(4.54+r)),a,b);
        for(const [a,b] of spans) if(a<4.3) log((u,t,r)=>p(u,t,s*(4.22-r)),a,Math.min(b,4.3));
        log((v,t,r)=>p(-9.035-r,t,s*v),h<2.4?1.14:0,4.27);
        log((v,t,r)=>p(9.005+r,t,s*v),0,4.27);
      }
      for(const u of [-4,1.6,5.8]) {
        block(u,3.98,s*4.65,1.61,.1,.34,dark);
        block(u,5.93,s*4.63,1.58,.11,.26,timber);
      }
      // Oak leaves folded back against the jambs. Wrought strap hinges.
      surface(52);
      for(let i=0;i<5;i++) block(-9.13-i*.196,.12,s*1.059,.182,2.2,.035,tint(timber,.88+.05*i));
      surface(18);
      for(const h of [.44,1.94]) block(-9.45,h,s*1.033,.8,.065,.033,0x39332b);
      // Beaded doors, inset fields and turned bases of the icon screen.
      for(const v of [.045,.722]) block(4.276,.18,s*v,.058,2.64,.047,gold);
      for(const h of [.28,.93,2.12,2.77]) block(4.264,h,s*.38,.062,.047,.69,bronze);
      for(const h of [.59,2.47]) rosette(f,4.23,h,s*.38,.19,8);
      for(const v of [.88,2.43,3.95]) for(const h of [1,2.8])
        ring(...p(4.24,h,s*v),.143,.14,.113,bronze,8);
      surface(61);
      for(let i=0;i<12;i++) {
        const v=s*(.21+.421*i);
        block(-11.89,2.34,v,.67,.26,.115,dark);
      }
      // Four helically cut gallery supports.
      surface(52);
      for(const v of [1.7,4.98]) {
        const pt=(a,t)=>p(-11.88+.19*Math.sin(a+11*t),.16+2.37*t,s*v+.19*Math.cos(a+11*t));
        for(let i=0;i<22;i++) for(let j=0;j<4;j++) {
          const a=j*TAU/4,b=a+TAU/4;
          quad(pt(a,i/22),pt(b,i/22),pt(b,(i+1)/22),pt(a,(i+1)/22),i%2?0xa87852:timber);
        }
        for(const h of [.04,2.5,3.84]) block(-11.88,h,s*v,.45,.18,.45,timber);
      }
      for(let i=0;i<20;i++) {
        const v=s*(i+.5)*.252;
        block(-12.202,2.91,v,.046,.96,.235,tint(timber,.88+.13*Math.sin(i*17)));
      }
      surface(61);
      for(const u of [-4,1.6,5.8]) for(const v of [4.6,4.15]) for(const k of [-1,1]) {
        block(u+.32*k,4.11,s*v,.031,1.81,.08,lime);
        block(u,5+.45*k,s*v,1.25,.031,.08,lime);
      }
      for(let i=0;i<4;i++) {
        const v=s*(1.24+i*.81);
        panel(f,4.32,3.53,v,.57,.74,12+i+(s===1?4:0));
        rosette(f,4.28,.62,v,.206,8);
      }
      for(const v of [.88,2.43,3.95]) {
        block(4.24,1.05,s*v,.19,1.84,.14,gold);
        candle(f,4.08,1.095,s*v,.36,true);
      }
    }
    for(let u=-8.6;u<4.5;u+=.34) block(u,.091,0,.013,.005,8.4,dark);
  }
  surface(0);
}

export function buildMonastery(m,y,detailed=false) {
  const p=(x,h,z)=>[x,y+h,origin+z];
  const b=(x,h,z,w,t,d,c)=>box(...p(x,h,z),w,t,d,c);
  const cap=(x,h,z,w,d,r,c=roof)=>{
    surface(42);
    hip(...p(x,h,z),w,d,r,Math.max(.11,w-d),Math.max(.11,d-w),c);
    surface(0);
  };
  if(!detailed) {
    for(const {x,z,w,d,h,c,material} of solids) {
      surface(material,material===50?Math.round((y+12)*2):0);
      b(x,-.09,z,w,h+.09,d,c);
      if(h===1.82) {
        // Fieldstone footing, recessed eaves and two slopes of split shingles.
        b(x,-.08,z,w+.085,.43,d+.085,0x827965);
        surface(61);
        b(x,h-.095,z,w+.12,.105,d+.12,0x514435);
        const length=x===0?d-.12:d+.35;
        b(x,h,z,w+.35,.064,length,roof);
        cap(x,h+.064,z,w+.35,length,.23);
      } else if(material===50 || material===52) {
        surface(51);
        b(x,-.06,z,w+.065,.39,d+.065,0x95856b);
        surface(61);
        b(x,h-.2,z,w+.14,.17,d+.14,dark);
      }
    }
    surface(52);
    for(const {x,z,w,h,c} of posts) if(h) b(x,0,z,w,h,w,c);
    // Curb around an open shaft. Only the masonry obstructs the walk.
    surface(16);
    for(const s of signs) {
      b(-70,.02,s*.765,1.75,.83,.22,stone);
      b(-70+s*.765,.02,0,.22,.83,1.31,stone);
      b(0,.01,s*3,1.13,.46,1.13,stone);
      b(0,3.31,s*3,1.17,.24,1.17,stone);
    }
    surface(0);
    b(-70,.04,0,1.32,.02,1.32,0x201c16);
    surface(61);
    b(-70,1.61,0,2.43,.19,.19,timber);
    b(-70,.07,0,.035,1.55,.035,0x967546);
    // Entrance, open leaves, tie rail outside the precinct.
    b(0,3.55,0,.6,.44,6.82,dark);
    cap(0,3.99,0,2.7,8.4,1.51);
    surface(52);
    b(0,5.28,0,.093,1.18,.093,dark);
    b(0,6,0,.093,.09,.67,dark);
    for(const s of signs) {
      surface(52);
      b(-1.25,.12,s*2.67,2.5,2.07,.12,timber);
      b(4,0,s*8,.21,1.22,.21,dark);
      b(8,0,s*8,.21,1.22,.21,dark);
      surface(61);
      b(6,.96,s*8,4.4,.17,.16,timber);
    }
    surface(5);
    for(const [x,z,w,d,h] of [[-11,0,22,4,.027],[-21,9,3,20,.032],[-38.5,18,33,2.4,.039],
      [-38,13,2.35,11,.044],[-52,0,2.12,36,.05],[-61,0,18,2.1,.063],[-69,0,1.9,23,.057],
      [-35,48,2.1,60,.058],[-64,54,58,3.7,.065]]) b(x,0,z,w,h,d,0xb49b76);
    // Detached open bell stage.
    // A skirt around an open stage leaves room for the bell to swing.
    surface(42);
    for(let i=0;i<4;i++) {
      const corner=(j,r,h)=>p(-17+signs[(j>>1)&1]*r,h,15+signs[(j^(j>>1))&1]*r);
      quad(corner(i,3.58,5.58),corner(i+1,3.58,5.58),corner(i+1,2.34,6.62),corner(i,2.34,6.62),roof);
    }
    surface(61);
    for(const a of signs) for(const s of signs) b(-17+a*2.32,5.8,15+s*2.32,.34,3.18,.34,dark);
    b(-17,8.67,15,5.19,.36,5.19,dark);
    b(-17,8.46,15,4.87,.23,.29,timber);
    b(-17,14.26,15,.09,1.25,.09,dark);
    b(-17,15.07,15,.72,.085,.09,dark);
    b(-17,6.51,15,4.92,.15,4.92,timber);
    cap(-17,9,15,6.53,6.53,5.37);
    surface(18);
    ring(...p(-17,7.06,15),.8,.29,.53,bronze,10);
    ring(...p(-17,7.35,15),.53,1.14,.34,0x776340,10);
    // Covered walk, its three wings now in secular use.
    for(const [x,z,w,d] of ranges) {
      cap(x,3.2,z,w+1.5,d+1.5,3.77,x< -90?0x877154:roof);
      const along=w>d;
      for(const s of signs) {
        for(let i=-2;i<=2;i++) {
          const door=i===0,u=i*(along?w:d)/5,k=door?2.31:1.25;
          const X=x+(along?u:s*(w/2+.046)),Z=z+(along?s*(d/2+.046):u);
          surface(door?17:2);
          b(X,door?0:.95,Z,along?1.35:.12,k,along?.12:1.35,door?dark:0x425352);
          if(!door) {
            surface(61);
            b(X,.91,Z,along?.08:.18,k+.07,along?.18:.08,timber);
            b(X,1.59,Z,along?1.36:.18,.08,along?.18:1.36,timber);
          }
        }
      }
    }
    cap(-82.4,2.61,0,4.98,21.5,1.31);
    for(const s of signs) cap(-69,2.61,s*10.41,30,4.72,1.34);
    surface(61);
    for(const s of signs) b(-70+s,0,0,.16,2.42,.16,dark);
    cap(-70,2.42,0,3.06,2.84,1.29);
    // Herb and kitchen beds, winter soil beneath the separate seasonal rows.
    for(let i=0;i<7;i++) for(const s of signs) {
      const x=-96+i*5.5,z=-53+s*10;
      surface(0);
      b(x,0,z,3.65,.14,16,0x715138);
      surface(90);
      for(const a of [-1,0,1]) hip(...p(x+1.13*a,.14,z),.84,15.7,.16+.04*i,.48,15.43,i%2?0x628044:0x808949);
    }
    for(let i=0;i<5;i++) {
      surface(54);
      ring(...p(-108,.02,37+i*7),2.7,3,2.06,0xb59255,8);
      ring(...p(-108,3.02,37+i*7),2.08,2,0,0xc2a572,8);
    }
  } else {
    // Darker individual stones below the drip line. Vary the exposed
    // faces on each side without introducing a second solid wall.
    const wear=randomStream(1843);
    surface(51);
    for(const {x,z,w,d,h} of solids) if(h===1.82) {
      const along=w>d,L=Math.max(w,d)/2;
      for(const side of signs) for(let u=-L+.55;u<L-.6;u+=.78+wear()*2.65) {
        const foot=wear()<.48, v=side*(foot?.369:.328);
        const face=(a,t)=>along?p(x+u+a,t,z+v):p(x+v,t,z+u+a);
        const low=foot?.035+wear()*.12:.4+wear()*1.1;
        const r=.09+wear()*.16, top=low+.09+wear()*.09;
        quad(face(-r,low),face(r,low+.012),face(r*.84,top),face(-r*.77,top-.017),
          tint(foot?0x837a66:stone,.79+.27*wear()));
      }
    }
    for(const s of signs) {
      surface(52);
      for(const x of [-.43,-2.23]) b(x,.19,s*2.67,.13,2,.17,dark);
      surface(61);
      for(const h of [.37,1.77]) b(-1.25,h,s*2.67,2.48,.14,.17,dark);
      surface(61);
      for(const a of signs) {
        const face=(u,h,v)=>a===1?p(-17+u,h,15+s*v):p(-17+s*v,h,15+u);
        const rail=(u,h,v,w,t,d,c)=>box(...face(u,h,v),a===1?w:d,t,a===1?d:w,c);
        surface(52);
        for(let i=-9;i<=9;i++) rail(i*.31,.21,2.96,.046,5.35,.083,tint(timber,.72+.17*Math.cos(i*13)));
        surface(61);
        for(const h of [.16,2.66,5.37]) rail(0,h,2.99,6.15,.18,.18,dark);
        for(const k of signs) {
          quad(face(k*2.29,7,2.32),face(k*2.29,7.31,2.32),
            face(k*.92,8.71,2.32),face(k*.61,8.71,2.32),timber);
        }
      }
      surface(52);
      for(let i=0;i<11;i++) b(-.55-i*.182,.15,s*2.595,.17,2.02,.034,tint(timber,.89+.14*Math.sin(i*7)));
      surface(18);
      for(const h of [.4,1.8]) {
        b(-1.12,h,s*2.562,1.63,.098,.049,0x403d36);
        for(const x of [-.53,-1,-1.67]) b(x,h+.028,s*2.528,.046,.046,.034,bronze);
      }
      surface(16);
      b(-70,.84,s*.767,1.86,.095,.32,lime);
      b(-70+s*.767,.84,0,.32,.095,1.22,lime);
      surface(61);
      // A continuous wall plate ties the open bays together.
      b(-69,2.51,s*9,25.5,.19,.22,dark);
      b(-81,2.51,s*4.54,.22,.19,9.08,dark);
      for(let i=0;i<7;i++) {
        const x=-81+i*4,z=s*9;
        surface(16);
        b(x,.02,z,.36,.26,.36,stone);
        surface(61);
        b(x,2.43,z,.56,.24,.45,timber);
        for(const a of signs) tri(p(x,2.55,z),p(x+a*1.23,2.59,z),p(x,1.64,z),dark);
      }
    }
    surface(61);
    // Drip sills, lintels and a splash course along the three inner faces.
    for(const side of [-1,0,1]) {
      const trim=(u,h,w,t,d,c)=>side?b(-70+u,h,side*11.9,w,t,d,c):b(-83.9,h,u,d,t,w,c);
      surface(16);
      trim(0,.01,side?28:24,.32,.26,stone);
      for(const i of [-2,-1,0,1,2]) {
        const u=i*(side?5.6:8);
        surface(61);
        trim(u,i?2.21:2.32,1.65,.11,.25,dark);
        if(i) trim(u,.83,1.57,.11,.39,0x967e60);
        for(const k of signs) trim(u+.705*k,i?.91:.02,.089,i?1.34:2.3,.19,timber);
      }
    }
    surface(61);
    b(-68.78,1.32,0,.09,.42,.085,dark);
    b(-68.63,1.32,0,.31,.075,.085,timber);
    for(let i=-4;i<=4;i++) b(-70+i*.042,1.592,0,.037,.225,.225,0xb49261);
    surface(18);
    for(const [h,r] of [[7.09,.788],[7.31,.592],[8.26,.406]])
      ring(...p(-17,h,15),r,.055,r-.018,0xa38046,16);
    surface(90);
    for(let i=0;i<7;i++) for(const s of signs) for(let j=0;j<16;j++) {
      const x=-96+i*5.5,z=-60.5+s*10+j;
      for(const a of [-1,0,1]) {
        const u=x+a*1.13;
        for(const k of signs) tri(p(u,.28,z),p(u+k*.41,.64,z-.22),p(u+k*.27,.53,z+.3),0x79944a);
      }
    }
  }
  for(const [x,z,h,name] of trees) treeWind(name,y,h,()=>{
    const radius=h*(name==='apple'?.46:.33),leaf=70+Math.abs(Math.floor(x))%10;
    if(!detailed) {
      surface(39);
      ring(...p(x,0,z),h*.026,h*.62,h*.009,dark,5);
      winterBoughs(...p(x,0,z),h,radius);
    }
    for(let i=detailed?7:0;i<(detailed?16:7);i++) {
      const a=x+i*2.4,r=radius*(i===0?0:detailed?.72:.53);
      const w=radius*(detailed?.76:1.56);
      spray(...p(x+r*Math.cos(a),h*(.68+.09*Math.sin(i)),z+r*Math.sin(a)),w,w*1.04,
        tint(name==='lime'?0x657938:0x527035,.92+.13*Math.cos(i)),a+.9,.61*Math.sin(3*a),name==='lime'?0:4,leaf);
    }
  });
  church(y,detailed);
}
