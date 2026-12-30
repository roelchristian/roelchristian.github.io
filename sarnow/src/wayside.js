// Freestanding objects in the six roadside clearings. Local +z faces
// the road. Keep the common brass star small enough to read at arm's length.
import {finds} from './forestFinds.js';
import {TAU,box,ring,tri,quad,surface} from './mesh.js';
const stone=0xc4b59a,cream=0xeadfc7,oak=0x603c25,iron=0x292929,
  gold=0xdba544,bronze=0x987243,green=0x204441,red=0x9e3126;

export function buildWayside(terrain) {
  for(const f of finds) {
    const h=terrain(f.x,f.z),c=Math.cos(f.angle),s=Math.sin(f.angle);
    const p=(x,y,z)=>[f.x+c*x-s*z,h+y,f.z+s*x+c*z];
    function block(x,y,z,w,H,d,col,mat=16) {
      surface(mat); box(...p(x,y,z),w,H,d,col,f.angle);
    }
    function lathe(x,z,profile,col,mat=16,n=20) {
      surface(mat);
      for(let i=1;i<profile.length;i++) {
        const [y,r]=profile[i-1],[Y,R]=profile[i];
        ring(...p(x,y,z),r,Y-y,R,col,n);
      }
    }
    // A raised bead bent to an ellipse in the vertical plane.
    function bead(x,y,z,w,H,r,col,mat=18) {
      surface(mat);
      const point=(a,b)=>p(x+(w+r*Math.cos(b))*Math.cos(a),y+(H+r*Math.cos(b))*Math.sin(a),z+r*Math.sin(b));
      for(let i=0;i<40;i++) for(let j=0;j<6;j++) {
        const a=i*TAU/40,b=j*TAU/6,A=a+TAU/40,B=b+TAU/6;
        quad(point(a,b),point(A,b),point(A,B),point(a,B),col);
      }
    }
    function stroke(x,y,u,v,z,w,col,mat=18) {
      surface(mat);
      const k=w/(2*Math.hypot(u-x,v-y)),a=(v-y)*k,b=(x-u)*k;
      quad(p(x+a,y+b,z),p(x-a,y-b,z),p(u-a,v-b,z),p(u+a,v+b,z),col);
    }
    function hood(y,w,d) {
      block(0,y,0,2*w,.1,2*d,oak,17);
      for(const side of [-1,1]) {
        surface(42);
        quad(p(0,y+.58,-d),p(0,y+.58,d),p(w*side,y+.1,d),p(w*side,y+.1,-d),0x534637);
        surface(17);
        tri(p(-w,y+.1,side*d),p(w,y+.1,side*d),p(0,y+.58,side*d),oak);
        stroke(0,y+.58,w*side,y+.10,d+.01,.054,bronze);
      }
      block(0,y+.56,0,.095,.085,2*d+.08,bronze,18);
    }
    // Deep footings bed the stones into the coarser terrain mesh.
    block(0,-.62,0,1.52,.91,1.13,0x857d69);
    block(0,.29,0,1.39,.12,1.04,stone);
    block(0,.41,0,1.19,.47,.88,stone);
    block(0,.88,0,1.43,.12,1.02,cream);
    block(0,.475,.448,.36,.34,.024,green,19);
    for(let i=0;i<8;i++) {
      const ray=j=>p(.15*Math.sin(j*TAU/8)*(j%2?.35:1),.645+.15*Math.cos(j*TAU/8)*(j%2?.35:1),.465);
      surface(18);tri(p(0,.645,.49),ray(i),ray(i+1),gold);
    }

    if(f.id==='glass') {
      for(const side of [-1,1]) {
        block(side*.68,1,0,.105,1.84,.14,oak,17);
        lathe(side*.68,0,[[2.84,.084],[2.94,.064],[3.08,0]],gold,18,8);
        block(side*.63,1.87,0,.19,.09,.1,bronze,18);
      }
      bead(0,1.94,0,.58,.9,.092,bronze);
      for(const side of [-1,1]) {
        bead(0,1.94,side*.066,.546,.868,.029,gold);
        bead(0,1.94,side*.063,.625,.95,.026,gold);
      }
      for(let i=0;i<9;i++) {
        const a=(i-4)*.21;
        stroke(.1*Math.sin(a),2.95,.36*Math.sin(a),2.95+.34*Math.cos(a),.02,.048,gold);
      }
      bead(0,2.96,0,.105,.109,.033,gold);
    }
    if(f.id==='bell') {
      for(const side of [-1,1]) {
        block(side*.51,1,0,.15,1.66,.22,oak,17);
        for(const y of [1.12,2.39]) block(side*.51,y,0,.17,.067,.24,iron,0);
      }
      hood(2.6,.88,.55);
      block(0,2.33,0,1.15,.14,.15,iron,0);
      lathe(0,0,[[1.53,.41],[1.6,.41],[1.67,.335],[1.86,.26],[2.14,.21],[2.22,.16],[2.34,.08]],bronze,18);
      lathe(0,0,[[1.55,.423],[1.58,.423]],gold,18);
      block(.36,1.19,.086,.026,1.21,.026,0xe3c390,0);
      bead(.36,1.115,.086,.05,.08,.016,0xe3c390,0);
    }
    if(f.id==='dial') {
      block(0,1,0,1.29,1.56,.57,green,19);
      hood(2.56,.81,.49);
      const polar=(a,r,z)=>p(r*Math.sin(a),1.78+r*Math.cos(a),z);
      surface(16);
      for(let i=0;i<48;i++) tri(p(0,1.78,.3),polar(i*TAU/48,.565,.3),polar((i+1)*TAU/48,.565,.3),cream);
      bead(0,1.78,.304,.568,.568,.041,gold);
      const hours=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XII'];
      for(let i=0;i<12;i++) {
        const a=i*TAU/12,u=Math.cos(a),v=Math.sin(a),word=hours[i];
        for(let j=0;j<word.length;j++) {
          const x=.044*(j-(word.length-1)/2),letter=word[j];
          const end=(b,r)=>[u*(x+b)+v*r,1.78-v*(x+b)+u*r];
          if(letter==='I') stroke(...end(0,.402),...end(0,.504),.312,.012,iron,0);
          else for(const k of [-.018,.018]) stroke(...end(letter==='V'?0:-k,.402),...end(k,.504),.312,.01,iron,0);
        }
      }
      stroke(0,1.78,-.22,1.91,.32,.041,iron,0);
      stroke(0,1.78,.312,1.96,.326,.021,iron,0);
      bead(0,1.78,.333,.03,.019,.015,gold);
    }
    if(f.id==='hive') {
      block(0,1,0,1.44,1.15,.81,oak,17);
      hood(2.15,.91,.61);
      for(let i=0;i<7;i++) {
        const x=i<4?(i-1.5)*.34:(i-5)*.4,y=i<4?1.23:1.76;
        block(x,y-.141,.448,.285,.327,.1,bronze,17);
        block(x,y-.102,.504,.213,.238,.018,0x251c13,0);
        block(x,y-.15,.51,.307,.043,.21,0xc69a64,17);
        if(i!==5) {
          block(x,y-.106,.53,.226,.25,.046,i%2?green:red,19);
          block(x+.07,y,.56,.032,.036,.022,gold,18);
        } else block(x-.118,y-.106,.64,.043,.25,.22,green,19);
      }
    }
    if(f.id==='urn') {
      lathe(0,0,[[1,.34],[1.09,.35],[1.19,.17],[1.3,.19],[1.44,.425],[1.65,.46],
        [1.74,.365],[1.79,.49],[1.86,.49]],cream,67);
      for(const side of [-1,1]) bead(.459*side,1.59,0,.142,.16,.036,bronze);
      for(let n=0;n<10;n++) {
        const a=n*2.4,r=n*.043,x=r*Math.cos(a),z=r*Math.sin(a),y=2.22-.034*n;
        lathe(x,z,[[1.79,.022],[y,.019]],stone,67,6);
        for(let j=0;j<10;j++) {
          const b=j*2.4,R=.031+.009*j;
          lathe(x+R*Math.sin(b),z+R*Math.cos(b),[[y-.076,.03],[y+.02,.064],[y+.13-.009*j,.023]],
            j%2?cream:0xf8f1de,67,7);
        }
      }
      for(const [x,z] of [[.42,.33],[-.29,.42],[-.47,.28],[.5,-.26]])
        lathe(x,z,[[1,.058],[1.035,.042],[1.06,.01]],cream,67,7);
    }
    if(f.id==='key') {
      block(0,1,0,1.28,1.58,.6,stone);
      block(0,1.12,.3,.99,1.32,.02,green,19);
      hood(2.58,.79,.53);
      block(0,2.19,.355,.04,.034,.13,bronze,18);
      block(0,2.19,.412,.04,.07,.023,bronze,18);
      bead(0,2.13,.367,.132,.132,.035,gold);
      block(0,1.36,.37,.065,.65,.065,gold,18);
      for(const y of [1.39,1.49]) block(.083,y,.37,.183,.058,.05,gold,18);
      for(const i of [-3,-2,-1,1,2,3]) block(i*.15,1.08,.45,.027,1.42,.034,iron,0);
      for(const y of [1.09,1.69,2.45]) block(0,y,.45,1.06,.045,.05,iron,0);
      bead(-.4,1.68,.51,.071,.115,.02,bronze);
      block(-.4,1.485,.51,.18,.2,.084,gold,18);
      block(-.4,1.55,.556,.026,.068,.012,iron,0);
    }
  }
  surface(0);
}
