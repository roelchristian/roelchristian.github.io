import {lantern} from './illumination.js';
import {quad,tri,ring,surface,TAU} from './mesh.js';
import {palette as C} from './palacePalette.js';
import {carveShield} from './sarnRelief.js';

// Plate XV. Keep the field and charges independent of the limestone
// relief on the park gate. The rim and the cross are water-gilt.
const gold=0xe3b65b, brass=0xbe8c41, oxide=0x594431;
const arms={
  rim:gold, fillet:0x703e22, field:0x991f2c, cross:0xffce59,
  antler:0xf6f1df, ear:0xe9e6da, hollow:0x897d70, head:0xfff9eb,
  cheek:0xb1a79a, lid:0x76685d, eye:0x35251c, glint:0xfff4ca, muzzle:0x604838
};

// A smaller casting on the central iron guard keeps the west oculus clear.
export function gardenShield(p) {
  surface(18);
  carveShield((u,v,d)=>p(.00058*u,7+.00058*v,.748+.00043*d),
    {...arms,rim:brass,field:0x443d32,head:0xddbe83,ear:0xe9c284,antler:gold});
  surface(16);
}

export function courtArms(p,light) {
  const y=14.12;
  light(p,0,y,1.54,1.83,[[0,.228],[.05,.281,0x907e64],[.11,.412,C.ivory],
    [.17,.394,C.stone],[.205,.277,0x998365],[.238,.307,C.ivory],[.28,.14,C.stone]],
    false,0xaf9d80);
  surface(18);
  light(p,0,y,1.51,1.8,[[0,.25],[.028,.313,brass],[.064,.294,gold]]);
  surface(19);
  const relief=(u,v,d)=>p(u*.00193,y-.061+v*.00193,.23+d*.00172);
  carveShield(relief,arms);
  // Incised brows and modelling of the bridge of the nose, following XV.
  for(const s of [-1,1]) {
    const pt=(u,v,d=182)=>relief(s*u,v,d);
    tri(pt(5,-16),pt(38,-55,191),pt(12,-188),0xd8cdbc);
    tri(pt(41,-59),pt(79,-93),pt(48,-174,185),0xc7bba9);
    tri(pt(89,-104),pt(116,-70),pt(158,-90,186),0x9e9181);
    tri(pt(89,-104),pt(126,-84,194),pt(158,-90,186),0xf6e8ce);
    tri(pt(82,-172),pt(56,-222,187),pt(45,-352),0xa49b90);
    tri(pt(57,-212,187),pt(65,-361),pt(45,-352),0xd9cdbc);
    tri(pt(16,-385,210),pt(52,-372,213),pt(39,-395,209),0x31251f);
    tri(pt(0,-437,211),pt(0,-447,209),pt(49,-433,210),0x685446);
    tri(pt(16,328,163),pt(110,265,163),pt(110,395,179),0xffdf8c);
  }
  surface(16);
  // Folded leaves hang in two shallow festoons beneath the oval paterae.
  for(const s of [-1,1]) {
    const stem=(t,v,d)=>p(s*(1.36+2.62*t),13.29-.57*Math.sin(t*Math.PI)+v,d);
    for(let i=0;i<16;i++) {
      const a=i/16,b=(i+1)/16;
      quad(stem(a,-.038,.24),stem(b,-.038,.24),stem(b,.052,.24),stem(a,.052,.24),0x9d8d72);
      for(const side of [-1,1]) {
        const tip=stem(b+.012,side*.18,.291), root=stem(a-.02,0,.205);
        const vein=stem(a+.034,side*.072,.358);
        for(const k of [-1,1]) {
          const edge=stem(a+.035+k*.023,side*(.086-k*.047),.239);
          tri(root,vein,edge,k<0?C.stone:0xab987a);
          tri(edge,vein,tip,k<0?C.ivory:C.stone);
        }
      }
    }
    const x=s*2.84;
    // Eight carved petals with recessed flanks and a gilded centre.
    for(let j=0;j<8;j++) {
      const at=(a,r,d)=>p(x+.55*r*Math.cos(a),13.64+.302*r*Math.sin(a),d);
      const a=j*TAU/8;
      for(const dir of [-1,1]) {
        const edge=at(a+dir*.32,.62,.188);
        tri(at(a,.1,.24),edge,at(a,.59,.35),dir<0?C.stone:0xb19e80);
        tri(at(a,.59,.35),edge,at(a,1,.192),dir<0?C.ivory:C.stone);
      }
    }
    light(p,x,13.64,.108,.108,[[0,.36],[.033,.258,brass]],false,gold);
  }
}

// Oil lanterns on the two pilasters beside the porch. The hood projects
// beyond the six panes, with a vent, turned finials and a scrolled stay.
export function lanterns({p,block}) {
  for(const side of [-1,1]) {
    const x=side*6, offset=.924, dark=0x403c31;
    const at=(dx,y,dt)=>p(x+dx,y,offset+dt);
    const collar=(h,r,dy,end,c)=>ring(...at(0,h,0),r,dy,end,c,8);
    surface(18);
    block(x,2.86,.387,.198,.826,.106,oxide);
    block(x,3.15,.64,.067,.081,.618,dark);
    for(const h of [2.91,3.59]) block(x,h,.46,.063,.061,.069,brass);
    const curve=(i,v,k)=>at(k*.021,2.94+.267*Math.sin(i*1.57)+v,-.52+.48*i);
    for(let i=0;i<10;i++) {
      const a=i/10,b=(i+1)/10;
      for(const k of [-1,1]) quad(curve(a,0,k),curve(b,0,k),curve(b,.04,k),curve(a,.04,k),dark);
      for(const v of [0,.04]) quad(curve(a,v,-1),curve(b,v,-1),curve(b,v,1),curve(a,v,1),oxide);
    }
    collar(3,.028,.082,.078,brass);
    collar(3.082,.078,.153,.105,dark);
    collar(3.235,.105,.102,.237,oxide);
    collar(3.337,.247,.052,.247,brass);
    const pt=(i,top,k=1)=>{
      const a=TAU*(i+.5)/6, r=(top ? .302 : .221)*k;
      return at(r*Math.sin(a),top?4.056:3.389,r*Math.cos(a));
    };
    const courtLamp=lantern(at(0,3.722,0),.34);
    for(let i=0;i<6;i++) {
      surface(15,courtLamp);
      quad(pt(i,false),pt(i+1,false),pt(i+1,true),pt(i,true),0x998c69);
      surface(18);
      quad(pt(i-.055,false,1.04),pt(i+.055,false,1.04),pt(i+.055,true,1.04),pt(i-.055,true,1.04),dark);
    }
    collar(4.05,.348,.055,.348,brass);
    collar(4.105,.374,.205,.126,dark);
    collar(4.31,.121,.09,.121,oxide);
    collar(4.4,.16,.072,.042,dark);
    collar(4.472,.042,.08,.081,brass);
    collar(4.552,.081,.083,.014,gold);
  }
  surface(16);
}

export function doorFurniture({p,block},light) {
  surface(18);
  for(const s of [-1,1]) {
    const x=s*.76, y=2.94;
    // Backplate, swinging brass ring and strike.
    light(p,x,y,.086,.109,[[0,.299],[.037,.265,brass],[.056,.233,oxide]],false,gold);
    light(p,x,y-.281,.051,.052,[[0,.304],[.023,.232,brass]],false,brass);
    light(p,x,y-.143,.122,.143,[[0,.33],[.012,.361,brass],[.032,.364,gold],[.05,.33,brass],[.033,.303,oxide]]);
    block(x,y-.012,.317,.094,.064,.112,oxide);
    const u=s*.116;
    light(p,u,1.79,.032,.064,[[0,.253],[.018,.247,brass],[.028,.206,oxide]],false,brass);
    light(p,u,1.8,.016,.017,[[0,.263]],false,0x27201a);
    tri(p(u,1.81,.268),p(u-.015,1.754,.268),p(u+.015,1.754,.268),C.iron);
    for(const h of [1.12,1.99,3.51]) for(const dx of [-.63,.63])
      light(p,x+dx,h,.019,.019,[[0,.239],[.011,.203,oxide]],false,brass);
  }
  surface(16);
}
