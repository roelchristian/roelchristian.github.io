import {openShell} from './serviceLeaves.js';
import {casement,shutterStraps,thresholdTrim,villageRoof} from './exteriorDetail.js';
import {inscription} from './lettering.js';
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
  [487,501,11.7,5.3,.33,'shop'],[518,512,11.6,5.1,.32,'shop'],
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
  [[552,442],[560,433],[566,419]],[[743,510],[761,513],[794,517]],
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
  // A fieldstone footing, capped by a projecting drip and an oak sill.
  // Its height above the lane varies with the fall of the plot.
  const fleck=.95+.07*Math.sin(x*.371-z*.53);
  surface(51);
  block(0,-1.4,0,w+.16,1.59,d+.15,tint(0x998f7d,fleck));
  block(0,.188,0,w+.19,.046,d+.18,tint(0xb4a68e,fleck));
  if(!apothecary && (brick || shed || walls===0xb88d64)) surface(brick?55:52);
  else surface(50,Math.max(0,Math.min(127,Math.round((base+.22+12)*2))));
  block(0,.22,0,w,h-.22,d,walls);
  surface(52);
  if(!brick) block(0,.23,0,w+.074,.095,d+.071,0x694934);
  block(0,h-.13,0,w+.92,.14,d+.92,brown);
  surface(0);
  const wall=(u,H,width,height,offset,color,side=1)=>{
    const v=side*(d/2+offset);
    quad(p(u-width/2,H,v),p(u+width/2,H,v),p(u+width/2,H+height,v),p(u-width/2,H+height,v),color);
  };
  // Project the same casement on a long wall or a short return. The reveal
  // runs back from the painted frame to the glass, with the bars in between.
  const iron=0x403b33,shop=kind==='shop',wide=w>=13.8;
  const detail=randomStream(Math.round(731*x+113*z));
  const frame=brick?linen:[linen,0xddd1ae,0xc9c3a2][Math.floor(detail()*3)];
  const low=brick?.99:.86;
  function window(u,s,trim,end=false,upper=false) {
    const W=end?.83:upper?1.11:brick?Math.min(1.34,.087*w-.12):1.04;
    const H=upper?1.36:end?1.06:brick?1.88:shop?1.13:1.22;
    const y=upper?3.9:low+(shop?.1:0)+(end?.16:0);
    const at=(i,j,r)=>end?p(s*(w/2+r),y+j,u+i):p(u+i,y+j,s*(d/2+r));
    casement(at,W,H,frame);
    const face=(i,j,l,b,r,col)=>quad(at(i-l/2,j,r),at(i+l/2,j,r),
      at(i+l/2,j+b,r),at(i-l/2,j+b,r),col);
    const ledge=(j,l,b,r,col)=>end?block(s*(w/2+r/2),y+j,u,r,b,l,col)
      :block(u,y+j,s*(d/2+r/2),l,b,r,col);
    surface(52);
    face(0,-.09,W+.22,H+.19,.025,brown);
    face(0,-.063,W+.153,H+.143,.049,frame);
    // All ground-floor openings on either side of the passage share a room.
    surface(56,upper?0:roomAt(p(end?s:Math.sign(u),low,0)));
    face(0,0,W,H,.063,upper?0x617579:0x496064);
    if(trim && !shop && detail()<.48) {
      surface(0);
      const cloth=detail()<.5?0xc6b696:0xb8b5a4;
      for(const side of [-1,1]) {
        const i=side*W/2;
        quad(at(i,0,.071),at(i*.79,0,.071),at(i*.9,H*.36,.071),at(i,H*.36,.071),cloth);
        quad(at(i,H*.36,.071),at(i*.9,H*.36,.071),at(i*.56,H,.071),at(i,H,.071),cloth);
      }
    }
    surface(52);
    face(0,0,.05,H,.082,frame);
    for(let i=1;i<(end?2:3);i++) face(0,H*i/(end?2:3)-.018,W,.036,.088,frame);
    if(trim) {
      for(const side of [-1,1]) {
        const i=side*W/2;
        face(i+side*.038,-.062,.076,H+.14,.103,frame);
        quad(at(i,0,.062),at(i,H,.062),at(i,H,.103),at(i,0,.103),tint(frame,.78));
      }
      ledge(H+.064,W+.36,.077,.165,brick?linen:tint(frame,.87));
      const state=rng();
      for(const side of [-1,1]) {
        const shut=state<.095 || (state<.155 && side===-1);
        const i=side*(shut?W*.254:W*.75+.099),r=shut?.139:.095;
        const edge=i-side*(shut?-1:1)*W*.245;
        shutterStraps((a,b,t)=>at(i+a,b,r+t),W*.49,H);
        face(i,0,W*.49,H,r,shutters);
        face(i,.006,.014,H-.012,r+.008,tint(shutters,.63));
        for(const k of [edge,2*i-edge])
          quad(at(k,0,.022),at(k,H,.022),at(k,H,r),at(k,0,r),tint(shutters,.7));
        for(const j of [.13,.82]) {
          face(i,j*H,W*.49,.078,r+.014,tint(shutters,1.19));
          face(edge+(i-edge)*.72,j*H+.022,W*.17,.033,r+.023,iron);
        }
      }
    }
    if(brick) surface(51);
    ledge(-.125,W+.32,.085,trim?.22:.153,brick?linen:tint(frame,.8));
    surface(0);
  }
  if(!shed) {
    for(const s of [-1,1]) {
      surface(brick?51:52);
      for(const side of [-1,1]) block(s*(w/2-.19),.23,side*(d/2-.16),.42,h-.23,.39,brick?linen:0xb8a384);
      if(brick) for(let i=.45;i<h-.12;i+=.32) wall(s*(w/2-.2),i,.43,.025,.048,0xb6a88b);
      else for(const side of [-1,1]) wall(s*(w/2-.2),.24,.28,h-.38,.053,0xa58760,side);
      window(s*w*(wide?.204:.226),1,true);
      if(wide) window(s*w*.38,1,true);
      window(s*w*.27,-1,false);
      window((detail()-.5)*d*.27,s,false,true);
    }
    const dh=brick?2.33:shop?1.9:1.99,panel=brick||shop||detail()<.48;
    const door=brick?shutters:detail()<.5?0x765039:tint(planks,.86);
    surface(52);
    thresholdTrim((i,j,t)=>p(i,.21+j,d/2+t),1.16,dh,.11,door);
    wall(0,.19,1.48,dh+.145,.041,brown);
    wall(0,.21,1.36,dh+.085,.053,frame);
    wall(0,.21,1.16,dh,.074,tint(door,.65));
    if(panel) {
      const leaf=brick?1.93:dh;
      wall(0,.22,1.11,leaf-.025,.086,door);
      for(const s of [-1,1]) for(const j of [0,1]) {
        const y=.31+j*leaf*.434,b=leaf*(j?.46:.37);
        wall(.25*s,y,.427,b,.097,tint(door,.68));
        wall(.25*s,y+.032,.37,b-.064,.108,tint(door,1.14));
      }
      if(brick) {
        wall(0,2.16,1.12,.34,.085,0x405758);
        for(const s of [-1,1]) wall(.18*s,2.16,.033,.34,.101,frame);
      }
    } else {
      for(let i=-3;i<=3;i++) wall(i*.161,.22,.152,dh-.025,.086,tint(door,.92+.17*detail()));
      for(const j of [.48,1.83]) wall(-.34,j,.44,.06,.098,iron);
    }
    for(const s of [-1,1]) block(s*.64,.21,d/2+.08,.115,dh+.05,.16,frame);
    block(0,dh+.21,d/2+.088,1.51,.111,.18,brick?linen:brown);
    surface(0);
    wall(.445,1.04,.072,.212,.12,iron);
    block(.376,1.172,d/2+.151,.195,.032,.076,iron);
    surface(51);
    block(0,-.39,d/2+.28,1.69,.6,.61,0xb8a385);
    surface(0);
  } else {
    surface(52);
    const gate=Math.min(3.46,w*.48);
    thresholdTrim((i,j,t)=>p(i,.18+j,d/2+t),gate,2.22,.174,planks,true);
    for(let u=-w/2+.14;u<w/2;u+=.31) if(Math.abs(u)>gate/2)
      wall(u,.22,.031,h-.35,.017,brown);
    block(0,.18,d/2+.04,gate,2.22,.13,0x553e2e);
    block(0,2.33,d/2+.083,gate+.37,.122,.2,brown);
    for(let i=0;i<12;i++) wall(gate*((i+.5)/12-.5),.21,gate/12-.024,2.11,.12,tint(planks,.7+.35*rng()));
    for(const s of [-1,1]) {
      const v=d/2+.148,U=gate*s*.48;
      block(s*(gate/2+.065),.18,d/2+.079,.13,2.15,.161,brown);
      quad(p(0,2.10,v),p(U,.27,v),p(U,.45,v),p(0,2.28,v),0xb78e60);
      for(const j of [.29,2.11]) {
        wall(s*gate*.25,j,gate*.49,.115,.158,0xaf8052);
        wall(s*(gate/2-.219),j+.028,.56,.058,.17,iron);
      }
      // Slatted air vents in the byre ends.
      const vent=(v,y)=>p(s*(w/2+.035),y,v);
      quad(vent(-.56,1.56),vent(.56,1.56),vent(.56,2.13),vent(-.56,2.13),0x352a24);
      for(let j=1.57;j<2.14;j+=.13) quad(vent(-.56,j),vent(.56,j),
        p(s*(w/2+.109),j-.065,.56),p(s*(w/2+.109),j-.065,-.56),planks);
    }
    wall(0,1.14,.45,.078,.176,iron);
    surface(0);
  }
  if(apothecary || shop) {
    const colour=apothecary?0x34594c:shutters;
    const lintel=apothecary?2.94:2.117,L=apothecary?3.75:2.91,B=apothecary?.29:.178;
    surface(52);
    block(0,lintel,d/2+.14,L,B,.24,colour);
    const gilt=apothecary?0xf2cc79:0xdac59e;
    for(const i of [-1,1]) {
      wall(0,lintel+B*.46+i*(B/2-.028),L-.1,.015,.271,gilt);
      const y=lintel+B/2,u=i*(L/2-.17),v=d/2+.277;
      quad(p(u-.076,y,v),p(u,y-.05,v),p(u+.076,y,v),p(u,y+.05,v),gilt);
    }
    surface(0);
    inscription(apothecary?'APTEKA DWORSKA':'SKLEP',(u,y)=>
      p(u*(apothecary?.028:.024),lintel+B*.48+(y-4.5)*(apothecary?.016:.011),d/2+.279),gilt);
    if(apothecary) {
      for(const u of [-4.8,-1.62,1.62,4.8]) window(u,1,false,false,true);
      surface(51);
      block(0,3.39,0,w+.21,.15,d+.31,linen);
      surface(52);
      block(-4.4,3.15,d/2+.92,.08,.10,2,brown);
      block(-4.4,2.03,d/2+1.52,.12,1.08,.93,colour);
      for(const j of [2.01,3.075]) block(-4.4,j,d/2+1.52,.148,.077,1.01,gilt);
      for(const side of [-1,1]) {
        // Mortar and pestle on the projecting shop board.
        const at=(v,y)=>p(-4.4+side*.075,y,d/2+1.52+v);
        quad(at(-.34,2.55),at(.34,2.55),at(.17,2.28),at(-.17,2.28),gilt);
        quad(at(-.21,2.8),at(-.13,2.86),at(.11,2.55),at(0,2.55),gilt);
        quad(at(-.21,2.22),at(.21,2.22),at(.17,2.28),at(-.17,2.28),gilt);
      }
    } else {
      for(const s of [-1,1]) {
        const u=s*2.5;
        block(u,.705,d/2+.46,1.63,.093,.68,planks);
        for(const i of [-1,1]) {
          block(u+i*.65,-.18,d/2+.725,.081,.885,.081,brown);
          block(u+i*.65,-.18,d/2+.19,.081,.885,.081,brown);
          block(u+i*.364,.8,d/2+.51,.65,.177,.42,0xad7e50);
          wall(u+i*.364,.847,.649,.024,.735,brown);
          wall(u+i*.364,.906,.14,.03,.737,0x573d31);
        }
      }
    }
    surface(0);
  }
  // Steep hipped rye thatch. The tiled sheds and brick houses have
  // shallower pitches, with a second stack on the brick houses.
  const tiled=brick || kind==='shed',rise=tiled?d*.377:d*.537;
  const eave=w/2+.67,depth=d/2+.65,ridge=Math.max(.6,eave-depth*.88);
  const roof=tiled?(brick?0x96523b:slate):tint(0x937c58,.79+.34*rng());
  // Retain one draw per old bundle or tile row so the next cottage,
  // gardens and trees keep their original colours and positions.
  const grain=Array.from({length:2*(tiled?13:Math.ceil(w*2.95))},rng);
  const corners=[[-1,-1],[-1,1],[1,1],[1,-1]];
  const row=(t,lip=0,lift=0)=>corners.map(([i,j])=>
    p(i*(eave+(ridge-eave)*t+lip),h+rise*t+lift,j*(depth*(1-t)+lip)));
  function join(lower,upper,colour,peak=false) {
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      if(peak && i%2===0) tri(lower[i],lower[j],upper[i],colour);
      else quad(lower[i],lower[j],upper[j],upper[i],colour);
    }
  }
  // A dark timber soffit behind the exposed cut ends. Vary the fall of
  // the lower edge in short sections, keeping the hip corners closed.
  const thickness=tiled?.114:.235+.075*grain[0];
  villageRoof(p,eave*2,depth*2,h,rise,ridge,thickness,!tiled,roof);
  const cut=row(0,0,-thickness),soffit=row(0,-.73,-thickness+.077);
  let lower=row(0);
  for(let i=0,k=0;i<4;i++) {
    const j=(i+1)%4,n=tiled?1:Math.ceil((i%2?eave:depth)*1.34);
    const along=(edge,t)=>edge[i].map((v,m)=>v+t*(edge[j][m]-v));
    let bottom=cut[i],top=lower[i],inside=soffit[i];
    for(let q=1;q<=n;q++,k++) {
      const r=grain[k],nextTop=along(lower,q/n),nextInside=along(soffit,q/n);
      const nextBottom=along(cut,q/n);
      if(q<n) nextBottom[1]+=(r-.5)*.115;
      surface(52);
      quad(inside,nextInside,nextBottom,bottom,0x543825);
      surface(tiled?54:53);
      quad(bottom,nextBottom,nextTop,top,tint(roof,.58+.19*r));
      bottom=nextBottom;top=nextTop;inside=nextInside;
    }
  }
  // Each course projects slightly over the one below it. Carry the
  // overlap round all four hips, leaving fine stems and joints to texture.
  const courses=tiled?13:Math.round(depth*1.48);
  for(let i=1;i<=courses;i++) {
    const t=i/courses,last=i===courses;
    const edge=row(t);
    join(lower,edge,tint(roof,.935+.115*grain[i]),last);
    if(last) break;
    const lip=tiled?.017:.007+.012*grain[i+courses];
    lower=row(t,lip,lip*.52);
    join(edge,lower,tint(roof,tiled?.74:.88));
  }
  // A rounded, bound ridge projects beyond the ends of the hip.
  const crown=h+rise,radius=tiled?.125:.216+.054*grain[1];
  const cap=(s,v,y)=>p(s*(ridge+radius*.76),crown+y*radius,v*radius);
  const section=[[-1,-1],[-.69,.24],[0,.51],[.69,.24],[1,-1]];
  for(let i=1;i<section.length;i++) {
    const a=section[i-1],b=section[i];
    quad(cap(-1,...a),cap(1,...a),cap(1,...b),cap(-1,...b),tint(roof,tiled?1.09:.88));
    for(const s of [-1,1]) tri(cap(s,...a),cap(s,...b),cap(s,0,-1),tint(roof,.69));
  }
  if(tiled) {
    // Cover tiles run down the four seams to the corners.
    for(const [i,j] of corners) {
      const hip=(t,v)=>p(i*(eave+(ridge-eave)*t+v),h+rise*t+.09-1.4*Math.abs(v),
        j*(depth*(1-t)-v));
      for(const v of [-.088,.088])
        quad(hip(0,0),hip(1,0),hip(1,v),hip(0,v),tint(roof,1.1));
      tri(hip(0,0),hip(0,.088),hip(0,-.088),tint(roof,.68));
    }
  } else {
    surface(52);
    const ties=Math.ceil(ridge*1.36);
    for(let i=0;i<ties;i++) for(const s of [-1,1]) {
      const u=ridge*((i+.5)*2/ties-1);
      const tie=(du,v,y)=>p(u+du+s*v*.135,crown+y*radius,s*v*radius);
      const l=tie(-.024,.76,.31),r=tie(.024,.76,.31);
      quad(tie(-.024,0,.58),tie(.024,0,.58),r,l,0x705034);
      quad(l,r,tie(.024,1.48,-1.42),tie(-.024,1.48,-1.42),0x705034);
    }
  }
  if(!shed) for(const side of brick?[-1,1]:[1]) {
    // Corbelled courses and a recessed soot-black throat. The smoke
    // originates at the centre of the opening in the coping.
    const u=side*ridge*.61;
    const stack=(level,r)=>corners.map(([i,j])=>p(u+i*r,crown+level,j*r-.43));
    surface(55);
    const body=stack(.405,.288),rim=stack(.49,.345),top=stack(.595,.379);
    join(stack(-.84,.305),body,tint(0xb37656,.91+.2*grain[2]));
    join(body,rim,0x905741);
    join(rim,stack(.595,.345),0xac6b50);
    surface(0);
    join(stack(.595,.345),top,0x613c31);
    const coping=stack(.685,.379),mouth=stack(.685,.193),flue=stack(.492,.193);
    join(top,coping,0x734a39);
    join(coping,mouth,0x936b50);
    join(mouth,flue,0x422c24);
    quad(...flue,0x211a16);
    if(side===1) hearth(p(u,crown+.685,-.43));
  }
  surface(0);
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
  sites.forEach((site,i)=>{
    const build=()=>cottage(houseLots[i],site[5],terrain,rng);
    if(site[5]==='apothecary') openShell('apothecary',terrain,build);
    else build();
  });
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
        surface(90);
        for(const s of [-1,0,1]) box(x+t,y+.07,z+s,1.92,.22+rng()*.24,.73,tint(0x617731,.84+rng()*.36));
        surface(0);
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
      tree(...village(u+14*j+1.2*i+4*rng()-2,v+15*i-.8*j+4*rng()-2),4.2+rng()*3.4,false,tint(0x66813e,.83+rng()*.3));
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
