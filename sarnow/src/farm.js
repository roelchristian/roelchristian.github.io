import {folwarkPlans,farmGate} from './folwarkPlan.js';
import {barnRoof,shedBay,smithHood,storeFront,loadingGear,parkedCart,cooperStock} from './farmCraft.js';
import {gardenSurface} from './gardenYear.js';
import {yardShell} from './serviceLeaves.js';
import {flowers} from './botany.js';
import {stubble} from './harvestSeason.js';
import {grassWind,flowerWind} from './herbs.js';
import {hearth} from './hearths.js';
import {box,quad,tri,ring,hip,tint,surface,randomStream} from './mesh.js';
import {terrain,trees} from './estate.js';
import {frame} from './buildings.js';
import {hipCovers,yardLamp,gateIron,wheelwright,woodpile} from './yardDetails.js';
import {register} from './exteriorDetail.js';
import {cottageLine,cottages,ranges,dryingLines,stage,farmBeds,orchardRails,fruitRows,workLots} from './farmPlan.js';

const cream=0xe9d4ad,brick=0xb57355,wood=0x855e40,stone=0xae9d82;
const rnd=randomStream(1896);

// Each building has a level floor and a continuous footing below the
// lowest point on its perimeter. The outer yards can rise independently.
function floor(x,z,w,d) {
  let low=Infinity,high=-Infinity;
  for(let i=-2;i<=2;i++) for(let j=-2;j<=2;j++) {
    const y=terrain(x+w*i/4,z+d*j/4);
    low=Math.min(low,y);
    high=Math.max(high,y);
  }
  surface(13);
  box(x,low-.42,z,w+.108,high-low+.8,d+.108,stone);
  surface(0);
  return high;
}

function range([x,z,w,d,kind],id) {
  const W=Math.max(w,d),D=Math.min(w,d), angle=w>d?0:Math.PI/2;
  const y=floor(x,z,w,d),local=frame(x,y,z,angle),{block,roof,bay,p}=local;
  if(kind==='glass') {
    surface(37);
    block(0,-.2,0,W,.96,D,brick);
    surface(2);
    block(0,.76,0,W,1.2,D,0x71939a);
    hip(x,y+1.96,z,w,d,1.64,.08,d,0x8caeb2);
    surface(0);
    block(0,3.56,0,W+.3,.17,.19,cream);
    // Open ridge lights with slim stays along the forcing-house roof.
    for(const u of [-10.67,-5.33,5.33,10.67]) {
      const pt=(a,b,h=0)=>p(u+a,(b?3.49:3.65)+h,b?1.25:.055);
      surface(2);
      quad(pt(-1.235,0),pt(1.235,0),pt(1.235,1),pt(-1.235,1),0x7c9b9b);
      surface(0);
      for(const i of [-1,0,1]) {
        const a=i*1.226;
        quad(pt(a-.03,0,.014),pt(a+.03,0,.014),pt(a+.03,1,.014),pt(a-.03,1,.014),cream);
      }
      block(u,3.461,1.25,2.5,.058,.066,cream);
      block(u,3.11,1.21,.032,.365,.03,0x5f6359);
    }
    for(const side of [-1,1]) {
      block(0,1.94,side*D/2,W+.3,.13,.2,cream);
      for(let i=0;i<=24;i++) {
        const u=W*(i/24-.5);
        if(u!==0||side<0) block(u,.72,side*D/2,.09,1.27,.14,cream);
        const pt=(a,v)=>[x+side*v,y+3.67-1.64*v/(D/2),z+u+a];
        quad(pt(-.055,0),pt(.055,0),pt(.055,D/2),pt(-.055,D/2),cream);
      }
    }
    // Timber porch projects clear of the eaves over the potting aisle.
    block(0,0,D/2-.29,1.81,2.39,.82,0x70604b);
    roof(0,2.39,D/2-.19,2.07,1.39,.41,.12,1.39,0x575d58);
    bay(0,.04,D/2+.124,1.5,2.14,1,'door');
    for(const s of [-1,1]) {
      block(.368*s,1.06,D/2+.257,.58,.92,.026,cream);
      surface(2);
      block(.368*s,1.105,D/2+.279,.5,.83,.014,0x709196);
      surface(0);
      block(.368*s,1.507,D/2+.298,.5,.032,.023,cream);
    }
    return;
  }
  const home=kind==='cottage', laundry=kind==='laundry', forge=kind==='forge';
  const grain=kind==='granary', barn=kind==='barn', shed=kind==='shed';
  const h=home?3.35:grain?7.4:forge||barn?5.2:4.05;
  const rise=Math.min(5.2,D*.36);
  const domestic=home||laundry||['bailiff','dairy','mangle','saddler'].includes(kind);
  const cottageWash=[0xe9d6b0,0xe8dcc1,0xe3ceac,0xeadfc6];
  const wall=home?cottageWash[cottages.indexOf(z)]:kind==='dairy'?0xf0e7d1:kind==='cowhouse'?0xc79a78:domestic?cream:forge?brick:barn?wood:shed?0x816649:grain?0xdec69e:0xd4b18a;
  surface(barn||shed?25:forge?37:30);
  block(0,-.35,0,W,h+.35,D,tint(wall,.96+.055*Math.abs(Math.sin(z))));
  surface(0);

  surface(barn||shed?61:forge?37:16);
  block(0,h-.36,0,W+.28,.23,D+.28,barn||shed?0x564331:forge?0x93543c:cream);
  surface(0);
  roof(0,h,0,W+1,D+1,rise,W-D*.72,.13,home?0x8a644c:forge?0x585954:0x675c4e,false,forge?4:42);
  hipCovers(local,W+1,D+1,h,rise,W-D*.72,.065,forge?0x686b67:home?0x765039:0x55483b);
  block(0,h+rise-.09,0,W-D*.72+.29,.16,.27,forge?0x474846:0x574332);
  if(home||laundry||forge||kind==='bailiff') for(const i of (home||kind==='bailiff'?[1]:[-1,1])) {
    const flue=laundry&&i<0?-2.8:i*W*.25;
    const t=forge?1.45:.8, top=h+rise+(forge?3.1:1.05);
    surface(37);
    block(flue,h,0,t,top-h,t,brick);
    block(flue,top-.39,0,t+.12,.14,t+.12,0x8f5540);
    surface(0);
    block(flue,top+.21,0,t-.24,.025,t-.24,0x352d25);
    block(flue,top,0,t+.23,.21,t+.23,stone);
    if(forge) for(const s of [-1,1]) {
      // Smoke and rain streak the brickwork immediately below the cap.
      const at=(a,b)=>p(i*W*.25+a,top+b,s*(t/2+.008));
      for(let j=0;j<7;j++) {
        const a=(j-3)*.196;
        tri(at(a-.1,-.38),at(a+.1,-.38),at(a+.03,-.72-.81*Math.abs(Math.cos(j*13+x))),0x745044);
      }
    }
    if(i===1) hearth(p(flue,top+.235,0),forge?'forge':laundry?'wash':'house');
  }
  if(grain) {
    // Reverse the loft frame so its projecting hoist is over the north gate.
    granary(frame(x,y,z,angle+Math.PI),y,W,D,h,rise);
    for(const s of [-1,1]) yardLamp(local,3.43*s,3.42,D/2,1);
  }
  if(forge) {
    smithHood(local,D/2,h);
    wheelwright(local,D/2);
    for(const s of [-1,1]) yardLamp(local,3.29*s,3.27,D/2,1);
  }
  if(shed) shedBay(local,id,D);
  if(barn) barnRoof(local,W,D,h,rise);
  if(kind==='store' && id!=='store1') storeFront(local,W,D,h);
  if(home) {
    woodpile(local,-D/2,3+Math.abs(z)%3,z);
    // Reset the whitewash each spring. Only the close view needs chisel cuts
    // in the painted lintel and the little row of painted diamonds over the door.
    const v=D/2,col=[0x526e6b,0x89513a,0x45615b,0x745638][cottages.indexOf(z)];
    block(0,2.64,v+.111,2.14,.19,.18,col);
    for(const k of [-1,1]) block(k*.92,2.47,v+.095,.13,.23,.15,col);
    register(p(0,2.64,v+.21),1.34,()=>{
      for(let i=-3;i<=3;i++) {
        const at=(u,h)=>p(.247*i+u,2.735+h,v+.205);
        quad(at(-.074,0),at(0,-.06),at(.074,0),at(0,.06),cream);
        tri(at(-.02,-.016),at(.014,-.016),at(0,.022),col);
      }
    });
  }
  if(laundry) yardLamp(local,-9.19,2.34,D/2,1);
  // Ventilated cowhouse lanterns. A shadow line and cap read across the yard.
  if(kind==='cowhouse') for(const u of [-9,0,9]) {
    block(u,h+rise-.08,0,1.41,.93,1.12,0x43372e);
    roof(u,h+rise+.85,0,1.78,1.51,.47,.42,.1,0x54483c);
    for(const k of [-1,1])for(let i=0;i<4;i++)
      block(u,h+rise+.14+.18*i,k*.58,1.52,.09,.15,wood);
  }
  if(kind==='bailiff'||kind==='dairy'||kind==='saddler'){
    // A sloping hood over the milk handover and the counting-room step.
    const sign=kind==='bailiff'?1:-1,v=sign*D/2;
    const at=(u,t,b=0)=>p(u,3.24-t*.24+b,v+sign*t);
    surface(42);
    quad(at(-2,0),at(2,0),at(2,1.41),at(-2,1.41),0x695c49);
    surface(61);
    block(0,2.76,v+1.36*sign,4.05,.15,.14,wood);
    for(const k of [-1,1]) {
      block(k*1.61,2.71,v+.69*sign,.11,.14,1.33,wood);
      rail(at(k*1.61,0,-1.27),at(k*1.61,1.15,-.22),.11,wood);
    }
    surface(0);
    yardLamp(local,2.33,2.58,v,sign);
  }
  const n=home||laundry?5:2*Math.floor(W/12)+1;
  for(const side of [-1,1]) {
    const v=side*D/2;
    for(let j=0;j<n;j++) {
      const nominal=Math.min(4.4,W/n-.7);
      const [u,doorWidth]=farmGate(kind,W*(j-(n-1)/2)/n,side,home||laundry?1.31:nominal);
      const centre=doorWidth>0;
      const gate=doorWidth>2 || (barn||forge)&&Math.abs(j-(n-1)/2)===3;
      if(gate) {
        const width=nominal, height=Math.min(4.2,h-.66);
        bay(u,.04,v,width,height,side,'barn');
        gateIron(local,u,v,width,height,side);
        cartWear(local,u,v,width,side);
      }
      else if(centre) {
        const base=home||laundry?.15:.04;
        bay(u,base,v,doorWidth,2.42,side,'door');
        const [a,,b]=p(u,0,v+side*.5),bottom=terrain(a,b)-y-.2;
        block(u,bottom,v+side*.31,doorWidth+.45,base-bottom,.62,stone);
      }
      else if(home||laundry) bay(u,1,v,1.04,1.39,side,'shutter');
      else if(!barn&&!shed) bay(u,1.48,v,1.17,1.34,side,domestic?'shutter':'window');
      if(!gate && !centre)
        weatherBay(local,u,v,W/n,side,kind);
      if((grain||barn||shed)&&!gate) {
        block(u,h-1.53,v,1.44,.81,.1,0x43342a);
        for(const k of [-1,0,1]) block(u,h-1.43+k*.21+.27,v+side*.064,1.45,.09,.09,wood);
      }
      if(grain) block(u-W/(2*n),.38,v,.32,h-.63,.32,cream);
      if(barn||shed) {
        block(u-W/(2*n),.38,v,.18,h-.55,.27,0x574332);
        // No board joints running through the cart doors. Darken the
        // exposed ends of the weatherboards just above the stone cill.
        if(gate) continue;
        barnBay(local,u,v,side,W/n,h);
        for(let k=1;k<12;k++) {
          const a=u+W/n*(k/12-.5), t=v+side*.013;
          const end=.49+.21*Math.abs(Math.sin(21*a));
          quad(p(a,.38,t),p(a+.029,.38,t),p(a+.029,h-.36,t),p(a,h-.36,t),0x543c2e);
          tri(p(a+.029,.38,t),p(a+.21,.38,t),p(a+.045,end,t),0x64402e);
        }
      }
    }
    const end=frame(x,y,z,angle+Math.PI/2);
    farmEnd(end,side*W/2,side,D,h,barn||shed,grain,home||laundry,forge);
    if(barn||shed) end.bay(0,.03,side*W/2,3.52,h-.74,side,'barn');
    else for(const i of [-1,1]) end.bay(i*D*.22,1.18,side*W/2,1.11,1.38,side,home?'shutter':'window');
  }
}

// The upper store overlooks the turning space of the carts. Twin stages
// either side of the loading doors leave the cartway open to the hoist.
function granary({p,block,bay,roof},y,W,D,h,rise) {
  const dark=0x463629,slate=0x4f4b47;
  block(0,4.35,0,W+.32,.18,D+.32,cream);

  for(const s of [-1,1]) {
    const v=s*D/2;
    for(const j of [-1,1]) {
      block(j*W/2,.38,v,.38,h-.6,.38,cream);
      for(let k=0;k<8;k++) block(j*(W/2-.17),.42+.83*k,v-s*.16,.81,.38,.79,stone);
    }
    for(let u=-21;u<=21;u+=1.4) {
      const a=t=>p(u+t,h+.025,v+s*.5),b=t=>p(u+t,h+rise+.025,s*.065);
      quad(a(0),a(.044),b(.044),b(0),0x897967);
    }
    for(const u of [-14,-7,7,14]) {
      block(u,h+.36,s*6.66,1.1,1.1,2,dark);
      roof(u,h+1.46,s*6.66,1.43,2.43,.42,.12,2.43,slate);
      for(let k=0;k<3;k++) block(u,h+.72+k*.2,s*7.68,1,.075,.11,wood);
    }
    bay(0,4.61,v,2.23,2.05,s,'barn');
  }
  for(const t of [-1,1]) {
    block(1.34*t,h-.37,-9.32,.15,.2,2.8,dark);
    block(1.34*t,h-1,-8.16,.16,.76,.17,dark);
    for(const a of [-.057,.057]) {
      const q=(b,c)=>p(1.34*t+a,h+b,c);
      quad(q(-.96,-8.18),q(-.84,-8.18),q(-.26,-9.83),q(-.36,-9.83),wood);
    }
    block(stage.offset*t,.83,-(D+stage.depth)/2,stage.length,.17,stage.depth,wood);
    for(const j of [-1,1]) for(const v of [-8.36,-10.72]) {
      const u=stage.offset*t+j*2.42,[x,,z]=p(u,0,v),base=terrain(x,z)-y-.19;
      block(u,base,v,.25,.83-base,.25,dark);
    }
    for(let i=0;i<6;i++) {
      // Leave a clear end for the porter. Some of the sacks have
      // settled into a second row, with slack canvas above the grain.
      const rear=i===2||(t>0&&i===4);
      const u=stage.offset*t+(i-2.5)*.78+(rear?.32:0);
      const [x,b,z]=p(u,1,(rear?-8.63:-9.69)-rnd()*.54);
      const f=rnd(),c=tint(0xc6ac77,.82+f*.34),k=.71+f*.3,r=.366-f*.073;
      ring(x,b,z,.26,.18*k,r,c,8,.91,false);
      ring(x,b+.18*k,z,r,.39*k,r*.95,c,8,.91,false);
      ring(x,b+.57*k,z,r*.95,.19*k,.103,c,8,.91,false);
      ring(x,b+.76*k,z,.104,.038,.082,dark,8);
      ring(x,b+.76*k+.037,z,.082,.084,.145,tint(c,1.1),8);
    }
  }
  loadingGear({p,block},D,h,stage);
  roof(0,h-.15,-9,3.52,3.67,1.23,.1,3.67,slate);
  block(0,h-.36,-9.53,.21,.24,3.5,dark);
  block(0,h-.52,-10.66,.19,.22,.45,wood);
  // Haul the loose hook above the cartway rather than leaving it at eye level.
  block(0,3.75,-10.76,.046,h-4.26,.046,wood);
  block(0,3.51,-10.76,.15,.26,.21,dark);
  block(0,3.34,-10.76,.05,.18,.05,slate);
  block(.07,3.31,-10.76,.19,.06,.06,slate);
  block(.15,3.35,-10.76,.05,.12,.05,slate);
}

// Sagging lines hung between the individual posts of the drying ground.
function laundryLines() {
  for(const [x,z] of dryingLines) {
    const a=terrain(x,z-3.3),b=terrain(x,z+3.3);
    for(const k of [-1,1]) box(x,(k<0?a:b)-.15,z+3.3*k,.12,2.53,.12,wood);
    const cord=(t,h=0)=>[x,a+(b-a)*t+2.19-.62*t*(1-t)+h,z-3.3+6.6*t];
    for(let j=0;j<12;j++) {
      const l=j/12,r=(j+1)/12;
      quad(cord(l),cord(l,.035),cord(r,.035),cord(r),wood);
    }
    surface(121); // bring the sheets in at night and in bad weather
    for(let j=0;j<3;j++) {
      const t=j/3+.03, length=1.43+.23*rnd(),sway=.2+rnd()*.25;
      const hem=(k)=>{const [a,b,c]=cord(t+k,-length);return [a+sway+.11*rnd(),b,c];};
      const ends=[hem(0),hem(.139),hem(.278)];
      for(let k=0;k<2;k++) quad(cord(t+.139*k),cord(t+.139*(k+1)),ends[k+1],ends[k],k?0xf8f4da:0xebe6d4);
    }
    surface(0);
  }
}

// The first walled compartment supplies flowers for the chapel and
// the house. Taller stocks alternate with low beds reserved for cutting.
function cuttingRow(x,y,z,j,k) {
  const high=j%3===0,h=(high?.96:.64)+.129*Math.sin(j*12+k*4.8);
  const hue=[0xa44a55,0xe7d5be,0x9078a1,0xe3b164][Math.floor(j/3)];
  const stem=[x,y,z],tip=[x+.061,y+h,z];
  flowerWind(73+j%5,y);
  tri([x-.02,y,z],[x+.02,y,z],tip,0x4e6838);
  for(let i=0;i<5;i++) {
    const a=2.4*i+j,dx=.34*Math.cos(a),dz=.34*Math.sin(a);
    quad(stem,[x+dx*.51+dz*.22,y+.32,z+dz*.51-dx*.22],
      [x+dx,y+.412,z+dz],[x+dx*.51-dz*.22,y+.32,z+dz*.51+dx*.22],0x627639);
  }
  if(k%7===0)return;
  flowerWind(92,y);
  for(let i=0;i<6;i++) {
    const a=i*1.0472+j,dx=.135*Math.cos(a),dz=.135*Math.sin(a);
    tri(tip,[x+.061+dx-dz*.56,y+h+.07,z+dz+dx*.56],
      [x+.061+dx+dz*.56,y+h+.035,z+dz-dx*.56],tint(hue,.84+i*.06));
  }
  if(k%2) flowers(x-.22,y,z+.24,h,j%3);
}

// Make each raised vegetable bed from short strips on the actual grade.
// The outer ridges return into the soil below the surrounding grass.
function cropBed([x,z,w,d],i) {
  const n=i<8?12:5;
  const colour=[0x719348,0x6c833b,0x687041,0x63763b,0x819647,0x607a36,0x588044,0x7d9044][i%8];
  const soil=(u,v,dy=.1)=>[u,terrain(u,v)+dy,v];
  const v0=z-d/2,v1=z+d/2;
  for(let j=0;j<n;j++) {
    const l=x+w*(j/n-.5),r=l+w/n,centre=(l+r)/2;
    surface(36);
    for(let v=v0;v<v1;v+=3) {
      const end=Math.min(v+3,v1);
      quad(soil(l,v),soil(r,v),soil(r,end),soil(l,end),0x815c40);
      for(const u of [l,r]) if(u===l?j===0:j===n-1)
        quad(soil(u,v),soil(u,end),soil(u,end,-.12),soil(u,v,-.12),0x634833);
    }
    for(const v of [v0,v1]) quad(soil(l,v),soil(r,v),soil(r,v,-.12),soil(l,v,-.12),0x634833);
    // Successive sowings in two walled plots. The first strips are
    // cleared by high summer, whilst neighbouring late rows fill out.
    if(i===1 || i===5) gardenSurface(3,(j<7)===(i===1)?'earlyCrop':'lateCrop');
    else surface(90);
    const leaves=tint(colour,.85+rnd()*.28);
    for(let k=1;k<d;k++) {
      const u=centre+.17*(rnd()-.5),v=v0+k+.14*rnd(),r=.34+.19*rnd();
      const stem=soil(u,v,.08),y=stem[1],angle=rnd()*Math.PI;
      if(i===0) {
        cuttingRow(u,y,v,j,k);
        // Preserve the planting stream for the other compartments.
        for(let m=0;m<10;m++) rnd();
        continue;
      }
      const height=i%3===0?.48:.26;
      for(let a=angle,k=0;k<5;a+=Math.PI*.4,k++) {
        const dx=r*Math.cos(a),dz=r*Math.sin(a);
        const side=s=>[u+dx*.59+dz*s,y+height,v+dz*.59-dx*s];
        quad(stem,side(-.49),[u+dx,y+height+.21*rnd(),v+dz],side(.49),tint(leaves,.93+.29*rnd()));
      }
      if(i%3===1) hip(u,y+.06,v,.37,.35,.34,.14,.15,0x95ac60);
    }
    if(i===3 && j%3===0){
      // Pea sticks stay in the soil while the first crop is picked.
      gardenSurface(61,'earlyCrop');
      for(let m=0;m<7;m++){
        const v=v0+1.1+m*2,y=terrain(centre,v),a=centre+.15*Math.sin(m*3);
        const tip=[a,y+1.32,v+.17];
        tri([centre-.034,y,v],[centre+.034,y,v],tip,0x806340);
        tri([centre,y,v-.034],[centre,y,v+.034],tip,0x71563e);
        for(const sign of [-1,1])tri([a-.028,y+.66,v+.085],[a+.028,y+.66,v+.085],
          [a+.26*sign,y+1.22,v+.32*sign],0x8a643d);
      }
    }
    surface(0);
  }
}

// Give the mower a small missed collar of grass around each apple tree.
function orchardGrass(x,z) {
  const rand=randomStream(Math.round(x*239+z*1193));
  for(let i=0;i<18;i++) {
    const a=i*2.4,r=.2+.66*rand()**2,u=x+r*Math.cos(a),v=z+r*Math.sin(a);
    const y=terrain(u,v),h=.32-r*.21+.086*rand(),leaf=tint(0x657736,.79+.51*rand());
    grassWind(71,y);
    for(let j=0;j<4;j++) {
      const t=a+1.66*j,c=Math.cos(t),s=Math.sin(t),d=h*(.23+.84*rand());
      tri([u+.019*s,y-.036,v-.019*c],[u-.019*s,y-.036,v+.019*c],
        [u+c*d,y+h*(.5+.57*rand()),v+s*d],tint(leaf,.6),leaf,tint(leaf,1.41));
    }
  }
  surface(0);
}

const [[northRail,westRail,southRail]]=orchardRails;
const pressX=northRail-3,pressZ=westRail-21;
function orchard(tree,pear) {
  for(const [a,b,x,z] of orchardRails) {
    const n=Math.ceil(Math.hypot(x-a,z-b)/3);
    let prev;
    for(let i=0;i<=n;i++) {
      const u=a+(x-a)*i/n,v=b+(z-b)*i/n,y=terrain(u,v);
      box(u,y-.22,v,.14,1.5,.14,wood);
      const p=(h,t)=>[u+(a===x?t:0),y+h,v+(b===z?t:0)];
      if(prev) for(const h of [.45,.97]) {
        for(const t of [-.038,.038]) quad(p(h,t),p(h+.12,t),prev(h+.12,t),prev(h,t),0x805839);
        quad(p(h+.12,.038),p(h+.12,-.038),prev(h+.12,-.038),prev(h+.12,.038),0x9b7452);
      }
      prev=p;
    }
  }
  for(const [x,z,kind] of fruitRows) {
    const h=5.95+rnd()*1.55;
    const grow=kind==='pear'?pear:tree;
    grow(x,z,h+(kind==='pear'?.72:0),false,tint(0x668235,.89+rnd()*.23));
    orchardGrass(x,z);
    if(kind==='apple' && [15,39,51].includes(x-northRail) &&
        [-9.75,-30,-51].includes(z-westRail)) fruitProp(x,z,h);
    // The whitewashed stems and their forks belong to the fruit tree
    // mesh. Preserve the survey seed for the height of the next tree.
    for(let k=0;k<3;k++) rnd();
  }
  // Timber screw press by the wicket.
  const x=pressX,z=pressZ,y=terrain(x,z);
  for(const t of [-1,1]) {
    const u=x+t*.76,base=terrain(u,z)-.16;
    box(u,base,z,.16,y+2.2-base,.19,wood);
    box(u,y+.16,z,.19,.17,1.48,wood);
  }
  box(x,y+1.95,z,1.95,.26,.25,wood);
  ring(x,y+.18,z,.78,.17,.78,wood);
  ring(x,y+.35,z,.61,.92,.61,0x906443,16);
  for(const h of [.42,1.10]) ring(x,y+h,z,.63,.084,.63,0x444141,16);
  ring(x,y+1.27,z,.09,1.16,.09,0x474342,8);
  box(x,y+1.61,z,.08,.08,1.79,wood);
}

// A forked prop carries an old fruiting lateral. The lower portion
// reaches under the whitewash. Windfalls lie below the fork.
function fruitProp(x,z,h) {
  const s=x-northRail===39?-1:1,y=terrain(x,z),a=x+1.58*s,b=z-.43;
  const limb=[a,y+h*.34,b],tip=[x+s*2.2,y+h*.34+.1,z-.63];
  const base=[a+.09*s,terrain(a,b)-.11,b-.16],neck=[a,y+h*.34-.29,b];
  surface(39);
  rail([x,y+.75,z],[x+.51*s,y+h*.31,z-.29],.122,0x564433);
  rail([x+.51*s,y+h*.31,z-.29],limb,.094,0x564433);
  rail(limb,tip,.058,0x564433);
  surface(61);
  rail(base,neck,.072,wood);
  trees.push([base[0],base[2],.37]);
  for(const t of [-1,1])rail(neck,[a,y+h*.34+.08,b+t*.103],.049,ash);
  surface(74);
  hip(tip[0],tip[1]-.09,tip[2],.68,.47,.31,.42,.31,0x657e3a);
  // The late summer and autumn window follows the grain harvest.
  surface(stubble);
  for(let i=0;i<5;i++) {
    const u=a+.22*i-.48,v=b-.41*Math.sin(i*3.7);
    ring(u,terrain(u,v)+.004,v,.045,.076,.031,i%2?0x9b4938:0xb3a44e,5);
  }
  surface(0);
}

function espaliers() {
  for(const [a,b] of [[-141,-109],[-101,-85]]) {
    const x=213;
    for(let z=a;z<=b;z+=4) {
      const y=terrain(x,z);
      surface(61);
      box(x,y-.17,z,.1,1.91,.1,wood);
      if(z+4<=b)for(const h of [.7,1.09,1.48])rail([x-.06,y+h,z],[x-.06,terrain(x,z+4)+h,z+4],.017,iron);
      for(const t of [-1,1]) for(const h of [.58,.97,1.36]) {
        const end=z+t*1.63;
        if(end<a||end>b) continue;
        surface(39);
        quad([x,y+h,z],[x,y+h+.08,z],[x,y+h+.32,end],[x,y+h+.23,end],wood);
        surface(76);
        for(let j=1;j<=3;j++) hip(x,y+h+.071*j,z+t*j*.51,.42,.72,.29,.19,.34,tint(0x5a7d3d,.83+rnd()*.39));
      }
    }
  }
  surface(0);
}

// The first cottage garden, seen from the rear door. Keep the central
// walk clear, with bean poles at the back and low woven edging by the door.
function cottageGarden() {
  const rand=randomStream(1869);
  for(const k of [-1,1]) {
    const z=cottages[0]+1.04*k;
    surface(61);
    for(let i=0;i<=10;i++) {
      const x=cottageLine+9.58+.88*i,y=terrain(x,z);
      box(x,y-.05,z,.052,.458+rand()*.06,.052,wood);
      if(i===10)continue;
      for(let j=0;j<4;j++) {
        const h=.134+.059*j,f=(i+j)%2?.048:-.048;
        box(x+.44,y+h,z,.89,.047,.027,j%2?0x92714a:0xb09169,Math.atan2(f*2,.88));
      }
    }
    for(let i=0;i<6;i++) {
      const x=cottageLine+10.08+i*1.48,z=cottages[0]+6.39*k,y=terrain(x,z);
      surface(61);
      box(x,y,z,.055,1.84+.28*rand(),.055,wood);
      surface(90);
      for(let j=0;j<15;j++) {
        const a=2.4*j+rand()*.34,u=.27*Math.cos(a),v=.27*Math.sin(a),h=y+.32+j*.102;
        quad([x,h,z],[x+u*.57-v*.39,h+.14,z+v*.57+u*.39],
          [x+u,h+.06,z+v],[x+u*.57+v*.39,h+.12,z+v*.57-u*.39],tint(0x567c36,.85+.37*rand()));
      }
    }
  }
  surface(0);
}

export function buildFarm(tree,pear=tree) {
  ranges.forEach((lot,i)=>yardShell(lot[0],lot[1],terrain,()=>range(lot,folwarkPlans[i].id)));
  laundryLines();
  farmBeds.forEach(cropBed);
  cottageGarden();
  espaliers();
  orchard(tree,pear);
  farmWork();
  for(let i=0;i<6;i++) tree(-264,-551-i*8.46,7+rnd()*2);
  // Continue the apple row as low, trained trees in the strip between
  // the field road and the four-family ranges. Leave the cart lane open.
  for(let i=0;i<13;i++){
    const h=7+rnd()*2;
    if(i<6)tree(-309,-478-i*10.35,h);
    else tree(-312.58,-536-(i-6)*10,h*.40);
  }
}

// Square timber between arbitrary points, including the inclined legs
// of the picking ladders. End grain is concealed at the joints.
function rail(a,b,w,col) {
  const [dx,dy,dz]=b.map((v,i)=>v-a[i]),r=Math.hypot(dx,dz)||1,n=Math.hypot(dx,dy,dz);
  const u=[dz/r,0,-dx/r],v=[-dx*dy/r/n,r/n,-dz*dy/r/n];
  const corner=(p,k)=>p.map((t,i)=>t+w*.5*((k%4<2?1:-1)*u[i]+(k%4===1||k%4===2?1:-1)*v[i]));
  for(let k=0;k<4;k++) quad(corner(a,k),corner(a,k+1),corner(b,k+1),corner(b,k),col);
}
const iron=0x3f403b,oak=0x65462f,ash=0xad865a;
function basket(x,y,z,r) {
  ring(x,y,z,r*.7,.32,r,0x986b3f,12);
  ring(x,y+.321,z,r*.91,.012,r*.9,0x493322,12);
  register([x,y,z],1,()=>{
    for(let i=0;i<8;i++) {
      const h=.036*i+.038,a=r*(.74+.032*i);
      // Wicker courses have no lid across the dark mouth.
      for(let j=0;j<12;j++) {
        const p=(k,t)=>[x+a*Math.cos(k*Math.PI/6),y+h+t,z+a*Math.sin(k*Math.PI/6)];
        quad(p(j,0),p(j+1,0),p(j+1,.017),p(j,.017),j%2?0xb99058:0xc49e6a);
      }
    }
  });
  let prev;
  for(let j=0;j<=12;j++) {
    const t=j*Math.PI/12,p=[x+r*Math.cos(t),y+.307+r*Math.sin(t),z];
    if(prev) rail(prev,p,.027,ash);
    prev=p;
  }
}
function farmWork() {
  surface(61);
  // A pair of leaves folded back against the rails at each entrance.
  for(const x of [northRail,southRail]) for(const s of [-1,1]) {
    const u=x+(x===northRail?.19:-.19),z=westRail-27+2*s,y=terrain(x,z);
    for(const t of [0,1.87]) box(u,y+.13,z+s*t,.085,1.13,.095,oak);
    for(const h of [.21,.66,1.11]) box(u,y+h,z+s*.94,.074,.094,1.88,ash);
    rail([u,y+.26,z],[u,y+1.16,z+s*1.87],.065,wood);
    for(const h of [.24,1.14]) box(u,y+h,z+s*.22,.089,.046,.51,iron);
    register([u,y,z],3,()=>{
      for(let j=1;j<9;j++) box(u,y+.16,z+s*j*.208,.035,1.07,.058,wood);
      box(x,y+1.28,z,.19,.046,.19,iron);
    });
  }
  // Press bed, juice lip and staved collecting tub.
  box(pressX,terrain(pressX,pressZ)+.29,pressZ-.98,.23,.06,.65,ash);
  const base=terrain(pressX,pressZ);
  ring(pressX,base-.06,pressZ-1.25,.21,.28,.26,wood);
  ring(pressX,base+.223,pressZ-1.25,.23,.006,.23,0x362b21);
  register([pressX,base+1,pressZ],2,()=>{
    for(let i=0;i<24;i++) {
      const a=i*Math.PI/12;
      box(pressX+.609*Math.cos(a),base+.36,pressZ+.609*Math.sin(a),.027,.89,.017,oak,-a);
    }
    for(let i=0;i<16;i++) ring(pressX,base+1.31+i*.069,pressZ,.113,.028,.099,iron,8);
    for(const s of [-1,1]) for(const h of [.41,1.98])
      box(pressX+.76*s,base+h,pressZ,.19,.11,.294,iron);
  });
  for(const [kind,x,z] of workLots) {
    const y=terrain(x,z),rand=randomStream(Math.round(x*521-z*37));
    surface(61);
    if(kind==='tub') continue;
    if(kind==='cart') { parkedCart(x,y,z); continue; }
    if(kind==='staves') { cooperStock(x,y,z); continue; }
    if(kind==='sort'||kind==='bench') {
      const table=kind==='sort',h=table?.82:.44,w=table?2.54:2.15;
      for(const s of [-1,1]) {
        for(const t of [-1,1]) box(x+s*(w/2-.16),y-.17,z+t*(table?.34:.21),.105,h+.17,.1,oak);
        box(x,y+h-.14,z+s*(table?.34:.21),w-.15,.13,.065,wood);
        if(!table) box(x+s*.91,y+.4,z+.23,.097,.56,.085,oak);
      }
      if(!table) {
        box(x,y+.74,z+.24,w,.2,.055,wood);
        for(const side of [-1,1]) {
          box(x+side*.91,y+.48,z-.19,.072,.207,.072,oak);
          box(x+side*.91,y+.687,z,.103,.041,.56,ash);
        }
        box(x,y+.94,z+.234,w+.057,.04,.079,ash);
      }
      for(let i=-1;i<=1;i++) box(x,y+h,z+i*(table?.32:.19),w,.058,table?.31:.18,tint(ash,1+i*.08));
      if(table) {
        basket(x-.8,y+.878,z,.36);
        basket(x+.2,y+.878,z+.04,.29);
        basket(x+.85,y-.04,z,.31);
        for(const s of [-1,1]) box(x,y+.875,z+s*.46,w,.095,.037,oak);
      }
    } else if(kind==='ladder') {
      for(const s of [-1,1]) rail([x+s*.49,y-.08,z-.79],[x+s*.16,y+3.33,z+.1],.076,ash);
      rail([x,y-.09,z+.88],[x+.012,y+3.25,z+.1],.082,oak);
      for(let j=1;j<=10;j++) box(x,y+j*.303,z-.77+j*.079,1.03-j*.058,.051,.095,wood);
      box(x,y+3.18,z+.082,.56,.09,.115,iron);
    } else if(kind==='pump') {
      surface(16);
      box(x+.35,y-.16,z,3.06,.38,1.19,stone);
      for(const s of [-1,1]) {
        box(x+.35,y+.22,z+s*.49,3.06,.42,.19,0x978a71);
        box(x+.35+s*1.43,y+.22,z,.19,.42,.8,stone);
      }
      surface(0);
      box(x+.35,y+.22,z,2.67,.32,.78,0x485e58);
      ring(x-1.56,y-.13,z,.27,.36,.23,iron,10);
      ring(x-1.56,y+.23,z,.141,1.24,.122,0x345047,10);
      for(const h of [.29,.94,1.42]) ring(x-1.56,y+h,z,.168,.072,.168,iron,10);
      box(x-1.24,y+.94,z,.67,.097,.11,iron);
      ring(x-.94,y+.83,z,.067,.16,.064,iron,8);
      rail([x-1.56,y+1.52,z],[x-1.62,y+1.73,z+.29],.058,iron);
      rail([x-1.62,y+1.73,z+.29],[x-1.62,y+1.06,z+.6],.057,iron);
      register([x,y,z],3,()=>{
        for(const s of [-1,1]) for(let j=-1;j<=1;j++)
          box(x+.35+j*1.02,y+.64,z+s*.49,1.009,.047,.21,stone);
        for(const r of [.062,.117,.18]) for(let j=0;j<16;j++) {
          const p=(a,d)=>[x-.94+d*Math.cos(a*Math.PI/8),y+.544,z+.72*d*Math.sin(a*Math.PI/8)];
          quad(p(j,r),p(j+1,r),p(j+1,r+.007),p(j,r+.007),0x819489);
        }
      });
    } else if(kind==='rick') {
      const h=1.46+rand()*.55;
      surface(0);
      hip(x,y-.22,z,3.66,2.52,h+.22,4.14,2.91,0xb69252);
      hip(x,y+h,z,4.28,3.04,1.18,2.92,.17,0xc1a161);
      for(const s of [-1,1]) for(const u of [-1.37,0,1.37])
        rail([x+u,y+h+1.21,z],[x+u,y+h-.04,z+s*1.57],.039,oak);
      // A ragged drip edge and bands of straw where the forks have cut
      // into the stack. The fine layer adds loose stems over this thatch.
      for(const side of [-1,1]) for(let i=0;i<32;i++) {
        const u=x-2.11+i*.132;
        const hem=(a,t)=>[u+a,y+h+t,z+side*(1.535-.13*t)];
        tri(hem(0,0),hem(.15,0),hem(.055,-.08-.19*rand()),tint(0xbca066,.74+.39*rand()));
        const f=rand(),v=z+side*(1.281+.18*f),b=y+f*h;
        tri([x+(u-x)*.84,b,v],[x+(u-x)*.84+.19,b+.043,v],[x+(u-x)*.84+.12,b+.073,v],
          tint(0xb79552,.7+.56*rand()));
      }
      register([x,y+1,z],4,()=>{
        const rng=randomStream(Math.round(x*29+z*17));
        for(let i=0;i<380;i++) {
          const u=x+4.18*(rng()-.5),s=i%2?1:-1,a=rng(),v=z+s*(1.525-1.43*a),b=y+h+1.18*a;
          if(Math.abs(u-x)>2.11-.69*a) continue;
          tri([u,b,v],[u+.037,b,v],[u+.06*rng(),b-.22,v+s*.265],tint(0xc6a260,.66+.53*rng()));
        }
      });
    } else if(kind==='cooper') {
      for(const u of [-1,0,1]) {
        const h=.96+rand()*.35;
        ring(x+u,y-.09,z,.37,h*.55,.48,wood,12);
        ring(x+u,y-.09+h*.55,z,.48,h*.55,.37,ash,12);
        for(const f of [.07,.36,.71,1.03]) {
          const r=.498-.2*Math.abs(f-.55);
          ring(x+u,y-.09+h*f,z,r,.048,r,iron,12);
        }
      }
    }
  }
  surface(0);
}

// Ventilated timber bays sit on a low masonry sill. Keep the sill in
// individual lengths, stopping short of the threshing drives.
function barnBay({p,block},u,v,side,width,h) {
  const face=(a,b,d)=>p(u+a,b,v+d*side);
  const span=width-.32;
  surface(16);
  block(u,.02,v+.052*side,span,.35,.16,0x9c8b70);
  surface(61);
  block(u,.37,v+.09*side,span,.092,.15,oak);
  surface(0);
  register(face(0,h/2,0),Math.hypot(width,h)/2+.35,()=>{
    const rand=randomStream(Math.round(face(0,0,0)[0]*877+face(0,0,0)[2]*57));
    for(const s of [-1,1]) {
      const edge=s*(span/2-.04);
      rail(face(edge,h-1.36,.069),face(edge-s*.99,h-.36,.069),.099,oak);
      for(const a of [.15,.77])
        box(...face(edge-s*a,h-1.21+a-.15,.126),.049,.045,.049,iron);
    }
    for(let i=1;i<13;i++) {
      const a=span*(i/13-.5),b=.45+rand()*.13;
      tri(face(a,b,.024),face(a+.025,b,.024),face(a+.049,b+.4+rand(),.024),0x533c2d);
      const t=span*(rand()-.5);
      quad(face(t,.021,.135),face(t+.011,.021,.135),face(t+.04,.366,.135),face(t+.028,.366,.135),0x705e4b);
    }
    for(let i=-2;i<=2;i++) {
      const a=i*.29;
      quad(face(a-.022,h-1.51,.06),face(a+.022,h-1.51,.06),
           face(a+.022,h-.73,.06),face(a-.022,h-.73,.06),0x614530);
    }
  },()=>{
    for(let j=-3;j<=3;j++) {
      const a=j*span/8;
      rail(face(a,h-.49,.109),face(a+.001,h-.13,.43),.087,wood);
    }
  });
}

// Seed each face independently. Deferred detail can be evicted and built
// again in any order without changing a stain or the planting stream.
function wearSeed(p) {
  return Math.round(p[0]*20939+p[2]*9677);
}
function cartWear({p},u,v,w,side) {
  const at=(a,b,d=.081)=>p(u+a,b,v+side*d);
  const seed=wearSeed(at(0,0)),rng=randomStream(seed);
  surface(0);
  for(const s of [-1,1]) {
    // Bleached, splintered jambs at the height of a passing wheel hub.
    const a=s*(w/2+.073),b=.64+.21*rng();
    tri(at(a-.045,b-.14,.194),at(a+.036,b,.194),at(a-.014,b+.26,.194),0xb88755);
    for(let j=0;j<4;j++) {
      const t=s*(.11+.218*j)*w*.48,h=.13+.18*rng();
      tri(at(t,.046),at(t+s*.16,.046),at(t+s*.044,h),0x4d392a);
    }
  }
  register(at(0,1),w*.7+1,()=>{
    const r=randomStream(seed+91);
    for(const s of [-1,1]) {
      const edge=s*(w/2+.087);
      for(let j=0;j<12;j++) {
        const a=edge+.117*(r()-.5),b=.46+r()*.52;
        tri(at(a,b,.198),at(a+.009,b+.012,.198),at(a-.018,b+.025+.12*r(),.198),j%3?0xc19464:0x483425);
      }
      for(const a of [.17,.62]) {
        const t=s*(w/2-a);
        tri(at(t-.02,.36,.158),at(t+.02,.36,.158),at(t,.265,.158),0x88492a);
        quad(at(t-.015,.387,.174),at(t+.015,.387,.174),at(t+.012,.401,.174),at(t-.012,.401,.174),0xb99975);
      }
      // Hand-polished grain beside the latch, interrupted by the meeting stile.
      for(let j=0;j<15;j++) {
        const t=s*(.047+r()*.158),b=1.02+r()*.22;
        tri(at(t,b),at(t+.009,b+.008),at(t+.005,b+.027+r()*.071),j%3?0x906740:0x473125);
      }
    }
  });
}
function weatherBay({p,block},u,v,w,side,kind) {
  const timber=kind==='shed'||kind==='barn',brickwork=kind==='forge';
  const at=(a,b,d=.009)=>p(u+a,b,v+side*d);
  const seed=wearSeed(at(0,0)),rng=randomStream(seed);
  const half=w*.5-(kind==='granary'?.2:.16);
  const base=timber?.47:.385;
  const colour=timber?0x60432e:brickwork?0x90513c:kind==='cottage'?0xc7b695:0xb49572;
  surface(0);
  // Broken splash line above the masonry footing.
  const n=Math.ceil(half*3);
  let left=base+.12*rng();
  for(let j=0;j<n;j++) {
    const a=half*(2*j/n-1),b=half*(2*(j+1)/n-1),right=base+.044+.17*rng();
    quad(at(a,base),at(b,base),at(b,right),at(a,left),tint(colour,.94+.11*rng()));
    left=right;
  }
  // Scarfed-in replacement boards, still paler than the adjoining wall.
  const mend=timber&&rng()<.32;
  const a=(rng()<.5?1:-1)*w*.285;
  if(mend) {
    surface(61);
    block(u+a,.468,v+side*.032,.246,1.17,.044,0x98724c);
    surface(0);
  }
  register(at(0,1.2),half+1.4,()=>{
    const r=randomStream(seed+131);
    if(mend) for(const b of [.59,1.55]) for(const t of [-.078,.078])
      block(u+a+t,b,v+side*.059,.022,.023,.014,iron);
    if(timber) {
      for(let j=0;j<8;j++) {
        const t=(r()*2-1)*half,b=.48+r()*.16;
        tri(at(t,b,.026),at(t+.017,b,.026),at(t+.024,b+.32+r()*.53,.026),0x463222);
      }
      return;
    }
    // Streaks below projecting stone sills and losses in the limewash.
    const sill=kind==='cottage'||kind==='laundry'?.85:1.33;
    for(const s of [-1,1]) for(let j=0;j<4;j++) {
      const t=s*(.56+.14*r());
      tri(at(t,sill,.016),at(t+.032,sill,.016),at(t+.018,sill-.13-.24*r(),.016),colour);
    }
    if(r()<.55) {
      const t=(r()-.5)*half*1.5;
      for(let j=0;j<16;j++) {
        const q=t+(r()-.5)*.43,b=.49+.18*r(),l=.02+.09*r();
        tri(at(q,b,.021),at(q+l,b+.019,.021),at(q+.018,b+.014+l*.4,.021),
          tint(brickwork?0xc1926e:0x947962,.82+.38*r()));
      }
    }
  });
}

// Keep the workaday faces legible across the court. The darker boards
// on the returns end at the jambs of the transverse cart passage.
function farmEnd({p,block},v,side,D,h,timber,grain,home,forge) {
  const at=(x,y,d)=>p(x,y,v+side*d);
  for(const s of [-1,1]) {
    if(timber) {
      const start=1.98,span=D/2-start,n=Math.ceil(span/.32);
      register(at(s*(start+span/2),h/2,0),Math.hypot(span,h)/2+.1,()=>{
        const random=randomStream(wearSeed(at(s,0,0)));
        surface(25);
        for(let j=0;j<n;j++) {
          const a=s*(start+span*j/n),b=s*(start+span*(j+1)/n-.014);
          const col=tint(0x896343,.84+.29*random());
          quad(at(a,.39,.019),at(b,.39,.019),at(b,h-.36,.019),at(a,h-.36,.019),col);
          tri(at(a,.39,.028),at(b,.39,.028),at(a,.52+.29*random(),.028),tint(col,.76));
        }
        surface(0);
      });
      surface(25);
      block(s*1.872,.38,v+side*.072,.18,h-.74,.183,0x583d29);
      block(s*(D/2-.08),.38,v+side*.064,.16,h-.74,.16,0x614632);
      surface(61);
      block(s*(start+span/2),.38,v+side*.09,span,.14,.16,0x664b35);
      const u=s*(D/2-.15);
      quad(at(u,h-1.69,.085),at(u,h-1.46,.085),at(u-s*1.08,h-.36,.085),at(u-s*1.31,h-.36,.085),0x61452f);
      continue;
    }
    // Protected corners to the stores, a lighter wash on the cottages.
    if(!grain) {
      surface(forge?37:home?30:16);
      block(s*(D/2-.19),.38,v+side*.028,.38,h-.74,.124,forge?0x95563e:home?0xf0e2c4:0xcab99c);
    }
    if(grain) {
      const x=s*D*.22;
      surface(0);
      block(x,5.02,v+side*.051,1.36,1.48,.11,0x302c26);
      surface(61);
      for(let i=0;i<7;i++) {
        const y=5.04+i*.2;
        quad(at(x-.67,y,.201),at(x+.67,y,.201),at(x+.67,y+.165,.113),at(x-.67,y+.165,.113),i%2?0x886440:0x795637);
      }
      surface(16);
      for(const k of [-1,1]) block(x+k*.745,5,v+side*.082,.13,1.5,.18,cream);
      for(const y of [4.88,6.5]) block(x,y,v+side*.11,1.78,.13,.26,stone);
    }
  }
  surface(0);
}
