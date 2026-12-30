// Plate XVIII. Draw one quarter in metres from the fountain, then
// reflect it about the two gravel walks. The broad mitre leaves room
// for a continuous circular promenade (11 / sqrt(2) m to the edging).
import {carveBasRelief} from './sarnRelief.js';
import {buildBorders} from './peonies.js';
import {box,ring,tri,quad,randomStream,tint,surface,TAU} from './mesh.js';

const outline=[[3,8],[7.5,3.5],[27.5,3.5],[29,5],[29,29],[27.5,30.5],[4.5,30.5],[3,29],[3,8]];
const world=(sx,sz,[u,v])=>[sx*u,51+sz*v];
export const parterreOutline=(sx,sz)=>outline.map(p=>world(sx,sz,p));

export function inParterreBed(x,z) {
  const u=Math.abs(x),v=Math.abs(z-51);
  if(u<2.75 || u>29.25 || v<3.25 || v>30.75) return false;
  // A visitor's shoulder clears even the diagonally cut corners.
  return u+v>=10.64 && u+v<=58.36 && u-v<=24.36 && v-u<=26.36;
}

const lerp=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v));
const at=([x,z],h)=>[x,h,z];

// Cross-sections of one half of the broderie, traced from the point
// nearest the fountain into the eye of the scroll. Each row is a pair
// of points on opposite edges. Both the plan and the hedge use these.
function curve(rows,steps=4) {
  const result=[];
  for(let k=0;k<rows.length-1;k++) {
    const a=rows[Math.max(0,k-1)],b=rows[k],c=rows[k+1],d=rows[Math.min(k+2,rows.length-1)];
    for(let i=0;i<steps;i++) {
      const t=i/steps;
      result.push(b.map((v,j)=>v+.5*t*(c[j]-a[j]+t*(2*a[j]-5*v+4*c[j]-d[j]+t*(3*(v-c[j])+d[j]-a[j])))));
    }
  }
  return [...result,rows.at(-1)];
}
const scroll=curve([
  [14.4,7.6,14.7,7.6],[13.2,8.5,15.05,9],[11.7,10.7,14.7,11.1],
  [9.4,14.6,12.6,14.4],[7.9,19.3,10.2,19.5],[7.6,23.2,9.8,23.2],
  [8.6,26.1,10.3,25.8],[10.8,27.9,11.65,26.5],[13.6,27.8,12.85,25.9],
  [14.45,25.4,12.7,24.8],[13.5,22.6,12.25,25.6],[11.95,23.25,11.45,25.45],
  [10.9,24.85,11.15,25.35]
]);
const rose=curve([[11.4,8.2,11.45,8.4],[9.1,8.6,10,10.2],[7,10.1,8.35,12.2],
  [6.2,13.2,7.2,15],[5.95,17.6,6.12,17.65]],3);
const ochre=curve([[14.65,11.7,14.8,11.7],[13.85,13.45,14.6,13.8],[12.25,16.2,14.4,17.8],
  [11.05,18.1,14.1,19.2],[11.35,19.2,13.45,19.75],[12.7,19.9,12.95,19.93]],3);
const reflect=(sx,sz,side,rows)=>rows.map(([u,v,r,t])=>[
  world(sx,sz,[16+side*(16-u),v]),world(sx,sz,[16+side*(16-r),t])
]);
export function parterreScroll(sx,sz,side) {
  const rows=reflect(sx,sz,side,scroll);
  return [...rows.map(r=>r[0]),...rows.map(r=>r[1]).reverse(),rows[0][0]];
}

// Sweep a narrow profile over successive sections. The cut faces are
// darker than the fresh tips on top of the clipped box.
function sweep(rows,profile,y,rng) {
  let previous;
  for(const pair of rows) {
    const height=rng()*.022;
    const current=profile.map(([t,h])=>at(lerp(...pair,t),y+h+(h>.2?height:0)));
    if(previous) {
      const f=.95+.1*rng();
      for(let j=1;j<current.length;j++)
        quad(previous[j-1],previous[j],current[j],current[j-1],tint(profile[j][2],f));
    }
    previous=current;
  }
}
function edging(sx,sz,y,rng) {
  const outer=parterreOutline(sx,sz);
  const inside=[[3.8,8.33],[7.83,4.3],[27.17,4.3],[28.2,5.33],[28.2,28.67],
    [27.17,29.7],[4.83,29.7],[3.8,28.67],[3.8,8.33]].map(p=>world(sx,sz,p));
  const rows=[];
  surface(38);
  for(let k=1;k<outer.length;k++) {
    const a=outer[k-1],b=outer[k],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.94);
    tri(at(a,y+.105),at(b,y+.105),[16*sx,y+.105,51+17*sz],0x879951);
    for(let i=0;i<n;i++) rows.push([lerp(a,b,i/n),lerp(inside[k-1],inside[k],i/n)]);
  }
  rows.push(rows[0]);
  surface(16);
  sweep(rows,[[0,.04],[0,.122,0xa39378],[.04,.145,0xe0ceac],[.27,.145,0xd8c5a1],
    [.27,.103,0xa39676],[1,.11,0x685135]],y,rng);
  surface(34);
  sweep(rows,[[.29,.105],[.33,.415,0x354e28],[.44,.495,0x536d31],[.84,.495,0x637e3b],
    [.97,.42,0x49632f],[1,.105,0x354923]],y,rng);
}

// Small irregular crowns, also used for the lobes of citrus foliage.
function tuft(x,y,z,r,h,col,rng,n=5,base=y-h) {
  const phase=rng()*TAU;
  const point=i=>{
    const a=i*TAU/n+phase,d=r*(.82+.32*rng());
    return [x+d*Math.cos(a),y+h*(rng()-.5)*.6,z+d*Math.sin(a)];
  };
  const first=point(0);
  let p=first;
  for(let i=1;i<=n;i++) {
    const q=i===n?first:point(i);
    tri(p,q,[x,base,z],tint(col,.75));
    tri(p,q,[x,y+h,z],tint(col,.91+rng()*.26));
    p=q;
  }
}
function flowering(x,y,z,r,col,rng,base,petals=92) {
  tuft(x,y,z,r,r*.86,0x476137,rng,5,base);
  const phase=rng()*TAU;
  for(let i=0;i<2;i++) {
    const a=phase+i*Math.PI,d=r*(.16+rng()*.31);
    const u=x+d*Math.cos(a),v=z+d*Math.sin(a),h=y+r*(.56+rng()*.21);
    const p=t=>{
      const size=r*(.23+.1*rng());
      return [u+size*Math.cos(t),h+r*(.25*rng()-.09),v+size*Math.sin(t)];
    };
    surface(petals);
    const c=tint(col,.88+.24*rng()),first=p(a);
    let b=first;
    for(let j=1;j<=5;j++) {
      const q=j===5?first:p(a+j*TAU/5);
      tri(b,q,[u,h-r*.52,v],tint(c,.76));
      const mid=lerp(b,q,.5);
      const petal=[u+1.33*(mid[0]-u),h+r*.14,v+1.33*(mid[2]-v)];
      tri(b,q,petal,tint(c,1.08));
      tri(b,q,[u,h+r*.055,v],j%2?c:tint(c,1.13));
      b=q;
    }
    surface(3);
    // Leaves emerging between the flower heads.
    const t=a+1.36;
    const leaf=[x+r*Math.cos(t),y+r*.77,z+r*Math.sin(t)];
    tri([x,y,z],[x+r*.28*Math.sin(t),y+.08,z-r*.28*Math.cos(t)],leaf,0x64813f);
  }
}
function bed(rows,y,col,rng) {
  surface(36);
  sweep(rows,[[0,.129],[1,.129,0x654a35]],y,rng);
  surface(3);
  for(const [a,b] of rows) {
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.69);
    for(let i=0;i<n;i++) {
      const [x,z]=lerp(a,b,(i+.3+.4*rng())/n);
      flowering(x,y+.34+rng()*.11,z,.4+rng()*.1,col,rng,y+.08);
    }
  }
}

// A flower vase on each of the four mitres. The long face and the
// armorial panel look in towards the stag across the circular walk.
export const urnCentres=[-1,1].flatMap(sx=>[-1,1].map(sz=>[6.68*sx,51+6.82*sz]));
function gardenVase(x,y,z,rng) {
  const cream=0xf3e7cd,shade=0xc7b89f,brass=0xcc943d,patina=0x385748;
  const angle=Math.atan2(x,51-z),c=Math.cos(angle),s=Math.sin(angle);
  const p=(u,h,d)=>[x+u*c-d*s,y+h,z+u*s+d*c];
  function slab(h,width,height,colour,mat=67) {
    surface(mat);box(x,y+h,z,width,height,width,colour,angle);
  }
  slab(.09,1.24,.16,shade);
  slab(.25,1.16,.09,cream);
  slab(.34,1.01,.065,shade);
  slab(.405,.942,.615,cream);
  slab(1.02,1.012,.06,shade);
  slab(1.08,1.146,.105,cream);
  slab(1.185,1.034,.046,shade);
  surface(18);
  for(const h of [.423,.977]) box(x,y+h,z,.962,.025,.962,brass,angle);
  // Continue the plinth's marble veining over the shallow carving.
  surface(67);
  carveBasRelief((u,v,d)=>p(u*.000394,.717+v*.000394,.471+d*.001),cream);
  // A turned foot, a lobed bowl and a deep rolled lip.
  const sections=[[1.23,.411],[1.29,.411],[1.35,.305],[1.412,.206],[1.49,.217],
    [1.557,.401],[1.716,.595],[1.818,.631],[1.934,.602],[1.986,.616],[2.02,.682],[2.09,.682],[2.124,.629]];
  for(let i=1;i<sections.length;i++) {
    const [b,r]=sections[i-1],[h,q]=sections[i];
    ring(x,y+b,z,r,h-b,q,i===2||i===9?shade:cream,32);
  }
  ring(x,y+2.124,z,.553,.006,.553,0x4e382d,32);
  for(let k=0;k<20;k++) {
    const a=TAU*k/20;
    const petal=(r,h,t)=>p(r*Math.cos(a+t),h,r*Math.sin(a+t));
    const rib=petal(.572,1.64,0);
    for(const side of [-1,1]) {
      const edge=petal(.506,1.655,.149*side);
      tri(petal(.221,1.483,0),rib,edge,side<0?shade:cream);
      tri(edge,rib,petal(.624,1.792,0),side<0?0xe2d3b6:cream);
    }
  }
  surface(18);
  for(const [h,r] of [[1.312,.384],[1.475,.237],[1.811,.644],[1.947,.628],[2.046,.689]])
    ring(x,y+h,z,r,.031,r,brass,32);
  // Scroll handles with a raised brass edge on both faces.
  for(const sign of [-1,1]) {
    const path=curve([[.43,1.6],[.67,1.73],[.852,1.932],[.83,2.114],
      [.708,2.151],[.656,2.065],[.723,2.025],[.757,2.075]],4);
    let last;
    for(let i=0;i<path.length;i++) {
      const [u,h]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)];
      const t=Math.atan2(b[1]-a[1],b[0]-a[0]),r=.056-.026*i/path.length;
      const row=Array.from({length:8},(_,j)=>{
        const d=r*Math.cos(j*TAU/8);
        return p(sign*(u-d*Math.sin(t)),h+d*Math.cos(t),r*Math.sin(j*TAU/8));
      });
      if(last) for(let j=0;j<8;j++) {
        const k=(j+1)%8;
        surface(j%4===1?18:32);
        quad(last[j],last[k],row[k],row[j],j%4===1?brass:patina);
      }
      last=row;
    }
  }
  // Tall centres, a collar of scarlet flowers and trailing silver leaves.
  surface(3);
  for(let j=0;j<21;j++) {
    const a=2.4*j,r=.121*Math.sqrt(j);
    flowering(x+r*Math.cos(a),y+2.448-.66*r*r+.09*rng(),z+r*Math.sin(a),
      .243,j<5?0xfff7d7:j%3?0xc52343:0xf5635e,rng,y+2.103);
  }
  surface(34);
  for(let j=0;j<12;j++) {
    const a=TAU*(j+.5)/12;
    let root=p(.47*Math.cos(a),2.16,.47*Math.sin(a));
    for(let k=0;k<7;k++) {
      const b=a+.056*Math.sin(k+j),r=.508+.216*Math.sin(k*.346);
      const h=2.264+.06*Math.sin(k)-k*k*(.009+.004*Math.cos(j));
      const end=p(r*Math.cos(b),h,r*Math.sin(b));
      for(const side of [-1,1]) {
        const t=b+.158*side;
        const edge=p((r+.08)*Math.cos(t),h+.028,(r+.08)*Math.sin(t));
        const tip=p((r+.12)*Math.cos(t),h-.063,(r+.12)*Math.sin(t));
        tri(root,end,edge,0x47693a);
        tri(edge,end,tip,side<0?0x9cb374:0x779657);
      }
      root=end;
    }
  }
}

// Low alternating drifts behind the edging. Each flower head sits above
// a separate leafy cushion so the winter beds keep their clipped outline.
function ribbon(x,z,y,colour,rng) {
  const size=.205+.06*rng(),h=y+.426+.11*rng();
  surface(3);
  tuft(x,h-.119,z,size,.187,0x455e32,rng,5,y+.115);
  surface(92);
  for(let i=0;i<3;i++) {
    const a=rng()*.54+i*TAU/3,u=x+.108*Math.cos(a),v=z+.108*Math.sin(a);
    const b=h+.102*rng(),centre=[u,b,v];
    for(let j=0;j<5;j++) {
      const t=a+j*TAU/5;
      const petal=(d,r,lift)=>[u+r*Math.cos(t+d),b+lift,v+r*Math.sin(t+d)];
      const tip=petal(0,.093,.067+rng()*.028);
      tri(centre,petal(-.66,.074,.047),tip,colour);
      tri(centre,tip,petal(.66,.074,.047),tint(colour,.86));
    }
  }
}

function embroidery(sx,sz,y) {
  const rng=randomStream(52388+sx*23+sz);
  const put=(u,v,col)=>ribbon(sx*u,51+sz*v,y,col,rng);
  // Cream alyssum with ruby and violet panels on the central walks.
  for(const turn of [false,true]) for(let i=0;i<52;i++) {
    const a=8.48+i*.318,b=(turn?4.76:4.26)+.078*Math.sin(.41*i);
    for(let j=0;j<2;j++) {
      const col=j?(Math.floor((i+2)/7)%2?0xcd244a:0x7663c6):0xfff5d7;
      const r=b+j*.363+.07*rng(),t=a+j*.15;
      put(turn?t:r,turn?r:t,col);
    }
  }
  // A pale gravel thread follows the inside turn of each box scroll.
  for(const side of [-1,1]) {
    const rows=reflect(sx,sz,side,scroll);
    surface(16);
    sweep(rows,[[.96,.135],[1.135,.135,0xeee0b7]],y,rng);
    for(let i=14;i<32;i++) {
      const [a,b]=rows[i],[u,v]=lerp(a,b,-.22);
      ribbon(u,v,y,i<22?0xffe0a3:0xa183e1,rng);
      const [c,d]=rows[i+1],[w,t]=lerp(c,d,-.22);
      ribbon((u+w)/2,(v+t)/2,y,i<22?0xffe0a3:0xa183e1,rng);
    }
  }
  // Close the gap between the two volutes with a tapered spray.
  for(let i=0;i<14;i++) {
    const v=22.68+i*.408;
    for(const side of [-1,1]) put(16+side*(.18+.36*Math.sin(i*.235)),v,i%3?0xb81c45:0xf98c86);
    if(i>1 && i<12) put(16,v,0xfff4cb);
  }
}

function quarter(sx,sz,y,trees,rng) {
  edging(sx,sz,y,rng);
  for(const side of [-1,1]) {
    const rows=reflect(sx,sz,side,scroll);
    surface(34);
    sweep(rows,[[0,.1],[.025,.45,0x304924],[.09,.56,0x455f29],[.5,.59,0x608036],
      [.91,.56,0x5b7934],[.975,.45,0x47622c],[1,.1,0x304924]],y,rng);
    for(const [a,b] of [rows[0],rows.at(-1)])
      quad(at(a,y+.1),at(b,y+.1),at(b,y+.57),at(a,y+.57),0x415e2b);
    bed(reflect(sx,sz,side,rose),y,0xe27978,rng);
    bed(reflect(sx,sz,side,ochre),y,0xeab550,rng);
  }
  for(const v of [6.75,18,21]) {
    const x=16*sx,z=51+sz*v;
    ring(x,y+.1,z,1.12,.035,1.12,0x644c33,18);
    for(let i=0;i<8;i++) {
      const a=i*TAU/7,d=i===7?0:.69;
      flowering(x+d*Math.cos(a),y+.48+rng()*.15,z+d*Math.sin(a),.52,v===18?0xfff6e6:0xbe415a,rng,y+.08);
    }
  }
  // Three standards per quarter, paired with the armorial vase on the mitre.
  for(const [u,v] of [[6.1,27.6],[25.9,27.6],[25.9,6.4]]) {
    const [x,z]=world(sx,sz,[u,v]);
    trees.push([x,z,.88]);
    ring(x,y+.1,z,1.1,.04,1.1,0x5b462f,16);
    ring(x,y+.13,z,.105,.37,.086,0x50432b,7);
    surface(34);
    ring(x,y+.322,z,.68,.145,.925,0x314927,18);
    ring(x,y+.467,z,.925,.073,.89,0x446530,18);
    ring(x,y+.54,z,.89,1.42,.23,0x395c32,18);
    ring(x,y+1.96,z,.23,.25,.11,0x466439,12);
    ring(x,y+2.06,z,.145,.18,.109,0x264723,12);
    ring(x,y+2.21,z,.124,.129,.302,0x3d5e30,14);
    ring(x,y+2.339,z,.302,.205,.271,0x4c7139,14);
    ring(x,y+2.544,z,.271,.137,.065,0x5e803b,14);
    surface(16);
    for(let i=0;i<32;i++) {
      const a=i*TAU/32,b=a+TAU/32;
      const rim=(r,t)=>[x+r*Math.cos(t),y+.167,z+r*Math.sin(t)];
      quad(rim(1.017,a),rim(1.128,a),rim(1.128,b),rim(1.017,b),0xd8c39b);
    }
  }
}

function orange(x,y,z,r) {
  const p=(i,h)=>[x+r*.83*Math.cos(i*TAU/6),y+h*r,z+r*.83*Math.sin(i*TAU/6)];
  for(let i=0;i<6;i++) {
    const a=p(i,-.46), b=p(i+1,-.46), c=p(i+1,.46), d=p(i,.46);
    tri(a,b,[x,y-r,z],0xc35f18);
    quad(a,b,c,d,0xf88a18);
    tri(c,d,[x,y+r,z],0xffb645);
  }
}

// Plate XXIII, B. Tapered staves, three hoops, a lifting ring at each
// side and a small relief facing the walk or gallery aisle.
export function citrus(x,y,z,face,rng,winter=false) {
  const iron=0x544b3b,brass=0xbd9e5f;
  surface(winter?101:102);
  for(const dx of [-.25,.25]) box(x+dx,y-.04,z,.1,.13,.57,iron);
  const stave=(i,r,h)=>[x+r*Math.cos(i*TAU/18),y+h,z+r*Math.sin(i*TAU/18)];
  for(let i=0;i<18;i++) {
    quad(stave(i,.37,.075),stave(i+1,.37,.075),stave(i+1,.44,.9),stave(i,.44,.9),
      tint(0x809183,.87+.21*rng()));
  }
  for(const [h,r] of [[.07,.39],[.68,.44],[.845,.46]]) ring(x,y+h,z,r,.055,r,brass,18);
  ring(x,y+.89,z,.4,.013,.4,0x47392c,18);
  for(const sign of [-1,1]) {
    const handle=(i,r)=>[x+r*Math.cos(i*TAU/10),y+.53+r*Math.sin(i*TAU/10),z+sign*.43];
    for(let i=0;i<10;i++) quad(handle(i,.055),handle(i,.077),handle(i+1,.077),handle(i+1,.055),iron);
  }
  // A 23 cm badge in the weathered green of the staves. Follow their
  // taper and seat the back on the two facets meeting at the centre.
  // Keep the seasonal material of the tub, including in the galleries.
  carveBasRelief((u,v,d)=>{
    const across=u*.000196,up=v*.000196;
    const radius=.37+(.41+up-.075)*.07/.825;
    const depth=radius+(d ? d*.00055 : -.001-Math.abs(across)*Math.tan(Math.PI/18));
    return [x+face*depth,y+.41+up,z-face*across];
  },0x93a294);
  const h=y+2.5+rng()*.18;
  surface(winter?107:93);
  ring(x,y+.885,z,.07,1.23,.046,0x6b4a2e,7);
  tuft(x,h,z,1,1.07,0x35572b,rng,12);
  for(let i=0;i<21;i++) {
    const t=i*2.4,k=(i-10)/11,r=Math.sqrt(1-k*k);
    const u=Math.cos(t)*r,v=Math.sin(t)*r;
    const leafColour=tint(0x47702d,.78+.32*rng());
    tuft(x+.72*u,h+.73*k,z+.72*v,.379,.35,leafColour,rng);
    const tip=[x+1.01*u,h+1.01*k,z+1.01*v];
    const edge=j=>{
      const a=j*TAU/9;
      return [tip[0]+.237*(Math.sin(t)*Math.cos(a)+k*Math.cos(t)*Math.sin(a)),
        tip[1]-.237*r*Math.sin(a),tip[2]+.237*(k*Math.sin(t)*Math.sin(a)-Math.cos(t)*Math.cos(a))];
    };
    for(let j=0;j<9;j++) {
      tri(edge(j),edge(j+1),[x+.7*u,h+.7*k,z+.7*v],tint(leafColour,.92));
      tri(edge(j),edge(j+1),[x+1.12*u,h+1.12*k,z+1.12*v],tint(leafColour,1.05+.14*Math.sin(j)));
    }
    // Pairs of glossy lanceolate leaves at the tips of the current growth.
    for(let j=0;j<11;j++) {
      const a=t+j*2.4,b=a+.75*Math.sin(j*3.71);
      const l=Math.sin(a)*.286,m=Math.cos(a)*.286;
      const p=[x+.86*u+l,h+.83*k+.213*Math.sin(3*a),z+.86*v+m];
      const dx=.208*Math.sin(b),dz=.208*Math.cos(b);
      const tip=[p[0]+dx,p[1]+.15*Math.sin(a*3.3),p[2]+dz];
      for(const s of [-1,1])
        tri(p,[p[0]+dx*.46+s*dz*.24,(p[1]+tip[1])*.5+.028,p[2]+dz*.46-s*dx*.24],
          tip,s>0?0x62833e:0x45652b);
    }
    if(rng()<.82) orange(x+1.133*u,h+1.1*k-.04,z+1.133*v,.049+rng()*.013);
  }
}

export function buildParterre(y,trees,terrain,finish=.051) {
  for(const sx of [-1,1]) {
    // Original starting states keep both halves unchanged when the borders change.
    const rng=randomStream(sx<0?189505:4185125534);
    for(const sz of [-1,1]) quarter(sx,sz,y,trees,rng);
    for(let i=0;i<12;i++) {
      const x=sx*33.36,z=16.55+i*5.97;
      trees.push([x,z,.77]);
      surface(16);
      ring(x,terrain(x,z)+finish,z,.59,.047,.57,0xc3ae8d,12);
      citrus(x,terrain(x,z)+finish+.047,z,-sx,rng);
    }
  }
  for(const sx of [-1,1]) for(const sz of [-1,1]) embroidery(sx,sz,y);
  const flowers=randomStream(19041);
  for(const [x,z] of urnCentres) gardenVase(x,y,z,flowers);
  buildBorders(terrain);
  surface(0);
}
