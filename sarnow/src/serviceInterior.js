import {box,ring,quad,surface} from './mesh.js';
import {kitchen,lower,upper,flight,serviceFloor} from './servicePlan.js';

const oak=0x895635, pine=0xc4915a, dark=0x573620, sage=0x658073, cream=0xfff1d6;
const brass=0xd7a356, iron=0x393b3b, copper=0xd17842, china=0xfaf2df, blue=0x365b75;
const signs=[-1,1];
function workshop(p) {
  const point=(e,y,s)=>[p.north+s,serviceFloor+(p.upper?flight:0)+y,p.west-e];
  function block(e,y,s,w,h,d,col,type=61) {
    surface(type); box(...point(e,y,s),d,h,w,col);
  }
  function round(e,y,s,r,h,rt,col,type=0,n=12) {
    surface(type); ring(...point(e,y,s),r,h,rt,col,n);
  }
  function board(e,y,s,w,d,col) {block(e,y,s,w,.055,d,col);}
  function legs(e,s,w,d,h,col,t=.068) {
    for(const i of signs) for(const j of signs) {
      const a=e+i*(w/2-t),b=s+j*(d/2-t);
      block(a,0,b,t,h,t,col);
      block(a,.075,b,t+.018,.04,t+.018,dark);
    }
  }
  function plate(e,y,s,count=1) {
    for(let i=0;i<count;i++) {
      const h=y+i*.031;
      round(e,h,s,.083,.031,.135,china);
      round(e,h+.031,s,.136,.006,.134,blue);
      round(e,h+.037,s,.117,.003,.117,china);
    }
  }
  function jug(e,y,s,r=.1,c=china) {
    const h=r*1.55;
    round(e,y,s,r*.72,h*.54,r,c);
    round(e,y+h*.54,s,r,h*.46,r*.61,c);
    round(e,y+h,s,r*.61,.06,r*.68,c);
    round(e,y+h+.06,s,r*.68,.016,r*.73,blue);
    round(e,y+h+.076,s,r*.55,.001,r*.55,dark);
    block(e+r*1.13,y+.05,s,.028,h*.65,.024,c,0);
    for(const a of [.05,h*.65+.04]) block(e+r*.93,y+a,s,r*.55,.025,.024,c,0);
  }
  function stockpot(e,y,s,r) {
    const h=r*1.37;
    round(e,y,s,r*.9,h,r,copper,63,24);
    round(e,y+h,s,r*1.05,.035,r*1.06,brass,63);
    round(e,y+h+.035,s,r,.04,r*.77,copper,63);
    round(e,y+h+.075,s,.042,.055,.055,iron);
    for(const i of signs) block(e+i*r*1.11,y+h*.72,s,r*.34,.044,.097,iron,0);
  }
  function loaves(e,y,s) {
    for(let i=0;i<3;i++) {
      const x=e+i*.32;
      for(const [r,dy,h,rt] of [[.12,0,.074,.139],[.139,.074,.06,.094],[.094,.134,.025,.025]]) {
        surface(0); ring(...point(x,y+dy,s),r*1.6,h,rt*1.6,i===1?0xd7a057:0xb97839,14,.625);
      }
      for(const t of [-.085,0,.085]) block(x,y+.145,s+t,.12,.009,.022,0xf4c778,0);
    }
  }
  function fit({kind,e,s,w,d,side:k}) {
    const bench=(h=.84)=>{
      legs(e,s,w,d,h,oak,.09);
      block(e,h-.16,s,w-.09,.16,d-.09,oak);
      board(e,h-.035,s,w+.035,d+.035,pine);
    };
    if(kind==='bed') {
      legs(e,s,w,d,.39,dark,.061);
      block(e,.27,s,w,.16,d,oak);
      for(const a of signs) {
        const x=e+a*.934,h=a===k?.93:.68;
        block(x,.34,s,.048,h-.34,.74,oak);
        board(x,h,s,.081,.84,pine);
        for(const b of signs) {
          block(x,.25,s+b*.37,.069,h-.16,.07,dark);
          round(x,h+.09,s+b*.37,.052,.06,.032,oak);
        }
      }
      block(e,.42,s,1.79,.135,.76,cream,0);
      block(e+k*.642,.556,s,.43,.118,.63,china,0);
      const wool=p.upper?0x728a86:0x68778a;
      block(e-k*.24,.51,s,1.29,.094,.787,wool,67);
      block(e+k*.37,.572,s,.22,.056,.79,cream,67);
      for(const a of [0,.055,.15]) block(e-k*(.54+a),.604,s,.024,.005,.787,cream,0);
    } else if(kind==='chest'||kind==='linen'||kind==='desk') {
      if(kind==='desk') {
        bench(.74); jug(e+.3,.76,s,.074);
        block(e-.12,.762,s,.28,.018,.21,cream,0);
        block(e-.12,.78,s,.28,.006,.21,0x62392a);
      } else {
        const h=kind==='linen'?.78:.53;
        block(e,.055,s,w,h-.055,d,oak); board(e,h,s,w+.025,d+.02,pine);
        for(const a of signs) {
          block(e+a*w*.34,.11,s,.031,h-.04,d+.03,iron,0);
          block(e,.34,s+a*d*.51,.068,.067,.023,brass,63);
        }
        if(kind==='linen') for(let i=0;i<5;i++) block(e-.35,h+.055+i*.066,s,.68,.063,.35,cream,67);
      }
    } else if(kind==='chair') {
      legs(e,s,w,d,.42,oak,.042); board(e,.42,s,w,d,pine);
      for(const a of signs) block(e+k*.18,.46,s+a*.175,.044,.44,.044,oak);
      block(e+k*.18,.76,s,.052,.132,.4,oak);
    } else if(kind==='table') {
      bench(.755);
      for(const a of signs) for(let i=0;i<8;i++) {
        const b=5.315+i*.74;
        plate(e+a*.343,.775,b);
        block(e+a*.345,.776,b+.184,.185,.012,.022,iron,63);
        round(e+a*.157,.775,b-.156,.047,.11,.05,cream);
        round(e+a*.157,.885,b-.156,.043,.002,.043,0x604a31);
      }
      for(const a of [-1.56,.58,2]) jug(e,.775,s+a);
      // An eight-day clock above the end of the table.
      const back=12.015;
      block(e,1.43,back,.43,.93,.14,oak);
      board(e,1.4,back,.54,.23,dark);
      board(e,2.36,back,.55,.25,pine);
      block(e,1.52,back-.08,.31,.42,.045,dark);
      block(e,1.62,back-.11,.018,.31,.02,brass,63);
      block(e,1.56,back-.12,.105,.105,.022,brass,63);
      const pt=(k,r,t)=>point(e+r*Math.sin(k*Math.PI/12),2.15+r*Math.cos(k*Math.PI/12),back-t);
      for(let j=0;j<24;j++) {
        surface(69);
        quad(pt(j,.189,.083),pt(j+1,.189,.083),pt(j+1,0,.083),pt(j,0,.083),cream);
        surface(0);
        if(j%2===0) quad(pt(j-.14,.173,.087),pt(j+.14,.173,.087),pt(j+.14,.138,.087),pt(j-.14,.138,.087),iron);
      }
    } else if(kind==='basin'||kind==='double'||kind==='sink') {
      bench();
      for(const a of kind==='basin'?[0]:[-1,1]) {
        const x=e+a*w*.255;
        round(x,.86,s,.135,.16,.228,china);
        round(x,1.02,s,.234,.018,.231,blue);
        round(x,1.038,s,.215,.006,.213,0xabc6c3);
        if(kind==='double') jug(x+.456,.86,s,.087);
        else jug(x,.86,s+(kind==='sink'?.34:.425));
      }
      if(kind==='sink') {
        block(e,.86,s-.425,w,.32,.12,0xafab95,0);
        round(e,1.18,s-.415,.05,.48,.044,iron);
        block(e,1.6,s-.255,.077,.07,.36,brass,63);
        round(e,1.52,s-.09,.032,.08,.032,brass,63);
      }
    } else if(kind==='closet') {
      block(e,0,s,w,.45,d,oak);board(e,.45,s,w,d,pine);
      round(e,.505,s,.165,.014,.165,dark);
      round(e,.519,s,.122,.005,.122,iron);
    } else if(kind==='pegs') {
      bench(.44);
      block(e,1.62,s-.18,w,.115,.06,oak);
      for(let i=-3;i<=3;i++) {
        const a=e+i*.37;
        block(a,1.61,s-.1,.033,.043,.16,brass,63);
        if(i%2) block(a,.66,s-.06,.295,.96,.07,i===1?0xb1a184:0x475660,67);
      }
    } else if(kind==='range') {
      block(e,0,s,w,.16,d,0x655b51,0);
      block(e,.16,s,w-.06,.75,d-.045,iron,63);
      block(e,.91,s,w+.04,.078,d+.046,0x272a28,63);
      for(let j=-2;j<=2;j++) {
        const b=s+j*1.085;
        block(e+.823,.224,b,.08,.577,.954,0x202121,63);
        block(e+.869,.257,b,.04,.5,.865,0x50524f,63);
        block(e+.895,.343,b,.02,.31,.667,iron,63);
        block(e+.94,.677,b,.09,.051,.53,brass,63);
        for(const a of signs) round(e+a*.372,.988,b,.33,.018,.33,iron,63);
        if(j!==1) stockpot(e+(j%2?.36:-.36),1.006,b,j===0?.314:.235);
      }
      block(e+.97,.9,s,.053,.053,d,brass,63);
      for(const a of [-2.72,0,2.72]) block(e+.863,.9,s+a,.23,.053,.054,brass,63);
      block(e-.72,.98,s,.142,2.95,d,cream,68);
      block(e-.56,3.01,s,.55,.93,d,0xcca680,0);
      block(e+.17,2.49,s,1.9,.16,d+.26,iron,63);
      block(e+.17,2.52,s,1.927,.05,d+.29,brass,63);
      const edge=(a,b,top)=>point(e+(top?-.32:.17)+a*(top?.46:.95),top?3.55:2.65,s+b*(top?2.37:3.01));
      for(const i of signs) {
        quad(edge(i,-1,0),edge(i,1,0),edge(i,1,1),edge(i,-1,1),0x995a3d);
        quad(edge(-1,i,0),edge(1,i,0),edge(1,i,1),edge(-1,i,1),0xb8754b);
      }
      for(let j=-3;j<=3;j++) {
        const b=s+j*.72;
        block(e-.5,1.77,b,.032,.72,.04,iron,0);
        surface(63);
        // A row of pans hung against the glazed tiles.
        for(let i=0;i<18;i++) {
          const pt=(a,r,x)=>point(e+x,1.67+Math.sin(a)*r,b+Math.cos(a)*r);
          const a=i*Math.PI/9,t=(i+1)*Math.PI/9,r=j%2?.205:.25;
          quad(pt(a,r,-.54),pt(t,r,-.54),pt(t,r,-.41),pt(a,r,-.41),copper);
          quad(pt(a,r,-.41),pt(t,r,-.41),pt(t,0,-.41),pt(a,0,-.41),0xaf623a);
        }
      }
    } else if(kind==='oven') {
      block(e,0,s,w,2.35,d,0xad6240,68);
      block(e,2.35,s,w+.11,.15,d+.11,cream,0);
      block(e-.38,2.5,s+.48,.99,1.44,.94,0xddd1ab,0);
      for(let i=-7;i<=7;i++) {
        const h=.38+Math.sqrt(.68**2-(i*.09)**2);
        block(e+i*.09,.82,s-d/2,.091,h,.052,iron,0);
        block(e+i*.09,.82+h,s-d/2,.091,.15,.14,cream,0);
      }
      block(e,.74,s-d/2,w,.12,.45,0xb6a289,0);
      for(const a of signs) block(e+a*.37,.87,s-d/2-.04,.54,.07,.055,0xc75621,62);
    } else if(kind==='dresser'||kind==='shelf'||kind==='rack') {
      const along=kind==='dresser', len=along?w:d;
      const at=(u,v)=>along?[e+u,s+v*k]:[e+v*k,s+u];
      const plank=(u,v,y,a,b,h,c)=>{
        const [x,z]=at(u,v);block(x,y,z,along?a:b,h,along?b:a,c);
      };
      plank(0,-.28,0,len,.077,2.48,along?sage:oak);
      for(const a of signs) plank(a*(len/2-.03),0,0,.06,.603,2.48,oak);
      for(let i=0;i<5;i++) {
        const h=.11+i*.46;
        plank(0,0,h,len,.626,.049,pine);
        const count=Math.floor(len/.56);
        for(let j=0;j<count;j++) {
          const [x,z]=at((j-(count-1)/2)*.55,.045);
          if(kind==='rack'&&i<3) stockpot(x,h+.049,z,.14+j%2*.024);
          else if(along&&(i+j)%3===1) plate(x,h+.049,z,4+j%3);
          else jug(x,h+.049,z,.105+(j%3)*.021,[0xe0cca0,0xb07448,china,0x728475][(i+j)%4]);
        }
      }
      plank(0,0,2.43,len+.08,.7,.095,oak);
    } else {
      bench();
      if(kind==='work') {
        for(const i of signs) {
          block(e+i*(w/2-.09),.22,s,.06,.1,d-.15,oak);
          round(e+.6, .86,s+i*1.56,.138,.18,.26,cream);
          jug(e-.54,.86,s+i*1.76,.144);
        }
        board(e-.16,.86,s,.96,.61,oak);
        loaves(e-.49,.915,s);
        // Roots, apples and a small chopping knife on the scrubbed board.
        for(let j=0;j<9;j++) {
          const a=j*2.4,r=.047*Math.sqrt(j),x=e+.6+Math.cos(a)*r;
          for(const sign of signs) {
            const z=s+sign*1.56+Math.sin(a)*r,y=1.044-.003*j;
            const c=[0xb34c2d,0xd19142,0x869236][j%3];
            round(x,y,z,.044,.051,.059,c,0,9);
            round(x,y+.051,z,.059,.042,.025,c,0,9);
            round(x,y+.093,z,.006,.021,.004,oak,61,5);
          }
        }
        block(e-.35,.86,s+.56,.31,.019,.06,0xb2b7b4,63);
        block(e-.1,.86,s+.56,.19,.037,.053,dark);
        block(e-.016,2.34,s,.083,.06,d-.38,iron,0);
        for(const i of signs) block(e-.016,2.4,s+i*2,.035,1.54,.035,iron,0);
        for(let i=-3;i<=3;i++) {
          const r=.125+(i%2)*.024;
          block(e,2.08,s+i*.58,.026,.29,.026,iron,0);
          stockpot(e,1.96-r*1.37,s+i*.58,r);
        }
      } else if(kind==='dough'||kind==='chop') {
        loaves(e-.58,.86,s);
        jug(e+.53,.86,s,.14);
      } else {
        for(let j=-1;j<=1;j++) {
          const x=e+j*w*.31,z=s+j*d*.3;
          plate(x,.86,z,5);
          if(d>1.2) stockpot(x,.86,z+.52,.175);
        }
      }
    }
  }
  return {point,block,round,fit};
}

function furnishing(p) {
  const {block,round,fit}=workshop(p);
  const cook=p===kitchen, h=p.height;
  const dado=cook?0xa6b7a7:p.upper?0xb3b7a3:0x95a79e;
  for(const {e,s,w,d} of p.walls) {
    block(e,0,s,w,h,d,0xf2e6cf,0);
    block(e,.01,s,w+.018,1.04,d+.018,dado,cook?68:0);
    block(e,1.04,s,w+.041,.059,d+.041,sage);
    block(e,.01,s,w+.056,.128,d+.056,dark);
    block(e,h-.136,s,w+.061,.132,d+.061,cream,0);
  }
  function trim(b,u,v,y,w,t,height,c,type=61) {
    const {e,s,vertical}=b;
    const x=vertical?e+v*(b.dz||1):e+u;
    const z=vertical?s+u:s-v*(b.dx||-1);
    block(x,y,z,vertical?t:w,height,vertical?w:t,c,type);
  }
  for(const b of p.doors) {
    const mid=b.side?.47:0,t=b.side?.092:b.thickness+.065,w=b.width;
    if(!b.side) trim(b,0,0,2.205,w,b.thickness,h-2.205,0xf2e6cf,0);
    else {
      trim(b,0,mid,0,w,.067,2.21,oak);
      for(const a of signs) for(const y of [.17,1.035]) {
        trim(b,a*w*.23,mid+.038,y,w*.39,.026,y<1?.68:1.03,dark);
        trim(b,a*w*.23,mid+.055,y+.038,w*.39-.074,.021,y<1?.6:.95,oak);
      }
      trim(b,w*.35,mid+.097,.99,.15,.054,.047,brass,63);
    }
    for(const a of signs) {
      trim(b,a*w/2,mid,0,.092,t,2.23,oak);
      trim(b,a*(w/2+.055),mid,0,.041,t+.026,2.235,dark);
    }
    trim(b,0,mid,2.164,w+.22,t+.021,.105,oak);
    trim(b,0,mid,2.267,w+.27,t+.055,.057,pine);
  }
  for(const b of p.windows) {
    const w=b.width,y=cook?.86:.79,a=cook?2.42:1.76;
    trim(b,0,.47,y,w,.036,a,china,66);
    for(const u of [-.5,0,.5]) trim(b,u*w,.506,y,.057,.07,a,cream);
    for(const v of [0,1/3,2/3,1]) trim(b,0,.51,y+v*a,w,.078,.047,cream);
    for(const u of signs) trim(b,u*(w/2+.042),.502,y,.08,.122,a+.11,sage);
    trim(b,0,.519,y+a+.04,w+.22,.17,.1,sage);
    trim(b,0,.56,y-.064,w+.29,.27,.081,pine);
  }
  // Leave the entire return stair open through the 29 cm floor.
  if(!p.upper) block(p.w/2,-.14,p.d/2,p.w,.14,p.d,0xc1916a,cook?14:60);
  if(p===lower) {
    for(const [e,s,w,d] of [[3.03,11,6.06,22],[8.03,.995,3.94,1.99],[8.03,13.825,3.94,16.35],[9.8,3.82,.4,3.66]]) {
      block(e,h,s,w,.28,d,cream,0);
      block(e,h+.28,s,w,.01,d,0xbb8960,60);
    }
  } else block(p.w/2,h,p.d/2,p.w,.15,p.d,cream,0);
  if(cook) for(let i=0;i<9;i++) block(1.6+i*3.1,h-.2,6.5,.19,.2,12.28,oak);
  for(const [e,s] of p.lamps) {
    const y=cook?2.76:2.29;
    round(e,y+.21,s,.017,h-y-.21,.017,iron);
    round(e,y+.19,s,.112,.083,.056,brass,63);
    round(e,y,s,.107,.2,.077,cream,62);
    round(e,y-.055,s,.104,.053,.139,brass,63);
    round(e,y+.14,s,.251,.072,.11,sage);
  }
  for(const item of p.items) fit(item);
}
function stairs() {
  const {block,point}=workshop(lower);
  block(7.72,0,5.12,3.67,flight/2,1.08,oak);
  for(let j=0;j<10;j++) {
    const s=2.01+(j+.5)*.257;
    for(const [e,rise] of [[6.92,(j+1)*.166],[8.47,flight-j*.166]]) {
      block(e,0,s,1.44,rise-.039,.257,oak);
      block(e,rise-.039,s,1.46,.039,.277,pine);
    }
    const a=(j+1)*.166;
    for(const y of [a,flight-j*.166]) block(7.695,y,s,.046,.87,.047,dark);
  }
  for(const [start,end] of [[.96,2.57],[flight+.88,2.57]]) {
    for(const i of signs) {
      const a=7.695+i*.043;
      quad(point(a,start,2.01),point(a,end,4.58),point(a,end-.086,4.58),point(a,start-.086,2.01),oak);
      quad(point(a,start,2.01),point(a,end,4.58),point(7.695,end,4.58),point(7.695,start,2.01),pine);
    }
  }
  block(7.695,0,2.01,.125,flight+.97,.13,dark);
  block(7.695,0,4.58,.11,2.65,.11,dark);
  block(6.9,flight+.85,2.01,1.61,.085,.089,oak);
  for(let j=0;j<9;j++) block(6.16+.17*j,flight,2.01,.046,.85,.045,dark);
}
export function buildService(id) {
  if(id==='kitchen') furnishing(kitchen);
  else {furnishing(lower); furnishing(upper); stairs();}
  surface(0);
}

// A single small texture holds the wall shade, window wash, lamp pools
// and furniture footprints for the kitchen and both lodging floors.
export function serviceLight() {
  const data=new Uint8Array(480*384*4);
  for(const p of [kitchen,lower,upper]) {
    const ox=p===upper?12:0,oy=p===kitchen?0:15;
    function paint({e,s,w=0,d=0},channel,radius,intensity) {
      const a=e+ox,b=s+oy;
      for(let j=Math.max(0,Math.floor((b-d/2-radius)*16));j<Math.min(384,(b+d/2+radius)*16);j++)
        for(let i=Math.max(0,Math.floor((a-w/2-radius)*16));i<Math.min(480,(a+w/2+radius)*16);i++) {
          const x=Math.max(0,Math.abs((i+.5)/16-a)-w/2),y=Math.max(0,Math.abs((j+.5)/16-b)-d/2);
          const k=(j*480+i)*4+channel;
          data[k]=Math.max(data[k],255*intensity(x,y));
        }
    }
    for(const b of p.walls) paint(b,0,1.5,(x,y)=>Math.exp(-3*Math.hypot(x,y)));
    for(const b of p.items) paint(b,3,.9,(x,y)=>Math.exp(-4*Math.hypot(x,y)));
    for(const b of p.windows) {
      const {e,s,dx,dz}=b;
      paint({e:e+dz*1.4,s:s-dx*1.4},1,6,(x,y)=>Math.exp(-.43*(x*dx+y*dz)**2-.096*(x*dz+y*dx)**2));
    }
    for(const [e,s] of p.lamps) paint({e,s},2,4,(x,y)=>Math.exp(-.31*(x*x+y*y)));
  }
  return data;
}
export const serviceFragment=`
in vec3 pos,n;
flat in vec4 pigment;
out vec4 color;
uniform vec3 eye,ambientTint,solar;
uniform float dusk,hour;
uniform sampler2D grain,reflected;
float noise(vec2 p){return texture(grain,p/256.).r;}
void main() {
  vec3 view=eye-pos;
  vec3 N=dot(n,view)>0.?n:-n;
  bool cook=pos.z> -51.;
  float type=pigment.a,h=pos.y-22.29;
  bool top=!cook && h>3.319;
  vec2 uv=cook?vec2(-19.-pos.z,pos.x-52.):vec2(-54.-pos.z+(top?12.:0.),pos.x-44.);
  if(top) h-=3.32;
  vec2 q=abs(N.y)>.5?pos.xz:vec2(abs(N.x)>.5?pos.z:pos.x,pos.y);
  vec3 base=pigment.rgb;
  float tex=noise(q*30.)-.5;
  if(type==69.) {
    // Read estate time on the clock above the common table.
    vec2 dial=vec2(pos.z+56.22,h-2.15);
    for(int i=0;i<2;i++) {
      float angle=hour*(i==0?.5235987756:6.283185307);
      vec2 hand=vec2(sin(angle),cos(angle));
      if(length(dial-hand*clamp(dot(hand,dial),0.,i==0?.11:.16))<.009) base=vec3(.16,.14,.12);
    }
  }
  if(type==66.) {
    vec3 glass=mix(vec3(.84,.87,.76),vec3(1.17,1.2,1.27),smoothstep(.9,2.3,h));
    color=vec4(glass*ambientTint*(1.-.69*dusk)+.028*tex,1.);
    return;
  }
  if(type==60.||type==61.) {
    base+=vec3(1.,.76,.51)*(.14*(noise(q*vec2(88.,2.1)+.14*tex)-.5)+.08*(noise(q*vec2(12.,1.3))-.5));
    if(type==60.) {
      float row=q.x*5.;
      base+=.09*(noise(vec2(floor(row),1.))-.5)-.16*smoothstep(.45,.5,abs(fract(row)-.5));
    }
  } else if(type==14.||type==68.) {
    vec2 tile=type==14.?vec2(q.x+q.y,q.x-q.y)/.61:q/.165;
    vec2 edge=abs(fract(tile)-.5);
    if(type==14.) {
      base=mix(vec3(.73,.43,.28),vec3(.85,.61,.43),mod(floor(tile.x)+floor(tile.y),2.));
      float rim=min(min(uv.x,28.-uv.x),min(uv.y,13.-uv.y));
      if(rim<.85) base*=.63;
    }
    base+=.07*tex+.085*(noise(floor(tile)+.5)-.5)-.16*smoothstep(.46,.5,max(edge.x,edge.y));
  } else if(type==67.) base+=.06*tex;
  else base+=.029*tex;
  vec4 m=texture(reflected,(uv+vec2(-N.z,N.x)*.14)/vec2(30.,24.));
  float edge=min(abs(h),abs((cook?3.94:3.03)-h));
  float relief=dot(N,vec3(.118,.092,-.081));
  float occlusion=(1.-.22*m.r-.13*exp(-edge*4.))*(1.-.49*m.a*exp(-abs(h)*9.));
  float sun=.17+.29*smoothstep(.03,.65,solar.y);
  vec3 light=ambientTint*(vec3(1.,.981,.935)*(.78+relief)+sun*m.g);
  light+=vec3(1.,.671,.386)*dusk*(.39+.61*m.b+relief);
  if(cook) light+=vec3(.45,.174,.055)*exp(-.45*abs(uv.x-7.)-.45*abs(uv.y-6.25));
  vec3 lit=base*light*occlusion;
  if(type==62.) lit+=vec3(1.,.61,.19)*(.41+dusk);
  if(type==63.) lit+=vec3(1.,.81,.59)*(.36-.2*dusk)*pow(max(0.,dot(reflect(-normalize(view),N),normalize(vec3(.3,.76,.4)))),12.);
  color=vec4(lit,1.);
}`;
