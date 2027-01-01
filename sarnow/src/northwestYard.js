import {terrain} from './estate.js';
import {frame} from './buildings.js';
import {box,quad,ring,surface,TAU,tint,randomStream} from './mesh.js';
import {register} from './exteriorDetail.js';
import {bush,sward,flowers} from './botany.js';
import {edges,shed,racks,shrine,pump,apiary,muck,wayside} from './northwestPlan.js';

const oak=0x694832, ash=0xb58b5c, iron=0x403d38, bark=0x594333;

// The wheel on the low stock is still being fitted with felloes. The
// finished pair stand with their tyres against the back of the shed.
function wheel(p,finished) {
  const at=(i,r,t)=>p(r*Math.cos(i*TAU/24),r*Math.sin(i*TAU/24),t);
  register(p(0,0,0),1,()=>{
    for(let i=0;i<24;i+=2) for(const s of [-1,1]) {
      const a=i+s*.95,b=i+s*.164;
      quad(at(a,.12,-.027),at(a,.12,.027),at(b,.65,.027),at(b,.65,-.027),oak);
      if(!finished && i>=16)
        quad(at(i-.164,.65,-.027),at(i-.164,.65,.027),at(i+.164,.65,.027),at(i+.164,.65,-.027),ash);
    }
    if(!finished) for(const i of [0,16])
      quad(at(i,.625,-.055),at(i,.625,.055),at(i,.71,.055),at(i,.71,-.055),ash);
  });
  for(let i=0;i<24;i++) {
    if(finished || i<16) {
      const colour=i%8<4?ash:0x96683f;
      quad(at(i,.71,-.055),at(i+1,.71,-.055),at(i+1,.71,.055),at(i,.71,.055),finished?iron:colour);
      quad(at(i,.625,-.055),at(i+1,.625,-.055),at(i+1,.625,.055),at(i,.625,.055),oak);
      for(const t of [-.055,.055])
        quad(at(i,.625,t),at(i+1,.625,t),at(i+1,.71,t),at(i,.71,t),colour);
    }
    if(i%2===0) for(const t of [-.027,.027])
      quad(at(i-.95,.12,t),at(i+.95,.12,t),at(i+.164,.65,t),at(i-.164,.65,t),ash);
    for(const [a,b,r,c] of [[-.19,.19,.133,oak],[-.21,-.16,.142,iron],[.16,.21,.142,iron]])
      quad(at(i,r,a),at(i+1,r,a),at(i+1,r,b),at(i,r,b),c);
    for(const t of [-.21,.21])
      quad(at(i,.05,t),at(i+1,.05,t),at(i+1,.142,t),at(i,.142,t),ash);
  }
}

function cartShed() {
  const [x,z]=shed,y=terrain(x,z),{block,p,roof}=frame(x,y,z);
  surface(52);
  block(0,.19,3,12,2.94,.16,0x947354);
  for(const s of [-1,1]) block(s*6,.19,0,.16,2.94,6,0x8b6549);
  for(const u of [-6,-2,2,6]) {
    for(const v of [-3,3]) {
      surface(51);
      block(u,-.19,v,.38,.43,.38,0x9f927e);
      surface(52);
      block(u,.23,v,.23,2.94,.24,oak);
    }
    block(u,3.08,0,.22,.21,7.2,oak);
  }
  for(const v of [-3,3]) block(0,2.89,v,12.6,.21,.25,oak);
  roof(0,3.44,0,13.6,7.94,2.66,8.5,.19,0x67564c,false,42);
  block(0,6.08,0,8.7,.13,.27,0x513c30);

  // Axle blank supported at both ends on a timber horse.
  surface(52);
  for(const u of [-5,-3]) {
    for(const v of [-.15,.55]) block(u,-.09,v,.14,.83,.14,oak);
    block(u,.74,.2,.22,.14,1.02,ash);
  }
  block(-4,.88,.2,2.04,.19,.2,ash);
  block(-4,.92,.2,2.87,.105,.115,0xc59a70);

  // Split spoke blanks stacked on bearers beside the wheel stock.
  for(const u of [2.68,5.12]) block(u,-.07,1.8,.19,.25,1.29,oak);
  for(let i=0;i<6;i++)for(let j=0;j<4;j++)
    block(3.86+.08*Math.sin(i+j),.18+.137*i,1.36+.29*j,3.15,.131,.27,tint(ash,.79+.065*((i+j)%5)));
  surface(0);
  ring(...p(4.4,-.1,-1.7),.34,.61,.29,bark,10);
  ring(...p(4.4,.51,-1.7),.28,.024,.28,ash,10);
  wheel((a,b,t)=>p(4.4+a,.75+t,-1.7+b),false);
  for(const u of [-.71,1.04]) wheel((a,b,t)=>p(u+a,.71+b,2.49+.19*b+t),true);
  register(p(0,2,0),8,()=>{
    surface(52);
    for(const s of [-1,1]) {
      block(5.89*s,.11,0,.2,.17,6,oak);
      for(let j=-11;j<12;j++) block(6*s,.28,j*.25,.168,2.55,.011,bark);
      for(const u of [-6,-2,2,6]) if(Math.abs(u+s)<6)
        for(const v of [-3.09,-2.91])
          quad(p(u,2.08,v),p(u,2.32,v),p(u+s*.68,2.91,v),p(u+s*.93,2.91,v),oak);
    }
    block(0,.11,2.89,12,.17,.2,oak);
    for(let j=-23;j<24;j++) block(j*.25,.28,3,.011,2.55,.168,bark);
    // Hand auger and mallet, with chips below the axle.
    surface(0);
    ring(...p(-4.34,1.06,.2),.014,.38,.014,iron,7);
    block(-4.34,1.43,.2,.43,.042,.044,oak);
    block(-3.02,.88,-.11,.35,.036,.042,ash);
    block(-2.86,.88,-.11,.105,.105,.19,oak);
    const rand=randomStream(2847);
    for(let j=0;j<35;j++)
      box(...p(-5.21+rand()*2.42,.014,-.84+rand()*.73),.085,.011,.026,ash,rand()*TAU);
  });
}

// Leave narrow air spaces between the boards and align the stickers
// over the sleepers. Longer pieces lie apart for shafts and poles.
function seasoning() {
  for(const [z,n,w,d] of [[780,7,5.34,1.96],[784,4,4.92,1.42]]) {
    const {block}=frame(-835,terrain(-835,z),z);
    surface(52);
    for(const u of [-2,0,2]) block(u,-.1,0,.22,.33,d,oak);
    for(let i=0;i<n;i++) {
      const h=.23+.156*i;
      for(let j=-1;j<=1;j++)
        block(.074*Math.sin(i+j),h,j*d/3,w,.116,d/3-.04,tint(ash,.81+.041*((i+j+2)%6)));
      if(i<n-1) for(const u of [-2,0,2]) block(u,h+.116,0,.07,.04,d,oak);
    }
    surface(0);
  }
}

function meadow(rand) {
  for(const [i,[x,z]] of racks.entries()) {
    const y=terrain(x,z),a=rand()*TAU,h=2.3+rand()*.45;
    ring(x,y-.29,z,.081,h+.29,.049,oak,6);
    for(let k=0;k<3;k++)
      box(x,y+.54+.63*k,z,1.87-.22*k,.085,.085,ash,a+k*1.48);
    if(i===1 || i===6) continue;
    const c=tint(0xb19a57,.91+rand()*.18);
    const b=i===3?1:2;
    for(let k=0;k<=b;k++) {
      const r=1.07-.155*k,t=y+.38+.6*k;
      ring(x,t,z,r,.56,k===b?.16:r*.65,tint(c,1+.035*k),10,.95,false);
      ring(x,t-.07,z,.45,.07,r,tint(c,.72),10,.95,false);
    }
    register([x,y+1,z],2,()=>{
      for(let j=0;j<38;j++) {
        const k=j%(b+1),r=1.07-.155*k,t=y+.4+.6*k;
        const pt=(a,r,h)=>[x+Math.cos(a)*r,t+h,z+Math.sin(a)*r*.95];
        const u=j*2.397;
        quad(pt(u,r,-.14),pt(u+.026,r+.03,-.06),pt(u+.07,r*.91,.19),pt(u+.04,r*.91,.17),tint(c,.78+.08*(j%5)));
      }
    });
  }
  // Rough ground between the wood stacks and the turn in the lane.
  for(let j=0;j<65;j++) {
    const x=-844+rand()*13,z=772+rand()*4;
    sward(x,terrain(x,z),z,.25+rand()*.26);
    if(j%4===0) flowers(x,terrain(x,z),z,.29+rand()*.21,0);
  }
  // Short banks of rough grass follow the outside of the rails.
  for(const line of edges) for(let i=1;i<line.length;i++) {
    const [x,z]=line[i-1],[u,v]=line[i],d=Math.hypot(u-x,v-z);
    for(let j=0;j<d;j+=.58) {
      const offset=.46+rand()*1.32;
      const X=x+((u-x)*j-(v-z)*offset)/d,Z=z+((v-z)*j+(u-x)*offset)/d;
      const y=terrain(X,Z);
      sward(X,y,Z,.24+rand()*.34);
      if(rand()<.16) bush(X,y,Z,.56+rand()*.77);
      else if(rand()<.33) flowers(X,y,Z,.28+rand()*.18,j%2<1?0:2);
    }
  }
}
export function build() {
  upperDetails();
  cartShed();
  seasoning();
  meadow(randomStream(8316));
}

function upperDetails(){
  const lime=0xe2d5b9,stone=0x988d79;
  const local=([x,z],a=0)=>frame(x,terrain(x,z),z,a);
  {
    const {block}=local(wayside,.44);
    block(0,-.28,0,.86,1.04,.86,stone);
    block(0,.76,0,.52,.48,.52,lime);
    block(0,1.23,0,.15,2.75,.15,oak);
    block(0,3.17,0,1.65,.15,.14,oak);
    block(0,2.1,.086,.39,.32,.04,0xb99963);
  }
  {
    const {block,roof,p}=local(shrine,-.8);
    surface(51);
    block(0,-.44,0,2.4,.73,2.1,stone);
    block(0,.29,0,1.77,2.74,1.45,lime);
    block(0,2.94,0,2.03,.2,1.78,0xc9b99e);
    roof(0,3.22,0,2.37,2.14,1.25,.36,.26,0x52756a);
    block(0,4.43,0,.066,.84,.066,iron);
    block(0,4.95,0,.48,.065,.066,iron);
    block(0,1.04,.73,1,1.58,.06,0x514338);
    block(0,.94,.83,1.42,.12,.47,stone);
    surface(0);
    ring(...p(0,1.12,.87),.32,.93,.12,0x6587a0,8);
    ring(...p(0,2.04,.87),.13,.24,.105,0xcba377,7);
    ring(...p(0,2.24,.87),.16,.12,.044,lime,7);
    register(p(0,1.7,.85),2,()=>{
      for(const s of [-1,1]){
        block(.47*s,1.08,.96,.065,.25,.065,0xe5cd91);
        block(.34*s,1.02,.98,.023,1.65,.025,iron);
      }
    });
  }
  {
    const {block,roof,p}=local(pump);
    ring(...p(0,-.34,0),1,1.14,.97,stone,12);
    ring(...p(0,.81,0),.85,.03,.85,0x36342c,12);
    for(const s of [-1,1])block(s*.89,0,0,.14,2.31,.17,oak);
    block(0,1.53,0,2.34,.16,.17,ash);
    block(1.12,1.22,0,.07,.42,.08,iron);
    block(.24,.84,0,.032,.72,.032,oak);
    roof(0,2.44,0,2.67,2.31,.84,2.29,.08,0x6e5544);
  }
  for(const site of apiary){
    const {block,p}=local(site);
    block(0,-.22,0,.7,.56,.65,oak);
    ring(...p(0,.34,0),.47,.68,.27,0xb99147,8);
    ring(...p(0,1.02,0),.27,.14,.04,0x996c38,8);
    block(0,.38,.45,.14,.07,.045,0x332313);
  }
  const {block}=local(muck);
  for(const s of [-1,1]){
    block(s*3.4,-.62,0,.19,1.3,5,stone);
    block(0,-.62,s*2.4,6.8,1.3,.2,stone);
  }
  for(let j=-2;j<=2;j++)block(j*1.29,-.38,0,1.31,1.25+.27*Math.cos(j),4.51,0x5d4930);
  // Stone-lined collecting channel, detached from the manure pit.
  for(let i=-49;i<49;i+=2){
    const y=terrain(-838,716+i);
    box(-838,y-.18,717+i,1.15,.22,2.02,0x706853);
    for(const s of [-1,1])box(-838+s*.68,y-.07,717+i,.24,.21,2.02,stone);
  }
  surface(0);
}
