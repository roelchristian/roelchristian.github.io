// XXV. Local x runs south, z runs west from the landward threshold.
// The 3D shoreline differs from the survey. Set out from the jetty axis.
import {box,ring,quad,randomStream,tint,surface} from './mesh.js';

export const hall={x:14,z:315,width:8,covered:5.5,depth:8,floor:1.24};
const {x:X,z:Z,floor:Y}=hall;
const ivory=0xf4e8c9, green=0x325749, fir=0x263e37, oak=0x906344;
const stone=0xcab997, iron=0x453932, cane=0xbc8a52, cream=0xfff0cd;
const block=(x,y,z,w,h,d,c,a=0)=>box(X+x,Y+y,Z+z,w,h,d,c,a);
const turn=(x,y,z,r,h,t,c,n=10)=>ring(X+x,Y+y,Z+z,r,h,t,c,n);
const bays=[-3.86,-1.29,1.29,3.86], sides=[-1,1];
const tables=[[-2.38,2.72],[2.38,2.72]];
const chairs=[[0,-1.02],[.98,0],[0,1.02],[-.98,0]];

// The western apron follows the little bow of the bank. Survey offsets
// are measured from the square deck, north to south, at two-metre intervals.
const offsets=[1.06,1.10,1.29,1.56,1.94];
export function deckEdge(x) {
  const k=Math.min(4,Math.max(0,(x+4)/2)),i=Math.min(3,Math.floor(k));
  return hall.depth+offsets[i]+(k-i)*(offsets[i+1]-offsets[i]);
}

// null leaves the bank to the ordinary terrain and water tests. A closed
// perimeter on both sides of each rail admits entry only through the porch.
export function hallAccess(x,z) {
  const u=Math.abs(x-X),v=z-Z;
  if(u>4.23 || v<-.22 || v>deckEdge(x-X)+.24) return null;
  if(v<.32) return u<1.03;
  if(u>3.57 || v>deckEdge(x-X)-.44 || (v<1.15 && u>1.1)) return false;
  if(Math.abs(v-5.37)<.32 && (Math.abs(u-1.29)<.33 || u>3.52)) return false;
  if(u>2.72 && v>5.32 && v<7.46 && x>X) return false;
  const dx=u-tables[1][0],dz=v-tables[1][1];
  if(Math.hypot(dx,dz)<.79) return false;
  return !chairs.some(([a,b])=>Math.hypot(dx-a,dz-b)<.54);
}

function structure(brace) {
  for(const x of bays) {
    for(const z of [.32,2.75,5.32,7.68]) {
      block(x*.952,-3,z,.48,2.56,.48,stone);
      block(x*.952,-.49,z,.56,.11,.56,0x998873);
      for(const k of [-.84,-1.21,-1.58])
        block(x*.952,k,z,.486,.017,.486,0x927f67);
    }
    block(x*.952,-.38,4,.24,.24,7.98,iron);
  }
  block(0,-.17,4,8,.11,8,oak);
  block(0,-.34,-.21,2.42,.23,.48,stone);
  const rnd=randomStream(1878);
  surface(23);
  for(let i=0;i<40;i++) block(0,-.073,.1+i*.2,8,.073,.194,tint(0xb48c65,.88+.19*rnd()));
  surface(0);
  for(const s of sides) {
    block(3.94*s,-.29,4,.12,.23,8,green);
    block(0,-.29,4+s*3.94,7.77,.23,.12,green);
  }

  for(const x of bays) for(const z of [.13,5.37]) {
    block(x,0,z,.155,3.05,.155,ivory);
    for(const [y,r,h,c] of [[0,.24,.14,green],[.14,.2,.69,ivory],[.83,.23,.07,green],
        [2.29,.19,.055,green],[2.83,.21,.12,green],[2.95,.27,.1,ivory]])
      block(x,y,z,r,h,r,c);
    const dir=z<1?1:-1;
    brace([x+X,Y+2.35,Z+z],[x+X,Y+3,Z+z+dir*.71],.097,green);
    for(const s of sides) if(Math.abs(x+s)<4) {
      brace([x+X,Y+2.35,Z+z],[x+X+s*.65,Y+3,Z+z],.104,green);
      brace([x+X,Y+2.62,Z+z],[x+X+s*.41,Y+3,Z+z],.045,ivory);
    }
    block(x,2.99,z,.25,.09,.25,green);
  }
  for(const z of [.13,5.37]) block(0,3.05,z,8,.19,.19,green);
  // Pegged fascia and a fine painted bead above the brackets.
  for(const z of [.13,5.37]) {
    block(0,3.066,z,8.06,.028,.211,ivory);
    for(const x of bays) for(const side of sides)
      block(x,3.125,z+side*.102,.054,.054,.02,0x988355);
  }
  for(const x of bays) block(x,3.05,2.75,.16,.19,5.24,green);
  for(let j=-8;j<=8;j++) block(j*.49,3.19,2.75,.079,.13,6.26,oak);
  block(0,3.32,2.75,8.85,.075,6.35,0xa57a52);
  for(const s of sides) {
    block(0,3.24,2.75+s*3.16,8.9,.16,.095,ivory);
    block(s*4.41,3.24,2.75,.095,.16,6.25,ivory);
  }
  // Overlapping courses follow the four pitches to a short capped ridge.
  for(let j=0;j<18;j++) {
    const inset=3.19*j/18;
    const w=4.49-inset,d=3.24-inset,y=Y+3.40+j*.071;
    for(const s of sides) for(const end of [true,false]) {
      const span=end?d:w,n=Math.round(span*2/.205)+(j%2);
      const at=(i,t)=>{
        const p=(2*i/n-1)*(span-t*.185),q=s*((end?w:d)-t*.185);
        return [X+(end?q:p),y+t*.085,Z+2.75+(end?p:q)];
      };
      for(let k=0;k<n;k++) {
        const tone=tint(0x796959,.86+.20*rnd());
        quad(at(k,0),at(k+1,0),at(k+1,1),at(k,1),tone);
      }
    }
  }
  for(const s of sides) for(const t of sides)
    brace([X+s*4.49,Y+3.42,Z+2.75+t*3.24],[X+s*1.25,Y+4.70,Z+2.75],.105,0x544740);
  block(0,4.66,2.75,2.66,.117,.17,iron);
}

function apron() {
  const rnd=randomStream(1885);
  // Lay narrow boards out from the old rim beam. Each end is cut to
  // the rail line so that the skew of the last bay leaves no gap.
  const point=(x,h,d)=>[X+x,Y+h,Z+d];
  surface(24);
  for(let i=0;i<40;i++) {
    const a=i*.2-3.996,b=a+.192,left=deckEdge(a),right=deckEdge(b);
    const c=tint(0xb28a63,.91+.18*rnd());
    quad(point(a,0,8),point(b,0,8),point(b,0,right),point(a,0,left),c);
    quad(point(a,0,left),point(b,0,right),point(b,-.08,right),point(a,-.08,left),oak);
  }
  surface(0);
  for(let i=-4;i<4;i+=2) {
    const a=deckEdge(i),b=deckEdge(i+2);
    const angle=Math.atan2(b-a,2),len=Math.hypot(2,b-a);
    block(i+1,-.26,(a+b)/2-.065,len+.025,.19,.13,green,angle);
    block(i+1,-.16,(a+b)/2-.25,len+.035,.092,.50,iron,angle);
  }
  for(const x of [-3.86,-2,0,2,3.86]) {
    const end=deckEdge(x)-.14;
    block(x,-.37,(7.76+end)/2,.145,.30,end-7.76,iron);
    surface(25);
    turn(x,-3.2,end-.18,.147,2.88,.125,iron);
    surface(0);
    turn(x,-.63,end-.18,.142,.062,.142,fir);
  }
  for(const s of sides) {
    const d=deckEdge(4*s);
    block(3.94*s,-.29,(8+d)/2,.12,.23,d-8,green);
  }
}

function rails() {
  function run(x,z,dx,dz) {
    const n=Math.round(Math.hypot(dx,dz)/.175);
    for(const [y,h,w,c] of [[.11,.095,.085,green],[.81,.08,.085,green],[.89,.055,.125,oak]])
      block(x+dx/2,y,z+dz/2,Math.hypot(dx,dz),h,w,c,Math.atan2(dz,dx));
    for(let j=1;j<n;j++) block(x+dx*j/n,.205,z+dz*j/n,.045,.605,.045,ivory);
  }
  for(const s of sides) {
    for(const z of [2.75,7.86]) {
      block(s*3.86,0,z,.14,.99,.14,green);
      block(s*3.86,.99,z,.185,.06,.185,ivory);
    }
    for(const z of [.13,2.75,5.37]) run(s*3.86,z,0,z>5?2.49:2.62);
    run(3.86*s,7.86,0,deckEdge(3.86*s)-8);
    // The two sheltered bays flank a clear central entrance.
    const x=s*2.575;
    block(x,0,.13,2.42,1.29,.078,green);
    for(let j=-7;j<=7;j++) block(x+j*.153,.14,.13,.136,1.01,.10,ivory);
    block(x,1.29,.13,2.48,.065,.165,oak);
    for(let j=-5;j<=5;j++) block(x+j*.20,1.355,.13,.036,1.69,.046,green);
  }
  let last;
  for(const x of [-3.86,-2,0,2,3.86]) {
    const z=deckEdge(x)-.14;
    block(x,0,z,.14,.99,.14,green);
    block(x,.99,z,.185,.06,.185,ivory);
    if(last) run(last.x,last.z,x-last.x,z-last.z);
    last={x,z};
  }
  for(let i=0;i<3;i++) {
    const x=bays[i];
    // Striped canvas drawn up just below the western beam.
    for(let j=0;j<15;j++) {
      const a=x+.097+(j+.5)*.159;
      block(a,2.78,5.456,.159,.256,.041,j%2?0x627d67:cream);
      block(a,2.755,5.456,.159,.10,.095,j%2?0x536d59:ivory);
    }
    block(x+1.285,2.73,5.456,2.41,.026,.044,oak);
  }
}

function furniture(brace) {
  // Fitted bench, panelled cupboard and a tray ready for tea.
  for(let i=0;i<5;i++) block(-2.55,.43,.32+i*.107,2.34,.058,.1,oak);
  for(const x of [-3.61,-2.55,-1.49]) block(x,0,.55,.11,.43,.45,green);
  for(const x of [-3.13,-1.97]) block(x,.488,.53,1.10,.09,.48,0x829474);
  block(2.56,0,.52,2.2,.82,.58,oak);
  for(let i=0;i<3;i++) {
    const x=1.85+i*.71;
    block(x,.09,.83,.665,.67,.05,green);
    block(x,.156,.86,.55,.53,.025,0x4b6752);
    turn(x+.227,.61,.898,.029,.045,.035,0xc69c53);
  }
  block(2.56,.82,.52,2.32,.082,.72,0x694932);
  block(2.67,.902,.51,.77,.035,.41,0xaa8752);
  turn(2.78,.937,.51,.116,.20,.071,cream);
  turn(2.78,1.137,.51,.083,.047,.023,ivory);
  // A small porcelain service. The cups sit in their saucers, with
  // the handles turned outwards so that either can be lifted clear.
  const loop=(x,y,z,w,h)=>{
    const p=i=>[X+x+w*Math.sin(i*Math.PI/8),Y+y+h*Math.cos(i*Math.PI/8),Z+z];
    for(let i=0;i<8;i++) brace(p(i),p(i+1),.009,cream);
  };
  loop(2.706,1.039,.51,-.086,.064);
  brace([X+2.86,Y+1.007,Z+.51],[X+2.986,Y+1.12,Z+.51],.035,cream);
  turn(2.78,1.184,.51,.024,.024,.016,green);
  turn(2.78,1.125,.51,.078,.009,.076,green);
  for(const x of [2.415,2.595]) {
    turn(x,.937,.59,.05,.014,.076,ivory);
    turn(x,.951,.59,.031,.071,.051,cream);
    turn(x,1.014,.59,.051,.005,.052,green);
    turn(x,1.022,.59,.044,.002,.044,0x804622);
    loop(x+(x<2.5?-.038:.038),.989,.59,x<2.5?-.03:.03,.026);
  }

  for(const [x,z] of tables) {
    turn(x,0,z,.32,.083,.23,green);
    turn(x,.083,z,.147,.56,.063,oak);
    turn(x,.643,z,.12,.078,.34,green);
    turn(x,.721,z,.59,.054,.59,oak,24);
    turn(x,.775,z,.55,.012,.55,ivory,24);
    for(const [a,b] of chairs) {
      const u=x+a,v=z+b,rot=Math.atan2(b,a);
      const point=(f,g,y)=>[X+u+f*Math.cos(rot)-g*Math.sin(rot),Y+y,Z+v+f*Math.sin(rot)+g*Math.cos(rot)];
      for(const s of sides) for(const t of sides)
        brace(point(.20*s,.2*t,.01),point(.146*s,.146*t,.45),.039,oak);
      turn(u,.419,v,.284,.073,.297,cane,14);
      turn(u,.492,v,.263,.038,.263,0x839871,14);
      const arc=(i,h)=>point(.291*Math.cos(i*.26),.291*Math.sin(i*.26),.49+h*(.46-.17*(i/6)**2));
      for(let i=-6;i<=6;i++) {
        const [px,py,pz]=arc(i,0);
        ring(px,py,pz,.013,arc(i,1)[1]-py,.013,cane,5);
        if(i<6) for(const t of [.66,1]) brace(arc(i,t),arc(i+1,t),.034,oak);
      }
    }
  }
  // A canvas reclining chair set apart on the open deck.
  for(const s of sides) {
    const x=X+3.31+s*.31;
    brace([x,Y,Z+5.86],[x,Y+.58,Z+6.96],.05,oak);
    brace([x,Y,Z+7.14],[x,Y+1.03,Z+5.68],.05,oak);
  }
  for(const [z,h] of [[5.69,1.03],[6.35,.35],[7.05,.51]]) block(3.31,h-.03,z,.66,.034,.04,oak);
  for(let j=0;j<9;j++) {
    const a=X+3.04+j*.06;
    const p=(x,z,y)=>[x,Y+y,Z+z];
    for(const [z,y,b,h] of [[5.69,1.03,6.35,.35],[6.35,.35,7.05,.51]])
      quad(p(a,z,y),p(a+.06,z,y),p(a+.06,b,h),p(a,b,h),j%2?green:cream);
  }
}

export function buildSeehalle(brace) {
  structure(brace);
  apron();
  rails();
  furniture(brace);
}
