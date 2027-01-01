// XXV. Two boat wells open westwards, below a five-bay timber shed.
// The working end stands on the bank and the outer bays on tarred piles.
import {lantern} from './illumination.js';
import {box,ring,quad,tri,tint,randomStream,surface,unit,cross} from './mesh.js';

const oak=0x946b48, timber=0x684735, pitch=0x382f2a, moss=0x494336;
const green=0x365749, pine=0x254139, ivory=0xe3d2aa, iron=0x373535;
const brass=0xb48a4e, hemp=0xb6996d, shingle=0x695e51;
const ends=[-1,1], frames=[299.6,303.36,307.12,310.88,314.64,318.4];
function block(x,y,z,w,h,d,c,glass=false) {
  surface(glass?15:c===iron||c===brass?0:h>w && h>d?25:w>d?23:24);
  box(x-31,y,z,w,h,d,c);
  surface(0);
}
const round=(x,y,z,r,h,t,c,n=8)=>ring(x-31,y,z,r,h,t,c,n);

// Square section braces and smaller round fittings, including the ironwork.
function bar(a,b,width,col,n=4) {
  const d=unit(b.map((v,i)=>v-a[i]));
  const e=unit(cross(d,Math.abs(d[1])>.98?[1,0,0]:[0,1,0])),f=cross(d,e);
  function point(p,k) {
    const t=(k+.5)*Math.PI*2/n,r=width/(2*Math.cos(Math.PI/n));
    return p.map((v,i)=>v+r*(Math.cos(t)*e[i]+Math.sin(t)*f[i])-(i===0?31:0));
  }
  for(let i=0;i<n;i++) quad(point(a,i),point(b,i),point(b,i+1),point(a,i+1),col);
}
function decks(rnd) {
  block(0,-1,305,10,1.55,11,pitch);
  for(let j=0;j<50;j++) block(0,.55,299.61+j*.22,10,.21,.216,tint(oak,.86+rnd()*.17));
  for(const x of [-4.4,0,4.4]) {
    const w=x?1.37:1.04;
    for(const s of ends) block(x+s*(w/2-.09),.44,315,.17,.23,9.03,timber);
    for(let j=0;j<45;j++)
      block(x,.67,310.6+j*.2,w,.09,.196,tint(0xb68c63,.87+rnd()*.18));
    for(const z of [311.8,315.35,318.9]) {
      round(x,-3,z,.17,3.14,.165,pitch);
      round(x,.14,z,.165,.45,.158,moss);
      if(z===315.35 || (x>=0 && z===311.8)) continue;
      round(x,.75,z,.104,.46,.098,timber);
      round(x,1.14,z,.112,.075,.114,iron);
      for(let i=0;i<3;i++) round(x,.858+i*.036,z,.112,.032,.112,hemp);
    }
    block(x,.4,319.46,w,.28,.12,pitch);
  }
  // Pair of sling tackles in the empty northern berth. Broad leather
  // strops with a slack bight are hauled clear of the surface.
  for(const z of [313,316.95]) {
    for(const s of ends) {
      const x=-2.2+s*1.13;
      block(x,4.32,z,.11,.34,.135,iron);
      for(const i of ends) bar([x+i*.045,4.38,z],[x+i*.045,1.49,z],.021,hemp);
      block(x,1.34,z,.14,.25,.10,oak);
      bar([x,1.46,z-.081],[x,1.46,z+.081],.065,iron,6);
    }
    const p=(j,a)=>[-33.2+1.13*j, .62+.73*j*j,z+a*.081];
    for(let i=-6;i<6;i++) quad(p(i/6,-1),p(i/6,1),p((i+1)/6,1),p((i+1)/6,-1),timber);
  }
  // Boatman's bench and spare oars, racked along the inside of the north wall.
  for(const z of [306.95,310.15]) for(const x of [-4.48,-3.87])
    block(x,.76,z,.09,.82,.09,timber);
  block(-4.18,1.58,308.55,.86,.094,3.6,oak);
  for(const z of [306.95,310.15]) block(-4.64,1.89,z,.36,1,.095,green);
  for(let j=0;j<3;j++) {
    const y=2+j*.32;
    bar([-4.41,y,306.15],[-4.41,y,310],.054,oak,6);
    block(-4.41,y-.081,310.37,.043,.162,.8,ivory);
    block(-4.41,y-.085,310.51,.049,.17,.095,green);
  }
}
function sides(rnd) {
  for(const s of ends) {
    const x=s*5;
    for(const z of frames) {
      round(x,-3,z,.243,3.15,.225,pitch);
      round(x,.15,z,.23,.51,.222,moss);
      // The south post is carried by the lintel over the gallery opening.
      if(s>0 && z===314.64) {
        block(x,3.12,z,.32,1.88,.29,timber);
        continue;
      }
      block(x,.61,z,.32,4.39,.29,timber);
      block(s*5.155,.68,z,.097,4.29,.18,green);
      for(const y of [.89,2.61,4.24,4.57])
        block(s*5.212,y,z,.03,.05,.06,iron);
      bar([x,4.09,z],[s*6.04,5.02,z],.132,green);
      block(s*5.55,4.956,z,1.14,.137,.115,ivory);
      for(const y of [4,4.82]) block(x,y,z,.49,.13,.39,ivory);
    }
    for(let j=0;j<5;j++) {
      if(s>0 && j>=3) continue;
      const z=frames[j]+1.88;
      // Each weatherboard throws a narrow shadow on the course below it.
      for(let i=0;i<23;i++) {
        const y=.12+.201*i;
        const base=i<3?moss:i<6?0x694939:0x875e43;
        const edge=(a,b)=>[-31+s*(5.072-.066*b),y+b*.204,z+a*1.775];
        if(i>=13 && i<=19) continue;
        surface(24);
        quad(edge(-1,0),edge(1,0),edge(1,1),edge(-1,1),tint(base,.87+rnd()*.18));
        block(x,y-.014,z,.146,.02,3.57,pitch);
      }
      // Divided lights between the oak posts. A projecting sill protects
      // the end grain of the lower boards and catches the afternoon light.
      block(x,2.733,z,.05,1.42,3.49,0x203532,true);
      for(const y of [2.69,4.096]) block(x,y,z,.42,.087,3.54,ivory);
      block(x,2.598,z,.48,.098,3.59,green);
      block(x,3.42,z,.107,.043,3.54,ivory);
      for(let i=-4;i<=4;i++) block(x,2.736,z+i*.433,.11,i%4===0?1.436:1.39,i%4===0?.087:.039,ivory);
      for(const t of ends) {
        bar([s*5.116,.91,z+t*1.57],[s*5.116,2.59,z+t*.03],.09,green);
        bar([s*5.10,4.24,z+t*1.64],[s*5.10,4.8,z+t*1.09],.083,ivory);
      }
    }
    for(const [y,h,c] of [[.49,.31,pitch],[.791,.105,green],[4.73,.20,green],[4.93,.112,ivory]])
      if(s>0 && y<1) {
        block(x,y,306.7,.39,h,14.6,c);
        block(x,y,317.3,.39,h,2.6,c);
      } else block(x,y,309,.39,h,19.19,c);
    for(let i=0;i<23;i++) {
      const z=299.21+i*.89;
      bar([s*6.055,5.062,z],[s*.04,8.34,309+(z-309)*.72],.124,oak);
    }
  }
}
// Shortened lights either side of the covered crossing, with a fixed
// transom above the paired jambs. Keep the boat well open below the sill.
function galleryDoor() {
  for(const [a,b] of [[311,314],[316,318.3]]) {
    const z=(a+b)/2,w=b-a;
    block(5,.86,z,.15,1.77,w,oak);
    for(let j=1;j<8;j++) block(4.92,.86+j*.21,z,.035,.028,w,pitch);
    block(5,2.63,z,.06,1.49,w,0x203532,true);
    for(let j=1;j<5;j++) block(5,2.63,a+j*w/5,.13,1.49,.046,ivory);
    for(const y of [2.61,3.4,4.06]) block(5,y,z,.21,.08,w,ivory);
  }
  block(5,4.14,314.65,.17,.59,7.3,oak);
  for(const z of [313.92,316.08]) {
    block(5,.66,z,.32,4.07,.16,green);
    block(5,2.9,z,.38,.12,.23,ivory);
  }
  block(5,3,315,.36,.23,2.5,timber);
  block(5,3.23,315,.06,.91,2,0x203532,true);
  for(const z of [314.5,315,315.5]) block(5,3.23,z,.11,.91,.05,ivory);
  block(4.91,.63,315,.18,.13,2,oak);
}

function lamp(x,y,z) {
  round(x,y,z,.133,.065,.14,iron);
  surface(2,lantern([x-31,y+.217,z],.16));
  round(x,y+.065,z,.111,.304,.14,0xd3b880);
  surface(0);
  for(const a of ends) for(const b of ends)
    bar([x+a*.08,y+.06,z+b*.08],[x+a*.1,y+.38,z+b*.1],.019,iron);
  round(x,y+.372,z,.209,.15,.061,pine);
  round(x,y+.522,z,.059,.062,.044,brass);
}
function trusses() {
  for(const z of frames) {
    block(0,4.64,z,10.47,.26,.23,timber);
    block(0,4.53,z,.214,Math.abs(z-309)>9?1.85:3.64,.21,green);
    for(const s of ends) {
      bar([s*5,3.19,z],[s*3.51,4.76,z],.19,timber);
      bar([s*4.99,4.8,z],[s*.02,6.58,z],.178,oak);
    }
  }
  for(const z of [313,316.95]) block(-2.34,4.55,z,5,.18,.19,oak);
  // Wide, open twin mouths with raised shoulders, ventilated fretwork
  // over the tie beam, iron plates and a lamp on the dividing post.
  block(0,.76,318.37,.326,3.98,.326,green);
  for(const s of ends) {
    const x=2.5*s;
    for(const t of ends) {
      const a=x+2.5*t;
      bar([a,3.22,318.51],[x+t*1.01,4.72,318.51],.18,green);
      bar([a,3.61,318.55],[x+t*1.39,4.72,318.55],.062,ivory);
      if(a===0 && s<0) continue;
      block(a,3.05,318.42,.436,.17,.418,ivory);
      block(a,4.31,318.42,.43,.25,.4,green);
      for(const y of [3.37,4.42]) block(a,y,318.636,.069,.068,.024,iron);
    }
    block(x,4.615,318.49,5,.263,.269,green);
    block(x,4.83,318.64,5,.108,.122,ivory);
    for(let i=0;i<8;i++) {
      const p=x-2.39+i*.6;
      bar([p,4.96,318.44],[p+.278,5.44,318.44],.053,ivory);
      bar([p+.278,5.44,318.44],[p+.56,4.96,318.44],.053,ivory);
    }
  }
  block(0,4.939,318.31,10.12,.584,.094,pine);
  block(0,3.47,318.83,.09,.083,.693,iron);
  bar([0,3.24,318.55],[0,3.5,319.05],.046,iron);
  lamp(0,2.89,319.11);
}

function shoreEnd(rnd) {
  // Opposed leaves at the cart end. The posts are built into the stone
  // pad, where the ground slopes sharply across the threshold.
  block(0,-.09,299.83,10.31,1.04,1.05,0xa69681);
  block(0,.11,299.06,3.99,.548,.92,0xa3937e);
  block(0,.658,299.16,3.82,.171,.70,0xbba991);
  block(0,.829,299.35,3.65,.171,.62,0xc8b99f);
  block(0,4.50,299.57,10,.9,.11,pitch);
  for(const s of ends) {
    for(let i=0;i<18;i++) {
      block(s*(1.66+i*.19),.93,299.445,.18,4.41,.094,tint(oak,.78+rnd()*.20));
    }
    const x=3.25*s;
    block(x,2.09,299.364,1.83,1.76,.08,0x1f3531,true);
    for(const y of [2.04,3.86]) block(x,y,299.28,2.15,.11,.24,ivory);
    for(let j=-2;j<=2;j++) block(x+j*.47,2.13,299.277,j%2?.046:.09,1.75,.095,ivory);
    for(const y of [2.698,3.269]) block(x,y,299.283,1.87,.046,.087,ivory);
    block(x,1.931,299.25,2.21,.11,.335,green);
    block(s*1.637,1,299.31,.208,3.69,.31,green);
    for(let i=0;i<10;i++) rnd(); // preserve the weathering sequence
    block(s*1.95,3.57,299.157,.097,.11,.58,iron);
    lamp(s*1.95,3.026,298.953);
  }
  block(0,4.51,299.26,3.72,.20,.348,ivory);
  block(0,4.83,299.32,10.23,.121,.32,ivory);
}

// Boatman's stores open to the central cart aisle. The bench on the
// opposite wall remains clear along its length for dressing an oar.
function workshop() {
  for(const z of [300.8,304.7]) block(4.61,.76,z,.44,2.1,.095,timber);
  for(const y of [.85,1.42,2.02,2.62]) block(4.61,y,302.75,.52,.065,4,oak);
  for(let j=0;j<4;j++) {
    const z=301.27+j*.91;
    block(4.57,.915,z,.42,.42,.77,timber);
    block(4.35,1.08,z,.04,.07,.24,brass);
    block(4.53,2.085,z,.43,.28,.77,j%2?hemp:ivory);
    block(4.53,2.365,z,.45,.025,.09,green);
  }
  for(let i=0;i<6;i++) {
    const z=301.14+i*.46;
    round(4.58,1.485,z,.16,.31,.16,[pine,ivory,0x904734][i%3]);
    round(4.58,1.795,z,.17,.034,.17,iron);
  }
  // Lidded sea chest, two spare water breakers and their iron hoops.
  block(4.24,.76,306.46,.91,.57,1.94,pine);
  block(4.24,1.33,306.46,.98,.1,2,oak);
  for(const z of [305.79,307.13]) block(4.24,1.43,z,.98,.025,.085,iron);
  block(3.76,1.23,306.46,.052,.16,.09,brass);
  for(const z of [307.99,308.94]) {
    round(4.3,.76,z,.35,.49,.42,oak,10);
    round(4.3,1.25,z,.42,.49,.35,oak,10);
    for(const y of [.86,1.57]) round(4.3,y,z,.38,.062,.38,iron,10);
    round(4.3,1.74,z,.059,.04,.061,pitch);
  }
  // Small writing desk and stool beneath the landward window.
  for(const x of [-4.24,-2.34]) for(const z of [300.1,300.77])
    block(x,.76,z,.085,.73,.085,timber);
  block(-3.29,1.49,300.43,2.09,.083,.86,oak);
  block(-3.29,1.573,300.5,.57,.037,.37,ivory);
  block(-3.29,1.61,300.5,.013,.005,.37,pitch);
  round(-3.77,1.573,300.33,.076,.1,.055,iron);
  round(-3.29,.76,301.38,.16,.41,.085,timber);
  round(-3.29,1.17,301.38,.27,.074,.27,oak);
  // Pegboard, an iron vice and mallet by the existing rack.
  block(-4.77,1.52,304.44,.12,1.14,2.86,timber);
  for(let i=0;i<5;i++) {
    const z=303.41+i*.47;
    block(-4.65,1.83,z,.075,.52,.055,oak);
    block(-4.65,2.35,z,.12,.14,i%2?.29:.18,iron);
  }
  block(-3.8,1.48,307.21,.25,.31,.25,iron);
  bar([-3.62,1.64,307.01],[-3.62,1.64,307.41],.032,brass);
  block(-4,1.674,308.77,.046,.045,.43,timber);
  block(-4,1.674,308.56,.25,.12,.12,oak);
}

function roof(rnd) {
  // Steep short hips over the openings, longer pitches over the sides.
  // Successive shingle courses lap. End-grain colour varies by shake.
  const ridge=7.69, eave=5.18, rise=3.34, rows=24;
  for(const s of ends) {
    block(0,5.015,309+s*10.63,12.28,.182,.143,green);
    block(s*6.047,5.015,309,.137,.182,21.18,green);
    block(0,5.015,309+s*10.71,12.32,.056,.052,ivory);
    block(s*6.122,5.015,309,.052,.056,21.4,ivory);
    for(const end of [true,false]) {
      const point=(a,t,y=0)=>{
        const w=6.12*(1-t),d=ridge+(10.702-ridge)*(1-t);
        return [-31+w*(end?a:s),eave+rise*t+y,309+d*(end?s:a)];
      };
      // A dark underside keeps the rafters in shadow between courses.
      if(end) tri(point(-1,0,-.05),point(1,0,-.05),point(0,1,-.05),timber);
      else quad(point(-1,0,-.05),point(1,0,-.05),point(1,1,-.05),point(-1,1,-.05),timber);
      const count=end?17:rows;
      for(let j=0;j<count;j++) {
        const t=j/count,v=(j+1)/count;
        const n=Math.ceil((end?6.12*(1-t):10.702-3.012*t)*5.5);
        for(let i=0;i<n;i++) {
          const a=2*i/n-1,b=2*(i+1)/n-1,c=tint(shingle,.86+rnd()*.219);
          if(end && j===count-1) tri(point(a,t,.02),point(b,t,.02),point(0,v),c);
          else quad(point(a,t,.02),point(b,t,.02),point(b,v),point(a,v),c);
        }
        if(j) quad(point(-1,t),point(1,t),point(1,t,.02),point(-1,t,.02),pitch);
      }
    }
    for(const t of ends) bar([s*6.1,5.21,309+t*10.7],[0,8.56,309+t*ridge],.14,0x4b433c);
    round(0,8.51,309+s*ridge,.104,.33,.081,pine);
    round(0,8.84,309+s*ridge,.116,.18,.011,brass);
  }
  block(0,8.49,309,.233,.138,15.73,pitch);
}

// The dry floor ends at the two wells. The central finger stops short
// of the dividing post and the left-hand bench projects into the shed.
// Allow for the horse's head before the first step.
export function atShedDoor(x,z) {
  return Math.abs(x+31)<1.05 && z>=296.9 && z<298.59;
}

export function shedFloor(x,z) {
  const u=x+31,a=Math.abs(u);
  if(u>=4.46 && u<=5 && Math.abs(z-315)<.69) return u>4.94?.66:.76;
  if(z<298.59 || z>317.76 || a>4.46) return null;
  if(z<300) return a<1.05 ? (z<298.81?.658:z<299.04?.829:1) : null;
  if(z<301.35 && a>=1.05 && a<1.94) return null;
  if(u< -3.37 && z>306.45) return null;
  if(u< -1.92 && z<302.06 || u< -4.28 && z<306.45) return null;
  if(u>3.9 && z<305.12 || u>3.42 && z>=305.12 && z<=309.69) return null;
  if(z<=310.18 || a<=.34 || u>3.98) return .76;
  return null;
}

export function buildBoathouse() {
  const rnd=randomStream(1885);
  decks(rnd);
  sides(rnd);
  galleryDoor();
  workshop();
  trusses();
  shoreEnd(rnd);
  roof(rnd);
  surface(0);
}
