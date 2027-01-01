// The south apartment. Keep daily objects in the room's existing mesh.
// Profiles, clock face and paper use planar detail instead of extra solids.
import * as J from './jozefEffects.js';
import {quad,tri} from './mesh.js';

const dark=0x39241b, walnut=0x71442c, gilt=0xc39954, green=0x29483f,
  paper=0xeee3c7, slate=0x485f6a, brass=0x967142, pair=[-1,1];

function ellipse(p,x,z,y,w,h,c,n=24){
  const edge=i=>p(x+w*Math.cos(i*2*Math.PI/n),z,y+h*Math.sin(i*2*Math.PI/n));
  for(let i=0;i<n;i++)tri(p(x,z,y),edge(i),edge(i+1),c);
}

// Gilt drum clock on the 1.56 m marble chimneypiece, clear of its mirror.
function garniture({B,R,p,use}){
  const h=1.56*.72;
  use(69);
  B(0,0,h,.47,.221,.043,gilt);
  B(0,0,h+.043,.42,.19,.076,green);
  B(0,0,h+.119,.395,.2,.023,gilt);
  for(const i of pair){
    R(i*.536,0,h,.076,.036,.067,brass,8);
    R(i*.536,0,h+.036,.058,.074,.032,gilt,8);
    R(i*.536,0,h+.11,.031,.087,.103,green,10);
    R(i*.536,0,h+.197,.103,.081,.066,green,10);
    R(i*.536,0,h+.278,.07,.028,.085,gilt,10);
    R(i*.536,0,h+.306,.082,.035,.014,green,10);
  }
  const y=h+.274,point=(i,r,z)=>p(r*Math.sin(i*Math.PI/6),z,y+r*Math.cos(i*Math.PI/6));
  for(let i=0;i<24;i++)quad(point(i/2,.157,-.08),point(i/2,.157,.08),
    point((i+1)/2,.157,.08),point((i+1)/2,.157,-.08),i%2?brass:gilt);
  for(const z of [-.08,.08])ellipse(p,0,z,y,.157,.157,gilt);
  use(0);
  ellipse(p,0,.082,y,.136,.136,paper);
  for(let i=0;i<12;i++)quad(point(i-.05,.122,.084),point(i+.05,.122,.084),
    point(i+.035,.099,.084),point(i-.035,.099,.084),dark);
  for(const i of [10.17,2])tri(point(i-3,.009,.085),point(i+3,.009,.085),point(i,i===2?.11:.079,.085),dark);
  ellipse(p,0,.087,y,.009,.009,brass,8);
}

// Opposed cut-paper profiles, one with a ribbon at the nape.
function profile({B,p,use},side){
  B(0,0,1.48,.86,.046,1.13,dark);
  use(69);
  ellipse(p,0,.025,2.045,.393,.52,gilt);
  use(0);
  ellipse(p,0,.028,2.045,.364,.489,0xe5d5b7);
  const rows=[[-.35,-.255,.202],[-.21,-.155,.085],[-.14,-.076,.034],
    [-.08,-.123,.052],[-.07,-.14,.14],[-.015,-.15,.13],[.008,-.15,.177],
    [.085,-.166,.141],[.188,-.16,.133],[.254,-.119,.114],[.318,-.048,.033]];
  const at=(x,y)=>p(side*x,.031,2.045+y);
  for(let i=1;i<rows.length;i++){
    const [a,l,r]=rows[i-1],[b,x,y]=rows[i];
    quad(at(l,a),at(r,a),at(y,b),at(x,b),0x272322);
  }
  if(side===1)tri(at(-.12,.02),at(-.216,-.155),at(-.166,-.167),0x272322);
}

function dispatch(f){
  const {B,use}=f;
  use(107);
  B(-.37,0,.8,.609,.389,.171,0x4b2921);
  B(-.37,0,.971,.615,.395,.054,0x603327);
  use(69);
  for(const i of pair) {
    B(-.37+.284*i,0,.8,.036,.399,.227,gilt);
    B(-.37+.081*i,0,1.025,.026,.046,.03,gilt);
  }
  B(-.37,0,1.051,.166,.022,.023,walnut);
  B(-.37,.203,.918,.076,.009,.084,gilt);
  B(-.37,.209,.942,.01,.004,.021,dark);
  J.bound(f,.356,-.022,.8,.421,.344,.074,green);
  J.bound(f,.389,.001,.876,.301,.283,.049,walnut);
}

function secretary(f,w,d){
  const {B,R,use}=f;
  B(0,-.12,0,w,.52,1.39,walnut);
  B(0,-.12,1.39,w+.065,.58,.065,dark);
  for(let i=0;i<3;i++){
    B(0,.148,.07+i*.22,w-.09,.035,.207,0x835138);
    for(const s of pair)B(s*.37,.179,.157+i*.22,.079,.036,.03,gilt);
  }
  B(0,.155,.76,w,.45,.04,walnut);
  B(0,.148,.802,w-.12,.024,.47,dark);
  for(let i=-3;i<=3;i++)B(i*.162,.19,.802,.02,.091,.47,walnut);
  B(0,.19,1.27,w-.1,.12,.035,walnut);
  use(0);
  for(let i=-3;i<3;i++)for(let j=0;j<(i+5)%4;j++)
    B((i+.5)*.162,.179+j*.016,.8,.121,.015,.22+.018*j,paper);
  B(0,.283,.8,w-.1,.189,.004,green);
  B(.05,.281,.804,.247,.158,.003,paper);
  J.penwork(f,-.046,.224,.808,.19,.106,8);
  R(.354,.307,.804,.037,.01,.037,0x8a3426,8);
  R(.354,.307,.814,.014,.08,.024,gilt,8);
  J.bound(f,-.293,-.07,1.455,.33,.311,.068,0x683637);
}

function cardTray(f){
  const {B,use}=f;
  use(69);
  B(0,0,.8,.421,.282,.012,0xb2b5ac);
  for(const i of pair){
    B(.205*i,0,.812,.011,.282,.016,0xd9dad3);
    B(0,.136*i,.812,.399,.01,.016,0xd9dad3);
  }
  use(0);
  for(let i=-1;i<2;i++){
    const z=i*.038;
    B(i*.119,z,.812,.099,.061,.006,paper);
    B(i*.119,z,.818,.061,.003,.001,dark);
    B(i*.119+.025,z+.017,.818,.033,.001,.001,brass);
  }
}

function umbrellas({B,R,use}){
  use(69);
  R(0,0,0,.164,.048,.164,brass,10);
  for(let i=0;i<8;i++)R(Math.cos(i*.7854)*.146,Math.sin(i*.7854)*.146,.048,.009,.499,.009,gilt,5);
  R(0,0,.547,.162,.023,.162,brass,10);
  for(const i of pair){
    const x=i*.069,h=i<0?.895:.97;
    R(x,0,.048,.012,.56,.056,i<0?dark:green,8);
    R(x,0,.608,.056,.039,.048,brass,8);
    R(x,0,.647,.014,h-.647,.014,walnut,6);
    B(x,.033,h,.029,.095,.027,walnut);
    B(x,.073,h-.049,.028,.026,.052,walnut);
  }
}

export function saloon({place,detail,lamp,rug}){
  detail(-11.35,52.39,'S',garniture);
  detail(-6,53.2,'W',dispatch);
  for(const i of pair)detail(-5.113,53.17+i*.59,'W',f=>profile(f,i));
  place(-7.23,58.46,'N',1.37,.82,secretary);
  place(-11.77,54.76,'N',.78,.771,'armchair',slate);
  place(-11.81,55.58,'N',.608,.521,J.table);
  detail(-11.81,55.58,'N',f=>J.bound(f,0,0,.8,.264,.37,.048,green));

  // Local right-hand lamp clears the open notebook, inkstand and dividers.
  detail(-.18,57.5,'W',J.fieldDesk);
  detail(.042,58.14,'W',J.oilLamp);
  detail(-2.82,56.12,'S',J.mountedPlan);
  rug(-2.51,57.5,3.25,1.41,green,false,'wilton');

  lamp(-2.25,54);
  rug(-2.12,54,3.92,1.44,0x7e4037,false,'wilton');
  place(-1.36,52.49,'S',1.47,.608,'sofa',slate);
  place(-3.86,52.39,'S',.35,.35,umbrellas);
  place(-2.36,55.56,'N',1.49,.493,J.table);
  detail(-2.36,55.56,'N',cardTray);
  place(-2.36,55.882,'N',1.123,.057,'mirror');
}
