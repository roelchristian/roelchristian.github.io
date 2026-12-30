import {grassWind} from './herbs.js';
import {hearth} from './hearths.js';
import {box,quad,tri,ring,hip,tint,surface,randomStream} from './mesh.js';
import {terrain} from './estate.js';
import {frame} from './buildings.js';
import {yardLamp,gateIron,wheelwright,woodpile} from './yardDetails.js';
import {ranges,farmBeds,orchardRails} from './farmPlan.js';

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
  surface(16);
  box(x,low-.42,z,w+.108,high-low+.8,d+.108,stone);
  surface(0);
  return high;
}

function range([x,z,w,d,kind]) {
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
  const wall=home||laundry?cream:forge?brick:barn||shed?wood:0xd4b18a;
  surface(barn||shed?25:forge?37:30);
  block(0,-.35,0,W,h+.35,D,tint(wall,.96+.055*Math.abs(Math.sin(z))));
  surface(0);

  block(0,h-.36,0,W+.28,.23,D+.28,barn||shed?0x564331:cream);
  roof(0,h,0,W+1,D+1,rise,W-D*.72,.13,home?0x8a644c:forge?0x585954:0x675c4e,false,forge?4:42);
  block(0,h+rise-.09,0,W-D*.72+.29,.16,.27,forge?0x474846:0x574332);
  if(home||laundry||forge) for(const i of (home?[1]:[-1,1])) {
    const t=forge?1.45:.8, top=h+rise+(forge?3.1:1.05);
    surface(37);
    block(i*W*.25,h,0,t,top-h,t,brick);
    block(i*W*.25,top-.39,0,t+.12,.14,t+.12,0x8f5540);
    surface(0);
    block(i*W*.25,top+.21,0,t-.24,.025,t-.24,0x352d25);
    block(i*W*.25,top,0,t+.23,.21,t+.23,stone);
    if(i===1) hearth(p(i*W*.25,top+.235,0),forge?'forge':laundry?'wash':'house');
  }
  if(grain) {
    granary(local,y,W,D,h,rise);
    for(const s of [-1,1]) yardLamp(local,3.43*s,3.42,-D/2,-1);
  }
  if(forge) {
    wheelwright(local,D/2);
    for(const s of [-1,1]) yardLamp(local,3.29*s,3.27,D/2,1);
  }
  if(home) woodpile(local,-D/2,3+Math.abs(z)%3,z);
  if(laundry) yardLamp(local,1.34,2.34,-D/2,-1);
  const n=home||laundry?5:2*Math.floor(W/12)+1;
  for(const side of [-1,1]) {
    const v=side*D/2;
    for(let j=0;j<n;j++) {
      const u=W*((j+.5)/n-.5),centre=j===(n-1)/2;
      const gate=(centre || (barn||forge)&&Math.abs(j-(n-1)/2)===3) && !home && !laundry;
      if(gate) {
        const width=Math.min(4.4,W/n-.7), height=Math.min(4.2,h-.66);
        bay(u,.04,v,width,height,side,'barn');
        gateIron(local,u,v,width,height,side);
      }
      else if(centre) {
        bay(u,.15,v,1.31,2.42,side,'door');
        const [a,,b]=p(u,0,v+side*.5),bottom=terrain(a,b)-y-.2;
        block(u,bottom,v+side*.31,1.76,.15-bottom,.62,stone);
      }
      else if(home||laundry) bay(u,1,v,1.04,1.39,side,'shutter');
      else if(!barn&&!shed) bay(u,1.48,v,1.17,1.34,side);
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
        for(let k=1;k<12;k++) {
          const a=u+W/n*(k/12-.5), t=v+side*.013;
          const end=.49+.21*Math.abs(Math.sin(21*a));
          quad(p(a,.38,t),p(a+.029,.38,t),p(a+.029,h-.36,t),p(a,h-.36,t),0x543c2e);
          tri(p(a+.029,.38,t),p(a+.21,.38,t),p(a+.045,end,t),0x64402e);
        }
      }
    }
    const end=frame(x,y,z,angle+Math.PI/2);
    if(barn||shed) end.bay(0,.03,side*W/2,3.52,h-.74,side,'barn');
    else for(const i of [-1,1]) end.bay(i*D*.22,1.18,side*W/2,1.11,1.38,side,home?'shutter':'window');
  }
}

// The north store overlooks the turning space of the carts. Twin stages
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
    block(5*t,.83,-9.55,5.5,.17,3.1,wood);
    for(const j of [-1,1]) for(const v of [-8.36,-10.72]) {
      const u=5*t+j*2.42,[x,,z]=p(u,0,v),base=terrain(x,z)-y-.19;
      block(u,base,v,.25,.83-base,.25,dark);
    }
    for(let i=0;i<6;i++) {
      const [x,b,z]=p(5*t+(i-2.5)*.79,1,-9.7-rnd()*.6);
      const c=tint(0xc6ac77,.8+rnd()*.32);
      ring(x,b,z,.23,.42,.35,c,7);
      ring(x,b+.42,z,.35,.37,.09,c,7);
      ring(x,b+.79,z,.09,.1,.15,dark,7);
    }
  }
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
  for(let i=0;i<4;i++) {
    const x=61+2.7*i,z=-196,a=terrain(x,z-3.3),b=terrain(x,z+3.3);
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
    surface(90);
    const leaves=tint(colour,.85+rnd()*.28);
    for(let k=1;k<d;k++) {
      const u=centre+.17*(rnd()-.5),v=v0+k+.14*rnd(),r=.34+.19*rnd();
      const stem=soil(u,v,.08),y=stem[1],angle=rnd()*Math.PI;
      const height=i%3===0?.48:.26;
      for(let a=angle,k=0;k<5;a+=Math.PI*.4,k++) {
        const dx=r*Math.cos(a),dz=r*Math.sin(a);
        const side=s=>[u+dx*.59+dz*s,y+height,v+dz*.59-dx*s];
        quad(stem,side(-.49),[u+dx,y+height+.21*rnd(),v+dz],side(.49),tint(leaves,.93+.29*rnd()));
      }
      if(i%3===1) hip(u,y+.06,v,.37,.35,.34,.14,.15,0x95ac60);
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

function orchard(tree) {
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
  for(let i=0;i<9;i++) for(let j=0;j<9;j++) {
    const x=111+i*6.05,z=-173-j*6.05,h=5.95+rnd()*1.55;
    tree(x,z,h,false,tint(0x668235,.89+rnd()*.23));
    orchardGrass(x,z);
    // The whitewashed stems and their forks belong to the fruit tree
    // mesh. Preserve the survey seed for the height of the next tree.
    for(let k=0;k<3;k++) rnd();
  }
  // Timber screw press by the wicket.
  const x=105,z=-191,y=terrain(x,z);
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

function espaliers() {
  for(const [a,b] of [[-141,-109],[-101,-66]]) {
    const x=148;
    for(let z=a;z<=b;z+=4) {
      const y=terrain(x,z);
      box(x,y-.17,z,.1,1.91,.1,wood);
      for(const t of [-1,1]) for(const h of [.58,.97,1.36]) {
        const end=z+t*1.63;
        if(end<a||end>b) continue;
        quad([x,y+h,z],[x,y+h+.08,z],[x,y+h+.32,end],[x,y+h+.23,end],wood);
        for(let j=1;j<=3;j++) hip(x,y+h+.071*j,z+t*j*.51,.42,.72,.29,.19,.34,tint(0x5a7d3d,.83+rnd()*.39));
      }
    }
  }
}

// The garden visible from the mill road in Chapter I. Keep the central
// walk clear, with bean poles at the back and low woven edging by the door.
function cottageGarden() {
  const rand=randomStream(1869);
  for(const k of [-1,1]) {
    const z=-210+1.04*k;
    surface(61);
    for(let i=0;i<=10;i++) {
      const x=247.58+.88*i,y=terrain(x,z);
      box(x,y-.05,z,.052,.458+rand()*.06,.052,wood);
      if(i===10)continue;
      for(let j=0;j<4;j++) {
        const h=.134+.059*j,f=(i+j)%2?.048:-.048;
        box(x+.44,y+h,z,.89,.047,.027,j%2?0x92714a:0xb09169,Math.atan2(f*2,.88));
      }
    }
    for(let i=0;i<6;i++) {
      const x=248.08+i*1.48,z=-210+6.39*k,y=terrain(x,z);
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

export function buildFarm(tree) {
  ranges.forEach(range);
  laundryLines();
  farmBeds.forEach(cropBed);
  cottageGarden();
  espaliers();
  orchard(tree);
  for(let i=0;i<6;i++) tree(173.2,-229-i*8.46,7+rnd()*2);
  for(let i=0;i<13;i++) tree(276,-202-i*10.35,7+rnd()*2);
}
