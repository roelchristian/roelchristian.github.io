// Domestic ranges between the palace and the stud. On each face u runs
// along the wall, positive v towards the viewer. All levels start at grade.
import {storeBays,storeWidth,storeDepth,domesticLots,domesticPosts,walkX,dormers} from './annexPlan.js';
import {palette as C} from './palacePalette.js';
import {roomAt} from './illumination.js';
import {register} from './exteriorDetail.js';
import {box,ring,quad,tri,surface,tint,randomStream} from './mesh.js';
import {casement,doorHood,elevation,espalier,rainPipe,roofTrim,stack} from './estateJoinery.js';
import {hipCovers,gateIron,woodpile,yardLamp} from './yardDetails.js';
import {studPlans} from './studPlan.js';
import {opening} from './yardPlan.js';

const pair=[-1,1],iron=0x39403d,stone=0xb5a995,oak=0x856447,green=0x465c51;

// A single course of pitched stone takes the water below the eaves.
// Deep joints collect a little grass, particularly round the downpipes.
export function dripCourse(x,y,z,w,d) {
  const rnd=randomStream(Math.round(x*39+z));
  for(const k of pair) for(const side of ['x','z']) {
    const end=side==='z',span=end?w:d+1.06,n=Math.ceil(span/.43);
    const {p}=elevation(x+(end?0:k*w/2),y,z+(end?k*d/2:0),side,k);
    for(let i=0;i<n;i++) {
      const a=span*(i/n-.5),b=a+span/n-.013;
      const edge=.486+rnd()*.056,h=.021+rnd()*.013;
      surface(14);
      quad(p(a,.046,.026),p(b,.046,.026),p(b,h,edge),p(a,h,edge),tint(0x998a76,.81+.26*rnd()));
      quad(p(a,h,edge),p(b,h,edge),p(b,-.088,edge),p(a,-.088,edge),0x786a52);
      if(rnd()>.14) continue;
      surface(3);
      for(let j=0;j<8;j++) {
        const u=b+.26*rnd(),v=edge+rnd()*.149;
        tri(p(u-.019,-.025,v),p(u+.019,-.025,v),p(u+.28*(rnd()-.5),.07+.18*rnd(),v+.08),tint(0x697339,.75+.41*rnd()));
      }
    }
  }
  surface(0);
}

function vent({p,panel,block},u,h,w,height,n,v=0) {
  panel(u,h,v+.092,w,height,0x292d29);
  for(const k of pair) block(u+k*w/2,h,v+.098,.067,height,.1,0x786654);
  for(let i=0;i<n;i++) {
    const a=h+i*height/n,b=a+height/n*.82;
    quad(p(u-w/2,a,v+.165),p(u+w/2,a,v+.165),p(u+w/2,b,v+.104),p(u-w/2,b,v+.104),0x73766a);
  }
  block(u,h-.052,v+.114,w+.18,.062,.2,stone);
}

// The cheeks disappear into the main roof. The slope is measured from
// the outside of the eaves to the near edge of the ridge.
function dormer(face,u,h,slope) {
  const {p,block,panel}=face;
  const foot=h+1.31*slope;
  const q=(a,b,d=0)=>p(u+a,foot+b,-.81-d);
  surface(17);
  panel(u,foot-.041,-.81,1.44,1.133,0x695844);
  tri(q(-.72,1.09),q(.72,1.09),q(0,1.44),oak);
  for(const k of pair) {
    surface(17);
    tri(q(k*.72,-.04),q(k*.72,1.1),q(k*.72,1.1,1.12/slope),0x655948);
    block(u+k*.602,foot,-.768,.092,1.08,.108,0xb6ab94);
    surface(4);
    quad(q(k*.84,1.026,-.17),q(0,1.476,-.17),q(0,1.476,1.49/slope),q(k*.84,1.026,1.05/slope),0x515a5b);
    surface(0);
    quad(q(k*.84,.957,-.17),q(0,1.407,-.17),q(0,1.476,-.17),q(k*.84,1.026,-.17),0x959488);
  }
  block(u,foot+.997,-.763,1.51,.094,.12,0xcac0a8);
  vent(face,u,foot+.123,.985,.86,8,-.87);
  surface(11);
  quad(q(-.82,.03),q(.82,.03),q(.82,.03-.35*slope,-.35),q(-.82,.03-.35*slope,-.35),0x727874);
  surface(0);
}

function threshold({p,block},u,width,depth) {
  const w=width+.42,n=Math.ceil(w/.72);
  surface(14);
  for(let i=0;i<n;i++) {
    const l=u-w/2+i*w/n,r=l+w/n-.014;
    quad(p(l,.084,.094),p(r,.084,.094),p(r,.039,depth),p(l,.039,depth),i%2?0xb9ac97:0xaca28e);
  }
  surface(0);
  block(u,.017,depth+.073,w,.019,.146,iron);
  for(let i=0;i<n*6;i++) {
    const a=u-w/2+i*w/(6*n);
    quad(p(a,.038,depth),p(a+.04,.038,depth),p(a+.04,.038,depth+.148),p(a,.038,depth+.148),0x888478);
  }
}

// Repeated joinery is drawn as a shallow relief. Only the hood, sill and
// main shadow lines need volume from a distance.
export function annexeCasement({block,panel,p},sill,w) {
  const h=1.76;
  surface(16);
  panel(0,sill-.03,.013,w+.25,h+.21,C.ivory);
  block(0,sill-.12,.085,w+.38,.12,.31,C.stone);
  block(0,sill+h+.14,.073,w+.43,.079,.2,C.stone);
  surface(15,roomAt(p(0,sill,0),.55));
  panel(0,sill,.027,w,h,0x414e51);
  surface(17);
  for(const i of [-2,-1,0,1,2])panel(i*w/4,sill,.06,i===0?.065:.032,h,C.frame);
  for(let i=0;i<=3;i++)panel(0,sill+i*h/3-.017,.064,w,.034,C.frame);
  for(const sign of pair){
    const u=sign*(w/2+.4);
    panel(u,sill,.074,.49,h,green);
    panel(u,sill+.074,.094,.382,h-.148,0x35463c);
    panel(u,sill+.112,.101,.344,.47,0x566b59);
    register(p(u,sill+h/2,0),1.16,()=>{
      surface(17);
      for(let i=0;i<10;i++){
        const y=sill+.64+i*.103;
        quad(p(u-.175,y,.133),p(u+.175,y,.133),p(u+.175,y+.067,.099),p(u-.175,y+.067,.099),0x637762);
      }
      for(const a of [.16,1.54]) panel(u-sign*.207,sill+a,.121,.073,.093,iron);
      surface(0);
    });
  }
  surface(0);
}

// The four occupied bays on each side have splayed lights. The two
// southern openings are louvred over the boxroom and back stair.
function loftLight({p,panel,block},u,h,slope,glazed){
  const q=(du,dy,depth=0)=>p(u+du,h+dy,.44-depth);
  surface(30);
  panel(u,h,.44,1.42,1.82,C.ivory);
  tri(q(-.71,1.82),q(.71,1.82),q(0,2.35),C.plaster);
  for(const k of pair){
    surface(11);
    tri(q(k*.71,.04),q(k*.71,1.82),q(k*.71,1.82,1.82/slope),tint(C.slate,.88));
    quad(q(k*.84,1.8,-.13),q(0,2.41,-.13),q(0,2.41,2.47/slope),q(k*.84,1.8,1.86/slope),C.slate);
    surface(16);
    quad(q(k*.84,1.74,-.13),q(0,2.35,-.13),q(0,2.41,-.13),q(k*.84,1.8,-.13),C.stone);
  }
  surface(16);
  block(u,h+.064,.478,1.36,.098,.18,C.stone);
  if(glazed){
    surface(15,roomAt(p(u,h+.8,.46),.26));
    panel(u,h+.16,.46,1,1.5,C.glass);
    surface(17);
    panel(u,h+.16,.48,.063,1.5,C.frame);
    for(const offset of [.66,1.16])panel(u,h+offset,.485,1,.038,C.frame);
  }else{
    panel(u,h+.16,.46,1,1.5,iron);
    for(let i=0;i<12;i++)panel(u,h+.19+i*.12,.49,1,.072,green);
  }
  surface(0);
}

// A solid apron under the flags closes the exposed sides on the
// slight fall towards the cart entrance. The iron scraper remains flush.
function storeApron(face,u,w,depth) {
  surface(14);
  face.block(u,-.15,depth*.5,w+.42,.184,depth,0x736a5b);
  threshold(face,u,w,depth);
}

function storeDrain(face,u,h) {
  rainPipe(face,u,h,.487);
  const {p,block}=face;
  surface(14);
  block(u,-.14,.49,.55,.166,.68,stone);
  surface(0);
  block(u,.026,.53,.38,.014,.46,0x393a34);
  register(p(u,.04,.53),.48,()=>{
    for(let i=-3;i<=3;i++)block(u+i*.05,.04,.53,.021,.01,.46,0x737266);
  });
}

// The wall blocks double as the collision and walking-map survey.
function storeMasonry(y,h,walls) {
  for(const [x,z,w,d] of walls) {
    surface(30);
    box(x,y-.63,z,w,h+.63,d,C.plaster);
    surface(13);
    box(x,y-.7,z,w+.16,1.06,d+.16,stone);
  }
}

function receivingCounter({p,block,panel}) {
  const v=.54;
  surface(17);
  for(const s of pair) {
    for(const k of pair)block(s*1.28,.04,v+k*.31,.115,.79,.115,0x61452f);
    block(0,.66,v+s*.31,2.56,.16,.069,oak);
    block(1.28*s,.24,v,.068,.093,.69,oak);
  }
  block(0,.83,v,2.92,.076,.86,0x996e44);
  // Cast-iron counter balance with a brass pan and loose weights.
  surface(0);
  block(-.55,.906,v,.91,.092,.36,iron);
  block(-.55,1.016,v,.8,.06,.08,0x806439);
  for(const i of pair) {
    const u=-.55+i*.32;
    ring(...p(u,.998,v),.039,.149,.032,iron,8);
    ring(...p(u,1.147,v),.128,.035,.156,iron,10);
    if(i<0)ring(...p(u,1.182,v),.147,.108,.265,0xb39154,12);
  }
  // Receipt book, loose bill and a shelf of stoneware.
  block(.8,.906,.56,.48,.049,.36,0x59352b);
  block(.8,.955,.56,.45,.012,.34,0xeee0bf);
  surface(17);
  block(0,1.78,.21,2.95,.055,.42,oak);
  for(const s of pair)block(s*1.14,1.55,.127,.089,.23,.255,C.oak);
  surface(0);
  for(let j=0;j<4;j++){
    const u=.99-j*.34,col=j%2?0xbd9468:0x835034;
    ring(...p(u,1.835,.2),.117,.28,.137,col,8);
    ring(...p(u,2.115,.2),.137,.082,.061,col,8);
    ring(...p(u,2.197,.2),.061,.056,.057,0x573322,8);
  }
  register(p(0,1.17,.5),1.95,()=>{
    surface(0);
    for(let i=0;i<4;i++){
      const a=.064-i*.009,u=.075+i*.128;
      ring(...p(u,.906,.66),a,a*1.7,a*.85,iron,8);
      ring(...p(u,.906+a*1.7,.66),a*.31,a*.52,.51*a,0xbc974c,8);
    }
    ring(...p(-.87,1.291,v),.241,.002,.24,0x8c693a,12);
    for(let j=0;j<7;j++) {
      const z=.45+j*.035,r=.94-.036*(j%3);
      quad(p(.615,.969,z),p(r,.969,z),p(r,.969,z+.006),p(.615,.969,z+.006),0x8a7656);
    }
    panel(-.97,1.89,.01,.66,.39,0x403b33);
    for(let j=0;j<5;j++)panel(-1,1.94+j*.064,.015,.43-j*.043,.009,0xcfc5a9);
  });
}

function openStore(b,y,h,frame) {
  const {face:x,z,sign:k,fuel}=b,r=storeWidth/2;
  const front=elevation(x,y,z,'x',k),{p,block,panel}=front;
  const back=elevation(x-k*storeDepth,y,z,'x',k);
  surface(16);
  block(0,2.82,-storeDepth/2,storeWidth,h-2.82,storeDepth,C.plaster);
  block(0,2.79,.041,storeWidth+.46,.213,.25,C.ivory);
  surface(14);
  block(0,-.135,-storeDepth/2+.05,storeWidth,.195,storeDepth+.1,0x938775);
  storeApron(front,0,storeWidth-.32,1.53);
  surface(17);
  for(const s of pair) {
    block(s*(r-.063),.04,.018,.162,2.75,.31,C.oak);
    const a=s*(r+.71);
    block(a,.109,.17,1.46,2.59,.089,green);
    for(const b of [.36,2.41])panel(a,b,.221,1.46,.091,iron);
    register(p(a,1.34,.2),1.74,()=>{
      surface(17);
      for(let i=-3;i<=3;i++)panel(a+i*.182,.115,.218,.014,2.576,0x33473e);
      const q=(u,h)=>p(a+s*u,h,.233);
      quad(q(-.66,.46),q(-.53,.46),q(.67,2.4),q(.54,2.4),0x63725b);
      surface(0);
      for(const b of [.36,2.41])block(s*(r-.027),b-.05,.204,.064,.188,.068,iron);
      block(a+s*.56,1.19,.24,.056,.173,.05,iron);
    });
  }
  surface(17);
  for(const v of [-.18,-1.64,-3.1,-4.48])block(0,2.635,v,storeWidth,.19,.16,0x62442f);
  if(fuel) {
    // woodpile faces local -v and has its end stops centred at u=6.45.
    const pile=frame(x-k*(storeDepth-.53),y+.06,z-6.45*k,k*Math.PI/2);
    woodpile(pile,.46,9,1885);
  }else receivingCounter(back);
  surface(0);
  yardLamp(frame(x,y,z,Math.PI/2),-3.34,2.33,0,-k);
  register(p(0,1,-1.6),3.95,()=>{
    surface(0);
    for(let i=1;i<=6;i++){
      const v=-i*.676;
      quad(p(-r,.063,v),p(r,.063,v),p(r,.063,v-.015),p(-r,.063,v-.015),0x665948);
    }
    for(const s of pair) {
      const a=s*.72;
      quad(p(a-.039,.087,.1),p(a+.033,.087,.1),p(a+.049,.042,1.53),p(a-.041,.042,1.53),0x897963);
    }
  },()=>{
    surface(17);
    for(let j=-8;j<=8;j++){
      const a=j*.184;
      quad(p(a,2.818,0),p(a+.014,2.818,0),p(a+.014,2.818,-storeDepth),p(a,2.818,-storeDepth),0x73573b);
    }
  });
}

// Low, limewashed store ranges face the service yards. Keep the painted
// joinery and the wind braces local to their bays at higher detail.
function householdCourt(y,frame) {
  const walk=frame(walkX,y,-77,Math.PI/2);
  surface(14);
  walk.block(0,-.18,0,31.22,.212,3.46,0xb4a590);
  walk.roof(0,3.24,0,31.99,3.89,.81,31.99,.095,C.slate,false,11);
  surface(17);
  for(const k of pair) walk.block(0,2.89,1.52*k,31.9,.22,.175,green);
  for(const [x,z,w,d] of domesticPosts) {
    const f=frame(x,y,z);
    surface(16);
    f.block(0,-.13,0,w,.53,d,C.stone);
    surface(17);
    f.block(0,.4,0,.164,2.54,.164,green);
    f.block(0,2.73,0,.229,.167,.229,green);
    register(f.p(0,2.46,0),1.4,()=>{
      for(const k of pair) {
        const {p}=f;
        surface(17);
        for(const j of pair)
          quad(p(.064*j,2.04,0),p(.064*j,2.23,0),p(.064*j,2.91,.92*k),p(.064*j,2.91,.69*k),green);
        quad(p(-.064,2.04,0),p(.064,2.04,0),p(.064,2.91,.69*k),p(-.064,2.91,.69*k),green);
      }
      surface(0);
    });
  }
  for(const a of [-12,-4,4,12]) {
    surface(17);
    walk.block(a,2.67,0,.05,.47,.05,iron);
    walk.block(a,2.62,0,.22,.064,.22,iron);
    surface(15,roomAt(walk.p(a,2.5,0),.54));
    walk.block(a,2.35,0,.17,.27,.17,0xe5cea2);
    surface(17);
    walk.block(a,2.29,0,.21,.06,.21,iron);
  }
  for(const [x,z,w,d] of domesticLots) {
    const f=frame(x,y,z,Math.PI/2),h=d<18?3.16:3.73;
    const bay=storeBays.find(b=>b.x===x && b.z===z);
    storeMasonry(y,h,bay?bay.walls:[[x,z,w,d]]);
    if(bay)openStore(bay,y,h,frame);
    surface(16);
    f.block(0,h-.32,0,d+.26,.23,w+.26,C.ivory);
    f.roof(0,h,0,d+.95,w+.95,w*.28,d-w,.18,C.slate,false,11);
    hipCovers(f,d+.95,w+.95,h,w*.28,d-w,.09,tint(C.slate,1.18));
    const count=d<18?3:7;
    for(const k of pair) {
      const face=elevation(x+k*w/2,y,z,'x',k),delivery=k===(x>100?-1:1);
      surface(0);
      face.block(0,h-.17,.487,d+.95,.11,.105,0x576260);
      for(const s of pair)storeDrain(face,s*(d/2-.51),h);
      for(let j=0;j<count;j++) {
        const u=(j+.5-count/2)*d/count;
        const gate=delivery&&(count===3?j===1:j%2===1);
        if(gate && bay && j===3)continue;
        if(gate) {
          storeApron(face,u,2.66,1.19);
          surface(16);
          face.panel(u,0,.095,2.99,2.96,C.ivory);
          surface(17);
          face.panel(u,.06,.115,2.66,2.69,green);
          face.panel(u,.06,.13,.055,2.69,iron);
          for(const a of [.53,2.33])face.panel(u,a,.131,2.66,.08,iron);
          register(face.p(u,1.43,.1),2.1,()=>{
            surface(17);
            for(const s of pair)for(let i=1;i<7;i++)
              face.panel(u+s*.19*i,.1,.126,.016,2.62,0x2e4237);
            for(const s of pair)face.block(u+s*.144,1.16,.171,.062,.181,.059,iron);
            surface(0);
          });
        } else {
          surface(16);
          face.panel(u,1.23,.046,1.49,1.65,C.ivory);
          face.block(u,1.15,.065,1.67,.111,.29,stone);
          surface(15,roomAt(face.p(u,1.97,0),.13));
          face.panel(u,1.36,.057,1.21,1.38,C.glass);
          surface(17);
          face.panel(u,1.36,.073,.06,1.38,C.frame);
          for(const a of [1.82,2.28])face.panel(u,a,.075,1.21,.046,C.frame);
        }
      }
      const end=elevation(x,y,z+k*d/2,'z',k);
      for(const a of [-.22,.22])vent(end,a*w,1.9,1.1,.62,4);
    }
  }
  surface(0);
}

// The short returns of the annexe are deliberately plain. Trained pear
// cordons occupy the blind masonry on either side of the passage.
export function annexeDetails(x,y,z,w,d,h,rise,frame) {
  householdCourt(y,frame);
  hipCovers(frame(x,y,z),w+1,d+1,h,rise,w-d,.06,tint(C.slate,1.21));
  // Project the entrance piers and their entablature, leaving the door
  // and upper sash recessed on the same planes as the interior reveals.
  const front=elevation(walkX,y,z-d/2,'z',-1);
  surface(16);
  for(const sign of pair){
    const u=sign*1.375;
    front.block(u,.415,.131,.299,h-.87,.37,C.ivory);
    for(const a of [.415,3.32,h-.68])front.block(u,a,.187,.42,.197,.434,C.stone);
  }
  front.block(0,h-1.072,.155,2.65,.61,.29,C.ivory);
  front.block(0,h-1.16,.159,3.27,.1,.365,C.stone);
  front.block(0,h-.491,.191,3.34,.121,.52,C.stone);
  front.panel(0,h-.955,.309,2.15,.34,C.ground);
  surface(0);
  const rnd=randomStream(18952);
  for(const k of pair) {
    const end=elevation(x+k*w/2,y,z,'x',k);
    const long=elevation(x,y,z+k*d/2,'z',k);
    for(const s of pair) {
      espalier(end,s*2.81,s,rnd);
      surface(13);
      end.block(s*2.81,-.16,.214,2.28,.263,.411,stone);
      surface(36);
      end.block(s*2.81,.102,.214,2.14,.015,.303,0x564531);
    }
    if(k===1) threshold(end,0,1.22,1.42);
    for(const s of dormers)loftLight(long,s-w/2,h,rise/(d/2+.44),s<=24);
    for(const a of [-16.5,-10.5,-4.5,10.5,16.5]) vent(long,a,.14,.68,.18,3);
  }
}

function personnelDoor(face,office) {
  const {p,block,panel}=face,w=1.54,h=2.51;
  surface(17);
  block(0,.069,.041,w,h,.099,office?green:0x684934);
  for(const s of pair) {
    const a=s*w/4;
    if(office) {
      for(const [b,t] of [[.235,.728],[1.057,1.35]]) {
        panel(a,b,.099,.572,t,0x2f413d);
        block(a,b+.049,.114,.49,t-.098,.046,0x53675b);
      }
    }else{
      for(let j=0;j<5;j++) panel(a+(j-2)*.151,.075,.094,.143,h-.017,tint(oak,.82+.038*j));
      for(const b of [.17,1.07,2.41]) {
        block(a,b,.12,.742,.102,.082,0x66472e);
        panel(a+s*.085,b+.022,.168,.57,.058,iron);
      }
      quad(p(s*.07,.27,.13),p(s*.18,.27,.13),p(s*.72,1.07,.13),p(s*.61,1.07,.13),oak);
    }
  }
  block(0,.07,.133,.055,h,.05,0x403f32);
  surface(0);
  block(.107,1.083,.174,.099,.214,.027,iron);
  block(.174,1.213,.206,.204,.037,.075,office?0x9f8352:iron);
  doorHood(face,w,h+.07,office,office);
  threshold(face,0,w,office?1.85:1.13);
}

function officeRange(x,y,z,w,d,h,rise) {
  roofTrim(x,y,z,w,d,h);
  stack(x-.28,y+h,z-4.69,rise+.64);
  const rng=randomStream(19231);
  for(const s of pair) {
    const face=elevation(x+s*w/2,y,z,'x',s);
    const end=elevation(x,y,z+s*d/2,'z',s);
    personnelDoor(face,true);
    dormer(face,0,h,rise/(w/2+.44));
    for(const k of pair) {
      for(const a of [3.8,7.6]) {
        casement(face,k*a,1.014,1.24,1.84,true);
        vent(face,k*a,.138,.68,.18,3);
      }
      casement(end,k*1.75,1.014,1.17,1.84,true);
      surface(16);
      face.block(k*(d/2-.146),.405,.011,.413,h-.805,.121,0xe3d4bb);
      end.block(k*(w/2-.146),.41,.013,.418,h-.824,.119,0xe3d4bb);
    }
    espalier(end,0,s,rng);
  }
  surface(0);
}

function shedRange(x,y,z,w,d,h,frame,trees) {
  const f=frame(x,y,z,-Math.PI/2),front=elevation(x+w/2,y,z,'x',1);
  const rear=elevation(x-w/2,y,z,'x',-1);
  roofTrim(x,y,z,w,d,h);
  for(let i=0;i<4;i++) {
    const u=d*((i+.5)/4-.5);
    f.bay(u,.05,w/2,4.02,2.78,1,'barn');
    gateIron(f,u,w/2,4.02,2.78,1);
    threshold(front,-u,4.02,1.34);
    surface(37);
    front.block(-u,2.85,.053,4.41,.239,.147,0x995c45);
    vent(rear,u,1.94,2.35,.741,7);
    surface(17);
    rear.block(u,1.216,.029,d/4,1.757,.081,0x76573d);
    for(let j=0;j<21;j++) {
      const a=u+(j-10)*d/84;
      if(Math.abs(j-10)>5) rear.block(a,1.21,.077,.037,1.775,.044,0x5c4536);
    }
  }
  for(const s of pair) {
    const end=elevation(x,y,z+s*d/2,'z',s);
    casement(end,0,1.32,1.43,1.36,false,0,true);
    surface(37);
    for(const k of pair) end.block(k*(w/2-.184),.397,.032,.419,h-.83,.172,0xab7053);
  }
  surface(0);
  yardLamp(f,0,2.37,w/2,1);
  woodpile(f,-w/2,5,1812);
  for(const a of [-1,0,1]) trees.push([x-w/2-.46,z-6.45+a,.53]);
}

// Retain the arched gates and harness fittings on the three principal
// fronts. Use the very same openings as the room plan on the other walls.
function studRange(plan,y,h,rise,frame) {
  const {x,z,w,d}=plan,sideOn=w>d,face=plan.doors[0][0];
  const span=Math.max(w,d),depth=Math.min(w,d),bays=plan.doors.filter(b=>b[0]===face).length;
  const f=frame(x,y,z),back=face[1]==='+'?-1:1;
  hipCovers(frame(x,y,z,sideOn?0:Math.PI/2),span+1,depth+1,h,rise,
    Math.max(.5,span-depth*.79),.06,0x686964);
  const at=b=>{
    const a=opening(plan,b);
    return elevation(a.x,y,a.z,a.dx?'x':'z',a.dx||a.dz);
  };
  for(const b of plan.windows) {
    const window=at(b);
    studWindow(window,b[2],b[0]===face);
    if(b[0]===face) continue;
    casement(window,0,1.37,b[2],1.46,false,0,true);
    surface(0);
    for(const k of [-2,-1,0,1,2]) window.panel(.23*k,1.37,.097,.023,1.46,iron);
  }
  for(const b of plan.doors) {
    if(b[0]!==face) personnelDoor(at(b),false);
    else if(sideOn) {
      f.bay(b[1],.04,d/2,b[2],h-.95,1,'barn');
      gateIron(f,b[1],d/2,b[2],h-.95,1);
      threshold(at(b),0,b[2],1.3);
      // Boot scuffs at the saddlery, hoof wear on the working stable.
      const {p:pt}=at(b),rnd=randomStream(Math.round((x+b[1])*1801+z));
      const floor=(a,v)=>pt(a,.089-.045*(v-.094)/1.206,v);
      for(let j=0;j<36;j++) {
        const a=(rnd()-.5)*(plan.id==='harness'?1.12:1.87),v=.32+.74*rnd();
        tri(floor(a-.022,v),floor(a+.018,v+.052),floor(a+.03,v-.15),j%4?0x907c62:0xcbb79b);
      }
      for(const s of pair) for(let j=0;j<12;j++) {
        const t=s*(.17+rnd()*1.81);
        tri(pt(t,.058,.08),pt(t+.062,.058,.08),pt(t+.012,.11+rnd()*.115,.08),0x483125);
        const a=s*(b[2]/2+.08),h=.48+.56*rnd();
        tri(pt(a-.046,h,.194),pt(a+.021,h+.03,.194),pt(a+.006,h+.09,.194),0xae8053);
      }
    }
  }
  const rear=sideOn?elevation(x,y,z-d/2,'z',-1):elevation(x+back*w/2,y,z,'x',back);
  // Eaves on the two short returns and the rear. Avoid duplicating
  // the downpipes and lamps already fitted to the detailed fronts.
  for(const k of pair) {
    const end=sideOn?elevation(x+w/2*k,y,z,'x',k):elevation(x,y,z+d/2*k,'z',k);
    end.block(0,h-.151,.489,depth+.97,.111,.124,0x535958);
    for(const j of pair) {
      surface(37);
      end.block(j*(depth/2-.199),.406,.025,.425,h-.829,.174,0xae7554);
    }
    rainPipe(rear,k*(span/2-.51),h);
    if(sideOn) rainPipe(elevation(x,y,z+d/2,'z',1),k*(span/2-.51),h);
  }
  rear.block(0,h-.149,.495,span+.97,.108,.127,0x535958);
  if(sideOn) {
    f.block(0,h-.149,d/2+.495,w+.97,.108,.127,0x535958);
    for(const k of pair) yardLamp(f,k*w/(2*bays),2.58,d/2,1);
  }
  for(let i=1;i<bays;i++) {
    const u=span*(i/bays-.5);
    surface(37);
    rear.block(u,.393,.025,.373,h-.809,.171,0xae7554);
    surface(16);
    rear.block(u,h-.618,.069,.477,.211,.229,stone);
  }
  surface(0);
}

export function serviceRange(kind,x,y,z,w,d,h,rise,frame,trees) {
  if(kind==='office') return officeRange(x,y,z,w,d,h,rise);
  if(kind==='shed') return shedRange(x,y,z,w,d,h,frame,trees);
  const plan=studPlans.find(p=>p.x===x && p.z===z);
  if(plan) studRange(plan,y,h,rise,frame);
}

// Gauged flat arches. The court casements are higher than the windows
// at the back, where the existing brick lintel supplies the mortar bed.
function studWindow({p,panel,block},width,front) {
  const sill=front?1.54:1.37,head=front?3.105:2.83;
  const depth=front?.148:.113,half=width/2+.12;
  if(front) {
    surface(16);
    block(0,head,.046,width+.46,.235,.177,0xa96c50);
    block(0,head+.235,.09,width+.56,.074,.211,stone);
  }
  surface(0);
  panel(0,head+.003,depth+.009,.157,.23,0xe2d0af);
  register(p(0,head+.12,depth),1.1,()=>{
    surface(0);
    const edge=(t,y)=>p(t*(half+y*.39),head+y,depth);
    for(let i=0;i<11;i++) {
      const a=2*i/11-1+.007,b=a+2/11-.014;
      quad(edge(a,.008),edge(b,.008),edge(b,.228),edge(a,.228),
        i===5?0xe2d0af:tint(0xa56549,.93+.13*Math.cos(i*13.21)));
    }
  });
  // A shallow recessed field below each sill, and a stone weathering
  // over the rough plinth. Keep the stable's tack pegs to either side.
  const w=width+.25;
  surface(30);
  panel(0,.512,.012,w,sill-.71,0xc1a37e);
  surface(16);
  const a=w/2+.105;
  panel(0,.409,.165,2*a,.075,0xb8a58b);
  quad(p(-a,.484,.165),p(a,.484,.165),p(a,.512,.014),p(-a,.512,.014),0xd2c1a6);
  for(const x of [-a,a])
    quad(p(x,.409,.014),p(x,.409,.165),p(x,.484,.165),p(x,.512,.014),0xa08e79);
  surface(0);
  for(const s of pair) {
    panel(s*(w/2-.036),.512,.026,.072,sill-.71,0xe4ceab);
    const a=s*(width/2+.07);
    tri(p(a-.062,sill-.186,.021),p(a+.046,sill-.186,.021),p(a+.013,.67,.021),0xae9272);
  }
}
