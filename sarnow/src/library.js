// Plate XXXI, rooms 8 and 9. Metres east and south, as in palacePlan.
// Each case faces away from the wall. The atlas gives the cross-wall
// cases. The long runs, working furniture and fittings are interpretations.
import {box,quad,tri,ring,randomStream,tint,surface,TAU} from './mesh.js';

const dark=0x43291e, oak=0x78472a, edge=0x986039, inset=0x57311e;
const brass=0xd1a357, paper=0xf3dca8, baize=0x25574a, hide=0x6f2822;
// IDs 70–79 belong to seasonal foliage in the shared vertex shader.
const material=id=>surface(id,3);
const point=(e,s,h)=>[s,22+h,-11-e];
const sides=[-1,1];
const cases=[
  // centre, width, number of bays, direction of front, contents
  [-7.625,-10.49,.83,1,'N'],[-3.59,-10.49,3.32,3,'N'],
  [-7.625,-20.31,.83,1,'S'],[-3.59,-20.31,3.32,3,'S'],
  [-1.74,-12.16,2.54,2,'W'],[-1.74,-17.6,4.94,5,'W'],
  [-7.625,-21.29,.83,1,'N','folios'],[-3.59,-21.29,3.32,3,'N','folios'],
  [-1.76,-24.95,2.86,3,'W','plans'],[-3.39,-27.29,2.46,2,'S','plans']
];
const chairs=[[-4.07,-18.18,1],[-4.07,-13.76,-1],[-7.37,-18.86,1],[-7.37,-11.71,-1]];
const tables=[[-4.07,-15.97,1.40,3.26],[-3.52,-24.62,1.34,2.28]];
const globe=[-7.26,-23.73],stand=[-7.49,-17.83];
const loose=[
  ...tables,...chairs.map(([e,s])=>[e,s,.64,.68]),[...globe,.88,.88],[...stand,.56,.56]
];
const fixtures=cases.map(([e,s,w,,face,kind])=>{
  const d=kind==='plans'?(face==='W'?.57:.78):.53;
  return [e,s,...(face==='W'?[d,w]:[w,d])];
});
// Used for collisions, contact shade and the indoor plan.
export const furniture=[...fixtures,...loose].map(([e,s,w,d])=>[e-w/2,s-d/2,e+w/2,s+d/2]);

// Local x runs along the front, z points into the room.
function frame(e,s,face='S') {
  const [a,b]=({N:[-1,0],S:[1,0],W:[0,-1],E:[0,1]})[face];
  const p=(x,z,h)=>point(e+x*a+z*b,s+z*a-x*b,h);
  const block=(x,z,h,w,d,r,c)=>box(...p(x,z,h),a?d:w,r,a?w:d,c);
  const turn=(x,z,h,r,t,k,c,n=12)=>ring(...p(x,z,h),r,t,k,c,n);
  return {p,block,turn};
}

// Picture coordinates use the two colour bytes already carried by the mesh.
function rect(a,b,c,d,id) {
  material(id);
  tri(a,b,c,0x000000,0xff0000,0xffff00);
  tri(a,c,d,0x000000,0xffff00,0x00ff00);
  material(61);
}
const bindings=[0x903f2d,0x764334,0x422f26,0x364b40,0x334958,0x824a27,0x5d2722,
  0xb7874e,0xb49965,0x46302d,0x5d3923,0x6b5232,0x2d3631,0x643539];
function books(p,left,w,y,space,random,folio) {
  let x=left, colour,height,thick,series=0;
  while(x<left+w-.035) {
    if(series--<=0) {
      colour=bindings[Math.floor(random()*bindings.length)];
      height=(space-.015)*(.69+.30*random());
      thick=(folio?.065:.031)+random()*(folio?.048:.041);
      series=random()<.22?Math.floor(3+random()*11):0;
    }
    const end=Math.min(left+w,x+thick), top=y+height;
    const z=.155+.038*random(),c=tint(colour,.86+.25*random());
    const l=x+.0015,r=end-.0015;
    const a=p(l,z,y),b=p(r,z,y),u=p(l,z,top),v=p(r,z,top);
    const L=p(l,-.112,top),R=p(r,-.112,top);
    quad(L,u,v,R,tint(paper,.77));
    quad(a,u,L,p(l,-.112,y),tint(c,.68));
    quad(b,v,R,p(r,-.112,y),tint(c,.68));
    // The face has rounded edges, bands and a lettering piece in the shader.
    material(67);
    const spine=(t,k)=>((Math.round(255*t)<<16)|(k<<8)|(bindings.indexOf(colour)+1));
    tri(u,v,b,spine(0,0),spine(1,0),spine(1,255));
    tri(u,b,a,spine(0,0),spine(1,255),spine(0,255));
    material(61);
    x=end;
  }
}

function cabinet([e,s,w,n,face,kind],random) {
  const {p,block:B}=frame(e,s,face);
  const plans=kind==='plans', folio=kind==='folios';
  const h=plans?1.04:folio?2.89:3.93, d=plans?(face==='W'?.51:.71):.46, f=d/2;
  const bay=(w-.08)/n;
  material(61);
  B(0,-f+.032,.04,w,.055,h-.09,0x281911);
  B(0,0,.02,w+.06,d+.04,.12,dark);
  B(0,0,.14,w+.03,d+.02,.042,edge);
  for(const [dy,extra,t,c] of [[-.17,.03,.09,dark],[-.08,.082,.04,edge],[-.04,.12,.04,oak]])
    B(0,0,h+dy,w+extra,d+extra,t,c);
  B(0,f+.017,h-.129,w+.034,.014,.014,brass);
  for(let j=0;j<=n;j++) {
    const x=(j-n/2)*bay;
    B(x,0,.18,.081,d,h-.35,oak);
    B(x,f+.01,.18,.056,.028,h-.35,edge);
    for(const y of [.18,h-.31]) B(x,f+.024,y,.112,.062,.136,oak);
    if(!plans) for(const a of [-.014,.014]) B(x+a,f+.026,.36,.008,.009,h-.73,inset);
  }
  for(let j=0;j<n;j++) {
    const x=(j-(n-1)/2)*bay,width=bay-.084;
    if(plans) {
      for(let k=0;k<7;k++) {
        const y=.19+.097*k;
        B(x,0,y,width,d,.088,k%2?oak:0x885436);
        B(x,f+.009,y+.019,.117,.024,.055,brass);
        B(x,f+.023,y+.027,.093,.008,.036,paper);
        for(const side of sides) B(x+side*width*.31,f+.028,y+.031,.105,.056,.021,brass);
      }
      continue;
    }
    for(const sign of sides) {
      const u=x+sign*width/4;
      B(u,0,.18,width/2-.008,d,.58,oak);
      B(u,f+.006,.232,width/2-.084,.017,.468,edge);
      B(u,f+.017,.254,width/2-.119,.018,.424,inset);
      B(u,f+.028,.277,width/2-.16,.015,.378,oak);
      B(x+sign*.05,f+.037,.51,.034,.055,.042,brass);
    }
    const rows=folio?4:9,step=(h-.94)/rows;
    for(let k=0;k<rows;k++) {
      const y=.76+k*step;
      B(x,0,y,width,d+.024,.034,oak);
      B(x,f+.015,y+.023,width,.014,.011,edge);
      books(p,x-width/2+.006,width-.012,y+.034,step-.034,random,folio);
    }
  }
}

function light(x,s,h,small=false) {
  const {turn:T}=frame(x,s);
  const scale=small?.74:1;
  material(69);
  T(0,0,h,.128,.037,.116,brass);
  T(0,0,h+.037,.106,.062,.037,brass);
  T(0,0,h+.099,.021,.205,.021,brass);
  T(0,0,h+.304,.047,.071,.08,brass);
  T(0,0,h+.375,.081,.066,.049,brass);
  material(100);
  T(0,0,h+.441,.062,.072,.165*scale,0xfff2c1,20);
  T(0,0,h+.513,.165*scale,.105,.118*scale,0xffedc2,20);
  T(0,0,h+.618,.118*scale,.052,.053,0xf7dfaa,20);
  material(69);
  T(0,0,h+.67,.061,.021,.056,brass);
  T(0,0,h+.691,.038,.09,.04,0xc6b493);
}
function chair([e,s,dir]) {
  const {block:B,turn:T}=frame(e,s,dir>0?'S':'N');
  material(61);
  for(const x of [-.24,.24]) {
    for(const z of [-.22,.22]) {
      T(x,z,0,.036,.067,.049,edge);
      T(x,z,.067,.032,.274,.053,oak);
      B(x,z,.34,.083,.083,.097,dark);
    }
    B(x,-.235,.43,.065,.072,.635,oak);
    T(x,-.235,1.065,.05,.072,.02,brass);
    T(x,.18,.48,.032,.164,.024,oak);
    B(x,-.013,.64,.076,.53,.062,oak);
  }
  B(0,0,.395,.58,.563,.075,oak);
  B(0,0,.47,.557,.54,.071,hide);
  B(0,-.238,.63,.48,.08,.397,hide);
  B(0,-.237,1.016,.585,.099,.067,oak);
  for(let i=-3;i<=3;i++) B(.06*i,-.192,.986,.014,.014,.014,brass);
}

function table([e,s,w,d]) {
  const {block:B,turn:T}=frame(e,s);
  material(61);
  for(const side of sides) {
    const x=side*(w/2-.145);
    for(const a of sides) {
      const z=a*(d/2-.145);
      T(x,z,.01,.102,.068,.117,dark);
      T(x,z,.078,.117,.08,.058,oak);
      T(x,z,.158,.058,.276,.094,oak);
      T(x,z,.434,.094,.065,.058,edge);
      T(x,z,.499,.06,.07,.092,brass);
      B(x,z,.569,.19,.19,.14,oak);
    }
    B(x,0,.62,.114,d-.28,.13,inset);
    for(let k=-1;k<=1;k++) {
      B(x+side*.059,k*(d-.48)/3,.619,.027,(d-.48)/3-.013,.117,oak);
      B(x+side*.089,k*(d-.48)/3,.653,.052,.115,.036,brass);
    }
    B(0,side*(d/2-.14),.6,w-.27,.105,.137,inset);
  }
  B(0,0,.715,w-.04,d-.04,.055,dark);
  B(0,0,.77,w,d,.052,edge);
  B(0,0,.822,w-.032,d-.032,.024,oak);
  B(0,0,.846,w-.154,d-.154,.004,brass);
  B(0,0,.85,w-.18,d-.18,.003,baize);
}

function volume(e,s,h,colour,angle=0) {
  const p=point(e,s,h);
  for(const [dh,w,t,c] of [[0,.33,.01,colour],[.01,.312,.058,paper],[.068,.33,.01,colour]]) {
    box(p[0],p[1]+dh,p[2],w,t,.236,c,angle);
  }
}
function openBook(e,s) {
  const {p,block:B}=frame(e,s);
  B(0,0,.854,.59,.4,.021,hide);
  for(const i of sides) {
    const leaf=(x,z,t=0)=>p(x*i,z,.895+.054*Math.sin(9.6*x)+t);
    for(let j=0;j<9;j++) {
      const a=j*.031,b=a+.031;
      quad(leaf(a,-.183),leaf(b,-.183),leaf(b,.183),leaf(a,.183),paper);
      for(const side of sides) {
        const z=side*.183;
        quad(leaf(a,z),leaf(b,z),p(b*i,z,.872),p(a*i,z,.872),0xceae77);
      }
    }
    for(let k=0;k<22;k++) {
      const z=-.145+k*.013;
      for(let j=1;j<(k%7===6?5:8);j++) {
        const a=j*.031,b=a+.031;
        quad(leaf(a,z,.002),leaf(b,z,.002),leaf(b,z+.004,.002),leaf(a,z+.004,.002),0x785632);
      }
    }
  }
  B(.067,0,.95,.014,.47,.003,hide);
}

// A brass meridian, a graduated horizon and hand-coloured gores.
function globeStand() {
  const {turn:T,p}=frame(...globe);
  material(61);
  T(0,0,0,.285,.09,.23,oak,20);
  T(0,0,.09,.14,.17,.069,dark);
  T(0,0,.26,.069,.21,.134,oak);
  T(0,0,.47,.134,.09,.047,brass);
  for(let j=0;j<4;j++) {
    const a=j*TAU/4;
    T(.279*Math.sin(a),.279*Math.cos(a),.066,.024,.877,.029,oak);
  }
  const polar=(a,r,y)=>p(Math.cos(a)*r,Math.sin(a)*r,y);
  for(let i=0;i<64;i++) {
    const a=i*TAU/64,b=(i+1)*TAU/64;
    quad(polar(a,.39,.96),polar(b,.39,.96),polar(b,.39,.91),polar(a,.39,.91),oak);
    quad(polar(a,.39,.96),polar(b,.39,.96),polar(b,.334,.96),polar(a,.334,.96),i%4?paper:brass);
    const meridian=(u,r)=>p(r*Math.cos(u)*.81,r*Math.cos(u)*.586,.96+Math.sin(u)*r);
    quad(meridian(a,.328),meridian(a,.347),meridian(b,.347),meridian(b,.328),brass);
  }
  // Schematic shorelines, longitude and latitude in degrees.
  const land=[
    [[-17,15],[-9,36],[11,37],[32,31],[43,12],[51,11],[40,-10],[33,-25],[19,-35],[11,-16],[9,3],[-13,5]],
    [[-9,36],[-7,44],[7,54],[5,58],[26,71],[47,65],[83,75],[130,71],[178,65],[144,55],[127,35],[105,20],[101,5],[92,22],[77,8],[68,24],[54,27],[44,14],[33,31],[14,42]],
    [[-164,68],[-131,71],[-95,74],[-56,50],[-83,32],[-88,18],[-76,9],[-95,16],[-119,34],[-132,54],[-165,60]],
    [[-80,9],[-65,12],[-35,-7],[-48,-26],[-68,-55],[-75,-41],[-73,-19],[-82,-6]],
    [[111,-21],[138,-12],[153,-26],[144,-39],[130,-31],[116,-35]],
    [[-60,80],[-19,78],[-44,59],[-55,67]]
  ];
  const inside=(poly,x,y)=>poly.reduce((hit,[u,v],i)=>{
    const [a,b]=poly[(i+1)%poly.length];
    return (v>y)!==(b>y) && x<u+(a-u)*(y-v)/(b-v)?!hit:hit;
  },false);
  const sphere=(u,v)=>{
    const a=u*TAU/360,b=v*TAU/360,r=.318*Math.cos(b);
    return p(r*Math.sin(a),r*Math.cos(a),.96+.318*Math.sin(b));
  };
  material(0);
  for(let a=-180;a<180;a+=4) for(let b=-90;b<90;b+=3) {
    const j=land.findIndex(poly=>inside(poly,a+2,b+2));
    const colour=j<0?0x79979a:[0xb28854,0xbfaa75,0x9b935d,0xb07f53,0xc3955c,0xd8cbac][j];
    quad(sphere(a,b),sphere(a+4,b),sphere(a+4,b+3),sphere(a,b+3),tint(colour,(a%20===0||b%15===0)?.89:1));
  }
}

function maps() {
  // Plate II hung on the north wall. Plate III lies open on the baize.
  const {p,block:B}=frame(-3.33,-27.65);
  material(61);
  B(0,0,1.25,2.73,.096,2.73,dark);
  B(0,.056,1.29,2.65,.038,2.65,brass);
  B(0,.079,1.33,2.57,.036,2.57,oak);
  B(0,.103,1.352,2.526,.026,2.526,paper);
  rect(p(-1.19,.119,3.805),p(1.19,.119,3.805),p(1.19,.119,1.425),p(-1.19,.119,1.425),68);
  const table=frame(-3.52,-24.62),sheet=(x,z)=>table.p(x,z,.862);
  table.block(0,0,.854,1.16,1.09,.006,paper);
  rect(sheet(-.55,-.503),sheet(.55,-.503),sheet(.55,.503),sheet(-.55,.503),102);
  for(const z of [-.793,-.68,.746]) {
    const roll=(x,a,r)=>table.p(x,z+r*Math.cos(a),.902+r*Math.sin(a));
    for(let i=0;i<12;i++) {
      const a=i*TAU/12,b=(i+1)*TAU/12;
      for(const [u,v,col] of [[-.52,-.19,paper],[-.19,-.16,hide],[-.16,.51,paper]]) {
        quad(roll(u,a,.047),roll(v,a,.047),roll(v,b,.047),roll(u,b,.047),col);
      }
      for(const x of [-.52,.51]) quad(roll(x,a,.047),roll(x,b,.047),roll(x,b,.026),roll(x,a,.026),0xdcc28e);
    }
  }
  material(69);
  for(const i of sides) box(...table.p(i*.053,.247,.863),.35,.014,.014,brass,i*.31);
  table.turn(0,.079,.865,.023,.018,.023,brass);
  material(61);
  table.block(-.58,0,.864,.045,1.20,.019,edge);
  for(let i=0;i<48;i++) table.block(-.57,i*.025-.59,.884,i%4?.01:.026,.003,.002,dark);
}

function rug(e,s,w,d) {
  const {p}=frame(e,s);
  rect(p(-w/2,-d/2,.011),p(w/2,-d/2,.011),p(w/2,d/2,.011),p(-w/2,d/2,.011),101);
}
export function buildLibrary() {
  const random=randomStream(1895);
  rug(-4.21,-15.61,3.67,6.97);
  for(const item of cases) cabinet(item,random);
  tables.forEach(table);
  chairs.forEach(chair);
  const {turn:T}=frame(...stand);
  T(0,0,0,.21,.061,.19,dark);
  T(0,0,.061,.12,.55,.047,oak);
  T(0,0,.611,.27,.055,.27,oak,24);
  light(...stand,.666,true);
  light(-4.07,-16.09,.854);
  light(-3.24,-27.32,1.04);
  for(const [e,s,y] of [[-4.41,-16.97,.854],[-3.64,-15.02,.854],[-3.87,-27.29,1.04]]) {
    for(let k=0;k<3;k++) volume(e,s,y+k*.078,[hide,baize,dark][k],random()*.37);
  }
  openBook(-4.1,-14.84);
  maps();
  globeStand();
  material(0);
}

// Gilt stamps and title rules give the bindings relief without modelling
// the tooling as thousands of separate strips.
export const libraryGLSL=`
  if(type==67.) {
    const vec3 leather[14]=vec3[14](${bindings.map(c=>'vec3('+[16,8,0].map(n=>((c>>n&255)/255).toFixed(3)).join(',')+')').join(',')});
    vec2 uv=pictureUV;
    float y=uv.y,x=abs(uv.x-.5);
    base=leather[int(pigment.b*255.+.5)-1];
    float band=abs(fract((y-.072)*4.72+.5)-.5);
    float aa=min(.48,fwidth(y)*2.35);
    float gold=1.-smoothstep(.036-aa,.06+aa,band);
    if(y>.105 && y<.25) {
      base*=.56;
      if(x<.32) gold+=.67*(1.-smoothstep(.08,.32,abs(fract(y*26.)-.5)))*(1.-smoothstep(.012,.048,fwidth(y)));
    }
    base=mix(base,vec3(.98,.73,.33),gold*.85);
    base*=.75+.29*cos(x*3.2)+.16*tex;
  } else if(type==68.||type==102.) {
    vec2 uv=pictureUV*vec2(.495,type==68.?.966:.904)+vec2(type==68.?.0025:.5025,.004);
    base=texture(surveys,uv).rgb*vec3(1.,.965,.86)+tex*.042;
    base*=1.-.13*exp(-abs(pictureUV.x-.5)*210.);
  } else if(type==69.) {
    base+=vec3(.33,.26,.12)*pow(abs(dot(normalize(view),N)),14.);
  } else if(type==100.) {
    color=vec4(base*(.98+.26*dusk),1.);
    return;
  } else if(type==101.) {
    vec2 q=(pictureUV-.5)*vec2(3.67,6.97);
    vec2 dist=vec2(1.835,3.485)-abs(q);
    float edge=min(dist.x,dist.y);
    vec2 repeat=abs(fract(q*3.)-.5);
    float diamond=repeat.x+repeat.y;
    base=vec3(.52,.16,.12);
    if(edge<.35) base=vec3(.135,.24,.23);
    if(abs(edge-.076)<.019 || abs(edge-.30)<.017 || abs(edge-.393)<.012) base=vec3(.87,.62,.34);
    if(abs(diamond-.35)<.052 || diamond<.095) base=mix(base,vec3(.89,.65,.39),edge<.35?.81:.34);
    base+=tex*.13;
  }
`;
