// Working interiors of the home farm. Only the occupied range is built.
// The materials, uses of the smaller stores and household goods are inferred.
import {opening} from './yardPlan.js';
import {box,ring,quad,tri,surface,randomStream,tint,TAU} from './mesh.js';

const oak=0x865435, deal=0xc19660, beam=0x5a3e29, iron=0x3c3c38, steel=0x72746c;
const cream=0xf0e6ca, soot=0x2f2722, clay=0xae5834, brick=0xa3563a, stone=0x988976;
const signs=[-1,1];

export function buildFolwark(p,y) {
  const {x,z,w,d,h,kind}=p,long=w>d,W=Math.max(w,d),D=Math.min(w,d);
  const rnd=randomStream(x*701-z*173);
  const wear=randomStream(173*x+233*z);
  // Separate random stream so a repaired board never moves the stored goods.
  function nick(pt,u,v,length,width,angle,col) {
    const a=Math.cos(angle),b=Math.sin(angle);
    tri(pt(u-a*length,v-b*length),pt(u-b*width,v+a*width),
        pt(u+a*length,v+b*length),col);
  }
  surface(0);
  for(const door of p.doors) {
    const frame=opening(p,door),wide=frame.width>2;
    const pt=(u,v,b=.007)=>[frame.x+u*frame.dz-v*frame.dx,y+b,frame.z-u*frame.dx-v*frame.dz];
    // Rounded threshold arrises, rubbed at wheel gauge or in the middle
    // of a cottage step. Scuffs grow shorter towards the clean floor.
    for(const s of (wide?[-1,1]:[0])) {
      for(let i=0;i<(wide?32:13);i++) {
        const a=wear(),t=.736*s+(wear()-.5)*(.17+.22*a);
        nick(pt,t,.71+a*(wide?2.64:1.06),.044+.18*wear()*(1-a),.006+.019*wear(),
          1.52+wear()*.16,i%3===0?0xb79a73:kind==='forge'?0x544a40:0x795e46);
      }
      for(let i=0;i<8;i++)
        nick((a,b)=>pt(a,b,.055),s*.74+(wear()-.5)*.28,.29+.065*wear(),
          .027+.044*wear(),.012,1.45+.29*wear(),i%3?0xc5b69d:0x908271);
    }
  }
  const point=(u,b,v)=>[x+(long?u:-v),y+b,z+(long?v:u)];
  const local=(a,b)=>long?[a,b]:[b,-a];
  const vary=(c,f=.22)=>tint(c,1+f*(rnd()-.5));
  const stripe=[0x9d4131,0x486154,0x394f70,0x88533f][Math.floor(rnd()*4)];
  function block(u,b,v,a,r,c,col=oak,paint=61,angle=0) {
    surface(paint);
    box(...point(u,b,v),a,r,c,col,angle+(long?0:Math.PI/2));
  }
  function round(u,b,v,a,r,t,col,n=10,paint=0,lamp=0) {
    surface(paint,lamp);
    ring(...point(u,b,v),a,r,t,col,n);
  }
  function tie(u,b,v,x,y,z,t,col) {
    const pt=(i,j,k)=>point((i?x:u)+j*t,(i?y:b)+k*t,(i?z:v)-j*t);
    surface(61);
    for(const i of signs) {
      quad(pt(0,i,-1),pt(0,i,1),pt(1,i,1),pt(1,i,-1),col);
      quad(pt(0,-1,i),pt(0,1,i),pt(1,1,i),pt(1,-1,i),col);
    }
  }
  function bench(u,v,a,c,b=.82) {
    for(const i of signs) for(const j of signs)
      block(u+i*(a/2-.1),0,v+j*(c/2-.1),.084,b,.084,beam);
    for(const s of signs) block(u,b-.08,v+s*c*.25,a,.08,c*.5-.008,vary(deal));
    // Tenon the central stretcher into the two short rails.
    const foot=Math.min(.21,b-.16);
    for(const s of signs)block(u+s*(a/2-.1),foot,v,.076,.073,c-.19,oak);
    block(u,foot,v,a-.2,.073,.072,oak);
  }
  function cloth(u,b,v,n) {
    for(let i=0;i<n;i++) {
      const x=u+.025*rnd(),y=b+.054*i;
      block(x,y,v,.52,.054,.41,vary(cream,.1),0);
      for(const s of signs) block(x+s*.19,y,v,.018,.056,.414,stripe,0);
    }
  }
  function wheel(u,b,v,r) {
    const pt=(i,k,t)=>point(u+k*Math.cos(i*TAU/24),b+k*Math.sin(i*TAU/24),v+t);
    surface(61);
    for(let i=0;i<24;i++) {
      for(const s of signs) {
        const f=(a,c,t,col)=>quad(pt(i,a,t),pt(i+1,a,t),pt(i+1,c,t),pt(i,c,t),col);
        f(r-.076,r-.016,s*.062,deal);
        f(r-.016,r,s*.062,iron);
        if(i%2===0) quad(pt(i-.21,.087,s*.02),pt(i+.21,.087,s*.02),
          pt(i+.054,r-.072,s*.02),pt(i-.054,r-.072,s*.02),oak);
      }
      for(const a of [r,r-.076,.09]) {
        const t=a===.09?.16:.062;
        quad(pt(i,a,-t),pt(i+1,a,-t),pt(i+1,a,t),pt(i,a,t),a===r?iron:oak);
      }
    }
    block(u,b-.029,v,.06,.058,.36,iron,0);
  }
  function tools(u,b,v) {
    block(u,b,v,.54,.057,.055,deal,61,.17);
    block(u-.22,b,v-.04,.14,.128,.3,steel,0,.17);
    for(const s of signs) block(u+.36*s,b,v+.23,.67,.031,.03,iron,0,.16*s);
  }

  if(p.loft){
    // The upper deck follows the loading hood on the western elevation.
    const {start,end,width,rise:r,items}=p.loft,top=7.02;
    block((start-W/2)/2,h,0,start+W/2,.17,D,oak,110);
    block((end+W/2)/2,h,0,W/2-end,.17,D,oak,110);
    for(const s of signs){
      block((start+end)/2,h,s*(D+width)/4,end-start,.17,(D-width)/2,oak,110);
      block(s*(W/2-.16),r,0,.32,top-r,D,cream,114);
      block(0,r,s*(D/2-.16),W,top-r,.32,cream,114);
      for(let j=-4;j<=4;j++)if(j){
        const u=j*W/9;
        block(u,5.55,s*7.65,1.43,.82,.085,beam);
        for(const k of [-1,0,1])block(u,5.91+k*.22,s*7.59,1.43,.13,.064,deal);
      }
      const v=s*width/2;
      for(let j=0;j<=4;j++){
        const u=start+j*(end-start)/4;
        block(u,j*r/4,v,.116,1.04,.116,beam);
        block(u,r,v,.116,1.04,.116,beam);
      }
      tie(start,1,v,end,r+1,v,.05,oak);
      block((start+end)/2,r+1,v,end-start,.11,.11,beam);
      block((start+end)/2,r+.49,v,end-start,.075,.075,oak);
    }
    for(let j=0;j<24;j++)
      block(start+(j+.5)*(end-start)/24,0,0,(end-start)/24,(j+1)*r/24,width,oak);
    for(const a of [.48,1])block(start,r+a,0,.12,.11,width,beam);
    block(0,top,0,W,.17,D,beam);
    for(let j=-4;j<=4;j++)block(j*W/9,top-.22,0,.19,.22,D,oak);
    for(const [type,x,z,dx,dz] of items){
      const [u,v]=local(x,z);
      if(type==='winch'){
        block(u,r,v,dz,.23,dx,beam);
        for(const s of signs)block(s*.78,r,v,.17,1.49,.43,oak);
        block(u,r+1.16,v,2,.29,.27,iron,0);
        for(let i=-4;i<=4;i++)block(i*.115,r+1.06,v,.089,.51,.51,deal);
        block(u,r+1.51,v,.048,1.28,.048,oak);
        // Iron crank and wooden grip on the end of the spindle.
        block(1.04,r+1.12,v,.14,.34,.34,steel,0);
        block(1.14,r+.81,v,.088,.53,.102,iron,0);
        block(1.29,r+.82,v,.28,.092,.092,deal);
        block(u,6.81,-7.13,.16,.21,1.63,beam);
        for(const s of signs)block(s*.73,r, -7.6,1.43,2.57,.1,oak);
        continue;
      }
      for(const t of signs){
        block(u+t*dz/2,r,v,.09,1.14,dx,vary(deal));
        block(u,r,v+t*dx/2,dz,1.14,.09,oak);
        block(u,r+1.11,v+t*dx/2,dz,.09,.14,deal);
      }
      block(u,r,v,dz-.09,.6+wear()*.47,dx-.09,u<0?0xb09860:0xc8a763,117);
      const side=Math.sign(v),label=v-side*(dx/2+.05);
      block(u,r+.73,label,.54,.23,.027,cream,0);
      for(let j=0;j<3;j++)
        block(u-.08*(j%2),r+.781+j*.05,label-side*.014,j%2?.21:.38,.011,.005,beam,0);
      // The scoop hangs from a peg on the unsealed bin.
      if(type==='corn'&&Math.abs(u)<6){
        const at=u+.71;
        block(at,r+.96,label-side*.05,.058,.054,.26,beam);
        block(at,r+.48,label-side*.09,.075,.52,.052,deal);
        block(at,r+.27,label-side*.09,.32,.27,.054,oak);
        for(const t of signs)block(at+t*.143,r+.27,label-side*.15,.037,.27,.13,deal);
        block(at,r+.51,label-side*.15,.31,.04,.13,deal);
      }
      if(type==='seed'){
        block(u,r+1.2,v,dz,.11,dx+.21,beam);
        block(u,r+1.02,v-Math.sign(v)*(dx/2+.08),.18,.34,.11,iron,0);
      }
    }
  }
  if(kind==='glass') {
    for(const s of signs) {
      for(let i=-12;i<=12;i++) tie(i*1.27,3.055,0,i*1.27,1.93,3.92*s,.029,cream);
      block(0,2.57,1.53*s,W-.69,.1,.087,cream);
      // Return the heating circuit at the ends of the benches. Keep the
      // cross aisle clear where the garden door meets the central walk.
      for(const t of signs) {
        for(const b of [.25,.44]) block(t*8.5,b,1.94*s,12.45,.126,.127,iron,0);
        for(const u of [2.275,14.725]) block(t*u,.25,1.94*s,.126,.31,.127,iron,0);
      }
    }
    block(0,2.95,0,W-.67,.148,.16,cream);
  } else {
    const n=Math.ceil(W/3.2);
    for(let j=0;j<n;j++){
      const u=W*((j+.5)/n-.5);
      if(p.loft&&u>p.loft.start-.1&&u<p.loft.end+.1){
        for(const s of signs)block(u,h-.19,s*(D+p.loft.width)/4,.17,.19,(D-p.loft.width)/2-.15,vary(beam));
      }else block(u,h-.19,0,.17,.19,D-.65,vary(beam));
    }
    for(const s of signs) block(0,h-.35,s*D*.245,W-.65,.189,.23,beam);
    if(kind==='cottage') {
      // A small cross and cut herbs on the passage side of the partition.
      block(-1.852,1.49,2.56,.044,.53,.07,beam);
      block(-1.852,1.82,2.56,.047,.064,.344,beam);
      block(1.82,1.91,-3.1,.125,.084,2.15,oak);
      for(let i=0;i<6;i++) {
        const z=-3.93+i*.33;
        block(1.72,1.89,z,.15,.04,.04,beam);
        round(1.66,1.59,z,.045,.34,.022,deal,5);
        round(1.66,1.32+rnd()*.07,z,.142,.33,.039,vary(0x7b713b,.55),7);
      }
      for(const t of signs) {
        const x=t*5.45,z=t>0?3.48:-1.31;
        block(x,.004,z,3.49,.013,1.12,stripe,0);
        for(let j=-8;j<=8;j++)
          block(x+j*.19,.017,z,Math.abs(j)>6?.061:.018,.003,1.11,vary(cream),0);
        for(let j=0;j<12;j++) for(const k of signs)
          block(x+k*1.77,.008,z-.5+.091*j,.13,.009,.036,deal,0);
      }
    }
    if(kind==='barn'||kind==='shed') {
      // Vertical weatherboarding, with small variations between sawn boards.
      for(const s of signs) {
        const side=(long?'z':'x')+((long?s:-s)>0?'+':'-');
        const doors=p.doors.filter(a=>a[0]===side);
        for(let u=-W*.5+.48;u<W*.5-.47;u+=.233) {
          if(doors.some(([,a,b])=>Math.abs(a-u)<b/2+.14)) continue;
          const pt=(i,j)=>point(u+i*.112,j?h-.22:.04,s*(D*.5-.34));
          quad(pt(-1,0),pt(1,0),pt(1,1),pt(-1,1),vary(oak,.35));
        }
      }
    }
  }
  for(const coords of p.lamps) {
    const [u,v]=local(...coords),b=Math.min(h-.57,kind==='cottage'?2.16:3.03);
    block(u,b+.28,v,.023,h-b-.28,.023,iron,0);
    round(u,b,v,.147,.067,.121,iron);
    round(u,b+.067,v,.107,.196,.109,0xffdc97,10,0,121);
    round(u,b+.263,v,.147,.09,.068,iron);
    for(const s of signs) block(u+s*.114,b+.033,v,.019,.256,.022,iron,0);
  }
  for(const [type,x,z,dx,dz] of p.items) {
    const [u,v]=local(x,z),a=long?dx:dz,c=long?dz:dx,s=Math.sign(v)||1;
    // Sweepings cling to the edges of bins and bales. At the forge the
    // hammer scale falls close to the stump, with a few bright flakes.
    const straw=['sheaves','flail','hay'].includes(type);
    const grain=type==='sacks'||type==='bin';
    const scale=type==='anvil'||type==='hearth'||type==='coal';
    const chips=type==='boards'||(type==='work'&&kind!=='forge');
    if(straw||grain||scale||chips) {
      surface(0);
      const pt=(i,j)=>point(i,.006,j);
      for(let i=0;i<(scale?95:42);i++) {
        const e=wear(),t=wear()*TAU;
        const du=(wear()-.5)*a,dv=-s*(c/2+.025+.92*e*e);
        const r=.4+.87*e;
        const A=type==='anvil'?u+Math.cos(t)*r:u+du,B=type==='anvil'?v+Math.sin(t)*r:v+dv;
        if(Math.abs(A)>W/2-.56||Math.abs(B)>D/2-.56) continue;
        const length=straw?.05+.145*wear():chips?.026+.065*wear():scale?.009+.023*wear():.012;
        const col=straw?0xd8b66d:grain?0xe1bb71:chips?0xc09a6a:i%9?0x423b36:0x908c81;
        nick(pt,A,B,length,straw?.009:chips?.018:.007,wear()*TAU,tint(col,.71+.56*wear()));
      }
    }
    if(type==='work'||type==='ledger') {
      surface(0);
      const pt=(i,j)=>point(i,.824,j);
      for(let i=0;i<24;i++)
        nick(pt,u+(wear()-.5)*a*.76,v+(wear()-.5)*c*.67,.045+.085*wear(),.006,
          wear()*2.4,i%3?0x835e39:0xd4ae73);
    }
    switch(type) {
      case 'milk':
      case 'cheese': {
        // Milk stands in shallow setting pans on the coolest stone slab.
        // On the other side of the partition the curds drain on slats.
        const pans=type==='milk';
        for(const j of [-1,0,1]) block(u+j*(a/2-.27),0,v,.28,.76,c-.19,brick,37);
        block(u,.76,v,a,.12,c,pans?stone:deal,pans?16:61);
        if(!pans)for(let j=0;j<35;j++)block(u+a*((j+.5)/35-.5),.88,v,.14,.04,c,oak);
        for(let j=0;j<8;j++) {
          const x=u+a*((j+.5)/8-.5),z=v+(j%2?.12:-.13);
          if(pans){
            round(x,.88,z,.29,.16,.42,clay,12);
            round(x,1.041,z,.388,.006,.388,cream,12);
            round(x,.9,z,.315,.027,.341,0xd4aa74,12);
          } else {
            round(x,.92,z,.297,.19,.302,vary(0xe7c277),12);
            round(x,1.11,z,.302,.03,.281,0xf2d999,12);
          }
        }
        break;
      }
      case 'churn':
        round(u,0,v,.35,.94,.236,deal,12,61);
        for(const b of [.11,.67,.88])round(u,b,v,.36-.12*b,.045,.356-.12*b,iron,12);
        round(u,.94,v,.265,.047,.269,oak,12,61);
        round(u,.987,v,.031,.79,.032,beam);
        block(u,1.74,v,.38,.061,.067,deal);
        break;
      case 'mangle':
        bench(u,v,a,c);
        for(const t of signs){
          block(u+t*.89,.82,v,.12,.81,.18,iron,0);
          round(u+t*.89,1.63,v,.05,.18,.05,steel);
          block(u+t*.89,1.81,v,.28,.044,.047,beam);
        }
        // Pair of horizontal rollers and the leading edge of a sheet.
        for(const b of [1.01,1.345]) for(let j=0;j<12;j++){
          const pt=(i,t)=>point(u+t*.845,b+.165*Math.sin(i*TAU/12),v+.165*Math.cos(i*TAU/12));
          quad(pt(j,1),pt(j+1,1),pt(j+1,-1),pt(j,-1),deal);
        }
        quad(point(u-.61,1.175,v),point(u+.61,1.175,v),point(u+.61,.83,v+.72),point(u-.61,.83,v+.72),cream);
        block(u,.36,v+.72,1.22,.47,.02,cream,0);
        for(const t of signs) block(u+t*.51,.36,v+.733,.026,.47,.01,stripe,0);
        block(u+1.059,1.342,v,.32,.057,.058,steel,0);
        block(u+1.177,1.343,v,.063,.33,.056,iron,0);
        block(u+1.177,1.66,v,.067,.062,.29,oak);
        break;
      case 'manger':
        block(u,.004,v,a,.09,c,0xb38d50,117);
        for(const t of signs)block(u,.09,v+s*(.98+.29*t),a,.46,.062,deal);
        block(u,.09,v+.98*s,a,.37,.51,0xb79c58,117);
        for(let i=-4;i<=4;i++){
          const x=u+(a-.14)*i/8;
          block(x,.09,v+s*.55,.11,1.63,.11,beam);
          block(x,.58,v,.069,.089,2.7,oak);
          tie(x,1.22,v+s*.55,x,.58,v-s*1.31,.048,deal);
        }
        block(u,1.54,v+s*.55,a,.13,.13,deal);
        break;
      case 'tack':
        // Draft collars on wooden pegs with paired hanging traces.
        for(const t of signs)block(u+t*(a/2-.13),0,v,.125,2.41,.12,beam);
        block(u,2.18,v,a,.17,.14,deal);
        for(let j=0;j<6;j++){
          const x=u+(j-2.5)*1.21;
          block(x,2.18,v-.136,.086,.094,.34,oak);
          for(let i=0;i<14;i++){
            const arc=(q,r)=>point(x+.34*r*Math.cos(q*TAU/14),1.68+.55*r*Math.sin(q*TAU/14),v-.17);
            quad(arc(i,1),arc(i+1,1),arc(i+1,.72),arc(i,.72),j%2?0x503224:0x33251f);
          }
          for(const t of signs){
            block(x+t*.264,.38,v-.203,.052,1.23,.067,beam);
            block(x+t*.264,.54,v-.209,.089,.09,.076,0xb28a4b,0);
          }
        }
        break;
      case 'post':
        if(kind==='glass') block(u,0,v,.1,2.57,.1,cream);
        else {
          block(u,0,v,a,.35,c,stone,16);
          block(u,.35,v,.28,h-.67,.28,beam);
          block(u,h-.52,v,.72,.17,.36,oak);
          surface(0);
          for(const t of signs) {
            const face=(i,b)=>point(u+i,b,v+t*.144);
            for(let i=0;i<15;i++)
              nick(face,.21*(wear()-.5),.46+wear()*.65,.03+.085*wear(),.009,1.46+wear()*.21,
                i%4?0x966840:0x382a1f);
          }
          if(kind==='barn'&&u<0&&v<0){
            // Three-tined fork resting on the plinth, clipped to the post.
            block(u+.17,1.41,v,.079,.062,.158,iron,0);
            block(u+.17,.68,v,.051,1.52,.051,deal);
            block(u+.17,.638,v,.04,.05,.306,iron,0);
            for(const j of [-1,0,1])block(u+.17,.35,v+j*.14,.022,.294,.024,steel,0);
          }
          for(const t of signs) tie(u,h-1.34,v,u+t*1.02,h-.38,v,.07,oak);
        }
        break;
      case 'bin': {
        for(const t of signs) {
          for(let i=0;i<6;i++) {
            block(u,i*.235,v+t*(c/2-.04),a,.228,.08,vary(deal));
            block(u+t*(a/2-.04),i*.235,v,.08,.228,c-.16,vary(oak));
          }
          for(const j of [-1,0,1]) block(u+j*(a/2-.14),0,v+t*(c/2-.086),.138,1.47,.163,beam);
        }
        const b=.42+rnd()*.74,col=vary(0xd9ad56);
        block(u,0,v,a-.17,b,c-.17,col,0);
        const pt=(i,j)=>point(u+i*(a/2-.09),b,v+j*(c/2-.09));
        for(const t of signs) {
          tri(pt(-1,t),pt(1,t),point(u,b+.46,v),vary(col));
          tri(pt(t,-1),pt(t,1),point(u,b+.46,v),vary(col));
        }
        block(u,1.03,v-s*(c/2+.01),.36,.21,.02,soot,0);
        for(let j=0;j<3;j++) block(u-.075+j*.061,1.077,v-s*(c/2+.025),.016,.113,.012,cream,0);
        break;
      }
      case 'sacks':
      case 'casks': {
        const sacks=type==='sacks',n=Math.floor(a/.79),m=Math.max(1,Math.floor(c/.82));
        block(u,0,v,a,.13,c,beam);
        for(let i=0;i<n;i++) for(let j=0;j<m;j++) {
          if(rnd()<.16) continue;
          const x=u+a*((i+.5)/n-.5),z=v+c*((j+.5)/m-.5);
          if(sacks) {
            const col=vary(0xd8b87e),b=.76+rnd()*.25;
            round(x,.13,z,.26,.44,.357,col,8);
            round(x,.57,z,.357,b-.57,.079,col,8);
            round(x,b,z,.086,.049,.082,beam,8);
            round(x,b+.049,z,.08,.087,.163,col,8);
            round(x,.54,z,.363,.04,.362,stripe,8);
          } else {
            round(x,.13,z,.31,.49,.381,oak,12,61);
            round(x,.62,z,.381,.49,.31,oak,12,61);
            for(const b of [.16,.4,.84,1.065]) {
              const r=.33+.136*(.49-Math.abs(.62-b));
              round(x,b,z,r,.049,r,iron,12);
            }
            round(x,1.111,z,.284,.012,.284,deal);
            round(x+.17,1.123,z,.044,.018,.044,beam);
          }
        }
        break;
      }
      case 'scale':
        block(u,0,v,1.89,.15,.98,beam);
        block(u-.77,.15,v,.14,1.18,.14,iron,0);
        block(u-.36,1.28,v,1.28,.075,.078,iron,0);
        block(u-.1,1.225,v,.18,.18,.148,steel,0);
        for(let i=0;i<12;i++) block(u-.67+i*.044,1.3,v,.015,.041,.084,cream,0);
        for(let i=0;i<3;i++) round(u+.45,.15,v+(i-1)*.26,.116,.14+i*.05,.09,iron);
        break;
      case 'iron':
      case 'boards':
      case 'crates':
        for(const t of signs) block(u+t*a*.33,0,v,.168,.17,c,beam);
        if(type==='crates') {
          const n=Math.floor(a/1.05);
          // Each stack bears on continuous runners across both sleepers.
          for(const k of signs)block(u,.17,v+k*c*.28,a,.066,.14,oak);
          for(let i=0;i<n;i++) for(let j=0;j<(i%3)+1;j++) {
            const x=u+a*((i+.5)/n-.5),b=.236+j*.76;
            block(x,b,v,a/n-.08,.76,c-.16,vary(deal));
            for(const t of signs) for(const k of signs)
              block(x+k*(a/n*.5-.13),b,v+t*(c*.5-.05),.095,.779,.079,oak);
          }
        } else {
          const bars=type==='iron';
          for(let j=0;j<7;j++) for(let i=0;i<5;i++)
            block(u,.17+j*.104,v+c*((i+.5)/5-.5),a*(.88+.12*rnd()),.104,
              bars?.127:c/5-.016,bars?vary(steel):vary(deal),bars?0:61);
        }
        break;
      case 'hay':
      case 'coal': {
        const hay=type==='hay',col=hay?0xcaa34d:0x393430;
        // The small household hayloft stands above two feed chests.
        // The barns elsewhere have the full height of the bay.
        const floor=hay&&p.id==='store1'?1.82:0;
        if(floor) {
          for(const t of signs) {
            block(u+t*a*.24,0,v,a*.45,1.11,c-.47,oak);
            block(u+t*a*.24,1.11,v,a*.46,.074,c-.43,deal);
            for(const k of signs) block(u+t*(a*.5-.08),0,v+k*(c*.5-.08),.136,floor,.136,beam);
            block(u+t*.249,0,v+c*.5,.061,floor+.32,.063,oak);
          }
          for(let k=1;k<8;k++) block(u,k*.25,v+c*.5,.5,.053,.061,deal);
          block(u,floor-.104,v,a,.104,c,beam);
        }
        const n=Math.ceil(a/1.3),m=Math.ceil(c/1.4);
        for(let i=0;i<n;i++) for(let j=0;j<m;j++) {
          const x=u+a*((i+.5)/n-.5),z=v+c*((j+.5)/m-.5);
          const b=hay?(h-floor)*(.51+.24*rnd()):.63+.53*rnd();
          const dx=a/n*.5,dz=c/m*.5;
          const corners=([-1,1].flatMap(t=>[-1,1].map(k=>[t,k])));
          const start=corners.map(([t,k])=>point(x+t*dx,floor,z+k*dz));
          const shoulder=corners.map(([t,k])=>point(x+t*dx,floor+b*.84,z+k*dz));
          const peak=point(x+dx*(rnd()-.5),floor+b,z+dz*(rnd()-.5));
          surface(0);
          for(const [l,r] of [[0,1],[1,3],[3,2],[2,0]]) {
            quad(start[l],start[r],shoulder[r],shoulder[l],vary(col));
            tri(shoulder[l],shoulder[r],peak,vary(col,.39));
            if(!hay) continue;
            // Torn edges and loose stalks, drawn only on the four outer faces.
            const [t,k]=corners[l],[q,g]=corners[r];
            if((q===t?i!==(t<0?0:n-1):j!==(k<0?0:m-1))) continue;
            const pt=(f,y,e)=>point(x+(dx+e)*(t+(q-t)*f),floor+y,z+(dz+e)*(k+(g-k)*f));
            for(let step=0;step<24;step++) {
              const y=.08+rnd()*(b*.83-.14),f=rnd()*.47,tip=rnd()*.15;
              tri(pt(f,y,.003),pt(f+.42,y+tip,.041),pt(f+.06,y+.053,.017),vary(col,.74));
            }
          }
        }
        break;
      }
      case 'sheaves': {
        const n=Math.floor(a/.63),m=Math.floor(c/.63);
        for(let i=0;i<n;i++) for(let j=0;j<m;j++) {
          const x=u+a*((i+.5)/n-.5),z=v+c*((j+.5)/m-.5);
          const col=vary(0xc79c4a),b=.89+.26*rnd();
          round(x,0,z,.315,.55,.15,col,7);
          round(x,.55,z,.15,b-.55,.278,col,7);
          round(x,.507,z,.172,.073,.17,beam,7);
          round(x,b,z,.28,.21,.17,vary(0xe0b963),7);
          for(let k=0;k<9;k++) {
            const dx=Math.cos(k*2.399),dz=Math.sin(k*2.399);
            tri(point(x+.164*dx,.516,z+.164*dz),
              point(x+.28*dx+.033*dz,b+.31*rnd(),z+.28*dz-.033*dx),
              point(x+.31*dx,b+.12,z+.31*dz),vary(0xe1ba64,.57));
          }
        }
        break;
      }
      case 'wheels':
        for(let i=0;i<Math.floor(a/1.57);i++) {
          const r=.55+rnd()*.21;
          wheel(u-a*.5+.8+i*1.57,r,v,r);
        }
        block(u,.18,v+s*.17,a,.14,.14,beam);
        for(const t of signs) block(u+t*(a*.5-.07),0,v+s*.17,.14,.4,.14,beam);
        break;
      case 'flail':
        bench(u,v,a,c,.5);
        block(u,.5,v,1.7,.047,.05,deal);
        block(u+.49,.5,v-.11,.79,.075,.076,oak,61,.26);
        for(const x of [.763,.81])block(u+x,.5,v-.022,.022,.084,.133,beam);
        break;
      case 'screen':
        block(u,0,v,a,1.18,c,brick,37);
        for(const t of signs)block(u,1.18,v+t*(c/2-.12),a,h-1.18,.24,beam);
        for(let j=0;j<5;j++)block(u,1.18+j*.31,v,a,.22,c-.44,vary(oak));
        block(u,2.63,v,.25,.13,c,beam);
        break;
      case 'hearth':
        block(u,0,v,a,.8,c,brick,37);
        block(u,.8,v,a,.121,c,soot,0);
        for(const t of signs) block(u+t*1.14,.92,v,.42,1.39,c,brick,37);
        block(u,.92,v+.94,1.96,1.31,.45,soot,37);
        block(u,2.17,v,a,.16,c,iron,0);
        for(let i=0;i<9;i++) block(u,2.33+i*.128,v,a-i*.18,.128,c-i*.15,iron,0);
        block(u,3.48,v,1.14,h-3.48,1.12,brick,37);
        for(let i=0;i<30;i++) {
          surface(0,i%3===1?120:0);
          ring(...point(u+rnd()-.5,.92,v+rnd()-.71),.135,.065+rnd()*.094,.088,
            i%3===1?0xff6520:soot,6);
        }
        // Soot follows the draught up both cheeks. The outer corners are
        // still red, with a few individual firebricks replaced at the lip.
        for(const t of signs) {
          for(let j=0;j<8;j++) {
            const b=.93+j*.151;
            block(u+t*.932,b,v-.22,.021,.143,c-.52,tint(0x684334,1-.072*j),37);
            block(u+t*1.035,b,v-c/2-.008,.185+.09*wear(),.143,.02,
              tint(j===1?0x99583e:0x77422b,1-.064*j),37);
          }
          for(let j=0;j<14;j++) {
            const a=u+t*(.95+.326*wear()),l=.056+.23*wear();
            tri(point(a,2.168,v-c/2-.024),point(a+.062,2.168,v-c/2-.024),
                point(a+.03,2.168-l,v-c/2-.024),0x462f26);
          }
        }
        for(let j=0;j<11;j++) {
          const a=u+(j-5)*.241;
          block(a,.69,v-c/2-.014,.232,.102,.029,tint(0x814631,.76+.46*wear()),37);
        }
        tools(u,.921,v-.879);
        break;
      case 'bellows':
        for(const t of signs) block(u+t*.55,0,v,.124,1.3,.15);
        for(let j=0;j<7;j++) {
          const b=.65+j*.086;
          block(u,b,v,1.14-(j%2)*.13,.086,1.76,j===0||j===6?oak:j%2?soot:0x724132);
        }
        block(u,1.245,v+.32,.088,.11,1.4,deal);
        break;
      case 'anvil':
        round(u,0,v,.36,.57,.317,beam,14,61);
        for(const b of [.09,.44]) round(u,b,v,.37-b*.075,.052,.366-b*.075,iron,14);
        block(u,.57,v,.55,.09,.34,iron,0);
        block(u,.66,v,.34,.19,.192,iron,0);
        block(u,.85,v,.65,.13,.256,steel,0);
        block(u,.976,v,.648,.009,.252,0x98968a,0);
        for(let j=0;j<26;j++)
          nick((i,k)=>point(i,.987,k),u+.5*(wear()-.5),v+.18*(wear()-.5),.016+.029*wear(),
               .006,wear()*TAU,j%3?0x686761:0xbab8a9);
        for(let i=0;i<4;i++) block(u+.34+i*.037,.88+i*.009,v,.039,.09-i*.017,.196-.042*i,steel,0);
        break;
      case 'work':
      case 'ledger':
      case 'linen':
        bench(u,v,a,c);
        if(type==='work') {
          tools(u,.82,v);
          if(kind==='saddler') {
            for(const t of signs)for(let j=-1;j<=1;j++){
              const x=u+t*1.7,z=v+j*.23;
              block(x,.82,z,1.59,.026,.084,j?beam:0x85462f,0);
              for(const k of signs){
                block(x+.78,.846,z+k*.06,.147,.017,.017,steel,0);
                block(x+.78+k*.065,.846,z,.017,.017,.123,steel,0);
              }
            }
          } else if(a>=3) {
            for(let j=0;j<3;j++)block(u+.97,.82+j*.046,v,.33,.046,.77-j*.075,j%2?oak:deal);
          }
          for(const t of signs) {
            block(u+t*(a/2-.19),.82,v,.177,.16,.31,iron,0);
            block(u+t*(a/2-.19),.98,v,.21,.044,.34,steel,0);
          }
        } else if(type==='ledger') {
          block(u,.82,v,.67,.069,.46,0x513a2b);
          for(const t of signs) {
            block(u+t*.16,.89,v,.31,.016,.44,cream,0);
            for(let j=0;j<9;j++) block(u+t*.16,.906,v-.16+j*.035,.21*rnd()+.04,.002,.006,beam,0);
          }
          round(u+.6,.82,v-.17,.079,.14,.061,soot);
          tie(u+.6,.94,v-.17,u+.73,1.23,v-.17,.009,deal);
        } else {
          const n=a<3?1:2;
          for(let i=-n;i<=n;i++) if(i) cloth(u+i*.69,.82,v,2+Math.floor(6*rnd()));
          block(u,.82,v,.34,.084,.18,iron,0);
          for(const j of signs) block(u+j*.094,.904,v,.029,.095,.037,iron,0);
          block(u,.997,v,.236,.031,.038,beam);
        }
        break;
      case 'tools':
        for(const t of signs) block(u+t*(a/2-.13),0,v,.146,2.07,.146,beam);
        for(const b of [.54,1.36]) block(u,b,v,a,.12,.149);
        for(let i=0;i<Math.floor(a/.68);i++) {
          const x=u-a*.5+.4+i*.68;
          block(x,0,v-s*.121,.053,1.48+rnd()*.47,.053,deal);
          if(i%2) {
            block(x,.12,v-s*.122,.32,.075,.071,steel,0);
            for(let j=-3;j<=3;j++) block(x+j*.051,0,v-s*.121,.021,.121,.045,iron,0);
          } else block(x,0,v-s*.121,.23,.38,.059,steel,0);
        }
        break;
      case 'copper':
        block(u,0,v,a,1,c,brick,37);
        block(u,1,v-.63,.8,h-1,.59,brick,37);
        block(u,.18,v+c*.5,.56,.45,.055,iron,0);
        block(u,.29,v+c*.5+.036,.32,.085,.039,soot,0);
        round(u,1,v+.18,.56,.176,.613,0xd38245,18);
        round(u,1.176,v+.18,.584,.006,.582,0x859594,18);
        break;
      case 'tub': {
        const r=a*.46;
        round(u,0,v,r*.86,.71,r,oak,14,61);
        for(const b of [.09,.56,.698]) round(u,b,v,r*(.9+.19*b),.037,r*(.9+.19*b),iron,14);
        round(u,.736,v,r*.929,.004,r*.929,0x6e8784,14);
        if(kind==='laundry') {
          block(u,.74,v,.38,.077,.83,deal,61,.21);
          for(let i=-4;i<=4;i++) block(u-i*.014,.817,v+i*.066,.34,.019,.035,oak,61,.21);
        }
        break;
      }
      case 'rail':
        for(const t of signs) block(u+t*(a/2-.066),0,v,.092,2.29,.091,beam);
        block(u,2.18,v,a,.078,.082,oak);
        for(let i=0;i<5;i++) {
          const x=u-2.61+i*1.28,b=.5+rnd()*.74;
          block(x,b,v,1.14,2.266-b,.054,vary(cream,.12),0);
          block(x,b+.097,v,1.14,.028,.058,stripe,0);
          for(const t of signs) block(x+.45*t,2.18,v,.039,.15,.087,deal);
        }
        break;
      case 'partition':
        block(u,0,v,a,h,c,cream,30);
        block(u,0,v,a+.043,.19,c,beam);
        block(u,0,s*1.125,a+.084,2.14,.129,oak);
        if(s===1) {
          block(u,2.13,0,a,h-2.13,2.28,cream,30);
          block(u,2.05,0,a+.068,.129,2.46,oak);
        }
        break;
      case 'pegs':
        block(u-.22,1.65,v,.098,.17,c,oak);
        for(let j=-2;j<=2;j++){
          const z=v+j*.43;
          block(u-.063,1.72,z,.26,.043,.043,deal);
          if(j%2===0) {
            const colour=j===0?cream:stripe;
            block(u,1.57,z,.055,.2,.067,colour,0);
            block(u,1.36,z,.126,.23,.34,colour,0);
            block(u,.62,z,.114,.75,.32,colour,0);
            for(const t of signs)block(u+.053,.62,z+t*.097,.032,.83,.044,tint(colour,.81),0);
          }
        }
        break;
      case 'washstand':
        bench(u,v,a,c);
        round(u,.82,v-.29,.17,.166,.307,clay,12);
        round(u,.986,v-.29,.274,.005,.274,0x899a93,12);
        round(u,.82,v+.36,.11,.19,.156,clay);
        round(u,1.01,v+.36,.156,.092,.073,clay);
        round(u,1.102,v+.36,.073,.067,.087,clay);
        round(u,1.169,v+.36,.068,.004,.068,soot);
        for(const b of [.957,1.103])block(u-.164,b,v+.36,.174,.025,.031,clay,0);
        block(u-.24,.957,v+.36,.025,.17,.031,clay,0);
        block(u,.283,v,.64,.057,.64,deal);
        cloth(u,.34,v,2);
        break;
      case 'cradle':
        for(const t of signs) {
          const x=u+t*.54;
          block(x,.079,v,.067,.526,.61,deal);
          const pt=(k,q)=>point(x,.035*k*k+.093*q,v+k*.19);
          for(let j=-2;j<2;j++) quad(pt(j,0),pt(j+1,0),pt(j+1,1),pt(j,1),beam);
          block(u,.2,v+t*.28,1.08,.28,.05,oak);
        }
        block(u,.189,v,1.02,.19,.51,cream,0);
        block(u+.17,.379,v,.68,.076,.492,stripe,0);
        break;
      // Details recalled in Chapter I, in the first cottage at the farm.
      case 'barrow':
        wheel(u-.487,.199,v,.199);
        for(const k of signs) {
          block(u,.197,v+k*.156,1.37,.062,.059,deal);
          block(u+.204,0,v+k*.156,.062,.211,.063,oak);
          block(u-.079,.293,v+k*.209,.776,.223,.044,0x53746a);
          block(u-.074+k*.367,.295,v,.056,.215,.412,oak);
        }
        block(u-.079,.252,v,.778,.051,.43,oak);
        break;
      case 'sewing':
        bench(u,v,a,c);
        cloth(u-.56,.82,v,3);
        for(let j=0;j<4;j++) {
          const x=u+.184+.251*(j%2),z=v+.25*Math.floor(j/2)-.13;
          const blue=j%3?0x3c6082:0x516f91;
          round(x,.82,z,.116,.154,.091,blue,12);
          round(x,.974,z,.092,.042,.047,blue,12);
          for(let i=0;i<4;i++)round(x,.857+i*.024,z,.112,.007,.113,0x6e8496,9);
        }
        block(u+.71,.82,v,.062,.019,.531,deal);
        break;
      case 'boots':
        for(const k of signs) {
          const x=u+.128*k;
          block(x,0,v,.174,.06,.324,soot,0);
          block(x,.06,v,.164,.081,.32,0x533825,0);
          round(x,.097,v+.076,.092,.226,.099,0x493522);
          round(x,.323,v+.076,.076,.006,.076,soot);
        }
        break;
      case 'spindle':
        bench(u,v,1.26,.39,.32);
        wheel(u-.207,.819,v,.409);
        for(const t of signs) block(u-.21,.32,v+t*.13,.053,.58,.056,oak);
        block(u+.46,.32,v,.073,1.12,.066,deal);
        round(u+.46,1.13,v,.095,.32,.137,cream);
        round(u+.46,1.45,v,.137,.118,.027,cream);
        break;
      case 'bench':
        bench(u,v,a,c,.46);
        break;
      case 'table':
        bench(u,v,a,c);
        block(u,.82,v,.57,.017,c+.04,cream,0);
        for(const t of signs) {
          block(u,.58,v+t*(c/2+.014),.57,.25,.017,cream,0);
          for(const b of [.607,.634]) block(u,b,v+t*(c/2+.014),.571,.012,.02,stripe,0);
        }
        round(u,.837,v-.215,.146,.068,.166,0xba7839,12);
        round(u,.905,v-.215,.166,.065,.104,0xca8747,12);
        for(let i=-1;i<=1;i++) block(u+i*.052,.97,v-.215,.014,.002,.097,0xf2c88c,0,.29);
        for(const t of signs) {
          round(u+t*.6,.82,v,.113,.053,.182,clay);
          round(u+t*.6,.873,v,.156,.007,.155,cream);
          round(u+t*.12,.837,v+.156,.076,.18,.088,0x97734d);
          // Two carved spoons flank the loaf.
          block(u+t*.657,.82,v+.264,.298,.018,.038,deal,61,.16*t);
          round(u+t*.49,.82,v+.237,.059,.026,.051,deal,7);
        }
        block(u+.375,.82,v-.193,.047,.024,.213,beam);
        block(u+.375,.82,v-.366,.076,.012,.144,steel,0);
        break;
      case 'stove':
      case 'range': {
        const tall=type==='stove',b=tall?1.87:.86;
        block(u,0,v,a,b,c,tall?0x79907a:cream,30);
        for(let i=0;i<b/.24;i++) block(u,i*.24,v,a+.021,.025,c+.021,tall?0x526957:stone,0);
        block(u,b,v,a+.067,.088,c+.064,tall?cream:iron,0);
        block(u,.22,v+c/2,.54,.36,.068,iron,0);
        block(u,.365,v+c/2+.052,.26,.045,.063,steel,0);
        block(u,b+.088,v-.31,.55,h-b-.088,.57,cream,30);
        // Oven damper, brass knob and ceramic joints.
        if(tall){
          for(const t of signs)for(let j=0;j<4;j++)
            block(u+t*a/2,0,v+(j-1.5)*c/4,.006,b,.012,0x526957,0);
          block(u,.873,v+c/2,.45,.316,.052,iron,0);
          block(u+.152,1.011,v+c/2+.063,.043,.046,.111,0xc4a35c,0);
        }
        if(!tall) for(const t of signs) {
          round(u+t*.57,.948,v,.21,.28,.25,iron);
          round(u+t*.57,1.228,v,.25,.062,.06,steel);
        }
        break;
      }
      case 'bed':
        block(u,.32,v,a,.16,c,oak);
        block(u,.48,v,a-.09,.21,c-.12,cream,0);
        block(u,.69,v-.73,.77,.136,.44,cream,0);
        block(u,.69,v+.25,a-.04,.091,c-.57,stripe,0);
        for(const t of signs) {
          block(u,.21,v+t*(c/2-.05),a,t<0?.83:.49,.081,oak);
          for(const j of signs) block(u+j*(a/2-.058),0,v+t*(c/2-.05),.083,t<0?1.12:.82,.094,deal);
          block(u,.781,v+.7+t*.062,a-.04,.007,.035,cream,0);
        }
        break;
      case 'chest':
        block(u,0,v,a,.667,c,stripe);
        block(u,.667,v,a+.044,.071,c+.045,oak);
        for(const t of signs) block(u,0,v+t*.53,a+.029,.746,.057,iron,0);
        cloth(u,.738,v,2);
        const face=u-Math.sign(u)*(a/2+.014);
        block(face,.546,v,.047,.167,.105,iron,0);
        round(face,.478,v,.048,.084,.048,0xb28a4b,7);
        break;
      case 'shelf':
        for(const t of signs) block(u,0,v+t*(c/2-.052),a,1.82,.071,oak);
        for(let i=0;i<4;i++) {
          const b=.14+.51*i;
          block(u,b,v,a,.058,c,oak);
          for(let j=0;j<5;j++) {
            const r=.093+rnd()*.073,z=v+(j-2)*.41,col=vary(i%2?clay:cream);
            round(u,b+.058,z,r*.79,.169,r,col);
            round(u,b+.227,z,r,.107,r*.54,col);
            round(u,b+.334,z,r*.54,.014,r*.64,stripe);
            round(u,b+.349,z,r*.43,.002,r*.43,soot);
          }
        }
        break;
      case 'stage':
        for(const t of signs) block(u,0,v+t*(c/2-.11),a,.67,.18,brick,37);
        block(u,.67,v,a,.093,c,stone,16);
        block(u,.763,v,a-.12,.082,c-.12,beam,0);
        for(let i=0;i<18;i++) for(const t of signs) {
          const x=u+(i-8.5)*.68,z=v+t*.393,r=.124+rnd()*.094,col=vary(clay);
          round(x,.845,z,r*.7,.246,r,col,8);
          round(x,1.091,z,r+.019,.056,r+.017,col,8);
          round(x,1.147,z,r*.93,.005,r*.93,soot,8);
          for(let j=0;j<7;j++) {
            const phi=TAU*j/7+rnd()*.37,dx=.271*Math.sin(phi),dz=.271*Math.cos(phi);
            const m=t=>point(x+dx*.62+dz*t,1.42,z+dz*.62-dx*t);
            quad(point(x,1.151,z),m(-.33),point(x+dx,1.27+rnd()*.3,z+dz),m(.33),vary(0x58733a,.7));
          }
        }
        break;
    }
  }
  surface(0);
}
