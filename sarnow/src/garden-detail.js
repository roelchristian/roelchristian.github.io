// Plate XVIII. Draw one quarter in metres from the fountain, then
// reflect it about the two gravel walks. The broad mitre leaves room
// for a continuous circular promenade (11 / sqrt(2) m to the edging).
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
  // Three standards per quarter. The fourth corner opens towards the basin.
  for(const [u,v] of [[6.1,27.6],[25.9,27.6],[25.9,6.4]]) {
    const [x,z]=world(sx,sz,[u,v]);
    trees.push([x,z,.88]);
    ring(x,y+.1,z,1.1,.04,1.1,0x5b462f,16);
    ring(x,y+.13,z,.105,.37,.086,0x50432b,7);
    surface(34);
    ring(x,y+.36,z,.71,.18,.89,0x314927,12);
    ring(x,y+.54,z,.89,1.42,.23,0x395c32,12);
    ring(x,y+1.96,z,.23,.25,.11,0x466439,12);
    tuft(x,y+2.36,z,.33,.35,0x527331,rng,10);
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
// side and an oval bearing the family initial, facing the garden.
function citrus(x,y,z,face,rng) {
  const iron=0x544b3b,brass=0xbd9e5f;
  surface(0);
  for(const dx of [-.25,.25]) box(x+dx,y-.04,z,.1,.13,.57,iron);
  surface(17);
  const stave=(i,r,h)=>[x+r*Math.cos(i*TAU/18),y+h,z+r*Math.sin(i*TAU/18)];
  for(let i=0;i<18;i++) {
    quad(stave(i,.37,.075),stave(i+1,.37,.075),stave(i+1,.44,.9),stave(i,.44,.9),
      tint(0x809183,.87+.21*rng()));
  }
  surface(18);
  for(const [h,r] of [[.07,.39],[.68,.44],[.845,.46]]) ring(x,y+h,z,r,.055,r,brass,18);
  surface(36);
  ring(x,y+.89,z,.4,.013,.4,0x47392c,18);
  surface(18);
  for(const sign of [-1,1]) {
    const handle=(i,r)=>[x+r*Math.cos(i*TAU/10),y+.53+r*Math.sin(i*TAU/10),z+sign*.43];
    for(let i=0;i<10;i++) quad(handle(i,.055),handle(i,.077),handle(i+1,.077),handle(i+1,.055),iron);
  }
  const badge=(u,v,d)=>[x+face*(d+.085*v),y+.435+v,z-face*u];
  for(let i=0;i<16;i++) {
    const edge=k=>badge(.163*Math.cos(k*TAU/16),.21*Math.sin(k*TAU/16),.416);
    tri(edge(i),edge(i+1),badge(0,0,.425),0xe4d6ab);
  }
  const initial=[[.068,.079],[.038,.124],[-.048,.114],[-.074,.062],[-.056,.023],
    [.05,-.021],[.076,-.068],[.047,-.118],[-.041,-.122],[-.076,-.079]];
  for(let i=1;i<initial.length;i++) {
    const [a,b]=initial[i-1],[c,d]=initial[i],t=Math.atan2(d-b,c-a);
    const u=.014*Math.sin(t),v=.014*Math.cos(t);
    quad(badge(a-u,b+v,.43),badge(c-u,d+v,.43),badge(c+u,d-v,.43),badge(a+u,b-v,.43),iron);
  }
  const h=y+2.5+rng()*.18;
  surface(93);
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
  const rng=randomStream(189505);
  for(const sx of [-1,1]) {
    for(const sz of [-1,1]) quarter(sx,sz,y,trees,rng);
    for(let i=0;i<12;i++) {
      const x=sx*33.36,z=16.55+i*5.97;
      trees.push([x,z,.77]);
      citrus(x,terrain(x,z)+finish,z,-sx,rng);
    }
    // Two long oval beds of white peonies flank the foot of the steps.
    const floor=terrain(16*sx,12.2);
    surface(36);
    ring(16*sx,floor-.06,12.2,8.3,.17,8.12,0x654c36,36,.13);
    surface(3);
    for(let i=0;i<24;i++) {
      const x=16-7.5+i*15/23;
      for(const d of [-1,1]) {
        const z=12.2+d*.49*Math.sqrt(1-((x-16)/8)**2);
        flowering(sx*x,floor+.48+rng()*.24,z,.54,0xfff5e6,rng,floor+.04,91);
      }
    }
  }
  surface(0);
}
