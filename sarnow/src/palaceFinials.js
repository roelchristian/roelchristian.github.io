import {summerTower} from './loggiaPlan.js';
// Paired roof ornaments and the household standard. Exterior coordinates:
// the north octagon is at negative x and the lake is towards positive z.
import {box,quad,ring,surface,tri} from './mesh.js';
import {lakeWalk} from './courtPlan.js';
import {palaceFloor as floor} from './palaceThresholds.js';
import {palette} from './palacePalette.js';

const gold=0xeac064, silver=0xfff3da, crimson=0xad2334, iron=palette.iron;
const foot=floor+summerTower.crown;
export const ridge=floor+28.6, mastZ=-14, lanternZ=-22, spindle=ridge+5.63;

// The right half of Herb Sarn in centimetres. The cross pattée, roebuck
// and field share edges so the same design reads on both sides of a
// single thickness of cloth, even at telescope distances.
const outline=[
  [0,59],[47,57],[47,-10],[36,-34],[0,-58],
  [0,48],[8,48],[3,36],[14,41],[14,25],[3,30],[8,18],[0,18],
  [0,4],[6,4],[20,26],[17,42],[23,36],[25,50],[29,43],[28,30],[40,36],[35,27],[26,23],[12,1],
  [22,7],[41,13],[35,0],[28,-5],[18,-6],[16,-20],[10,-29],[7,-44],[0,-48],
  [9,-11],[15,-8],[12,-15],[0,-34],[6,-34],[0,-41]
];
const faces=[
  [crimson,[19,20,21, 9,10,11, 6,7,8, 16,17,18, 0,5,6, 11,12,13, 28,29,30, 32,33,4,
    11,13,14, 11,14,15, 1,0,6, 23,24,25, 23,25,26, 22,23,26, 21,22,26, 32,4,3,
    31,32,3, 31,3,2, 9,11,15, 8,9,15, 8,15,16, 6,8,16, 6,16,18, 30,31,2,
    28,30,2, 27,28,2, 26,27,2, 18,19,21, 26,2,1, 21,26,1, 18,21,1, 18,1,6]],
  [gold,[10,9,8, 12,11,10, 7,6,5, 10,8,7, 7,5,12, 12,10,7]],
  [silver,[39,33,32, 38,39,32, 27,26,25, 28,27,25, 29,28,25, 29,25,24, 22,21,20,
    23,22,20, 19,18,17, 20,19,17, 31,30,36, 35,29,24, 34,35,24, 17,16,15,
    20,17,15, 23,20,15, 24,23,15, 24,15,14, 34,24,14, 34,14,13, 34,13,37,
    38,32,31, 37,38,31, 34,37,31, 36,34,31]],
  [iron,[36,35,34, 39,38,37]],
  [0xc4ae90,[36,30,29, 36,29,35]]
];
const border=[[0,.63],[.51,.61],[.51,-.11],[.39,-.37],[0,-.63]];
function arms(point,cloth) {
  for(const sign of [-1,1]) {
    const p=(x,y)=>point(x*sign,y);
    const v=outline.map(([x,y])=>p(x*.01,y*.01));
    for(const [colour,indices] of faces) for(let i=0;i<indices.length;i+=3)
      tri(v[indices[i]],v[indices[i+(sign>0?1:2)]],v[indices[i+(sign>0?2:1)]],colour);
    const b=border.map(pair=>p(...pair));
    for(let j=0;j<4;j++) quad(v[j],v[j+1],b[j+1],b[j],cloth?silver:gold);
    if(cloth) {
      const a=p(.79,.8),d=p(.79,-.8);
      quad(p(0,.8),a,b[1],b[0],crimson);
      tri(a,b[1],b[2],crimson);
      tri(a,b[2],d,crimson);
      tri(d,b[2],b[3],crimson);
      quad(d,b[3],b[4],p(0,-.8),crimson);
    }
  }
}

function ball(x,y,z,r) {
  ring(x,y-r,z,.16*r,.56*r,.89*r,gold,8,1,false);
  ring(x,y-.44*r,z,.89*r,.88*r,.89*r,gold,8,1,false);
  ring(x,y+.44*r,z,.89*r,.56*r,.16*r,gold,8);
}

export function buildFinials() {
  surface(16);
  for(const x of [-140,140]) {
    ring(x,foot-.05,summerTower.z,.05,1.77,.027,iron,6,1,false);
    ball(x,foot+.20,summerTower.z,.23);
    ball(x,foot+1.71,summerTower.z,.09);
  }
  // Both painted faces clear the fixed spindle.
  for(const side of [-1,1]) arms((x,y)=>[-140+x,foot+1.01+y,summerTower.z+side*.045],false);
  for(const side of [-1,1]) for(let i=0;i<4;i++) {
    const edge=(j,d)=>[-140+side*border[j][0],foot+1.01+border[j][1],summerTower.z+d];
    quad(edge(i,-.045),edge(i,.045),edge(i+1,.045),edge(i+1,-.045),gold);
  }

  // The mast stands on the lake end of the ridge, clear of the lantern. Its enclosed halyard returns
  // to a cleat on the rear wall of the covered part of the promenade.
  ring(0,ridge,mastZ,.19,.93,.12,iron,8);
  ring(0,ridge+.92,mastZ,.102,4.78,.062,0x775336,8);
  ball(0,ridge+5.66,mastZ,.14);
  const deck=floor+lakeWalk.height+.055, wall=lakeWalk.back+.09;
  box(1.2,deck+.96,wall,.07,.32,.09,iron);
  for(const s of [-1,1]) {
    box(1.2+s*.025,deck+1.08,wall+.05,.012,1.55,.012,0xc0a06c);
    box(1.2,deck+1.11+s*.12,wall+.05,.04,.036,.08,iron);
  }
}

function vane(p) {
  // Octagonal piercing and a forked fly. The counterweight points upwind.
  const edge=[[1.1,0],[1.1,.39],[.56,.37],[0,.35],[0,0],[0,-.35],[.56,-.37],[1.1,-.39]];
  const hole=edge.map((_,i)=>p(.56+.21*Math.cos(i*Math.PI/4),.21*Math.sin(i*Math.PI/4)));
  for(let i=0;i<8;i++) {
    const j=(i+1)%8;
    quad(p(...edge[i]),p(...edge[j]),hole[j],hole[i],gold);
  }
  for(const s of [-1,1]) tri(p(1.1,.39*s),p(1.55,0),p(1.1,0),gold);
  for(const s of [-1,1]) tri(p(1.1,.39*s),p(1.55,0),p(2.17,.43*s),gold);
  quad(p(-.56,-.034),p(0,-.034),p(0,.034),p(-.56,.034),iron);
  tri(p(-.9,0),p(-.51,-.22),p(-.51,.22),iron);
}

// Downwind in the horizontal plane, in radians from +x towards +z.
// A bare mast leaves both vanes in the moving mesh.
export function buildStandard(bearingRadians,speedKph,phaseRadians,hoisted) {
  surface(16);
  const c=Math.cos(bearingRadians),s=Math.sin(bearingRadians);
  vane((u,h)=>[140+u*c,foot+1.14+h,summerTower.z+u*s]);
  vane((u,h)=>[u*c*.73,spindle+h*.73,lanternZ+u*s*.73]);
  if(!hoisted) return;
  surface(0);
  const wind=Math.max(0,Math.min(1,speedKph/26));
  const stretch=.23+.74*Math.sqrt(wind);
  const sag=Math.sqrt(1-stretch*stretch);
  function section(u) {
    const wave=Math.sin(phaseRadians-3.4*u);
    const cross=u*(.026+.048*wind)*wave;
    const run=.057+u*stretch;
    return [run*c-cross*s,ridge+4.6-u*(sag*.83-.038*wind*wave),mastZ+run*s+cross*c];
  }
  // Two folds through the arms, six more in the freer cloth at the fly.
  const start=section(0),centre=section(.79),end=section(1.58);
  arms((x,y)=>{
    const b=x<0?start:end, t=Math.abs(x)/.79;
    return centre.map((v,k)=>v+(b[k]-v)*t+(k===1?y:0));
  },true);
  const edge=([x,y,z],d)=>[x,y+d,z];
  let a=end;
  for(let j=1;j<=6;j++) {
    const b=section(1.58+2.17*j/6);
    quad(edge(a,-.8),edge(b,-.8),edge(b,.8),edge(a,.8),crimson);
    a=b;
  }
}
