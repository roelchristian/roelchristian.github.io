import {hearth} from './hearths.js';
// Plate IV. Long dimension along the eaves, angle clockwise from east.
// Reverse the frontage on the south side of the high road. The few
// holdings beyond the edges of the plan continue the ribbon shown on III.
import {roomAt} from './illumination.js';
import {village} from './villagePlan.js';
import {box,ring,quad,tri,randomStream,tint,surface} from './mesh.js';

const sites=[
  [-50,328,12,5.4,.28],[-21,400,15,7,.30],[11,344,13,6,.28],
  [47,341,14,6.5,.38],[69,382,11,5.3,.27],[84,441,14,6,.32+Math.PI],
  [111,314,13,6,.26,'barn'],[114,347,11,5.3,.29],
  // Smith's yard, back court and byre (IX). Forge on the street in civic.js.
  [178,357,16,7,.19],[204,377,12.7,5,1.75,'barn'],[190,304,16,6,.18,'barn'],
  [237,428,14,6,.07],[136,469,13,6,.29+Math.PI],[200,494,15,6.3,.27+Math.PI],
  [161,653,14,7,.32,'barn'],[266,527,17,6.4,.34+Math.PI],
  [264,560,7.3,4.9,.13,'shed'],[326,527,10.2,5.6,.34+Math.PI],
  [299,593,9,4.8,.12,'barn'],[369,585,11,5,.18+Math.PI],
  [404,612,12,6,-.27+Math.PI],[443,597,10,5,.18+Math.PI,'shed'],
  // Two doorways on the walk from the well to the inn.
  [486,506,11.7,5.3,.33,'shop'],[517,515,11.6,5.1,.32,'shop'],
  [565,410,11.6,6,-.13],[688,528,14,7,.47,'apothecary'],[715,486,9,4.5,.19,'shed'],
  [760,466,16,8,-.25],[796,502,16.4,9.5,0,'brick'],[827,406,11.5,7,-.12+Math.PI],
  [878,470,18,8,.07+Math.PI],[901,589,15,8,.13+Math.PI],[923,550,12,7,-.15],
  // Crofts on the bank beyond the park bridge.
  [479,640,14,8,.24],[629,661,15,7,.49],[613,756,21,8,.21+Math.PI,'barn'],
  [785,770,12,5.8,.61+Math.PI],[738,803,8,4,.35,'shed'],[862,807,11,5,.56+Math.PI],
  [833,723,11,6,.62],[899,773,14,7,.53],[910,739,15,6.7,.50],
  [918,708,11,5.5,.30],[927,778,6.3,4.5,-.12,'shed'],
  [961,815,13,6.2,.46],[993,833,15,6.7,.49],[1021,851,11,5.4,.54],
  [962,883,15,6.1,.53+Math.PI],[1002,904,17,7,.56+Math.PI]
];
export const houseLots=sites.map(([u,v,w,d,r])=>[...village(u,v),w,d,r-Math.PI/2]);

const wells=[[166,385],[871,737],[782,476]];
for(const p of wells) houseLots.push([...village(...p),1.66,1.66,0]);

const fences=[
  [[125,410],[153,280],[174,283],[206,297],[234,318],[208,435],[182,428]],
  [[172,461],[159,575],[205,596],[239,478],[263,483]],[[284,488],[296,490],[281,611],[209,597]],
  [[302,491],[289,551],[322,561]],[[337,540],[339,564],[320,631],[280,612]],
  [[354,575],[358,566]],[[362,557],[363,550],[409,568],[393,594]],
  [[417,561],[467,578],[467,595]],[[722,516],[700,488]],
  [[750,502],[752,483]],[[764,441],[800,418],[805,428]],
  [[824,477],[821,527],[872,535]],[[853,451],[899,454],[910,488]],
  [[920,566],[953,556],[958,515]],
  [[460,634],[454,656],[491,673]],[[602,658],[588,679],[622,695]],
  [[790,682],[854,684],[872,704]],[[884,780],[941,806],[970,675],[925,676]],
  [[710,820],[735,762],[746,770]],[[772,806],[793,822],[812,785]],
  [[830,779],[797,845]],[[974,830],[987,802],[1035,822]],
  [[63,409],[51,455],[105,475]],[[80,400],[111,409],[123,368]]
];
export const houseFences=fences.flatMap(line=>line.slice(1).map(([u,v],i)=>
  [...village(...line[i]),...village(u,v)]));
export const housePaths=[
  [[175,437],[180,414],[173,390],[177,366]],
  [[182,407],[212,405],[217,355],[216,328],[193,315]],
  [[235,452],[236,438]],[[202,445],[194,484]],
  [[282,463],[266,497],[269,515]],[[348,562],[362,563],[368,576]],
  [[537,538],[552,443],[566,419]],[[743,510],[761,513],[794,517]],
  [[741,518],[730,549],[695,588]],[[858,556],[886,566],[902,578]],
  [[738,519],[772,524],[777,487],[764,477]],
  [[841,770],[849,742],[835,736]],[[878,768],[871,779],[893,787]],
  [[887,729],[894,747]],[[895,716],[914,717]],
  [[784,724],[780,747],[790,760]],[[847,775],[861,797]]
].map(line=>[line.map(p=>village(...p)),1.65]);

const brown=0x624232,planks=0x946743,linen=0xf0e2c2,slate=0x665951;
function cottage([x,z,w,d,a],kind,terrain,rng) {
  const apothecary=kind==='apothecary',brick=kind==='brick'||apothecary,shed=kind==='shed'||kind==='barn';
  const co=Math.cos(a),si=Math.sin(a);
  const base=terrain(x,z);
  const p=(u,h,v)=>[x+u*co-v*si,base+h,z+u*si+v*co];
  const block=(u,h,v,l,b,f,col)=>box(...p(u,h,v),l,b,f,col,a);
  const h=apothecary?5.84:brick?3.64:shed?2.62:w>=15?2.87:2.63;
  const walls=apothecary?0xeadcb7:brick?0xcf9372:shed?tint(planks,.8+.32*rng()):
    [0xeae0c8,0xdacaa8,0xead6a8,0xb88d64,0xd8d4bb][Math.floor(rng()*5)];
  const shutters=[0x65724e,0x446563,0x795840,0x515f4b,0x566e7b][Math.floor(rng()*5)];
  block(0,-1.4,0,w+.16,1.63,d+.15,0x948670);
  block(0,.22,0,w,h-.22,d,walls);
  block(0,h-.13,0,w+.92,.14,d+.92,brown);
  const wall=(u,H,width,height,offset,color,side=1)=>{
    const v=side*(d/2+offset);
    quad(p(u-width/2,H,v),p(u+width/2,H,v),p(u+width/2,H+height,v),p(u-width/2,H+height,v),color);
  };
  // Narrow painted panes and the occasional closed shutter.
  function window(u,s,trim) {
    const W=brick?1.34:1.04,H=brick?1.88:1.22,low=brick?.99:.86;
    wall(u,low-.08,W+.24,H+.18,.042,brown,s);
    wall(u,low-.045,W+.13,H+.11,.055,linen,s);
    // Openings on the same side of a cottage door share a room.
    surface(2,roomAt(p(Math.sign(u),low,0)));
    wall(u,low,W,H,.067,0x51696a,s);
    surface(0);
    wall(u,low,.046,H,.079,linen,s);
    for(const j of [1,2]) wall(u,low+H*j/3,W,.04,.081,linen,s);
    if(trim) {
      block(u,low-.12,s*(d/2+.105),W+.39,.085,.22,linen);
      const shut=rng()<.11;
      for(const side of [-1,1]) {
        const U=u+side*(shut?W*.26:W*.75+.12);
        wall(U,low,W*.49,H,.10,shutters,s);
        for(const t of [.11,.84]) wall(U,low+t*H,W*.49,.073,.115,tint(shutters,1.24),s);
      }
    }
  }
  if(!shed) {
    for(const s of [-1,1]) {
      block(s*(w/2-.2),.23,0,.42,h-.23,d+.07,brick?linen:0xb8a384);
      for(let i=.45;i<h-.12;i+=.27) wall(s*(w/2-.2),i,.46,.032,.048,0x8b7555);
      window(s*w*.215,1,true);
      if(w>=13.8) window(s*w*.389,1,true);
      window(s*w*.27,-1,false);
    }
    const dh=brick?2.33:1.99;
    wall(0,.19,1.44,dh+.16,.059,brown);
    wall(0,.21,1.29,dh+.07,.078,linen);
    wall(0,.21,1.15,dh,.094,brown);
    for(const s of [-1,1]) for(const j of [0,1])
      wall(.262*s,.31+j*.81,.46,.71,.11,tint(planks,1.03));
    wall(0,1.98,.94,brick?.42:.15,.105,brick?0x3e5355:planks);
    block(0,-.39,d/2+.28,1.69,.6,.61,0xb8a385);
  } else {
    for(let u=-w/2+.14;u<w/2;u+=.31) wall(u,.22,.036,h-.22,.017,brown);
    const gate=Math.min(3.46,w*.48);
    block(0,.18,d/2+.04,gate,2.22,.13,0x553e2e);
    for(let i=0;i<12;i++) wall(gate*((i+.5)/12-.5),.21,gate/12-.024,2.11,.12,tint(planks,.7+.35*rng()));
    for(const s of [-1,1]) {
      const v=d/2+.148,U=gate*s*.48;
      quad(p(0,.27,v),p(U,2.10,v),p(U,2.28,v),p(0,.45,v),0xc0996b);
    }
  }
  if(apothecary || kind==='shop') {
    const colour=apothecary?0x34594c:shutters;
    const lintel=apothecary?2.94:2.28;
    block(0,lintel,d/2+.14,apothecary?5:2.91,.29,.24,colour);
    if(apothecary) {
      for(const u of [-4.8,-1.62,1.62,4.8]) {
        wall(u,3.8,1.29,1.56,.07,linen);
        wall(u,3.9,1.11,1.36,.09,0x617579);
        wall(u,3.9,.07,1.36,.11,linen);
        wall(u,4.68,1.11,.06,.12,linen);
      }
      block(0,3.39,0,w+.21,.15,d+.31,linen);
      block(-4.4,3.15,d/2+.92,.08,.10,2,brown);
      block(-4.4,2.03,d/2+1.52,.12,1.17,.93,colour);
      for(const side of [-1,1]) {
        // Mortar and pestle on the projecting shop board.
        const at=(v,y)=>p(-4.4+side*.075,y,d/2+1.52+v);
        quad(at(-.34,2.55),at(.34,2.55),at(.17,2.28),at(-.17,2.28),0xf2cc79);
        quad(at(-.21,2.8),at(-.13,2.86),at(.11,2.55),at(0,2.55),0xf2cc79);
      }
    } else {
      for(const s of [-1,1]) block(s*2.5,.73,d/2+.36,1.63,.11,.72,planks);
    }
  }
  // Steep hipped rye thatch, broken into bundles on the two principal
  // faces. The tiled brick house has shallower pitches and two stacks.
  const tiled=brick || kind==='shed',rise=tiled?d*.377:d*.537;
  const eave=w/2+.67,depth=d/2+.65,ridge=Math.max(.6,eave-depth*.88);
  surface(68);
  const roof=tiled?(brick?0x96523b:slate):tint(0xae874d,.78+.36*rng());
  for(const s of [-1,1]) {
    const edge=(f,t)=>p(f*(eave+(ridge-eave)*t),h+rise*t,s*depth*(1-t));
    if(tiled) {
      for(let i=0;i<13;i++) quad(edge(-1,i/13),edge(1,i/13),edge(1,(i+1)/13),
        edge(-1,(i+1)/13),tint(roof,.89+.19*rng()));
    } else {
      const n=Math.ceil(w*2.95);
      for(let j=0;j<n;j++) {
        const a=j*2/n-1,b=(j+1)*2/n-1;
        quad(edge(a,0),edge(b,0),edge(b,1),edge(a,1),tint(roof,.87+.25*rng()));
      }
    }
    tri(p(s*eave,h,-depth),p(s*eave,h,depth),p(s*ridge,h+rise,0),tint(roof,.87));
  }
  block(0,h+rise-.11,0,ridge*2+.19,.18,.25,tint(roof,.78));
  surface(0);
  if(!shed) for(const side of brick?[-1,1]:[1]) {
    const u=side*ridge*.61;
    block(u,h+rise-.84,-.43,.59,1.43,.59,0xc19b79);
    block(u,h+rise+.53,-.43,.74,.14,.74,0x835440);
    block(u,h+rise+.67,-.43,.48,.015,.48,0x46322c);
    if(side===1) hearth(p(u,h+rise+.685,-.43));
  }
}

// Paling between back gardens, with low rails following the bank.
function fence([x,z,u,v],terrain) {
  const a=Math.atan2(v-z,u-x),L=Math.hypot(u-x,v-z),n=Math.ceil(L/2.6);
  const at=(t,h)=>{
    const i=x+t*(u-x),j=z+t*(v-z);
    return [i,terrain(i,j)+h,j];
  };
  for(let i=0;i<=n;i++) {
    box(...at(i/n,-.25),.12,1.39,.13,brown,a);
    if(i===n) break;
    for(const h of [.28,.77]) quad(at(i/n,h),at(i/n,h+.13),at((i+1)/n,h+.13),at((i+1)/n,h),planks);
    for(let k=0;k<4;k++) {
      const t=(i+(k+.5)/4)/n,dt=.078/L;
      const top=1+.043*Math.sin(137*t);
      quad(at(t-dt,.1),at(t+dt,.1),at(t+dt,top),at(t-dt,top),0xb08a5d);
      tri(at(t-dt,top),at(t+dt,top),at(t,top+.094),0xb08a5d);
    }
  }
}

export function buildHouses(tree,terrain) {
  const rng=randomStream(1894);
  sites.forEach((site,i)=>cottage(houseLots[i],site[5],terrain,rng));
  for(const line of houseFences) fence(line,terrain);
  // Long rows of beans between the byres and the river.
  for(const [u,v,count,len] of [[146,317,4,9],[218,547,4,14],[289,569,2,8],
    [345,608,3,12],[700,817,4,12],[819,817,2,12],[835,481,5,15],[940,701,2,19],
    [479,661,3,8],[607,675,3,8],[82,337,3,11]]) {
    for(let i=0;i<count;i++) {
      const [x,z]=village(u+9*i,v);
      for(let t=0;t<len;t+=2) {
        const y=terrain(x+t,z);
        box(x+t,y-.21,z,1.98,.32,3.45,0x8c6641);
        for(const s of [-1,0,1]) box(x+t,y+.07,z+s,1.92,.22+rng()*.24,.73,tint(0x617731,.84+rng()*.36));
      }
    }
  }
  for(const [u,v] of [[132,363],[224,347],[226,529],[303,557],[323,584],[380,639],[421,581],
    [474,581],[506,562],[586,415],[661,420],[683,436],[687,453],[710,473],[731,389],
    [849,493],[908,491],[866,587],[888,634],[875,689],[805,786],[797,802],[771,797],
    [849,754],[952,690],[944,744],[139,548],[183,566],[57,477],[902,405],[914,412]])
    tree(...village(u,v),5+rng()*5,false,0x657c3c);
  for(const [u,v,rows,cols] of [[671,172,7,6],[10,273,4,6],[972,684,5,5]]) {
    for(let i=0;i<rows;i++) for(let j=0;j<cols;j++)
      tree(...village(u+14*j+rng(),v+15*i+rng()),4.6+rng()*2,false,tint(0x66813e,.83+rng()*.3));
  }
  for(const pt of wells) {
    const [x,z]=village(...pt),y=terrain(x,z);
    ring(x,y-.28,z,.81,1.12,.81,0x95826b,9);
    ring(x,y+.84,z,.94,.15,.94,0xc3af90,9);
    ring(x,y+.99,z,.64,.01,.64,0x393d32,9);
    for(const s of [-1,1]) box(x+s*.83,y,z,.11,2.15,.13,brown);
    box(x,y+2.14,z,2,.14,.17,planks);
    box(x,y+.99,z,.035,1.18,.035,brown);
  }
}
