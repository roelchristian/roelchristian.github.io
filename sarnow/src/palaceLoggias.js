// Garden additions share the two existing floor datums. Use the same
// column centres for the colonnade, its openings and the walk.
import {box,quad,ring,surface} from './mesh.js';
import {register} from './exteriorDetail.js';
import {palette as C} from './palacePalette.js';
import {palaceFloor as Y} from './palaceThresholds.js';
import {storey} from './palaceStairs.js';
import {loggiaStair,loggiaPiers,ionicBays,loggiaTables,loggiaTubs} from './loggiaPlan.js';

const {ivory,stone,plinth,ground}=C,deck=Y+storey,brass=0xb18843;

function pier(x,z){
  box(x,Y,z,1.02,3.06,1.02,stone);
  box(x,Y,z,1.15,.29,1.15,ivory);
  box(x,Y+2.88,z,1.19,.18,1.19,ivory);
  register([x,Y+1.5,z],2,()=>{
    surface(16);
    for(let i=0;i<7;i++) box(x,Y+.316+i*.364,z,1.068,.331,1.068,i%2?stone:ivory);
  });
}
function column(x,z){
  box(x,Y,z,.64,.17,.64,stone);
  ring(x,Y+.17,z,.32,.15,.24,ivory,9,1,false);
  ring(x,Y+.32,z,.24,2.39,.193,ivory,10,1,false);
  ring(x,Y+2.71,z,.193,.19,.33,stone,9,1,false);
  box(x,Y+2.90,z,.73,.16,.72,ivory);
  for(const side of [-1,1]){
    const v=z+.22*side;
    // Horizontal volutes, with the scrolls facing the terrace.
    function bead(t,a,r){
      return [x+t,Y+2.82+r*Math.sin(a),v+r*Math.cos(a)];
    }
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4,b=a+Math.PI/4;
      quad(bead(-.32,a,.126),bead(.32,a,.126),bead(.32,b,.126),bead(-.32,b,.126),ivory);
      for(const t of [-.32,.32])quad(bead(t,a,.126),bead(t,b,.126),bead(t,b,.025),bead(t,a,.025),stone);
    }
    register([x,Y+2.82,v],.52,()=>{
      surface(16);
      for(const t of [-.323,.323])for(let j=0;j<19;j++){
        const a=j*.49,b=a+.49,r=.12-j*.005;
        quad(bead(t,a,r),bead(t,b,r-.005),bead(t,b,r-.023),bead(t,a,r-.018),plinth);
      }
    });
  }
}
// Build through arches, including both spandrels and the soffit. The
// larger centre arch spans the landing at the head of the garden stair.
function arch(x,z,w,along){
  const r=w/2-.42,h=Math.min(1.46,r*.84);
  const pt=(u,v,t)=>[x+(along?t:u),Y+v,z+(along?u:t)];
  const path=(a,t,d=0)=>pt((r+d)*Math.cos(a),3.06+(h+d)*Math.sin(a),t);
  for(let i=0;i<10;i++){
    const a=i*Math.PI/10,b=(i+1)*Math.PI/10;
    quad(path(a,-.34),path(a,.34),path(b,.34),path(b,-.34),stone);
    for(const t of [-.34,.34]){
      quad(path(a,t),path(b,t),pt(r*Math.cos(b),4.94,t),pt(r*Math.cos(a),4.94,t),ground);
      const edge=t*1.025;
      quad(path(a,edge),path(b,edge),path(b,edge,.18),path(a,edge,.18),i%2?ivory:stone);
    }
  }
  for(const s of [-1,1])box(...pt(s*(r+.21),3.06,0),along?.68:.42,1.88,along?.42:.68,ground);
  box(...pt(0,3.05+h,0),along?.79:.29,.3,along?.29:.79,ivory);
}

function urn(x,z){
  box(x,deck,z,.55,1.27,.55,stone);
  box(x,deck+1.22,z,.65,.1,.65,ivory);
  for(const [y,r,h,t] of [[1.32,.2,.22,.11],[1.54,.11,.22,.32],[1.76,.32,.19,.21],[1.95,.23,.18,.025]])
    ring(x,deck+y,z,r,h,t,ivory,7,1,false);
}

function rail(x,z,u,v,y){
  const dx=u-x,dz=v-z,len=Math.abs(dx+dz),n=Math.ceil(len/.43);
  for(const [h,w,d,c] of [[0,.32,.19,stone],[.98,.39,.14,ivory]])
    box((x+u)/2,y+h,(z+v)/2,dx?len:w,d,dz?len:w,c);
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,a=x+t*dx,b=z+t*dz;
    // Crossed profiles carry the waisted silhouette even in Basic.
    for(const turn of [0,1]) {
      const p=(w,h)=>[a+(1-turn)*w,y+h,b+turn*w];
      quad(p(-.13,.18),p(.13,.18),p(.06,.48),p(-.06,.48),stone);
      quad(p(-.06,.48),p(.06,.48),p(.13,.98),p(-.13,.98),ivory);
    }
  }
}
function stair(sign){
  const {axis,half,steps,top,foot,lower}=loggiaStair;
  const x=sign*axis,run=(foot-top)/steps,rise=(Y-lower)/steps;
  for(let j=0;j<steps;j++){
    const z=top+(j+.5)*run,y=Y-(j+.5)*rise;
    box(x,19.88,z,half*2,y-19.88,run,stone);
    box(x,y-.051,z+.02,half*2,.052,run+.034,ivory);
    for(const side of [-1,1]){
      const a=x+side*half;
      box(a,y,z,.32,.88,.135,stone);
      if(j%5===0)box(a,y,z,.49,1.07,.49,stone);
    }
  }
  for(const side of [-1,1]){
    const a=x+side*half;
    for(const h of [.1,.91]){
      const p=(t,w,d)=>[a+w,Y+h+d+(lower-Y)*t,top+(foot-top)*t];
      for(const s of [-1,1])quad(p(0,s*.22,0),p(1,s*.22,0),p(1,s*.22,.12),p(0,s*.22,.12),stone);
      quad(p(0,-.22,.12),p(1,-.22,.12),p(1,.22,.12),p(0,.22,.12),ivory);
    }
  }
}

function table(x,y,z,c){
  surface(16);
  ring(x,y,z,.38,.13,.15,C.iron,7);
  ring(x,y+.13,z,.09,.6,.065,C.iron,7,1,false);
  ring(x,y+.73,z,.89,.076,.89,stone,12);
  for(const s of [-1,1]){
    const a=x+s*1.35;
    box(a,y+.425,z,.57,.105,.62,c);
    box(a+s*.27,y+.48,z,.058,.535,.585,c);
    for(const t of [-1,1]){
      box(a+s*.24,y,z+t*.24,.07,1.04,.07,C.oak);
      box(a-s*.24,y,z+t*.24,.07,.46,.07,C.oak);
    }
  }
  register([x,y+.7,z],2.2,()=>{
    surface(16);
    ring(x,y+.806,z,.14,.27,.185,ivory,9);
    ring(x,y+1.076,z,.19,.09,.039,brass,8);
    for(const s of [-1,1]){
      const a=x+s*.61;
      ring(a,y+.806,z,.15,.024,.158,ivory,10);
      ring(a,y+.83,z,.062,.09,.084,ivory,9);
      ring(a,y+.92,z,.069,.006,.069,0x6f4737,9);
      box(x+s*1.665,y+.96,z,.04,.047,.581,brass);
    }
  });
}
function tub(x,y,z){
  surface(16);
  ring(x,y,z,.34,.74,.47,0xad6641,9);
  ring(x,y+.66,z,.5,.115,.5,plinth,9);
  ring(x,y+.73,z,.055,1.1,.043,C.oak,6);
  ring(x,y+1.32,z,.26,.53,.68,0x597140,8,1,false);
  ring(x,y+1.85,z,.68,.58,.19,0x67874a,8);
  register([x,y+1.8,z],1,()=>{
    surface(16);
    for(let i=0;i<10;i++){
      const a=i*2.39,r=.62-.11*Math.sin(i);
      ring(x+r*Math.cos(a),y+1.78+.21*Math.sin(i),z+r*Math.sin(a),.071,.1,.052,0xdc9338,5);
    }
  });
}
function closeDetail(sign){
  // Keep the stone inlay and coffer mouldings in nearby detail cells.
  for(const y of [Y,deck])register([sign*53,y,9.5],12,()=>{
    surface(14);
    const p=(x,z)=>[sign*x,y+.012,z];
    for(let i=0;i<=15;i++){
      const z=2+i;
      quad(p(44,z),p(62,z),p(62,z+.018),p(44,z+.018),plinth);
    }
    for(let j=0;j<=18;j++){
      const x=44+j;
      quad(p(x,2),p(x+.018,2),p(x+.018,17),p(x,17),plinth);
      if(j>0 && j<18)for(let z=3;z<17;z++)
        quad([sign*x,y+.016,z-.123],[sign*(x+.123),y+.016,z],[sign*x,y+.016,z+.123],[sign*(x-.123),y+.016,z],0x817364);
    }
    if(y===deck)return;
    surface(16);
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
      const x=sign*(47+6*i),z=4.41+j*3.445;
      box(x,Y+4.84,z,5.24,.085,2.79,stone);
      box(x,Y+4.81,z,5.05,.04,2.58,ivory);
      ring(x,Y+4.76,z,.29,.05,.32,brass,8);
    }
  });
}

export function buildLoggias(){
  for(const sign of [-1,1]){
    const x=sign*53;
    surface(13);
    // Leave the historic terrace in place up to its former lake edge.
    box(x,19.84,13.545,18,Y-19.84,6.91,plinth);
    box(x,19.84,17.625,6.4,Y-19.84,1.25,plinth);
    for(const a of [46.92,59.08])box(sign*a,19.84,18.5,5.8,Y-19.84,3,plinth);
    surface(14);
    box(x,Y+.001,9.5,18,.007,15,stone);
    box(x,Y+.001,17.625,6.4,.007,1.25,stone);
    surface(16);
    for(const [a,z] of loggiaPiers)pier(a*sign,z);
    for(const z of ionicBays.slice(1,4))for(const off of [-.37,.37]) column(44.56*sign,z+off);
    const side=(u,list)=>{
      for(let i=1;i<list.length;i++) arch(u*sign,(list[i]+list[i-1])/2,list[i]-list[i-1],true);
    };
    side(44.56,ionicBays);
    side(61.44,[2.68,6.64,9.94,13.2,16.46]);
    arch(x,16.46,7.44,false);
    box(x,Y+4.92,9.5,18,.46,15,ivory);
    for(const a of [46.92,59.08]){
      box(a*sign,Y+.001,18.5,5.8,.007,3,stone);
      box(a*sign,Y+4.92,18.5,5.8,.46,3,ivory);
      arch(a*sign,19.45,4.72,false);
      for(const off of [-2.36,2.36])side(a+off,[16.46,19.45]);
      for(const z of [19.7]){
        rail((a-2.36)*sign,z,(a+2.36)*sign,z,deck);
        for(const off of [-2.36,2.36])urn((a+off)*sign,z);
      }
      rail((a-2.36)*sign,19.7,(a+2.36)*sign,19.7,Y);
      const b=(a<53?49.28:56.72)*sign;
      rail(b,16.72,b,19.7,deck);rail(b,17,b,19.7,Y);
    }
    for(const u of [44.3,61.7]){
      rail(sign*u,2.3,sign*u,19.7,deck);
      rail(sign*u,u<50?9.8:6.6,sign*u,19.7,Y);
      urn(sign*u,9.57);
    }
    rail(44.3*sign,2.3,48*sign,2.3,deck);
    rail(49.28*sign,16.72,56.72*sign,16.72,deck);
    stair(sign);
    closeDetail(sign);
    for(const y of [Y,deck]){
      for(const [u,z] of loggiaTables)table(u*sign,y+.008,z,sign>0?0x934e41:0x47625d);
      for(const [u,z] of loggiaTubs)tub(u*sign,y+.008,z);
    }
  }
  surface(0);
}
