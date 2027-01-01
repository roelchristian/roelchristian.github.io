// Loose boxes, collar racks and vehicles inside the ranges of the yard.
// The coordinate frames here put the frontage of a range or box at +v.
import {box,quad,tri,ring,TAU,tint,randomStream,surface} from './mesh.js';
import {firstJoint,joints} from './studMotion.js';
import {COATS} from './coats.js';

const oak=0x855739, honey=0xb78853, walnut=0x553622, iron=0x353432,
  straw=0xc39851, brass=0xd8ac59, pine=0x355247, leather=0x4e291a, linen=0xe1cfab;
const signs=[-1,1];

function frame(P,flip) {
  const block=(u,y,v,a,b,c,colour)=>box(...P(u,y,v),flip?c:a,b,flip?a:c,colour);
  const round=(u,y,v,r,h,t,col,n=9)=>ring(...P(u,y,v),r,h,t,col,n);
  // Flat straps and rails in the plane of a panel.
  function strip(a,b,w,c) {
    const [u,y,v]=a,[x,h,z]=b;
    const k=.5*w/(Math.hypot(x-u,h-y)||1),s=k*(h-y),t=k*(u-x);
    quad(P(u+s,y+t,v),P(x+s,h+t,z),P(x-s,h-t,z),P(u-s,y-t,v),c);
  }
  function loop(u,y,v,a,b,w,c,n=18) {
    const pt=(i,k)=>P(u+Math.cos(i*TAU/n)*(a+k),y+Math.sin(i*TAU/n)*(b+k),v);
    for(let i=0;i<n;i++) quad(pt(i,0),pt(i+1,0),pt(i+1,w),pt(i,w),c);
  }
  return {P,block,round,strip,loop};
}

// Vary the angle of the neck, stance, socks and blaze independently of the
// stud colours. Sections are ellipses running across the long bone or body.
export function horse({P,motion,tack},coat,heavy,rnd,rigs) {
  const {body,mane,face,muzzle,tip}=COATS[coat];
  const height=heavy?1.05:.96+rnd()*.07, girth=heavy?1.23:1;
  const turn=rnd()*.5-.25, nod=rnd()*.19;
  const pt=(u,y,v)=>P(u*girth+turn*Math.max(v-.91,0),.07+y*height,v);
  const head=(u,y,v)=>pt(u,y-nod*Math.max(0,v-1.5),v);
  const [x,base,z]=pt(0,0,0),front=P(0,0,1);
  const dx=front[0]-x,dz=front[2]-z;
  // The inn yard uses only three moving parts, with no interior bone palette.
  const start=firstJoint+joints*(rigs?.length??0);
  const part=motion?i=>motion(i,pt,head):i=>surface(start+i);
  const seed=(Math.imul(Math.round(x*100),7919)^Math.imul(Math.round(z*100),17389))>>>0;
  const bounds={l:x+Math.min(-.6*dx,2.25*dx)-.92,r:x+Math.max(-.6*dx,2.25*dx)+.92,
    n:z+Math.min(-.6*dz,2.25*dz)-.92,f:z+Math.max(-.6*dz,2.25*dz)+.92,b:base+.12,t:base+2.52};
  rigs?.push({seed,dx,dz,base,height,bounds,ribs:pt(0,1.04,.62),shoulder:pt(0,1.35,1.11),
    poll:head(0,1.965,1.71),ears:signs.map(s=>head(s*.09,2.008,1.717)),
    eye:head(0,1.86,1.916),dock:pt(0,1.47,-.25),switch:pt(0,1.03,-.36)});
  function skin(rows,n,fn=pt,along=false) {
    let last;
    for(const [u,y,v,a,b,c] of rows) {
      const edge=Array.from({length:n},(_,i)=>{
        const angle=TAU*i/n, k=b*Math.sin(angle);
        return fn(u+a*Math.cos(angle),along?y+k:y,along?v:v+k);
      });
      if(last) for(let i=0;i<n;i++){
        const j=(i+1)%n;
        quad(last[i],last[j],edge[j],edge[i],c);
      }
      last=edge;
    }
  }
  part(0);
  skin([[0,1.13,-.34,0,0],[0,1.17,-.24,.24,.28,body],[0,1.18,.01,.34,.39,body],
    [0,1.17,.32,.31,.33,body],[0,1.13,.73,.355,.41,body],[0,1.18,1.04,.336,.42,body],
    [0,1.14,1.24,.27,.31,body],[0,1.19,1.32,0,0,body]],12,pt,true);
  surface(0);
  for(const s of signs) for(const hind of [true,false]){
    const u=s*.2, z=hind?0:1.09, dark=coat===1?body:tip;
    const step=rnd()*.2-.1;
    const sock=rnd()<.32?linen:dark;
    skin([[u,1.41,z,0,0],[u,1.23,z,.134,.255,body],[u,.92,z+(hind?.06:0),.135,.178,body],
      [u,.75,z+(hind?.094:-.04),.1,.12,body],[u,.5,z+(hind?-.085:0)+step*.5,.068,.072,dark],
      [u,.27,z+step-.053,.043,.055,dark],[u,.2,z+step-.05,.058,.065,sock],
      [u,.1,z+step,.052,.06,sock],[u,.095,z+step,.066,.078,iron],[u,0,z+step+.026,.078,.102,iron]],8);
  }
  part(1);
  skin([[0,1.06,1.07,.2,.22],[0,1.39,1.2,.25,.37,body],[0,1.65,1.4,.188,.293,body],
    [0,1.87,1.57,.142,.201,body],[0,2.017,1.69,.104,.15,body],[0,2.06,1.72,0,0,body]],11,head);
  skin([[0,1.46,.87,.06,.05],[0,1.66,1.13,.081,.088,mane[0]],[0,1.895,1.37,.071,.071,mane[1]],
    [0,2.09,1.68,.047,.102,mane[0]],[0,2.04,1.84,0,0,mane[1]]],7,head);
  part(7);
  skin([[0,1.47,-.25,.07,.1],[0,1.17,-.36,.081,.069,mane[1]],[.025,.75,-.39,.091,.074,mane[0]],
    [.085,.28,-.42,.082,.06,mane[2]],[.1,.18,-.47,.015,.022,mane[0]]],7);
  part(2);
  skin([[0,2.066,1.72,0,0],[0,2.02,1.74,.124,.134,face],[0,1.89,1.8,.156,.21,face],
    [0,1.75,1.84,.144,.213,face],[0,1.58,2,.099,.128,face],[0,1.49,2.032,.117,.14,muzzle],
    [0,1.411,2.06,.092,.105,muzzle],[0,1.395,2.056,.02,.025,tip]],11,head);
  if(coat===1 || coat===0)
    quad(head(-.046,1.92,2.002),head(.052,1.92,2.002),head(.011,1.54,2.157),head(-.019,1.54,2.157),linen);
  for(const s of signs) {
    part(s<0?3:4);
    skin([[s*.09,1.97,1.712,.044,.048],[s*.11,2.11,1.73,.042,.051,body],
      [s*.15,2.229,1.755,0,0,tip]],6,head);
    tri(head(s*.069,2.082,1.774),head(s*.144,2.082,1.774),head(s*.15,2.219,1.761),muzzle);
    for(const [x,y,z,r] of [[.125,1.86,1.916,.028],[.077,1.497,2.13,.027]]) {
      part(y>1.7?5:2);
      skin([[x*s,y+r,z,0,0],[x*s,y,z,r,r,0x160f0e],[x*s,y-r,z,0,0,0x160f0e]],7,head);
    }
    part(5);
    tri(head(.135*s,1.862,1.938),head(.143*s,1.862,1.938),head(.14*s,1.872,1.938),0xf8ede0);
  }
  surface(0);
  tack?.(pt,head);
}

// The aisle is swept down its length. Broken stems collect against the
// sill and the grate, with a few carried out on a hoof. Keep these seeds
// separate from the coats, leg positions and stock of grooming tools.
function sweepings({P},width,rnd,open) {
  const edge=2.34;
  for(let j=0;j<3;j++) {
    const x=(rnd()-.5)*(width-.85),z=edge+.08+rnd()*.58;
    const h=.013+rnd()*.008;
    const n=8+Math.floor(rnd()*17);
    for(let i=0;i<n;i++) {
      const a=rnd()*TAU,r=rnd()**2;
      const u=x+r*Math.cos(a)*.74,v=z+r*Math.sin(a)*.45;
      const t=rnd()*3.14,l=.047+rnd()*.115,c=l*Math.cos(t),s=l*Math.sin(t);
      const col=tint(i%5===0?0x867339:straw,.72+rnd()*.59);
      tri(P(u-c,h,v-s),P(u+c,h,v+s),P(u+.013*Math.sin(t),h+rnd()*.022,v-.013*Math.cos(t)),col);
    }
    if(open || j || rnd()<.65) continue;
    for(let i=0;i<6;i++) {
      const u=x+.42*(rnd()-.5),v=z+.34*(rnd()-.5),r=.017+.033*rnd();
      const a=P(u,.006,v+r),b=P(u-r,.004,v-r),c=P(u+r,.003,v-.46*r),top=P(u,.62*r+.01,v);
      tri(a,b,top,0x674c32);tri(b,c,top,0x776043);tri(c,a,top,0x524532);
    }
  }
  // Stems curl over the edge of the litter, particularly in an open box.
  const spill=(rnd()-.5)*(width-.95);
  for(let j=0;j<(open?54:25);j++) {
    const u=spill+(rnd()-.5)*.88,run=(open?.45:.24)*rnd();
    const lean=.22*(rnd()-.5);
    tri(P(u,.078,1.89),P(u+.021,.085,1.935),P(u+lean,.015,2.05+run),
      tint(straw,.78+.53*rnd()));
  }
  // A low, uneven forkful against one side of the box.
  const side=rnd()>.5?1:-1,u=side*(width/2-.64),v=(rnd()-.5)*1.7;
  const a=.28+rnd()*.19,b=.45+rnd()*.58,h=.13+rnd()*.16;
  const pt=(t,r,y)=>P(u+a*r*Math.cos(t),y,v+b*r*Math.sin(t));
  for(let i=0;i<12;i++) {
    const t=i*TAU/12;
    tri(pt(t,1,.061),pt(t+TAU/12,1,.061),P(u,h,v),tint(straw,.75+rnd()*.3));
  }
  for(let i=0;i<52;i++) {
    const t=rnd()*TAU,r=rnd(),d=.061+(h-.061)*(1-r);
    tri(pt(t,r+.22,d-.021),pt(t+.26,r,d+.011),pt(t+.11,r-.21,d+.05),tint(straw,.73+rnd()*.63));
  }
}

// Broken arcs of shod hoof prints, irregular in spacing and pressure.
function tracks({P},L,rnd) {
  for(const s of signs) {
    let v=(rnd()-.5)*1.55;
    for(let u=-L*.42+rnd();u<L*.42;u+=.83+rnd()*.68) {
      v=Math.max(-1.44,Math.min(1.44,v+(rnd()-.5)*.55));
      if(rnd()<.41) continue;
      const z=v+s*.22,angle=(rnd()-.5)*.69+(s<0?Math.PI:0);
      const pt=(i,r)=>P(u+Math.cos(angle+i*.466)*r,.004,z+Math.sin(angle+i*.466)*r*.86);
      const col=tint(0x674f3c,.79+rnd()*.47);
      for(let i=-5;i<5;i++) if(rnd()>.18)
        quad(pt(i,.09),pt(i+1,.09),pt(i+1,.066),pt(i,.066),col);
    }
  }
}

// A stable fork and corn broom resting against the end wall, inside the
// bench footprint. Thin iron tines curve away from the socket.
function yardTools({block,strip},w,broom) {
  const x=(broom?-1:1)*(w/2-.34),v=.57;
  for(const z of [v,v+.026]) strip([x,.31,z],[x*.78,1.96,z],.042,honey);
  if(broom) {
    for(let i=-10;i<=10;i++) strip([x+i*.006,.56,v+.056],[x+i*.019,.036,v+.074],.023,
      tint(straw,.84+.22*Math.cos(i*6.9)));
    for(const h of [.388,.438]) block(x,h,v+.037,.21,.021,.083,walnut);
  } else {
    block(x,.31,v,.36,.034,.064,iron);
    for(let i=-2;i<=2;i++) {
      block(x+i*.084,.079,v,.015,.241,.024,iron);
      block(x+i*.084,.049,v+.043,.014,.036,.109,iron);
    }
  }
}

function bed({P,block},w,rnd) {
  surface(117);
  block(0,.004,0,w-.1,.058,4.06,straw);
  surface(0);
  for(let i=0;i<156;i++){
    const u=(rnd()-.5)*(w-.33),v=(rnd()-.5)*3.92, a=rnd()*TAU;
    const x=.129*Math.sin(a),z=.129*Math.cos(a);
    tri(P(u+x,.064,v+z),P(u-x,.064,v-z),P(u+z*.25,.068+rnd()*.049,v-x*.25),
      tint(straw,.64+rnd()*.85));
  }
}
function manger(f,w) {
  const {block,round,P}=f;
  feedMarks(f,w);
  block(-.34,.72,0,w-.89,.21,.53,oak);
  block(-.34,.93,0,w-1.03,.025,.46,straw);
  for(const s of signs) {
    block(-.34,.89,s*.266,w-.82,.14,.05,honey);
    block(s*(w/2-.52),.05,0,.106,.68,.38,walnut);
  }
  round(w/2-.41,.03,0,.209,.42,.25,iron);
  round(w/2-.41,.45,0,.222,.01,.222,0x608187);
  const left=-w/2+.37;
  block(left+.52,1.63,-.224,1.16,.077,.166,walnut);
  for(const s of signs) block(left+.52+s*.521,1.62,.006,.075,.098,.525,walnut);
  for(let j=0;j<28;j++){
    const x=left+.023+j*.037,y=1.64+.082*Math.sin(j*7.83);
    tri(P(x,1.126,-.083),P(x+.16,1.29,-.015),P(x+.08,y,.123),tint(straw,.86+.23*Math.cos(j*3.258)));
  }
  block(left+.52,1.64,.26,1.16,.08,.067,walnut);
  for(let j=0;j<8;j++) {
    const x=left+j*.148;
    quad(P(x,1,-.15),P(x+.03,1,-.15),P(x+.03,1.67,.25),P(x,1.67,.25),iron);
    tri(P(x,1.23,-.09),P(x+.157,1.4,.049),P(x-.08,1.7,.125),tint(straw,j%2?.89:1.13));
  }
}
function partition({P,block}) {
  block(0,.045,0,.102,1.34,4.11,oak);
  const random=useMarks(P);
  for(const s of signs) {
    const z=(random()-.5)*1.67;
    for(let j=0;j<42;j++)
      scrape((v,b)=>P(.054*s,b,v),z+(random()-.5)*1.33,.23+random()*.73,
        .018+random()*.138,.006+.013*random(),random()*1.42,j%3?0x60422d:0xb88254);
  }
  block(0,1.38,0,.14,.093,4.16,honey);
  for(let i=0;i<16;i++) block(0,1.47,-2+i*.249,.022,.772,.026,iron);
  block(0,2.24,-.088,.07,.077,3.97,pine);
  for(let i=1;i<8;i++) for(const s of signs) {
    const z=i*.513-2.06, x=.052*s;
    quad(P(x,.065,z),P(x,.065,z+.014),P(x,1.38,z+.014),P(x,1.38,z),walnut);
  }
}
function stall(f,w,coat,number,direction) {
  const {block,round,strip,loop}=f;
  surface(112);
  const bar=coat===-1?oak:pine;
  block(0,.11,2.01,w-.18,1,.079,bar);
  for(const y of [.13,1.09]) block(0,y,2.009,w-.08,.102,.134,honey);
  const n=Math.ceil(w/.18);
  for(let i=1;i<n;i++) block(w*(i/n-.5),.229,2.052,.009,.863,.01,walnut);
  strip([-.63,.245,2.072],[.64,1.077,2.072],.094,honey);
  for(const s of signs) {
    const u=s*(w/2-.087);
    block(u,0,2,.167,1.43,.181,pine);
    round(u,1.43,2,.116,.071,.062,brass);
    round(u,1.5,2,.06,.102,.026,brass);
    block(s*.708,.17,2.067,.103,1,.049,honey);
    for(const y of [.32,.87]) block(s*.595,y,2.098,.33,.062,.026,iron);
    if(s>0) {
      block(1.04,.84,2.073,.43,.156,.054,brass);
      block(1.04,.862,2.103,.38,.109,.017,walnut);
      // Letter the brass plates in the direction seen from the aisle.
      const digits=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI'][number-1];
      for(let i=0;i<digits.length;i++) {
        const x=1.04+direction*(i+.5-digits.length/2)*.069;
        const c=digits[i];
        if(c==='I') block(x,.881,2.114,.013,.071,.005,linen);
        else for(const j of signs)
          strip([x+(c==='X'?-j*.024:0),.881,2.114],[x+j*.024,.951,2.114],.012,linen);
      }
    } else loop(u,1.07,2.105,.067,.067,.014,brass,10);
  }
  for(let j=0;j<3;j++) block(-1.06,.91+j*.068,2.112,.34,.052,.041,leather);
  if(coat===3 || coat===-1){
    block(-1.06,.519,2.13,.64,.693,.068,0x643637);
    block(-1.06,.614,2.17,.64,.053,.011,linen);
  }
  surface(0);
}

function wheel(f,u,y,v,r,colour) {
  const {loop,strip,block}=f;
  // Ash felloes and a shrunk-on iron tyre. Return the tread so the
  // wheel is still visible edge-on from the coach-house doors.
  const pt=(i,r,d)=>f.P(u+r*Math.cos(TAU*i/28),y+r*Math.sin(TAU*i/28),v+d);
  for(let i=0;i<28;i++){
    quad(pt(i,r,-.04),pt(i+1,r,-.04),pt(i+1,r,.04),pt(i,r,.04),iron);
    quad(pt(i,r-.094,-.04),pt(i+1,r-.094,-.04),pt(i+1,r-.094,.04),pt(i,r-.094,.04),colour);
  }
  for(const s of signs) {
    loop(u,y,v+s*.04,r-.094,r-.094,.075,colour,28);
    loop(u,y,v+s*.04,r-.019,r-.019,.019,iron,28);
    loop(u,y,v+s*.041,r-.078,r-.078,.008,brass,28);
  }

  for(let i=0;i<7;i++){
    const a=i*Math.PI/7,x=Math.cos(a)*(r-.056),h=Math.sin(a)*(r-.056);
    strip([u-x,y-h,v],[u+x,y+h,v],.041,colour);
  }
  block(u,y-.097,v,.193,.194,.31,iron);
  block(u,y-.055,v,.11,.11,.334,brass);
}
function vehicle(f,wheelFrame,k) {
  const {block,round}=f, paint=[0x203c3e,0x632b2a,0x30404e][k];
  const running=k===1?oak:0x632a22;
  // Rear axle and lower fore-carriage with folded leaf springs.
  for(const s of signs){
    const z=s*1.16,r=s>0?.55:.706;
    block(0,r-.048,z,1.88,.108,.12,iron);
    for(const a of signs) {
      const x=a*.66;
      for(let i=0;i<4;i++) block(x,r+.03+i*.042,z,.1,.031,.49+.153*i,iron);
      for(const t of signs) block(x,r+.164,z+t*.429,.069,.89-r,.082,iron);
      wheel(wheelFrame,z,r,a*.9,r,running);
    }
    block(s*.57,.842,0,.131,.172,3.68,running);
    block(s*.816,.55,.017,.33,.075,1.04,iron);
    for(const z of [-.4,.4]) block(s*.718,.55,z,.047,.48,.059,iron);
    block(s*.59,.572,2.054,.084,.081,2.16,running);
    block(s*.59,.57,3.036,.092,.087,.137,brass);
  }
  block(0,.978,-.16,1.47,.377,3.36,paint);
  block(0,1.355,-.16,1.5,.028,3.392,brass);
  block(0,1.39,1.072,1.45,.236,.62,leather);
  block(0,1.55,.749,1.46,.43,.115,leather);
  block(0,1.934,.749,1.47,.081,.125,walnut);
  for(const s of signs) {
    const x=s*.76;
    round(x,1.31,1.436,.044,.36,.04,iron);
    round(x,1.67,1.436,.116,.246,.113,linen,6);
    round(x,1.916,1.436,.152,.102,.034,brass,6);
    block(x,1.008,-.512,.041,.316,.82,running);
    for(const t of signs) {
      for(const h of [1.057,1.285]) block(x+s*.021,h,-.512,.012,.011,.725,brass);
      block(x+s*.021,1.057,-.512+t*.362,.014,.239,.013,brass);
    }
    block(x,1.244,-.27,.053,.042,.176,brass);
  }
  if(k===2) {
    for(const s of signs) {
      block(0,1.384,-.55+s*.756,1.38,.171,.56,0x7f442d);
      block(0,1.51,-.55+s*1.01,1.39,.42,.109,leather);
      block(s*.713,1.383,-.55,.081,.39,2.16,paint);
    }
  } else {
    block(0,1.38,-.573,1.343,.86,2.422,0x445755);
    for(const z of [-1.726,.566]) {
      block(0,1.379,z,.057,.864,.168,paint);
      block(0,1.387,z,1.299,.064,.182,paint);
    }
    for(const s of signs) {
      for(const a of [-1.785,-1.038,-.134,.626]) block(s*.672,1.381,a,.108,.94,.098,paint);
      for(const a of [-1.73,.565]) block(s*.46,1.392,a,.14,.826,.154,0xae8e5b);
      for(const a of [-1.719,-1.077,-.088,.541]){
        for(let i=0;i<5;i++){
          const z=a+(a< -1.5||a>0?-1:1)*Math.sin(i*1.26)*.018;
          block(s*(.68+.002*i),1.405+i*.16,z,.018,.16,.087+.062*Math.abs(i-1.5),i===1?brass:0xc79965);
        }
      }
      block(s*.684,1.425,-.577,.022,.062,2.314,paint);
      block(s*.684,2.144,-.577,.022,.068,2.314,paint);
    }
    block(0,2.225,-.573,1.56,.092,2.573,paint);
    block(0,2.317,-.573,1.527,.041,2.561,brass);
    block(0,2.358,-.573,1.478,.083,2.512,iron);
    for(const s of signs) block(.65*s,2.441,-.66,.037,.124,1.9,iron);
  }
}

// Saddle tree, skirts, leathers, irons, and the striped numnah beneath.
function saddle({P,block,loop},colour) {
  const r=useMarks(P);
  const hide=tint(0x673924,.75+.42*r());
  const edge=tint(0xa86a3e,.77+.32*r());
  const seat=(i,j)=>{
    const a=i/5,b=j/4,flare=.178+.091*(1-a)*.5-.045*Math.cos(a*3);
    return P(b*flare,1.234+.077*a*a-.019*a-.065*b*b,a*(.332-.044*b*b));
  };
  // Raised cantle, narrow waist and rolled binding on the front and rear.
  surface(0);
  block(0,1.02,0,.406,.156,.59,walnut);
  for(let i=-5;i<5;i++) for(let j=-4;j<4;j++)
    quad(seat(i,j),seat(i+1,j),seat(i+1,j+1),seat(i,j+1),tint(hide,.99+.21*Math.cos(j*.61)*Math.cos(i*.32)));
  const drop=(p,h)=>[p[0],p[1]-h,p[2]];
  for(const s of signs) {
    for(let j=-4;j<4;j++) {
      const a=seat(5*s,j),b=seat(5*s,j+1);
      quad(a,b,drop(b,.014),drop(a,.014),edge);
      quad(drop(a,.014),drop(b,.014),drop(b,.153),drop(a,.153),hide);
    }
    for(let i=-5;i<5;i++) {
      const a=seat(i,4*s),b=seat(i+1,4*s);
      quad(a,b,drop(b,.15),drop(a,.15),hide);
    }
    const hem=(i,d)=>P(s*.237,.57+d+.046*Math.sin(1.36*i)+.021*Math.cos(i*2),i*.063);
    for(let i=-6;i<6;i++) {
      const top=j=>P(.222*s,1.135,j*.063);
      quad(hem(i,0),hem(i+1,0),top(i+1),top(i),tint(colour,.96+.085*Math.sin(i*1.36)));
      quad(hem(i,.061),hem(i+1,.061),hem(i+1,.082),hem(i,.082),linen);
    }
    // Curved knee flap, lighter rubbed welt and a line of saddle stitching.
    const flap=(i,k)=>P(s*(.271+.017*Math.sin(i*Math.PI/16)),1.144-(.427+k)*Math.sin(i*Math.PI/16),
      .025+(.291+k)*Math.cos(i*Math.PI/16));
    for(let i=0;i<16;i++) {
      tri(P(s*.262,1.177,.025),flap(i,0),flap(i+1,0),tint(hide,1+.23*Math.sin(i*.23)));
      quad(flap(i,0),flap(i+1,0),flap(i+1,.012),flap(i,.012),edge);
      quad(flap(i,-.012),flap(i+.43,-.012),flap(i+.43,-.007),flap(i,-.007),0xc6a376);
    }
    const at=(z,b,t=0)=>P(s*(.31+t),b,z);
    const foot=.46+.086*r();
    for(const a of signs) {
      const z=.042*a;
      quad(at(z-.015,1.17),at(z+.015,1.17),at(z+.015,foot+.19),at(z-.015,foot+.19),edge);
      for(let j=0;j<5;j++) {
        const b=.831+.049*j;
        quad(at(z-.005,b,.003),at(z+.005,b,.003),at(z+.005,b+.011,.003),at(z-.005,b+.011,.003),walnut);
      }
    }
    const bow=(i,k)=>at((.122+k)*Math.cos(i*Math.PI/10),foot+(.204+k)*Math.sin(i*Math.PI/10),.008);
    for(let i=0;i<10;i++) quad(bow(i,0),bow(i+1,0),bow(i+1,.017),bow(i,.017),i<4?0x918975:iron);
    block(s*.316,foot-.009,0,.079,.023,.282,iron);
    block(s*.316,foot+.191,0,.04,.036,.128,brass);
  }
  loop(0,.952,.397,.137,.22,.027,leather);
}
function leatherwork(f,w,saddles) {
  const {block,loop,strip}=f, n=Math.floor(w/(saddles?1.18:.824));
  if(saddles) {
    for(const s of signs) block(s*w*.43,1.06,-.482,.112,.32,.25,walnut);
    block(0,1.046,-.535,w,.078,.187,walnut);
  }
  block(0,1.227,-.389,w,.235,.193,oak);
  if(!saddles) block(0,1.934,-.366,w,.184,.126,walnut);
  for(let j=0;j<n;j++) {
    const u=w*((j+.5)/n-.5);
    if(saddles){
      block(u,1.036,-.097,.152,.283,.72,honey);

      saddle({
        P:(x,y,z)=>f.P(u+x,y,z),
        block:(x,...args)=>block(u+x,...args),
        loop:(x,...args)=>loop(u+x,...args)
      },[0x883c32,0x334b5e,pine][j%3]);
      continue;
    }
    block(u,1.99,-.168,.074,.072,.435,honey);
    const bridle=j%3===1;
    loop(u,1.473,-.023,.203,.443,bridle?.031:.105,leather);
    loop(u,1.493,-.019,.249,.491,.026,bridle?oak:brass);
    for(const s of signs){
      const x=u+s*.226;
      strip([x,1.495,.029],[u+s*.134,.526,.029],.043,leather);
      // Open buckles, leather keepers and the holes below each tongue.
      const bx=x-.009*s;
      for(const t of signs) {
        block(bx+.04*t,1.345,.043,.012,.115,.028,brass);
        block(bx,1.395+.054*t,.043,.085,.012,.027,brass);
      }
      strip([bx,1.445,.061],[bx-s*.006,1.382,.061],.011,0xc69e54);
      block(bx-.012*s,1.29,.04,.066,.025,.025,oak);
      for(let k=0;k<6;k++) {
        const b=1.23-.057*k;
        block(x-s*(1.495-b)*.095,b,.036,.009,.014,.008,0x1e1512);
      }
      strip([x+s*.017,1.489,.032],[u+s*.151,.526,.032],.004,0x99643c);
      loop(u+s*.134,.575,.051,.065,.065,.015,iron,12);
    }
    if(bridle) {
      for(const s of signs) {
        strip([u+s*.134,.563,.078],[u,.524,.078],.022,0x989281);
        // Reins doubled over the hook, with the weight of the bit below.
        const rein=i=>[u+s*(.13+.18*Math.sin(i*.29)),.57+1.4*i/11,.091+.061*Math.sin(i*.31)];
        for(let i=0;i<11;i++) strip(rein(i),rein(i+1),.022,leather);
      }
      loop(u,.523,.08,.02,.016,.009,iron,8);
    }
    else loop(u,.915,.052,.158,.532,.019,walnut);
  }
}
function bench({block,round,P:fPoint},w,rnd) {
  for(const s of signs) for(const t of signs) block(s*(w/2-.16),0,t*.405,.111,.91,.11,walnut);
  block(0,.846,0,w,.106,1.027,oak);
  block(0,.183,0,w-.31,.058,.812,honey);
  block(0,.947,-.457,w,.176,.067,walnut);
  for(let j=0;j<6;j++) {
    const x=((j+.5)/6-.5)*(w-.37),z=rnd()*.492-.22;
    const h=.11+rnd()*.098;
    if(j%2){
      round(x,.952,z,.082,h,.085,0x415045);
      round(x,.952+h,z,.088,.032,.035,0x415045);
      round(x,.984+h,z,.032,.067,.031,honey);
    } else {
      block(x,.952,z,.262,.047,.11,walnut);
      block(x,.999,z,.273,.042,.114,honey);
      block(x,1.041,z,.11,.031,.047,leather);
    }
  }
  // A halter left halfway through its cleaning; a cotton rag over the edge.
  const rag=w*.24;
  block(rag,.953,.384,.406,.019,.297,linen);
  for(let i=0;i<7;i++) {
    const h=.23+.047*Math.sin(i*1.5);
    block(rag+.058*(i-3),.96-h,.521,h*.02+.057,h,.023,i===1||i===5?0x535b58:linen);
  }
  const band=(q,r)=>fPoint(Math.cos(q)*r-.19*w,.962,.235+.46*r*Math.sin(q));
  for(let i=0;i<22;i++){
    const a=i*TAU/22,b=a+TAU/22;
    quad(band(a,.258),band(b,.258),band(b,.32),band(a,.32),leather);
  }
  block(-.19*w,.961,.368,.083,.024,.064,brass);
  for(const side of signs) {
    const x=side*w*.38;
    round(x,.241,0,.19,.345,.223,oak);
    for(const y of [.298,.534]) round(x,y,0,.203+(y-.298)*.087,.037,.209+(y-.298)*.087,iron);
  }
}
function locker({block,loop},w,rnd) {
  const n=Math.max(1,Math.floor(w/1.35));
  for(let i=0;i<n;i++) {
    const a=w/n-.045, u=((i+.5)/n-.5)*w;
    block(u,.047,0,a,.952,.781,oak);
    block(u,1.002,0,a+.041,.077,.851,honey);
    for(const s of signs) {
      block(u+s*a*.43,.094,.386,.079,.901,.041,iron);
      block(u+s*a*.43,.085,-.393,.079,.93,.037,iron);
    }
    block(u,.782,.406,.095,.262,.053,iron);
    loop(u,.872,.439,.057,.063,.014,brass);
    if(rnd()>.5) for(let j=0;j<3;j++){
      const z=j*.091;
      block(u,1.08+z,0,a*.72-z,.095,.642,j===1?linen:pine);
    }
  }
}

function structure(p,f,L,D) {
  const {block,P}=f;
  const boxes=['stable','carriage','workhorses'].includes(p.id),h=p.h;
  const n=Math.round(L/3.75);
  // Read the actual local +v direction, including rotated ranges.
  // The plan lists entrances in visiting order, not along the wall.
  const [x,,z]=f.P(0,0,1);
  const axis=p.d>p.w?'x':'z',forward=axis==='x'?x-p.x:z-p.z;
  const face=s=>axis+(forward*s>0?'+':'-');
  const doors=p.doors.slice().sort((a,b)=>a[1]-b[1]);
  surface(112);
  for(let i=0;i<n;i++){
    const u=L*((i+.5)/n-.5);
    block(u,h-.236,0,.222,.235,D-.6,walnut);
    for(const s of signs) {
      if(p.doors.some(([side,x,w])=>side===face(s) && Math.abs(x-u)<w/2+.19)) continue;
      block(u,h-.338,s*(D/2-.789),.304,.101,.95,oak);
      block(u,h-.563,s*(D/2-.59),.162,.231,.364,walnut);
    }
  }
  for(const s of signs) {
    const v=s*(D/2-.403);
    block(0,h-.275,v,L-.64,.268,.154,oak);
    // Leave the thresholds clear, including the small rear wicket.
    let start=-L/2+.33;
    const plinth=end=>{
      if(end>start) block((start+end)/2,.018,v,end-start,.28,.155,walnut);
    };
    for(const [side,u,w] of doors) if(side===face(s)){
      plinth(u-w/2-.06);
      start=u+w/2+.06;
    }
    plinth(L/2-.33);
    if(!p.doors.some(([side])=>side===(p.d>p.w?'z':'x')+(s>0?'+':'-')))block(s*(L/2-.393),.018,0,.14,.274,D-.682,walnut);
    block(0,h-.433,s*D*.213,L-.65,.194,.172,walnut);
    if(p.id==='coach') block(s*7.35,h-.451,0,.286,.215,D-.64,oak);
    if(boxes){
      // Flush cast grates in the gutters behind the box sills.
      const z=s*(D/2-4.773);
      block(0,.002,z,L-.68,.009,.207,0x413b38);
      for(let i=0;i<L/.154-5;i++){
        const u=.37+i*.154-L/2;
        quad(P(u,.012,z-.097),P(u+.064,.012,z-.097),P(u+.064,.012,z+.097),P(u,.012,z+.097),0x81766a);
      }
    }
  }
  surface(0);
}
function lamp([x,y,z],h) {
  ring(x,y+3.158,z,.018,h-3.16,.018,iron,6);
  ring(x,y+2.608,z,.071,.099,.177,iron,8);
  surface(0,121);
  ring(x,y+2.707,z,.128,.31,.157,0xffdc93,8);
  surface(0);
  for(const s of signs) for(const t of signs) ring(x+s*.104,y+2.693,z+t*.104,.012,.348,.012,iron,4);
  ring(x,y+3.017,z,.208,.102,.085,iron,8);
  ring(x,y+3.119,z,.095,.071,.067,brass,8);
}

export function buildStud(p,y,rigs=[]) {
  const long=p.d>p.w, coach=p.id==='coach', rnd=randomStream(1906+p.x);
  const L=long?p.d:p.w,D=long?p.w:p.d;
  const point=(u,b,v)=>long?[p.x+(coach?-v:v),y+b,p.z+u]:[p.x+u,y+b,p.z+v];
  structure(p,frame(point,long),L,D);
  const debris=randomStream(39247+p.x*57-p.z*11);
  const occupied=['stable','carriage','workhorses'].includes(p.id);
  if(occupied) tracks(frame(point,long),L,debris);
  else if(coach||p.id==='harness') passageWear(frame(point,long),p,D);
  let number=0;
  for(const [kind,x,z,w,d,coat,side] of p.items) {
    const u=long?z:x, v=long?(coach?-x:x):z;
    const a=long?d:w, b=long?w:d, dir=v>0?-1:1;
    const local=(du=0,dv=0,s=dir)=>frame((i,h,j)=>point(u+du+i,h,v+dv+j*s),long);
    const across=frame((i,h,j)=>point(u-Math.sign(u)*j,h,v+i),!long);
    const f=local();
    switch(kind){
      case 'wall':
        f.block(0,0,0,a,p.h,b,0xdac5a6);
        f.block(0,0,0,a+.05,.23,b,walnut);
        f.block(0,2.46,0,a+.11,.19,b,honey);
        break;
      case 'chair':
        for(const s of signs)for(const t of signs)
          f.block(s*.244,0,t*.228,.055,t<0?.95:.43,.055,walnut);
        f.block(0,.418,0,.57,.068,.51,oak);
        f.block(0,.486,0,.52,.045,.46,p.id==='orders'?pine:honey);
        for(let j=-2;j<=2;j++)f.block(j*.078,.49,-.23,.035,.42,.035,oak);
        f.block(0,.89,-.23,.56,.108,.056,walnut);
        break;
      case 'wash':
        for(const s of signs)for(const t of signs)f.block(s*.585,0,t*.294,.074,.85,.074,oak);
        f.block(0,.79,0,1.32,.085,.75,honey);
        f.block(0,.14,0,1.22,.055,.61,oak);
        f.block(0,.875,-.34,1.32,.27,.066,oak);
        f.round(-.18,.875,0,.139,.147,.266,linen,14);
        f.round(-.18,1.022,0,.267,.018,.269,0x34577b,14);
        f.round(-.18,1.04,0,.245,.005,.245,0xaab8b1,14);
        f.round(.387,.875,-.04,.12,.203,.135,linen);
        f.round(.387,1.078,-.04,.135,.119,.072,linen);
        f.round(.387,1.197,-.04,.072,.114,.094,linen);
        f.loop(.51,1.13,-.04,.072,.11,.021,linen,10);
        f.block(-.489,.521,.384,.237,.364,.026,linen);
        f.block(-.489,.57,.4,.237,.024,.012,pine);
        f.round(.2,.195,0,.17,.32,.225,oak);
        for(const y of [.24,.45])f.round(.2,y,0,.167+y*.118,.025,.175+y*.118,iron);
        break;
      case 'rugRail':
        for(const s of signs){
          f.block(s*1.51,0,0,.11,1.92,.11,walnut);
          f.block(s*1.51,0,0,.175,.088,.83,oak);
          f.round(s*1.51,1.92,0,.081,.075,.04,brass,7);
          const u=s*.727,c=s>0?pine:0x75342a;
          f.block(u,1.72,0,1.28,.092,.265,c);
          for(const t of signs){
            f.block(u,.643+.138*t,t*.105,1.28,1.11-.138*t,.057,c);
            for(const h of [.06,.13])f.block(u,.643+.138*t+h,t*.137,1.26,.035,.012,linen);
          }
          for(const t of signs)f.block(u+.53*t,.92,.144,.051,.87,.036,leather);
          f.block(u+.53,.98,.17,.083,.08,.017,brass);
        }
        f.block(0,1.68,0,3.15,.094,.091,oak);
        break;
      case 'coachChest':
        f.block(0,.04,0,1.63,.71,.85,leather);
        f.block(0,.75,0,1.655,.106,.88,walnut);
        for(const s of signs){
          f.block(s*.54,.855,0,.098,.026,.87,iron);
          f.block(s*.54,.05,.44,.094,.82,.043,iron);
          f.block(s*.54,.67,.47,.111,.123,.023,brass);
          f.block(s*.836,.4,0,.074,.06,.29,brass);
        }
        f.block(0,.941,0,1.09,.038,.56,pine);
        f.block(0,.855,0,1.12,.086,.588,0x854337);
        f.block(.25,.977,0,.102,.009,.56,honey);
        break;
      case 'curry':
        f.block(0,.045,0,1.46,.61,.75,pine);
        f.block(0,.655,0,1.52,.078,.8,oak);
        f.block(0,.52,.39,.16,.171,.037,brass);
        for(const s of signs){
          f.block(.55*s,.046,.384,.072,.61,.02,iron);
          f.block(.55*s,.73,0,.072,.013,.78,iron);
        }
        f.block(-.25,.733,0,.37,.085,.16,walnut);
        for(let j=-4;j<=4;j++)f.block(-.25+j*.039,.818,0,.026,.06,.15,straw);
        f.loop(.26,.823,0,.096,.083,.021,iron,10);
        f.block(.435,.813,0,.211,.05,.045,honey);
        break;
      case 'oatBin':
        f.block(0,.03,0,2.24,.93,1.04,oak);
        for(const s of signs) {
          f.block(1.08*s,.07,0,.1,.96,1.13,walnut);
          f.block(0,.92,.52*s,2.27,.096,.12,honey);
        }
        for(let j=-4;j<=4;j++)f.block(.22*j,.04,.524,.016,.88,.022,walnut);
        f.block(-.51,.964,0,.99,.063,.975,walnut);
        f.block(.51,.963,0,.99,.016,.92,straw);
        f.round(-.54,1.027,0,.162,.271,.183,honey,10);
        f.round(-.54,1.298,0,.187,.022,.184,iron,10);
        f.round(-.54,1.32,0,.162,.003,.162,straw,10);
        f.loop(-.34,1.18,0,.076,.089,.018,iron,10);
        break;
      case 'files':
        f.block(0,0,0,a,2.57,b,walnut);
        for(let j=0;j<5;j++){
          const h=.26+j*.445;
          f.block(0,h,.4,a,.066,.19,honey);
          for(let i=-5;i<=5;i++) {
            const u=.31*i;
            f.block(u,h+.07,.455,.275,.337,.083,[pine,leather,oak,walnut][(i+5+j)%4]);
            f.block(u,h+.24,.503,.179,.084,.014,linen);
          }
        }
        break;
      case 'desk':
        for(const s of signs)for(const t of signs)f.block(s*1.38,0,t*.43,.115,.79,.11,walnut);
        f.block(0,.68,0,3.16,.124,1.17,oak);
        f.block(0,.807,0,1.64,.016,.9,pine);
        for(const s of signs)f.block(s*.29,.827,.02,.56,.014,.67,linen);
        for(let j=0;j<10;j++)f.block(-.29,.842,-.21+.041*j,.39,.003,.006,leather);
        f.round(.97,.806,-.1,.13,.12,.088,iron);
        f.strip([.97,.903,-.1],[1.14,1.24,-.1],.028,linen);
        for(let j=0;j<4;j++)f.block(-1.14,.81+.079*j,.06,.55,.075,.67,j%2?pine:leather);
        break;
      case 'bed':
        for(const s of signs){
          f.block(0,.24,s*1.04,1.3,.57,.09,oak);
          for(const t of signs)f.block(t*.61,0,s*1.05,.1,.99,.1,walnut);
        }
        f.block(0,.37,0,1.31,.24,2,linen);
        f.block(0,.615,-.22,1.32,.08,1.49,pine);
        f.block(0,.614,.76,.96,.13,.45,linen);
        for(const s of signs)f.block(0,.696,.29+s*.053,1.32,.009,.037,honey);
        break;
      case 'oats':
        for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
          const h=.72+rnd()*.32;
          f.round(.86*i,0,.94*j,.36,h,.39,0xb59562,8);
          f.round(.86*i,h,.94*j,.39,.14,.09,0xd2b884,8);
          f.round(.86*i,h+.14,.94*j,.09,.054,.074,leather,6);
        }
        break;
      case 'gallery':
        for(let j=0;j<4;j++){
          f.block(.98-j*.67,0,0,.67,.24+j*.22,19.65,oak);
          f.block(.98-j*.67,.24+j*.22,0,.66,.055,19.65,honey);
        }
        for(let j=-9;j<=9;j++)f.block(1.36,.2,j,.064,1.04,.064,pine);
        f.block(1.36,1.24,0,.099,.08,18.2,walnut);
        break;

      case 'stall': {
        bed(f,a,rnd);
        sweepings(f,a,debris,false);
        partition(local(side*(a/2-.075)));
        if(v>0) partition(local(-side*(a/2-.075)));
        stall(f,a,coat,++number,long?dir:-dir);
        boxMarks(f,a,coat>=0);
        manger(local(0,-dir*1.75),a-.17);
        if(coat>=0) horse(f,coat,p.id==='workhorses',rnd,rigs);
        break;
      }
      case 'partition': partition(f); break;
      case 'manger': {
        bed(local(0,1.75),a+.29,rnd);
        sweepings(local(0,1.75),a+.29,debris,true);
        manger(f,a);
        break;
      }
      case 'vehicle': vehicle(local(0,0,1),across,coat); coachMarks(local(0,0,1)); break;
      case 'wheels':
        for(let i=-1;i<=1;i++) {
          wheel(f,i*1.58,.68,0,.68,oak);
          f.block(i*1.58,.012,0,1.18,.081,.57,walnut);
        }
        break;
      case 'pillar':
        f.block(0,0,0,.224,p.h,.224,pine);
        for(const h of [.04,p.h-.52]) f.block(0,h,0,.278,.27,.278,iron);
        break;
      case 'bench':
        bench(across,b,rnd);
        if(p.id==='harness') saddler(across,b);
        if(occupied) yardTools(across,b,u>0);
        break;
      case 'farrier':
        // A cold-shoeing stand between the broad doors. Hot work stays
        // at the smithy on the farm, well clear of the straw.
        f.round(0,0,.16,.29,.57,.24,oak,11);
        f.round(0,.47,.16,.258,.055,.254,iron,11);
        f.block(0,.57,.16,.34,.06,.23,iron);
        f.block(0,.63,.16,.19,.14,.13,iron);
        f.block(0,.77,.16,.48,.08,.179,iron);
        f.block(.28,.803,.16,.13,.04,.096,iron);
        f.block(0,1.4,-.55,1.55,.42,.085,oak);
        for(const x of [-.54,-.28,0,.28,.54]) {
          f.block(x,1.55,-.49,.025,.025,.14,iron);
          for(let j=0;j<10;j++) {
            const pt=k=>[x+.081*Math.cos(k*TAU/20),1.486+.084*Math.sin(k*TAU/20),-.447];
            f.strip(pt(j),pt(j+1),.029,iron);
          }
          for(const s of signs) f.block(x+s*.08,1.377,-.447,.03,.113,.025,iron);
        }
        for(const s of signs) {
          f.block(.13*s,.99,-.48,.03,.404,.029,honey);
          f.block(.13*s,1.39,-.475,.136,.069,.061,iron);
        }
        break;
      case 'locker':
        locker(a>b?f:across,Math.max(a,b),rnd);
        if(p.id==='workhorses') {
          // Hang the traces above the bins in the working stable.
          f.block(0,2.218,-.453,a,.144,.22,oak);
          for(const s of signs) {
            const x=s*.34;
            f.block(x,2.208,-.316,.075,.071,.32,honey);
            f.loop(x,1.892,-.264,.164,.339,.046,leather);
            f.loop(x,1.89,-.258,.179,.352,.011,brass);
            for(const k of signs) {
              f.strip([x+k*.161,2.013,-.228],[x+k*.198,1.381,-.228],.037,walnut);
              f.loop(x+k*.198,1.388,-.221,.038,.047,.013,iron);
            }
          }
        }
        break;
      case 'saddles': leatherwork(across,b,true); break;
      case 'collars': leatherwork(f,a,false); break;
      case 'stand':
        for(const t of signs) for(const s of signs) f.block(t*.215,0,s*.311,.086,1.034,.086,honey);
        saddle(f,leather);
        break;
    }
  }
  for(const [x,z] of p.lamps)lamp([p.x+x,y,p.z+z],p.h);
}

// Local marks are tied to the fitting, independently of the horse pose
// and the bedding stream. A return visit restores the same wear.
function useMarks(P) {
  const [x,,z]=P(0,0,0);
  return randomStream(Math.round(x*12917+z*7117));
}
function scrape(pt,u,v,len,width,a,c) {
  const x=Math.cos(a),z=Math.sin(a);
  tri(pt(u-x*len,v-z*len),pt(u-z*width,v+x*width),pt(u+x*len,v+z*len),c);
}
function boxMarks({P,block,strip},w,occupied) {
  const r=useMarks(P);
  surface(0);
  // Short, overlapping patches of exposed oak along the top rail.
  const centre=(r()-.5)*(w-.98);
  for(let j=0;j<26;j++) {
    const u=centre+(r()-.5)*.61;
    scrape((x,z)=>P(x,1.195,z),u,1.976+r()*.067,.024+r()*.078,.013,.24*r(),
      j%4?0xd2ae76:0x895935);
    if(j%2) tri(P(u,1.191,2.079),P(u+.028,1.191,2.079),P(u-.008,1.18-r()*.048,2.079),0x926339);
  }
  for(const s of signs) {
    // Kicks and hoof scuffs low down.
    for(let j=0;j<23;j++) {
      const x=s*(.09+r()*.55),b=.26+r()*.43;
      scrape((i,h)=>P(i,h,2.059),x,b,.027+r()*.093,.005+r()*.012,.62+r()*.89,
        j%3?occupied?0x68664b:0x996b45:0x392c21);
    }
    for(const b of [.32,.87]) for(const k of [-1,1])
      block(s*.595+k*.116,b+.017,2.114,.024,.024,.009,0x927750);
    const post=s*(w/2-.087);
    block(post,.013,2,.176,.157,.195,iron);
    for(let i=0;i<6;i++) {
      const u=post+.09*(r()-.5);
      strip([u,.18,2.094],[u+.01,.22+r()*.23,2.094],.012,0x937047);
    }
  }
  // A sliding bolt and the fixed keeper on the closing stile.
  block(-.69,.745,2.112,.389,.036,.035,iron);
  for(const x of [-.82,-.64]) block(x,.724,2.113,.04,.078,.051,0x686151);
  block(-.545,.696,2.137,.028,.074,.027,brass);
}
function feedMarks({P,block,round},w) {
  const r=useMarks(P),x=w/2-.41;
  surface(0);
  // Oats left in the corners and lip wear at the centre of the feed box.
  for(let i=0;i<68;i++) {
    const u=-.34+(i%2?1:-1)*(w-1.13)*.5*(1-r()**2),v=.405*(r()-.5);
    scrape((a,b)=>P(a,.959,b),u,v,.014,.009,r()*TAU,i%4?0xe3be76:0x93723c);
  }
  for(let i=0;i<22;i++)
    scrape((a,b)=>P(a,b,.294),-.34+(r()-.5)*Math.min(1.14,w-1.16),1.004,
      .021+.076*r(),.021,r()*.34, i%3?0xe2bb80:0x815839);
  // Rolled pail rim, a folded-down bail and mineral marks near the water.
  round(x,.424,0,.257,.024,.258,0x827b6a,14);
  round(x,.449,0,.232,.013,.232,0x516b6a,14);
  for(const s of signs) block(x+s*.239,.343,.018,.038,.055,.055,iron);
  for(let j=0;j<12;j++) {
    const pt=(i,t)=>P(x+(.24+t)*Math.cos(i*Math.PI/12),.374-(.184+t)*Math.sin(i*Math.PI/12),
      .029+.232*Math.sin(i*Math.PI/12));
    quad(pt(j,0),pt(j+1,0),pt(j+1,.014),pt(j,.014),0x797368);
  }
  for(let j=0;j<9;j++) {
    const u=x-.122+r()*.244;
    scrape((a,b)=>P(a,.465,b),u,(r()-.5)*.189,.013+r()*.03,.004,.16,0x92a59b);
  }
}
function coachMarks({P,block}) {
  const rng=useMarks(P);
  surface(0);
  for(const s of signs) {
    const x=s*.9;
    // Broken iron tyre traces and small grease spots under the axle ends.
    for(let i=0;i<38;i++) {
      const v=i*.127-1.6;
      scrape((a,b)=>P(a,.006,b),x+.055*Math.sin(v*1.6)+.055*(rng()-.5),v,
        .069+.13*rng(),.021+.034*rng(),1.54+.074*rng(),i%3?0x74604c:0x5a493a);
    }
    for(const t of signs) for(let i=0;i<18;i++)
      scrape((a,b)=>P(a,.009,b),s*.776+.243*(rng()-.5),t*1.16+.17*(rng()-.5),
        .012+.043*rng(),.008+.019*rng(),TAU*rng(),i%4?0x4a392b:0x30281f);
    // Ribbed step polished through at the outer edge by boot soles.
    for(let j=0;j<9;j++) block(.816*s,.624,(j-4)*.106,.302,.009,.019,0x554f42);
    for(let i=0;i<26;i++)
      scrape((a,b)=>P(a,.635,b),s*(.84+.1*rng()),.64*(rng()-.5),.036+.06*rng(),.012,1.5+.18*rng(),0x969284);
    for(let j=0;j<13;j++)
      scrape((v,b)=>P(s*.739,b,v),2.93*(rng()-.5)-.16,1.034+.17*rng(),.034+.07*rng(),.007,
        rng()*.13,0x886244);
  }
}
// Repairs and leather dressing on the bench. Keep the rag and coiled
// halter clear, and leave a usable strip for cutting a new billet.
function saddler({P,block,round},w) {
  const r=useMarks(P);
  surface(0);
  for(let j=0;j<70;j++) {
    const x=(r()-.5)*(w-.54),v=(r()-.5)*.68;
    scrape((u,z)=>P(u,.955,z),x,v,.045+r()*.159,.004+r()*.007,r()*2.6,j%3?0x5d3826:0xbe915d);
  }
  round(.028,.952,.32,.112,.043,.113,0x76582b,16);
  round(.028,.995,.32,.103,.009,.1,0xb99149,16);
  round(.028,1.004,.32,.084,.004,.082,0x735034,16);
  for(const s of signs) round(.25,.952,.242+s*.061,.046,.089,.046,s<0?0x9a7752:linen,10);
  block(.28,.957,.416,.418,.016,.056,leather);
  for(let j=0;j<6;j++) block(.14+j*.041,.973,.416,.013,.004,.012,0x211711);
}

// A coach rolls straight through the aperture before the shafts can
// swing round. In the saddlery the traffic converges on the two benches.
function passageWear({P},plan,D) {
  const coach=plan.id==='coach',r=useMarks(P);
  surface(0);
  for(const [,u,width] of plan.doors) {
    if(width<2) continue;
    for(const s of signs) for(let j=0;j<42;j++) {
      const t=r(),v=D/2-.62-t*(coach?6.78:3.36);
      const x=u+s*(coach?.9:.152)+(.12+t*.32)*(r()-.5);
      scrape((a,b)=>P(a,.005,b),x,v,coach?.08+.198*r():.041+.069*r(),
        .017+.028*r(),1.49+r()*(coach?.17:.44),tint(0x795f47,.87+.28*r()));
    }
  }
  if(!coach) for(const s of signs) {
    for(let j=0;j<115;j++) {
      const a=r()*TAU,t=Math.sqrt(r());
      const x=s*(3.86+.58*Math.cos(a)*t),z=-3.65+2.06*Math.sin(a)*t;
      scrape((u,v)=>P(u,.006,v),x,z,.038+.09*r(),.007+.019*r(),r()*2.6,
        j%3?0x75543a:0xb49873);
    }
    // Short curls of pared leather on the floor.
    for(let i=0;i<9;i++) {
      const x=s*(4.13+.36*r()),v=-5.25+3.23*r(),a=r()*TAU;
      const pt=(j,d)=>P(x+(.051+d)*Math.cos(a+j*.64),.01+.017*Math.sin(.67*j),v+(.051+d)*Math.sin(a+j*.64));
      for(let j=0;j<4;j++) quad(pt(j,0),pt(j,.013),pt(j+1,.013),pt(j+1,0),i%3?leather:honey);
    }
  }
}
