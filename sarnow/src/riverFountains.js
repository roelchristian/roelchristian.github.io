// The Dniester lies to the north and the Stryj to the south. Positive
// sculpture x points inwards, so both heads turn towards arriving guests.
import {TAU,unit,cross,tri,quad,tint,surface,randomStream} from './mesh.js';
import {courtGrade,courtOval} from './palaceThresholds.js';
import {inscription} from './lettering.js';

const stone=0xd5c4a6, sun=0xe8d9bc, shadow=0xa7987f, robe=0xc3b59e;
const water=.56, deck=1.12;
const {sin,cos}=Math;

function river(side) {
  const elder=side<0, cx=19*side, rand=randomStream(elder?1841:1842);
  const at=(x,y,z)=>[cx-side*x,courtGrade+y,z+courtOval.z];
  // Recessed drum, roll moulding, chamfered rim and wet return.
  function turn(profile,n,flatten=1) {
    const pt=([r,h],a)=>at(cos(a)*r,h,sin(a)*r*flatten);
    for(let i=0;i<n;i++) {
      const a=TAU*i/n,b=TAU*(i+1)/n;
      const wear=.95+.08*rand();
      for(let j=1;j<profile.length;j++) {
        const u=profile[j-1],v=profile[j],c=tint(v[2],wear);
        if(v[0]===0) tri(pt(u,a),pt(u,b),pt(v,b),c);
        else quad(pt(u,a),pt(u,b),pt(v,b),pt(v,a),c);
      }
    }
  }
  surface(16);
  turn([[6.5,0],[6.5,.17,shadow],[6.34,.22,stone],[6.34,.51,stone],
    [6.48,.56,shadow],[6.5,.69,stone],[6.45,.74,sun],[5.94,.74,sun],
    [5.88,.68,stone],[5.88,.5,0x727963]],56);
  // Use the still-water material here. The parterre ripple field is
  // registered to the position of the stag fountain across the house.
  surface(253);
  for(let i=0;i<56;i++) {
    const p=a=>at(5.9*cos(a),water,5.9*sin(a));
    tri(at(0,water,0),p(TAU*i/56),p(TAU*(i+1)/56),0x467774);
  }
  surface(16);
  turn([[2.65,.47],[2.58,.65,0x8f8d75],[2.36,.72,shadow],[2.28,.96,stone],
    [2.49,1.02,shadow],[2.48,deck,sun],[0,deck,stone]],24,.52);
  // Read from the avenue. Preserve the Polish names in cut Roman capitals.
  const label=elder?'DNIESTR':'STRYJ';
  inscription(label,(u,v)=>[cx-u*.022,courtGrade+.259+v*.022,courtOval.z-6.345],0x655744,60,true);

  // Loft successive cross-sections along the carving. The reference
  // direction keeps the flattened sections aligned across a bent limb.
  function carve(rows,col=stone,n=7,ref=[0,0,1]) {
    let last;
    for(let i=0;i<rows.length;i++) {
      const [x,y,z,r,s=r]=rows[i],a=rows[i-1]||rows[i],b=rows[i+1]||rows[i];
      const dir=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);
      const u=unit(cross(dir,ref)),v=cross(u,dir);
      const loop=[];
      for(let k=0;k<n;k++) {
        const t=TAU*k/n,d=r*cos(t),e=s*sin(t);
        loop.push(at(x+d*u[0]+e*v[0],y+deck+d*u[1]+e*v[1],z+d*u[2]+e*v[2]));
      }
      if(last) for(let k=0;k<n;k++) {
        const l=(k+1)%n;
        if(!r) tri(last[k],last[l],loop[k],col);
        else if(!rows[i-1][3]) tri(last[k],loop[l],loop[k],col);
        else quad(last[k],last[l],loop[l],loop[k],col);
      }
      last=loop;
    }
  }
  // The mantle pools on the base behind the raised knee.
  carve([[-1.91,.01,.13,0],[-1.44,.12,.08,.26,.61],[-.8,.18,.05,.35,.69],
    [.04,.16,0,.34,.74],[.89,.06,.03,.2,.59],[1.85,0,0,0]],shadow,10);
  carve([[.26,.29,0,.32,.41],[-.12,.38,0,.42,.52],[-.4,.75,0,.33,.41],
    [-.62,1.11,0,.39,.51],[-.85,1.41,0,.34,.56],[-.93,1.56,0,.2,.38],
    [-.99,1.62,0,.14,.17]],robe,10);
  for(let k=0;k<4;k++) {
    const d=k*.14;
    carve([[-1.09+d,1.57-d*.69,-.24,0],[-.92+d,1.39-d*.73,-.51,.068],
      [-.57+d,1.21-d*.85,-.49,.063],[-.31+d,.91-d,-.39,.049],[-.23+d,.72-d,-.2,0]],stone,5);
  }
  // Sash folded back across the waist. Its scallops catch the light
  // from the drive and carry over the ridge of the hip.
  for(let i=0;i<3;i++) {
    const d=.096*i;
    carve([[-.73+d,1.05,-.24,0],[-.58+d,.86,-.465,.079],
      [-.41+d,.63,-.55,.076],[-.19+d,.48,-.585,.064],
      [.21+d,.4,-.59,0]],robe,5);
  }
  // Raised rear leg, extended near leg and sandalled feet.
  const knee=elder?.88:1.08;
  carve([[-.13,.33,.18,.36],[.39,.49,.25,.34],[.79,knee,.26,.234],
    [1.05,knee-.1,.26,.21],[1.28,.45,.25,.19],[1.57,.16,.22,.098]],robe,8);
  carve([[-.22,.38,-.27,.36],[.38,.45,-.31,.34],[.87,.49,-.3,.221],
    [1.19,.35,-.29,.195],[1.65,.19,-.26,.129],[1.92,.145,-.24,.094]],stone,8);
  for(const [x,z] of [[1.57,.22],[1.92,-.24]]) {
    carve([[x-.13,.14,z,.105],[x,.115,z,.12],[x+.175,.134,z,.09,.113],
      [x+.33,.215,z,.07,.11],[x+.37,.22,z,0]],sun);
    carve([[x-.09,.028,z,.04,.108],[x+.21,.048,z,.038,.123],[x+.36,.152,z,.032,.11]],shadow,6);
  }
  for(let k=0;k<5;k++) {
    const d=k*.19;
    carve([[-.21+d,.56+d*.11,-.18,0],[-.07+d,.63,-.43,.064],
      [.08+d,.43,-.632+.16*d,.069],[.04+d,.18,-.58+.13*d,.055],[-.05+d,.01,-.55,0]],sun,5);
  }
  // One arm crosses the lap, the other bears on a tipped amphora.
  carve([[-.96,1.43,.32,.195],[-.61,1.31,.5,.16],[-.18,1.03,.47,.142],
    [.19,knee+.1,.29,.126],[.55,knee+.16,.18,.087],[.7,knee+.16,.1,.108],
    [.85,knee+.083,.05,0]],sun);
  carve([[-.83,1.45,-.39,.207],[-1.06,1.23,-.52,.175],[-1.21,.85,-.51,.164],
    [-1.42,.82,-.66,.136],[-1.7,.79,-.81,.09],[-1.81,.75,-.88,.107],
    [-1.89,.62,-.95,0]],sun);
  for(let i=0;i<3;i++) {
    const d=.044*i;
    carve([[-1.782-d,.75,-.9,.03],[-1.79-d,.68,-.98,.025],
      [-1.77-d,.586,-1.012,0]],sun,4);
    carve([[.692+d,knee+.17,.045,.027],[.72+d,knee+.134,-.019,.025],
      [.75+d,knee+.06,-.06,0]],sun,4);
  }
  carve([[-.63,.32,-.2,0],[-.9,.39,-.39,.354],[-1.22,.42,-.49,.43],
    [-1.53,.405,-.67,.28],[-1.72,.36,-.79,.195],[-1.86,.32,-.89,.251],
    [-1.91,.31,-.92,.246],[-1.916,.31,-.923,0]],stone,10,[0,1,0]);
  carve([[-1.905,.31,-.92,.18],[-1.94,.31,-.947,0]],0x695f4d,10,[0,1,0]);

  // Profile of the head, brow ridges, eyelids, nose and parted hair.
  carve([[-.9,1.44,0,.18],[-1,1.79,-.01,.143],[-1,1.825,-.12,.151,.186],
    [-1,2.01,-.062,.213,.244],[-1,2.23,-.034,.216,.23],[-1,2.34,0,0]],sun,10);
  carve([[-1,1.95,-.275,0],[-1,1.995,-.302,.048,.058],[-1,2.14,-.258,0]],sun,6);
  for(const s of [-1,1]) {
    carve([[-1,2.095,-.278,0],[-1+s*.084,2.108,-.275,.029],[-1+s*.177,2.08,-.21,0]],stone,5);
    carve([[-1+s*.03,2.06,-.285,0],[-1+s*.09,2.057,-.274,.016],[-1+s*.15,2.063,-.236,0]],shadow,4);
  }
  carve([[-1.088,1.917,-.285,0],[-1,1.912,-.303,.016],[-.917,1.92,-.284,0]],shadow,4);
  // The carved crown closes the locks when seen from an upper window.
  carve([[-1.01,2.115,0,.192,.22],[-1,2.253,0,.223,.22],[-1,2.359,0,0]],robe,8);
  for(let k=-3;k<=3;k++) {
    const a=k*.8,r=.226*sin(a),z=-.23*cos(a);
    carve([[-1,2.364,0,0],[-1+r*.52,2.31,z*.55,.092],
      [-1+r,2.199,z,.081],[-1+r*1.04,2.12+.067*cos(a),z,.056],
      [-1+r*.93,1.965+.235*cos(a),z+.04,0]],robe,5);
  }
  if(elder) {
    for(let k=-2;k<=2;k++) {
      const d=.076*k;
      carve([[-1+d,1.89,-.23+.028*Math.abs(k),.054],[-1+d,1.815,-.306,.069],
        [-1+d,1.705,-.324,.052],[-.956+d,1.57+.04*Math.abs(k),-.31,0]],robe,5);
    }
    // Reed heads beside the lower river.
    for(let i=0;i<5;i++) {
      const x=-1.33-.17*i,h=1.23+.24*sin(3.8*i);
      carve([[-1.51,.02,.33,.033],[x,h,.39,.023],[x-.034,h+.06,.41,.059],
        [x-.09,h+.25,.42,0]],stone,5);
    }
  } else {
    // A broad raft paddle carried behind the younger mountain river.
    carve([[-1.6,.12,.51,.057],[.87,1.55,.51,.054],[1.05,1.655,.52,.18,.055],
      [1.69,2.022,.52,.22,.054],[1.84,2.11,.52,0]],stone,6);
  }
  // Reuse the seasonal water-jet material. Short ballistic streams touch
  // the pool at their own splash crowns. No extra animation loop or pass.
  surface(21);
  function stream(x,h,z,dx,dz,rise,r) {
    const peak=Math.sqrt(rise),fall=Math.sqrt(rise+h-water);
    const px=[],pz=[];
    for(let i=0;i<=9;i++) {
      const t=i/9,y=rise+h-(peak-t*(peak+fall))**2;
      const p=at(x+t*dx,y,z+t*dz),w=r*(1-.32*t);
      px.push([p[0]-w,y+courtGrade,p[2]],[p[0]+w,y+courtGrade,p[2]]);
      pz.push([p[0],y+courtGrade,p[2]-w],[p[0],y+courtGrade,p[2]+w]);
      if(i) for(const strip of [px,pz]) quad(...strip.slice(-4,-2),strip.at(-1),strip.at(-2),0xa9d5d4);
    }
    for(let i=0;i<14;i++) {
      const a=TAU*i/14,b=TAU*(i+1)/14;
      const hit=(u,w,h)=>at(x+dx+w*cos(u),water+h,z+dz+w*sin(u));
      tri(hit(a,.23,0),hit(b,.23,0),hit(a,.11,.04+.1*rand()),0xeaf5ec);
      surface(21,1+Math.floor(rand()*126));
      tri(hit(a,.09,.014),hit(b,.09,.014),hit(a,.07,.074),0xd9ede8);
      surface(21);
    }
  }
  stream(-1.91,deck+.312,-.932,-1.18,-.77,.018,.117);
  for(const s of [-1,1]) stream(.25,water,1.5*s,1.88,s*1.67,1.44,.039);
}

export function buildRiverFountains() {
  for(const side of [-1,1]) river(side);
  surface(0);
}
