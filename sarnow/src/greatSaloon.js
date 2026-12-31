import {cover} from './upholstery.js';
import {palaceFloor} from './palaceThresholds.js';
// Plate XXXII, no. 2. The two lustres hang above the compass flowers.
// Keep the enfilade and both parquet fields clear for dancing.
import {carveShield} from './sarnRelief.js';
import {box,quad,ring,surface,tri,TAU} from './mesh.js';
import {turning} from './stairCraft.js';
import {storey} from './palaceStairs.js';

const gilt=0xb69560, light=0xd3ba8a, shade=0x755738, plaster=0xffefd3;
const celadon=0x9eb9aa, walnut=0x5d4032, velvet=0x694744, rose=0x815c56;
const both=[-1,1], use=id=>surface(id,3);
export const greatSaloonFurniture=[];
const draws=[];

// x across, z forward, y above the parquet. Only standing pieces
// contribute a footprint to the walking plan.
function piece(e,s,face,draw,w=0,d=0) {
  const [a,b]=({S:[1,0],N:[-1,0],E:[0,1],W:[0,-1]})[face];
  if(w) {
    const u=(a?w:d)/2,v=(a?d:w)/2;
    greatSaloonFurniture.push([e-u,s-v,e+u,s+v]);
  }
  draws.push(()=>{
    const p=(x,z,y)=>[s+a*z-b*x,palaceFloor+storey+y,-11-e-a*x-b*z];
    const B=(x,z,y,l,t,h,c)=>box(...p(x,z,y),a?t:l,h,a?l:t,c);
    const R=(x,z,y,r,h,q,c,n=8)=>ring(...p(x,z,y),r,h,q,c,n);
    function oval(x,z,y,rx,ry,c,n=16) {
      const edge=i=>p(x+rx*Math.cos(TAU*i/n),z,y+ry*Math.sin(TAU*i/n));
      for(let i=0;i<n;i++) tri(edge(i),edge(i+1),p(x,z,y),c);
    }
    use(0);
    draw({p,B,R,oval},w,d);
  });
}

export function lustre({p,R}) {
  // Concentric plaster and gold soffit, with the leaves picked out below.
  const at=(a,r,y)=>p(r*Math.cos(a),r*Math.sin(a),y);
  const band=(r,q,y,h,c,n=48)=>{
    for(let i=0;i<n;i++) {
      const a=TAU*i/n,b=TAU*(i+1)/n;
      quad(at(a,r,y),at(b,r,y),at(b,q,h),at(a,q,h),c);
    }
  };
  band(1.79,1.72,5.599,5.54,gilt);
  band(1.72,1.62,5.54,5.58,plaster);
  band(1.62,.84,5.58,5.57,0xe9e6d2);
  band(.84,.72,5.57,5.48,gilt);
  band(.72,.16,5.48,5.35,plaster);
  use(69);
  for(let i=0;i<24;i++) {
    const a=TAU*i/24;
    quad(at(a,.82,5.54),at(a-.09,1.08,5.52),at(a,1.49,5.55),at(a+.09,1.08,5.52),i%2?gilt:light);
  }
  R(0,0,5.28,.10,.12,.24,gilt,16);
  R(0,0,3.19,.033,2.1,.033,shade);
  for(const [h,r,q,k,c] of [[4.69,.24,.04,.13,gilt],[4.53,.06,.24,.16,light],
    [4.11,.22,.06,.42,0xe1eeec],[4,.35,.22,.11,gilt],[3.59,.16,.32,.41,0xd9e7de],
    [3.46,.38,.20,.13,light],[3.15,.06,.38,.31,gilt],[3.01,.008,.11,.14,0xfafff6]])
    R(0,0,h,r,k,q,c,16);
  // Polygonal drops and thin curved bands keep the cut-glass silhouette.
  for(const [count,r,y] of [[12,1.04,3.64],[8,.61,4.22]]) {
    for(let i=0;i<count;i++) {
      const a=TAU*i/count,x=r*Math.cos(a),z=r*Math.sin(a);
      const path=[[.13,y-.22],[.43*r,y-.36],[r*.76,y-.34],[r*.965,y-.19],[r,y-.07]];
      for(let j=1;j<path.length;j++) {
        const [u,h]=path[j-1],[v,k]=path[j];
        quad(at(a,u,h),at(a,v,k),at(a,v,k+.047),at(a,u,h+.047),gilt);
        quad(at(a-.022,u,h),at(a-.022,v,k),at(a+.022,v,k),at(a+.022,u,h),light);
      }
      for(let j=0;j<6;j++) {
        const b=a+TAU*j/(6*count),c=b+TAU/(6*count);
        const h=y-.07-.22*Math.sin(j*Math.PI/6),k=y-.07-.22*Math.sin((j+1)*Math.PI/6);
        quad(at(b,r,h),at(c,r,k),at(c,r,k+.022),at(b,r,h+.022),j%2?0xeefaf8:0xb7c6ca);
        if(j%2) {
          const u=r*Math.cos(b),v=r*Math.sin(b);
          R(u,v,h-.21,.001,.17,.044,0xe9ffff,4);
          R(u,v,h-.04,.044,.04,.004,0xfff5db,4);
        }
      }
      R(x,z,y-.08,.04,.08,.108,light);
      R(x,z,y,.031,.19,.031,plaster,6);
      use(100);
      R(x,z,y+.19,.038,.098,.001,0xffe7ae,5);
      use(69);
    }
  }
}

function hanging({B,p,R}) {
  use(61);
  B(0,.29,4.93,2.56,.094,.09,walnut);
  use(123);
  for(const side of both) {
    // The leading edge falls out from the tie, with a heavier kick at the hem.
    const shape=[[.027,.62,.93,.096],[.34,.51,.976,.065],[1.63,.26,1.04,.038],
      [2.65,.42,.997,.074],[4.08,.64,.903,.093],[4.95,.74,.86,.079]];
    const fold=(i,[y,w,x,t],lift=0)=>p(side*(x+w*(i/12-.5)),
      .292+t*(i%2)+.022*Math.sin(i*1.7+y)+lift,y+(y<.1?.018*Math.cos(i*2):0));
    use(123);
    for(let j=1;j<shape.length;j++) {
      const a=shape[j-1],b=shape[j];
      for(let i=0;i<12;i++)
        quad(fold(i,a),fold(i+1,a),fold(i+1,b),fold(i,b),i%2?velvet:rose);
      quad(fold(0,a,.004),fold(.38,a,.004),fold(.38,b,.004),fold(0,b,.004),light);
    }
    use(69);
    B(side*1.04,.32,1.59,.305,.13,.058,shade);
    R(side*.957,.398,1.31,.016,.32,.016,light);
    R(side*.957,.398,1.21,.074,.11,.027,gilt);
  }
  use(123);
  const edge=(i,h)=>p(1.28*(i/10-1),.43+.036*(i%2),h-.36*Math.sin(i*Math.PI/20));
  for(let i=0;i<20;i++) {
    const top=j=>p(1.28*(j/10-1),.41,4.98);
    let left=top(i),right=top(i+1);
    for(let j=1;j<=6;j++) {
      const tuck=k=>j===6?edge(k,4.76):p(1.28*(k/10-1),.427+.043*(j%2),
        4.98-j*(.22+.36*Math.sin(k*Math.PI/20))/6);
      const a=tuck(i),b=tuck(i+1);
      quad(left,right,b,a,j%2?rose:velvet);
      left=a; right=b;
    }
    const [x,y,z]=edge(i,4.737);
    tri([x-.019,y,z],[x+.019,y,z],[x,y-.078,z],light);
    quad(edge(i,4.76),edge(i+1,4.76),edge(i+1,4.737),edge(i,4.737),gilt);
  }
}

// Raised boiserie and oval paterae.
function panel({B,oval}) {
  for(const [h,k] of [[.31,.63],[1.34,3.45]]) {
    for(const side of both) {
      B(side*.889,.04,h,.062,.052,k,plaster);
      B(side*.843,.058,h,.027,.044,k,gilt);
    }
    for(const y of [h,h+k-.053]) {
      B(0,.038,y,1.79,.05,.052,plaster);
      B(0,.069,y+.014,1.74,.022,.021,gilt);
    }
  }
  oval(0,.068,4.36,.245,.235,gilt);
  oval(0,.073,4.36,.202,.19,plaster);
  for(let i=0;i<8;i++) oval(.12*Math.cos(i*TAU/8),.081,4.36+.12*Math.sin(i*TAU/8),.044,.044,gilt,6);
}

function pier({B,R,oval,p},w,d) {
  B(0,-.302,1.16,w+.12,.096,3.5,shade);
  use(69);
  for(const [i,c] of [shade,gilt,plaster,light].entries())
    B(0,-.267+.021*i,1.16+i*.048,w+.12-.096*i,.055,3.5-i*.096,c);
  use(111);
  B(0,-.166,1.38,w-.32,.018,3.02,0xaec7c2);
  use(69);
  oval(0,-.139,4.634,.30,.255,gilt);
  oval(0,-.128,4.634,.235,.201,celadon);
  for(const i of both) {
    for(const j of both) {
      const x=i*(w/2-.128),z=j*(d/2-.091);
      R(x,z,0,.048,.69,.081,walnut);
      R(x,z,.69,.097,.089,.10,light);
    }
    const x=i*.76;
    // Two swept handles rise from the shoulder of each covered vase.
    for(const k of both) {
      const handle=(j,t)=>p(x+k*(.071+(.158+t)*Math.sin(j*Math.PI/10)),0,
        1.367+(.098+t)*Math.cos(j*Math.PI/10));
      for(let j=0;j<10;j++)
        quad(handle(j,0),handle(j+1,0),handle(j+1,.019),handle(j,.019),light);
    }
    R(x,0,1,.106,.066,.071,gilt);
    R(x,0,1.066,.071,.25,.175,0x405c6a,12);
    R(x,0,1.316,.175,.032,.166,light,12);
    R(x,0,1.348,.166,.146,.068,0x476171,12);
    R(x,0,1.494,.068,.049,.104,gilt,12);
    R(x,0,1.543,.104,.082,.018,0x506b73,12);
    R(x,0,1.625,.034,.059,.027,gilt);
  }
  B(0,0,.779,w-.074,d-.072,.14,shade);
  B(0,0,.803,w-.057,d-.048,.083,gilt);
  use(16);
  B(0,0,.919,w,d,.081,plaster);
  use(69);
  B(0,0,.904,w+.018,d+.018,.021,shade);
  for(let i=-3;i<=3;i++) {
    const x=i*.24;
    oval(x,d/2-.018,.847,.099,.032,shade);
    oval(x,d/2-.014,.847,.076,.022,light);
  }
  if(p(0,0,0)[0]<0) mantelClock({B,R,p,oval});
  else flowerBowl((x,z,y)=>p(x,.071+.68*z,y));
}

function stove({p,B,R},w,d) {
  B(0,0,0,w,d,.24,celadon);
  for(const [h,k,b] of [[.24,.99,1],[1.23,1.98,.85]]) {
    B(0,0,h,w*b-.01,d*b-.01,k,0x829c92);
    for(let j=0;j<Math.round(k/.33);j++) for(let i=-1;i<=1;i++) {
      B(i*w*b/3,d*b/2,h+.33*j,w*b/3-.012,.047,.318,0xe4eddb);
      for(const side of both) B(side*w*b/2,i*d*b/3,h+.33*j,.047,d*b/3-.012,.318,0xd7e5cf);
    }
    B(0,0,h+k-.06,w*b+.125,d*b+.11,.12,plaster);
    B(0,0,h+k+.015,w*b+.139,d*b+.13,.025,gilt);
  }
  for(let i=0;i<6;i++) for(let j=-1;j<=1;j++) {
    const x=j*w*.85/3,h=1.395+i*.33,z=.425*d+.03;
    quad(p(x-.105,z,h),p(x,z,h+.106),p(x+.105,z,h),p(x,z,h-.106),celadon);
    quad(p(x-.075,z+.004,h),p(x,z+.004,h+.078),p(x+.075,z+.004,h),p(x,z+.004,h-.078),plaster);
  }
  B(0,d/2,.346,.513,.13,.563,gilt);
  B(0,d/2+.064,.38,.448,.053,.504,0x363433);
  for(let i=-3;i<=3;i++) B(i*.054,d/2+.091,.437,.017,.028,.179,shade);
  // The flue runs into the masonry behind the upper courses.
  B(0,-d*.48,2.76,.268,.27,.281,0x49443c);
  use(69);
  for(const h of [.431,.773]) B(-.227,d/2+.097,h,.061,.047,.078,shade);
  B(.175,d/2+.105,.711,.168,.042,.027,light);
  for(let j=-1;j<=1;j++) {
    const x=w*.85*j/3;
    for(const k of both) {
      const at=(u,y)=>p(x+u,.425*d+.039,y);
      for(let i=0;i<5;i++) {
        const h=1.395+i*.33;
        tri(at(0,h+.081),at(.046*k,h+.165),at(0,h+.248),k>0?0x91ae98:celadon);
      }
    }
  }
  use(0);
  R(0,0,3.27,.32,.34,.146,celadon,16);
  R(0,0,3.61,.146,.15,.019,gilt,12);
}

function fauteuil({p,B,R,oval},w,d) {
  use(61);
  const a=w/2-.066,b=d/2-.075;
  for(const i of both) {
    for(const j of both) {
      R(i*a,j*b,0,.024,.365,.046,walnut,6);
      R(i*a,j*b,.023,.034,.04,.036,gilt,6);
    }
    B(i*a,-b,.36,.054,.054,.497,walnut);
    B(i*a,b,.408,.044,.044,.236,walnut);
    B(i*a,0,.635,.091,d-.076,.053,walnut);
    use(cover('damask',p));
    B(i*a,0,.688,.089,d-.19,.045,velvet);
    use(61);
  }
  B(0,0,.352,w-.02,d,.073,walnut);
  if(w>1) for(const i of both) {
    R(0,i*b,0,.025,.363,.047,walnut);
    R(0,i*b,.023,.035,.04,.037,gilt);
  }
  B(0,d/2,.381,w-.048,.009,.009,gilt);
  use(cover('damask',p));
  // Sprung seat with a rolled, piped edge. Divide the long seats at the seams.
  const count=w>1?3:1,span=(w-.139)/count;
  for(let j=0;j<count;j++) {
    const x=(j-(count-1)/2)*span;
    const lip=(k,z,y)=>p(x+k*(span/2-.003),z,y);
    let prev=[-d/2,.425];
    for(const [z,y,c] of [[d/2-.026,.425,velvet],[d/2,.452,rose],[d/2,.462,light],
        [d/2-.013,.496,rose],[d/2-.052,.51,rose],[0,.521,rose],[-d/2,.49,rose],[-d/2,.425,velvet]]) {
      quad(lip(-1,...prev),lip(1,...prev),lip(1,z,y),lip(-1,z,y),c);
      for(const i of both) tri(lip(i,...prev),lip(i,z,y),lip(i,0,.465),c);
      prev=[z,y];
    }
  }
  use(61);
  // Walnut around the back with a narrow gilt fillet inside the rim.
  const edge=(i,z)=>p(w*.49*Math.cos(TAU*i/28),-b+z,.839+.337*Math.sin(TAU*i/28));
  for(let i=0;i<28;i++) quad(edge(i,-.033),edge(i,.033),edge(i+1,.033),edge(i+1,-.033),i%2?walnut:shade);
  B(0,-b,.62,w-.14,.06,.32,shade);
  B(0,-b,.477,w*.57,.052,.16,velvet);
  for(const i of both) {
    oval(0,-b+.033*i,.839,w*.49,.337,walnut,28);
    oval(0,-b+.04*i,.839,w*.454,.306,gilt,28);
    use(cover('damask',p));
    oval(0,-b+.046*i,.839,w*.44,.295,i>0?rose:velvet,28);
    for(const k of [-1,0,1]) {
      const count=k?4:5;
      for(let j=0;j<count;j++) {
        const x=(j-(count-1)*.5)*w*.138,y=.848+k*.117;
        oval(x,-b+.051*i,y,.012,.014,velvet,7);
      }
    }
    use(61);
    oval(0,-b+.058*i,1.17,.063,.05,walnut);
    oval(0,-b+.06*i,1.17,.024,.022,gilt);
  }
}

function table({B,R}) {
  use(61);
  for(const [h,k,r,q,c] of [[0,.085,.33,.31,walnut],[.085,.16,.24,.089,shade],
    [.245,.34,.089,.056,walnut],[.585,.091,.056,.19,gilt],[.676,.068,.462,.462,walnut],
    [.744,.018,.482,.482,gilt],[.762,.028,.474,.474,walnut]]) R(0,0,h,r,k,q,c,18);
  use(0);
  B(.07,.04,.79,.19,.275,.039,velvet);
  B(.07,.04,.796,.184,.27,.026,plaster);
  B(.07,.04,.829,.148,.23,.003,gilt);
  B(.07,.04,.832,.14,.222,.003,velvet);
  R(-.211,-.03,.79,.108,.022,.107,plaster,14);
  R(-.211,-.03,.812,.044,.074,.068,plaster,12);
  R(-.211,-.03,.886,.069,.006,.07,light,12);
  R(-.211,-.03,.892,.058,.002,.058,walnut,12);
}

// The saloon cornice follows the small two-step returns at either end.
piece(-6.355,0,'S',({B,p})=>{
  for(const i of both) {
    for(const [inset,t,h,c] of [[.31,.079,.047,gilt],[.42,.12,.086,plaster],[.535,.032,.047,gilt]]) {
      B(0,i*(9.28-inset),5.6-h,9.87-2*inset+t,t,h,c);
      B(i*(4.935-inset),0,5.6-h,t,18.56-2*inset-t,h,c);
    }
    // Leaves on the gilded ceiling rail.
    for(let j=-14;j<=14;j++) {
      const x=4.515*i,z=.58*j;
      quad(p(x-.052,z,5.509),p(x,z-.153,5.507),p(x+.052,z,5.509),p(x,z+.153,5.507),gilt);
    }
  }
});
piece(-1.42,0,'W',({p,B})=>{
  B(0,.024,4.51,2.87,.058,.39,plaster);
  for(const y of [4.537,4.838]) B(0,.056,y,2.79,.024,.031,gilt);
  carveShield((u,v,d)=>p(u*.00054,.072+d*.00048,4.71+v*.00054),
    {rim:gilt,fillet:shade,field:0x617e74,antler:light,cross:plaster});
});
for(const s of [-6,-2,2,6]) piece(-11.29,s,'E',({B,oval})=>{
  B(0,.041,.124,.52,.123,4.87,plaster);
  for(const i of [-2,-1,0,1,2]) B(i*.092,.111,1.16,.037,.033,3.29,0xd6c3a0);
  for(const y of [.21,.93,4.51,4.91]) B(0,.078,y,.65,.17,.079,gilt);
  oval(0,.133,4.747,.172,.144,gilt);
});
for(const s of [-8,-4,0,4,8]) piece(-11.29,s,'E',hanging);
for(const i of both) {
  const face=i>0?'N':'S';
  piece(-6.23,i*5.43,'S',f=>{
    lustre(f);
    crystalChains(f.p);
  });
  piece(-1.77,i*5.43,'W',pier,2.21,.62);
  for(const s of [2.97,7.92]) piece(-1.42,i*s,'W',panel);
  piece(-3.62,i*9.25,face,stove,1.12,1.01);
  piece(-9.65,i*9.29,face,panel);
  piece(-3.62,i*9.83,face,panel);
  piece(i>0?-6.22:-6.18,i*9.83,face,({B,oval})=>{
    if(i<0) for(const sign of both) {
      // Paired panels under the retained overdoor on the library wall.
      B(sign*.49,.04,.26,.978,.076,3.72,plaster);
      for(const [base,h] of [[.42,.7],[1.29,2.53]]) {
        B(sign*.49,.091,base,.797,.031,h,gilt);
        B(sign*.49,.111,base+.03,.737,.018,h-.06,celadon);
      }
    }
    B(0,.025,4.09,2.16,.073,.64,plaster);
    for(const side of both) {
      oval(side*.68,.082,4.41,.28,.13,gilt);
      oval(side*.68,.088,4.41,.235,.088,celadon);
    }
    for(const [z,r,c] of [[.09,.53,gilt],[.10,.47,celadon],[.112,.26,light]]) oval(0,z,4.41,r,r*.62,c,22);
  });
  piece(-10.34,i*5.39,'E',fauteuil,2.04,.74);
  piece(-9.19,i*5.39,'S',table,.96,.96);
  for(const j of both) piece(-9.05,i*5.39+1.27*j,j>0?'N':'S',fauteuil,.72,.69);
  for(const s of [2.83,7.83]) piece(-2.12,i*s,'W',fauteuil,.72,.69);
}
export function buildGreatSaloon() {
  for(const draw of draws) draw();
  surface(0);
}

// The upper crown carries twelve hanging strings of cut lozenges.
// Only the two saloon lustres have these extra pendants.
function crystalChains(p) {
  use(69);
  for(let j=0;j<12;j++) {
    const a=TAU*j/12;
    const P=(t,u=0,v=0)=>{
      const r=.18+.86*t+v;
      return p(r*Math.cos(a)-u*Math.sin(a),r*Math.sin(a)+u*Math.cos(a),
        4.743-1.176*t-.227*Math.sin(Math.PI*t));
    };
    for(let i=0;i<12;i++) {
      const t=(i+.5)/12,mid=P(t,0,.033);
      for(const k of both) {
        const edge=P(t,k*.031);
        tri(P(i/12),edge,mid,k>0?0xd3e2df:0x9daeb2);
        tri(mid,edge,P((i+1)/12),k>0?0xfff3cf:0xf2f8fa);
      }
    }
  }
}

// A dark marble portico clock, with an enamel chapter ring and brass pendulum.
function mantelClock({B,R,p,oval}) {
  const marble=0x35413f;
  for(const i of both) {
    R(.274*i,.041,1,.042,.047,.034,gilt);
    R(.274*i,-.091,1,.042,.047,.034,gilt);
    turning(p,.258*i,0,1.125,[[0,.057],[.032,.057,gilt],[.058,.036,light],
      [.56,.031,marble],[.589,.054,gilt],[.615,.054,shade]],12);
  }
  for(const y of [1.047,1.74]) {
    B(0,0,y,.702,.272,.078,marble);
    B(0,0,y+.012,.712,.28,.012,light);
  }
  R(0,0,1.818,.062,.069,.026,gilt);
  B(0,.013,1.236,.014,.016,.247,gilt);
  oval(0,.026,1.232,.071,.07,shade);
  oval(0,.031,1.232,.061,.06,light);
  // A moulded drum projects from the backplate beneath the entablature.
  const drum=(j,z)=>p(.213*Math.sin(j*TAU/36),z,1.551+.213*Math.cos(j*TAU/36));
  for(let j=0;j<36;j++)
    quad(drum(j,-.105),drum(j,.042),drum(j+1,.042),drum(j+1,-.105),shade);
  oval(0,-.105,1.551,.213,.213,marble,36);
  for(const [z,r,c] of [[.042,.213,shade],[.051,.203,gilt],[.06,.182,plaster]]) oval(0,z,1.551,r,r,c,36);
  const dial=(a,r,z)=>p(r*Math.sin(a),z,1.551+r*Math.cos(a));
  for(let j=0;j<60;j++) {
    const a=j*TAU/60,w=j%5?.007:.023,r=j%5?.158:.132;
    quad(dial(a-w,.17,.064),dial(a+w,.17,.064),dial(a+w,r,.064),dial(a-w,r,.064),marble);
  }
  for(const [a,r] of [[TAU/6,.14],[-.96,.1]])
    tri(dial(a-1.57,.011,.07),dial(a+1.57,.011,.07),dial(a,r,.07),marble);
  oval(0,.074,1.551,.012,.012,gilt);
}

function flowerBowl(p) {
  use(0);
  turning(p,0,0,1,[[0,.144],[.019,.144,gilt],[.045,.07,plaster],[.098,.058,celadon],
    [.154,.184,plaster],[.235,.237,celadon],[.247,.241,gilt],[.247,0,0x4c5941]],20);
  for(let j=0;j<17;j++) {
    const a=j*2.4,r=.296-.016*j,h=1.287+.018*j+.026*Math.cos(7*j);
    const x=r*Math.cos(a),z=r*Math.sin(a);
    const tip=p(x,z,h);
    tri(p(.51*x-.009,.51*z,1.238),p(.51*x+.009,.51*z,1.238),tip,0x45593e);
    const leaf=p(.401*Math.cos(a+.32),.31*Math.sin(a+.32),1.33+.092*Math.sin(j));
    for(const k of both)
      tri(p(0,0,1.245),p(x+.04*k,z-.025*k,1.346),leaf,k>0?0x536343:0x758361);
    for(let i=0;i<11;i++) {
      const b=2.4*i,q=.084-.0047*i;
      const edge=u=>p(x+q*Math.cos(b+u),z+q*Math.sin(b+u),h+i*.004+.022);
      tri(tip,edge(-.86),edge(.86),[plaster,0xe3b29f,0xf2d5ba,0xb87168][(j+i%2)%4]);
    }
  }
}
