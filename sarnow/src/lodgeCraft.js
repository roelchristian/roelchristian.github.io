// Paired gatehouses. All dimensions refer to the sill bench, not the
// pitched road beyond. Local v points towards the garden of each lodge.
import {box,quad,ring,surface} from './mesh.js';
import {lantern} from './illumination.js';
import {register} from './exteriorDetail.js';
import {furnish} from './roomFittings.js';
import {sill,rear,doorWidth} from './lodgePlan.js';
const lime=0xe7d4ad,cream=0xf4e5c7,stone=0xd3c3a6,shade=0xb8a98e,
  green=0x374f44,oak=0x66442e,brass=0xb78e51,wood=0x956b48,ink=0x353532;
const pair=[-1,1];

export function lodgeCraft(r,y){
  const {x,z,sign}=r;
  const p=(u,h,v)=>[x+u,y+h,z+sign*v];
  const B=(u,h,v,w,t,d,c)=>box(...p(u,h,v),w,t,d,c);
  surface(0);
  B(0,-1,0,10,1+sill,12,shade);
  B(0,3.88,0,10,.12,12,cream);
  for(const [h,w,t,c] of [[3.72,.06,.09,stone],[3.81,.14,.08,shade],[3.89,.21,.19,lime],
    [4.08,.32,.075,shade],[4.155,.46,.11,cream],[4.265,.53,.085,stone]])
    B(0,h,0,10+w,t,12+w,c);

  // Four masonry walls with full-depth reveals. The ironwork on the
  // drive and the boundary pier on the garden side meet plain masonry.
  function facade(side,end){
    const half=end?5:6,axis=end?6:5;
    const at=(u,h,v)=>end?p(u,h,side*(axis+v)):p(side*(axis+v),h,u);
    const b=(u,h,v,w,t,d,c)=>box(...at(u,h,v),end?w:d,t,end?d:w,c);
    const entrance=end&&side<0;
    const openings=end?[[-3,entrance?doorWidth:1.1,entrance],[3,1.1,false]]:
      [[-3.39,1.12],[0,1.12],[3.39,1.12]];
    const solid=(l,h,a,t)=>{
      if(a<=l)return;
      b((l+a)/2,h,-.16,a-l,t,.32,lime);
      if(h===sill)b((l+a)/2,.45,.02,a-l,.11,.13,stone);
    };
    let last=-half+(end?0:.32);
    for(const [u,w,door] of openings){
      const left=u-w/2,right=u+w/2;
      solid(last,sill,left,3.88-sill);
      last=right;
      if(door){
        solid(left,2.77,right,1.11);
        // A blind lunette with a radiating iron fan over the oak leaf.
        for(let j=0;j<16;j++){
          const a=j*Math.PI/16,b=(j+1)*Math.PI/16;
          const fan=(angle,r,d)=>at(u+r*Math.cos(angle),2.91+r*Math.sin(angle),d);
          quad(fan(a,.64,.06),fan(b,.64,.06),fan(b,.805,.06),fan(a,.805,.06),j%2?cream:stone);
          quad(fan(a,.015,.054),fan(b,.015,.054),fan(b,.64,.054),fan(a,.64,.054),green);
          if(j%2===0)quad(fan(a,.03,.069),fan(a+.034,.03,.069),fan(a+.034,.64,.069),fan(a,.64,.069),brass);
        }
        b(u,2.77,0,1.64,.14,.32,cream);
        b(u,3.46,.081,.18,.21,.112,cream);
        for(const k of pair)b(u+k*.683,.24,-.14,.06,2.53,.35,oak);
        continue;
      }
      solid(left,sill,right,1-sill);
      solid(left,2.8,right,1.08);
      surface(22);
      quad(at(left,1,-.105),at(right,1,-.105),at(right,2.8,-.105),at(left,2.8,-.105),0x708486);
      surface(0);
      for(const k of pair){
        b(u+k*(w+.13)/2,1,.019,.13,1.8,.11,cream);
        b(u+k*(w-.066)/2,1,-.11,.066,1.8,.09,cream);
        const shutter=u+k*(w/2+.384);
        b(shutter,1,.09,.458,1.8,.059,green);
        for(const h of [1.09,1.95])b(shutter,h,.128,.365,.75,.021,0x496255);
      }
      b(u,1,-.109,.055,1.8,.08,cream);
      for(const h of [1,1.59,2.18,2.76])b(u,h,-.11,w,.044,.073,cream);
      b(u,.915,-.04,w+.37,.085,.49,stone);
      b(u,2.8,.032,w+.28,.14,.135,cream);
      b(u,2.94,.062,w+.47,.071,.204,stone);
      b(u,2.79,.117,.177,.245,.095,cream);
      register(at(u,1.92,0),1.65,()=>{
        for(const k of pair){
          const a=u+k*(w/2+.384);
          for(const h of [1.17,2.54])b(a,h,.149,.396,.04,.026,ink);
          for(let j=0;j<12;j++)b(a,1.18+j*.127,.143,.335,.018,.022,green);
        }
      });
    }
    solid(last,sill,half-(end?0:.32),3.88-sill);
    const axes=end?[0]:[-1.695,1.695];
    for(const u of axes){
      b(u,.56,.032,.62,3.16,.095,cream);
      b(u,.56,.048,.765,.145,.14,stone);
      b(u,3.48,.051,.72,.095,.14,stone);
      b(u,3.575,.065,.85,.145,.16,cream);
    }
  }
  for(const k of pair){facade(k,true);facade(k,false)}

  // Two communicating rear rooms with moulded, open doorcases.
  for(const k of pair){
    B(k*.755,sill,rear,1.51,3.64,.19,cream);
    B(k*3.765,sill,rear,1.83,3.64,.19,cream);
    B(k*2.18,2.55,rear,1.34,1.33,.19,cream);
    for(const j of pair)B(k*2.18+j*.672,sill,rear,.079,2.31,.24,wood);
    B(k*2.18,2.55,rear,1.525,.104,.255,oak);
    B(k*3.765,sill,rear,1.83,.166,.227,oak);
  }
  B(0,sill,3.57,.18,3.64,4.22,cream);
  // Share the existing room detail tiers. Furniture and walking clearances
  // both come from the same plan; the flue rises under the roof ridge.
  furnish(r,(u,h,v)=>p(u,h+sill-.14,v),(u,h,v,...a)=>B(u,h+sill-.14,v,...a),3.97);
  B(0,3.66,0,.36,.23,.36,ink);
  B(0,4.35,0,.78,3.49,.81,0xa77658);
  B(0,7.65,0,.89,.11,.92,stone);
  B(0,7.84,0,1,.12,1.03,shade);
  for(const k of pair)ring(...p(0,7.96,k*.19),.146,.32,.12,0x955e46,10);

  // A paraffin lamp on each table, a brass reservoir beneath a milk-glass shade.
  for(const {type,u,v,b} of r.fit){
    if(type!=='ledger' && type!=='supper')continue;
    const at=(h)=>p(u-b/2+.166,h+sill,v);
    ring(...at(.77),.12,.045,.085,brass,10);
    ring(...at(.815),.046,.135,.088,oak,10);
    ring(...at(.95),.104,.09,.061,brass,10);
    surface(0,lantern(at(1.13),.15));
    ring(...at(1.04),.147,.13,.096,0xf6e4b9,12);
    surface(0);
    ring(...at(1.17),.047,.101,.038,0xbab6a6,8);
  }
  // A crucifix above the bed, and a deal rail for outdoor clothes.
  const bed=sign>0?-1:3.9;
  B(bed,1.98,1.61,.061,.51,.049,oak);
  B(bed,2.293,1.61,.315,.059,.049,oak);
  B(bed,2.125,1.645,.041,.214,.025,brass);
  B(bed,2.284,1.645,.194,.024,.025,brass);
  B(-1.44,2.01,-5.638,1.23,.124,.089,oak);
  for(let j=0;j<4;j++)B(-1.89+j*.3,2.04,-5.55,.036,.055,.18,brass);
  B(-1.59,.84,-5.505,.472,1.19,.142,sign>0?0x414940:0x51453e);
  B(-1.59,1.92,-5.505,.583,.095,.193,0x3d3932);
  for(const k of pair)B(-1.59+k*.225,1.36,-5.39,.109,.58,.087,0x3d3932);
  // Registered key board and pendulum clock flank the inner doorcases.
  B(-1.15,1.51,1.335,1.02,.91,.086,oak);
  B(-1.15,1.57,1.285,.91,.79,.023,wood);
  for(const k of pair)B(-1.15,1.96+k*.175,1.253,.93,.044,.049,brass);
  B(.94,1.12,1.31,.37,1.28,.136,oak);
  B(.94,2.04,1.271,.52,.52,.205,wood);
  B(.94,2.093,1.159,.413,.413,.022,cream);
  B(.94,2.292,1.14,.156,.021,.017,ink);
  B(.94,2.304,1.14,.018,.157,.017,ink);
  B(.94,2.56,1.26,.61,.067,.26,oak);
  B(-.17,.25,-2.84,2.58,.014,2.03,sign>0?0x85463b:0x425658);
  for(const k of pair)B(-.17,.265,-2.84+k*.88,2.48,.005,.063,0xc89c65);
  register(p(0,1.7,rear),2.9,()=>{
    for(let j=0;j<5;j++){
      const u=-1.51+j*.178;
      for(const h of [1.78,2.13]){
        B(u,h,1.2,.025,.05,.128,brass);
        if((j+(h>2?1:0))%3===0)continue;
        B(u,h-.144,1.154,.023,.17,.025,ink);
        B(u+.023,h-.14,1.154,.058,.035,.026,ink);
      }
    }
    B(.94,1.32,1.23,.014,.71,.025,brass);
    B(.94,1.29,1.22,.16,.16,.053,brass);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      B(.94+Math.cos(a)*.174,2.29+Math.sin(a)*.174,1.14,.022,.025,.015,ink);
    }
  });
  surface(0);
}
