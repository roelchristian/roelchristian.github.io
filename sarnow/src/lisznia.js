import {timberGate} from './timberGate.js';
import {timberStacks} from './timberStacks.js';
import {millShell} from './timberMill.js';
import {millWorks} from './millWorks.js';
import {twigSpray,tri,box,ring,hip,quad,surface,randomStream,tint,treeWind,leafQuad} from './mesh.js';
import {estateTree} from './estateTrees.js';
import {terrain} from './estate.js';
import {roadX} from './regionPlan.js';
import {keeperFit,villageWell,villagePlots,firstLane,firstHolding,premises,gravesEast,sideRoads,telegraph,avenue,yards,greenTrees,derricks,kopaniaRails} from './liszniaPlan.js';
import {panel,chandelier} from './fittings.js';
import {inscription} from './lettering.js';
import {strap} from './carriageView.js';

const timber=0x755034,oak=0x503929,cream=0xe4d6b7,iron=0x363536,slate=0x475759,brick=0x904e37;
const signs=[-1,1];
function cupola(x,y,z,r){
  surface(30);
  ring(x,y,z,r,2*r,r,cream,8);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    box(x+r*.93*Math.cos(a),y+r*.68,z+r*.93*Math.sin(a),.36*r,r,.36*r,iron);
  }
  surface(18);
  for(const [base,a,h,b] of [[2,1.18,.24,1.06],[2.24,1.06,.69,1.28],[2.93,1.28,.56,1.05],[3.49,1.05,.85,.23],[4.34,.23,.52,.05]])
    ring(x,y+r*base,z,r*a,h*r,b*r,slate,16);
  box(x,y+4.7*r,z,.07,1.22*r,.07,0xbd9347);
  box(x,y+5.5*r,z,r*.76,.076,.07,0xbd9347);
}
function room(site,y){
  const {kind,x,z,w,d,h,at,depth,span,walls,door,face}=site;
  const church=kind==='church',forge=kind==='forge',front=-depth/2;
  const p=(u,t,v)=>{const [a,b]=at(u,v);return [a,y+t,b]};
  const block=(u,t,v,a,b,c,col)=>box(...p(u,t,v),church?c:a,b,church?a:c,col);
  const f={block,p};
  surface(61);
  block(0,-.24,0,depth,.29,span,timber);
  block(0,h-.16,0,depth,.17,span,oak);
  surface(forge?25:30);
  for(const [u,v,a,b] of walls)block(u,-.3,v,a,h+.3,b,forge?timber:cream);
  block(front,2.83,0,.29,h-2.83,door,cream);
  surface(25);
  for(const s of signs){
    block(front,.02,s*(door/2+.07),.49,2.86,.16,oak);
    for(let i=-1;i<=1;i++){
      const u=i*depth*.31,v=s*(span/2+.16);
      for(const side of [-1,1]){
        block(u,1.06,v+side*.03,1.42,church?3.8:1.55,.065,0x46606a);
        block(u,1.06,v+side*.08,.095,church?3.8:1.55,.07,cream);
        block(u,1.83,v+side*.08,1.5,.08,.07,cream);
      }
      block(u,1,v,1.62,.1,.56,oak);
    }
    for(let i=1;i<=(church||forge?1:2);i++){
      const v=s*i*span*(church||forge?.31:.18);
      block(front-.16,1.02,v,.08,church?3:1.45,1.56,0x394f55);
      block(front-.21,1,v,.062,church?3:1.45,.08,cream);
      block(front-.21,1.75,v,.062,.095,1.6,cream);
      block(front-.23,.93,v,.32,.12,1.78,oak);
    }
  }
  block(front,2.82,0,.49,.2,door+.5,oak);
  for(let i=-2;i<=2;i++) block(i*depth*.19,h-.4,0,.19,.24,span,oak);
  surface(42);
  hip(x,y+h,z,w+1.5,d+1.5,church?3.4:3.96,.24,d-5,church?slate:kind==='post'?brick:oak);
  if(church){
    surface(16);
    for(const s of signs){
      block(0,0,s*5,d,.54,.42,0x968976);
      block(front,0,s*3.15,.48,.54,3.69,0x968976);
      for(const u of [-9.8,-3.1,3.1,9.8]){
        block(u,.5,s*5,.51,h-.51,.53,0xd1c09e);
        block(u,h-.63,s*5,.72,.29,.73,cream);
      }
      block(front,.5,s*4.72,.61,h-.5,.48,cream);
      block(front,.5,s*1.84,.7,h-.5,.42,cream);
      // The piers fall between the lights. Return the lime-rendered
      // surrounds over semicircular heads, with a projecting key.
      function arch(at,r){
        const pt=(j,R)=>at(R*Math.cos(j*Math.PI/10),R*Math.sin(j*Math.PI/10));
        for(let j=0;j<10;j++){
          tri(at(0,0),pt(j,r),pt(j+1,r),0x394f55);
          quad(pt(j,r),pt(j,r+.19),pt(j+1,r+.19),pt(j+1,r),j===4||j===5?cream:0xcbb795);
        }
      }
      arch((a,t)=>p(front-.21,4.02+t,s*3.1+a),.78);
      for(const k of signs)block(front-.19,1,s*3.1+k*.87,.14,3.02,.18,0xcbb795);
      for(const u of [-6.2,0,6.2]){
        arch((a,t)=>p(u+a,4.86+t,s*5.205),.71);
        for(const k of signs)block(u+k*.8,1.06,s*5.19,.18,3.8,.14,0xcbb795);
        block(u,3.68,s*5.24,1.42,.07,.08,cream);
      }
    }
    block(0,h-.31,0,d+.91,.31,w+.9,0xcfbf9e);
    block(front-.28,2.93,0,.68,.23,3.47,oak);
    panel(f,front-.41,3.63,0,1.73,2.09,1);
    surface(18);
    hip(...p(front-.75,3.12,0),3.94,2.16,.59,.11,1.81,slate);
    cupola(x,y+8,z,2.36);
    for(const s of signs){
      cupola(x,y+8,z+7*s,1.25);
      block(0,.07,4.56*s,9,.51,.59,timber);
      block(0,.58,4.78*s,9,.75,.11,oak);
    }
    surface(25);
    block(6.11,0,0,.31,4.53,9.88,0x623624);
    for(let i=-3;i<=3;i++){
      panel(f,5.82,1.04,i*1.34,1.01,1.96,i+3);
      panel(f,5.82,3.44,i*1.34,.91,.76,(i+10)%12);
      block(5.79,.2,i*1.34,.09,.62,1,0x987541);
    }
    block(5.9,4.5,0,.18,1.34,.14,0xc49c50);
    block(5.9,5.37,0,.18,.14,.95,0xc49c50);
    chandelier(f,-1,h-.16,3.45,1,10);
    return;
  }
  surface(16);
  block(depth/2-1,.1,0,1.13,h+5,1.42,brick);
  block(depth/2-1,h+5,0,1.39,.26,1.68,oak);
  surface(25);
  const label=forge?'KUŹNIA':kind==='post'?'ZAJAZD':'KARCZMA';
  block(front-.24,3.06,0,.18,.61,4.1,oak);
  inscription(label,(u,v)=>p(front-.34,3.16+v*.042,-face*u*.054),cream,9*label.length-3,true);
  if(forge){
    surface(16);
    block(3,.06,0,2.4,.92,3.5,0x605347);
    hip(...p(3,2.19,0),2.65,3.63,1.56,1.21,1.52,iron);
    for(let j=0;j<13;j++) ring(...p(2.48+.18*(j%4),.95,Math.sin(j)*.54),.16,.14,.09,j%3?0xc85522:iron,6);
    ring(...p(0,0,2),.42,.67,.37,oak,9);
    surface(18);
    block(0,.66,2,.67,.27,.33,iron);
    block(0,.93,2,1.18,.1,.39,iron);
    // Horn of the anvil, hearth tongs and the smith’s rack of hammers.
    for(const s of signs)tri(p(-.58,.79,2+s*.14),p(-.58,1.03,2+s*.14),p(-.99,.96,2),iron);
    block(4.76,1.83,-2.88,.23,.14,1.94,oak);
    for(let j=0;j<4;j++){
      const v=-3.58+j*.43;
      block(4.6,1.42-j*.081,v,.06,.59+j*.081,.067,timber);
      block(4.6,1.97,v,.31,.11+j*.013,.12,iron);
    }
    for(const s of signs)strap(p(1.95,1.04,s*.17),p(2.89,1.13,-s*.086),.037,iron);
    for(let j=0;j<5;j++)strap(p(3,0,3+j*.31),p(4.8,2.22,3+j*.31),.074,iron);
    return;
  }
  // Sheltered entrance and a continuous sill facing the road.
  for(const s of signs){
    block(front,0,s*(span+door)/4,.42,.49,(span-door)/2,0x968472);
    block(front-.23,.5,s*(span/2-.17),.22,h-.5,.4,cream);
    block(front-2.21,0,s*2.04,.2,3.06,.2,timber);
    block(front-2.21,0,s*2.04,.36,.42,.36,0x99876c);
    strap(p(front-2.21,2.04,s*2.04),p(front-2.21,2.76,s*1.31),.15,oak);
    strap(p(front-2.21,2.04,s*2.04),p(front-1.37,2.99,s*2.04),.15,oak);
    for(const v of [.18*span,.36*span])for(const k of signs)
      block(front-.2,1,s*v+k*.97,.13,1.5,.34,0x495544);
  }
  block(front-1.15,2.92,0,2.69,.13,4.91,oak);
  block(front-2.21,2.68,0,.25,.27,4.61,timber);
  for(const s of signs)for(const v of [-4,4]){
    const u=s*2.14;
    block(u,.83,v,3.26,.1,1.06,timber);
    for(const t of signs){
      block(u,.48,v+t*.99,3.2,.09,.42,oak);
      for(const k of signs){
        block(u+k*1.29,0,v+t*.99,.24,.49,.35,oak);
        block(u+k*1.32,0,v+t*.39,.11,.84,.11,oak);
      }
      ring(...p(u+t,.93,v),.2,.04,.215,cream,9);
      ring(...p(u+t*.61,.93,v+.19),.078,.17,.09,brick,8);
    }
  }
  const rear=depth/2;
  block(rear-1.96,.03,0,.71,1.08,8,oak);
  block(rear-1.96,1.1,0,.85,.1,8.2,timber);
  for(const t of [1.41,2.08,2.75]){
    block(rear-.45,t,0,.65,.09,7.6,timber);
    for(let j=-9;j<=9;j++)if(Math.abs(j)>2){
      ring(...p(rear-.48,t+.09,j*.39),.092,.26,.078,j%2?0x324b34:0x74412d,6);
      ring(...p(rear-.48,t+.35,j*.39),.04,.12,.036,0x384237,6);
    }
  }
}
// One shared schoolroom. The two banks of forms leave a cross aisle
// at the entrance and an uninterrupted passage to the board.
function school({x,z,w,d,h,walls,door},y){
  const pt=(u,t,v)=>[x+u,y+t,z+v];
  const block=(u,t,v,a,b,c,col)=>box(...pt(u,t,v),a,b,c,col);
  const front=-w/2;
  surface(16);
  block(0,-1.5,0,w,1.49,d,0x867563);
  surface(61);
  block(0,-.05,0,w,.1,d,0xa57c52);
  block(0,h-.15,0,w,.15,d,0xceaf83);
  surface(30);
  for(const [u,v,a,c] of walls){
    block(u,-.34,v,a,h+.34,c,0xe2d5b7);
    block(u,.03,v,a+.025,.81,c+.025,0x9a9b80);
    block(u,.82,v,a+.08,.07,c+.08,oak);
  }
  block(front,2.55,0,.29,h-2.55,door,cream);
  block(0,h-.32,0,w+.45,.18,d+.45,cream);
  surface(42);
  hip(x,y+h,z,w+1.18,d+1.23,3.48,.24,d-6,0x695c49);
  surface(16);
  block(3.91,h,-6.68,.69,1.89,.77,0x9e6149);
  block(3.91,h+1.83,-6.68,.89,.17,.97,brick);
  surface(25);
  for(let j=-3;j<=3;j++)block(0,h-.36,j*2.19,w,.22,.16,oak);
  for(const k of signs){
    block(front,.04,k*(door/2+.05),.45,2.53,.15,timber);
    for(const v of [-5.95,-3.84,-1.73,1.73,3.84,5.95]){
      const u=k*w/2;
      block(u,1,v,.33,1.93,1.34,0x526670);
      block(u,1,v,.38,1.93,.083,cream);
      block(u,2.22,v,.38,.08,1.38,cream);
      block(u,.9,v,.55,.12,1.62,oak);
      block(u,2.93,v,.47,.14,1.61,cream);
    }
  }
  // Worn stone sill across the head of the footpath.
  surface(16);
  block(front-.52,-.12,0,1.09,.18,door+.18,0xa99a85);
  surface(25);
  block(front,2.49,0,.46,.12,door+.38,oak);
  block(front-.21,2.59,0,.18,.59,2.43,0x39433e);
  inscription('SZKOŁA',(u,v)=>pt(front-.31,2.71+v*.032,u*.039),cream,51,true);

  // Two children to a form, with slates, wooden frames and inkwells.
  const rand=randomStream(18856332);
  for(const k of signs)for(const v of [-4,-2.35,2.1,3.75,5.4]){
    const u=k*2.15,c=tint(0x90633e,.81+rand()*.29);
    block(u,.77,v-.27,2.62,.075,.59,c);
    block(u,.47,v+.39,2.62,.068,.34,c);
    block(u,.19,v-.23,2.48,.08,.14,oak);
    for(const a of signs){
      block(u+a*1.14,.05,v-.27,.083,.73,.51,timber);
      block(u+a*1.14,.05,v+.39,.083,.43,.29,timber);
      block(u+a*.64,.845,v-.48,.085,.018,.084,iron);
      if(rand()<.65){
        const l=u+a*(.46+rand()*.43);
        block(l,.845,v-.19,.36,.021,.245,0xc29056);
        block(l,.866,v-.19,.321,.006,.21,0x353935);
      }
    }
  }
  // Teacher's books and a raised chalk lip under the blackboard.
  block(-2.2,.89,-6.3,2.15,.09,.94,oak);
  for(const a of signs)block(-2.2+a*.92,.05,-6.3,.12,.84,.81,timber);
  for(const [i,c] of [0x704434,0x465544,0x442e25].entries()){
    block(-2.84+i*.025,.98+i*.065,-6.38,.46,.065,.31,c);
    block(-2.84+i*.025,.99+i*.065,-6.23,.43,.043,.019,cream);
  }
  block(0,.99,-7.76,3.97,1.47,.15,oak);
  block(0,1.07,-7.67,3.8,1.31,.05,0x333a35);
  block(0,.97,-7.6,3.96,.07,.28,timber);
  block(.86,1.04,-7.53,.13,.024,.022,cream);
  inscription('A B C',(u,t)=>pt(u*.031-.94,1.79+t*.034,-7.636),0xe5dfcf,41,true);
  inscription('3 · 4',(u,t)=>pt(u*.031+.93,1.79+t*.034,-7.636),0xe5dfcf,41,true);
  block(0,2.57,-7.76,.075,.61,.082,oak);
  block(0,2.96,-7.76,.41,.07,.082,oak);
  block(2.3,.05,7.42,2.44,2.19,.72,oak);
  for(const a of signs){
    block(2.3+a*.59,.24,7.04,1.13,1.89,.065,timber);
    block(2.3+a*.11,1.11,6.99,.065,.08,.06,0xb28c52);
    for(const t of [.33,1.16])block(2.3+a*.59,t,6.99,.94,.72,.05,0x65452d);
  }
  // Glazed earthenware stove with a dark iron fire door and flue.
  surface(16);
  block(3.91,.05,-6.68,1.24,.24,1.24,0x746956);
  for(let j=0;j<7;j++)block(3.91,.29+j*.27,-6.68,1.03,.262,1.03,j%2?0x536249:0x56664e);
  block(3.91,2.18,-6.68,1.16,.13,1.16,0x3f4c36);
  surface(18);
  block(3.91,.44,-6.14,.53,.45,.07,iron);
  block(4.09,.64,-6.08,.17,.05,.08,oak);
  ring(...pt(3.91,2.31,-6.68),.13,h-2.31,.13,iron,8);
}
const village=z=>z<-5700&&z>-7140;
const streetSide=b=>b.frontSign??((b.x===708&&b.z===-5511)||b.x>roadX(b.z)?-1:1);
function bays(b){
  if(b.kind!=='cottage'||!village(b.z))return [-.374,-.21,.21,.374];
  const k=Math.floor(b.x)%2?1:-1;
  return b.d<12.6?[-.28,.28]:[-k*.31,k*.17,k*.364];
}
function house(b,rng){
  const {kind,x,z,w,d,h,face}=b,y=terrain(x,z);
  if(kind==='sawmill'){rng();rng();return;} // retain the seeded colours of the next holding
  if(kind==='keeper')return roadHouse(b,y);
  if(kind==='school')return school(b,y);
  if(face)return room(b,y);
  const shop=kind==='shop',home=kind==='cottage',wood=!shop&&!home;
  surface(16);
  box(x,y-2,z,w,2.3,d,0x837563);
  const logWall=b.washed===false;
  surface(wood||logWall?25:30);
  box(x,y+.29,z,w,h-.29,d,tint(logWall?0x946d49:wood?timber:shop?0xd1ae86:cream,.83+rng()*.19));
  surface(42);
  const local=village(z),thatch=local&&home,roof=tint(home?0xa78852:shop?brick:oak,.74+rng()*.37);
  const rise=thatch?2.89+.115*(w-6)+.42*Math.abs(Math.sin(z)):3.3;
  hip(x,y+h,z,w+1.37,d+1.44,rise,w>d?w-4:.19,w>d?.19:d-(shop?1:4),roof);
  if(thatch){
    hip(x,y+h-.21,z,w+1.29,d+1.36,.21,w+1.37,d+1.44,tint(roof,.64));
    hip(x,y+h+rise-.13,z,.76,d-3.51,.28,.18,d-4,tint(roof,.86));
  }
  if(kind==='belfry'){
    for(const s of signs)for(const v of signs){
      box(x+s*w/2,y+3,z+v,.1,2.39,1.42,iron);
      box(x+v,y+3,z+s*d/2,1.42,2.39,.1,iron);
    }
    cupola(x,y+h+2,z,1);return;
  }
  const s=streetSide(b),a=x+s*w/2;
  surface(25);
  box(a,y+.14,z,.18,wood?h-.1:2.36,wood?4:1.36,0x392b24);
  if(!wood){
    for(const t of bays(b)){
      box(a,y+1,z+t*d,.14,shop?2.31:1.26,shop?1.63:1.14,0x394b52);
      box(a+s*.077,y+.91,z+t*d,.17,.12,shop?1.86:1.36,oak);
    }
    if(shop)box(a,y+2.74,z,.29,.62,5,0x513128);
    surface(16);
    box(x+.4,y+h+1,z-2,.65,3.26,.75,brick);
    if(local){
      box(x+.4,y+h+4.16,z-2,.79,.16,.89,0x663d2d);
      surface(25);
      for(const k of signs){
        const end=z+k*(d/2+.05);
        box(x,y+1,end,1.19,1.26,.13,0x40535a);
        box(x,y+.91,end,1.39,.12,.31,oak);
      }
    }
  }
  if(kind==='mill'){
    surface(16);
    ring(x+4,y,z+13,1.72,29,.95,brick,10);
    ring(x+4,y+28,z+13,1.14,.8,1.14,oak,10);
    for(let i=-4;i<=4;i++)box(a,y+3.51,z+i*3.8,.13,2,2,0x3f4948);
  }
}
function timberYard(detail=false){
  const [x,z]=yards[1],y=terrain(x+27,z);
  const rng=randomStream(18858970);
  if(!detail){
    surface(5);
    // The central road continues between skids laid on compacted chips and earth.
    for(const s of signs)for(let i=-15;i<18;i+=3){
      const edge=21+rng();
      quad([x+i,y+.029,z+2.47*s],[x+i+3,y+.029,z+2.47*s],
        [x+i+3,y+.029,z+s*edge],[x+i,y+.029,z+s*edge],tint(0x988060,.96+rng()*.08));
    }
  }
  surface(5);
  const p=(a,b,h)=>[x+a,terrain(x+a,z+b)+h,z+b];
  for(const s of signs){
    if(!detail)for(let i=-37;i<17;i+=2){
      const t=u=>s*.79+.09*Math.sin(u*.25);
      quad(p(i,t(i),.064),p(i+2,t(i+2),.064),p(i+2,t(i+2)+.14,.064),p(i,t(i)+.14,.064),0x907654);
    }
    if(detail)for(let i=0;i<450;i++){
      const a=-14+rng()*31,b=s*(2.28+rng()**2*17);
      tri(p(a,b,.058),p(a+rng()*.26,b+rng()*.13,.061),p(a-.03,b+.066,.06),tint(0xbc905d,.62+rng()*.79));
    }
  }
  timberGate(x,z,detail);
  timberStacks(x,z,detail);
  millShell(x+27,y,z,detail);
  millWorks(x+27,y,z,detail);
  surface(0);
}
function industry(rng){
  timberYard();
  for(const [x,z] of yards){
    if(z===-8970){for(let j=0;j<84;j++)rng();continue;}
    surface(61);
    for(let k=0;k<6;k++){
      const a=x-9+k%3*8,b=z+(k<3?13:-13),y=terrain(a,b);
      for(let j=0;j<7;j++)box(a,y-.49+j*.45,b,5,.4,15.8-rng(),tint(0xb48452,.73+rng()*.51));
    }
  }
  // End grain, bark and retaining pegs distinguish the topmost
  // unsawn trunks from the ranks of square-sawn material below.
  surface(25);
  for(const [x,z] of yards){
    if(z===-8970)continue;
    for(const side of signs){
      const u=x-9,v=z+side*13,h=terrain(u,v)+2.9;
      for(let j=-3;j<=3;j++){
        const a=u+j*.61,l=7.1+.6*Math.sin(a);
        strap([a,h,v-l],[a,h,v+l],.39,oak);
        for(const t of signs)box(a,h-.16,v+t*l,.32,.32,.03,0xc5a06c);
      }
      for(const k of signs)for(const t of signs)box(u+k*2.45,h-3.4,v+t*5,.22,3.8,.24,timber);
    }
  }
  // Timber derricks on the south side, beyond the inhabited frontage.
  for(const [x,z] of derricks){
    const y=terrain(x,z);
    surface(25);
    const point=(s,t,j)=>[x+s*(4-.44*j),y-2+j*4,z+t*(4-.44*j)];
    for(const s of signs)for(const t of signs){
      strap(point(s,t,0),point(s,t,8),.32,oak);
      for(let j=0;j<8;j++){
        strap(point(s,t,j),point(-t,s,j),.21,timber);
        strap(point(s,t,j),point(-t,s,j+1),.14,oak);
      }
    }
    box(x,y+30,z,2.44,1.33,2.44,oak);
  }
}
export function buildLisznia(){
  kitchenGardens();
  const rng=randomStream(189591);
  surface(5);
  for(const [index,[line,width]] of sideRoads.entries()){
    const lane=index>=firstLane && width>=2.5;
    // Share a transverse section at every bend so the wheel marks turn
    // with the lane without leaving a triangular hole at the outer edge.
    const normals=line.slice(1).map(([x,z],i)=>{
      const dx=x-line[i][0],dz=z-line[i][1],l=Math.hypot(dx,dz);
      return [dz/l,-dx/l];
    });
    function join(i,n){
      const a=normals[i-1],b=normals[i];
      if(!lane||!a||!b)return n;
      const d=Math.max(.72,1+a[0]*b[0]+a[1]*b[1]);
      return [(a[0]+b[0])/d,(a[1]+b[1])/d];
    }
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[a,b]=line[i],dx=a-x,dz=b-z,n=Math.ceil(Math.hypot(dx,dz)/3);
      const start=join(i-1,normals[i-1]),end=join(i,normals[i-1]);
      function section(t){
        const nx=start[0]*(1-t)+end[0]*t,nz=start[1]*(1-t)+end[1]*t;
        const wear=.045*Math.sin((x+dx*t)*.38+(z+dz*t)*.27);
        return (lane?[-width/2,-.85+wear,-.57+wear,.57+wear,.85+wear,width/2]:[-width/2,width/2]).map(s=>{
          const u=x+dx*t+s*nx,v=z+dz*t+s*nz;
          return [u,terrain(u,v)+(width<2?.06:.045),v];
        });
      }
      let row=section(0);
      for(let j=1;j<=n;j++){
        const next=section(j/n);
        for(let k=1;k<row.length;k++){
          const colour=lane?(k===3?0x988957:k%2?0xa89570:0x89704f):width<2?0x978460:0xb8a17c;
          quad(row[k-1],row[k],next[k],next[k-1],colour);
        }
        row=next;
      }
    }
  }
  const rural=randomStream(18950714);
  premises.forEach((b,i)=>house(b,i<firstHolding?rng:rural));
  drawVillageWell();
  for(const [x,z] of gravesEast){
    const y=terrain(x,z),h=.8+rng()*.83,c=rng()<.29?0xb8b29d:oak;
    surface(16);
    box(x,y-.07,z,.84,.23,1.89,0x797251);
    const stone=c!==oak;
    if(stone){
      box(x,y+.12,z-.71,.64,.23,.42,0x887d6b);
      box(x,y+.35,z-.71,.47,.32,.31,0xa0927c);
    }
    box(x,y,z-.71,.12,h,.12,c);
    box(x,y+h*.68,z-.71,.76,.095,.12,c);
    if(!stone && Math.floor(x*5+z*7)%3!==0){
      box(x,y+h*.86,z-.71,.36,.065,.09,timber);
      strap([x-.22,y+h*.37,z-.71],[x+.22,y+h*.29,z-.71],.063,timber);
    }
  }
  for(const [x,z,h] of greenTrees)estateTree(x,terrain(x,z),z,h,h*.025,'lime');
  industry(rng);
  // Split rails on buried posts. A long gap at the lane lets a loaded
  // wagon turn without crossing the orchard or the corner of the stable.
  surface(25);
  for(const [x,z,w,d] of kopaniaRails){
    const n=Math.ceil(Math.max(w,d)/3);
    let prev;
    for(let i=0;i<=n;i++){
      const t=i/n-.5,u=x+(w>d?w*t:0),v=z+(d>w?d*t:0),y=terrain(u,v);
      box(u,y-.29,v,.17,1.52,.17,oak);
      if(prev)for(const h of [.49,1.02])strap([u,y+h,v],[prev[0],prev[1]+h,prev[2]],.11,timber);
      prev=[u,y,v];
    }
  }
  let last;
  for(const [x,z] of telegraph){
    const y=terrain(x,z);
    surface(25);
    // Twin telegraph circuits carried on iron side brackets. Insulator
    // size from the Austrian porcelain bell MSPT 3.0.4980 (1862).
    ring(x,y-1.3,z,.125,9.23,.068,oak,7);
    surface(18);
    for(const s of signs){
      const u=x+s*.32;
      box(x+s*.17,y+7.51,z,.33,.026,.027,iron);
      box(u,y+7.51,z,.026,.14,.026,iron);
      ring(u,y+7.64,z,.047,.109,.031,0xe9e6d9,6);
      if(!last)continue;
      const [a,h,b]=last;
      // Tie at the outer shoulder. Render 4 mm iron at twice its width
      // so the open wires remain legible at walking distance.
      const wire=t=>[a+s*.353+(x-a)*t,h+7.73+(y-h)*t-2.9*t*(1-t),b+(z-b)*t];
      for(let k=0;k<6;k++)strap(wire(k/6),wire((k+1)/6),.008,iron);
    }
    last=[x,y,z];
  }
  for(const [x,z,h,kind] of avenue){
    if(kind==='apple'||kind==='pear'){
      estateTree(x,terrain(x,z),z,h,h*.024,kind);
      continue;
    }
    const y=terrain(x,z),willow=kind==='willow' ,r=h*(willow?.38:.32);
    treeWind(kind,y,h,()=>{
      surface(39);
      ring(x,y-.5,z,h*.023,h*.86,.039,oak,6);
      for(let i=0;i<6;i++){
        const a=i*2.4,dx=Math.cos(a)*r,dz=Math.sin(a)*r;
        const u=x+.45*dx,v=z+.45*dz,top=y+h*(.82+.21*rng()),low=y+h*(willow?.16:.37);
        const tip=[u,top-.16*h,v],angle=a+.42*Math.sin(x+3*i);
        const elbow=[x+r*.31*Math.cos(angle),y+h*(.44+.035*i),z+r*.31*Math.sin(angle)];
        const base=[x,y+h*(.25+.047*i),z];
        const du=.012*h*Math.sin(angle),dv=-.012*h*Math.cos(angle);
        for(const [dx,dz] of [[du,dv],[dv,-du]])
          tri([x+dx,base[1],z+dz],[x-dx,base[1],z-dz],elbow,oak);
        tri([elbow[0]-du,elbow[1],elbow[2]-dv],[elbow[0]+du,elbow[1],elbow[2]+dv],tip,oak);
        const side=[u+.43*dz,tip[1]-h*(willow?.16:.063),v-.43*dx];
        tri(elbow,[elbow[0]+dv,elbow[1],elbow[2]-du],side,oak);
        const outer=[u+.38*dx-.31*dz,tip[1]-h*(willow?.12:.034),v+.38*dz+.31*dx];
        const joint=elbow.map((n,j)=>n+.46*(tip[j]-n));
        tri([joint[0]+dv,joint[1],joint[2]-du],[joint[0]-dv,joint[1],joint[2]+du],outer,oak);
        twigSpray(kind,outer,a+.72,h*(willow?.34:.123),h*.0035,oak);
        twigSpray(kind,tip,a,h*(willow?.32:.135),h*.0036,oak,i%3===0);
        twigSpray(kind,side,a-1.29,h*(willow?.28:.105),h*.003,oak);
        leafQuad([u-dz,low,v+dx],[u+dz,low,v-dx],[u+dz,top,v-dx],[u-dz,top,v+dx],
          tint(willow?0x83925a:0x627c39,.79+.41*rng()),willow?2:0,72,i%2);
      }
    });
  }
  surface(0);
}

// Near details share the grass cache. Nothing here changes a footprint.
export function liszniaDetail(i){
  if(i===Math.floor(5180/96)){
    const b=premises.find(p=>p.kind==='keeper');
    roadHouse(b,terrain(b.x,b.z),true);
  }
  if(i===Math.floor(8970/96))timberYard(true);
  if(i===Math.floor(5500/96)){
    // Timber door braces, iron straps and loft vents, all within
    // existing footprints. Basic already contains every farm building.
    surface(25);
    for(const [x,z] of [[702.39,-5511],[698.39,-5525],[676.11,-5474]]){
      for(const s of signs){
        strap([x,-26.4,z+s*.08],[x,-23.96,z+s*1.8],.13,timber);
        for(const y of [-26.1,-24.27])box(x,y,z+s*1.52,.09,.09,.84,iron);
      }
      box(x,-23.85,z,.12,.4,.85,oak);
    }
  }
  for(const b of premises){
    const {x,z,w,d,h,kind}=b;
    if(Math.floor(-z/96)!==i)continue;
    const barn=kind==='barn'&&village(z),shop=kind==='shop';
    if(!barn&&!shop&&kind!=='cottage')continue;
    const s=streetSide(b),y=terrain(x,z),a=x+s*(w/2+.12);
    surface(25);
    if(b.washed===false){
      // The unplastered houses show projecting log ends at the corners.
      for(const side of signs)for(let j=0;j<9;j++){
        const v=z+side*d/2,t=y+.32+j*(h-.36)/9;
        box(x,t,v,w+.45,.16,.19,j%2?oak:timber);
      }
    }
    // Flush planking and diagonal ledges on the two leaves of the barn.
    if(barn){
      const pt=(u,v,t)=>[a+s*u,y+t,z+v];
      for(let j=-5;j<5;j++){
        const v=j*.4;
        quad(pt(0,v,.15),pt(0,v+.38,.15),pt(0,v+.38,h-.07),pt(0,v,h-.07),tint(timber,.7+.17*Math.sin(j+x)));
      }
      for(const k of signs){
        strap(pt(.02,k*1.86,.48),pt(.02,k*.1,h-.48),.12,timber);
        for(const t of [.43,h-.42])box(a+s*.03,y+t,z+k*1.02,.09,.12,1.93,timber);
      }
      continue;
    }
    const paint=village(z)?[0x3b5647,0x526365,0x79533a,0x5f6248][Math.floor(x)%4]:0x385746;
    for(const t of bays(b)){
      const v=z+t*d;
      box(a,y+1,v,.09,shop?2.31:1.26,.067,cream);
      box(a,y+1.69,v,.09,.068,shop?1.65:1.15,cream);
      if(!shop)for(const q of signs)box(a,y+1,v+q*.79,.09,1.28,.4,paint);
    }
    if(village(z)){
      for(const k of signs){
        box(x,y+1,z+k*(d/2+.13),.07,1.26,.08,cream);
        box(x,y+1.68,z+k*(d/2+.13),1.22,.06,.08,cream);
        box(a,y+.16,z+k*.72,.14,2.32,.11,timber);
      }
      box(a,y+2.43,z,.17,.11,1.68,oak);
      for(const t of [.49,2.09])box(a,y+t,z-.38,.09,.073,.61,iron);
      box(a,y+1.12,z+.49,.1,.16,.07,iron);
    }
    if(shop){
      const name=['SKLEP','TYTOŃ','PIEKARNIA','KRAWIEC'][Math.floor(-z)%4];
      inscription(name,(u,v)=>[a+s*.041,y+2.89+v*.036,z-s*u*.05],cream,9*name.length-3,true);
    }
  }
}

function kitchenGardens(){
  const rng=randomStream(188506);
  for(const {kind,x,z,w,d} of villagePlots){
    const y=terrain(x,z);
    if(kind==='bed'){
      surface(5);
      const at=(u,v,h)=>[x+u,terrain(x+u,z+v)+h,z+v];
      quad(at(-w/2,-d/2,.06),at(-w/2,d/2,.06),at(w/2,d/2,.06),at(w/2,-d/2,.06),0x765639);
      const n=Math.floor(w/.78),a=d/2-.18;
      for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5),crop=rng()<.32?0x8a6946:rng()<.5?0x637641:0x73814e;
        const h=crop===0x8a6946?.16:.22+.15*rng();
        for(const s of signs){
          const b=u+s*.29;
          quad(at(b,-s*a,.07),at(u,-s*a,h),at(u,s*a,h),at(b,s*a,.07),crop);
        }
      }
    }else if(kind==='rick'){
      // Hay built round a stake, with a dark undercut and a peaked cap.
      const top=2.7+.48*Math.sin(x);
      surface(25);
      box(x,y,z,.11,top+.59,.11,oak);
      surface(42);
      ring(x,y-.26,z,1.28,1.34,1.68,0x928048,9);
      ring(x,y+1.08,z,1.68,top-1.08,.21,0xb59a5b,9);
    }else if(kind==='rail'){
      surface(25);
      const a=z-d/2,b=z+d/2;
      for(const v of [a,b])box(x,terrain(x,v)-.18,v,w,1.17+rng()*.2,w,oak);
      for(const h of [.38,.82])strap([x,terrain(x,a)+h,a],[x,terrain(x,b)+h,b],.087,timber);
    }else{
      surface(25);
      const h=.6+.44*rng();
      box(x,y-.16,z,w,h+.16,d,oak);
      for(let i=-2;i<=2;i++){
        const u=x+i*.44,top=y+h-.1*Math.abs(i);
        for(const s of signs)box(u,top-.19,z+s*d/2,.36,.18,.055,tint(0xbc935c,.8+rng()*.32));
      }
      box(x,y+h,z,w+.16,.09,d+.23,timber);
    }
  }
}

// Shingled windlass well on the inn side of the road. The wooden trough
// sits beyond the winding post, leaving both long sides open to a horse.
function drawVillageWell(){
  const [x,z]=villageWell,y=terrain(x,z);
  surface(16);
  ring(x,y-.12,z,1.46,.17,1.39,0x978a70,12);
  ring(x,y+.05,z,.95,.68,.92,0x827566,12);
  ring(x,y+.72,z,1,.16,1,0xb3a48d,12);
  ring(x,y+.88,z,.71,.01,.71,0x282823,12);
  surface(25);
  for(const s of signs){
    box(x+s*1.04,y,z,.19,3.08,.2,oak);
    box(x+s*1.04,y+2.47,z,.18,.18,2.42,timber);
    for(const t of signs)strap([x+s*1.04,y+1.98,z],[x+s*1.04,y+2.55,z+t*.82],.1,oak);
    box(x+2.5,y+.13,z+s*.31,2.5,.49,.12,timber);
    box(x+2.5+s*1.18,y+.13,z,.14,.49,.53,oak);
    box(x+2.5+s*.77,y-.08,z,.21,.31,.82,oak);
  }
  box(x+2.5,y+.17,z,2.36,.13,.56,oak);
  surface(18);
  box(x+2.5,y+.47,z,2.22,.02,.5,0x4a5c54);
  surface(42);
  hip(x,y+2.64,z,3.02,2.68,.88,2.98,.07,0x594839);
  surface(25);
  box(x,y+3.46,z,3.1,.13,.16,oak);
  strap([x-1.35,y+1.69,z],[x+1.18,y+1.69,z],.21,timber);
  strap([x,y+.88,z],[x,y+1.69,z],.036,0xbaa178);
  for(let j=-3;j<=3;j++)box(x+j*.046,y+1.56,z,.034,.26,.26,0xad9166);
  surface(18);
  box(x-1.32,y+1.32,z,.073,.4,.07,iron);
  box(x-1.46,y+1.32,z,.32,.067,.067,iron);
  surface(25);
  ring(x+.46,y+.89,z+.62,.16,.38,.21,timber,9);
  for(const h of [.95,1.19])ring(x+.46,y+h,z+.62,h===.95?.18:.215,.035,h===.95?.18:.215,iron,9);
  ring(x+.46,y+1.27,z+.62,.18,.01,.18,0x392c23,9);
  surface(0);
}

// The dwelling and workroom share the short through passage. The smaller
// bench fittings and garden rows stream with the neighbouring 96 m strip.
function roadHouse(b,y,detail=false){
  const {x,z,h}=b;
  const p=(u,t,v)=>[x+u,y+t,z+v];
  const put=(u,t,v,w,H,d,c)=>box(...p(u,t,v),w,H,d,c);
  const pine=0xbb8856,green=0x43584a,stone=0x8f8679;
  if(!detail){
    surface(16);
    put(0,-.44,0,8.2,.46,12.2,stone);
    surface(30);
    for(const [u,v,w,d] of b.walls)put(u,-.12,v,w,h+.12,d,cream);
    put(-4,2.29,0,.3,h-2.29,b.door,cream);
    surface(25);
    put(0,.012,0,7.98,.028,11.98,pine);
    put(0,h-.1,0,8.5,.14,12.5,oak);
    for(const s of signs){
      put(-4,.02,s*.76,.41,2.29,.13,oak);
      for(const v of [-3.24,2.57]){
        for(const side of signs){
          const u=s*4+side*.16;
          put(u,1,v,.045,1.28,1.19,0x48616a);
          put(u+side*.03,1,v,.05,1.28,.06,cream);
          put(u+side*.03,1.75,v,.05,.065,1.18,cream);
        }
        put(s*4,.91,v,.58,.11,1.42,oak);
        for(const k of signs)put(s*4.19,1,v+k*.94,.09,1.29,.57,green);
      }
    }
    put(-4,2.28,0,.41,.14,1.66,oak);
    put(-4.18,2.5,0,.09,.45,2.37,green);
    inscription('DRÓŻNIK',(a,t)=>p(-4.236,2.58+t*.027,a*.034),cream,56,true);
    for(let v=-5;v<=5;v+=2)put(0,2.92,v,7.95,.21,.15,oak);
    surface(42);
    hip(x,y+h,z,9.14,13.13,2.98,.13,6.45,0x605144);
    surface(16);
    put(.93,3,-4.91,.62,2.95,.63,brick);
    put(.93,5.95,-4.91,.78,.15,.79,stone);
  }
  surface(25);
  for(const [kind,u,v,w,d] of keeperFit){
    const piece=(t,H,c)=>put(u,t,v,w,H,d,c);
    if(detail){
      if(kind==='desk'){
        put(u,.82,v,.61,.055,.42,green);
        put(u,.875,v,.58,.01,.39,cream);
        ring(...p(u+.67,.82,v),.066,.12,.05,iron,7);
      }else if(kind==='rack'){
        for(let j=-2;j<=2;j++){
          put(u+j*.48,.07,v,.053,1.62,.05,pine);
          put(u+j*.48,.07,v,.29,j%2?.36:.09,.1,iron);
        }
      }else if(kind==='bedsoil'){
        for(let j=-1;j<=1;j++)for(let k=-5;k<=5;k++)
          ring(...p(u+j*.77,.17,v+k*.57),.07,.23,.24,green,5);
      }else if(kind==='bed'){
        put(u,.66,v-.72,.96,.15,.59,cream);
        for(let j=0;j<3;j++)put(u,.66,v+.43+j*.11,1.42,.01,.046,brick);
      }
      continue;
    }
    if(kind==='partition')piece(.04,3,cream);
    else if(kind==='press'||kind==='rack'){
      piece(.04,1.95,oak);
      put(u,.11,v+(kind==='press'?-.25:.21),w-.14,1.78,.13,kind==='press'?green:timber);
    }else if(kind==='range'){
      piece(.04,1.43,0x78826a);
      put(u,1.47,v,.45,1.7,.48,cream);
      put(u,.31,v+.67,.62,.43,.07,iron);
    }else if(kind==='wood'||kind==='posts'){
      for(let j=0;j<4;j++)put(u,.04+j*.18,v,w-j*.24,.17,d-j*.072,j%2?pine:timber);
    }else if(kind==='bed'){
      piece(.04,.39,oak);piece(.43,.23,0x97866b);
    }else if(kind==='bedsoil'){
      piece(-.09,.27,0x67472d);
      for(const s of signs)put(u+s*w/2,0,v,.1,.24,d,oak);
    }else if(kind==='stone'||kind==='chips'){
      hip(x+u,y-.08,z+v,w,d,.94,1,.5,kind==='stone'?stone:0xb19f7c);
      for(const s of signs)put(u,0,v+s*d/2,w,.27,.1,timber);
    }else if(kind==='barrow'){
      put(u,.57,v,1.27,.36,.8,timber);
      for(const s of signs){
        put(u+.12,.49,v+s*.29,2.12,.09,.08,oak);
        put(u+.44,0,v+s*.29,.08,.51,.08,iron);
      }
      // Iron tyre about a wooden wheel in the vertical plane.
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6;
        put(u-.87+.28*Math.cos(a),.23+.28*Math.sin(a),v,.15,.15,.09,iron);
      }
      put(u-.87,.23,v,.55,.12,.12,oak);
    }else{
      const t=kind==='bench'?.43:.74;
      piece(t,.08,pine);
      for(const s of signs)put(u+s*(w/2-.13),.04,v,.1,t-.04,d-.1,timber);
    }
  }
}
