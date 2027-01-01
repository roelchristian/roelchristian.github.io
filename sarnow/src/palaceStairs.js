import {baluster,landingUrn,standard,sconce,dressing,turning,marble,wool,metal,field} from './stairCraft.js';
import {palaceFloor} from './palaceThresholds.js';
import {stateArms} from './stateArms.js';
import {box,quad,ring,surface} from './mesh.js';

// Plates XXXI–XXXII. The ceiling below and floor above share these wells.
// Plan coordinates are east, south. The rise follows the existing façade.
export const storey=5.38;
export const stairWells=[
  [1.55,-20.58,9.16,-12.95],
  [5.01,-61.16,10.53,-56.4],
  [5.01,56.4,10.53,61.16],
  [-8.375,58.56,-3.56,61.16]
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
  if(state) surface(marble,3);
  const [lo,hi,length]=state?[west,east,south-north]:[north,south,east-west];
  const p=(u,v,y)=>state?[south-u,palaceFloor+y,-11-v]:[v,palaceFloor+y,u-11-east];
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
    if(state) {
      // Mortise the gallery rail into the two existing return newels.
      // Intermediate dies carry the vases, leaving an open central bay.
      const centre=(a+b)/2, left=centre-1.19, right=centre+1.19;
      block(0,centre,storey,.16,b-a+.012,.105,stone);
      block(0,centre,storey+.885,.164,b-a+.012,.045,cream);
      block(0,centre,storey+.93,.139,b-a+.012,.018,brass);
      block(0,centre,storey+.948,.14,b-a+.012,.087,walnut);
      for(const [l,r,n] of [[a,left-.15,2],[left+.15,right-.15,10],[right+.15,b,2]]) {
        for(let j=0;j<n;j++) {
          const v=l+(j+.5)*(r-l)/n;
          block(0,v,storey+.105,.136,.136,.08,stone);
          baluster(p,0,v,storey+.185);
          block(0,v,storey+.805,.14,.14,.08,cream);
        }
      }
      for(const v of [left,right]) landingUrn(p,block,v,storey);
      return;
    }
    const n=Math.ceil((b-a)/.21);
    block(-.068,(a+b)/2,storey,.14,b-a,.105,stonework);
    block(-.068,(a+b)/2,storey+.97,.12,b-a,.08,walnut);
    for(let j=0;j<=n;j++)
      block(-.068,a+j*(b-a)/n,storey+.105,.04,.04,.87,wood?walnut:iron);
  }
  let start=lo;
  for(const [l,r] of top) {guard(start,l);start=r;}
  guard(start,hi);
  if(state) {
    // The thinner masonry upstairs leaves a strip of exposed paving
    // along the well. Cap it in the same stone as the landing.
    for(const [v,w] of [[lo-.014,.114],[hi+.055,.174]]) {
      block(length/2,v,storey-.034,length,w,.077,stone);
      block(length/2,v,storey+.043,length,w+.024,.029,cream);
    }
    surface(0,3);
    // The staircase now occupies a free-standing bay. Back its plaster
    // panels and crest, leaving passages beneath both sloping soffits.
    const ceiling=storey+5.6;
    block(length-.014,mid,half,.056,width,ceiling-half,plaster);
    block(length-.115,mid,10.47,.172,width,ceiling-10.47,plaster);
    for(const side of [-1,1]) {
      const edge=side<0?lo:hi;
      block(length/2,edge+side*.06,2.30,length,.15,ceiling-2.30,plaster);
      for(const u of [.135,run-.135]) {
        block(u,edge+side*.016,0,.27,.239,2.31,stone);
        block(u,edge+side*.013,0,.302,.27,.172,cream);
        block(u,edge+side*.013,2.13,.302,.27,.177,cream);
      }
      for(const h of [2.3,6.32,10.49]) {
        block(length/2,edge+side*.15,h,length,.072,.111,stone);
        block(length/2,edge+side*.151,h+.111,length,.085,.052,cream);
      }
      for(const u of [1.26,3.81,6.36]) {
        block(u,edge+side*.14,6.74,2.19,.026,3.45,stone);
        block(u,edge+side*.156,6.79,2.09,.032,3.35,cream);
        block(u,edge+side*.173,6.90,1.87,.029,3.13,0xd7c8b0);
      }
    }
    stairPlaster(p,block,length);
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
      surface(field,3);
      block(length-.274,centre,3.967,.016,w-.296,4.406,w>2?0xb7aa92:0xd7c8b0);
      surface(marble,3);
    }
    stateArms((x,y,d)=>p(length-.285-d,5.595+x,y));
    for(const centre of [2.86,8.30]) sconce(p,block,length,centre);
    surface(wool,3);
    // Join the carpet to both returns, with a continuous turn around
    // each pair of newels. The half-landing has its own stone margin.
    function runner(start,end,v,y,w) {
      const u=(start+end)/2,d=end-start;
      block(u,v,y+.002,d,w,.010,madder);
      for(const side of [-1,1]) {
        block(u,v+side*(w/2-.0545),y+.012,d,.109,.002,selvedge);
        for(const inset of [.022,.101]) block(u,v+side*(w/2-inset),y+.014,d,.016,.002,braid);
      }
    }
    for(const [l,r,back] of flights) {
      runner(back?-.57:-3.19,back?.034:-.034,(l+r)/2,back?storey:0,r-l-.775);
    }
    runner(run-.034,run+.034,5.595,half,2.095);
    for(const [u,y,d] of [[run+.784,half,1.5],[-1.272,storey,1.404]]) {
      block(u,5.57,y+.002,d,6.46,.010,madder);
      for(const side of [-1,1]) {
        block(u,5.57+side*3.171,y+.012,d,.118,.002,selvedge);
        block(u+side*(d/2-.059),5.57,y+.012,.118,6.224,.002,selvedge);
        for(const inset of [.022,.101]) {
          block(u,5.57+side*(3.23-inset),y+.014,d-2*inset,.015,.002,braid);
          block(u+side*(d/2-inset),5.57,y+.014,.015,6.46-2*inset,.002,braid);
        }
      }
    }
    runner(-2.80,-1.974,5.595,storey,1.974);
    surface(marble,3);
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
    if(back) {
      if(state) surface(0,3);
      slope(v,half-.32,w,.32,wood?walnut:plaster);
      if(state) {
        // Framed plaster soffits, with the rails mitred into each bay.
        const panel=(t,k,h)=>p(at(t),v+k,half-.32+t*half/run-h);
        function strip(a,b,c,d,h,col) {
          quad(panel(a,c,h),panel(b,c,h),panel(b,d,h),panel(a,d,h),col);
        }
        const edge=w/2-.112;
        for(const s of [-1,1]) slope(v+s*(edge+.052),half-.36,.055,.043,cream);
        for(let j=0;j<4;j++) {
          const a=j*run/4+.067,b=(j+1)*run/4-.067;
          strip(a,b,-edge,edge,.003,0xdacbb0);
          strip(a+.063,b-.063,.064-edge,edge-.064,.005,0xe9ddc7);
          for(const s of [-1,1]) {
            const k=s*(edge-.037);
            strip(a+.033,b-.033,k-.012,k+.012,.007,0xb49d7e);
            const centre=s<0?a+.044:b-.044;
            strip(centre-.012,centre+.012,.05-edge,edge-.05,.007,0xb49d7e);
          }
        }
        surface(marble,3);
      }
    }
    if(state) {
      // Stone strings close the west reveal and cover the exposed
      // sawtooth profile below the balusters.
      if(back && v<4) {
        slope((lo+v0)/2,half-.30,v0-lo+.012,.52,stone);
        // The wider west reveal accommodates a second rail on brackets.
        slope(lo+.19,half+.906,.07,.032,brass);
        slope(lo+.19,half+.938,.091,.067,walnut);
        for(let i=0;i<6;i++) {
          const t=(i+.5)*run/6, h=half+.70+t*half/run;
          block(at(t),lo+.022,h-.07,.091,.083,.186,brass);
          block(at(t),lo+.119,h,.036,.184,.037,iron);
          block(at(t),lo+.19,h,.035,.036,.225,brass);
        }
        // Stiles and sloping rails follow the pitch of the flight.
        for(const h of [.23,1.19]) {
          slope(lo+.034,half+h,.129,.09,cream);
          slope(lo+.068,half+h+.026,.073,.027,brass);
        }
        for(let i=0;i<=5;i++) {
          const t=.06+i*(run-.12)/5;
          block(at(t),lo+.031,half+.294+t*half/run,.084,.11,.92,cream);
        }
      }
      if(!back) {
        // Dressed stone recessed panels visible beneath the returns.
        for(const side of [-1,1]) {
          const edge=v+side*w/2;
          block(run/2,edge+side*.027,0,run,.085,.118,stone);
          for(let j=1;j<6;j++) {
            const u=(j+.5)*run/6, h=(u-run/12)*half/run-.235;
            block(u,edge+side*.019,.152,run/6-.086,.054,h,cream);
            block(u,edge+side*.046,.199,run/6-.18,.024,h-.094,0xad9d87);
          }
        }
      }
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
      if(state) carpetStep(p,at,v,w,i,going,y,rise);
    }
    for(const side of rails) {
      const c=v+side*(w/2-(state?.095:.055));
      if(state) {
        slope(c,base+.87,.187,.043,stone);
        slope(c,base+.913,.14,.017,brass);
        surface(61,3);
      }
      slope(c,base+.93,state?.135:.085,.078,walnut);
      if(state) {
        slope(c,base+.956,.148,.026,0x3e241b);
        slope(c,base+1.008,.115,.015,0x70402b);
        slope(c,base+1.023,.088,.012,0x7d4a32);
        surface(marble,3);
      }
      for(let i=0;i<count;i++) {
        const u=at((i+.5)*going), y=base+(i+1)*rise;
        if(state) {
          block(u,c,y+.035,.144,.144,.149,stone);
          baluster(p,u,c,y+.184,true);
          block(u,c,y+.734,.144,.144,.099,stone);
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
          block(u,c,y+.205,.228,.228,.057,stone);
          block(u,c,y+.946,.229,.229,.046,brass);
          for(const side of [-1,1]) {
            block(u+side*.106,c,y+.316,.014,.128,.568,stone);
            block(u,c+side*.106,y+.316,.128,.014,.568,stone);
          }
          if(!back && !t) {
            standard(p,u,c);
            continue;
          }
          surface(metal,3);
          turning(p,u,c,y+1.09,[[0,.098],[.023,.099,brass],[.04,.054,0x734a28],[.062,.043,brass],
            [.086,.087,0xb39252],[.131,.101,0x97743e],[.184,.083,brass],[.216,.049,0xcaa863],[.228,0,brass]],12);
          surface(marble,3);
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
  for(let i=0;i<12;i++) box(59.4,palaceFloor+.02,-12.64-i*.2,3.39,.06,.197,i%2?oak:0x815634);
  for(const side of [-1,1]) {
    for(const x of [58.11,60.71]) box(x,palaceFloor+.08,-13.74+side*.64,.083,.03,.92,iron);
    box(59.4,palaceFloor+.11,-13.74+side*.53,3.4,.073,.09,walnut);
  }
}

// [start across, end across, return flight, balustrade sides].
// Build the treads and sample the walking surface from the same runs.
export const flights=[
  [[4.16,7.03,false,[-1,1]],[1.98,3.74,true,[1]],[7.44,9.15,true,[-1]]],
  [[-58.58,-56.52,false,[-1]],[-60.79,-58.73,true,[1]]],
  [[56.52,58.58,false,[1]],[58.73,60.79,true,[-1]]],
  [[58.73,59.89,false,[1]],[59.95,61.11,true,[-1]]]
];
export const runs=[5.69,4.44,4.44,4];
// On the central ascent, with the full relief in view.
const ascent=4.14;
export const armsView=[5.595,stairWells[0][3]-ascent,-Math.PI/2,.591,half*ascent/runs[0]];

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
    // Do not let the walker enter the two piers at the soffit mouths.
    if(i===0 && u<.48 && (v<lo+.32 || v>hi-.32)) return null;
    if(close(0) && !stairBlocked(x,z)) return 0;
    return null;
  }
  if(previous<.24) return 0;
  return previous>storey-.24?storey:null;
}

export function buildPalaceStairs(stateOnly=false) {
  surface(0,3);
  stair(0,runs[0],flights[0]);
  if(stateOnly)return;
  surface(0,3);
  stair(3,runs[3],flights[3]);
  cellarHatch();
  surface(0);
}

// The cornice runs across all three bays. The centre bay breaks up
// into it with the family arms, a keyed arch and a pair of fluted pilasters.
function stairPlaster(p,block,length) {
  const gold=0xd9b675, umber=0x9d8462;
  // Three tall plaster panels over the west return.
  for(const u of [1.21,3.62,6.03]) {
    block(u,1.543,6.82,2.012,.082,3.29,stone);
    block(u,1.554,6.864,1.924,.093,3.202,cream);
    block(u,1.572,6.96,1.732,.082,3.01,0xdbcbb1);
    for(const side of [-1,1]) {
      block(u+side*.913,1.605,6.902,.019,.018,3.126,brass);
      block(u,1.605,8.465+side*1.563,1.844,.018,.019,brass);
    }
  }
  const axis=5.595;
  for(const c of [3.94,7.25]) {
    block(length-.265,c,half,.13,.37,6.13,cream);
    for(const [y,d,w,h,col] of [
      [half,.184,.48,.68,stone],[3.37,.20,.52,.085,cream],
      [3.455,.16,.44,.11,umber],[3.565,.18,.47,.073,cream],
      [8.46,.154,.414,.073,gold],[8.533,.18,.457,.17,stone],
      [8.703,.202,.542,.127,cream]
    ]) block(length-.268,c,y,d,w,h,col);
  }
  const polar=(a,r,d)=>p(length-d,axis+Math.cos(a)*r,7.06+Math.sin(a)*r);
  const arc=(r,R,d,D,color)=>{
    for(let i=0;i<32;i++) {
      const a=i*Math.PI/32,b=(i+1)*Math.PI/32;
      quad(polar(a,r,d),polar(a,R,D),polar(b,R,D),polar(b,r,d),color);
    }
  };
  arc(1.17,1.194,.283,.325,umber);
  arc(1.194,1.226,.325,.338,gold);
  arc(1.226,1.324,.338,.301,cream);
  arc(1.324,1.35,.301,.282,stone);
  for(const side of [-1,1]) {
    block(length-.31,axis+side*1.26,4.20,.046,.18,2.86,cream);
    block(length-.31,axis+side*1.21,4.20,.059,.032,2.86,gold);
    block(length-.313,axis+side*1.26,6.98,.093,.252,.098,stone);
    block(length-.32,axis+side*1.26,7.078,.103,.293,.036,cream);
  }
  block(length-.31,axis,4.135,.054,2.70,.103,cream);
  block(length-.32,axis,8.11,.092,.165,.281,cream);
  dressing(p,length,axis);
  for(let i=-16;i<=16;i++) block(length-.265,axis+.213*i,8.78,.117,.11,.108,cream);
  surface(0,3);
  // Sunken ceiling panels over the well, with an egg-coloured field,
  // ochre fillets and small gilt bosses in the intersections.
  const ceiling=storey+5.6;
  for(let i=0;i<4;i++) for(let j=0;j<3;j++) {
    const u=-1.36+2.48*i, v=2.985+j*2.39;
    block(u,v,ceiling-.019,2.35,2.26,.023,0xe4d6bc);
    for(const side of [-1,1]) {
      block(u+side*1.126,v,ceiling-.079,.098,2.26,.065,cream);
      block(u,v+side*1.081,ceiling-.079,2.15,.098,.065,cream);
      block(u+side*1.047,v,ceiling-.048,.028,2.05,.032,brass);
      block(u,v+side*1.011,ceiling-.048,2.066,.028,.032,brass);
    }
    ring(...p(u,v,ceiling-.096),.132,.081,.24,cream,12);
    ring(...p(u,v,ceiling-.146),.057,.052,.115,gold,10);
    block(u,v,ceiling-.157,.113,.113,.035,brass);
  }
}

// A folded strip along the treads and risers, with woven lozenges in
// the border. Match the return runners to the full width of each step.
const madder=0x734745, braid=0xb69b76, selvedge=0x4b3934;
function carpetStep(p,at,v,w,i,going,y,rise) {
  const front=at(i*going-.034), rear=at((i+1)*going-.034);
  const top=y+rise+.012, edge=(w-.775)/2;
  function strip(a,b,col) {
    const point=(u,k,h)=>p(u,v+k,h);
    quad(point(front,a,top),point(front,b,top),point(rear,b,top),point(rear,a,top),col);
    quad(point(front,a,y+.012),point(front,b,y+.012),point(front,b,top),point(front,a,top),col);
  }
  surface(wool,3);
  strip(.109-edge,edge-.109,madder);
  for(const side of [-1,1]) {
    const border=(a,b,col)=>strip(side*(edge-a),side*(edge-b),col);
    border(0,.014,selvedge);
    border(.014,.031,braid);
    border(.031,.094,selvedge);
    border(.094,.109,braid);
    const dot=(t,k)=>p(front+t*(rear-front),v+side*(edge-.062+k),top+.002);
    quad(dot(.21,0),dot(.49,.027),dot(.77,0),dot(.49,-.027),braid);
  }
  // Brass rod and two eyes hold the carpet at the foot of the riser.
  surface(metal,3);
  const u=at((i+1)*going-.063);
  for(let k=0;k<6;k++) {
    const rod=(j,side)=>p(u+.013*Math.cos(j*Math.PI/3),
      v+side*(edge+.061),top+.014+.013*Math.sin(j*Math.PI/3));
    quad(rod(k,-1),rod(k,1),rod(k+1,1),rod(k+1,-1),k===1?0xd9bc7e:0x957345);
  }
  for(const side of [-1,1]) {
    const c=v+side*(edge+.052);
    ring(...p(u,c,top-.012),.029,.018,.026,0x6f492b,8);
    ring(...p(u,c,top+.006),.021,.032,.015,brass,8);
  }
  surface(marble,3);
}
