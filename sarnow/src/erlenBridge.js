// Erlenbrücke. Distances along the road and across it, heights above the brook.
// Two polygonal oriels keep sightseers outside the width of the carriageway.
import {quad,tri,ring,surface} from './mesh.js';
import {woodGrade} from './woodCrossings.js';

const deck=s=>woodGrade(s,false);
export function erlenWidth(s) {
  const d=Math.abs(s);
  return 2.075+Math.max(0,Math.min(1.5,(2.15-d)*1.25));
}

export function erlenDeck(along,across) {
  if(along>10) return null;
  // The sloping returns of the bays need clearance normal to the ironwork.
  if(along<7.2) {
    const edge=erlenWidth(along);
    const pad=along>.76 && along<2.34 ? .42 : .29;
    if(across<edge-pad) return deck(along);
    return across<edge+pad?false:null;
  }
  const inner=along<7.87?1.69:Math.min(2.075,1.9+(along-7.87)*.17);
  return across<inner?deck(along):across<2.7+(along-7.2)*.18?false:null;
}

export function erlenBridge(beam,p) {
  const iron=0x243e36,light=0x416156,gold=0xc49c50,stone=0xc1ad8c,cap=0xe1ceb0;
  const half=[.95,2.15,3.5,4.85,6.2,7.55,7.8,10];
  const stations=[...half.map(s=>-s).reverse(),...half];
  const at=(s,side,h,inset=0)=>p(s,side*(erlenWidth(s)-inset),deck(s)+h);
  for(let i=1;i<stations.length;i++) {
    const a=stations[i-1],b=stations[i],middle=a<0&&b>0;
    const guard=Math.max(Math.abs(a),Math.abs(b))<=7.55;
    surface(5);
    quad(at(a,-1,0),at(a,1,0),at(b,1,0),at(b,-1,0),0xc4b292);
    surface(0);
    quad(at(a,-1,-.16),at(b,-1,-.16),at(b,1,-.16),at(a,1,-.16),iron);
    for(const side of [-1,1]) {
      const L=(h,d=0)=>at(a,side,h,d),R=(h,d=0)=>at(b,side,h,d);
      const band=(y,z,d,e,col)=>quad(L(y,d),R(y,d),R(z,e),L(z,e),col);
      band(-.16,0,0,0,iron);
      if(!guard) continue;
      // Flush two-colour margin follows the splayed sides of the oriels.
      band(.011,.011,.15,.33,cap);
      band(.012,.012,.33,.382,0x766853);
      band(1.099,1.119,.135,.135,gold);
      band(.09,.09,0,.15,stone);
      band(0,.09,.15,.15,stone);
      band(0,.09,0,0,light);
      band(-.12,-.089,-.007,-.007,light);
      // Solid handrail above openwork panels. Flat ribbons for the curls.
      for(const [h,r] of [[.215,.023],[1.065,.05]]) {
        band(h,h+.06,.08-r,.08-r,iron);
        band(h,h+.06,.08+r,.08+r,iron);
        band(h+.06,h+.06,.08-r,.08+r,light);
      }
      const rails=s=>side*(erlenWidth(s)-.08);
      if(a> -7.55) {
        beam(a,rails(a),deck(a)+.09,.094,.094,1.085,iron);
        beam(a,rails(a),deck(a)+1.175,.117,.117,.044,gold);
      }
      const span=Math.hypot(b-a,rails(b)-rails(a));
      const point=(x,y)=>{
        const t=.5+x/span;
        return p(a+t*(b-a),rails(a)+t*(rails(b)-rails(a)),deck(a)+t*(deck(b)-deck(a))+y);
      };
      // Each scroll is cut from one narrow flat. All panels share the
      // same handedness when seen from the carriage.
      const stroke=(line,w,col)=>{
        for(let k=1;k<line.length;k++){
          const [x,y]=line[k-1],[u,v]=line[k],f=w/Math.hypot(u-x,v-y);
          const dx=(v-y)*f,dy=(x-u)*f;
          quad(point(x+dx,y+dy),point(u+dx,v+dy),point(u-dx,v-dy),point(x-dx,y-dy),col);
        }
      };
      for(const sign of [-1,1]){
        const sx=sign*span;
        stroke([[.46,1.08],[.36,.88],[.27,.67],[.20,.49],[.21,.34],[.29,.28],
          [.35,.38],[.32,.48]].map(([x,y])=>[x*sx,y]),.021,iron);
        stroke([[.27,.67],[.18,.85],[.17,.98],[.23,1.065]].map(([x,y])=>[x*sx,y]),.018,iron);
        const x=.27*sx;
        quad(point(x,.65),point(x+.055,.76),point(x,.86),point(x-.055,.76),gold);
        stroke([[.415*sx,.26],[.415*sx,1.08]],.018,iron);
      }
      if(middle) {
        // Gilt S in a laurel oval, read from within each lookout.
        const oval=Array.from({length:17},(_,j)=>[.28*Math.cos(j*Math.PI/8),.665+.397*Math.sin(j*Math.PI/8)]);
        stroke(oval,.032,iron);
        for(const hand of [-1,1])for(let k=-2;k<=2;k++){
          const a=k*.37;
          const leaf=(t,r)=>point(hand*(.33+r)*Math.cos(a+t),.665+(.39+r)*Math.sin(a+t));
          quad(leaf(-.18,0),leaf(-.02,.013),leaf(.14,.089),leaf(-.04,.068),gold);
        }
        stroke([[.13,.78],[.11,.88],[.01,.929],[-.113,.87],[-.132,.765],[-.07,.699],
          [.075,.637],[.132,.555],[.1,.45],[-.02,.406],[-.115,.459],[-.14,.543]]
          .map(([x,y])=>[-x*side,y]),.027,gold);
      } else {
        stroke([[0,.265],[0,1.07]],.022,iron);
        for(const sign of [-1,1]) stroke([[0,.37],[.12*sign,.665],[0,.96]],.018,iron);
      }
    }
  }
  // The ribs spring from rusticated stone seats. Hollow spandrels and
  // cantilever brackets leave the brook visible through the casting.
  const rib=s=>.66-.017*s*s;
  for(const side of [-1,1]) {
    const t=1.99*side;
    for(let i=-6;i<6;i++) {
      const a=i,b=i+1;
      const A=(h,d=0)=>p(a,t+d*side,rib(a)+h);
      const B=(h,d=0)=>p(b,t+d*side,rib(b)+h);
      for(const d of [-.1,.1]) quad(A(-.17,d),A(0,d),B(0,d),B(-.17,d),iron);
      for(const y of [0,-.17]) quad(A(y,-.1),A(y,.1),B(y,.1),B(y,-.1),light);
      quad(A(-.044,.108),B(-.044,.108),B(-.021,.108),A(-.021,.108),light);
      const top=deck(a+.5)-.15;
      for(const s of [a,b])
        quad(p(s-.043,t,rib(s)-.015),p(s+.043,t,rib(s)-.015),
          p(a+.54,t,top),p(a+.46,t,top),iron);
    }
    for(const s of [-.87,0,.87]){
      for(const d of [-.047,.047]) tri(p(s+d,t,.29),p(s+d,t,.82),p(s+d,3.48*side,.82),iron);
    }
    surface(51);
    for(let k=0;k<4;k++)beam(side*7.9,0,-.84+k*.36,4.16,4.48,.35,k%2?0xa28f70:0xb09c7c);
    beam(side*6.63,0,.59,1.75,4.59,.083,stone);
    for(const j of [-1,1]){
      const s=side*7.55,z=j*2.185;
      for(let k=0;k<3;k++)beam(side*(8.24+k*.66),j*(2.32+.115*k),-.63,.655,.54,1.47-.11*k,stone);
      beam(s,z,.48,.82,.82,.58,stone);
      beam(s,z,1.06,.76,.76,.11,cap);
      beam(s,z,1.17,.62,.62,.92,stone);
      beam(s,z,2.09,.74,.74,.086,cap);
      beam(s,z,2.176,.81,.81,.095,stone);
      // Cut stone panels on the road and river faces. The relief is
      // kept within the projecting plinth, clear of the coach wheels.
      surface(0);
      for(const axis of [-1,1])for(const face of [0,1]){
        const q=(u,h,d)=>face?p(s+u,z+axis*d,h):p(s+axis*d,z+u,h);
        const frame=(w,h,d,c)=>quad(q(-w,1.63-h,d),q(w,1.63-h,d),q(w,1.63+h,d),q(-w,1.63+h,d),c);
        frame(.24,.38,.315,0x8f806a);
        frame(.213,.35,.325,cap);
        frame(.184,.319,.331,0xb49e7e);
        for(let k=0;k<8;k++){
          const a=k*Math.PI/4;
          const f=(b,r,d)=>q(r*Math.cos(a+b),1.63+1.48*r*Math.sin(a+b),d);
          quad(f(0,.012,.349),f(-.34,.082,.357),f(0,.168,.342),f(.34,.082,.357),k%2?light:iron);
        }
        quad(q(-.042,1.63,.366),q(0,1.692,.366),q(.042,1.63,.366),q(0,1.568,.366),gold);
      }
      surface(51);
      // Flared tazza on a waisted socle, with a recessed bowl.
      let y=2.271,r=.222;
      for(const [h,top,col] of [[.084,.225,cap],[.14,.104,stone],[.089,.159,cap],
        [.19,.326,stone],[.094,.34,cap],[.07,.292,stone],[.076,.36,cap],[.045,.36,stone],
        [.001,.284,cap],[-.105,.217,0x77694e]]) {
        ring(...p(s,z,y),r,h,top,col,10,1,h<0);
        y+=h;r=top;
      }
    }
    surface(0);
  }
}
