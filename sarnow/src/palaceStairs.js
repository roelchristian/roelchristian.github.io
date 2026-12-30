import {carveShield} from './sarnRelief.js';
import {box,quad,ring,surface} from './mesh.js';

// Plates XXXI–XXXII. The ceiling below and floor above share these wells.
// Plan coordinates are east, south. The rise follows the existing façade.
export const storey=5.38;
export const stairWells=[
  [1.55,-20.58,9.16,-12.95],
  [5.01,-41.16,10.53,-36.40],
  [5.01,36.40,10.53,41.16],
  [-8.375,38.56,-3.56,41.16]
];

export function stairBlocked(x,z) {
  const e=-11-z;
  for(const well of stairWells) {
    const [west,north,east,south]=well;
    if(e<west-.23 || e>east+.23 || x<north-.23 || x>south+.23) continue;
    // The two side flights leave standing room beneath their soffits.
    if(well===stairWells[0] && x>-18.35 && (e<3.88 || e>7.31)) continue;
    return true;
  }
  return false;
}

const half=storey/2, plaster=0xe5dac2, stone=0xc5b49c, cream=0xf7e8cb;
const walnut=0x553022, oak=0x966642, brass=0xb48a45, iron=0x433f38;

// u runs from the foot towards the half-landing (north in A, west
// elsewhere). v is the transverse coordinate on the plate.
function stair(index,run,flights) {
  const [west,north,east,south]=stairWells[index];
  const state=index===0, wood=index===3;
  const [lo,hi,length]=state?[west,east,south-north]:[north,south,east-west];
  const p=(u,v,y)=>state?[south-u,22+y,-11-v]:[v,22+y,u-11-east];
  const block=(u,v,y,d,w,h,c)=>box(...p(u,v,y),state?d:w,h,state?w:d,c);
  const stonework=wood?oak:stone, tread=wood?0xad7e54:cream;
  // Line the exposed edges of the floor slab. The return flights end
  // flush with the first floor, with a guard over the lower flight.
  const width=hi-lo, mid=(lo+hi)/2;
  for(const v of [lo-.05,hi+.05]) block(length/2,v,4.95,length,.1,storey-4.95,plaster);
  for(const u of [-.05,length+.05]) block(u,mid,4.95,.1,width+.2,storey-4.95,plaster);
  const top=flights.filter(f=>f[2]).sort((a,b)=>a[0]-b[0]);
  function guard(a,b) {
    if(b-a<.35) return;
    const n=Math.ceil((b-a)/.21);
    block(-.068,(a+b)/2,storey,.14,b-a,.105,stonework);
    block(-.068,(a+b)/2,storey+.97,.12,b-a,.08,walnut);
    for(let j=0;j<=n;j++) {
      const v=a+j*(b-a)/n;
      if(state) {
        ring(...p(-.068,v,storey+.105),.067,.29,.085,cream,8);
        ring(...p(-.068,v,storey+.395),.085,.46,.04,cream,8);
        ring(...p(-.068,v,storey+.855),.04,.115,.071,cream,8);
      } else block(-.068,v,storey+.105,.04,.04,.87,wood?walnut:iron);
    }
  }
  let start=lo;
  for(const [l,r] of top) {guard(start,l);start=r;}
  guard(start,hi);
  if(state) {
    // Return the mouldings into the stair hall. Cover the cut ends of
    // both storeys with a continuous dado and three framed panels.
    block(length-.115,mid,half,.172,width,7.78,plaster);
    for(const y of [half,half+.75,8.83]) {
      block(length-.231,mid,y,.071,width,.112,stone);
      block(length-.241,mid,y+.112,.092,width,.056,cream);
    }
    for(const [centre,w] of [[2.86,1.66],[5.595,2.82],[8.30,1.66]]) {
      block(length-.21,centre,3.82,.048,w,4.7,stone);
      block(length-.24,centre,3.87,.044,w-.10,4.60,cream);
      block(length-.263,centre,3.94,.018,w-.24,4.46,brass);
      block(length-.274,centre,3.967,.016,w-.296,4.406,0xb8ad94);
    }
    const gold=0xd6ad63;
    carveShield((a,b,d)=>p(length-.286-d*.0013,5.595+a*.00137,5.65+b*.00137),
      {rim:gold,fillet:0x72472a,field:0x752822,antler:gold,cross:cream});
    for(const centre of [2.86,8.30]) {
      block(length-.307,centre,4.83,.075,.20,.67,brass);
      block(length-.41,centre,4.99,.25,.074,.08,walnut);
      ring(...p(length-.5,centre,5.06),.068,.155,.145,brass);
      surface(100,3);
      ring(...p(length-.5,centre,5.215),.139,.16,.176,cream,16);
      ring(...p(length-.5,centre,5.375),.176,.17,.074,cream,16);
      surface(0,3);
      ring(...p(length-.5,centre,5.545),.079,.102,.012,brass);
    }
    // Join the carpet to both returns, with a continuous turn around
    // each pair of newels. The half-landing has its own stone margin.
    const crimson=0x882f2b, braid=0xcfa966;
    function runner(u,v,y,d,w) {
      block(u,v,y+.002,d,w,.010,crimson);
      for(const side of [-1,1]) block(u,v+side*(w/2-.025),y+.012,d,.034,.003,braid);
    }
    for(const [l,r,back] of flights) {
      runner(-.655,(l+r)/2,back?storey:0,1.31,r-l-.775);
    }
    runner(-2.25,5.595,0,1.88,2.095);
    for(const [u,y,d] of [[run+.747,half,1.50],[-1.284,storey,1.43]]) {
      block(u,5.57,y+.002,d,6.46,.011,crimson);
      for(const side of [-1,1]) {
        block(u,5.57+side*3.178,y+.014,d,.033,.004,braid);
        block(u+side*(d/2-.05),5.57,y+.014,.033,6.35,.004,braid);
      }
    }
    runner(-2.39,5.595,storey,.825,1.974);
  }
  block((length+run)/2,mid,0,length-run,width,half-.06,stonework);
  block((length+run)/2,mid,half-.06,length-run,width,.06,tread);

  for(const [v0,v1,back,rails] of flights) {
    const v=(v0+v1)/2, w=v1-v0, count=state?17:16;
    const going=run/count, rise=half/count, base=back?half:0;
    const at=t=>back?run-t:t;
    // A sloping prism for the handrail and the plastered underside of a flight.
    function slope(c,y,breadth,h,col) {
      const a=c-breadth/2,b=c+breadth/2;
      const section=(t,k)=>p(at(t),k,y+t*half/run);
      const ends=[0,run].map(t=>{
        const l=section(t,a),r=section(t,b);
        return [l,r,[r[0],r[1]+h,r[2]],[l[0],l[1]+h,l[2]]];
      });
      for(let j=0;j<4;j++) {
        const k=(j+1)%4;
        quad(ends[0][j],ends[0][k],ends[1][k],ends[1][j],col);
      }
      for(const end of ends) quad(...end,col);
    }
    if(back) slope(v,half-.32,w,.32,wood?walnut:plaster);
    if(state) {
      // Stone strings close the west reveal and cover the exposed
      // sawtooth profile below the balusters.
      if(back && v<4) slope((lo+v0)/2,half-.30,v0-lo+.012,.52,stone);
      for(const side of rails) {
        const c=v+side*(w/2-.095);
        slope(c,base-.125,.231,.326,stone);
        slope(c,base+.201,.244,.04,cream);
      }
    }
    for(let i=0;i<count;i++) {
      const u=at((i+.5)*going), y=base+i*rise;
      block(u,v,back?y-.09:0,going,w,(back?.09:y)+rise-.045,stonework);
      block(at((i+.5)*going-.014),v,y+rise-.045,going+.028,w+.024,.045,tread);
      if(state) {
        // The runner turns over each nosing and down the riser.
        block(at((i+1)*going-.063),v,y+rise+.012,.025,w-.71,.025,brass);
        for(const [offset,breadth,col] of [[0,w-.88,0x882f2b],
          [-1,.034,0xcfa966],[1,.034,0xcfa966]]) {
          const a=v+offset*(w-.846)/2-breadth/2,b=a+breadth;
          const front=at(i*going-.034), rear=at((i+1)*going);
          const top=y+rise+.012;
          quad(p(front,a,top),p(front,b,top),p(rear,b,top),p(rear,a,top),col);
          quad(p(front,a,y+.009),p(front,b,y+.009),p(front,b,top),p(front,a,top),col);
        }
      }
    }
    for(const side of rails) {
      const c=v+side*(w/2-(state?.095:.055));
      slope(c,base+.93,state?.13:.085,.078,walnut);
      for(let i=0;i<count;i++) {
        const u=at((i+.5)*going), y=base+(i+1)*rise;
        if(state) {
          block(u,c,y,.144,.144,.13,stone);
          ring(...p(u,c,y+.13),.077,.18,.103,cream,7);
          ring(...p(u,c,y+.31),.103,.34,.045,cream,7);
          ring(...p(u,c,y+.65),.045,.11,.076,cream,7);
          block(u,c,y+.76,.144,.144,.126,stone);
        } else {
          block(u,c,y,.042,.042,.9,wood?walnut:iron);
          block(u,c,y+.41,.061,.061,.084,wood?oak:iron);
        }
      }
      for(const t of [0,run]) {
        const u=at(t), y=base+(t?half:0), size=state?.21:.106;
        block(u,c,y,size,size,1.06,state?cream:walnut);
        block(u,c,y+.035,size*1.22,size*1.22,.17,stonework);
        block(u,c,y+1.03,size*1.32,size*1.32,.063,state?stone:oak);
        if(state) {
          ring(...p(u,c,y+1.09),.07,.10,.107,brass,10);
          ring(...p(u,c,y+1.19),.107,.09,.032,brass,10);
        }
      }
    }
    if(back && !state) {
      // Enclosed lower return to the cellars in the two service wings.
      const facing=wood?walnut:plaster;
      block(run/2,v,0,run,w,half-.32,facing);
      for(const edge of [v0,v1]) {
        quad(p(0,edge,half-.32),p(run,edge,half-.32),
          p(run,edge,half-.18),p(0,edge,2*half-.18),facing);
      }
      block(.026,v,half-.32,.052,w,half,facing);
      if(!wood) {
        block(-.045,v,0,.09,1.38,2.22,walnut);
        for(let i=-3;i<=3;i++) block(-.104,v+i*.17,0,.04,.162,2.12,oak);
        for(const y of [.42,1.76]) block(-.137,v-.22,y,.035,.79,.063,iron);
        block(-.15,v+.43,.97,.08,.12,.18,iron);
      }
    }
  }
}

// The inclined delivery way at 29 opens into the cellar only (XXXIV).
// Close the ground-floor opening with paired boarded covers and iron straps.
function cellarHatch() {
  for(let i=0;i<12;i++) box(39.4,22.02,-12.64-i*.2,3.39,.06,.197,i%2?oak:0x815634);
  for(const side of [-1,1]) {
    for(const x of [38.11,40.71]) box(x,22.08,-13.74+side*.64,.083,.03,.92,iron);
    box(39.4,22.11,-13.74+side*.53,3.4,.073,.09,walnut);
  }
}

// [start across, end across, return flight, balustrade sides].
// Build the treads and sample the walking surface from the same runs.
export const flights=[
  [[4.16,7.03,false,[-1,1]],[1.98,3.74,true,[1]],[7.44,9.15,true,[-1]]],
  [[-38.58,-36.52,false,[-1]],[-40.79,-38.73,true,[1]]],
  [[36.52,38.58,false,[1]],[38.73,40.79,true,[-1]]],
  [[38.73,39.89,false,[1]],[39.95,41.11,true,[-1]]]
];
export const runs=[5.69,4.44,4.44,4];

// A continuous pitch line keeps the eye steady over individual nosings.
// Compare with the previous rise so the walker can pass *under* either
// return at A without being lifted through its soffit.
export function stairRise(x,z,previous) {
  const e=-11-z;
  for(const [i,[west,north,east,south]] of stairWells.entries()) {
    const u=i===0?south-x:east-e, v=i===0?e:x;
    const length=i===0?south-north:east-west, run=runs[i];
    const lo=i===0?west:north, hi=i===0?east:south;
    if(u<-(i===0?.37:.23) || u>length+.23 || v<lo-.23 || v>hi+.23) continue;
    const close=h=>Math.abs(h-previous)<.24;
    // On A the outer edge of each side flight must continue across
    // the whole landing. Otherwise walking all the way to the side
    // leaves the visitor in a blind strip beside the first tread.
    if(i===0 && u>=run+.31) {
      return close(half) && u<=length-.59 && v>=2.24 && v<=8.75 ? half : null;
    }
    if(i!==0 && u>=run+.22 && u<length-.23 && v>lo+.21 && v<hi-.21 && close(half)) return half;
    if(u<run+(i===0?.31:.22)) {
      for(const [l,r,back,rails] of flights[i]) {
        const left=i===0?(rails.includes(-1)?.35:.245):.23;
        const right=i===0?(rails.includes(1)?.35:.37):.23;
        if(v<l+left || v>r-right) continue;
        const rise=half*Math.min(1,Math.max(0,u/run));
        const y=back?storey-rise:rise;
        if(close(y)) return y;
      }
    }
    if(i===0 && u>=-.37 && u<-.23 && v>=3.88 && v<=7.31) return null;
    if(close(0) && !stairBlocked(x,z)) return 0;
    return null;
  }
  if(previous<.24) return 0;
  return previous>storey-.24?storey:null;
}

export function buildPalaceStairs() {
  surface(0,3);
  flights.forEach((pair,i)=>stair(i,runs[i],pair));
  cellarHatch();
  surface(0);
}
