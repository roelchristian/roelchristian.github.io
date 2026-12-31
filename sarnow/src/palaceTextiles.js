import {binding,loom,textile} from './looms.js';
import {cover,squab} from './upholstery.js';
// The wool and silk carry their dye colours in the mesh, so the folds,
// borders and figures also survive in the software view.
import {quad,tri,tint,TAU,randomStream} from './mesh.js';

const pair=[-1,1], walnut=0x5e4031, dark=0x402c24;
export function faded(c,amount=.28) {
  const flax=0xb6a38a;
  return [16,8,0].reduce((n,s)=>n*256+
    Math.round(((c>>s)&255)*(1-amount)+((flax>>s)&255)*amount),0);
}

// A continuous sprung seat, with a shallow roll to the front and a
// camel back. Keep the old arm height for the throw in Józef's rooms.
export function upholstered({p,B,R,use,covering='wool'},w,d,c=0x784b44) {
  const cloth=cover(covering,p);
  const a=w/2,b=d/2,col=faded(c,.16),welt=tint(col,.78);
  use(61);
  for(const i of pair) {
    const x=i*(a-.058);
    for(const z of [b-.057,.055-b]) {
      R(x,z,0,.021,.284,.039,walnut,7);
      R(x,z,.284,.046,.055,.04,dark,7);
    }
    B(x,.057-b,.325,.062,.076,.558,walnut);
    R(x,b-.066,.395,.028,.235,.039,walnut,8);
    B(x,0,.624,.081,d-.042,.051,walnut);
    use(cloth);
    squab(p,x,-.012,.675,.077,d-.146,.045,col);
    use(61);
  }
  B(0,0,.331,w-.034,d-.044,.078,walnut);
  B(0,b-.02,.351,w-.088,.009,.012,0x916e4d);
  use(cloth);
  squab(p,0,.0305,.409,w-.198,d-.089,.123,col,Math.max(1,Math.round(w/.78)));
  const n=w>1?14:8;
  const back=(j,z,k)=>{
    const u=2*j/n-1;
    return p((a-.028)*u,z-b+.023*u*u,.508+k*(.502-.12*u*u+.026*Math.cos(2*TAU*u)));
  };
  // Shape the two faces and the narrow wood crest along the same curve.
  for(let j=0;j<n;j++) {
    const band=(z,k,v,t,c)=>quad(back(j,z,k),back(j+1,z,k),back(j+1,v,t),back(j,v,t),c);
    use(61);
    band(.019,0,.019,1,walnut);
    band(.019,1,.11,1,walnut);
    band(.11,1,.121,.936,walnut);
    use(cloth);
    band(.121,.936,.127,.906,welt);
    band(.127,.906,.146,.813,col);
    // Ease the stuffing into the timber at the edges.
    const bulge=i=>.028*(1-(2*i/n-1)**2);
    for(const [v,t,r,q] of [[.813,.49,.146,.181],[.49,.18,.181,.178],[.18,0,.178,.166]]){
      const point=(i,k,z)=>back(i,z+bulge(i)*Math.sin(Math.PI*k/.813),k);
      quad(point(j,v,r),point(j+1,v,r),point(j+1,t,q),point(j,t,q),t===0?tint(col,.91):col);
    }
    if(j===0||j===n-1) {
      const end=j===0?0:n;
      use(61);
      let last=back(end,.019,1);
      for(const [z,k] of [[.11,1],[.121,.936],[.127,.906],[.146,.813],[.181,.49],[.178,.18],[.166,0]]) {
        const next=back(end,z,k);
        tri(back(end,.019,0),last,next,walnut);
        last=next;
      }
    }
  }
}

// Mitred guards and a scrolling leaf border. Work the pattern in local
// metres to keep the scale of the weave independent of the room size.
export function carpet({p,use},w,d,dye=0x78483f,medallion=false,kind) {
  const runner=Math.min(w,d)<1.45;
  kind??=runner?'wilton':Math.min(w,d)<2.2?'kilim':'knotted';
  binding(p,use,w,d,dye,!runner && kind==='knotted');
  textile(use,p,kind);
  const a=w/2,b=d/2,k=Math.min(.315,.19*Math.min(a,b));
  const field=faded(dye,.32), cord=tint(field,.71), straw=faded(field,.64);
  const ground=faded(field,.26);
  const corner=(i,t)=>p((i===0||i===3?-1:1)*(a-k*t),(i<2?-1:1)*(b-k*t),.013);
  let inset=0;
  for(const [t,c] of [[.10,cord],[.16,straw],[.26,field],[.31,straw],[.78,cord],[.84,straw],[.95,field],[1,ground]]) {
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      quad(corner(i,inset),corner(j,inset),corner(j,t),corner(i,t),c);
    }
    inset=t;
  }
  quad(...[0,1,2,3].map(i=>corner(i,1)),field);
  if(k<.145) return;
  for(const side of pair) for(const across of [true,false]) {
    const span=(across?a:b)-.56*k, offset=(across?b:a)-.55*k;
    const count=Math.round(span/Math.max(.13,k*.74));
    const at=(i,v)=>{
      const x=span*(2*i/count-1), z=side*(offset+v*k);
      return across?p(x,z,.016):p(z,x,.016);
    };
    for(let i=0;i<count;i++) {
      for(const j of pair) {
        const t=i+.5;
        quad(at(t,0),at(t+j*.148,-.043*j),at(t+j*.385,.136*j),at(t+j*.152,.123*j),ground);
      }
      quad(at(i+.424,0),at(i+.5,.095),at(i+.576,0),at(i+.5,-.095),straw);
    }
  }
  if(!medallion) return;
  // A faded oval reserve on the upper hall carpet, with a laurel wreath.
  const at=(i,r,y=.016)=>p(a*.62*r*Math.cos(i*TAU/48),b*.51*r*Math.sin(i*TAU/48),y);
  for(let i=0;i<48;i++) {
    for(const [r,t,c] of [[1,.98,straw],[.98,.82,cord],[.82,.793,straw],[.793,.26,ground],[.26,.22,cord]])
      quad(at(i,r),at(i+1,r),at(i+1,t),at(i,t),c);
    tri(at(i,.22),at(i+1,.22),p(0,0,.016),field);
    for(const j of pair)
      tri(at(i,.90,.019),at(i+.58,.90+.066*j,.019),at(i+1.25,.90+.047*j,.019),straw);
    if(i%4===0) quad(at(i,.225,.02),at(i+1.18,.465,.02),at(i,.643,.02),at(i-1.18,.465,.02),field);
  }
}

// Wool verdure in the anteroom. Foliage, water, a distant house and
// the little bridge are worked in the same limited range of yarns.
export function verdure({p,B,R,use},w,d) {
  const rng=randomStream(1895);
  use(61);
  B(0,.094,3.28,w+.22,.046,.044,walnut);
  for(const j of pair) R(j*(w*.5+.117),.094,3.264,.035,.057,.034,0x98754b,8);
  use(loom.verdure);
  // The heavy backing bows away from the wall. Subdivide the long
  // colour fields so the landscape stays on the same curve as the border.
  const at=(u,v,z=0)=>{
    const bow=Math.sin(Math.PI*u);
    return p((u-.5)*w,.106+z*.002+.016*bow+.003*Math.sin(u*TAU*3),
      1.45+v*d-.021*bow-.006*Math.sin(u*TAU*9)**2);
  };
  const strip=(a,b,l,h,z,c)=>{
    const n=Math.ceil((b-a)*40);
    for(let i=0;i<n;i++){
      const x=a+(b-a)*i/n,t=a+(b-a)*(i+1)/n;
      quad(at(x,l,z),at(t,l,z),at(t,h,z),at(x,h,z),c);
    }
  };
  for(let i=0;i<9;i++) strip(.04+i*.11,.078+i*.11,.986,1.045,0,0x59665a);
  for(const [i,c] of [0x43544a,0xb19972,0x596451,0xc0ab82,0xd0bc96].entries()) {
    const t=[0,.009,.016,.053,.059][i];
    strip(t,1-t,t*w/d,1-t*w/d,i,c);
  }
  for(const j of pair) for(let i=0;i<22;i++) {
    const x=.076+i*.04,y=.5+j*(.5-.035*w/d);
    quad(at(x-.016,y,4),at(x,y+.013,4),at(x+.016,y,4),at(x,y-.013,4),0xb4a17c);
  }
  const lo=.059*w/d;
  for(const [k,c] of [0x9d9e81,0x7c8b77,0x5d786c].entries()) {
    const ridge=i=>.59-.086*k+.032*Math.sin(i*.21+3*k)+.036*Math.sin(i*.46+2*k)+.012*rng();
    let h=ridge(0);
    for(let i=0;i<48;i++) {
      const x=.059+.882*i/48,t=ridge(i+1);
      quad(at(x,lo,5+k),at(x+.882/48,lo,5+k),at(x+.882/48,t,5+k),at(x,h,5+k),c);
      h=t;
    }
  }
  strip(.06,.94,lo,.35,8,0x82988a);
  for(let i=0;i<31;i++) {
    const x=.22+rng()*.51,y=.14+rng()*.20;
    strip(x,x+rng()*.078,y,y+.003,9,0xb3ad8e);
  }
  strip(.52,.683,.421,.535,8,0xc6b38b);
  quad(at(.506,.535,9),at(.697,.535,9),at(.668,.579,9),at(.543,.579,9),0x726953);
  for(let i=0;i<5;i++) strip(.535+i*.031,.547+i*.031,.456,.51,9,0x687364);
  for(let i=0;i<24;i++) {
    const arch=j=>at(.54+.126*Math.cos(j*TAU/48),.294+.075*Math.sin(j*TAU/48),11);
    const top=j=>at(.54+.126*Math.cos(j*TAU/48),.395,11);
    quad(arch(i),arch(i+1),top(i+1),top(i),0xb09f7f);
  }
  strip(.319,.414,.291,.394,11,0x948a6a);
  strip(.666,.78,.291,.394,11,0x948a6a);
  strip(.305,.79,.392,.411,12,0xc4b28e);
  for(const j of pair) {
    const point=(x,y,z)=>at(.5+j*(x-.5),y,z);
    let prev=.36;
    for(let i=1;i<=16;i++) {
      const t=i/16, x=.06+t*.41;
      const y=Math.max(lo+.004,lo+(.36-lo)*(1-t)+.011*Math.sin(i*1.45+j)+.014*rng());
      quad(point(x-.41/16,lo,12),point(x-.41/16,prev,12),point(x,y,12),point(x,lo,12),0x485d50);
      prev=y;
    }
    for(let i=0;i<3;i++) {
      const x=.15+.083*i,h=.731-.104*i+(j<0?.04:0);
      quad(point(x-.022,.17,13),point(x+.021,.17,13),point(x+.028,h,13),point(x,h,13),0x514f3c);
      for(const side of pair) {
        const x1=x+side*.066;
        quad(point(x,.62*h,13.2),point(x+.015,.62*h,13.2),point(x1+.006,h-.023,13.2),point(x1,h-.023,13.2),0x514f3c);
      }
      for(let m=0;m<20;m++) {
        const u=x+(rng()-.43)*.128, v=h+(rng()-.5)*.226,r=Math.min(.026+rng()*.032,u-.06);
        const col=[0x39594f,0x516e5c,0x657957,0x7b865e][Math.floor(rng()*4)];
        const layer=14+.12*(20*i+m);
        const leaf=t=>point(u+r*Math.cos(t),v+r*.83*Math.sin(t),layer);
        for(let k=0;k<7;k++) tri(point(u,v,layer),leaf(k*TAU/7),leaf((k+1)*TAU/7),col);
      }
    }
  }
  use(loom.braid);
  for(let i=0;i<78;i++){
    const u=(i+.5)/78,v=-.025-rng()*.011,lean=.003*(rng()-.5);
    for(const sign of pair){
      const x=u+sign*.0026;
      quad(at(u,0,1),at(x,0,1),at(x+lean+sign*.002,v,1),at(x+lean,v,1),
        tint(0xb6a384,.85+.24*rng()));
    }
  }
}
