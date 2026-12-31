// XXXVII. Dimensions and footprints in atlas metres, measured from
// the lake wall and the middle of the two loggias.
import {box, ring, surface, quad, tri, tint} from './mesh.js';
import {house, toHill} from './grounds.js';

const walnut=0x623e2c, oak=0x956340, ebony=0x382825, brass=0xd1a257;
const cotton=0xfff4de, linen=0xe3d5ba, china=0xe2eeee, green=0x53746b;
const opal=0xffedbc;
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
    function block(u,v,h,width,depth,height,col,cloth=false) {
      if(cloth) surface(216); else finish(col);
      box(...point(u,v,h),turn%2?width:depth,height,turn%2?depth:width,col,house.angle);
    }
    function round(u,v,h,r,height,top,col,n=10) {
      finish(col);
      ring(...point(u,v,h),r,height,top,col,n);
    }
    draw(block,round,w,d,colour,point);
  });
}

function finish(col) {
  surface(col===opal ? 217 : col===brass ? 18 : col===walnut||col===oak||col===ebony ? 17 : 0);
}

// One local frame for the turned, woven and chased details. The exposed
// faces need no underside where one fabric lies directly on another.
function cushion(P,x,y,z,w,d,h,col) {
  const outline=[[-.4,-.5],[.4,-.5],[.5,-.36],[.5,.36],[.4,.5],[-.4,.5],[-.5,.36],[-.5,-.36]];
  const points=(r,k)=>outline.map(([a,b])=>P(x+w*a*r,y+d*b*r,z+k*h));
  surface(216);
  let last=points(.9,0);
  for(const [r,k,c] of [[1,.45,tint(col,.92)],[.963,.57,tint(col,1.11)],[.81,.93,col]]) {
    const edge=points(r,k);
    for(let i=0;i<8;i++) {
      const j=(i+1)%8;
      quad(last[i],edge[i],edge[j],last[j],c);
      if(k>.9) tri(edge[i],P(x,y,z+h),edge[j],col);
    }
    last=edge;
  }
}
function band(P,x,y,z,w,d,col) {
  quad(P(x-w/2,y-d/2,z),P(x+w/2,y-d/2,z),P(x+w/2,y+d/2,z),P(x-w/2,y+d/2,z),col);
}
function panel(P,x,y,z,w,h,col) {
  quad(P(x-w/2,y,z),P(x+w/2,y,z),P(x+w/2,y,z+h),P(x-w/2,y,z+h),col);
}
function lamp(R,u,v,h) {
  R(u,v,h,.089,.041,.07,brass);
  R(u,v,h+.041,.036,.14,.029,walnut);
  R(u,v,h+.181,.09,.104,.046,green);
  R(u,v,h+.285,.047,.032,.056,brass);
  R(u,v,h+.317,.064,.116,.137,opal);
  R(u,v,h+.433,.137,.114,.046,opal);
  R(u,v,h+.547,.038,.125,.032,china);
}
function handle(P,x,y,z,w,h,col) {
  finish(col);
  const p=(i,r)=>P(x+Math.sin(i*Math.PI/7)*w*r,y,z+Math.cos(i*Math.PI/7)*h*r);
  for(let i=0;i<7;i++) quad(p(i,1),p(i+1,1),p(i+1,.74),p(i,.74),col);
}

function feet(block,w,d,h) {
  for(const i of sides) for(const j of sides)
    block(i*(w/2-.064),j*(d/2-.064),0,.065,.065,h,walnut);
}

function bed(B,R,w,d,quilt,P) {
  feet(B,w,d,.35);
  B(0,0,.29,w,d,.14,walnut);
  B(0,0,.43,w-.06,d-.09,.2,linen,true);
  B(0,-d/2+.04,.38,w,.08,.82,walnut);
  B(0,-d/2+.09,.69,w-.18,.035,.41,oak);
  B(0,d/2-.04,.38,w,.08,.37,walnut);
  for(const i of sides) R(i*(w/2-.05),-d/2+.04,1.2,.056,.09,.03,brass);
  const n=w>1.4?2:1;
  for(let j=0;j<n;j++) cushion(P,(j-(n-1)/2)*w/n,-d/2+.385,.63,w/n-.087,.48,.139,cotton);
  for(const i of sides) {
    B(i*(w/2-.048),d/2-.039,.35,.089,.083,.46,walnut);
    B(i*w*.211,d/2+.005,.457,w*.369,.022,.224,oak);
  }
  B(0,d/2-.04,.75,w,.097,.054,oak);
  B(0,.29,.54,w-.02,d-.8,.16,quilt,true);
  B(0,-d/2+.8,.70,w-.01,.25,.035,cotton,true);
  surface(216);
  for(const t of [.34,.44]) band(P,0,d/2-t,.702,w-.02,.031,honey);
  // Quilted seams and the two loose falls just clear the side rails.
  const back=-d/2+.81,front=d/2-.128;
  for(let k=-3;k<=3;k++) band(P,k*w/8,(back+front)/2,.703,.007,front-back,tint(quilt,.76));
  for(const i of sides) {
    const p=(k,h)=>P(i*(w/2-.009+.025*h+.017*h*(k%2)),back+(front-back)*k/16,.7-h*(.295+.012*(k%2)));
    for(let j=0;j<16;j++)quad(p(j,0),p(j+1,0),p(j+1,1),p(j,1),tint(quilt,j%2?.91:1.03));
  }
}

function press(B,R,w,d,colour,P) {
  const h=colour===linen?.94:1.98;
  B(0,0,0,w,d,.14,ebony);
  B(0,0,.14,w,d,h-.14,walnut);
  B(0,0,h,w+.06,d+.055,.07,oak);
  B(0,d/2,h-.04,w+.036,.05,.038,ebony);
  const n=Math.max(1,Math.round(w/.61));
  for(let i=0;i<n;i++) {
    const u=(i+.5)*w/n-w/2;
    B(u,d/2,.2,w/n-.041,.04,h-.25,oak);
    B(u,d/2+.025,.31,w/n-.16,.018,h-.47,walnut);
    surface(17);
    if(h>1) {
      panel(P,u,d/2+.035,.988,w/n-.149,.074,oak);
      for(const t of [.34,1.09]) panel(P,u,d/2+.036,t,w/n-.22,.57,0x764d34);
    }
    surface(18);
    for(const t of [.26,h-.21]) panel(P,u+(i%2?1:-1)*(w/n*.5-.037),d/2+.024,t,.024,.085,0x92703d);
    B(u+(i%2?-1:1)*(w/n*.5-.075),d/2+.04,h*.52,.036,.057,.061,brass);
  }
}

function table(B,R,w,d) {
  feet(B,w,d,.69);
  B(0,0,.60,w-.09,d-.09,.11,walnut);
  B(0,0,.71,w,d,.055,oak);
}
function desk(B,R,w,d,col,P) {
  table(B,R,w,d);
  B(0,0,.765,w*.76,d*.7,.009,green);
  B(-.12,0,.775,.28,.24,.015,cotton);
  B(.25,-.09,.775,.091,.091,.085,ebony);
  B(.25,-.09,.86,.078,.078,.02,brass);
  surface(0);
  for(let i=0;i<7;i++) band(P,-.123,-.08+.021*i,.791,.19-.016*((i*2)%3),.003,0x655340);
  B(.235,.076,.775,.176,.013,.01,ebony);
  B(.133,.076,.775,.028,.008,.006,brass);
  B(-.454,-.045,.765,.263,.354,.058,red);
  B(-.454,-.045,.819,.268,.351,.009,0x743d32);
  B(-.454,.130,.776,.249,.008,.039,linen);
  lamp(R,w/2-.167,-.084,.765);
}
function basin(B,R,w,d,col,P) {
  table(B,R,w,d);
  B(0,0,.765,w,d,.04,linen);
  R(-.18,0,.805,.14,.13,.255,china);
  R(-.18,0,.936,.211,.008,.204,0xacc2c3);
  R(.32,0,.805,.10,.17,.14,china);
  R(.32,0,.975,.14,.105,.067,china);
  R(.32,0,1.08,.067,.064,.081,china);
  R(-.18,0,.914,.234,.012,.254,blue);
  R(.32,0,1.126,.079,.014,.082,blue);
  handle(P,.414,0,1.006,.105,.111,china);
  B(-.473,d/2+.011,.486,.232,.026,.342,cotton,true);
  for(const t of [.51,.534]) B(-.473,d/2+.026,t,.232,.007,.011,blue);
}
function seat(B,R,w,d,fabric,P) {
  feet(B,w,d,.41);
  B(0,0,.39,w,d,.09,walnut);
  cushion(P,0,.023,.48,w-.016,d-.086,.081,fabric);
  B(0,-d/2+.03,.48,w,.065,.49,walnut);
  B(0,-d/2+.071,.57,w-.105,.04,.33,fabric,true);
  B(0,-d/2+.031,.97,w+.022,.076,.041,oak);
  for(const i of sides) {
    B(i*(w/2-.062),0,.208,.024,d-.114,.039,walnut);
    surface(18);
    for(let j=0;j<5;j++) panel(P,i*(w/2-.069),-d/2+.092,.59+j*.068,.014,.014,brass);
  }
}
function tea(B,R,w,d,colour,P) {
  R(0,0,0,.39,.09,.29,walnut);
  R(0,0,.09,.16,.49,.084,oak);
  R(0,0,.58,.29,.061,.29,walnut);
  R(0,0,.641,.61,.063,.61,oak);
  if(colour===honey) {
    // A little wooden house on the nursery table.
    for(const s of sides) B(.11*s,0,.704,.13,.13,.2,s<0?blue:red);
    B(0,0,.904,.37,.14,.081,honey);
    B(.23,.18,.704,.12,.12,.12,green);
    for(let j=0;j<3;j++) B(-.12+j*.092,.24,.704,.088,.093,.086,[green,oak,red][j]);
    R(-.29,-.228,.704,.062,.183,.062,oak);
    R(-.29,-.228,.887,.079,.118,.006,red);
  } else {
    B(0,0,.704,.57,.38,.032,brass);
    for(const s of sides) {
      R(.15*s,0,.736,.107,.019,.117,china);
      R(.15*s,0,.755,.048,.094,.078,cotton);
      R(.15*s,0,.849,.068,.003,.068,0x794935);
      handle(P,.15*s+.059,0,.803,.052,.036,china);
    }
  }
}
function stove(B,R,w,d,tile,P) {
  B(0,0,0,w,d,.17,walnut);
  B(0,0,.17,w-.065,d-.065,2.12,tile);
  for(const h of [.17,.91,2.19]) B(0,0,h,w+.023,d+.023,.084,linen);
  for(const h of [.52,1.23,1.56,1.89]) B(0,0,h,w-.042,d-.042,.025,green);
  B(0,d/2-.01,.28,.41,.072,.37,ebony);
  B(0,d/2+.03,.32,.33,.042,.28,walnut);
  B(.105,d/2+.065,.45,.061,.04,.06,brass);
  surface(0);
  for(let j=0;j<5;j++) for(let k=-1;k<=1;k++) {
    const h=.628+j*.304;
    panel(P,k*.22,d/2-.031,h,.207,.286,tint(tile,.91+.026*((j+2*k+4)%5)));
    panel(P,k*.22,d/2-.029,h+.024,.174,.235,tile);
  }
  surface(18);
  for(let i=-2;i<=2;i++) panel(P,i*.046,d/2+.053,.353,.016,.059,brass);
  B(0,0,2.29,w-.15,d-.15,.13,tile);
  R(0,0,2.42,.11,.26,.11,ebony);
  B(0,-.30,2.61,.19,.60,.17,ebony);
}
function rug(B,R,w,d,col,P) {
  B(0,0,.012,w,d,.012,col);
  B(0,0,.024,w-.16,d-.16,.006,honey);
  B(0,0,.03,w-.25,d-.25,.006,col);
  surface(216);
  const field=tint(col,.85);
  band(P,0,0,.037,w-.32,d-.32,field);
  for(let k=0;k<3;k++) {
    const a=w*.29-k*.1,b=d*.31-k*.091;
    quad(P(-a,0,.038+.001*k),P(0,-b,.038+.001*k),P(a,0,.038+.001*k),P(0,b,.038+.001*k),[col,honey,col][k]);
  }
  for(const i of sides)for(let j=0;j<18;j++) {
    const x=w*(j-8.5)/19;
    band(P,x,i*(d/2-.102),.032,.055,.021,field);
    band(P,i*(w/2+.029),x*d/w,.013,.062,.032,linen);
  }
}
function bath(B,R,w,d,col,P) {
  feet(B,w,d,.17);
  B(0,0,.17,w,d,.5,green);
  B(0,0,.67,w+.034,d+.034,.067,china);
  B(0,0,.737,w-.2,d-.27,.005,0x90a7a9);
  for(const u of sides) {
    R(u*.14,-.46*d,.737,.039,.14,.04,brass);
    B(u*.14,-.46*d,.874,.125,.034,.02,brass);
    B(u*.14,-.46*d+.072,.815,.031,.149,.032,brass);
  }
  B(-w/2-.022,.37,.318,.04,.49,.434,cotton,true);
  B(-w/2+.1,.37,.744,.28,.49,.031,cotton,true);
  for(const h of [.363,.397]) B(-w/2-.046,.37,h,.012,.49,.012,blue);
}
function closet(B,R,w,d) {
  B(0,0,0,w,d,.46,oak);
  R(0,0,.46,.31,.056,.31,walnut);
  R(0,0,.516,.244,.012,.244,china);
}
function fireplace(B,R,w,d,col,P) {
  B(0,0,0,w,d,1.38,0xbda585);
  B(0,d/2,0,1.46,.056,1.09,ebony);
  B(0,0,1.38,w+.16,d+.143,.111,linen);
  B(0,0,.018,w+.12,d+.7,.054,0x746458);
  for(const i of sides) B(.881*i,d/2,.072,.22,.144,1.308,linen);
  for(let i=-4;i<=4;i++) B(.13*i,d/2+.084,.072,.028,.03,.28,0x594a36);
  B(0,d/2+.084,.31,1.18,.047,.039,brass);
  B(0,0,1.491,1.41,.1,1.43,brass);
  B(0,.06,1.58,1.25,.035,1.27,0x9ea9a3);
  // Enamel dial in a walnut mantel clock, a pair of blue-banded vases.
  B(0,.195,1.492,.387,.179,.054,ebony);
  B(0,.195,1.546,.32,.152,.33,walnut);
  B(0,.195,1.876,.367,.187,.032,oak);
  const dial=(r,a,z)=>P(r*Math.sin(a),.271+z,1.71+r*Math.cos(a));
  for(let i=0;i<24;i++) {
    const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
    surface(18);
    quad(dial(.147,a,.002),dial(.147,b,.002),dial(.136,b,.003),dial(.136,a,.003),brass);
    surface(0);
    tri(dial(.136,a,.003),dial(.136,b,.003),dial(0,0,.003),cotton);
    if(i%2===0) quad(dial(.127,a,.005),dial(.127,a+.052,.005),dial(.109,a+.052,.005),dial(.109,a,.005),ebony);
  }
  for(const a of [-1.4,.8]) tri(dial(a>0?.116:.082,a,.007),dial(.012,a+1.6,.007),dial(.012,a-1.6,.007),ebony);
  for(const s of sides) {
    R(.882*s,.06,1.492,.101,.054,.078,blue);
    R(.882*s,.06,1.546,.078,.169,.135,china);
    R(.882*s,.06,1.715,.135,.137,.052,china);
    R(.882*s,.06,1.852,.052,.051,.077,blue);
    for(let j=0;j<4;j++) panel(P,.881*s+(j-1.5)*.045,d/2+.074,.241,.012,.893,0xbfad8c);
  }
}

function breakfast(B,R,w,d,col,P) {
  table(B,R,w,d);
  surface(216);
  band(P,0,0,.768,w-.065,d-.063,cotton);
  for(const sign of sides) {
    panel(P,0,sign*(d/2+.006),.49,w,.278,cotton);
    panel(P,0,sign*(d/2+.009),.528,w,.014,blue);
  }
  for(const i of sides) for(const j of sides) {
    const u=i*.701,v=j*.31;
    R(u,v,.768,.115,.022,.157,china,14);
    R(u,v,.79,.15,.005,.148,blue,14);
    R(u,v,.795,.14,.004,.14,cotton,14);
    R(u+.171*i,v-.173*j,.768,.071,.01,.083,china);
    R(u+.171*i,v-.173*j,.778,.036,.075,.054,china);
    R(u+.171*i,v-.173*j,.853,.048,.003,.048,0x654632);
    B(u-.203*j,v,.768,.016,.197,.01,0xc0b7a0);
    B(u+.201*j,v,.768,.021,.185,.009,0xc0b7a0);
    B(u-.327*j,v,.768,.124,.233,.012,linen,true);
  }
  R(0,0,.768,.144,.032,.116,blue);
  R(0,0,.80,.116,.131,.15,china);
  R(0,0,.931,.15,.104,.076,china);
  R(0,0,1.035,.076,.045,.082,blue);
  handle(P,.102,0,.942,.117,.089,china);

}

function nightstand(B,R,w,d) {
  table(B,R,w,d);
  B(0,d/2-.013,.592,w-.124,.039,.094,oak);
  B(0,d/2+.014,.622,.047,.028,.042,brass);
  lamp(R,0,-.068,.765);
}
function store(B,R,w,d,linenOnly) {
  table(B,R,w,d);
  if(linenOnly===linen) {
    for(let j=0;j<4;j++) {
      B(.019*(j%2),0,.765+j*.072,.531,.432,.071,j%2?cotton:linen,true);
      B(-.194,0,.765+j*.072,.025,.439,.074,blue);
    }
  } else {
    for(let j=0;j<6;j++) R(-w*.224,0,.765+.023*j,.105,.023,.146,china,12);
    for(const s of sides) {
      const x=w*.21;
      R(x,s*.127,.765,.085,.162,.085,s>0?blue:green);
      R(x,s*.127,.927,.09,.021,.069,brass);
      R(x,s*.127,.948,.024,.019,.025,walnut);
    }
  }
}
function stand(B,R,w,d) {
  R(0,0,.02,.301,.073,.222,walnut);
  R(0,0,.093,.087,.317,.043,oak);
  R(0,0,.41,.043,1.46,.032,walnut);
  R(0,0,1.87,.044,.091,.019,brass);
  for(const s of sides) {
    B(s*.117,0,1.674,.23,.037,.035,walnut);
    R(s*.22,0,1.704,.023,.109,.035,brass);
    B(0,s*.117,1.594,.037,.23,.035,walnut);
    R(0,s*.22,1.624,.023,.109,.035,brass);
  }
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
  fit(nightstand,2.82,15.14,.486,.475);
  fit(nightstand,2.75,22.55,.486,.475);
  fit(seat,1.345,16.70,.54,.54);
  fit(seat,1.379,23.12,.54,.54);
  fit(seat,1.537,6.75,.54,.54,2);
  place(stand,15.3,s*1.614,.604,.604);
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
    fit(store,18.13,5.93,1.50,.68);
    fit(press,17.38,8.65,2.40,.50,2);
    fit(store,15.99,5.86,.83,.66,1);
    fit(press,13.72,8.65,.77,.46,2);
  } else {
    fit(bed,18.58,5.98,1.11,2.08,0,linen);
    fit(press,17.35,8.45,1.91,.56,2);
    fit(press,13.99,5.86,2.04,.66);
    fit(store,16.00,7.70,1.01,.63,1,linen);
  }
  fit(desk,17.13,24.03,1.5,.63,2);
  fit(press,14.54,23.21,1.37,.53,1,linen);
  setting(12.73,s*23.92,true);
  fit(desk,10.03,1.98,2,.90,1);
}

setting(7.23,-2.37);
place(rug,7.23,-2.37,3.82,2.76,0,red,false);
place(rug,7.45,2.84,3.55,3.02,0,green,false);
place(breakfast,7.45,2.84,2.34,1.12);
for(const x of [6.7,8.14]) for(const y of [2.02,3.74])
  place(seat,x,y,.52,.48,y<3?0:2,red);
place(fireplace,7.62,-4.73,2.16,.54);
place(press,8.185,4.765,3.15,.45,2,linen);

export function buildSeeFurniture() {
  for(const draw of pieces) draw();
  surface(0);
}
