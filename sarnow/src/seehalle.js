// XXV. Local x runs south, z runs west from the landward threshold.
// The north opening connects to the working range on its lower deck.
import {box,ring,quad,tri,randomStream,tint,surface} from './mesh.js';

export const hall={x:-18.5,z:314,width:9,covered:12,depth:14,floor:1.24};
const {x:X,z:Z,floor:Y}=hall;
const ivory=0xf4e8c9, green=0x325749, fir=0x263e37, oak=0x906344;
const stone=0xcab997, iron=0x453932, cane=0xbc8a52, cream=0xfff0cd;
const block=(x,y,z,w,h,d,c,a=0)=>box(X+x,Y+y,Z+z,w,h,d,c,a);
const turn=(x,y,z,r,h,t,c,n=10)=>ring(X+x,Y+y,Z+z,r,h,t,c,n);
const bays=[-4.36,-1.46,1.46,4.36], sides=[-1,1];
const tables=[[-2.38,7],[2.38,7]];
const chairs=[[0,-1.02],[.98,0],[0,1.02],[-.98,0]];

export function deckEdge() {return hall.depth;}

// Four equal treads connect the shed threshold to the raised gallery.
const lift=u=>.145*Math.max(0,Math.min(4,Math.floor((u+6.9)/.38)+1));
export function hallFloor(x,z) {
  return x<X-4.5 ? .66+lift(x-X) : Y;
}

export function hallAccess(x,z) {
  const a=x-X,u=Math.abs(a),v=z-Z;
  if(a>=-7.5 && a<-4.03 && v>=-1.21 && v<=4.21) {
    if(a<-7.1 || a>-4.84) return v>.42 && v<1.61;
    return v>-.51 && v<3.52;
  }
  if(u>4.72 || v<-.22 || v>14.22) return null;
  if(v<.37) return u<1.12;
  if(u>4.03 || v>13.56) return false;
  if(v<4.64) {
    // Pantry servery with a side entrance. The changing room opens
    // from the centre aisle, behind a return in the curtain.
    if(a>1.03 && (v<1.15 || (a<1.7 && v<1.48) ||
        (v>2.72 && (a<1.7 || v>3.49)))) return false;
    if(a<-1.03 && v>1.65 && (v<2.99 || v>4.02)) return false;
    if(a<-3.76 && v>1.65) return false;
  }
  if(v>11.52 && v<12.18 && Math.abs(u-1.46)<.35) return false;
  if(a>2.68 && v>9.36 && v<11.37) return false;
  if(v>5.39 && v<8.61) {
    const dx=u-tables[1][0],dz=v-tables[1][1];
    if(Math.hypot(dx,dz)<.79) return false;
    if(chairs.some(([a,b])=>Math.hypot(dx-a,dz-b)<.54)) return false;
  }
  return true;
}

function gallery(brace) {
  // A broad return landing overlooks the boat wells.
  for(let i=0;i<5;i++){
    const a=i?-6.9+(i-1)*.38:-7.5,b=i===4?-4.5:-6.9+i*.38;
    block((a+b)/2,-.92,1.5,b-a,.34+i*.145,5,oak);
    block(a+.026,-.61+i*.145,1.5,.052,.03,5,cane);
  }
  for(const z of [-.89,3.89]) {
    for(const a of [-7.4,-4.6]){
      block(a,-2.7,z,.19,5.31,.19,fir);
      brace([X+a,Y+2,Z+z],[X+a+(a<-6?.55:-.55),Y+2.58,Z+z],.09,ivory);
    }
    for(const y of [.14,.92]) brace([X-7.4,Y+y-.58,Z+z],[X-4.6,Y+y,Z+z],.09,green);
    for(let j=0;j<11;j++)block(-7.25+.25*j,-.58+.055*j,z,.042,.92,.042,ivory);
    block(-6,2.56,z,3,.16,.15,ivory);
  }
  for(const a of [-7.43,-4.57]) {
    block(a,0,2.93,.1,.91,1.96,green);
    block(a,-.58,-.4,.1,1.49,.8,green);
    if(a<-6)block(a,-.58,2.93,.1,.59,1.96,green);
  }
  for(const side of sides) {
    const edge=1.5+side*2.65;
    quad([X-7.5,Y+2.72,Z+edge],[X-4.5,Y+2.72,Z+edge],
      [X-4.5,Y+3.34,Z+1.5],[X-7.5,Y+3.34,Z+1.5],0x4f635c);
  }
}

function structure(brace) {
  const rnd=randomStream(1878);
  for(const x of bays) {
    for(const z of [.32,4,8,11.68,13.7]) {
      block(x,-3,z,.39,2.59,.39,stone);
      block(x,-.49,z,.48,.11,.48,0x998873);
    }
    block(x,-.38,7,.24,.24,14,iron);
  }
  block(0,-.17,7,9,.11,14,oak);
  surface(23);
  for(let i=0;i<70;i++) block(0,-.073,.1+i*.2,9,.073,.194,tint(0xb48c65,.88+.19*rnd()));
  surface(0);
  for(const s of sides) {
    block(4.44*s,-.29,7,.12,.23,14,green);
    block(0,-.29,7+s*6.94,8.77,.23,.12,green);
  }
  for(const x of bays) for(const z of [.13,11.87]) {
    block(x,0,z,.155,3.05,.155,ivory);
    for(const [y,r,h,c] of [[0,.24,.14,green],[.14,.2,.69,ivory],[.83,.23,.07,green],
        [2.29,.19,.055,green],[2.83,.21,.12,green],[2.95,.27,.1,ivory]])
      block(x,y,z,r,h,r,c);
    const dir=z<1?1:-1;
    brace([x+X,Y+2.35,Z+z],[x+X,Y+3,Z+z+dir*.71],.097,green);
    for(const s of sides) if(Math.abs(x+s)<4.5) {
      brace([x+X,Y+2.35,Z+z],[x+X+s*.65,Y+3,Z+z],.104,green);
      brace([x+X,Y+2.62,Z+z],[x+X+s*.41,Y+3,Z+z],.045,ivory);
    }
    block(x,2.99,z,.25,.09,.25,green);
  }
  for(const z of [.13,11.87]) block(0,3.05,z,9,.19,.19,green);
  // Pegged fascia and a fine painted bead above the brackets.
  for(const z of [.13,11.87]) {
    block(0,3.066,z,9.06,.028,.211,ivory);
    for(const x of bays) for(const side of sides)
      block(x,3.125,z+side*.102,.054,.054,.02,0x988355);
  }
  for(const x of bays) block(x,3.05,6,.16,.19,11.74,green);
  for(let j=-11;j<=11;j++) block(0,3.19,6+j*.54,9.88,.13,.08,oak);
  block(0,3.32,6,9.9,.075,13,0xa57a52);
  // Continuous roof faces with overlapping horizontal seams rather
  // than individual shingles, to keep the mobile mesh small.
  for(const s of sides) {
    block(0,3.24,6+s*6.46,9.9,.16,.095,ivory);
    block(s*4.91,3.24,6,.095,.16,13,ivory);
    for(const end of [false,true]) {
      const at=(k,t)=>{
        const w=5*(1-t),d=6.56-5*t;
        return [X+(end?s:k)*w,Y+3.39+1.84*t,Z+6+(end?k:s)*d];
      };
      for(let i=0;i<18;i++) {
        const a=i/18,b=(i+1)/18;
        const tone=tint(0x556860,.93+.09*rnd());
        if(!end && b===1) tri(at(-1,a),at(1,a),at(1,b),tone);
        else quad(at(-1,a),at(1,a),at(1,b),at(-1,b),tone);
      }
    }
    for(const t of sides)brace([X+s*5,Y+3.4,Z+6+t*6.56],[X,Y+5.24,Z+6+t*1.56],.107,fir);
  }
  block(0,5.21,6,.17,.117,3.27,fir);
}

function rails() {
  function run(x,z,dx,dz) {
    const n=Math.round(Math.hypot(dx,dz)/.175);
    for(const [y,h,w,c] of [[.11,.095,.085,green],[.81,.08,.085,green],[.89,.055,.125,oak]])
      block(x+dx/2,y,z+dz/2,Math.hypot(dx,dz),h,w,c,Math.atan2(dz,dx));
    for(let j=1;j<n;j++) block(x+dx*j/n,.205,z+dz*j/n,.045,.605,.045,ivory);
  }
  for(const s of sides) {
    for(const z of [4.36,8.12]) {
      block(s*4.36,0,z,.16,3.06,.16,ivory);
      for(const y of [.12,.87,2.88])block(s*4.36,y,z,.21,.11,.21,green);
    }
    for(const z of [4.36,8.12,11.87]) run(s*4.36,z,0,z<8?3.76:z<11?3.75:1.99);
    block(2.91*s,0,.13,2.9,3.05,.09,green);
    for(let j=-6;j<=6;j++)block(2.91*s+j*.208,.13,.13,.19,2.72,.12,ivory);
  }
  for(const x of [-4.36,-1.46,1.46,4.36]) {
    block(x,0,13.86,.14,.99,.14,green);
    block(x,.99,13.86,.185,.06,.185,ivory);
    if(x<4)run(x,13.86,2.91,0);
  }
  for(let i=0;i<3;i++) {
    const x=bays[i];
    // Striped canvas drawn up just below the western beam.
    for(let j=0;j<15;j++) {
      const a=x+.097+(j+.5)*.181;
      block(a,2.78,11.956,.181,.256,.041,j%2?0x627d67:cream);
      block(a,2.755,11.956,.181,.10,.095,j%2?0x536d59:ivory);
    }
    block(x+1.45,2.73,11.956,2.71,.026,.044,oak);
  }
}

function furniture(brace) {
  // Fitted bench, panelled cupboard and a tray ready for tea.
  for(let i=0;i<5;i++) block(-2.55,.43,2.16+i*.107,2.34,.058,.1,oak);
  for(const x of [-3.61,-2.55,-1.49]) block(x,0,2.39,.11,.43,.45,green);
  for(const x of [-3.13,-1.97]) block(x,.488,2.37,1.10,.09,.48,0x829474);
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
    brace([x,Y,Z+9.86],[x,Y+.58,Z+10.96],.05,oak);
    brace([x,Y,Z+11.14],[x,Y+1.03,Z+9.68],.05,oak);
  }
  for(const [z,h] of [[9.69,1.03],[10.35,.35],[11.05,.51]]) block(3.31,h-.03,z,.66,.034,.04,oak);
  for(let j=0;j<9;j++) {
    const a=X+3.04+j*.06;
    const p=(x,z,y)=>[x,Y+y,Z+z];
    for(const [z,y,b,h] of [[9.69,1.03,10.35,.35],[10.35,.35,11.05,.51]])
      quad(p(a,z,y),p(a+.06,z,y),p(a+.06,b,h),p(a,b,h),j%2?green:cream);
  }
}

export function buildSeehalle(brace) {
  structure(brace);
  gallery(brace);
  rooms();
  rails();
  furniture(brace);
}

// The boatman can pass between the sheds and the porch behind the
// changing room. The pantry hatch opens directly to the tea tables.
function rooms() {
  for(const side of sides) {
    const start=side===1?.13:1.93;
    block(side*4.36,0,(4.36+start)/2,.11,3.05,4.36-start,green);
    block(side*2.87,0,4.36,3,1.01,.13,green);
    block(side*2.87,1.01,4.36,3.11,.08,.41,oak);
    for(let j=-4;j<=4;j++)block(side*2.87+j*.313,.11,4.36,.274,.78,.16,ivory);
  }
  block(-2.87,0,1.93,3,3.05,.112,ivory);
  block(-2.87,1.09,4.36,3,1.96,.11,ivory);
  block(-1.4,0,2.33,.11,3.05,.81,green);
  block(-1.4,2.14,3.55,.1,.91,1.6,green);
  for(let j=0;j<5;j++)block(-1.39+j%2*.06,.09,4.31-j*.055,.08,2.06,.06,j%2?0x60797b:0x859a93);
  block(-2.8,1.68,2.03,2.71,.13,.11,oak);
  for(let i=-2;i<=2;i++)turn(-2.8+i*.55,1.67,2.11,.044,.105,.032,0xaf8946,6);
  block(-3.34,1.09,2.124,.38,.64,.05,cream);
  block(-3.34,1.16,2.155,.38,.025,.013,green);
  block(-4.26,.73,3.26,.11,1.63,.85,oak);
  block(-4.19,.79,3.26,.045,1.51,.74,0xabc2c0);
  block(1.4,0,.67,.11,3.05,1.1,ivory);
  block(1.4,0,3.68,.11,3.05,1.36,ivory);
  block(1.4,2.14,2.11,.11,.91,1.82,green);
  block(2.87,2.07,4.36,3,.98,.11,ivory);
  block(2.87,0,4.01,2.9,.96,.59,oak);
  block(2.87,.96,4.01,2.96,.062,.61,stone);
  for(const y of [1.41,1.96]) {
    block(2.85,y,.35,2.72,.063,.33,oak);
    for(let j=0;j<6;j++){
      const x=1.79+j*.42;
      turn(x,y+.063,.36,.081,.16,.096,j%2?cream:green,8);
      turn(x,y+.223,.36,.1,.042,.076,cane,8);
    }
  }
  for(let j=0;j<6;j++)turn(2.1,1.024+j*.025,4.11,.101,.025,.14,cream);
  block(3.62,1.022,4.02,.54,.12,.37,ivory);
  block(3.62,1.142,4.02,.51,.06,.36,cream);
}
