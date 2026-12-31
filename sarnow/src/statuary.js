// Painted wood, in the two side niches and on brackets beside the high altar.
import {quad,tri,ring,surface,TAU,tint,randomStream} from './mesh.js';
import {candle,gold,bronze,green,ivory,walnut,ebony} from './fittings.js';

// Sections through each carving, from crown to feet. Height in the texture,
// left and right limits, half depth and forward offset, all in atlas pixels.
// The Child has separate sections so his head stands free of Joseph's.
const mary=[
  [54,189,209,10],[60,172,226,32],[79,154,242,48],[119,141,252,62,8],
  [158,131,256,60,7],[184,123,261,52],[218,105,278,72],[254,86,293,78],
  [304,76,308,94],[357,60,327,95],[391,59,324,85],[440,51,311,86],
  [549,63,318,82],[584,63,320,86],[618,63,304,87],[660,60,306,87],
  [731,77,295,80],[805,69,290,84],[850,91,271,80],[900,81,273,86],
  [934,89,265,79],[955,99,258,78],[960,84,268,88],[974,87,265,88]
];
const joseph=[
  [51,542,564,10],[60,526,582,36],[84,507,599,49],[120,490,608,62,8],
  [144,500,601,58,10],[160,517,581,53,5],[176,514,577,49],[188,489,585,60],
  [220,448,618,74],[251,429,667,85],[306,415,689,87],[369,402,706,90],
  [428,403,710,90],[506,414,690,92],[559,430,677,86],[628,427,681,87],
  [661,437,684,89],[697,451,667,86],[786,437,655,83],[848,441,645,81],
  [906,441,642,87],[944,436,646,96],[955,452,639,93],[961,441,643,94],[974,444,642,94]
];
const child=[
  [140,627,647,14],[151,608,659,35],[180,597,680,44],[204,606,666,41,6],
  [224,627,664,26],[241,611,688,39],[278,594,705,47],[307,586,711,51],
  [331,613,699,42],[359,580,706,39],[386,577,686,43],[437,582,651,39],
  [457,594,651,31],[475,611,627,20],[481,614,623,9]
];
const peter=[
  [54,934,956,13],[62,916,978,33],[91,893,997,51],[115,885,1004,62,6],
  [151,916,990,58,8],[187,926,989,49,7],[210,880,1027,72],[251,841,1058,79],
  [301,827,1076,92],[374,801,1092,94],[411,797,1097,91],[461,805,1097,92],
  [537,815,1082,89],[589,826,1075,88],[631,823,1061,92],[662,831,1065,89],
  [688,833,1049,90],[760,830,1043,86],[844,841,1045,82],[911,831,1030,89],
  [954,842,1036,92],[961,840,1038,94],[974,841,1037,94]
];
const paul=[
  [54,1324,1346,14],[64,1307,1365,36],[88,1289,1381,51],[118,1278,1389,62,8],
  [145,1302,1373,55,8],[182,1302,1381,54],[215,1246,1429,74],[260,1217,1453,85],
  [315,1201,1468,92],[363,1184,1491,94],[403,1177,1490,92],[466,1190,1471,94],
  [502,1189,1471,93],[552,1192,1446,87],[618,1216,1453,88],[664,1214,1430,86],
  [738,1206,1431,87],[797,1213,1424,89],[900,1224,1427,85],[924,1232,1414,88],
  [954,1231,1418,94],[962,1228,1422,96],[974,1229,1421,96]
];

function carving({p},u,y,v,h,sections,centre) {
  const scale=h/925, count=20;
  const relief=(x,t,cx,cy,w,b)=>Math.max(0,1-((x-cx)/w)**2-((t-cy)/b)**2);
  const vertex=([t,l,r,d,offset=0],i)=>{
    const a=TAU*i/count,front=Math.cos(a),x=(l+r+(r-l)*Math.sin(a))*.5;
    let z=d*front+offset;
    if(sections!==child) {
      if(t>493 && t<933) z+=6*Math.sin(7*a+t*.009); // folds
      const face=sections[3];
      z+=14*relief(x,t,(face[1]+face[2])/2,133,23,25)*Math.max(0,front);
      if(sections===mary) z+=46*relief(x,t,192,302,66,106)*Math.max(0,front);
      if(sections===joseph) z+=28*relief(x,t,535,438,64,62)*Math.max(0,front);
      if(sections===peter) z+=39*relief(x,t,937,333,83,75)*Math.max(0,front);
      if(sections===paul) z+=36*relief(x,t,1319,449,72,64)*Math.max(0,front);
    }
    const pt=p(u-z*scale,y+(974-t)*scale,v+(x-centre)*scale);
    const uv=Math.round(4095*x/1536)*4096+Math.round(4095*t/1024);
    return {pt,uv};
  };
  let last;
  surface(65);
  for(const row of sections) {
    const band=Array.from({length:count},(_,i)=>vertex(row,i));
    if(last) for(let i=0;i<count;i++) {
      const j=(i+1)%count, a=last[i],b=band[i],c=band[j],d=last[j];
      tri(a.pt,b.pt,c.pt,a.uv,b.uv,c.uv);
      tri(a.pt,c.pt,d.pt,a.uv,c.uv,d.uv);
    }
    last=band;
  }
  surface(0);
}

// A semi-circular head, gilded archivolt and deep, splayed reveals.
function niche({p,block},u,y,v,r,h,colour) {
  const spring=y+h-r,edge=(a,k,z)=>p(u-z,spring+k*Math.sin(a),v+k*Math.cos(a));
  block(u+.018,y,v,.036,h-r,2*r,colour);
  for(const s of [-1,1]) {
    block(u-.12,y,v+s*(r+.03),.25,h-r,.064,walnut);
    block(u-.25,y,v+s*(r+.03),.038,h-r,.068,gold);
  }
  for(let i=0;i<20;i++) {
    const a=i*Math.PI/20,b=(i+1)*Math.PI/20;
    tri(edge(a,0,0),edge(a,r,0),edge(b,r,0),colour);
    quad(edge(a,r,0),edge(a,r,.25),edge(b,r,.25),edge(b,r,0),walnut);
    quad(edge(a,r,.25),edge(a,r+.067,.25),edge(b,r+.067,.25),edge(b,r,.25),gold);
  }
}

function blossom(p,u,y,v,r,c) {
  const pt=(a,k,z)=>p(u+r*(k*.6*Math.cos(a)-z*.8),y+r*(k*.8*Math.cos(a)+z*.6),v+r*k*Math.sin(a));
  for(let i=0;i<7;i++) {
    const a=i*TAU/7;
    quad(pt(a,0,-.61),pt(a-.55,.59,.24),pt(a,1,.57),pt(a+.55,.59,.24),tint(c,.95+.06*(i%3)));
    tri(pt(a,0,.55),pt(a-.46,.64,.24),pt(a+.46,.64,.24),i%2?c:tint(c,.84));
  }
}

export function flowers({p},u,y,v,size,vase,seed,abundant=false) {
  const rand=randomStream(seed), at=(x,t,z)=>p(u+size*x,y+size*t,v+size*z);
  for(const [t,r,h,rt,c] of [[0,.1,.035,.085,gold],[.035,.06,.134,.116,vase],
    [.169,.116,.12,.076,vase],[.289,.076,.059,.095,vase],[.348,.095,.015,.098,gold]]) {
    surface(c===gold?18:0);
    ring(...at(0,t,0),size*r,size*h,size*rt,c,10);
  }
  surface(0);
  for(let i=0;i<(abundant?21:10);i++) {
    const a=i*2.4,k=Math.sqrt(rand()),x=.17*k*Math.cos(a),z=.233*k*Math.sin(a);
    const h=.86-.32*k+.11*rand(), leaf=at(x*1.36,.45+.11*rand(),z*1.46);
    const tip=at(x,h,z), root=at(0,.29,0);
    quad(root,at(0,.29,.01),tip,at(x,h,z-.011),0x496437);
    tri(root,leaf,at(x,.46,z-.074),i%2?0x638445:0x385732);
    tri(root,leaf,at(x,.47,z+.048),0x53703d);
    if(abundant && i%5===2) {
      for(let j=0;j<7;j++) blossom(at,x+.03*Math.cos(j*2),h+.024*j,z+.032*Math.sin(j*2),
        .052-.003*j,j%2?0xbd95cd:0xe0c4f3);
    } else {
      const c=abundant?[0xfffaf0,0xfff7de,0xffb7bc,0xae253d,0xfffdf3][i%5]:i%3?0xfffcef:0xd58b88;
      blossom(at,x,h,z,.049+.034*rand(),c);
    }
  }
}

function lilies({p},v) {
  const z=v-.126,u=12.25;
  ring(...p(u,3.234,z),.009,.446,.008,0x70814a,6);
  for(const s of [-1,1]) {
    tri(p(u,3.288,z),p(u,3.43,z+s*.102),p(u-.04,3.38,z+s*.029),0x597343);
    tri(p(u,3.51,z),p(u,3.62,z+s*.118),p(u+.01,3.5,z),0x5f793b);
  }
  for(const s of [-1,0,1]) {
    const t=3.69-.071*Math.abs(s);
    for(let j=0;j<6;j++) {
      const petal=(a,r,h)=>p(u+r*Math.cos(a),t+h,z+.099*s+r*Math.sin(a));
      const a=TAU*j/6;
      quad(p(u,t-.05,z+.081*s),petal(a-.57,.04,.057),petal(a,.083,.093),petal(a+.57,.04,.057),j%2?0xfffffa:0xffecd0);
    }
    ring(...p(u,t,z+.099*s),.006,.093,.008,gold,5);
  }
}

// A turned brass foot and knop, a broad drip pan and a beeswax taper.
function taper({p},u,y,v,h,lit=false) {
  const turn=(t,r,k,b,c)=>ring(...p(u,y+t*h,v),r*h,k*h,b*h,c,10);
  surface(18);
  turn(0,.119,.045,.119,bronze);
  turn(.045,.11,.065,.049,gold);
  turn(.11,.049,.172,.027,bronze);
  turn(.282,.03,.066,.063,gold);
  turn(.348,.063,.046,.03,gold);
  turn(.394,.031,.107,.036,bronze);
  turn(.501,.036,.044,.123,gold);
  turn(.545,.123,.023,.123,bronze);
  surface(0);
  turn(.568,.043,.432,.041,0xffe49f);
  turn(1,.005,.032,.004,ebony);
  if(lit) {
    surface(62);
    turn(1.014,.012,.022,.021,0xfe932f);
    turn(1.036,.021,.066,.001,0xffc45c);
    surface(0);
  }
}

export function sideShrine(f,v) {
  const {p,block}=f, marian=v<0;
  niche(f,12.773,1.952,v,.58,2.535,marian?0x243c51:0x562d29);
  surface(18);
  ring(...p(12.47,1.952,v),.377,.056,.377,bronze,16,.86);
  ring(...p(12.47,2.008,v),.353,.143,.317,green,16,.86);
  ring(...p(12.47,2.151,v),.355,.05,.355,gold,16,.86);
  if(marian) carving(f,12.47,2.201,v,1.94,mary,186);
  else {
    carving(f,12.47,2.201,v,1.94,joseph,553);
    carving(f,12.293,2.201,v,1.94,child,553);
    lilies(f,v);
  }
  // A shallow brass tray with little red votive glasses beneath the lace.
  block(11.984,1.738,v,.242,.043,1.3,ebony);
  block(11.984,1.781,v,.219,.024,1.25,bronze);
  const count=marian?9:5;
  for(let i=0;i<count;i++) {
    const z=v+(i-(count-1)/2)*(marian?.132:.21);
    ring(...p(11.957,1.805,z),.039,.085,.05,i%3?0x912132:0xc03c2e,8);
    candle(f,11.957,1.865,z,.119,i%4!==2);
  }
}

export function highAltarWing(f,s) {
  const {block,p}=f,v=s*2.88;
  surface(17);
  block(18.72,1.19,v,.54,4.45,1.08,green);
  block(18.46,2.42,v,.43,.36,.58,walnut);
  block(18.39,2.78,v,.73,.129,.92,ebony);
  surface(18);
  block(18.39,2.909,v,.81,.085,1.06,gold);
  block(18.67,5.64,v,.71,.097,1.18,bronze);
  block(18.67,5.737,v,.75,.086,1.24,gold);
  niche(f,18.435,2.994,v,.452,2.59,0x34261e);
  carving(f,18.178,2.994,v,2.23,s<0?peter:paul,s<0?945:1334);
  // The six candlesticks stand on a separate gradine in front of the columns.
  block(18.222,2.59,1.426*s,.338,.305,1.944,green);
  block(18.222,2.895,1.426*s,.34,.028,1.944,gold);
}

// Movable candlesticks and vases follow the altar linen into the sacristy.
export function altarFittings(f,bloom) {
  for(const s of [-1,1]) {
    for(let i=0;i<3;i++) taper(f,18.205,2.923,s*(.72+.714*i),1.276-.112*i);
    if(bloom) flowers(f,17.765,2.59,1.375*s,.91,ivory,553+s);
  }
  for(const v of [-4.47,4.47]) {
    const marian=v<0;
    for(const s of [-1,1]) {
      taper(f,12.18,1.952,v+s*.806,.81,true);
      if(!bloom) continue;
      const china=0xfbf0d6, glass=s<0?0x39797a:0x51537b;
      flowers(f,12.28,1.952,v+s*.512,marian?(s<0?1:.94):.73,marian?glass:china,110+s*v*100,marian);
      if(marian) flowers(f,12.105,1.952,v+s*.31,.57,china,18+s);
    }
  }
}

// West portal. The carving faces the churchyard (+z). Dimensions are
// metres above the cloud, with the supporting foot to the viewer's right.
export function immaculata({p},scale=1,mantle=0xe1d3bb) {
  const stone=0xfff1d6,shade=0xc1ae94,fold=0xe1d3bb,gilt=0xca9233;
  const {sin,cos}=Math;
  const at=(x,y,z)=>p(x,6.32+y,18.024+z);
  // Horizontal sections [height, centre, projection, half-width, half-depth].
  function form(rows,c,n=12,pt=at,flute=0) {
    let last;
    for(const [y,x,z,w,d] of rows) {
      const next=Array.from({length:n},(_,i)=>{
        const a=i*TAU/n,b=a+.28*y;
        const r=1+flute*(.61*sin(9*b)+.34*cos(6*b-y)+.32*sin(14*b));
        return pt(x+w*sin(a)*r,y,z+d*cos(a)*r);
      });
      if(last) for(let i=0;i<n;i++) {
        const j=(i+1)%n;
        quad(last[i],last[j],next[j],next[i],c);
      }
      last=next;
    }
  }
  surface(16);
  for(const [y,w,h,r,c] of [[6.02,.504,.065,.504,shade],[6.085,.479,.083,.411,fold],
    [6.168,.433,.043,.433,stone]]) ring(...p(0,y,18.024),w*scale,h*scale,r*scale,c,24,.78);
  for(const [x,y,z,r] of [[0,-.072,0,.239],[-.189,-.064,.047,.153],[.193,-.062,.042,.15],
    [-.099,-.059,.142,.118],[.092,-.088,.151,.114]]) {
    form([[-.61,.1],[-.4,.79],[0,1],[.46,.77],[.69,.08]].map(([h,k])=>[y+h*r,x,z,r*k,r*k*.81]),fold);
  }

  // The gown falls from the high girdle. A lifted mantle crosses the
  // knees diagonally and falls in longer folds at her left elbow.
  form([[.01,0,0,.355,.254],[.072,0,0,.344,.235],[.27,.009,0,.301,.211],
    [.54,.038,.025,.255,.181],[.83,.053,.025,.243,.18],[1.17,.037,0,.198,.147],
    [1.33,.015,0,.182,.131],[1.56,-.001,.006,.249,.169],[1.727,-.012,0,.257,.141],
    [1.817,-.024,0,.138,.105],[1.92,-.032,.02,.091,.088]],stone,36,at,.116);
  form([[.031,.068,-.051,.319,.23],[.196,.051,-.084,.377,.226],
    [.657,.029,-.095,.358,.228],[1.103,.025,-.098,.324,.212],
    [1.438,.001,-.084,.326,.209],[1.722,-.013,-.058,.316,.191],
    [1.813,-.019,-.03,.187,.151],[1.88,-.038,0,.112,.106]],mantle,30,at,.153);
  const swag=(u,t)=>{
    const a=2.55*u-1.22;
    const y=1.314-.46*t+(.18+.172*t)*sin(a)-(.105+.17*t)*cos(a);
    const r=.018*sin(11*t+1.38*a)+.012*cos(17*t-1.2*a)+.008*sin(26*t+2*a);
    return at(.032+(.308+.05*t+r)*sin(a),y,(.261+r)*cos(a)+.022-.032*t**9);
  };
  for(let i=0;i<18;i++) for(let j=0;j<14;j++) {
    const a=i/18,b=(i+1)/18,t=j/14,k=(j+1)/14;
    quad(swag(a,t),swag(b,t),swag(b,k),swag(a,k),j===13?stone:mantle);
  }
  // The hanging edge of the mantle turns back on itself at the hip.
  form([[.08,.318,-.042,.026,.032],[.275,.307,.006,.078,.117],
    [.527,.279,.051,.121,.135],[.754,.276,.059,.09,.114],
    [.94,.304,.08,.097,.154],[1.13,.309,.087,.091,.103],
    [1.306,.313,.077,.068,.087]],fold,16,at,.18);
  for(const s of [-1,1]) {
    // Sleeves sweep in from the elbows towards the joined hands.
    const arm=(x,y,z)=>at(s*x-.016,y+.017*s,z);
    form([[1.148,.324,.083,.019,.022],[1.213,.335,.081,.087,.126],
      [1.341,.33,.074,.12,.15],[1.559,.27,.02,.116,.165],
      [1.715,.225,-.004,.107,.132],[1.792,.166,-.019,.079,.096]],fold,16,arm,.124);
    form([[1.25,.306,.12,.097,.078],[1.33,.274,.175,.137,.121],
      [1.424,.192,.216,.128,.116],[1.513,.123,.244,.098,.092],
      [1.566,.092,.256,.079,.083]],stone,16,arm,.13);
    form([[1.526,.109,.249,.093,.097],[1.558,.084,.257,.092,.09],
      [1.578,.079,.26,.079,.076]],shade,14,arm);
    form([[1.542,.082,.259,.053,.054],[1.617,.045,.276,.049,.064],
      [1.689,.027,.282,.03,.061],[1.786,.015,.27,.017,.046],
      [1.837,.011,.258,.008,.014]],stone,12,arm);
    for(let i=0;i<4;i++) {
      const z=.24+i*.024;
      form([[1.691,.05,z+.004,.011,.014],[1.763,.029,z,.012,.012],
        [1.837-.012*Math.abs(1-i),.012,z-.012,.005,.006]],stone,6,arm);
    }
  }

  // The bowed head is turned a little to one side, towards the steps.
  const head=(x,y,z)=>{
    const h=y*.928-z*.372,d=z*.928+y*.372;
    return at(-.044+x*.986-d*.167,2.071+h,.061+d*.986+x*.167);
  };
  form([[-.181,0,.062,.018,.031],[-.153,0,.046,.07,.087],
    [-.09,0,.018,.114,.127],[.002,0,.001,.136,.152],[.084,0,0,.131,.142],
    [.151,0,-.015,.102,.113],[.199,0,-.011,.018,.021]],stone,20,head);
  form([[-.082,0,.148,.024,.011],[-.063,0,.166,.023,.025],
    [.01,0,.142,.012,.016],[.046,0,.138,.017,.012]],fold,8,head);
  for(const s of [-1,1]) {
    for(const [y,w,c] of [[.024,.081,shade],[-.008,.07,0x907a65],[-.109,.036,0x9b806a]]) {
      const a=y<-.08?0:.023;
      const lip=(t,h)=>head(s*(a+t*w),y+.011*sin(t*Math.PI)+h,(a ? .156 : .147)-t*t*(a ? .049 : .007));
      for(let j=0;j<5;j++) quad(lip(j/5,0),lip(j/5,.009),lip((j+1)/5,.009),lip((j+1)/5,0),c);
    }
  }
  // The veil arches over the brow, then opens out over both shoulders.
  const hood=(a,t)=>head((.167+.029*t)*sin(a),(.211+.021*t)*cos(a),.148-.297*t-.026*sin(a)**2);
  for(let i=0;i<22;i++) for(let j=0;j<5;j++) {
    const a=(i-11)*Math.PI/22,b=a+Math.PI/22;
    quad(hood(a,j/5),hood(b,j/5),hood(b,(j+1)/5),hood(a,(j+1)/5),j===0?stone:fold);
  }
  for(const s of [-1,1]) {
    const edge=(t,k)=>{
      const start=hood(s*Math.PI/2,k);
      const end=at(-.02+s*(.256+.076*sin(4*k)),1.462+.19*sin(k*3.14),.19-.428*k);
      return start.map((v,i)=>v+(end[i]-v)*t+(i===0?s*scale*.024*sin(13*k)*t:0));
    };
    for(let j=0;j<14;j++) for(let i=0;i<4;i++) {
      const k=j/14,l=(j+1)/14;
      quad(edge(i/4,k),edge(i/4,l),edge((i+1)/4,l),edge((i+1)/4,k),j===0?stone:fold);
    }
  }

  // The gilt crescent and twelve stars are fixed metalwork, unlit.
  surface(18);
  for(let i=0;i<32;i++) {
    const moon=(j,k)=>{const t=j/16-1;return at(.427*t,.336*t*t-.092+k*.105*(1-t*t),.302-.144*t*t);};
    quad(moon(i,0),moon(i,1),moon(i+1,1),moon(i+1,0),gilt);
  }
  const halo=(a,r)=>at(-.048+r*sin(a),2.261+r*cos(a),-.083);
  for(let i=0;i<60;i++) {
    const a=TAU*i/60,b=TAU*(i+1)/60;
    quad(halo(a,.433),halo(b,.433),halo(b,.445),halo(a,.445),gilt);
  }
  for(let i=0;i<12;i++) {
    const a=i*TAU/12;
    const star=j=>{const b=j*TAU/10,r=j%2?.03:.074;
      return at(-.048+.439*sin(a)+r*sin(b),2.261+.439*cos(a)+r*cos(b),-.062);};
    for(let j=0;j<10;j++) tri(halo(a,.439),star(j),star(j+1),gilt);
  }
  surface(0);
}
