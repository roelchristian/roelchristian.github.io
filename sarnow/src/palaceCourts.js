import {bayCraft,limewash} from './palaceBays.js';
import {principalFloors} from './residenceOpenings.js';
import {sash} from './palaceSash.js';
import {watchLamp} from './palaceOrnament.js';
import {lantern} from './illumination.js';
import {register,cornice} from './exteriorDetail.js';
// Scheme B. Both courts are reached independently from the carriage court.
// No furniture or room loading is needed for the two exterior staircases.
import {ring,box,quad,surface,tri,sceneLayer} from './mesh.js';
import {palette as C} from './palacePalette.js';
import {palaceFloor as Y} from './palaceThresholds.js';
import {lakeWalk,courtLayer,courtStairPath} from './courtPlan.js';
const deck=Y+lakeWalk.height+.055;
const shade=0xb9aa94;

// The side sills are too low for the high basement of the main front.
function courtBase({block},a,b){
  if(b<=a)return;
  surface(13);
  block((a+b)/2,.055,.055,b-a,.49,.12,C.plinth);
  surface(16);
  block((a+b)/2,.055,.09,b-a,.115,.18,C.stone);
  block((a+b)/2,.545,.103,b-a,.075,.206,C.ivory);
}
function colonnade(f,span,n,opening=-1){
  const {p}=f,bay=span/n,{window,pilaster}=bayCraft(f,false,true);
  for(let j=0;j<n;j++){
    const u=(j+.5)*bay-span/2,a=u-bay/2,b=u+bay/2;
    surface(12);
    limewash(p,a,b,5.38,6.42,C.plaster,span);
    limewash(p,a,b,j===opening?4:.01,j===opening?1.38:5.37,C.ground,span);
    if(j!==opening){
      courtBase(f,a,b);
      window(u,.99,1.42,false,true,false,false,4.72,{w:1.42,rise:.49});
    }
    surface(16);
    window(u,6.38,1.48,true,false,false,true,10.07,{w:1.48,rise:0});
    if(j && j!==opening && j-1!==opening)pilaster(a);
  }
}
// Dress the actual passage openings. The opaque glass is the distant
// substitute removed by openPalace once the interior sashes are drawn.
function passageFront(f,x,gate){
  const {block,p}=f, dir=gate?1:-1, e=gate?20:4;
  const {window,pilaster,surround}=bayCraft(f,false,true);
  let start=-14;
  for(const [level,plan] of principalFloors.entries()){
    const base=level?5.38:0, top=level?11.8:5.38;
    const paint=level?C.plaster:C.ground;
    const cuts=[];
    if(gate&&!level)cuts.push({u:0,r:1.75,low:0,high:4,arch:true});
    for(const q of [...plan.windows,...plan.outerDoors]){
      const [depth,s,,w]=q,u=(s-x)*dir;
      if(depth!==e||Math.abs(u)>13.2)continue;
      const door=plan.outerDoors.includes(q);
      const {sill,head}=door?{sill:0,head:3.44}:sash(q,!!level);
      cuts.push({u,r:w/2,low:base+sill,high:base+head,door});
    }
    let left=-14;
    for(const {u,r,low,high,door,arch} of cuts.sort((a,b)=>a.u-b.u)){
      surface(12);
      limewash(p,left,u-r,base,top-base,paint,28);
      limewash(p,u-r,u+r,base,low-base,paint,28);
      limewash(p,u-r,u+r,high,top-high,paint,28);
      left=u+r;
      if(arch||door){
        courtBase(f,start,u-r-.26);
        start=u+r+.26;
      }
      if(arch)continue;
      surface(16);
      if(!door){
        window(u,low,2*r,!!level,false,false,!!level,high,{w:2*r,rise:0});
        continue;
      }
      surround(u,low,r,high,0);
      for(const a of [-1,1]){
        block(u+a*(r+.12),.04,.135,.27,.42,.26,C.plinth);
        block(u+a*(r+.1),3.21,.13,.25,.15,.23,C.stone);
        block(u+a*1.39,2.09,.09,.16,.47,.16,C.iron);
        block(u+a*1.39,2.46,.29,.06,.06,.48,bronze);
        watchLamp(p(u+a*1.39,2.16,.51));
      }
      block(u,high+.235,.17,2*r+.61,.085,.36,C.ivory);
      block(u,high+.32,.19,2.41,.065,.42,oxide);
      block(u,2.82,.1,2*r,.08,.1,C.frame);
      block(u,.004,.29,2*r+.05,.059,.58,C.stone);
      for(let j=-1;j<=1;j++)block(u+j*.39,2.9,.09,.04,.54,.06,C.frame);
    }
    surface(12);
    limewash(p,left,14,base,top-base,paint,28);
  }
  courtBase(f,start,14);
  surface(16);
  // The vault has its own projecting stone piers.
  const upper=principalFloors[1].windows
    .filter(([depth,s])=>depth===e&&Math.abs(s-x)<=13.2)
    .map(([,s])=>(s-x)*dir).sort((a,b)=>a-b);
  for(let i=1;i<upper.length;i++){
    const u=(upper[i-1]+upper[i])/2;
    if(!gate||Math.abs(u)>2.5)pilaster(u);
  }
}
function vault(x,z0,z1,w,base=Y+.055,drop=0){
  const l=x-w/2,r=x+w/2;
  surface(16);
  for(const s of [-1,1]){
    const wall=x+s*(w/2+.08);
    box(wall,Y-.32,(z0+z1)/2,.16,4.38,z1-z0,shade);
    box(wall,Y+2.95,(z0+z1)/2,.33,.12,z1-z0,C.ivory);
  }
  box(x,Y+3.96,(z0+z1)/2,w,.15,z1-z0,C.ground);
  quad([l,base-drop,z0],[r,base-drop,z0],[r,base,z1],[l,base,z1],C.stone);
  for(let i=0;i<4;i++){
    const z=z0+.11+(z1-z0-.22)*i/3;
    for(let j=0;j<10;j++){
      const v=(k,t)=>[x+(w/2)*Math.cos(k*Math.PI/10),Y+3.06+.84*Math.sin(k*Math.PI/10),z+t];
      quad(v(j,-.084),v(j+1,-.084),v(j+1,.084),v(j,.084),C.ivory);
      quad(v(j,-.084),v(j+1,-.084),[v(j+1,0)[0],Y+4,z-.084],[v(j,0)[0],Y+4,z-.084],C.stone);
    }
  }
}
// Only the top of a slab sees the sky. Material 238 marks the roof-walk
// margins and 239 its swept middle. Keep the lighting byte clear.
// Splitting the top lets Software 3D show both banks without a new pass.
function roofSlab(x,y,z,w,h,d,colour,walk=false) {
  const l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2;
  const base=[[l,y,b],[r,y,b],[r,y,f],[l,y,f]];
  const top=base.map(([a,t,c])=>[a,t+h,c]);
  surface(16);
  quad(...base,colour);
  for(let i=0;i<4;i++) {
    const j=(i+1)%4;
    quad(base[i],base[j],top[j],top[i],colour);
  }
  const panel=(u,v,m,n,kind)=>{
    surface(kind);
    quad([u,y+h,v],[m,y+h,v],[m,y+h,n],[u,y+h,n],colour);
  };
  if(!walk) panel(l,b,r,f,11);
  else if(w>d) {
    // The central 34.86 m passes under the mansard.
    boarding(-17.43,17.43,b,f,true,true);
    boarding(l,-17.43,b,f,true);
    boarding(17.43,r,b,f,true);
  } else boarding(l,r,b,f,false);
  surface(16);
}
// Boards run with the walk. Retain the snow bands at the two margins,
// including the return onto each stair. Joints lie in the wearing surface.
function boarding(l,r,b,f,along,covered=false){
  const start=along?l:b,end=along?r:f,edge=along?b:l;
  const rows=along?12:16,step=((along?f:r)-edge)/rows;
  const wood=covered?[0xa48059,0xa9845c,0xb18c64]:[0xb2a089,0xbba88e,0xb6a58f,0xbfad96];
  const p=(u,v)=>along?[u,deck,v]:[v,deck,u];
  for(let i=0;i<rows;i++){
    const a=edge+i*step,c=a+step;
    surface(covered?17:i<2 || i>=rows-2?238:239);
    const strip=(u,v,z,t,col)=>along?quad(p(u,z),p(v,z),p(v,t),p(u,t),col):quad(p(u,z),p(u,t),p(v,t),p(v,z),col);
    strip(start,end,a,a+.008,0x665646);
    let u=start;
    for(let j=0;u<end;j++){
      let v=u+(j?4.8:1.2*(1+i%4));
      if(v>end-.8)v=end;
      strip(u,v-.009,a+.008,c,wood[(i*3+j*5+Math.floor(i/3))%wood.length]);
      strip(v-.009,v,a+.008,c,0x715f4e);
      u=v;
    }
  }
}

const oxide=0x46615a,lead=0x747c7d,bronze=0x977242,gunmetal=0x373d3c;

function railing(s,z,length){
  const mid=s*(17+length/2);
  surface(16);
  box(mid,deck,z,length,.085,.164,C.plinth);
  box(mid,deck+.085,z,length,.035,.18,lead);
  for(const h of [.16,.88,1.024])box(mid,deck+h,z,length,.04,.048,C.iron);
  box(mid,deck+1.064,z,length,.037,.082,C.oak);
  // Planed oak crown with a lighter arris where hands polish the wood.
  const edge=(y,d,u)=>[mid+u*length/2,deck+y,z+d];
  for(const a of [-1,1])
    quad(edge(1.101,a*.041,-1),edge(1.101,a*.041,1),
      edge(1.119,a*.027,1),edge(1.119,a*.027,-1),0x98704b);
  quad(edge(1.119,-.027,-1),edge(1.119,-.027,1),
    edge(1.119,.027,1),edge(1.119,.027,-1),0x865a38);
  const inward=z===lakeWalk.front?-1:1;
  // Folded lining and a narrow open drain inside the kerb.
  const drain=z+inward*.16;
  box(mid,deck,drain,length,.012,.145,lead);
  box(mid,deck+.012,drain,length,.005,.075,0x464847);
  const bays=Math.ceil(length/2.5),span=length/bays;
  for(let i=0;i<=bays;i++){
    const x=s*(17+i*span);
    box(x,deck+.12,z,.081,1.03,.081,C.iron);
    box(x,deck+1.15,z,.112,.038,.112,bronze);
    // Low hipped caps leave the lake horizon uninterrupted.
    const cap=(a,b)=>[x+a*.056,deck+1.188,z+b*.056];
    for(const a of [-1,1]){
      tri(cap(a,-1),cap(a,1),[x,deck+1.24,z],0xa5814c);
      tri(cap(-1,a),cap(1,a),[x,deck+1.24,z],0x84603a);
    }
    // Reserve the lake side for an unobstructed view.
    if(z===lakeWalk.back && (i===1 || i===6 || i===11)){
      box(x,deck+1.19,z,.076,.43,.076,C.iron);
      box(x,deck+1.57,z,.147,.055,.147,bronze);
      watchLamp([x,deck+1.865,z]);
    }
    if(i===bays)break;
    const centre=x+s*span/2;
    const band=(u,y,v,h,w,col,offset=0)=>{
      const k=w*.5/Math.hypot(v-u,h-y),dx=(h-y)*k,dy=(u-v)*k;
      const p=(a,b,d)=>[centre+a+dx*d,deck+b+dy*d,z+inward*offset];
      quad(p(u,y,-1),p(u,y,1),p(v,h,1),p(v,h,-1),col);
    };
    for(let k=-5;k<=5;k++){
      const u=k*span/12;
      if(Math.abs(k)<2)continue;
      band(u,.18,u,1.024,.024,C.iron);
      // A second face keeps the square bar legible along the promenade.
      const side=(h,d)=>[centre+u,deck+h,z+d];
      quad(side(.18,-.012),side(.18,.012),side(1.024,.012),side(1.024,-.012),gunmetal);
    }
    for(const a of [-1,1])for(const b of [-1,1])
      band(0,.53+a*.35,b*span/6,.53,.032,C.iron);
    // Tie the lozenge into the centre boss even in the software mesh.
    band(-span/6,.53,span/6,.53,.024,gunmetal,.004);
    const flower=(a,r,d)=>[centre+r*Math.cos(a),deck+.53+r*Math.sin(a),z+inward*d];
    for(let j=0;j<8;j++)
      tri(flower(j*Math.PI/4,.081,.015),flower((j+1)*Math.PI/4,.081,.015),
        flower(0,0,.045),j%2?bronze:0xb5945d);
    register([centre,deck+.54,z],1.6,()=>{
      surface(16);
      for(const h of [.15,.84,1.005])box(x,deck+h,z,.112,.043,.112,bronze);
      // Paired scrolls spring from a common bronze strap on each bar
      // flanking the diamond. Their tips taper into the return.
      for(const a of [-1,1]){
        const point=t=>{
          const angle=t*1.65*Math.PI-Math.PI/2,r=.155-.117*t;
          return [a*(span/3+r*Math.cos(angle)),.685+r*Math.sin(angle)];
        };
        for(const b of [-1,1]){
          for(let j=0;j<10;j++){
            const [u,y]=point(j/10),[v,h]=point((j+1)/10);
            band(u,.53+b*(y-.53),v,.53+b*(h-.53),.021-.007*j/10,gunmetal,.016);
          }
        }
        band(a*span/3,.48,a*span/3,.58,.046,bronze,.02);
      }
      // Lead laps, an iron shoe and a brass ferrule at each rail joint.
      box(x,deck+.12,z,.145,.035,.145,gunmetal);
      box(x,deck+1.059,z,.045,.064,.088,0x795b36);
      box(x,deck+.017,drain,.032,.006,.147,0x858e8e);
      if(i%3===1)for(let k=-4;k<=4;k++)
        box(centre+k*.034,deck+.018,drain,.017,.009,.134,C.iron);
    },()=>{
      surface(16);
      for(let k=-5;k<=5;k++){
        if(Math.abs(k)<2)continue;
        const u=k*span/12;
        band(u,.205,u,.246,.042,0x62675e,.014);
        band(u,.787,u,.83,.042,0x62675e,.014);
      }
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        quad(flower(a,.053,.037),flower(a-.24,.12,.023),
          flower(a,.2,.018),flower(a+.24,.12,.023),j%2?0x756449:bronze);
      }
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6,b=a+Math.PI/6;
        band(.21*Math.cos(a),.53+.21*Math.sin(a),.21*Math.cos(b),.53+.21*Math.sin(b),.019,gunmetal,.019);
      }
    });
  }
}

function coveredWalk(){
  surface(16);
  box(0,deck+2.62,-2.86,34.86,.16,2.86,C.plaster);
  for(const s of [-1,1]){
    const wall=(x,h,d,w,t,b,col)=>box(x,deck+h,-2.86+s*(1.2-d),w,t,b,col);
    wall(0,-.1,-.08,34.8,2.94,.16,C.stone);
    wall(0,0,.018,34.8,.91,.044,0x776049);
    wall(0,0,.046,34.8,.13,.064,C.oak);
    wall(0,.9,.05,34.8,.065,.08,C.oak);
    wall(0,2.43,.054,34.8,.12,.116,C.ivory);
    wall(0,2.55,.087,34.8,.07,.18,shade);
    for(let i=-7;i<=7;i++){
      const x=i*2.4;
      wall(x,0,.078,.16,2.6,.09,C.ivory);
      if(s===1)box(x,deck+2.5,-2.86,.18,.12,2.4,C.ivory);
      if(i===7)continue;
      if(s===1){
        // Recessed blue-grey ceiling fields and a pair of oak border strips.
        const field=(w,b,h,c)=>quad(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(
          ([u,v])=>[x+1.2+w*u,deck+h,-2.86+b*v]),c);
        field(1.1,1.02,2.608,shade);
        field(1.04,.96,2.597,0x728486);
        field(.945,.865,2.586,0xdacfb5);
        for(const a of [-1,1])box(x+1.2,deck+.002,-2.86+a*.965,2.4,.006,.048,C.oak);
      }
      wall(x+1.2,1.015,.014,2.18,1.33,.036,0xc8bda5);
      wall(x+1.2,1.06,.033,2.09,1.24,.015,0xe6dbc3);
      wall(x,2.31,.087,.276,.115,.165,shade);
      wall(x,2.425,.095,.318,.064,.184,C.ivory);
      for(const a of [.66,1.74])wall(x+a,.2,.045,.96,.61,.025,0x917455);
      register([x+1.2,deck+1.25,-2.86+s],1.85,()=>{
        surface(16);
        for(const a of [.66,1.74]){
          for(const h of [.21,.79])wall(x+a,h,.061,.96,.025,.022,0xa78961);
          for(const d of [-.46,.46])wall(x+a+d,.21,.061,.025,.58,.022,0xa78961);
        }
        wall(x+1.2,2.405,.071,2.26,.027,.09,shade);
      });
      if((i+7)%4===(s===1?0:2)){
        wall(x+1.2,1.71,.045,.18,.47,.096,C.iron);
        surface(0,lantern([x+1.2,deck+1.934,-2.86+s*1.049],.24));
        wall(x+1.2,1.78,.151,.172,.308,.14,0xead6a5);
        surface(16);
        wall(x+1.2,2.126,.14,.162,.058,.152,C.iron);
        wall(x+1.2,2.184,.14,.082,.045,.098,bronze);
        wall(x+1.2,1.685,.123,.103,.055,.13,bronze);
        for(const h of [1.74,2.085])wall(x+1.2,h,.147,.235,.041,.204,bronze);
        for(const d of [-.085,.085])wall(x+1.2+d,1.78,.22,.017,.306,.018,C.iron);
      }
    }
  }
}
// Inner-court stairs. Work in the same positive half-plan as courtStairPath,
// reflecting only the finished points. The return passes under a roof light.
const stairBase=Y+.055, stairDado=0x839083;
function stairFlight(s,k){
  const [x,,h]=courtStairPath[2*k],dir=k===1?-1:1;
  const y=stairBase+h,rise=5.5/32,going=10/32;
  const p=(u,t,v=0)=>[s*(x+u),y+rise*t+v,-23+dir*(t-16)*going];
  const slope=(a,b,c,d,col)=>quad(p(a,0,b),p(c,0,d),p(c,32,d),p(a,32,b),col);
  // A continuous plastered soffit and stone strings close the saw-tooth
  // edge. The outer faces run into the landing beams at either end.
  slope(-1.32,-.21,1.32,-.21,C.plaster);
  for(const a of [-1,1]){
    const wall=a*(a===-dir?1.7:1.44);
    slope(a*1.32,-.21,wall,-.21,C.plaster);
    slope(a*1.32,.18,wall,.18,shade);
    slope(a*1.32,-.21,a*1.32,.21,C.plinth);
    slope(a*1.32,.21,a*1.264,.21,C.stone);
    slope(a*1.264,.21,a*1.264,0,shade);
    const u=a*1.21;
    slope(u-.049,1.16,u+.049,1.16,0x956840);
    slope(u-.049,1.16,u-.049,1.093,C.oak);
    slope(u+.049,1.16,u+.049,1.093,C.oak);
    slope(u-.049,1.093,u+.049,1.093,0x503321);
    slope(u-.019,.247,u+.019,.247,gunmetal);
    slope(u,.21,u,.25,C.iron);
    for(const t of [0,32]){
      const [px,py,pz]=p(u,t);
      box(px,py,pz,.115,1.16,.115,C.iron);
      box(px,py,pz,.154,.15,.154,C.plinth);
      box(px,py+1.16,pz,.143,.052,.143,bronze);
      ring(px,py+1.212,pz,.069,.068,.018,bronze,6);
    }
  }
  // A painted dado follows the pitch on the spine and outer wall.
  const walls=k===1?[-1.436,1.696]:[-1.696,1.436];
  for(const u of walls){
    slope(u,-.18,u,.2,C.plinth);
    slope(u,.2,u,1.105,stairDado);
    slope(u,1.105,u,1.153,oxide);
    slope(u,1.153,u,1.177,0xc8aa72);
  }
  // The blind return has shallow sunk panels between the pilasters.
  if(k===1)for(const a of [-1,1]){
    const panel=(t,b,h,w,d,c)=>{
      const corner=(i,v)=>p(a*(a<0?1.44-d:1.7-d),t+i*w,v);
      quad(corner(-1,b),corner(1,b),corner(1,h),corner(-1,h),c);
    };
    for(const t of [4,12,20,28]){
      panel(t,1.47,3.57,3.36,.012,shade);
      panel(t,1.52,3.52,3.2,.018,C.ivory);
      panel(t,1.61,3.43,2.96,.024,C.plaster);
    }
  }
  const stone=[C.stone,0xd5c6aa,0xdecfb5,0xdacbb2,0xd4c5ab];
  for(let j=0;j<32;j++){
    const q=(a,v=0,d=0)=>p(a*1.267,j+d,rise*(1-d)+v);
    quad(q(-1),q(1),q(1,0,1),q(-1,0,1),stone[(j*3+k)%5]);
    quad(q(-1),q(1),q(1,-rise),q(-1,-rise),shade);
    quad(q(-1,.004,-.046),q(1,.004,-.046),q(1,.004,.125),q(-1,.004,.125),0xe7dcc6);
    quad(q(-1,.004,-.046),q(1,.004,-.046),q(1,-.031,-.046),q(-1,-.031,-.046),0xc5b799);
    for(const a of [-1,1]){
      // Two crossed faces keep each square bar legible from the turns.
      const u=a*1.21,t=j+.5;
      for(const d of [-1,1]){
        const b=(w,v)=>p(u+w,t,v+d*w*dir*.55);
        quad(b(-.019,rise/2),b(.019,rise/2),b(.019,1.1),b(-.019,1.1),C.iron);
      }
    }
  }
  register(p(0,16,.45),6.6,()=>{
    surface(16);
    for(const a of [-1,1]){
      const u=a*1.21;
      slope(u-.024,.924,u+.024,.924,bronze);
      slope(u,.893,u,.93,C.iron);
      for(let j=0;j<32;j+=4){
        const t=j+1.5;
        box(...p(u,t,.19),.069,.107,.069,C.iron);
        box(...p(u,t,.883),.066,.063,.066,bronze);
        // Forged lozenges between the bars, raked with the handrail.
        const v=(n,b)=>p(u,t+n,b);
        for(const i of [-1,1])for(const d of [-1,1])
          quad(v(.49*i,.571),v(.49*i,.611),v(0,.611+d*.29),v(0,.571+d*.29),gunmetal);
      }
    }
  },()=>{
    surface(16);
    for(const a of [-1,1]){
      slope(a*1.18,1.163,a*1.19,1.163,0xc29860);
      for(let j=0;j<32;j+=4)
        ring(...p(a*1.21,j+1.5,.535),.052,.092,.052,bronze,6);
    }
  });
}

function stairReturn(s,k,z,y){
  const dir=k%2?-1:1,wall=z-dir*1.391;
  const block=(u,h,v,w,t,d,c)=>box(s*u,y+h,v,w,t,d,c);
  // The end walls have limewashed panels above the stone skirting.
  if(k<3){
    block(48.5,.34,wall,6.55,.78,.052,stairDado);
    block(48.5,1.12,wall,6.56,.065,.082,oxide);
    block(48.5,1.185,wall,6.56,.041,.094,C.ivory);
    for(const a of [-1,1]){
      const x=48.5+a*1.97;
      block(x,1.48,wall,1.91,2.39,.054,shade);
      block(x,1.56,wall+dir*.029,1.75,2.23,.049,C.ivory);
      block(x,1.61,wall+dir*.056,1.65,2.13,.018,C.plaster);
      // A painted wind rose repeats the landing inlay in the end panel.
      const rose=(i,r,d)=>[s*(x+r*Math.cos(i*Math.PI/4)),
        y+2.66+r*Math.sin(i*Math.PI/4),wall+dir*d];
      for(let i=0;i<8;i++){
        quad(rose(i,.676,.074),rose(i+1,.676,.074),rose(i+1,.617,.074),rose(i,.617,.074),stairDado);
        const tip=rose(i,i%2?.36:.6,.077),root=rose(i,0,.077);
        tri(root,rose(i-.5,.175,.077),tip,oxide);
        tri(root,tip,rose(i+.5,.175,.077),0xc2a26e);
      }
    }
  }
  // Close the short return over the end of the spine, leaving the
  // turn on the landing clear. The feet of the posts sit on the slab.
  if(k===1 || k===2){
    const edge=z+dir*1.5;
    block(48.45,1.092,edge,.68,.068,.096,C.oak);
    block(48.45,.214,edge,.68,.037,.049,gunmetal);
    for(const u of [48.28,48.45,48.62])block(u,0,edge,.033,1.1,.033,C.iron);
  }
  // Flush stone compass set into each landing. The long point faces
  // north in both towers, irrespective of the reflected plan.
  const centre=s*(k?48.5:46.9);
  const at=(i,r)=>[centre+r*Math.cos(i*Math.PI/4),y+.009,z+r*Math.sin(i*Math.PI/4)];
  for(let i=0;i<8;i++){
    quad(at(i,.76),at(i+1,.76),at(i+1,.68),at(i,.68),oxide);
    const tip=at(i,i%2?.44:.675),centre=at(i,0);
    tri(centre,at(i-.5,.191),tip,i===4?0x9c5138:C.plinth);
    tri(centre,tip,at(i+.5,.191),i===4?0xc38352:C.ivory);
  }
  register([s*48.5,y,z],4,()=>{
    surface(16);
    for(const a of [-1,1]){
      for(const u of [1.04,1.79,2.54])block(48.5+a*u,.001,z,.009,.002,2.43,shade);
      block(48.5,.001,z+a*.94,6.12,.002,.011,shade);
    }
    ring(centre,y+.009,z,.095,.003,.095,bronze,8);
  });
}

// The tall court windows light the first climb. Some lower panes sit
// behind the rising dado, so the inner reveal starts above the string.
function stairWindows(s){
  for(const [z,b,t] of [[-26.2,2.94,4.23],[-23,4.07,4.23],[-26.2,6.38,10.07],
      [-23,6.38,10.07],[-19.8,6.38,10.07],[-16.6,6.38,10.07],[-29.4,6.38,10.07]]){
    const point=(u,h,d)=>[s*(45.2+d),Y+h,z+u];
    const panel=(w,h,v,d,col)=>quad(point(-w,h,d),point(w,h,d),point(w,v,d),point(-w,v,d),col);
    const arch=t<5;
    panel(.846,b-.09,t+.09,.012,C.ivory);
    panel(.741,b,t,.019,0x5f6056);
    surface(15);
    panel(.695,b+.045,t-.04,.026,0x94a8a8);
    surface(16);
    if(arch){
      const p=(i,r)=>point((.69+r)*Math.cos(i*Math.PI/10),t+(.49+r)*Math.sin(i*Math.PI/10),.034);
      for(let i=0;i<10;i++){
        quad(p(i,0),p(i,.159),p(i+1,.159),p(i+1,0),C.ivory);
        tri(point(0,t,.034),p(i,0),p(i+1,0),0x90a4a4);
      }
      panel(.716,t-.05,t+.023,.047,C.frame);
    }
    panel(.035,b,t,.053,C.frame);
    for(let h=t-.92;h>b+.12;h-=.92)panel(.706,h,h+.045,.048,C.frame);
    box(...point(0,b-.149,.088),.185,.111,1.84,C.stone);
    register(point(0,(b+t)/2,0),2.44,()=>{
      surface(16);
      for(const u of [-.718,.718])box(...point(u,b,.044),.057,t-b,.066,C.frame);
      for(const u of [-.42,.42])box(...point(u,b-.316,.071),.154,.173,.138,shade);
    });
  }
}

function stairLight(s){
  // Glazed saddle over the second run. The last flight remains open
  // to the sky. A short slate roof covers the high turning landing.
  roofSlab(48.5*s,deck-.22,-29.5,6.8,.22,3,C.slate);
  const half=1.62;
  for(const a of [-1,1]){
    const p=(w,z,d=0)=>[s*(50.1+a*w),deck+.71-.34*w+d,z];
    box(s*(50.1+a*half),deck-.21,-23,.15,.4,10,lead);
    surface(11);
    quad(p(0,-28),p(half,-28),p(half,-18),p(0,-18),0x738c92);
    surface(16);
    for(const z of [-28,-18]){
      tri(p(0,z),p(half,z),p(0,z,-.34*half),0x91a5a3);
      box(50.1*s,deck-.21,z,3.3,.39,.125,oxide);
    }
    for(let i=0;i<=10;i++){
      const z=-28+i;
      quad(p(0,z-.036,.022),p(half,z-.036,.022),p(half,z+.036,.022),p(0,z+.036,.022),oxide);
      for(const d of [-.036,.036])
        quad(p(0,z+d,.022),p(half,z+d,.022),p(half,z+d,-.06),p(0,z+d,-.06),oxide);
      quad(p(0,z-.036,-.06),p(half,z-.036,-.06),p(half,z+.036,-.06),p(0,z+.036,-.06),gunmetal);
    }
  }
  box(50.1*s,deck+.646,-23,.126,.114,10.12,oxide);
  for(const z of [-27,-25,-23,-21,-19])box(50.1*s,deck-.05,z,3.22,.105,.095,gunmetal);
}

function stair(s){
  surface(16);
  const slab=(x,b,z,w,h,d,c)=>box((x+4)*s,Y+.055+b,z-4,w,h,d,c);
  for(const x of [41.1,47.85]){
    if(x<42){
      slab(x,-.08,-17.5,.2,16.64,13,C.plaster);
      slab(x,3.7,-25.5,.2,12.8,3,C.plaster);
    }else slab(x,0,-19,.3,16.55,16,C.ground);
  }
  slab(44.5,0,-26.95,7,16.5,.14,C.ground);
  slab(44.5,0,-11.04,7,16.5,.12,C.ground);
  for(let k=0;k<=3;k++) {
    const h=5.5*k,dir=k%2?-1:1;
    slab(44.5,h-.22,k%2?-12.5:-25.5,6.8,.22,3,C.stone);
    const landing=k%2?-16.5:-29.5,level=Y+.055+h;
    stairReturn(s,k,landing,level);
    const edge=landing-1.28*dir;
    // Inset stone margins on each return, with a darker skirting at the wall.
    for(const a of [-1,1]){
      box(s*48.5,level+.001,landing+a*1.27,6.3,.006,.09,C.plinth);
      box(s*(48.5+a*3.105),level+.001,landing,.09,.006,2.46,C.plinth);
    }
    if(k<3){
      box(s*48.5,level,landing-dir*1.376,6.58,.31,.096,shade);
      box(s*48.5,level+.31,landing-dir*1.36,6.58,.058,.126,C.ivory);
      box(s*48.5,level+1.62,edge-dir*.116,.22,.56,.076,C.iron);
      box(s*48.5,level+1.76,edge+dir*.033,.085,.055,.34,bronze);
      watchLamp([s*48.5,level+2.055,edge+dir*.145]);
    }else{
      // Paired lamps mark the turn onto the narrow roof bridge.
      for(const u of [46.45,50.55]){
        box(s*u,level+1.04,-15,.182,.26,.18,C.iron);
        watchLamp([s*u,level+1.54,-15]);
      }
      break;
    }
    stairFlight(s,k);
  }
  // Screen the dead space beneath the return from the foot of the stair.
  slab(46,0,-24.07,3.12,5.5,.14,C.ground);
  slab(44.45,0,-25.5,.22,5.5,3,C.plaster);
  for(const u of [-1,1]){
    slab(44.32,0,-25.5+u*.43,.06,2.28,.84,C.oak);
    for(const h of [.32,1.24])slab(44.28,h,-25.5+u*.43,.032,.78,.66,0x805737);
    for(const h of [.28,2.06])slab(44.25,h,-25.5+u*.65,.031,.063,.39,gunmetal);
    slab(44.21,1,-25.5+u*.11,.092,.132,.064,bronze);
  }
  slab(44.28,2.28,-25.5,.21,.15,2.04,C.stone);
  stairLight(s);
  stairWindows(s);
  slab(44.45,0,-19,.22,16.5,10,C.plaster);
  for(const x of [41.14,47.83])slab(x,16.5,-19,.18,1.05,16,C.stone);
  for(const [x,z,w] of [[46.1,-14,3.23],[44.5,-26.87,6.8]]){
    slab(x,16.5,z,w,1.05,.18,C.stone);
    slab(x,17.46,z,w,.052,.24,shade);
    slab(x,17.55,z,w-.22,.12,.31,C.ivory);
    slab(x,17.67,z,w-.22,.026,.316,lead);
  }
  slab(44.45,16.5,-19,.22,1.05,10,C.stone);
  for(const x of [41.14,44.45,47.83]){
    const length=x===44.45?10:16;
    slab(x,17.55,-19,.31,.12,length,C.ivory);
    slab(x,17.67,-19,.316,.026,length,lead);
  }
  roofSlab(48.5*s,deck-.22,-9.53,3,.22,10.94,C.stone,true);
  for(const x of [43.14,45.86]){
    slab(x,16.5,-5.59,.18,1.06,11.05,C.stone);
    slab(x,17.46,-5.59,.225,.05,11.05,shade);
    slab(x,17.56,-5.59,.27,.09,11.05,C.ivory);
    for(let i=0;i<8;i++)slab(x,17.65,-10.43+i*1.38,.274,.014,1.365,lead);
  }
  for(const x of [42.03,46.97])slab(x,16.5,-11,2.02,1.04,.19,C.stone);
  for(const x of [41.5,47])roofSlab((x+4)*s,deck-.21,-9.53,2,.18,11,C.slate);
}
function promenade(){
  surface(16);
  roofSlab(0,deck-.24,-2.86,104,.24,2.4,0xb9a07c,true);
  coveredWalk();
  for(const s of [-1,1]){
    railing(s,lakeWalk.front,35);
    railing(s,lakeWalk.back,30);
    box(51.89*s,deck,-2.86,.18,1.16,2.41,C.stone);
    box(51.89*s,deck+1.16,-2.86,.29,.08,2.51,C.ivory);
    box(50.98*s,deck,-4.06,2.03,1.07,.16,C.stone);
    box(50.98*s,deck+1.07,-4.06,2.03,.08,.27,C.ivory);
  }
}
function courtPassage(x,s){
  const level=z=>Y+.055+.295*(z+31)/11;
  surface(16);
  // The door leaves fold back into the passage. The stone skirting and
  // iron straps stay outside the 2.8 m clear walking strip.
  for(const side of [-1,1]){
    const at=(u,y,z,w,h,d,c)=>box(x+side*u,level(z)+y,z,w,h,d,c);
    for(let i=0;i<11;i++)at(1.69,-.02,-41.5+i,.15,.36,.993,C.plinth);
    at(1.64,-.03,-41.72,.21,.56,.36,C.iron);
    at(1.665,.075,-40.79,.104,2.81,1.68,C.oak);
    for(const y of [.32,1.52,2.65])at(1.59,y,-40.79,.046,.085,1.66,C.iron);
    register([x+side*1.65,Y+1.3,-40.79],1.95,()=>{
      surface(16);
      for(let i=0;i<8;i++)at(1.609,.14,-41.5+i*.2,.012,2.71,.014,C.recess);
      for(const y of [.32,1.52,2.65])for(let k=0;k<5;k++)
        at(1.555,y+.019,-41.46+.33*k,.034,.045,.045,bronze);
    });
  }
  for(const z of [-40.1,-33]){
    box(x,Y+3.27,z,.041,.69,.041,C.iron);
    watchLamp([x,Y+2.91,z]);
  }
  // Flag courses follow the fall to the carriage court.
  for(let j=0;j<13;j++){
    const z=-41.96+.906*j;
    box(x,level(z)+.002,z,3.46,.004,.024,C.plinth);
  }
  for(const a of [-1,1]){
    const line=z=>[x+a*1.12,level(z)+.007,z];
    const edge=z=>[x+a*1.22,level(z)+.007,z];
    quad(line(-42),edge(-42),edge(-31),line(-31),C.plinth);
  }
  // A continuous inset leads round the corner to the first flight.
  box(x+7*s,Y+.063,-29.5,13.96,.006,.14,C.plinth);
  for(let i=0;i<4;i++){
    const u=x+s*(.5+i*.29);
    box(u,Y+.064,-30.55,.24,.008,.36,C.iron);
    for(let j=0;j<4;j++)box(u,Y+.072,-30.68+j*.086,.234,.006,.026,shade);
  }
}

function courtFinish(x,s){
  const y=Y+.055;
  surface(16);
  // A flush border, with small stone lozenges at the mitres.
  for(const a of [-1,1]){
    box(x,y+.016,-23+a*5.13,22.52,.006,.19,C.plinth);
    box(x+a*11.13,y+.016,-23,.19,.006,10.16,C.plinth);
    for(const b of [-1,1]){
      const u=x+a*11.13,z=-23+b*5.13;
      box(u,y+.023,z,.49,.008,.49,C.ivory,Math.PI/4);
      box(u,y+.032,z,.28,.005,.28,C.recess,Math.PI/4);
    }
    const pipe=x+a*10;
    ring(pipe,y,-15.61,.083,11.33,.083,oxide,8);
    for(const h of [.42,5.09,10.8])ring(pipe,y+h,-15.61,.113,.085,.113,bronze,8);
    box(pipe,y+.01,-15.63,.51,.065,.54,C.plinth);
    box(pipe,y+.075,-15.69,.36,.008,.33,C.iron);
  }
  const part=(u,h,d,w,t,l,c)=>box(x+u,y+h,-15-d,w,t,l,c);
  if(s<0){
    for(const a of [-1,1]){
      part(a*.92,.015,.58,.27,.4,.47,C.stone);
      part(a*.92,.39,.35,.09,.57,.09,C.iron);
      const u=x+a*3.2;
      ring(u,y,-15.68,.32,.57,.435,0x985a40,10);
      ring(u,y+.5,-15.68,.47,.106,.47,0xbb7754,10);
      ring(u,y+.6,-15.68,.405,.022,.405,C.recess,10);
      ring(u,y+.62,-15.68,.069,.34,.063,C.oak,6);
      ring(u,y+.86,-15.68,.28,.27,.49,0x34482b,10);
      ring(u,y+1.13,-15.68,.49,.66,.23,0x435733,10);
      ring(u,y+1.79,-15.68,.23,.16,.06,0x576944,10);
    }
    for(let j=0;j<5;j++)part(0,.418,.38+j*.111,2.74,.067,.101,0x835235);
    for(let j=0;j<3;j++)part(0,.59+j*.144,.423,2.74,.12,.045,C.oak);
    // A lattice trellis and trained ivy behind the seat, clear of the sash.
    for(const a of [-1,1]){
      const u=a*3.2;
      for(let i=-2;i<=2;i++)part(u+i*.28,.16,.23,.037,2.91,.042,oxide);
      for(let i=0;i<9;i++)part(u,.34+i*.33,.25,1.22,.035,.04,oxide);
      for(let i=0;i<18;i++){
        const v=u+.39*Math.sin(i*1.67),h=1.33+.084*i;
        ring(x+v,y+h,-15.32,.13,.23,.052,[0x37492c,0x53613b,0x485634][i%3],5,.68);
      }
    }
    for(const a of [-1,1]){
      part(a*.93,.47,.62,.053,.24,.055,C.iron);
      part(a*.93,.71,.58,.082,.057,.54,C.oak);
    }
  }else{
    // The cistern fits the pier between two casements.
    part(2,.01,.16,1.36,1.78,.27,C.plinth);
    part(2,.74,.314,1.1,.92,.074,C.stone);
    part(2,1.78,.2,1.54,.12,.39,C.ivory);
    part(2,1.15,.38,.34,.34,.09,oxide);
    part(2,1.28,.61,.096,.098,.48,bronze);
    part(2,1.17,.817,.105,.12,.1,bronze);
    part(2,.03,.71,2.44,.5,1.04,C.plinth);
    part(2,.53,.71,2.54,.14,1.12,C.stone);
    part(2,.67,.71,2.28,.006,.87,0x536d67);
    for(const a of [-1,1]){
      part(2+a*1.21,.67,.71,.15,.085,1.12,C.ivory);
      part(2,.67,.71+a*.497,2.27,.085,.126,C.ivory);
    }
    // Hooped oak pail on the lip, beside the bronze draw-off cock.
    const px=x+2.9,pz=-15.76;
    part(2.9,.755,.71,.46,.047,1.14,C.oak);
    ring(px,y+.802,pz,.139,.35,.187,0x94643e,12);
    ring(px,y+1.153,pz,.169,.004,.169,C.recess,12);
    for(const h of [.04,.28])ring(px,y+.802+h,pz,.15+h*.14,.032,.155+h*.14,gunmetal,12);
    for(const a of [-1,1])part(2.9+a*.18,1.10,.76,.018,.24,.02,gunmetal);
    part(2.9,1.34,.76,.38,.033,.032,gunmetal);
    part(2,1.37,.56,.037,.15,.037,bronze);
    part(2,1.52,.56,.21,.037,.05,bronze);
    register([x+2,y+.95,-15.8],1.5,()=>{
      surface(16);
      ring(x+2,y+.675,-15.817,.018,.51,.011,0xa0bcb0,5);
      for(const r of [.074,.16,.256])ring(x+2,y+.677,-15.817,r,.005,r+.014,0x9cb3a3,14,.84,false);
    });
  }
}

function innerCourt(face,x,s,courses){
  surface(14);
  box(x,Y-.13,-23,28,.185,16,0xd9c7ab);
  box(x,Y+.054,-23,22,.016,10,0xcdb58f);
  for(let i=1;i<28;i++)for(const z of [-29.5,-16.5]){
    const joint=(d,v)=>[x-14+i+d,Y+.061,z+v];
    quad(joint(-.009,-1.5),joint(.009,-1.5),joint(.009,1.5),joint(-.009,1.5),shade);
  }
  // Staggered limestone flags, with darker courses beside the channel.
  surface(16);
  const seam=(u,z,w,d)=>{
    const a=u-w/2,b=u+w/2,c=z-d/2,f=z+d/2,h=Y+.064;
    quad([a,h,c],[b,h,c],[b,h,f],[a,h,f],shade);
  };
  for(let row=0;row<10;row++){
    const z=-27.5+row;
    seam(x,z-.5,22,.014);
    for(let i=0;i<11;i++){
      const u=x-11+2*i+(row%2);
      seam(u,z,.014,.99);
    }
  }
  for(const a of [-1,1]){
    const u=x+12.9*a;
    box(u,Y+.062,-23,.19,.005,14,C.plinth);
    for(const z of [-27,-19]){
      box(u,Y+.067,z,.37,.012,.56,gunmetal);
      for(let j=-3;j<=3;j++)box(u,Y+.079,z+j*.075,.34,.01,.031,lead);
    }
  }
  courtFinish(x,s);
  const gate=face(x,-31,0);
  passageFront(gate,x,true);
  for(const t of [-1,1]){
    gate.block(t*2.075,0,.01,.65,4.01,.26,C.stone);
    gate.block(t*1.93,0,.14,.29,3.16,.32,C.ivory);
    gate.block(t*1.93,3.04,.17,.49,.13,.43,C.stone);
  }
  const rear=face(x,-15,Math.PI),hall=face(s*17,-23,-s*Math.PI/2);
  gate.block(0,4.035,.18,4.71,.15,.38,C.stone);
  gate.block(0,4.185,.215,4.88,.095,.46,C.ivory);
  gate.block(0,4.28,.23,4.94,.039,.49,lead);
  gate.block(0,3.92,.265,.34,.47,.27,C.ivory);
  passageFront(rear,x,false);
  colonnade(hall,16,4);
  const tower=face(s*44.99,-23,s*Math.PI/2);
  colonnade(tower,16,5,s===1?0:4);
  for(const f of [gate,rear])courses(f,28);
  for(const f of [hall,tower])courses(f,16);
  // Mark the first flight from across the court with a keyed arch.
  const axis=-6.4*s;
  for(const a of [-1,1]){
    tower.block(axis+a*1.375,.03,.12,.29,2.62,.31,C.stone);
    tower.block(axis+a*1.375,2.55,.17,.41,.18,.39,C.ivory);
    tower.block(axis+a*1.375,.04,.15,.38,.35,.38,C.plinth);
  }
  for(let j=0;j<12;j++){
    const arch=(i,r)=>tower.p(axis+(1.23+r)*Math.cos(i*Math.PI/12),
      2.69+(.74+r)*Math.sin(i*Math.PI/12),.31);
    const top=i=>tower.p(axis+1.52*Math.cos(i*Math.PI/12),4,.31);
    quad(arch(j,.29),arch(j+1,.29),top(j+1),top(j),C.ground);
    quad(arch(j,0),arch(j+1,0),arch(j+1,.29),arch(j,.29),j%2?C.ivory:C.stone);
  }
  tower.block(axis+s*1.68,1.66,.23,.18,.56,.14,C.iron);
  tower.block(axis+s*1.68,1.8,.34,.08,.07,.30,bronze);
  watchLamp(tower.p(axis+s*1.68,2.07,.46));
  tower.block(axis,3.36,.34,.29,.5,.24,C.ivory);
  // Retain the blind attic panels behind the stair landing.
  const {surround}=bayCraft(tower,false,true);
  for(const u of [-6.4,-3.2,0,3.2,6.4]){
    surround(u,12.43,.77,14.68,0);
    tower.block(u,12.29,.15,2.18,.14,.34,C.stone);
    tower.block(u,14.91,.16,2.21,.11,.36,C.ivory);
    register(tower.p(u,13.62,.2),2,()=>{
      surface(16);
      for(const side of [-1,1]){
        tower.block(u+side*.67,12.1,.1,.19,.19,.24,C.stone);
        tower.panel(u+side*.59,12.73,.087,.032,1.72,C.ivory);
      }
      tower.panel(u,12.73,.088,1.2,.032,C.ivory);
      tower.panel(u,14.42,.088,1.2,.032,C.ivory);
    });
    tower.panel(u,12.36,.02,1.86,2.48,C.ivory);
    tower.panel(u,12.52,.05,1.54,2.16,C.plinth);
    tower.panel(u,12.61,.08,1.36,1.98,C.ground);
  }
  cornice((u,y,t)=>tower.p(u,y+4.51,t),16,34);
  tower.block(0,15.69,.09,16,.095,.2,C.stone);
  tower.block(0,16.05,.19,16,.25,.39,C.ivory);
  stair(s);
}
export function buildCourtyards(face,courses){
  // The central doors now open directly into the furnished entrance hall.
  // Only the two side passages retain carriage vaults.
  for(const s of [-1,1]){
    const x=31*s;
    courtPassage(x,s);
    vault(x,-42,-31,3.5,Y+.055,.295);
    sceneLayer(courtLayer,s*34,-23,()=>innerCourt(face,x,s,courses));
    surface(16);
    const east=face(x,-42,Math.PI);
    for(const t of [-1,1]){
      east.block(t*1.89,-.28,.21,.28,3.85,.42,C.ivory);
      east.block(t*1.89,3.48,.24,.47,.15,.52,C.stone);
    }
    // Rusticated surrounds and a projecting, weathered hood at the mouth.
    for(const t of [-1,1]){
      east.block(t*1.99,-.275,.23,.49,.52,.49,C.plinth);
      for(let j=0;j<7;j++)east.block(t*1.95,.26+j*.455,.39,.39,.427,.17,j%2?C.ivory:C.stone);
      east.block(t*2.42,1.84,.19,.25,.69,.21,C.iron);
      east.block(t*2.42,2.015,.44,.08,.072,.53,bronze);
      watchLamp(east.p(t*2.42,2.29,.65));
    }
    east.block(0,3.87,.29,4.72,.13,.65,C.ivory);
    east.block(0,4,.29,4.76,.04,.68,lead);
    east.block(0,3.51,.22,4.4,.36,.49,C.stone);
    roofSlab(s*15,Y+11.6,-23,4,.19,16,C.slate);
  }
  promenade();
  surface(0);
}
