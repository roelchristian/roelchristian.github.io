import {productionWalls,coldFrames,kitchenBeds} from './productionPlan.js';
import {gardenSurface} from './gardenYear.js';
// The forcing yard between the gardener's west beds and the first
// vineries. Gardeners can still bring a barrow through either door.
import {terrain} from './estate.js';
import {box,ring,quad,tri,surface,tint,randomStream} from './mesh.js';
import {register} from './exteriorDetail.js';

const fir=0x946e48,green=0x496056,slate=0x495253,iron=0x524c40;

// Hinged lights face south. On warm dry days the gardeners prop up two
// and remove a third to harden the plants. Glazing shares the transparent
// pass of the forcing houses. Solid bars survive in the software view.
export function frameGlass() {
  for(const bed of coldFrames) frames(...bed,true);
}
function frames(x,z,offset,glass=false) {
  const y=terrain(x,z);
  if(!glass) {
    surface(61);
    for(const s of [-1,1]) {
      box(x+s*.76,y-.075,z,.075,.54-s*.094,3.78,fir);
      box(x,y-.075,z+s*1.87,1.53,.44,.067,0x78523b);
    }
    surface(36);
    box(x,y,z,1.47,.175,3.68,0x553c2f);
  }
  for(let i=0;i<4;i++) {
    const b=z+(i-1.5)*.93,gap=(i+offset)%5;
    if(!glass) {
      surface(90);
      for(let j=0;j<9;j++) {
        const a=x+(j%3-1)*.4,v=b+(Math.floor(j/3)-1)*.235;
        for(const s of [-1,1]) tri([a,y+.162,v],[a+s*.18,y+.289,v-.098],
          [a+s*.137,y+.304,v+.084],j%2?0x688044:0x537739);
      }
    }
    // Adjustable lights alone require alternate meshes.
    // Shut in the evening, in cold weather and before rain or snow.
    function sash(lift,mask) {
      const finish=k=>mask?gardenSurface(k,mask):surface(k);
      function p(t,d,h=0){return [x-.79+1.58*t,y+.565+t*(lift-.183)+h,b+d];}
      if(glass) {
        finish(22);
        quad(p(0,-.45),p(0,.45),p(1,.45),p(1,-.45),0x94afac);
        return;
      }
      finish(61);
      for(const d of [-.436,0,.436]) {
        quad(p(0,d-.021,.023),p(1,d-.021,.023),p(1,d+.021,.023),p(0,d+.021,.023),green);
        quad(p(0,d-.021,.023),p(1,d-.021,.023),p(1,d-.021,-.022),p(0,d-.021,-.022),fir);
      }
      for(const side of [0,1]) box(...p(side,0,-.026),.052,.056,.91,green);
      if(lift) box(x+.743,y+.36,b+.407,.042,lift,.046,fir);
      register(p(.5,0),1.25,()=>{
        finish(61);
        for(const t of [.25,.5,.75]) box(...p(t,0,.009),.014,.014,.86,0xc0b395);
        for(const d of [-.31,.31]) box(...p(0,d,.012),.114,.018,.045,iron);
      });
    }
    if(gap===4||gap===1) {
      sash(0,'frameShut');
      if(gap===1) sash(.38,'frameOpen');
    } else sash(0);
    if(glass) continue;
    // Reed mats, bound with two withies, shelter the closed lights.
    gardenSurface(61,'frameWinter');
    for(let j=0;j<7;j++) {
      const a=x-.826+j*.236,bh=y+.616-j*.027;
      quad([a,bh,b-.46],[a+.237,bh-.027,b-.46],[a+.237,bh-.027,b+.46],[a,bh,b+.46],
        j%3===0?0xb09564:0xbd9e65);
    }
    for(const side of [-1,1]) box(x+side*.58,y+.548-side*.066,b,.031,.028,.916,0x745437);
    surface(0);
  }
}

function tub(x,z,r,water,truck=false) {
  const y=terrain(x,z)+(truck?.33:0),h=1.7*r;
  if(truck) {
    // Short wheelbase, oak deck and iron tyres. An idle truck carries
    // spare tubs. Its twin lifting boards come out at the two moves.
    surface(61);
    for(let j=-2;j<=2;j++) box(x+j*.179,y-.12,z,.17,.079,.96,fir);
    surface(0);
    for(const s of [-1,1]) {
      const X=x+s*.313;
      box(X,y-.238,z,.048,.048,.934,iron);
      for(const side of [-1,1]) {
        const point=(i,w)=>[X+.123*Math.cos(i*Math.PI/5),y-.216+.123*Math.sin(i*Math.PI/5),z+side*(.394+w)];
        for(let i=0;i<10;i++){
          quad(point(i,0),point(i+1,0),point(i+1,.065),point(i,.065),iron);
          tri(point(i,.065),point(i+1,.065),[X,y-.216,z+side*.459],0x6f4c2d);
        }
      }
    }
    gardenSurface(61,'tubMove');
    for(const s of [-1,1]) {
      box(x+s*.47,y-.083,z,.073,.138,1.25,fir);
      box(x+s*.47,y-.09,z,.093,.066,.13,iron);
    }
  }
  surface(61);
  ring(x,y-.056,z,r*.88,h,r,fir);
  ring(x,y+h-.056,z,r*.9,.009,r*.9,water?0x38514e:0x54402e);
  surface(0);
  for(const k of [.15,.79]) ring(x,y+k*h,z,r*(.91+k*.13),.057,r*(.92+k*.13),iron,12,1,false);
}

// The engine end of a buried service main. The lower nursery
// and stokehouse are below the main fountain apron.
// A pressure line is needed for the jets. The little hand pump serves
// the water butt from the separate covered soft-water cistern alone.
function waterBay() {
  const x=-262.64,z=-102.04,y=terrain(x,z),brass=0xb18a48;
  // Masonry cap, removable inspection cover and a timber pump platform.
  surface(16);
  box(x-.4,y-.21,z,1.61,.34,1.13,0x978d78);
  surface(0);
  ring(x-.77,y+.13,z,.43,.053,.4,iron,12);
  ring(x-.77,y+.183,z,.336,.017,.336,0x65665e,12);
  for(const a of [-1,1]) box(x-.77,y+.2,z+a*.194,.161,.027,.046,iron);
  // Flanged column and spout over the adjacent coopered butt.
  for(const [base,r,h,top,col] of [[.13,.214,.135,.188,iron],[.265,.137,1.13,.11,green],
    [1.395,.151,.106,.092,iron],[1.5,.046,.185,.046,brass]])
    ring(x,y+base,z,r,h,top,col,9);
  for(const h of [.26,.81,1.16,1.34]) ring(x,y+h,z,.153,.052,.153,iron,9);
  box(x+.32,y+1.113,z,.65,.098,.093,green);
  ring(x+.616,y+1.044,z,.063,.147,.053,brass,8);
  box(x-.384,y+1.645,z,.858,.073,.063,iron);
  box(x-.802,y+1.632,z,.274,.09,.087,fir);
  for(const s of [-1,1]) box(x-.175,y+1.334,z+s*.05,.05,.418,.027,green);
  // Tap the buried pressure main at a pair of recessed valve boxes.
  for(const [u,v] of [[-262.36,-103.35],[-253.2,-137.8]]) {
    const level=terrain(u,v);
    box(u,level-.05,v,.537,.083,.474,0x948d7e);
    box(u,level+.033,v,.463,.018,.409,iron);
    for(let j=-2;j<=2;j++) box(u+j*.067,level+.051,v,.019,.009,.23,0x63655d);
  }
  // The low eaves of the potting shed collect rain in the butt.
  const X=-261.49;
  box(X,y+2.193,-99,.151,.074,5.32,0x666e69);
  ring(X,y+1.09,-101.542,.047,1.14,.047,0x586362,8);
  box(X,y+1.044,-101.744,.092,.1,.479,0x586362);
  ring(X,y+.981,-101.94,.053,.098,.053,iron,8);
}

// A second use for the dry part of the potting bay. The tray rack
// lies under the existing bench and the hanging tools above the shelf.
function toolRack(x,y,z) {
  const a=x-.685,b=z+1.655;
  surface(61);
  for(const s of [-1,1]) box(a,y+.02,b+s*.35,.67,.77,.055,0x745338);
  for(let j=0;j<4;j++) {
    const h=y+.11+j*.178;
    box(a,h,b,.67,.021,.65,0xa57c51);
    for(const s of [-1,1]) box(a+s*.318,h+.02,b,.035,.065,.641,fir);
    box(a+.34,h+.039,b,.02,.028,.155,iron);
  }
  gardenSurface(3,'harvestTray');
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const v=b+(i-2)*.113,u=a+.196,h=y+.191+j*.178;
    ring(u,h-.054,v,.033,.048,.06,i%2?0xb47938:0x987238,5,1,false);
    ring(u,h-.006,v,.06,.049,.029,i%2?0xcf9d43:0xb79b53,5);
  }
  surface(61);
  box(x-1.065,y+2.071,z-.265,.078,.127,3.63,0x795438);
  for(let j=0;j<6;j++) {
    const v=z+(j-2.5)*.54;
    box(x-.983,y+1.948,v,.052,.333,.043,fir);
    box(x-.978,y+2.034,v,.086,.04,.069,iron);
    if(j%2) {
      box(x-.978,y+1.779,v,.037,.045,.184,iron);
      for(let i=-1;i<=1;i++) box(x-.977,y+1.624,v+i*.073,.023,.159,.023,iron);
    } else {
      const p=(u,h,w)=>[x+u,y+h,v+w];
      for(const s of [-1,1])tri(p(-.98,1.81,0),p(-.94,1.75,s*.102),p(-.965,1.587,0),iron);
    }
  }
  surface(0);
}

function pottingBay() {
  const x=-263,z=-99,y=terrain(x,z);
  // The open south side looks into the yard. A walkable strip runs
  // between the bench and the eaves posts, with no door to negotiate.
  surface(61);
  box(x-1.16,y-.186,z,.11,2.893,4.96,0x745337);
  for(const s of [-1,1]) {
    box(x+1.14,y-.174,z+s*2.39,.12,2.423,.12,fir);
    box(x-.69,y-.19,z+s*2.05,.68,1.01,.115,fir);
  }
  box(x+1.14,y+2.17,z,.128,.14,5.17,0x674d34);
  box(x-.69,y+.81,z,.91,.094,4.49,0x987851);
  box(x-.87,y+1.43,z,.47,.053,4.49,fir);
  const end=(a,b,h)=>[x+a,y+2.51-.175*a+h,z+b];
  for(const h of [0,.095]) quad(end(-1.38,-2.65,h),end(-1.38,2.65,h),
    end(1.48,2.65,h),end(1.48,-2.65,h),h?slate:fir);
  for(const s of [-1,1]) {
    quad(end(-1.38,s*2.65,0),end(-1.38,s*2.65,.095),end(1.48,s*2.65,.095),end(1.48,s*2.65,0),green);
    box(...end(s<0?-1.38:1.48,0,0),.089,.106,5.32,green);
  }
  const rand=randomStream(188235);
  for(let j=0;j<10;j++) {
    const a=x-.77+rand()*.085,b=z+(j-4.5)*.416,k=j%3===0?1:0;
    const h=y+(k?1.483:.904),r=.101+rand()*.057;
    ring(a,h,b,.67*r,1.37*r,r,tint(0xb16245,.81+.31*rand()),8);
    ring(a,h+1.37*r,b,r*.87,.008,r*.87,0x432f29,8);
    if(!k && j%2) {
      gardenSurface(3,'summer');
      const leaf=h+1.37*r+.008;
      for(let i=0;i<6;i++){
        const u=.13*Math.cos(i*2.4),v=.13*Math.sin(i*2.4);
        quad([a,leaf,b],[a+u*.5-v*.25,leaf+.09,b+v*.5+u*.25],
          [a+u,leaf+.133,b+v],[a+u*.5+v*.25,leaf+.12,b+v*.5-u*.25],0x567342);
      }
      surface(61);
    }
    register([a,h,b],.5,()=>{
      ring(a,h+1.21*r,b,r*1.04,.16*r,r*1.04,0xc98565,12,1,false);
      if(!k)return;
      for(let n=1;n<=3;n++)ring(a,h+1.37*r+n*.039,b,.78*r,.055,r,0xac674d,10,1,false);
    });
  }
  // Straw mats rolled up beneath the work bench.
  for(let j=0;j<3;j++)box(x-.61,y+.021+j*.113,z, .58,.109,2.38-j*.146,tint(0xb69962,1-j*.09));
  // Rake left against the south post after clearing the walk. Keep
  // the tines within the post's existing collision and out of the aisle.
  gardenSurface(61,'raking');
  box(x+1.225,y+.081,z+2.39,.035,1.54,.034,0x997040);
  box(x+1.225,y+.063,z+2.39,.063,.06,.54,0x624229);
  for(let j=-5;j<=5;j++) box(x+1.26,y+.012,z+2.39+.048*j,.093,.063,.015,0x79542e);
  for(let i=0;i<44;i++) {
    const a=x+1.4+.64*rand(),b=z+2.19+.41*rand(),h=terrain(a,b)+.046;
    const tone=tint(0x985b24,.74+rand()*.51);
    tri([a-.088,h-.025,b],[a,h+.033,b-.056],[a+.045,h,b+.042],tone,tint(tone,1.14),tone);
  }
  gardenSurface(16,'wet');
  for(const s of [-1,1]) {
    const a=x+1.14,b=z+s*2.39;
    ring(a,terrain(a,b)+.021,b,.28,.009,.23,0x61563f,10,.64);
  }
  toolRack(x,y,z);
  waterBay();
  tub(x+1.19,z-3.04,.535,true);
  tub(x+.67,z+3.28,.473,false,true);
  tub(x-.54,z+3.39,.38,false);
}

export function buildWorkGardens() {
  pottingBay();
  for(const [i,bed] of kitchenBeds.entries())growRows(bed,i);
  for(const bed of coldFrames) frames(...bed);
  surface(0);
}

// Kitchen vegetables and succession beds. Low ridges carry the distant
// silhouette. Leaves, seed stakes and the second sowing use local detail.
function growRows({x,z,w,d},i) {
  const y=terrain(x,z);
  surface(36);
  box(x,y-.11,z,w,.23,d,i%3===1?0x735138:0x674834);
  const n=w>3?5:3,kind=i%4;
  const leaf=[0x597f47,0x778343,0x597156,0x8b974e][kind];
  for(let k=0;k<n;k++){
    const a=x+w*((k+.5)/n-.5),b=z-d/2+.16,c=z+d/2-.16;
    const h=y+.126;
    surface(36);
    for(const s of [-1,1])
      quad([a,h+.056,b],[a,h+.056,c],[a+s*.25,h,c],[a+s*.25,h,b],0x7b5e41);
    gardenSurface(3,kind===2?'lateCrop':kind===1?'earlyCrop':'summer');
    for(const s of [-1,1])
      quad([a,h+.05,b],[a,h+.05,c],[a+s*.17,h+.28,c],[a+s*.17,h+.28,b],leaf);
  }
  register([x,y+.4,z],d*.55,()=>{
    surface(61);
    box(x-w/2+.19,y+.125,z+d/2-.23,.045,.43,.04,fir);
    box(x-w/2+.19,y+.46,z+d/2-.23,.051,.096,.26,0xd9ccaa);
    gardenSurface(3,kind===2?'lateCrop':kind===1?'earlyCrop':'summer');
    const rand=randomStream(7246+i);
    for(let k=0;k<n;k++)for(let j=-d/2+.4;j<d/2-.18;j+=.46){
      const a=x+w*((k+.5)/n-.5),b=z+j+.06*rand();
      for(const s of [-1,1]){
        const h=y+.31+rand()*.23;
        tri([a,y+.17,b],[a+s*.22,h,b-.16],[a+s*.19,h-.03,b+.12],tint(leaf,.8+rand()*.5));
      }
    }
  });
  surface(0);
}

// The warmer inner face of the north wall carries trained fruit. The
// openings are shared with the barrow routes and the garden navigator.
export function buildFruitWall() {
  for(const {x,z,w,d} of productionWalls){
    const y=terrain(x,z),along=w>d,length=Math.max(w,d),n=Math.ceil(length/6);
    const north=x===-285, h=north?2.76:2.24;
    surface(37);
    box(x,y-.29,z,w,h+.29,d,0x9b644d);
    surface(16);
    box(x,y+h,z,w+.11,.13,d+.11,0xb6aa8b);
    for(let i=0;i<=n;i++){
      const u=length*(i/n-.5),a=x+(along?u:0),b=z+(along?0:u);
      if(along && (a===-285||a===-165))continue;
      const jamb=(i===0||i===n)&&a!==-285&&a!==-165 || (x===-165&&b!==-155&&b!==-72&&(i===0||i===n));
      const top=y+h+(jamb?.53:.18);
      surface(37);
      box(a,y-.12,b,.68,top-y+.12,.68,0x995e45);
      surface(16);
      box(a,top,b,.82,.15,.82,0xbdb294);
      if(jamb)box(a,top+.15,b,.57,.13,.57,0xa69b80);
      if(!north||i===n)continue;
      const A=a+.37,B=b+length/(2*n);
      surface(61);
      box(A,y,B,.09,2.38,.095,0x67523c);
      for(let j=0;j<3;j++){
        const level=y+.55+j*.71;
        surface(61);
        box(A,level,B,.094,.068,4.57-j*.38,0x725239);
        gardenSurface(3,'summer');
        const p=(v,t)=>[A+.07,level+t,B+v];
        for(let k=-4;k<=4;k++){
          const v=k*(.49-.04*j);
          tri(p(v-.22,.02),p(v+.19,-.05),p(v+(k%2?.13:-.14),.37),k%2?0x63753d:0x788746);
        }
      }
    }
  }
  surface(16);
  // Stone-lined cistern by the potting shed, supplied from the pump.
  const r=-257,s=-101,h=terrain(r,s);
  for(const k of [-1,1]){
    box(r+k*2.2,h-.18,s,.32,.9,6.5,0xada484);
    box(r,h-.18,s+k*3.11,4.25,.9,.28,0xbfb498);
  }
  quad([r-2.1,h+.56,s-3],[r-2.1,h+.56,s+3],[r+2.1,h+.56,s+3],[r+2.1,h+.56,s-3],0x709592);
  surface(0);
}
