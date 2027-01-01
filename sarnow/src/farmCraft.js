// Fittings on the three benches of the home farm. The larger pieces are
// part of the static landscape. Only the close joinery uses the detail pass.
import {box,quad,tri,surface,tint,randomStream,TAU} from './mesh.js';
import {register} from './exteriorDetail.js';

const oak=0x63432d,deal=0xad8458,wood=0x866041,tar=0x493931;
const iron=0x383937,slate=0x555854,cream=0xd3bb8c;
const sides=[-1,1];

// The threshing barn vents through paired cowls. The smaller hay barn
// has a single long louvred lantern over the open cartway.
export function barnRoof({p,block,roof},W,D,h,rise) {
  const level=h+rise,paired=W>50,w=paired?3.25:5.6;
  surface(61);
  for(const u of paired?[-W*.21,W*.21]:[0]) {
    block(u,level-.55,0,w,1.48,1.44,0x40352b);
    for(const side of sides) {
      for(const t of [-1,0,1])block(u+t*(w/2-.07),level-.43,side*.74,.14,1.41,.14,oak);
      for(let i=0;i<4;i++)block(u,level+.025+i*.214,side*.76,w,.094,.19,wood);
      block(u,level-.14,side*.74,w+.14,.12,.24,tar);
    }
    roof(u,level+.96,0,w+.62,2.13,.65,w-.92,.11,tar,false,4);
    block(u,level+1.56,0,w-.75,.11,.15,wood);
    register(p(u,level+.45,0),w*.65,()=>{
      surface(61);
      for(const side of sides) for(let i=0;i<4;i++){
        const lip=(a,b)=>p(u+a,level+.06+i*.214-b*.08,side*(.845+b*.075));
        quad(lip(-w/2,0),lip(w/2,0),lip(w/2,1),lip(-w/2,1),deal);
      }
      surface(0);
    });
  }
  // A pentice over the main pair of leaves distinguishes the through
  // drive from the narrower bays. Keep the raised load clear below it.
  for(const side of sides) {
    const face=(u,k,v)=>p(u,k,side*(D/2+v));
    surface(61);
    quad(face(-3.15,h,.1),face(3.15,h,.1),face(3.15,h-.45,1.59),face(-3.15,h-.45,1.59),tar);
    block(0,h-.56,side*(D/2+1.55),6.32,.12,.14,wood);
    for(const t of sides) {
      const u=t*2.67;
      block(u,h-1.45,side*(D/2+.14),.2,1.28,.23,oak);
      for(const a of [-.086,.086])quad(face(u+a,h-1.39,.22),face(u+a,h-1.2,.22),
        face(u+a,h-.48,1.45),face(u+a,h-.58,1.45),wood);
    }
    register(face(0,h-.36,.9),3.6,()=>{
      for(let i=1;i<25;i++){
        const u=-3.15+i*.252;
        quad(face(u,h+.012,.1),face(u+.022,h+.012,.1),
          face(u+.022,h-.438,1.59),face(u,h-.438,1.59),oak);
      }
    });
  }
  surface(0);
}

// A light iron hood hung on wall brackets leaves the shoeing floor
// entirely open. A smith's trade sign hangs outside the near jamb.
export function smithHood({p,block},v,h) {
  const q=(u,y,d)=>p(u,y,v+d);
  surface(0);
  quad(q(-3,h-.08,.15),q(3,h-.08,.15),q(3,h-.56,2.45),q(-3,h-.56,2.45),slate);
  block(0,h-.68,v+2.42,6.08,.13,.12,iron);
  for(const t of sides) {
    const u=t*2.72;
    block(u,h-1.72,v+.15,.15,1.62,.23,iron);
    for(const a of [-.066,.066])quad(q(u+a,h-1.69,.22),q(u+a,h-1.56,.22),
      q(u+a,h-.53,2.36),q(u+a,h-.67,2.36),iron);
  }
  for(let i=-4;i<=4;i++) {
    const u=i*.64;
    quad(q(u,h-.058,.15),q(u+.035,h-.058,.15),q(u+.035,h-.538,2.45),q(u,h-.538,2.45),0x787971);
  }
  block(-2.74,2.98,v+.59,.069,.071,1.05,iron);
  block(-2.74,2.79,v+1,.033,.21,.04,iron);
  block(-2.74,2.794,v+1,.412,.038,.044,iron);
  const rim=(j,r,d)=>q(-2.74+Math.cos(j)*r,2.5+Math.sin(j)*r,d);
  for(let i=0;i<16;i++) {
    const a=2.39+i*.29,b=a+.29;
    quad(rim(a,.32,1.03),rim(b,.32,1.03),rim(b,.23,1.03),rim(a,.23,1.03),iron);
    quad(rim(a,.32,1.03),rim(b,.32,1.03),rim(b,.32,.97),rim(a,.32,.97),0x63594a);
  }
  for(const t of sides)block(-2.74+t*.185,2.66,v+1,.036,.15,.044,iron);
}

// Strapped shutters and tie plates distinguish the rendered stores
// from the open-jointed plank siding of the implement sheds.
export function storeFront({p,block},W,D,h) {
  const n=2*Math.floor(W/12)+1;
  for(const side of sides) {
    const v=D/2*side;
    for(let j=1;j<=(n>>1);j++)for(const t of sides) {
      const centre=t*W*j/n;
      surface(61);
      for(const a of sides){
        const u=centre+a*1.02;
        block(u,1.45,v+side*.084,.57,1.42,.081,0x586252);
        for(const b of [1.66,2.58])block(u,b,v+side*.134,.61,.068,.04,0x38413a);
      }
      surface(0);
      block(centre,h-.94,v+side*.04,.074,.44,.098,iron);
      block(centre,h-.78,v+side*.061,.28,.076,.093,iron);
      register(p(centre,2.1,v),2,()=>{
        for(const a of sides)for(const k of [-.09,.09])
          block(centre+a*1.02+k,1.46,v+side*.13,.017,1.39,.014,0x374136);
      });
    }
  }
}

export function loadingGear({p,block},D,h,stage) {
  const front=-D/2-stage.depth;
  for(const side of sides) {
    const u=side*stage.offset;
    surface(61);
    block(u,.65,front+.18,stage.length,.2,.23,oak);
    for(const t of sides) {
      const end=u+2.42*t;
      block(end,.36,front+.38,.28,.085,.29,iron);
      block(end,.74,front+.105,.22,.26,.105,iron);
    }
    register(p(u,1,front+1.45),3.45,()=>{
      for(let i=1;i<=11;i++){
        const v=front+i*stage.depth/12;
        block(u,1.002,v,stage.length,.009,.015,oak);
      }
      for(const t of sides)for(const a of [-.049,.049])
        block(u+2.42*t+a,.795,front+.035,.032,.032,.04,0x8d8b77);
    });
  }
  // Iron sheave under the projecting beam, with a return to the loft.
  surface(0);
  const rim=(a,u,r)=>p(u,h-.62+r*Math.cos(a),-10.65+r*Math.sin(a));
  for(let i=0;i<14;i++) {
    const a=i*TAU/14,b=(i+1)*TAU/14;
    quad(rim(a,-.062,.19),rim(a,.062,.19),rim(b,.062,.19),rim(b,-.062,.19),iron);
    for(const t of sides)tri(rim(a,.062*t,.19),rim(b,.062*t,.19),rim(a,.062*t,0),oak);
  }
  for(const t of sides)block(t*.096,h-.71,-10.65,.052,.32,.17,iron);
  block(0,h-.833,-9.27,.04,.04,2.78,oak);
  register(p(0,h-.65,-10.65),2,()=>{
    for(const t of sides)block(t*.129,h-.67,-10.65,.043,.09,.09,cream);
  });
}

// Unhitched two-wheel cart. Rest the shafts on a trestle beside the
// shed, away from the through lane between the barn and the cart doors.
export function parkedCart(x,y,z) {
  const at=(u,k,v)=>[x+u,y+k,z+v];
  const block=(a,b,c,...args)=>box(...at(a,b,c),...args);
  surface(61);
  block(0,.62,-.79,1.29,.105,2.56,wood);
  block(0,.537,-.8,1.82,.112,.13,iron);
  block(0,.72,-2.045,1.25,.47,.086,oak);
  block(0,.72,.445,1.25,.47,.086,deal);
  block(0,.49,1.87,1.21,.106,.16,wood);
  for(const s of sides) {
    const u=s*.8;
    for(let i=0;i<3;i++)block(s*.61,.72+i*.158,-.8,.086,.143,2.52,i===1?deal:wood);
    for(const t of [-1.94,.32])block(.668*s,.61,t,.072,.62,.089,oak);
    block(.42*s,.595,1.1,.088,.091,2.14,oak);
    block(.5*s,-.15,1.87,.115,.65,.12,oak);
    block(u,.473,-.8,.247,.211,.212,wood);
    block(s*.926,.522,-.8,.034,.118,.11,iron);
    const w=(j,r,d=0)=>at(u+s*d,.581+r*Math.sin(j),-.8+r*Math.cos(j));
    for(let i=0;i<20;i++){
      const a=i*TAU/20,b=(i+1)*TAU/20;
      surface(0);
      quad(w(a,.59,-.055),w(b,.59,-.055),w(b,.59,.055),w(a,.59,.055),iron);
      for(const t of sides)quad(w(a,.58,t*.055),w(b,.58,t*.055),w(b,.507,t*.055),w(a,.507,t*.055),wood);
      if(i%2===0)quad(w(a-.28,.065),w(a+.28,.065),w(a+.039,.52),w(a-.039,.52),deal);
    }
  }
  register(at(0,.72,0),2.6,()=>{
    for(let i=-2;i<=2;i++)block(i*.214,.726,-.8,.012,.008,2.34,oak);
    for(const s of sides)for(const t of [-1.94,.32]){
      block(.67*s,1.079,t,.097,.077,.101,iron);
      for(let i=0;i<3;i++)block(s*.714,.773+i*.158,t,.029,.034,.034,iron);
    }
  });
  surface(0);
}

// Short oak billets dry in cross-laid courses. Two loose hoops stand
// on edge against the end stop, beside the six finished casks.
export function cooperStock(x,y,z) {
  const rand=randomStream(1924);
  surface(61);
  for(const t of sides) {
    box(x+t*.54,y-.06,z-.32,.16,.32,2.9,oak);
    box(x+t*.57,y-.1,z+1.09,.1,1.47,.11,wood);
  }
  for(let j=0;j<6;j++){
    for(let i=-2;i<=2;i++){
      const k=1.35+.08*rand();
      box(x+i*.277,y+.26+j*.145,z-.33,.234,.091,k*2,tint(deal,.78+.28*rand()));
    }
    for(const t of sides)box(x,y+.35+j*.145,z-.33+t*1.05,1.52,.056,.089,oak);
  }
  surface(0);
  for(const t of sides) {
    const r=t===1?.422:.495;
    const q=(a,d)=>[x+t*.26+Math.cos(a)*r,y+r+Math.sin(a)*r,z+1.31+d+.14*(1-Math.sin(a))+.06*t];
    for(let i=0;i<20;i++){
      const a=i*TAU/20,b=(i+1)*TAU/20;
      quad(q(a,0),q(b,0),q(b,.054),q(a,.054),iron);
    }
  }
}

// Keep the central doors free for the carts. The shallow racks hang on
// the frame of a blind bay, within the existing wall clearance.
export function shedBay({p,block},id,D) {
  const tools=id==='shed1',cart=id==='shed2',timber=id==='shed3';
  const side=cart?-1:1,u=cart?9.5:timber?-7:6;
  const face=(a,k,d)=>p(u+a,k,side*(D/2+d));
  const piece=(a,k,d,w,l,t,col)=>block(u+a,k,side*(D/2+d),w,l,t,col);
  const reach=cart?2.79:.87,half=cart?2.86:2.17;
  surface(61);
  quad(face(-half,3.52,.13),face(half,3.52,.13),face(half,3.02,reach),face(-half,3.02,reach),tar);
  piece(0,2.91,reach,2*half+.08,.13,.13,wood);
  for(const t of sides) {
    const a=t*(half-.25);
    piece(a,1.93,.14,.14,1.54,.16,oak);
    for(const k of [-.074,.074])
      quad(face(a+k,1.96,.2),face(a+k,2.12,.2),face(a+k,3.08,reach-.12),face(a+k,2.94,reach-.12),wood);
  }
  if(timber) {
    for(const t of sides)piece(t*1.34,.68,.23,.1,1.66,.18,oak);
    for(let i=0;i<6;i++)piece(0,.79+i*.219,.279,3.16+i%3*.31,.136,.14,i%2?deal:wood);
  } else if(!cart) {
    piece(0,1.86,.18,3.32,.145,.12,oak);
    // Rakes, or a short hay ladder and a two-pronged fork.
    for(const a of (tools?[-1.16,-.39,.4,1.15]:[-1.09,-.55,.86])){
      const ladder=!tools&&a<0;
      piece(a,.51,.269,ladder?.068:.048,ladder?2.23:1.79,.061,deal);
      if(ladder)continue;
      piece(a,2.21,.27,tools?.62:.28,.079,.07,tools?wood:iron);
      const n=tools?8:2;
      for(let i=0;i<n;i++)piece(a+(i/(n-1)-.5)*(tools?.53:.24),2.27,.27,.027,tools?.14:.29,.034,tools?deal:iron);
    }
    if(!tools)for(let j=0;j<7;j++)piece(-.82,.68+j*.297,.281,.55,.045,.057,wood);
  }
  surface(0);
}
