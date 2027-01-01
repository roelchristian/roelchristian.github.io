// Paired gatehouses. All dimensions refer to the sill bench, not the
// pitched road beyond. Local v points towards the garden of each lodge.
import {box,tri,quad,ring,surface} from './mesh.js';
import {lantern} from './illumination.js';
import {register} from './exteriorDetail.js';
import {furnish} from './roomFittings.js';
import {sill,rear,doorWidth,lodgeEaves,lodgeRidge} from './lodgePlan.js';
import {palette} from './palacePalette.js';
const lime=0xe7d4ad,cream=0xf4e5c7,stone=0xd3c3a6,shade=0xb8a98e,
  green=0x374f44,oak=0x66442e,brass=0xb78e51,wood=0x956b48,ink=0x353532;
const pair=[-1,1];

export function lodgeCraft(r,y){
  const {x,z,sign}=r;
  const w=15,d=13;
  const p=(u,h,v)=>[x+u,y+h,z+sign*v];
  const B=(u,h,v,w,t,d,c)=>box(...p(u,h,v),w,t,d,c);
  surface(0);
  B(0,-1,0,w,1+sill,d,shade);
  B(0,3.88,0,w,.12,d,cream);
  // A smooth frieze above the old ceiling. The final drip spans the
  // full width of the hipped roof, including the underside at the eaves.
  for(const [h,lip,t,c] of [[4,.14,.08,stone],[4.08,.1,.26,lime],[4.34,.26,.1,shade],
    [4.44,.36,.11,stone],[4.55,.52,.14,cream],[4.69,.66,.045,stone],
    [lodgeEaves-.045,.8,.045,0x334c5f]])
    B(0,h,0,w+lip,t,d+lip,c);

  // Each fanlight shares the actual opening through the masonry. Carry
  // the curve round to the room face and seat the bars against the glass.
  function fanlight(at,b,u,h,r,door){
    const edge=(a,radius,d)=>at(u+radius*Math.cos(a),h+radius*Math.sin(a),d);
    const glass=at(u,h,-.105);
    const metal=door?0x73522f:cream;
    const outer=r+(door ? .18 : .22);
    for(let j=0;j<16;j++){
      const a=j*Math.PI/16,z=(j+1)*Math.PI/16;
      for(const d of [0,-.32]){
        quad(edge(a,r,d),edge(z,r,d),at(u+r*Math.cos(z),3.88,d),
          at(u+r*Math.cos(a),3.88,d),lime);
      }
      quad(edge(a,r,-.32),edge(z,r,-.32),edge(z,r,.105),edge(a,r,.105),stone);
      quad(edge(a,r,.105),edge(z,r,.105),edge(z,outer,.105),edge(a,outer,.105),j%2?cream:stone);
      quad(edge(a,outer,.105),edge(z,outer,.105),edge(z,outer,0),edge(a,outer,0),shade);
      surface(22);
      tri(glass,edge(a,r,-.105),edge(z,r,-.105),0x708486);
      surface(0);
      for(const d of [-.085,-.125]){
        quad(edge(a,r-.056,d),edge(z,r-.056,d),edge(z,r,d),edge(a,r,d),metal);
        if(j>0 && j%2===0){
          const offset=.017;
          const spoke=(k,l)=>at(u+k*Math.cos(a)-l*Math.sin(a),h+k*Math.sin(a)+l*Math.cos(a),d);
          quad(spoke(0,-offset),spoke(0,offset),spoke(r-.04,offset),spoke(r-.04,-offset),metal);
        }
      }
    }
    b(u,h-.04,-.096,2*r+.14,.08,.175,metal);
    b(u,h+r-.076,.076,.185,outer-r+.106,.175,cream);
  }

  function facade(side,end){
    const half=(end?w:d)/2,axis=(end?d:w)/2;
    const at=(u,h,v)=>end?p(u,h,side*(axis+v)):p(side*(axis+v),h,u);
    const b=(u,h,v,w,t,d,c)=>box(...at(u,h,v),end?w:d,t,end?d:w,c);
    const entrance=end&&side<0;
    const openings=end?[[-5.54,1.1],[-3,entrance?doorWidth:1.1,entrance],[1.5,1.1],[5.14,1.1]]:
      [[-3.93,1.12],[0,side<0?1.54:1.12],[3.93,1.12]];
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
        fanlight(at,b,u,2.91,w/2,true);
        // Deep projecting hood, with a hanging light over the upper tread.
        for(const k of pair){
          b(u+k*.91,3.33,.14,.16,.42,.34,stone);
          b(u+k*.91,3.61,.27,.22,.14,.56,cream);
        }
        b(u,3.75,.32,2.34,.14,.85,cream);
        b(u,3.89,.34,2.46,.065,.91,green);
        b(u,3.42,.61,.045,.33,.045,ink);
        b(u,3.36,.61,.35,.07,.35,ink);
        surface(0,lantern(at(u,3.17,.61),.18));
        b(u,3,.61,.254,.36,.254,0xffdf9c);
        surface(0);
        b(u,2.95,.61,.31,.05,.31,ink);
        for(const k of pair)for(const j of pair)b(u+k*.13,3,.61+j*.13,.024,.36,.024,ink);
        b(u,2.73,-.08,1.64,.18,.48,cream);
        for(const k of pair)b(u+k*.683,.24,-.14,.06,2.53,.35,oak);
        continue;
      }
      solid(left,sill,right,1-sill);
      const arched=!end&&side<0&&u===0;
      if(arched)fanlight(at,b,u,2.8,w/2,false);
      else solid(left,2.8,right,1.08);
      surface(22);
      quad(at(left,1,-.105),at(right,1,-.105),at(right,2.8,-.105),at(left,2.8,-.105),0x708486);
      surface(0);
      for(const k of pair){
        b(u+k*(w+.13)/2,1,.019,.13,1.8,.11,cream);
        b(u+k*(w-.066)/2,1,-.11,.066,1.8,.09,cream);
        if(arched)continue;
        const shutter=u+k*(w/2+.384);
        b(shutter,1,.09,.458,1.8,.059,green);

      }
      if(arched)for(const k of pair)b(k*w/6,1,-.109,.055,1.8,.08,cream);
      else b(u,1,-.109,.055,1.8,.08,cream);
      for(const h of [1,1.59,2.18,2.76])b(u,h,-.11,w,.044,.073,cream);
      b(u,.915,-.04,w+.37,.085,.49,stone);
      if(arched){
        b(u,.855,.038,w+.31,.06,.21,shade);
        b(u,.62,.032,w+.08,.19,.115,stone);
        continue;
      }
      b(u,2.8,.032,w+.28,.14,.135,cream);
      b(u,2.94,.062,w+.47,.071,.204,stone);
      b(u,2.79,.117,.177,.245,.095,cream);
      register(at(u,1.92,0),1.65,()=>{
        for(const k of pair){
          const a=u+k*(w/2+.384);
          for(const h of [1.09,1.95])b(a,h,.128,.365,.75,.021,0x496255);
          for(const h of [1.17,2.54])b(a,h,.149,.396,.04,.026,ink);
          for(let j=0;j<12;j++)b(a,1.18+j*.127,.143,.335,.018,.022,green);
        }
      });
    }
    solid(last,sill,half-(end?0:.32),3.88-sill);
    const axes=end?[-.12,3.31]:[-1.965,1.965];
    for(const u of axes){
      b(u,.56,.032,.62,3.44,.095,cream);
      b(u,.56,.048,.765,.145,.14,stone);
      b(u,3.76,.051,.72,.095,.14,stone);
      b(u,3.855,.065,.85,.145,.16,cream);
    }
    // Jointed limestone at the exposed angles, with a lead rain head
    // tucked beneath the cornice on the garden side of each elevation.
    if(!end){
      for(const k of pair){
        for(let j=0;j<8;j++)b(k*(half-.22),.56+j*.421,.038,.44+(j%2?.16:0),.404,.106,j%2?stone:cream);
      }
      b(5.65,4.49,.23,.31,.19,.31,green);
      b(5.65,4.42,.19,.19,.08,.23,ink);
      ring(...at(5.65,.25,.15),.064,4.18,.064,green,8);
      b(5.65,.15,.24,.15,.16,.33,ink);
      for(const h of [.52,2.09,3.67])b(5.65,h,.12,.165,.049,.24,ink);
    }
    if(entrance){
      // Bell pull on the latch side, outside the swing of the door.
      const a=-3+sign*.99;
      b(a,1.31,.05,.16,.39,.095,oak);
      b(a,1.45,.12,.094,.097,.089,brass);
      b(a,1.27,.19,.034,.22,.045,brass);
      b(a,1.26,.19,.156,.055,.06,brass);
      register(at(a,1.48,.12),.5,()=>{
        for(const k of pair)b(a,1.49+k*.155,.103,.025,.025,.019,brass);
      });
    }
    // Use the existing exterior detail budget for the small dentils.
    register(at(0,4.39,.12),half+.2,()=>{
      const count=Math.floor((half-.2)/.265);
      for(let j=-count;j<=count;j++)b(j*.265,4.325,.14,.142,.122,.146,cream);
    });
  }
  for(const k of pair){facade(k,true);facade(k,false)}

  // A low pediment projects from the village hip over the fanlight.
  // The short return roof dies into the slate behind the tympanum.
  const gable=(v,h,u=0)=>p(-7.84+u,lodgeEaves+h,v);
  tri(gable(-2.41,0),gable(0,1.34),gable(2.41,0),lime);
  for(const k of pair){
    quad(gable(0,1.34),gable(0,1.34,3.1),gable(k*2.41,0,3.1),gable(k*2.41,0),palette.slate);
    quad(gable(0,1.34,-.085),gable(k*2.49,-.04,-.085),gable(k*2.21,-.04,-.085),gable(0,1.18,-.085),cream);
    quad(gable(0,1.34,-.085),gable(k*2.49,-.04,-.085),gable(k*2.49,-.04),gable(0,1.34),stone);
  }
  B(-7.82,lodgeEaves-.09,0,.42,.15,5.05,cream);
  for(let i=0;i<12;i++){
    const rim=(j,r)=>gable(r*Math.cos(j*Math.PI/6),.48+r*Math.sin(j*Math.PI/6),-.04);
    tri(gable(0,.48,-.04),rim(i,.24),rim(i+1,.24),green);
    quad(rim(i,.24),rim(i,.325),rim(i+1,.325),rim(i+1,.24),cream);
  }

  // Two communicating rear rooms with moulded, open doorcases.
  for(const k of pair){
    B(k*.755,sill,rear,1.51,3.64,.19,cream);
    B(k*5.015,sill,rear,4.33,3.64,.19,cream);
    B(k*2.18,2.55,rear,1.34,1.33,.19,cream);
    for(const j of pair)B(k*2.18+j*.672,sill,rear,.079,2.31,.24,wood);
    B(k*2.18,2.55,rear,1.525,.104,.255,oak);
    B(k*5.015,sill,rear,4.33,.166,.227,oak);
  }
  B(0,sill,3.82,.18,3.64,4.72,cream);
  // Share the existing room detail tiers. Furniture and walking clearances
  // both come from the same plan; the flue rises under the roof ridge.
  furnish(r,(u,h,v)=>p(u,h+sill-.14,v),(u,h,v,...a)=>B(u,h+sill-.14,v,...a),3.97);
  B(0,3.66,0,.36,.23,.36,ink);
  B(0,lodgeEaves,0,.78,lodgeRidge+.48-lodgeEaves,.81,palette.ground);
  B(0,lodgeRidge+.3,0,.89,.1,.92,stone);
  B(0,lodgeRidge+.48,0,1,.13,1.03,shade);
  for(const k of pair)ring(...p(0,lodgeRidge+.61,k*.19),.146,.32,.12,0x955e46,10);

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
  // The washing glass hangs on the blank back wall above the basin.
  // Keep the towel, writing equipment and folded bedding on existing fittings.
  for(const {type,u,v,b,t} of r.fit){
    if(type==='wash'){
      const a=sign>0?-6.54:.54;
      B(a,1.62,6.13,.64,.86,.09,oak);
      B(a,1.68,6.072,.535,.744,.031,0x899998);
      B(a,1.58,6.045,.74,.065,.24,wood);
      B(u,1.005,v-t/2-.02,.38,.045,.08,brass);
      B(u,.54,v-t/2-.06,.31,.505,.032,cream);
      for(const h of [.59,.63])B(u,h,v-t/2-.079,.31,.016,.01,green);
    }
    if(type==='bed'){
      B(u,sill+.645,v+t/2-.27,b-.1,.107,.34,sign>0?0x6a7b72:0x965e49);
      for(const k of pair)B(u+k*.32,sill+.752,v+t/2-.27,.039,.009,.334,cream);
    }
    if(type==='ledger')register(p(u+.68,sill+.9,v),.71,()=>{
      const h=sill+.77;
      B(u+.72,h,v-.17,.31,.048,.19,oak);
      B(u+.72,h+.048,v-.17,.26,.01,.15,brass);
      B(u+.72,h+.058,v-.17,.23,.024,.11,wood);
      ring(...p(u+.72,h+.082,v-.17),.025,.083,.046,ink,8);
      for(let j=0;j<2;j++)B(u+.255,h+.07,v+.19+j*.039,.37,.018,.017,j?oak:brass);
    });
  }
  // A crucifix above the bed, and a deal rail for outdoor clothes.
  const bed=sign>0?-1:5.9;
  const cross=rear+.118;
  B(bed,1.98,cross,.061,.51,.049,oak);
  B(bed,2.293,cross,.315,.059,.049,oak);
  B(bed,2.125,cross+.035,.041,.214,.025,brass);
  B(bed,2.284,cross+.035,.194,.024,.025,brass);
  B(-1.44,2.01,-6.138,1.23,.124,.089,oak);
  for(let j=0;j<4;j++)B(-1.89+j*.3,2.04,-6.05,.036,.055,.18,brass);
  B(-1.59,.84,-6.005,.472,1.19,.142,sign>0?0x414940:0x51453e);
  B(-1.59,1.92,-6.005,.583,.095,.193,0x3d3932);
  for(const k of pair)B(-1.59+k*.225,1.36,-5.89,.109,.58,.087,0x3d3932);
  // The porter sorts deliveries. The opposite house keeps a rail for
  // travellers' wraps and a pair of leather cases at the end of the bench.
  if(sign>0){
    B(4.25,1.52,1.29,2.22,.86,.15,oak);
    for(let j=0;j<3;j++)B(4.25,1.51+j*.42,1.155,2.24,.045,.31,wood);
    for(let j=0;j<5;j++)B(3.15+j*.55,1.51,1.155,.04,.86,.31,wood);
    register(p(4.25,1.9,1.13),1.6,()=>{
      for(let i=0;i<7;i++){
        const u=3.425+i%4*.55,h=1.555+Math.floor(i/4)*.42;
        B(u,h,1.12,.42,.12+i%3*.063,.28,i%2?0xbaa177:cream);
        B(u,h,1.115,.023,.124+i%3*.063,.284,oak);
      }
    });
  }else{
    B(4.73,2.07,1.318,2.84,.16,.11,oak);
    for(let i=0;i<6;i++)B(3.57+i*.46,2.11,1.19,.05,.06,.22,brass);
    for(const [u,c] of [[5.78,0x634537],[5.29,0x364447]]){
      B(u,.96,1.12,.41,1.15,.12,c);
      B(u,1.87,1.08,.47,.15,.16,c);
    }
    for(const u of [-5.52,-4.73]){
      B(u,.69,-2.49,.69,.39,.37,oak);
      for(const k of pair)B(u+k*.21,.69,-2.49,.039,.397,.381,wood);
      B(u,1.085,-2.49,.18,.041,.09,brass);
    }
  }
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
