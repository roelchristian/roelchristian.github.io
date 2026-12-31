import {citrusCrown} from './citrus.js';
import {sward,boxSprig,foldedLeaf} from './botany.js';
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
const inner=curve([[14.65,11.7,14.8,11.7],[13.85,13.45,14.6,13.8],[12.25,16.2,14.4,17.8],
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
    tri(at(a,y+.105),at(b,y+.105),[16*sx,y+.105,51+17*sz],0x7c904f);
    for(let i=0;i<n;i++) rows.push([lerp(a,b,i/n),lerp(inside[k-1],inside[k],i/n)]);
  }
  for(const [a,b] of rows) for(const d of [.34,.83]) {
    const [x,z]=lerp(a,b,d);
    boxSprig(x,y+.396,z,1.27);
  }
  rows.push(rows[0]);
  surface(16);
  sweep(rows,[[0,.04],[0,.122,0xa39378],[.04,.145,0xe0ceac],[.27,.145,0xd8c5a1],
    [.27,.103,0xa39676],[1,.11,0x685135]],y,rng);
  surface(34);
  sweep(rows,[[.29,.105],[.33,.34,0x2d492e],[.44,.407,0x49633d],[.84,.407,0x547042],
    [.97,.35,0x415d38],[1,.105,0x334b30]],y,rng);
}

// Small irregular crowns behind the flowers.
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
    const foot=[x+.44*r*Math.cos(t),y+.36*r,z+.44*r*Math.sin(t)];
    foldedLeaf(foot,t,r*.62,.31,.71,0x64813f);
    foldedLeaf(foot,t+.78,r*.52,.36,.16,0x516f35);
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
  const cream=0xeee7d5,shade=0xc6bdab,patina=0x44564d;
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
  // Dark cast handles seated directly in the marble.
  for(const sign of [-1,1]) {
    surface(32);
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
        quad(last[j],last[k],row[k],row[j],j%4===1?0x6c7669:patina);
      }
      last=row;
    }
    // Small oxidised fixing bosses at the foot of each handle.
    surface(18);
    ring(...p(sign*.507,1.602,0),.065,.037,.06,0x776950,10);
  }
  // White pelargoniums, a little blush at the rim and trailing silver foliage.
  surface(3);
  for(let j=0;j<21;j++) {
    const a=2.4*j,r=.121*Math.sqrt(j);
    flowering(x+r*Math.cos(a),y+2.448-.66*r*r+.09*rng(),z+r*Math.sin(a),
      .222,j<10?0xf7f1de:j%4?0xe8dfce:0xd7aaa0,rng,y+2.103);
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
        tri(edge,end,tip,side<0?0x9aa789:0x73866c);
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

// The long runs of cut box are left clear. Low white alyssum follows
// the curves in two short drifts, with turf between the two beds.
function embroidery(sx,sz,y) {
  const rng=randomStream(52388+sx*23+sz);
  for(const side of [-1,1]) {
    const rows=reflect(sx,sz,side,scroll);
    surface(16);
    sweep(rows,[[1,.131],[1.085,.131,0xd3c6a9]],y,rng);
    for(let i=13;i<31;i++) {
      const [a,b]=rows[i], [c,d]=rows[i+1];
      const u=lerp(a,b,-.24),v=lerp(c,d,-.24);
      const count=Math.ceil(Math.hypot(u[0]-v[0],u[1]-v[1])/.285);
      for(let j=0;j<count;j++) {
        const [x,z]=lerp(u,v,(j+.5)/count);
        ribbon(x,z,y,rng()<.28?0xdad9c8:0xf1edda,rng);
      }
    }
  }
  // A single lenticular bed along the centre line in place of small
  // roundels. The two tapering ends stop short of the box.
  const axis=Array.from({length:23},(_,i)=>{
    const t=i/22,v=13.45+12.2*t;
    const r=.08+.74*Math.sin(Math.PI*t)**1.45;
    return [world(sx,sz,[16-r,v]),world(sx,sz,[16+r,v])];
  });
  bed(axis,y,0xaaa5bd,rng);
}

// Hand-clipped yews. Overlapping tiers round the shoulders, with a
// few young shoots softening the outline against the gravel.
function yew(x,y,z) {
  const rng=randomStream(Math.round(x*173+z*577));
  const n=24,phase=TAU*rng(),scale=.94+.1*rng();
  const at=(a,r,h)=>[x+r*Math.sin(a),y+h*scale,z+r*Math.cos(a)];
  let last;
  surface(34);
  for(const [r,h,col] of [[.47,.21],[.74,.34,0x243d2c],[.82,.56,0x304933],
    [.794,.88,0x345539],[.71,1.16,0x3a5837],[.565,1.38,0x415f3b],
    [.354,1.52,0x49653e],[.126,1.59,0x526c43]]) {
    const row=Array.from({length:n},(_,i)=>{
      const a=phase+TAU*i/n;
      return at(a,r+.029*(rng()-.5),h+.032*(rng()-.5));
    });
    if(last) for(let i=0;i<n;i++) {
      const j=(i+1)%n, c=tint(col,.91+.15*rng());
      quad(last[i],last[j],row[j],row[i],c);
      if(h>.35) {
        const a=phase+TAU*(i+rng())/n;
        tri(row[i],row[j],at(a,r+.025+.03*rng(),h+.063*rng()),tint(c,1.1));
      }
    }
    last=row;
  }
  for(let i=0;i<n;i++) tri(last[i],last[(i+1)%n],at(0,0,1.61),0x526e40);
}

function quarter(sx,sz,y,trees,rng) {
  edging(sx,sz,y,rng);
  // The cut turf is raised above the gravel, inside the box edging.
  const turf=randomStream(72314+sx*53+sz);
  for(let i=0;i<880;i++) {
    const u=4.1+23.8*turf(),v=4.6+24.8*turf();
    if(u+v<12.7 || u+v>56.2 || u-v>22.2 || v-u>24.2) continue;
    sward(sx*u,y+.105,51+sz*v,.039+.031*turf());
  }
  for(const side of [-1,1]) {
    const rows=reflect(sx,sz,side,scroll);
    for(let i=1;i<rows.length;i++) {
      const [a,b]=rows[i-1],[c,d]=rows[i];
      const n=Math.ceil(Math.hypot(a[0]-c[0],a[1]-c[1])/.29);
      for(let k=0;k<n;k++) {
        const [x,z]=lerp(lerp(a,c,k/n),lerp(b,d,k/n),k%2?.19:.81);
        boxSprig(x,y+.564,z,1.22+.42*Math.sin(17*x+z));
      }
    }
    surface(34);
    sweep(rows,[[0,.1],[.025,.45,0x293f2b],[.09,.56,0x3a5532],[.5,.59,0x537141],
      [.91,.56,0x4c6941],[.975,.45,0x405e36],[1,.1,0x293f2b]],y,rng);
    for(const [a,b] of [rows[0],rows.at(-1)])
      quad(at(a,y+.1),at(b,y+.1),at(b,y+.57),at(a,y+.57),0x415e2b);
    bed(reflect(sx,sz,side,rose),y,0xd4a6a1,rng);
    bed(reflect(sx,sz,side,inner),y,0xeee7d2,rng);
  }
  // One low rose boss at the head of each pair of volutes.
  const cx=16*sx,cz=51+sz*6.75;
  surface(36);
  ring(cx,y+.1,cz,1.05,.035,1.05,0x594b36,24);
  for(let i=0;i<8;i++) {
    const a=i*TAU/7,d=i===7?0:.65;
    surface(3);
    flowering(cx+d*Math.cos(a),y+.5+rng()*.11,cz+d*Math.sin(a),.47,0xe7c9bc,rng,y+.08);
  }
  // Three yews per quarter, paired with the armorial vase on the mitre.
  for(const [u,v] of [[6.1,27.6],[25.9,27.6],[25.9,6.4]]) {
    const [x,z]=world(sx,sz,[u,v]);
    trees.push([x,z,.88]);
    surface(36);
    ring(x,y+.1,z,.92,.04,.92,0x564831,24);
    surface(0);
    ring(x,y+.13,z,.105,.37,.086,0x50432b,7);
    yew(x,y,z);
  }
}

// Plate XXIII, B. Tapered staves, three hoops, a lifting ring at each
// side and a small relief facing the walk or gallery aisle.
export function citrus(x,y,z,face,rng,winter=false) {
  const iron=0x544b3b,hoop=0x635f50;
  surface(winter?101:102);
  for(const dx of [-.25,.25]) box(x+dx,y-.04,z,.1,.13,.57,iron);
  const stave=(i,r,h)=>[x+r*Math.cos(i*TAU/18),y+h,z+r*Math.sin(i*TAU/18)];
  for(let i=0;i<18;i++) {
    quad(stave(i,.37,.075),stave(i+1,.37,.075),stave(i+1,.44,.9),stave(i,.44,.9),
      tint(0x718479,.87+.21*rng()));
  }
  for(const [h,r] of [[.07,.39],[.68,.44],[.845,.46]]) ring(x,y+h,z,r,.04,r,hoop,18);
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
  citrusCrown(x,h,z,1,false,winter?107:93);
}

// Keep the landing square to the fountain and both mitred bed corners.
// The reverse curve begins beyond the gravel, taking up the 1.5 m offset
// of the glasshouse entrance on the gradual rise to the upper court.
const ease=t=>t*t*(3-2*t);
const shoulder=t=>3.16+.55*ease(t);
export const esplanadeRails=[-1,1].map(s=>Array.from({length:17},(_,i)=>
  [-30-.35*i,51+s*shoulder(i/16)]));
export const esplanadeRoundel=[-33,51];
const landing=[[-26.5,51,3.03],[-27.3,51,3.04],[-28.2,51,3.05],[-29.1,51,3.06],
  ...esplanadeRails[1].filter((_,i)=>i%2===0).map(([x,z])=>[x,51,z-51-.09]),[-36.5,51,3.63]];
const ramp=Array.from({length:16},(_,i)=>{
  const t=(i+1)/16;
  const width=2.92+.71*(1-ease(Math.min(1,t*8/3)))+1.28*Math.max(0,4*t-3)**2;
  return [-36.5-13*t,51-1.5*ease(t),width];
});
export const esplanadeWalk=[...landing,...ramp];
const verge=s=>esplanadeWalk.map(([x,z,w])=>[x,z+s*w]);
export const esplanadeOutline=[...verge(-1),[-49.5,40.5],[-56.5,40.5],[-56.5,58.5],[-49.5,58.5],
  ...verge(1).reverse(),verge(-1)[0]];
// Continue the marble fillets between the broderies. Gravel remains visible
// between them until the first transverse flags at the mitres.
export const esplanadeBands=[-1,1].map(s=>[[-8.4,51+s*2.895],[-26.5,51+s*2.895]]);
// Two small clipped compartments echo the splayed corners of the beds.
// Keep the gravel passage beside the old beds and the cross walk open.
const compartment=[[31,4.89],[31.69,4.23],[32.85,4.34],[34.2,4.5],[35.44,4.67],[36.05,5.28],
  [36.05,10.82],[35.07,11.8],[31.98,11.8],[31,10.82],[31,4.89]];
export const esplanadeBeds=[-1,1].map(s=>compartment.map(([u,v])=>[-u,51+s*v]));
function insideCompartment(u,v) {
  if(u<30.76 || u>36.29 || v<3.99 || v>12.04) return false;
  // The clipped beds are convex. Extend each edge by a shoulder width.
  for(let i=1;i<compartment.length;i++) {
    const [a,b]=compartment[i-1],[c,d]=compartment[i];
    if((c-a)*(v-b)-(d-b)*(u-a)<-.24*Math.hypot(c-a,d-b)) return false;
  }
  return true;
}
export const esplanadeUrns=[[-50.75,44.1],[-50.75,54.9]];
export const esplanadeSeats=[[-53,41.45],[-53,57.55]];
export const esplanadeYews=esplanadeSeats.flatMap(([x,z])=>
  [-1,1].map(s=>[x+.73*s,z+Math.sign(z-49.5)*1.42]));
export function esplanadeBlocked(x,z) {
  if(x< -55 || x> -29 || z<38 || z>64) return false;
  if(x> -37) {
    const v=Math.abs(z-51);
    if(insideCompartment(-x,v)) return true;
    // End piers overhang the rail. Allow for the turn of the outer plinth.
    if(Math.abs(x+30)<.56 && Math.abs(v-shoulder(0))<.56) return true;
    if((x+35.6)**2+(v-shoulder(1))**2<.69**2) return true;
    return x<=-30 && x>=-35.6 && Math.abs(v-shoulder((-30-x)/5.6))<.46;
  }
  return esplanadeSeats.some(([a,b])=>Math.abs(x-a)<1.4 && Math.abs(z-b)<.57)
    || esplanadeYews.some(([a,b])=>(x-a)**2+(z-b)**2<1.08)
    || esplanadeUrns.some(([a,b])=>(x-a)**2+(z-b)**2<1.17);
}

// The ashlar joints grow closer towards the entrance, with three courses
// of stone set across the gravel before the full-width flags begin.
function inset(y) {
  surface(67);
  for(const [[start,z],[end]] of esplanadeBands) {
    const side=Math.sign(z-51);
    for(let i=0;i<18;i++) {
      const station=t=>start+(end-start)*(1.24*t-.24*t*t);
      const a=station(i/18),b=station((i+1)/18);
      box((a+b)/2,y-.037,z+side*.031,a-b-.01,.037,.208,i%3?0xe1d9c6:0xe9e0ce);
      box((a+b)/2,y-.037,z-side*.104,a-b-.01,.037,.062,0x8c897d);
    }
  }
  for(const [x,w] of [[-21.5,.15],[-23.6,.24],[-25.45,.43]]) {
    for(let j=0;j<6;j++) box(x,y-.032,51+.92*(j-2.5),w,.032,.91,0xd0c4ab);
  }
  box(-26.36,y-.032,51,.28,.032,5.52,0xaca491);
  const [x,z]=esplanadeRoundel;
  const point=(a,r)=>[x+r*Math.cos(a),y+.008,z+r*Math.sin(a)];
  for(let i=0;i<32;i++) {
    const a=TAU*i/32,b=TAU*(i+1)/32;
    const r=k=>[1.16,.62,.84,.62][k%4];
    tri(point(a,0),point(a,r(i)),point(b,r(i+1)),i%2?0x92968b:0x747e76);
    quad(point(a,r(i)),point(a,1.25),point(b,1.25),point(b,r(i+1)),0xe5dccb);
    quad(point(a,1.25),point(a,1.32),point(b,1.32),point(b,1.25),0x777b72);
    quad(point(a,1.32),point(a,1.46),point(b,1.46),point(b,1.32),0xeae4d9);
  }
  ring(x,y+.009,z,.205,.003,.205,0xece0cc,16);
}

// Box edged in limestone surrounds a low mirrored pair of C-scrolls.
// Keep the flowers below the coping, leaving the glazed wings in view.
function landingBed(outline,y,rng) {
  const side=Math.sign(outline[0][1]-51);
  const p=(u,v)=>[-u,51+side*v];
  const centre=p(33.525,8.12),rows=[];
  for(let i=1;i<outline.length;i++) {
    const a=outline[i-1],b=outline[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.58);
    surface(38);
    tri(at(a,y+.08),at(b,y+.08),at(centre,y+.08),0x78884a);
    for(let j=0;j<n;j++) {
      const [x,z]=lerp(a,b,j/n);
      const inside=[x+(centre[0]-x)*.195,z+(centre[1]-z)*.144];
      rows.push([[x,z],inside]);
      const [u,v]=lerp([x,z],inside,.66);
      boxSprig(u,y+.367,v,1.07);
    }
  }
  rows.push(rows[0]);
  surface(16);
  sweep(rows,[[0,-.028],[0,.088,0x948363],[.08,.112,0xdecba9],[.27,.112,0xd8c5a1],[.27,.08,0xa79576]],y,rng);
  surface(34);
  sweep(rows,[[.27,.08],[.28,.31,0x314d32],[.42,.37,0x49643c],[.88,.37,0x587141],
    [1,.31,0x385331],[1,.08,0x304929]],y,rng);
  for(const hand of [-1,1]) {
    const line=curve([[.13,5.58],[.83,5.95],[1.28,6.97],[1.43,8.59],[1.04,9.75],
      [.51,9.95],[.33,9.46],[.61,9.15],[.8,9.35]],4);
    const pairs=line.map(([u,v],i)=>{
      const [a,b]=line[Math.max(0,i-1)],[c,d]=line[Math.min(line.length-1,i+1)];
      const theta=Math.atan2(d-b,c-a);
      return [-1,1].map(k=>p(33.525+hand*(u-.114*k*Math.sin(theta)),v+.114*k*Math.cos(theta)));
    });
    surface(34);
    sweep(pairs,[[0,.073],[.04,.27,0x335233],[.18,.306,0x4c6d3d],[.84,.306,0x63824a],
      [1,.27,0x385633],[1,.073,0x375733]],y,rng);
    for(const pair of [pairs[0],pairs.at(-1)]) {
      const [a,b]=pair;
      quad(at(a,y+.08),at(b,y+.08),at(b,y+.28),at(a,y+.28),0x395735);
    }
    for(let i=4;i<21;i++) {
      const [x,z]=lerp(...pairs[i],1.98);
      ribbon(x,z,y-.093,i%4?0xf5efda:0xdec3b4,rng);
    }
  }
  for(let i=0;i<11;i++) {
    const a=i*2.4,r=.118*Math.sqrt(i);
    const [x,z]=p(33.525+Math.cos(a)*r,7.52+Math.sin(a)*r*2.7);
    flowering(x,y+.29,z,.28,i%3?0xb8aecf:0xd4c5cd,rng,y+.064);
  }
}

// Short, open returns keep the cross walk free and the view over the
// balusters clear. Follow the same tangents for the base and the coping.
function balustrade(rail,y,rng) {
  const ivory=0xe5ddcc,shade=0xb9b09f;
  const side=Math.sign(rail[0][1]-51);
  const sections=rail.map(([x,z],i)=>{
    const [a,b]=rail[Math.max(0,i-1)],[u,v]=rail[Math.min(i+1,16)];
    const angle=Math.atan2(b-v,a-u);
    return [(w,h)=>[x-w*Math.sin(angle),y+h,z+w*Math.cos(angle)],angle];
  });
  surface(67);
  for(const profile of [[[-.21,-.035],[-.21,.105],[-.164,.105],[-.164,.165],[.164,.165],[.164,.105],[.21,.105],[.21,-.035]],
    [[-.143,.716],[-.143,.761],[-.18,.779],[-.18,.847],[0,.871],[.18,.847],[.18,.779],[.143,.761],[.143,.716],[-.143,.716]]]) {
    for(let i=1;i<rail.length;i++) {
      const p=sections[i-1][0],q=sections[i][0];
      for(let j=1;j<profile.length;j++) {
        const a=profile[j-1],b=profile[j];
        quad(p(...a),p(...b),q(...b),q(...a),j===1 || j===9?shade:ivory);
      }
    }
  }
  for(const i of [0,16]) {
    const [x,z]=rail[i];
    for(const [w,h,b,col] of [[.676,-.038,.152,shade],[.615,.114,.077,ivory],[.515,.191,.549,0xd7cebe],
      [.58,.74,.065,shade],[.658,.805,.098,ivory],[.556,.903,.048,0xded5c3]])
      box(x,y+h,z,w,b,w,col,sections[i][1]);
  }
  // Six facets per turned stone spindle. Keep the shared rings open.
  for(let i=1;i<16;i++) {
    const [x,z]=rail[i];
    let last;
    for(const [h,r] of [[.16,.125],[.222,.125],[.252,.085],[.353,.119],[.486,.071],
      [.605,.052],[.65,.105],[.688,.092],[.719,.118]]) {
      const row=Array.from({length:6},(_,j)=>[x+r*Math.cos(j*TAU/6),y+h,z+r*Math.sin(j*TAU/6)]);
      if(last) for(let j=0;j<6;j++) quad(last[j],last[(j+1)%6],row[(j+1)%6],row[j],h===.252?shade:ivory);
      last=row;
    }
  }
  // A narrow strip of planting on the outer side follows the stonework.
  for(let i=1;i<16;i++) {
    const p=sections[i-1][0],q=sections[i][0];
    surface(36);
    quad(p(side*.17,-.009),p(side*.79,-.009),q(side*.79,-.009),q(side*.17,-.009),0x554933);
    const [x,,z]=q(side*(.474+.08*rng()),0);
    ribbon(x,z,y-.177,i%5?0xeae5d2:0xc9bfd0,rng);
  }
}

function esplanade(terrain,lift) {
  const y=terrain(-53,49.5)+lift;
  const rng=randomStream(49173);
  const lower=terrain(-33,51)+lift;
  inset(lower);
  for(const outline of esplanadeBeds) landingBed(outline,lower,rng);
  for(const rail of esplanadeRails) balustrade(rail,lower,rng);
  // Mortar on a low stone footing closes the joints even at grazing angles.
  // Map u along the course and v across it, both in metres.
  function course([x,z,w],[X,Z,W],court,i) {
    const width=Math.min(w,W),edge=width-.27;
    const base=terrain(x,z)+lift,rise=terrain(X,Z)+lift-base;
    const p=(u,v,h=0)=>[x+(X-x)*u,base+rise*u+h,z+(Z-z)*u+v*(w+(W-w)*u)/width];
    surface(16);
    quad(p(0,-width,-.009),p(1,-width,-.009),p(1,width,-.009),p(0,width,-.009),0x938976);
    for(const s of [-1,1]) {
      const v=s*width;
      quad(p(0,v,-.1),p(1,v,-.1),p(1,v),p(0,v),0xb3a48a);
    }
    function flag(a,b,col,stone) {
      if(b<a) [a,b]=[b,a];
      surface(stone);
      quad(p(.006,a+.006),p(.994,a+.006),p(.994,b-.006),p(.006,b-.006),col);
    }
    for(const s of [-1,1]) {
      flag(s*edge,s*(edge+.062),0x8c897d,67);
      flag(s*(edge+.062),s*width,0xe6e1d4,67);
    }
    const n=court?16:5;
    let a=-edge;
    for(let j=1;j<=n;j++) {
      const b=j===n?edge:-edge+(2*edge*j/n)+(court?0:.105*(i%2?1:-1)+.095*(rng()-.5));
      const panel=court && (j===4 || j===13) && (i===2 || i===5);
      flag(a,b,tint(panel?0xaaa699:0xd1c6b2,.956+.085*rng()),panel?67:16);
      if(panel) {
        surface(67);
        const m=(a+b)/2;
        quad(p(.12,m,.004),p(.5,m-.33,.004),p(.88,m,.004),p(.5,m+.33,.004),0xe4ded1);
      }
      a=b;
    }
  }
  for(let i=1;i<esplanadeWalk.length;i++) course(esplanadeWalk[i-1],esplanadeWalk[i],false,i);
  const row=i=>[-49.5-i*7/8,49.5,9];
  for(let i=0;i<8;i++) course(row(i),row(i+1),true,i);
  for(const s of [-1,1]) {
    const z=49.5+s*6.6;
    surface(16);
    box(-49.5,y-.087,z,.021,.085,4.8,0xb5a992);
    box(-56.5,y-.087,z,.021,.085,4.8,0xb5a992);
  }
  // Alyssum resumes beyond the cross walk, stopping at the tub stands.
  for(const s of [-1,1]) for(let i=3;i<=12;i++) {
    const [x,z,w]=ramp[i], [a,b,c]=ramp[i+1];
    for(let j=0;j<3;j++) {
      const u=(j+rng())/3, X=x+(a-x)*u, Z=z+(b-z)*u+s*(w+(c-w)*u+.34+.11*rng());
      if(Math.abs(X-ramp[5][0])<.77 || Math.abs(X-ramp[11][0])<.77) continue;
      ribbon(X,Z,terrain(X,Z)-.21,0xeee8d5,rng);
    }
  }
  for(const [x,z] of esplanadeSeats) {
    surface(16);
    for(const s of [-1,1]) {
      const a=x+s*.78;
      box(a,y,z,.36,.07,.51,0xbeb19a);
      box(a,y+.07,z,.24,.24,.37,0xd0c6af);
      box(a,y+.31,z,.31,.064,.48,0xccc2ae);
    }
    surface(67);
    box(x,y+.374,z,2.3,.094,.58,0xdcd7c9);
    box(x,y+.468,z,2.26,.02,.54,0xe4dfd3);
  }
  for(const [x,z] of esplanadeYews) {
    surface(36);
    ring(x,y-.079,z,.71,.094,.74,0x5a4936,16);
    surface(0);
    ring(x,y,z,.107,.48,.08,0x51462f,7);
    yew(x,y,z);
  }
  for(const [x,z] of esplanadeUrns) gardenVase(x,y-.09,z,rng);
}

export function buildParterre(y,trees,terrain,finish=.051) {
  for(const sx of [-1,1]) {
    // Seed the two sides independently.
    const rng=randomStream(sx<0?189505:4185125534);
    for(const sz of [-1,1]) quarter(sx,sz,y,trees,rng);
    for(let i=0;i<12;i++) {
      // Turn four of the existing 24 summer tubs up the new walk.
      // Keep the corresponding winter places in the galleries unchanged.
      let x=sx*33.36,z=16.55+i*5.97;
      if(sx<0 && i>=4 && i<=7) {
        const [a,b]=ramp[i===4 || i===7?5:11];
        x=a;
        z=b+(i<6?-3.79:3.79);
      }
      trees.push([x,z,.77]);
      surface(16);
      ring(x,terrain(x,z)-.018,z,.59,finish+.065,.57,0xc3ae8d,12);
      citrus(x,terrain(x,z)+finish+.047,z,-sx,rng);
    }
  }
  for(const sx of [-1,1]) for(const sz of [-1,1]) embroidery(sx,sz,y);
  const flowers=randomStream(19041);
  for(const [x,z] of urnCentres) gardenVase(x,y,z,flowers);
  esplanade(terrain,finish+.016);
  buildBorders(terrain);
  surface(0);
}
