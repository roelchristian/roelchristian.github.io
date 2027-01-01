import {gardenSurface} from './gardenYear.js';
import {carveBasRelief} from './sarnRelief.js';
import {register} from './exteriorDetail.js';
import {reedWind,sedgeWind} from './herbs.js';
import {box,ring,tri,quad,tint,randomStream,surface,TAU} from './mesh.js';

export const islandPier={x:-99,z:395};
export const islandWalk=[[-99,406],[-99,408],[-99.6,410],[-101.4,413],
  [-101.9,415],[-101.7,417],[-100.3,420],[-100,422],[-100.4,424],[-101,425.5],
  [-102.8,425.8],[-103.62,427],[-103.4,429],[-101.5,432],[-99,435],
  [-98,438],[-98,442.1],
  // Turn outside the Belvedere steps and follow the ridge to the point.
  [-94,442.5],[-90.5,444],[-88.4,448],[-87,454],[-83.5,460],
  [-77,465],[-73,471],[-71,477],[-67,482],[-60,486],[-54,490.1],
  [-47,493.7],[-41,495.2],[-35,494.8],[-28,493],[-21,490.8],
  [-16,491.1],[-12,491.6],[-8,491.3],[-5,491.05],
  [-2.25,491],[-2.1,489.6],[-1.5,488.95],[0,488.75],[1.5,489],
  [2.14,490.25],[2.14,491.4],[1.4,492.65],[0,493.16],[-1.6,493],
  [-2.25,492.3],[-2.25,491]];
const seat={x:-101.4,z:427,angle:.36};
const c=Math.cos(seat.angle),s=Math.sin(seat.angle);
const floor=.62;

export function islandDeck(x,z) {
  if(Math.abs(x)<1.76 && Math.abs(z-491)<1.76) {
    const r=Math.max(Math.abs(x),Math.abs(z-491));
    return r>1.48?.36:r>1.23?.48:.60;
  }
  const u=Math.abs(x-islandPier.x),v=z-islandPier.z;
  // Set the walking edge just inside the timber curb and the mooring posts.
  if((u<=2.39 && Math.abs(v)<=.87) || (u<=.75 && v>=0 && v<=11.5)) return floor;
  return null;
}
export function islandAccess(x,z) {
  if(Math.max(Math.abs(x),Math.abs(z-491))<1.21) return false;
  if(islandDeck(x,z)!==null) return true;
  const u=x-seat.x,v=z-seat.z;
  if(Math.abs(u*c+v*s)<1.34 && Math.abs(v*c-u*s)<.59) return false;
  return null;
}

function stage(rnd) {
  const {x,z}=islandPier, oak=0x644938, iron=0x393831;
  const plank=()=>tint(0xa58a6b,.85+.25*rnd());
  // Head planks run fore and aft. Stringers bear on pairs of driven piles.
  surface(24);
  for(let i=0;i<24;i++) box(x-2.875+.25*i,floor-.08,z,.24,.08,2,plank());
  for(const side of [-1,1]) {
    box(x+side*.73,.32,z+6.25,.14,.22,10.5,oak);
    box(x+side*.94,floor,z+6,.085,.085,10,oak);
  }
  surface(23);
  for(let i=0;i<42;i++) box(x,floor-.08,z+1.125+.25*i,2,.08,.24,plank());
  for(const side of [-1,1]) {
    surface(23);
    box(x,.32,z+side*.8,6,.22,.17,oak);
    for(const v of [-.8,.8,1.5,4.4,7.3,10.2]) {
      const head=v<1,u=x+side*(head?2.8:.91),h=head?1.25:.77;
      surface(25);
      ring(u,-2.7,z+v,.135,h+2.7,.113,oak,7);
      if(head) {
        surface(0);
        ring(u,h-.17,z+v,.119,.052,.119,iron,7);
        ring(u,h-.115,z+v,.118,.115,.113,0xe7dfc4,7);
        ring(u,h,z+v,.122,.06,.017,0x777970,7);
        box(u,.12,z,.17,.2,2,oak);
      } else if(side===1) {
        surface(23);
        box(x,.17,z+v,2.09,.15,.16,oak);
      }
    }
    // Oak rubbing pieces at the berth, tarred below the waterline.
    surface(25);
    box(x+side*1.65,-.16,z-1.04,.13,.76,.11,oak);
  }
  surface(16);
  for(let i=0;i<4;i++) box(x-.78+i*.52,.09,z+11.33,.513,.45,.45,0xad997f);
  surface(0);
}

function bench(terrain) {
  const {x,z,angle}=seat,y=terrain(x,z);
  const paint=0x335148,wood=0x9f7143;
  const part=(u,v,b,w,h,d,col)=>box(x+u*c-v*s,y+b,z+u*s+v*c,w,h,d,col,angle);
  for(const u of [-.83,.83]) {
    for(const v of [-.2,.2]) {
      part(u,v,-.19,.085,.6,.085,paint);
      part(u,v,.02,.114,.068,.114,paint);
    }
    part(u,0,.34,.1,.07,.55,paint);
    part(u,.225,.39,.083,.578,.072,paint);
    part(u,-.17,.43,.063,.24,.063,paint);
    part(u,0,.66,.095,.047,.54,wood);
  }
  part(0,.2,.16,1.65,.084,.067,paint);
  surface(23);
  for(let i=0;i<4;i++) part(0,-.21+.116*i,.41,2.03,.046,.102,wood);
  for(let i=0;i<3;i++) part(0,.164,.58+.131*i,2.03,.1,.05,paint);
  part(0,.21,.96,2.08,.048,.112,wood);
  surface(0);
}

function undergrowth(terrain,rnd) {
  // Broken stretches of rushes leave the water at the pier clear. Lower,
  // spreading clumps of sedge and woodruff follow the shaded walk uphill.
  for(const [a,b] of [[-109,406.8],[-104,405.3],[-94.5,402.3],[-89,405],
      [-84.4,417],[-83.6,421],[-69,441],[-59,461],[-86,489],
      [-97,475],[-115,451],[-123,437],[-132,431],[-120,411],
      [-96,411],[-106,414],[-97,418],[-104,422],[-104,427],[-99,429],
      // Broken reed beds in the lee, with the tip and crest left open.
      [-52,480],[-47,485],[-42,487.6],[-38,489.1],[-26,487.3],
      [-22,487],[-34,499.7],[-15,494.3],[-7,488.1]]) {
    for(let j=0;j<13;j++) {
      const x=a+4*rnd()-2,z=b+2*rnd()-1,y=terrain(x,z);
      if(y<-.36) continue;
      const wet=y<.59,h=wet?.7+.68*rnd():.21+.27*rnd();
      if(wet) reedWind(3,y); else sedgeWind(3,y);
      const base=[x,y-.36,z],colour=tint(wet?0x88944b:0x537637,.74+.34*rnd());
      for(let i=0;i<8;i++) {
        const angle=i*2.4+j,u=Math.cos(angle),v=Math.sin(angle),r=.15+.34*rnd();
        const leaf=[x+u*r,y+h*(.69+.4*rnd()),z+v*r];
        for(const sign of [-1,1]) {
          const w=sign*(wet?.041:.079);
          tri(base,[x+.38*u*r-v*w,y+.58*h,z+.38*v*r+u*w],leaf,tint(colour,1+.15*sign));
        }
      }
      if(!wet && j%3===0) {
        surface(249);
        tri([x-.012,y-.36,z],[x+.012,y-.36,z+.014],[x,y+h,z],colour);
        for(let i=0;i<5;i++) {
          const u=.049*Math.cos(i*TAU/5),v=.049*Math.sin(i*TAU/5);
          tri([x,y+h,z],[x+u-.43*v,y+h+.024,z+v+.43*u],[x+u+.43*v,y+h+.026,z+v-.43*u],0xf1ebcc);
        }
      }
    }
  }
  surface(0);
}

// Birch litter and the old cut ends either side of the jetty walk. Keep
// everything below ankle height so the gravel landings remain clear.
function woodFloor(terrain){
  const rand=randomStream(184960),{cos,sin}=Math;
  for(const [x,z] of [[-103.6,415],[-98,420],[-105.6,427],[-100.2,432]]){
    const y=terrain(x,z);
    if(y<.62)continue;
    surface(39);
    ring(x,y-.136,z,.209,.278,.144,0x554332,8);
    ring(x,y+.142,z,.129,.009,.119,0xa07d4e,8);
    for(let j=0;j<6;j++){
      const t=j*2.39,r=.36+.38*rand();
      const u=x+r*cos(t),v=z+r*sin(t),h=terrain(u,v);
      const a=[x+.12*cos(t),y+.104,z+.12*sin(t)];
      const b=[u,h-.034,v];
      for(const k of [-1,1])tri(a,b,[x+.26*cos(t)+k*.07*sin(t),y-.045,z+.26*sin(t)-k*.07*cos(t)],k===1?0x47392e:0x64513a);
    }
    gardenSurface(36,'autumn');
    for(let j=0;j<23;j++) {
      const t=j*2.4,r=.22+rand()*.68;
      const a=x+r*cos(t),b=z+r*sin(t),h=terrain(a,b);
      const c=tint(j%2?0xb27032:0x986433,.7+.44*rand());
      for(const k of [-1,1])tri([a,h-.02,b],[a+.126*cos(t),h+.029,b+.126*sin(t)],
        [a+.07*cos(t)+k*.049*sin(t),h+.006,b+.07*sin(t)-k*.049*cos(t)],c,tint(c,.82),c);
    }
    for(let j=0;j<4;j++){
      const a=x-.21-j*.041,b=z+.057*sin(j*2.4),h=terrain(a,b);
      ring(a,h-.04,b,.013,.116,.01,0xd4b980,4);
      ring(a,h+.072,b,.067-j*.007,.04,.017,0xb06532,6);
    }
  }
  surface(0);
}
// Measured from lake level. The square arrises continue without a break
// from the granite cornice to the bed joint under the pyramidion.
function monument(terrain) {
  const granite=0x887f74,light=0xb1a799,bronze=0x8d7346;
  const slab=(base,top,w,col)=>box(0,base,491,w,top-base,w,col);
  surface(16);
  slab(-.16,.36,3.52,0xaba08e);
  slab(.36,.48,2.96,0xbdb099);
  slab(.48,.60,2.46,0xd0c2aa);
  surface(0);
  slab(.60,.74,2.08,granite);
  slab(.74,.84,1.98,light);
  slab(.84,.91,1.84,granite);
  slab(.91,1.84,1.75,0x736f68);
  slab(1.84,1.91,1.87,light);
  slab(1.91,2.02,2.02,granite);
  slab(2.02,2.10,1.84,light);
  const square=(y,r)=>[[-r,y,491-r],[r,y,491-r],[r,y,491+r],[-r,y,491+r]];
  const base=square(2.10,.725),neck=square(9.30,.425),apex=[0,10,491];
  for(let i=0;i<4;i++) {
    const j=(i+1)%4;
    quad(base[i],base[j],neck[j],neck[i],0xe5d5b6);
    tri(neck[i],neck[j],apex,0xd3bd96);
  }
  // Only upload the chased bronze arms and fixing studs at close range.
  register([0,1.38,490.12],.8,()=>{
    surface(0);
    carveBasRelief((u,v,d)=>[u*.00059,1.38+v*.00059,490.125-d*.001],bronze);
    for(const x of [-.67,.67]) for(const y of [1.06,1.68])
      box(x,y,490.114,.055,.055,.03,bronze,0);
  });

  // Exposed stone at the wash line, well clear of the gravel circuit.
  const rnd=randomStream(188519);
  for(const [x,z] of [[-6,489.2],[-4,488.7],[-1,487.3],[3.9,490],
      [4.25,491.1],[.4,494.5],[-2.9,494.1],[-6,493.25]]) {
    for(let j=0;j<4;j++) {
      const u=x+.72*rnd()-.36,v=z+.42*rnd()-.21,r=.14+.21*rnd();
      ring(u,terrain(u,v)-r*.6,v,r,r*1.05,r*.46,tint(0x928674,.82+.33*rnd()),5);
    }
  }
}
export function buildIsland(terrain) {
  monument(terrain);
  const rnd=randomStream(1894);
  woodFloor(terrain);
  stage(rnd);
  bench(terrain);
  undergrowth(terrain,rnd);
}
