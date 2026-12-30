import {devotionalFurniture} from './devotions.js';
import {sideShrine,highAltarWing} from './statuary.js';
import {chandelier,cross,panel,rosette,shaft,green,red} from './fittings.js';
// The nave occupies the same ground as the exterior. Heights start at
// the parish site datum, including the rise of the west steps.
import {quad,tri,ring,surface,tint} from './mesh.js';
import {naveFloor as floor,pewRows} from './churchPlan.js';

const plaster=0xfff2d5, moulding=0xe3c598, ashlar=0xb8a588, walnut=0x754631;
const gilt=0xf6c660, oak=0x975b39, dark=0x472922, linen=0xfff9e7;

// A transverse arch, filled to the soffit above and returned into the opening.
function arch({p,block},u,r,spring,rise,top,depth) {
  for(const s of [-1,1]) {
    block(u,floor,s*(r+.13),depth+.12,spring-floor,.26,moulding);
    block(u,spring-.17,s*(r+.14),depth+.18,.17,.56,ashlar);
  }
  for(let j=0;j<24;j++) {
    const point=(i,edge,k=0)=>p(u+edge*depth/2,spring+(rise+k)*Math.sin(i*Math.PI/24),(r+k)*Math.cos(i*Math.PI/24));
    for(const s of [-1,1]) {
      const a=point(j,s),b=point(j+1,s);
      quad(a,b,[b[0],p(0,top,0)[1],b[2]],[a[0],p(0,top,0)[1],a[2]],plaster);
      const edge=(i,k)=>p(u+s*(depth/2+.015),spring+(rise+k)*Math.sin(i*Math.PI/24),(r+k)*Math.cos(i*Math.PI/24));
      quad(edge(j,0),edge(j+1,0),edge(j+1,.28),edge(j,.28),moulding);
    }
    quad(point(j,-1),point(j,1),point(j+1,1),point(j+1,-1),ashlar);
  }
}

// The west doors have the same panel divisions on both faces.
export function doors({block},plane,side) {
  const piece=(x,y,t,w,h,d,c)=>block(x,y,plane+side*t,w,h,d,c);
  surface(17);
  piece(0,floor,.055,2.78,3.36,.1,dark);
  for(const s of [-1,1]) {
    piece(.647*s,floor,.114,1.27,3.23,.07,walnut);
    for(const [y,h] of [[.91,.72],[1.79,1.19],[3.14,.68]]) {
      piece(.647*s,y,.163,1.04,h,.045,dark);
      piece(.647*s,y+.05,.19,.94,h-.1,.04,oak);
      piece(.647*s,y+.115,.22,.82,h-.23,.035,walnut);
    }
  }
  surface(18);
  for(const s of [-1,1]) {
    piece(.156*s,1.7,.22,.105,.31,.065,0x916636);
    piece(.156*s,1.81,.27,.088,.07,.12,gilt);
  }
  surface(0);
}

function vault({p,block}) {
  const curve=(u,i,k)=>p(u,7.75+(1.53-k)*Math.sin(i*Math.PI/24),(5.58-k)*Math.cos(i*Math.PI/24));
  for(let i=0;i<24;i++) {
    quad(curve(-13.2,i,0),curve(13.4,i,0),curve(13.4,i+1,0),curve(-13.2,i+1,0),tint(plaster,.86+.14*Math.sin((i+.5)*Math.PI/24)));
    for(let j=0;j<6;j++) {
      const u=-11.95+4.92*j;
      quad(curve(u-.23,i,.12),curve(u+.23,i,.12),curve(u+.23,i+1,.12),curve(u-.23,i+1,.12),moulding);
      for(const s of [-1,1]) {
        const a=u+.23*s;
        quad(curve(a,i,.12),curve(a,i,0),curve(a,i+1,0),curve(a,i+1,.12),ashlar);
      }
    }
  }
  for(const s of [-1,1]) {
    block(0,7.56,5.43*s,26.8,.21,.36,moulding);
    block(0,floor,5.49*s,26.8,.46,.21,ashlar);
    block(0,1.2,5.44*s,26.8,.085,.24,moulding);
    block(0,7.43,5.44*s,26.8,.13,.3,ashlar);
    for(let j=0;j<6;j++) {
      const u=-11.95+4.92*j;
      block(u,floor,5.5*s,.61,6.7,.38,plaster);
      block(u,floor,5.43*s,.84,.89,.54,ashlar);
      block(u,7.24,5.42*s,.92,.39,.61,moulding);
    }
  }
}

function benches({block}) {
  surface(17);
  for(const s of [-1,1]) for(const [i,u] of pewRows.entries()) {
    const wood=tint(walnut,1+(i%3)*.046);
    block(u,1.17,s*2.52,.41,.075,2.56,oak);
    block(u-.44,.86,s*2.52,.19,.08,2.52,walnut);
    for(const v of [1.4,3.64]) block(u-.29,.79,s*v,.45,.097,.09,dark);
    block(u-.193,1.21,s*2.52,.07,.46,2.56,wood);
    block(u-.2,1.65,s*2.52,.16,.064,2.65,oak);
    for(const v of [1.29,3.75]) {
      block(u,floor,s*v,.47,.69,.09,wood);
      block(u-.14,1.39,s*v,.19,.38,.1,wood);
    }
  }
  surface(0);
}

function sanctuary(f) {
  const {block,p}=f;
  const turn=(u,y,v,r,h,rt,c)=>ring(...p(u,y,v),r,h,rt,c,12);
  // Three low risers and a communion rail before the chancel arch.
  for(let i=0;i<3;i++) block(15.47+.165*i,floor+i*.15,0,7.24-.33*i,.15,7.02,ashlar);
  for(const s of [-1,1]) {
    for(const y of [.76,1.51]) block(11.95,y,2.35*s,.22,.1,2.82,walnut);
    for(let j=0;j<10;j++) {
      const v=s*(1.04+.29*j);
      turn(11.95,.86,v,.079,.34,.042,moulding);
      turn(11.95,1.2,v,.042,.31,.085,moulding);
    }
  }
  // Closed two-leaf gate in the centre of the rail.
  for(const s of [-1,1]) {
    for(const y of [.86,1.51]) block(11.95,y,s*.48,.12,.095,.93,walnut);
    for(let i=0;i<6;i++) block(11.95,.95,s*(.065+.165*i),.06,.56,.049,dark);
    block(11.9,1.19,s*.48,.066,.063,.32,gilt);
    block(11.9,1.01,s*.48,.066,.36,.063,gilt);
  }
  block(17.42,1.19,0,2.62,.16,5.46,moulding);
  block(17.6,1.35,0,1.93,.16,5.12,plaster);
  block(18.05,1.51,0,.98,.98,4.5,walnut);
  block(17.54,1.58,0,.08,.81,4.31,gilt);
  block(17.48,1.63,0,.055,.71,4.2,0x894039);
  block(18.05,2.47,0,1.31,.12,4.8,linen);
  block(18.54,2.59,0,.42,.32,4.55,moulding);
  // Reredos and tabernacle.
  block(18.97,1.36,0,.45,5.57,4.84,0x43544d);
  block(18.69,2.91,0,.15,3.81,2.94,dark);
  block(18.57,3.02,0,.11,3.58,2.76,0x64332c);
  // The tabernacle stands on the mensa beneath the altarpiece.
  surface(18);
  block(18.25,2.59,0,.65,.91,.85,gilt);
  block(17.91,2.67,0,.06,.73,.64,0x9a622a);
  block(17.86,2.82,0,.06,.45,.052,gilt);
  block(17.86,3.09,0,.06,.052,.28,gilt);
  panel(f,18.32,3.66,0,2.16,2.59,9);
  cross(f,17.99,3.49,0,.54);
  surface(18);
  for(const s of [-1,1]) {
    for(const v of [1.62,2.19]) {
      turn(18.52,2.9,s*v,.167,3.48,.138,plaster);
      for(const y of [2.92,6.32]) turn(18.52,y,s*v,.23,.19,.225,gilt);
    }
    highAltarWing(f,s);
    surface(18);
  }
  block(18.81,6.51,0,.96,.17,5.28,gilt);
  block(18.77,6.68,0,1.07,.1,5.48,green);
  rosette(f,18.398,7.04,0,.45,24);
  rosette(f,17.432,1.99,0,.3,16);
  for(const s of [-1,1]) {
    for(let i=1;i<=3;i++) rosette(f,17.432,1.99,i*.55*s,.11,8);
    for(const v of [1.62,2.19]) {
      block(18.48,6.33,s*v,.46,.16,.48,green);
      block(18.43,6.45,s*v,.53,.08,.51,gilt);
    }
  }
  tri(p(18.45,6.68,-2.59),p(18.45,6.68,2.59),p(18.45,7.87,0),moulding);
  // Sanctuary lamp on the Gospel side.
  surface(43);
  turn(15.54,3.32,-1.4,.073,.21,.134,0x8c111b);
  surface(18);
  turn(15.54,3.262,-1.4,.016,.058,.091,gilt);
  turn(15.54,3.53,-1.4,.153,.039,.14,gilt);
  turn(15.54,3.569,-1.4,.011,4.78,.011,walnut);
  surface(0);
}

// These solid piers and walls also bound views out of the nave.
export const naveWalls=s=>[
  [0,.71,5.78*s,27,9.25,.44],
  [-13.28,.71,4.15*s,.44,9.25,3.7],
  [13.28,.71,4.75*s,.44,9.25,2.5],
  [-15.39,.71,s*3.58,4.22,4.5,.44],
  [16.13,.69,s*3.79,5.28,7.91,.42],
];

export function buildNave(f,west,light) {
  const {block}=f;
  surface(40);
  block(0,floor-.045,0,26.8,.045,11.44,0xe2ceb0);
  block(-15.28,floor-.045,0,3.76,.045,6.88,0xe2ceb0);
  surface(0);
  surface(16);
  for(const s of [-1,1]) {
    for(const wall of naveWalls(s)) block(...wall,plaster);
    surface(0);
    for(let i=0;i<5;i++) light(f,-9.49+4.92*i,5.56*s,-s,3.19,1.93,4.23,false,true);
    light(f,16.13,3.58*s,-s,2.6,1.78,4.4,false,true);
    surface(16);
  }
  block(-17.28,.71,0,.44,4.5,7.6,plaster);
  surface(0);
  doors(west,17.06,-1);
  block(16.12,8.32,0,5.28,.23,7.28,plaster);
  quad(f.p(18.76,8.32,-4),f.p(18.76,8.32,4),f.p(22.4,8.32,2),f.p(22.4,8.32,-2),plaster);
  arch(f,-13.28,2.3,3.52,1.54,9.5,.44);
  arch(f,13.28,3.5,4.91,3.04,9.5,.44);
  vault(f);
  benches(f);
  sanctuary(f);
  organLoft(f);
  sideAltars(f);
  pulpitAndFont(f);
  devotionalFurniture(f);
  chandelier(f,-3.9,9.26,5.91,.91,10);
  chandelier(f,5.45,9.26,5.91,.91,10);
}

// An older organ case survives on the two-column west gallery. Keep
// its posts just behind the last benches, clear of the central passage.
function organLoft(f) {
  const {block,p}=f;
  for(const s of [-1,1]) shaft(f,-9.96,floor,1.75*s,.195,3.59,plaster);
  surface(17);
  block(-11.34,4.27,0,3.55,.31,11.04,walnut);
  block(-9.53,4.4,0,.23,.15,10.99,dark);
  block(-9.67,4.58,0,.21,.94,10.86,0x485e57);
  for(let i=-6;i<=6;i++) {
    const v=i*.82;
    block(-9.54,4.7,v,.065,.67,.68,gilt);
    block(-9.496,4.75,v,.046,.57,.58,0x40514b);
    rosette(f,-9.466,5.03,v,.242,10);
  }
  block(-9.56,5.49,0,.38,.11,10.95,walnut);
  block(-9.51,4.55,0,.29,.068,10.95,gilt);
  block(-12.1,4.58,0,1.49,1.22,6.12,green);
  for(let i=-2;i<=2;i++) {
    const v=i*1.17, h=i===0?2.7:Math.abs(i)===2?2.18:1.52;
    block(-12.1,5.61,v,1.19,h,1.18,dark);
    for(const s of [-1,1]) shaft(f,-11.46,5.59,v+.54*s,.064,h,walnut);
    for(let j=-3;j<=3;j++) {
      const dy=.18*Math.abs(j), length=h-.23-dy;
      ring(...p(-11.39,5.78+dy,v+j*.131),.059,length,.059,0xc4c4b6,8);
      ring(...p(-11.39,5.66,v+j*.131),.012,.12+dy,.059,0x919390,8);
      block(-11.322,5.82+dy,v+j*.131,.011,.039,.08,dark);
    }
    block(-11.9,5.57+h,v,1.41,.14,1.23,gilt);
    block(-11.9,5.71+h,v,1.46,.105,1.27,walnut);
  }
  surface(0);
}

function sideAltars(f) {
  const {block}=f;
  for(const s of [-1,1]) {
    const v=s*4.47;
    block(12.44,.74,v,1.27,.16,1.94,ashlar);
    block(12.55,.9,v,.75,.98,1.68,green);
    block(12.15,1.02,v,.07,.71,1.46,gilt);
    block(12.1,1.085,v,.055,.58,1.34,0x803932);
    rosette(f,12.06,1.38,v,.235);
    block(12.48,1.86,v,.95,.092,1.93,linen);
    block(12.91,1.94,v,.24,2.96,1.83,green);
    sideShrine(f,v);
    for(const k of [-1,1]) shaft(f,12.56,2.05,v+.76*k,.086,2.45,red);
    block(12.69,4.53,v,.55,.11,1.94,gilt);
    block(12.72,4.64,v,.61,.13,2.01,green);
    tri(f.p(12.47,4.76,v-.99),f.p(12.47,4.76,v+.99),f.p(12.47,5.37,v),walnut);
    rosette(f,12.43,4.98,v,.21,12);
    cross(f,12.5,5.3,v,.55);
    cross(f,12.033,1.952,v,.32);
  }
}

function pulpitAndFont(f) {
  const {block,p}=f;
  const pulpit=(y,r,h,t,c)=>ring(...p(7.64,y,-4.67),r,h,t,c,8);
  surface(18);
  pulpit(2.64,.12,.21,.23,gilt);
  pulpit(2.85,.23,.47,.83,walnut);
  pulpit(3.32,.88,.13,.88,gilt);
  pulpit(3.45,.83,.94,.83,green);
  pulpit(4.39,.89,.105,.89,gilt);
  pulpit(4.495,.96,.093,.96,walnut);
  block(7.64,3.32,-5.38,1.43,2.77,.26,walnut);
  pulpit(5.94,1.08,.13,1.08,gilt);
  pulpit(6.07,1.1,.17,1.03,green);
  pulpit(6.24,1.02,.42,.22,walnut);
  cross(f,7.64,6.66,-4.67,.53);
  for(let i=0;i<8;i++) {
    const a=(i+.5)*Math.PI/4;
    const pt=(k,y,r=.78)=>p(7.64+r*Math.cos(a)-k*Math.sin(a),y,-4.67+r*Math.sin(a)+k*Math.cos(a));
    for(const [r,w,y,h,c] of [[.78,.264,3.54,.77,gilt],[.79,.22,3.59,.67,walnut]])
      quad(pt(-w,y,r),pt(w,y,r),pt(w,y+h,r),pt(-w,y+h,r),c);
    quad(pt(0,3.69,.8),pt(.16,3.92,.8),pt(0,4.14,.8),pt(-.16,3.92,.8),gilt);
  }
  surface(0);
  // Narrow stair behind the basket, against the north wall.
  for(const v of [-5.44,-4.92]) {
    quad(p(11.72,.74,v),p(8.21,3.28,v),p(8.21,3.5,v),p(11.72,.96,v),dark);
    quad(p(11.72,1.55,v),p(8.21,4.09,v),p(8.21,4.19,v),p(11.72,1.65,v),walnut);
  }
  for(let i=0;i<12;i++) {
    const u=11.55-.276*i,y=.86+.202*i;
    block(u,y,-5.19,.29,.11,.58,walnut);
    block(u,y,-4.92,.044,.77,.046,walnut);
    block(u-.134,y,-5.19,.034,.204,.57,dark);
  }
  const font=(y,r,h,t,c)=>ring(...p(-11.1,y,3.57),r,h,t,c,12);
  font(.74,.63,.14,.63,ashlar);
  font(.88,.4,.48,.17,moulding);
  font(1.36,.17,.32,.54,ashlar);
  font(1.68,.55,.12,.55,plaster);
  font(1.8,.54,.32,.09,walnut);
  cross(f,-11.1,2.11,3.57,.29);
}
