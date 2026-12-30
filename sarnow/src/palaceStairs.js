import {box,quad,ring,surface} from './mesh.js';

// Plate XXXI. The ceiling is cut to the stairwells, including half-landings.
// East and south in metres; only the ground-floor approaches are walkable.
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

const half=2.69, plaster=0xe5dac2, stone=0xc5b49c, cream=0xf7e8cb;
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
  // Enclose the visible portion of the upper well above the ceiling cut.
  const width=hi-lo, mid=(lo+hi)/2;
  block(length/2,mid,9,length,width,.15,cream);
  for(const v of [lo-.05,hi+.05]) block(length/2,v,4.95,length,.1,4.1,plaster);
  for(const u of [-.05,length+.05]) block(u,mid,4.95,.1,width+.2,4.1,plaster);
  for(const y of [5.3,8.74]) block(length-.045,mid,y,.09,width,.14,cream);
  if(state) for(const [centre,w] of [[2.86,1.66],[5.595,2.82],[8.30,1.66]]) {
    block(length-.115,centre,3.26,.055,w,4.72,stone);
    block(length-.16,centre,3.31,.046,w-.1,4.62,cream);
    block(length-.19,centre,3.41,.03,w-.3,4.42,0xd3c4ab);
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

export function buildPalaceStairs() {
  surface(0,3);
  stair(0,5.69,[[4.16,7.03,false,[-1,1]],[1.98,3.74,true,[1]],[7.44,9.15,true,[-1]]]);
  for(const sign of [-1,1]) {
    const pair=(start,back)=>[sign*start-(sign<0?2.06:0),sign*start+(sign>0?2.06:0),back,[back?-sign:sign]];
    stair(sign<0?1:2,4.44,[pair(36.52,false),pair(38.73,true)]);
  }
  stair(3,4,[[38.73,39.89,false,[1]],[39.95,41.11,true,[-1]]]);
  cellarHatch();
  surface(0);
}
