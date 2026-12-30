// XXXVII. Dimensions and footprints in atlas metres, measured from
// the lake wall and the middle of the two loggias.
import {box, ring, surface} from './mesh.js';
import {house, toHill} from './grounds.js';

const walnut=0x623e2c, oak=0x956340, ebony=0x382825, brass=0xd1a257;
const cotton=0xfff4de, linen=0xe3d5ba, china=0xe2eeee, green=0x53746b;
const red=0x9c5040, blue=0x4b637a, honey=0xd7b479, sides=[-1,1];

export const seeFurniture=[];
const pieces=[];

// The local front is the positive depth axis. Quarter turns place the
// panelled fronts against the appropriate walls in both wings.
function place(draw,x,y,w,d,turn=0,colour=green,solid=true) {
  const a=turn%2?d:w,b=turn%2?w:d;
  if(solid) seeFurniture.push([x-a/2,y-b/2,x+a/2,y+b/2]);
  pieces.push(()=>{
    const c=[1,0,-1,0][turn],s=[0,1,0,-1][turn];
    function point(u,v,h) {
      const [X,Z]=toHill(y+s*u+c*v,10.4-x-c*u+s*v);
      return [X,house.floor+h,Z];
    }
    function block(u,v,h,width,depth,height,col) {
      finish(col);
      box(...point(u,v,h),turn%2?width:depth,height,turn%2?depth:width,col,house.angle);
    }
    function round(u,v,h,r,height,top,col) {
      finish(col);
      ring(...point(u,v,h),r,height,top,col,10);
    }
    draw(block,round,w,d,colour);
  });
}

function finish(col) {
  surface(col===brass ? 18 : col===walnut||col===oak||col===ebony ? 17 : 0);
}

function feet(block,w,d,h) {
  for(const i of sides) for(const j of sides)
    block(i*(w/2-.064),j*(d/2-.064),0,.065,.065,h,walnut);
}

function bed(B,R,w,d,quilt) {
  feet(B,w,d,.35);
  B(0,0,.29,w,d,.14,walnut);
  B(0,0,.43,w-.06,d-.09,.2,linen);
  B(0,-d/2+.04,.38,w,.08,.82,walnut);
  B(0,-d/2+.09,.69,w-.18,.035,.41,oak);
  B(0,d/2-.04,.38,w,.08,.37,walnut);
  for(const i of sides) R(i*(w/2-.05),-d/2+.04,1.2,.056,.09,.03,brass);
  B(0,-d/2+.38,.63,w-.25,.45,.135,cotton);
  B(0,.29,.54,w-.02,d-.8,.16,quilt);
  B(0,-d/2+.8,.70,w-.01,.25,.035,cotton);
  for(const t of [.34,.44]) B(0,d/2-t,.70,w,.042,.012,honey);
}

function press(B,R,w,d,colour) {
  const h=colour===linen?.94:1.98;
  B(0,0,0,w,d,.14,ebony);
  B(0,0,.14,w,d,h-.14,walnut);
  B(0,0,h,w+.06,d+.055,.07,oak);
  const n=Math.max(1,Math.round(w/.61));
  for(let i=0;i<n;i++) {
    const u=(i+.5)*w/n-w/2;
    B(u,d/2,.2,w/n-.041,.04,h-.25,oak);
    B(u,d/2+.025,.31,w/n-.16,.018,h-.47,walnut);
    B(u+(i%2?-1:1)*(w/n*.5-.075),d/2+.04,h*.52,.036,.057,.061,brass);
  }
}

function table(B,R,w,d) {
  feet(B,w,d,.69);
  B(0,0,.60,w-.09,d-.09,.11,walnut);
  B(0,0,.71,w,d,.055,oak);
}
function desk(B,R,w,d) {
  table(B,R,w,d);
  B(0,0,.765,w*.76,d*.7,.009,green);
  B(-.12,0,.775,.28,.24,.015,cotton);
  B(.25,-.09,.775,.091,.091,.085,ebony);
  B(.25,-.09,.86,.078,.078,.02,brass);
}
function basin(B,R,w,d) {
  table(B,R,w,d);
  B(0,0,.765,w,d,.04,linen);
  R(-.18,0,.805,.14,.13,.255,china);
  R(-.18,0,.936,.211,.008,.204,0xacc2c3);
  R(.32,0,.805,.10,.17,.14,china);
  R(.32,0,.975,.14,.105,.067,china);
  R(.32,0,1.08,.067,.064,.081,china);
}
function seat(B,R,w,d,fabric) {
  feet(B,w,d,.41);
  B(0,0,.39,w,d,.09,walnut);
  B(0,0,.48,w-.02,d-.04,.058,fabric);
  B(0,-d/2+.03,.48,w,.065,.49,walnut);
  B(0,-d/2+.071,.57,w-.105,.04,.33,fabric);
}
function tea(B,R,w,d,colour) {
  R(0,0,0,.39,.09,.29,walnut);
  R(0,0,.09,.16,.49,.084,oak);
  R(0,0,.58,.29,.061,.29,walnut);
  R(0,0,.641,.61,.063,.61,oak);
  if(colour===honey) {
    // A little wooden house on the nursery table.
    for(const s of sides) B(.11*s,0,.704,.13,.13,.2,s<0?blue:red);
    B(0,0,.904,.37,.14,.081,honey);
    B(.23,.18,.704,.12,.12,.12,green);
  } else {
    B(0,0,.704,.57,.38,.032,brass);
    for(const s of sides) {
      R(.15*s,0,.736,.107,.019,.117,china);
      R(.15*s,0,.755,.048,.094,.078,cotton);
    }
  }
}
function stove(B,R,w,d,tile) {
  B(0,0,0,w,d,.17,walnut);
  B(0,0,.17,w-.065,d-.065,2.12,tile);
  for(const h of [.17,.91,2.19]) B(0,0,h,w+.023,d+.023,.084,linen);
  for(const h of [.52,1.23,1.56,1.89]) B(0,0,h,w-.042,d-.042,.025,green);
  B(0,d/2-.01,.28,.41,.072,.37,ebony);
  B(0,d/2+.03,.32,.33,.042,.28,walnut);
  B(.105,d/2+.065,.45,.061,.04,.06,brass);
  B(0,0,2.29,w-.15,d-.15,.13,tile);
  R(0,0,2.42,.11,.26,.11,ebony);
  B(0,-.30,2.61,.19,.60,.17,ebony);
}
function rug(B,R,w,d,col) {
  B(0,0,.012,w,d,.012,col);
  B(0,0,.024,w-.16,d-.16,.006,honey);
  B(0,0,.03,w-.25,d-.25,.006,col);
}
function bath(B,R,w,d) {
  feet(B,w,d,.17);
  B(0,0,.17,w,d,.5,green);
  B(0,0,.67,w+.034,d+.034,.067,china);
  B(0,0,.737,w-.2,d-.27,.005,0x90a7a9);
  for(const u of sides) R(u*.14,-.46*d,.737,.039,.14,.04,brass);
}
function closet(B,R,w,d) {
  B(0,0,0,w,d,.46,oak);
  R(0,0,.46,.31,.056,.31,walnut);
  R(0,0,.516,.244,.012,.244,china);
}
function fireplace(B,R,w,d) {
  B(0,0,0,w,d,1.38,0xbda585);
  B(0,d/2,0,1.46,.056,1.09,ebony);
  B(0,0,1.38,w+.16,d+.143,.111,linen);
  B(0,0,.018,w+.12,d+.7,.054,0x746458);
  for(const i of sides) B(.881*i,d/2,.072,.22,.144,1.308,linen);
  for(let i=-4;i<=4;i++) B(.13*i,d/2+.084,.072,.028,.03,.28,0x594a36);
  B(0,d/2+.084,.31,1.18,.047,.039,brass);
  B(0,0,1.50,1.41,.1,1.43,brass);
  B(0,.06,1.58,1.25,.035,1.27,0x9ea9a3);
}

function setting(x,y,nursery=false) {
  place(tea,x,y,1.22,1.22,0,nursery?honey:green);
  for(const i of sides) place(seat,x+1.15*i,y,.56,.62,i<0?3:1,nursery?red:green);
}

for(const s of sides) {
  // Objects given by their lower corner in the positive half-plan.
  function fit(draw,x,y,w,d,turn=0,col) {
    place(draw,x+(turn%2?d:w)/2,s*(y+(turn%2?w:d)/2),w,d,s<0&&turn%2===0?2-turn:turn,col);
  }
  const cloth=s<0?blue:red;
  fit(bed,3.38,15.04,1.60,2.20,0,cloth);
  fit(bed,3.29,22.47,1.58,2.20,0,cloth);
  for(const x of [17.39,18.91]) fit(bed,x,20.84,1.03,2.06,0,x<18?green:cloth);
  for(const [x,y] of [[4.69,11.16],[4.69,12.80],[4.69,21.08],[16.14,23.98]])
    place(stove,x,s*y,.76,.84,x>10?3:1,s<0?0xa3b9aa:0xe3c89c);
  fit(desk,.87,17.34,1.53,.82,2);
  fit(desk,.87,23.82,1.62,.82,2);
  fit(desk,.88,5.91,1.88,.69);
  setting(2.57,s*9.54);
  place(rug,2.57,s*9.54,3.56,2.36,0,cloth,false);
  fit(press,6.04,5.69,3.65,.45);
  fit(press,7.15,16.04,2.14,.39,2);
  fit(press,6.14,24.21,1.05,.53,2);
  fit(press,8.71,24.21,1.11,.53,2);
  fit(basin,7.46,13.50,1.46,.57);
  fit(basin,6.93,23.43,2.03,.51,2);
  fit(press,6.10,20.08,3.24,.52,2);
  fit(press,6.66,16.94,2.07,.37);
  fit(press,13.88,13.63,2.52,.60,2,linen);
  fit(basin,13.80,18.78,1.56,.79,2);
  place(closet,19.37,s*15.91,.94,1.02,1);
  fit(bath,18.78,17.58,1.02,2.16);
  fit(press,15.25,2.74,1.59,.43,1,linen);
  if(s<0) {
    fit(table,18.13,5.93,1.50,.68);
    fit(press,17.38,8.65,2.40,.50,2);
    fit(table,15.99,5.86,.83,.66,1);
    fit(press,13.72,8.65,.77,.46,2);
  } else {
    fit(bed,18.58,5.98,1.11,2.08,0,linen);
    fit(press,17.35,8.45,1.91,.56,2);
    fit(press,13.99,5.86,2.04,.66);
    fit(table,16.00,7.70,1.01,.63,1);
  }
  fit(desk,17.13,24.03,1.5,.63,2);
  fit(press,14.54,23.21,1.37,.53,1,linen);
  setting(12.73,s*23.92,true);
  fit(desk,10.03,1.98,2,.90,1);
}

setting(7.23,-2.37);
place(rug,7.23,-2.37,3.82,2.76,0,red,false);
place(rug,7.45,2.84,3.55,3.02,0,green,false);
place(table,7.45,2.84,2.34,1.12);
for(const x of [6.7,8.14]) for(const y of [2.02,3.74])
  place(seat,x,y,.52,.48,y<3?0:2,red);
place(fireplace,7.62,-4.73,2.16,.54);
place(press,8.185,4.765,3.15,.45,2,linen);

export function buildSeeFurniture() {
  for(const draw of pieces) draw();
  surface(0);
}
