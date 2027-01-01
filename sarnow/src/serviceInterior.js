import {openShell} from './serviceLeaves.js';
import {roomSunGLSL} from './roomSun.js';
import {box,ring,quad,tri,surface} from './mesh.js';
import {kitchen,lower,upper,attic,annexeStairs,flight,serviceFloor} from './servicePlan.js';

const oak=0x895635, pine=0xc4915a, dark=0x573620, sage=0x658073, cream=0xfff1d6;
const brass=0xd7a356, iron=0x393b3b, copper=0xd17842, china=0xfaf2df, blue=0x365b75;
const signs=[-1,1];
const diningClock=lower.items.find(item=>item.kind==='table');
const floorIndex=p=>p.attic?2:p.upper?1:0;
function workshop(p) {
  const point=(e,y,s)=>[p.north+s,serviceFloor+flight*floorIndex(p)+y,p.west-e];
  function block(e,y,s,w,h,d,col,type=61) {
    surface(type); box(...point(e,y,s),d,h,w,col);
  }
  function round(e,y,s,r,h,rt,col,type=0,n=p===kitchen?12:7) {
    surface(type); ring(...point(e,y,s),r,h,rt,col,n);
  }
  function board(e,y,s,w,d,col) {block(e,y,s,w,.055,d,col);}
  function legs(e,s,w,d,h,col,t=.068) {
    for(const i of signs) for(const j of signs) {
      const a=e+i*(w/2-t),b=s+j*(d/2-t);
      block(a,0,b,t,h,t,col);
      if(p===kitchen) block(a,.075,b,t+.018,.04,t+.018,dark);
    }
  }
  function plate(e,y,s,count=1) {
    for(let i=0;i<count;i++) {
      const h=y+i*.031;
      round(e,h,s,.083,.031,.135,china);
      round(e,h+.031,s,.136,.006,.134,blue);
      round(e,h+.037,s,.117,.003,.117,china);
    }
  }
  function jug(e,y,s,r=.1,c=china) {
    const h=r*1.55;
    round(e,y,s,r*.72,h*.54,r,c);
    round(e,y+h*.54,s,r,h*.46,r*.61,c);
    round(e,y+h,s,r*.61,.06,r*.68,c);
    round(e,y+h+.06,s,r*.68,.016,r*.73,blue);
    round(e,y+h+.076,s,r*.55,.001,r*.55,dark);
    block(e+r*1.13,y+.05,s,.028,h*.65,.024,c,0);
    for(const a of [.05,h*.65+.04]) block(e+r*.93,y+a,s,r*.55,.025,.024,c,0);
  }
  function stockpot(e,y,s,r) {
    const h=r*1.37;
    round(e,y,s,r*.9,h,r,copper,63,24);
    round(e,y+h,s,r*1.05,.035,r*1.06,brass,63);
    round(e,y+h+.035,s,r,.04,r*.77,copper,63);
    round(e,y+h+.075,s,.042,.055,.055,iron);
    for(const i of signs) block(e+i*r*1.11,y+h*.72,s,r*.34,.044,.097,iron,0);
  }
  function loaves(e,y,s) {
    for(let i=0;i<3;i++) {
      const x=e+i*.32;
      for(const [r,dy,h,rt] of [[.12,0,.074,.139],[.139,.074,.06,.094],[.094,.134,.025,.025]]) {
        surface(0); ring(...point(x,y+dy,s),r*1.6,h,rt*1.6,i===1?0xd7a057:0xb97839,14,.625);
      }
      for(const t of [-.085,0,.085]) block(x,y+.145,s+t,.12,.009,.022,0xf4c778,0);
    }
  }
  // Circular sections normal to the long side of the range. A separate
  // floor and rolled lip keep the pans readable from either side of the rail.
  function hangingPan(x,y,z,r,depth,tone,flip) {
    const tip=y-.54,pt=(i,a,t)=>point(x+t*flip,tip+a*Math.sin(i*Math.PI/8),z+a*Math.cos(i*Math.PI/8));
    block(x,y-.58+r*.73,z,.026,.6-r*.73,.037,iron,63);
    block(x,y-.04,z,.05,.044,.066,brass,63);
    surface(63);
    for(let i=0;i<16;i++) {
      const band=(a,b,h,t,c)=>quad(pt(i,a,h),pt(i+1,a,h),pt(i+1,b,t),pt(i,b,t),c);
      band(r*.79,r,0,depth,tone);
      band(r,r*.88,depth,depth,brass);
      band(r*.88,r*.73,depth,.013,0x8b7361);
      if(i%2===0) for(const [a,t,c] of [[r*.79,0,0x965633],[r*.73,.013,0xad9983]])
        quad(pt(i,a,t),pt(i+1,a,t),pt(i+2,a,t),pt(i,0,t),c);
    }
  }
  // Striped linen, bound crocks and the oval covers sent across to the house.
  function linen(e,y,s,n=3) {
    for(let i=0;i<n;i++) {
      const x=e+(i%2)*.016,h=y+i*.048;
      block(x,h,s,.42,.047,.275,china,67);
      for(const a of signs) block(x+a*.158,h-.001,s,.013,.049,.278,0x924838,67);
    }
  }
  function crock(e,y,s,r,col,facing) {
    round(e,y,s,.91*r,r*1.53,r,col,0,10);
    round(e,y+r*1.53,s,r,r*.3,.73*r,col,0,10);
    round(e,y+r*1.56,s,1.04*r,r*.41,.77*r,cream,67,10);
    round(e,y+r*1.82,s,.907*r,.012,.907*r,dark,0,10);
    if(facing) {
      block(e+facing*r*.928,y+r*.57,s,.014,r*.53,r*.9,0xf2dfac,0);
      block(e+facing*r*.985,y+r*.81,s,.007,.008,r*.61,0x714e34,0);
    }
  }
  function cover(e,y,s) {
    surface(63);
    for(const [r,b,h,rt,c] of [[.182,0,.033,.217,0xa5adaa],[.218,.033,.014,.218,brass],
      [.191,.047,.093,.176,0xb6bfbc],[.176,.14,.056,.126,0xcbd2ca],[.126,.196,.027,.044,0xdde0d6]]) {
      ring(...point(e,y+b,s),r,h,rt,c,16,1.42);
    }
    for(const a of signs) block(e+a*.05,y+.222,s,.019,.043,.018,brass,63);
    block(e,y+.261,s,.122,.018,.019,brass,63);
  }
  // Stood on edge between paired pegs, with a cobalt line inside the rim.
  function dishStand(e,y,s,count) {
    const length=(count+1)*.095;
    for(const a of signs) {
      block(e,y,s+a*.081,length,.048,.039,oak);
      for(let i=0;i<=count;i++) block(e+(i-count/2)*.095,y+.048,s+a*.081,.015,.16,.019,pine);
    }
    for(let i=0;i<count;i++) {
      const x=e+(i-(count-1)/2)*.095;
      if(i===2) continue;
      const pt=(j,r,t)=>point(x+t,y+.169+r*Math.sin(j*Math.PI/7),s+r*Math.cos(j*Math.PI/7));
      surface(0);
      for(let j=0;j<14;j++) {
        for(const [r,t,r2,t2,c] of [[.147,.023,.133,.018,china],[.133,.018,.125,.014,blue],
          [.125,.014,.095,-.011,china]]) {
          quad(pt(j,r,t),pt(j+1,r,t),pt(j+1,r2,t2),pt(j,r2,t2),c);
        }
        tri(pt(j,.095,-.011),pt(j+1,.095,-.011),pt(j,0,-.011),china);
      }
    }
  }
  function fit(item) {
    const {kind,e,s,w,d,side:k}=item;
    const bench=(h=.84)=>{
      legs(e,s,w,d,h,oak,.09);
      block(e,h-.16,s,w-.09,.16,d-.09,oak);
      board(e,h-.035,s,w+.035,d+.035,pine);
    };
    if(kind==='bed') {
      legs(e,s,w,d,.39,dark,.061);
      block(e,.27,s,w,.16,d,oak);
      for(const a of signs) {
        const x=e+a*.934,h=a===k?.93:.68;
        block(x,.34,s,.048,h-.34,.74,oak);
        board(x,h,s,.081,.84,pine);
        for(const b of signs) {
          block(x,.25,s+b*.37,.069,h-.16,.07,dark);
          block(x,h+.09,s+b*.37,.076,.052,.076,pine);
        }
      }
      block(e,.42,s,1.79,.135,.76,cream,0);
      block(e+k*.642,.556,s,.43,.118,.63,china,0);
      const wool=p.upper?0x728a86:0x68778a;
      block(e-k*.24,.51,s,1.29,.094,.787,wool,67);
      block(e+k*.37,.572,s,.22,.056,.79,cream,67);
      for(const a of [0,.055,.15]) block(e-k*(.54+a),.604,s,.024,.005,.787,cream,0);
    } else if(kind==='chest'||kind==='linen'||kind==='desk') {
      if(kind==='desk' && w>2) {
        // Mending bench with thread reels and a length of unfolded linen.
        bench(.745);
        block(e-.31,.749,s,.86,.024,.54,cream,67);
        for(const i of signs)block(e-.31,.774,s+i*.217,.86,.004,.012,blue,67);
        for(let i=0;i<3;i++){
          const x=e+.42+i*.185;
          round(x,.749,s,.058,.015,.058,pine);
          round(x,.764,s,.044,.108,.044,[blue,cream,sage][i],67);
          round(x,.872,s,.058,.015,.058,pine);
        }
      } else if(kind==='desk') {
        bench(.74); jug(e+.3,.76,s,.074);
        block(e-.12,.762,s,.28,.018,.21,cream,0);
        block(e-.12,.78,s,.28,.006,.21,0x62392a);
      } else {
        const h=kind==='linen'?.78:.53;
        block(e,.055,s,w,h-.055,d,oak); board(e,h,s,w+.025,d+.02,pine);
        for(const a of signs) {
          block(e+a*w*.34,.11,s,.031,h-.04,d+.03,iron,0);
          block(e,.34,s+a*d*.51,.068,.067,.023,brass,63);
        }
        if(kind==='linen') for(const j of [-1,0,1]) for(let i=0;i<5+j;i++)
          block(e+j*w*.297,h+.055+i*.066,s,w*.272,.063,.35,i===2?sage:cream,67);
      }
    } else if(kind==='settee') {
      legs(e,s,w,d,.36,dark);
      block(e,.29,s,w,.126,d,oak);
      block(e-w/2+.064,.384,s,.128,.521,d,sage,67);
      block(e-w/2+.064,.904,s,.135,.052,d,oak);
      for(const i of signs) {
        block(e+.052,.414,s+i*(d-.21)/4,w-.16,.084,(d-.24)/2,0x7b8878,67);
        block(e,.4,s+i*(d/2-.054),w,.25,.096,oak);
        block(e,.65,s+i*(d/2-.054),w+.025,.047,.11,pine);
      }
    } else if(kind==='tea') {
      bench(.59);
      jug(e,.598,s-.24,.09,china);
      for(const i of signs) {
        round(e+i*.175,.598,s+.161,.079,.015,.08,blue);
        round(e+i*.175,.613,s+.161,.04,.067,.058,china);
        round(e+i*.175,.68,s+.161,.049,.002,.049,0x744328);
      }
    } else if(kind==='dresser' && p!==kitchen) {
      block(e,.05,s,w,.77,d,0x475f55);
      board(e,.82,s,w+.025,d+.024,pine);
      for(let j=-1;j<=1;j++) {
        const x=e+j*w/3;
        block(x,.111,s+k*d/2,w/3-.034,.636,.036,sage);
        block(x,.537,s+k*(d/2+.025),.057,.043,.026,brass,63);
        if(j===0) jug(x,.875,s,.11);else plate(x,.875,s,3);
      }
    } else if(kind==='chair') {
      legs(e,s,w,d,.42,oak,.042); board(e,.42,s,w,d,pine);
      for(const a of signs) block(e+k*.18,.46,s+a*.175,.044,.44,.044,oak);
      block(e+k*.18,.76,s,.052,.132,.4,oak);
    } else if(kind==='table') {
      bench(.755);
      // Use the chairs in this bay for the places, including the two
      // short settings either side of the refectory aisle.
      for(const chair of p.items) {
        if(chair.kind!=='chair'||Math.abs(chair.s-s)>d/2||Math.abs(chair.e-e)>w/2+.48) continue;
        const a=Math.sign(chair.e-e),b=chair.s;
        plate(e+a*.343,.775,b);
        block(e+a*.345,.776,b+.184,.185,.012,.022,iron,63);
        round(e+a*.157,.775,b-.156,.047,.11,.05,cream);
        round(e+a*.157,.885,b-.156,.043,.002,.043,0x604a31);
      }
      for(const a of signs) jug(e,.775,s+a*d*.274);
      if(item!==diningClock)return;
      // An eight-day clock above the end of the table.
      const back=p.rooms.find(r=>e>r.l && e<r.r && s>r.n && s<r.s).s-.08;
      block(e,1.43,back,.43,.93,.14,oak);
      board(e,1.4,back,.54,.23,dark);
      board(e,2.36,back,.55,.25,pine);
      block(e,1.52,back-.08,.31,.42,.045,dark);
      block(e,1.62,back-.11,.018,.31,.02,brass,63);
      block(e,1.56,back-.12,.105,.105,.022,brass,63);
      const pt=(k,r,t)=>point(e+r*Math.sin(k*Math.PI/12),2.15+r*Math.cos(k*Math.PI/12),back-t);
      for(let j=0;j<24;j++) {
        surface(69);
        quad(pt(j,.189,.083),pt(j+1,.189,.083),pt(j+1,0,.083),pt(j,0,.083),cream);
        surface(0);
        if(j%2===0) quad(pt(j-.14,.173,.087),pt(j+.14,.173,.087),pt(j+.14,.138,.087),pt(j-.14,.138,.087),iron);
      }
    } else if(kind==='basin'||kind==='double') {
      bench();
      for(const a of kind==='basin'?[0]:[-1,1]) {
        const x=e+a*w*.255;
        round(x,.86,s,.135,.16,.228,china);
        round(x,1.02,s,.234,.018,.231,blue);
        round(x,1.038,s,.215,.006,.213,0xabc6c3);
        if(kind==='double') jug(x+.456,.86,s,.087);
        else jug(x,.86,s+.425);
      }
    } else if(kind==='sink') {
      // Stone troughs on masonry piers. The hand pump stands on the
      // solid pier between the two lights and discharges over the first bowl.
      const x=e-.69,z=s+.077,stone=0xd4c7a8;
      for(const u of [-1.87,-.28,.98,1.87]) block(e+u,0,s,.21,.54,.77,0xb5a78e,68);
      block(e,.54,s,w,.085,d,stone,0);
      block(e-1.94,.625,z,.213,.217,.86,stone,0);
      for(const u of [-1.22,-.12]) {
        round(e+u,0,z,.049,.54,.049,iron,63,8);
        block(e+u,.625,z,1.1,.016,.71,0x968d7e,0);
        round(e+u,.641,z,.051,.009,.051,iron,63,10);
      }
      block(e-1.22,.749,z,1.04,.006,.71,0x90afaa,63);
      for(const a of signs) block(e-.67,.625,z+a*.393,2.33,.218,.081,stone,0);
      for(const u of [-1.79,-.67,.45]) block(e+u,.625,z,.091,.217,.705,stone,0);
      block(e-.67,.625,s-.425,2.33,.16,.172,stone,0);
      block(x,.785,s-.39,.43,.077,.24,stone,0);
      round(x,.862,s-.386,.123,.061,.094,iron,63);
      round(x,.923,s-.386,.081,.636,.077,0x37564d,63);
      for(const h of [.94,1.31,1.51]) round(x,h,s-.386,.092,.032,.092,brass,63);
      round(x,1.559,s-.386,.094,.074,.038,iron,63);
      block(x-.175,1.217,s-.386,.41,.069,.075,iron,63);
      block(x-.372,1.217,s-.24,.079,.069,.34,iron,63);
      round(x-.372,1.13,s-.07,.038,.156,.044,brass,63);
      block(x+.147,1.462,s-.386,.27,.036,.043,iron,63);
      block(x+.264,1.179,s-.386,.038,.286,.043,iron,63);
      block(x+.264,1.134,s-.257,.048,.054,.295,oak);
      block(e+1.268,.625,z,1.55,.16,.858,dark);
      for(let i=0;i<10;i++) block(e+1.27,.785,z+(i-4.5)*.085,1.55,.047,.078,pine);
      jug(e+1.68,.832,z,.143);
      block(e+.829,.832,z,.216,.031,.097,0xab854f,67);
      block(e+.829,.863,z,.223,.047,.106,oak);
      block(e+.928,.832,z-.21,.158,.061,.087,0xe6d9a5,0);
    } else if(kind==='closet') {
      block(e,0,s,w,.45,d,oak);board(e,.45,s,w,d,pine);
      round(e,.505,s,.165,.014,.165,dark);
      round(e,.519,s,.122,.005,.122,iron);
      block(e+.289,.505,s,.044,.442,.444,oak);
      block(e+.26,.534,s,.021,.39,.392,pine);
      block(e-w/2,.046,s,.018,.353,d-.076,dark);
      block(e-w/2-.015,.073,s,.018,.301,d-.131,oak);
      for(const sign of signs) block(e+.231,.505,s+sign*.145,.082,.025,.039,iron,63);
      block(e-w/2-.037,.292,s,.042,.019,.125,brass,63);
    } else if(kind==='pegs') {
      bench(.44);
      block(e,1.62,s-.18,w,.115,.06,oak);
      for(let i=-3;i<=3;i++) {
        const a=e+i*w/7;
        block(a,1.61,s-.1,.033,.043,.16,brass,63);
        if(i%2) block(a,.66,s-.06,.295,.96,.07,i===1?0xb1a184:0x475660,67);
      }
    } else if(kind==='range') {
      block(e,0,s,w,.16,d,0x655b51,0);
      block(e,.16,s,w-.06,.75,d-.045,iron,63);
      block(e,.91,s,w+.04,.078,d+.046,0x272a28,63);
      for(let j=-2;j<=2;j++) {
        const b=s+j*1.085;
        block(e+.823,.224,b,.08,.577,.954,0x202121,63);
        // Three ovens flanking the two grates, with sliding draught
        // registers and a shallow ash drawer below each fire door.
        const grate=j%2!==0;
        block(e+.869,grate?.454:.257,b,.04,grate?.303:.5,.865,0x555754,63);
        if(grate) {
          block(e+.87,.255,b,.052,.168,.865,0x434642,63);
          block(e+.931,.332,b,.08,.036,.32,brass,63);
          for(let i=-3;i<=3;i++) {
            block(e+.895,.518,b+i*.08,.02,.137,.048,0x171918,0);
            block(e+.906,.532,b+i*.08,.004,.052,.031,0x9e3811,62);
          }
          block(e+.935,.68,b+.27,.094,.042,.19,brass,63);
        } else {
          block(e+.895,.343,b,.02,.31,.667,iron,63);
          for(const a of signs) block(e+.94,.67,b+a*.238,.095,.056,.066,0xc69954,63);
          block(e+.98,.677,b,.035,.04,.57,brass,63);
          block(e+.916,.455,b,.022,.086,.17,0xc2995f,63);
        }
        for(const a of signs) {
          block(e+.87,grate?.484:.226,b+a*.359,.073,.066,.123,0x70736c,63);
          const x=e+a*.34;
          round(x,.988,b,.293,.009,.293,0x595855,63,16);
          round(x,.997,b,.236,.009,.236,iron,63,16);
        }
        if(j===-2||j===0||j===1) stockpot(e+(j===1?.34:-.28),1.006,b,j===0?.286:.226);
        if(j===2) {
          round(e+.34,1.006,b,.16,.083,.222,0xb56c3a,63,18);
          round(e+.34,1.089,b,.207,.004,.207,0x753c1f);
          block(e+.34,1.062,b-.37,.042,.034,.35,iron,63);
        }
      }
      block(e+.97,.9,s,.053,.053,d,brass,63);
      for(const a of [-2.72,0,2.72]) block(e+.863,.9,s+a,.23,.053,.054,brass,63);
      block(e-.72,.98,s,.142,2.95,d,cream,68);
      block(e-.28,3.49,s,.81,.45,1.6,0x8d6855,0);
      block(e+.17,2.49,s,1.9,.16,d+.26,iron,63);
      block(e+.17,2.52,s,1.927,.05,d+.29,brass,63);
      const edge=(a,b,top)=>point(e+(top?-.32:.17)+a*(top?.46:.95),top?3.55:2.65,s+b*(top?2.37:3.01));
      surface(63);
      for(const i of signs) {
        quad(edge(-1,i,0),edge(1,i,0),edge(1,i,1),edge(-1,i,1),0x995a3d);
        for(let j=0;j<6;j++) {
          const a=j/3-1,b=(j+1)/3-1;
          quad(edge(i,a,0),edge(i,b,0),edge(i,b,1),edge(i,a,1),j%2?0xb8754b:0xa76746);
          if(j>0) {
            const seam=(k,t)=>edge(i,k,t).map((v,n)=>n===2?v-i*.008:v);
            quad(seam(a-.005,0),seam(a+.005,0),seam(a+.005,1),seam(a-.005,1),0x76452e);
          }
        }
      }
      block(e-.32,3.536,s,.96,.046,4.78,iron,63);
      block(e-.49,2.21,s,.036,.037,5.28,brass,63);
      for(const a of signs) block(e-.56,2.18,s+a*2.55,.2,.078,.06,iron,63);
      for(let j=-3;j<=3;j++) hangingPan(e-.49,2.235,s+j*.72,.24-.037*Math.abs(j),.095,copper,-1);
    } else if(kind==='oven') {
      const face=s-d/2;
      block(e,0,s,w,2.35,d,0xe7d5ae,0);
      block(e,.06,s,w+.04,.69,d+.04,0xa47450,68);
      block(e,2.35,s,w+.11,.15,d+.11,cream,0);
      block(e-.38,2.5,s+.48,.99,1.44,.94,0xddd1ab,0);
      // Recess the dark mouth behind a radial brick arch and hearthstone.
      block(e,.74,face,1.59,.12,.36,0xb6a289,0);
      block(e,.86,face,1.26,.32,.028,0x221c19,0);
      for(const a of signs) for(let j=0;j<3;j++)
        block(e+a*.733,.86+j*.107,face,.226,.103,.31,j===1?0x934628:0xb36743,0);
      const arch=(i,r,z)=>point(e+r*Math.cos(i*Math.PI/15),1.18+r*Math.sin(i*Math.PI/15),face-z);
      surface(0);
      for(let j=0;j<15;j++) {
        const a=j+.028,b=j+.972,t=j===7?.19:.155;
        quad(arch(j,0,.012),arch(j,.65,.012),arch(j+1,.65,.012),arch(j+1,0,.012),0x251d19);
        quad(arch(a,.62,t),arch(b,.62,t),arch(b,.85,t),arch(a,.85,t),[0xa75634,0xb86b48,0x974d31][j%3]);
        for(const r of [.62,.85]) quad(arch(a,r,t),arch(b,r,t),arch(b,r,0),arch(a,r,0),0x783c25);
      }
      for(let j=-4;j<=4;j++) {
        const x=e+j*.112;
        block(x,.86,face-.061,.107,.048+.02*(j%3),.073,0xb84212,62);
        block(x,.86,face-.117,.088,.025+.012*(j%2),.048,0x493328,0);
      }
      // A baker's peel standing in the gap beside the oven.
      block(e+.973,0,face-.066,.321,.49,.032,pine);
      block(e+.973,.34,face-.087,.044,2.05,.044,oak);
      block(e+.973,1.89,face-.113,.19,.045,.058,iron,63);
      block(e+.973,1.89,face-.052,.04,.045,.108,iron,63);
      block(e,.12,face,.98,.48,.08,0x3b2a21,0);
      for(let j=0;j<4;j++) for(let i=-3;i<=3;i++)
        block(e+i*.119,.127+j*.109,face-.035,.106,.099,.116+.022*((i+j)%3),
          [pine,oak,0xb48049][(j+i+3)%3]);
    } else if(kind==='pass'||kind==='drain'||kind==='chop') {
      bench();
      board(e,.19,s,w-.22,d-.22,oak);
      if(kind==='drain') {
        dishStand(e-.38,.86,s,11);
        linen(e+.69,.86,s+.13);
        jug(e+.62,.86,s-.21);
        for(const sign of signs) stockpot(e+sign*.56,.245,s,.237);
      } else if(kind==='pass') {
        if(d>w) {
          for(const a of [-1.43,-.58,.29]) {
            if(a<0) cover(e-.17,.86,s+a);
            else jug(e-.19,.86,s+.28,.13);
            plate(e+.395,.86,s+a+.08,a>0?3:5);
            if(a>0) cover(e,.245,s+a);
            else linen(e,.245,s+a);
          }
          block(e,.86,s+1.38,.885,.043,.68,dark);
          cover(e,.903,s+1.38);
          for(const i of signs) block(e+i*.417,.903,s+1.38,.052,.054,.68,oak);
        } else {
          linen(e-.51,.86,s+.06,5);
          cover(e+.376,.86,s);
          plate(e-.24,.245,s,5);
          plate(e+.24,.245,s,4);
        }
      } else if(e<6) {
        // A cheese with one wedge cut out on the larder slab.
        block(e,.86,s,w,.048,d,0xddd5bf,0);
        round(e-.24,.908,s,.348,.042,.348,oak,61,24);
        const pt=(j,h,r=.283)=>point(e-.24+r*Math.cos(j*Math.PI/12),h,s+r*Math.sin(j*Math.PI/12));
        surface(0);
        for(let j=2;j<22;j++) {
          quad(pt(j,.95),pt(j+1,.95),pt(j+1,1.102),pt(j,1.102),0xb97a32);
          tri(pt(j,1.102),pt(j+1,1.102),pt(j,1.102,0),0xe8ae52);
        }
        for(const j of [2,22]) quad(pt(j,.95),pt(j,1.102),pt(j,1.102,0),pt(j,.95,0),0xffe39a);
        block(e+.4,.908,s-.08,.075,.014,.326,0xb6b9b5,63);
        block(e+.4,.908,s+.18,.047,.034,.205,dark);
        for(const a of signs) round(e+a*.321,.245,s,.226,.128,.226,0xb47532);
      } else {
        // An equal-arm kitchen balance, its nest of brass weights and a chopping block.
        const x=e-.78;
        block(x,.86,s,.871,.092,.341,0x2e4842,63);
        block(x,.952,s,.218,.162,.225,iron,63);
        block(x,1.114,s,.713,.048,.062,brass,63);
        for(const a of signs) {
          round(x+a*.321,.952,s,.035,.251,.035,iron,63);
          round(x+a*.321,1.203,s,.076,a<0?.111:.031,.221,brass,63,16);
          round(x+a*.321,a<0?1.314:1.234,s,.2,.006,.2,0x977138,63,16);
        }
        for(let i=0;i<4;i++) {
          const r=.065-i*.009,u=x-.29+i*.167;
          round(u,.86,s-.348,r,r*1.73,r,brass,63,9);
          round(u,.86+r*1.73,s-.348,r*.42,r*.67,r*.51,brass,63,9);
        }
        block(e+.633,.86,s,.909,.119,.668,0xc89456,60);
        block(e+.567,.979,s,.365,.019,.134,0xadb3ad,63);
        block(e+.858,.979,s,.219,.036,.05,dark);
        crock(e+1.325,.86,s-.18,.122,0xaf774b);
      }
    } else if(kind==='dresser'||kind==='shelf'||kind==='rack') {
      const along=kind==='dresser',len=along?w:d,depth=along?d:w;
      const at=(u,v)=>along?[e+u,s+v*k]:[e+v*k,s+u];
      const plank=(u,v,y,a,b,h,c,t=61)=>{
        const [x,z]=at(u,v);block(x,y,z,along?a:b,h,along?b:a,c,t);
      };
      // Panelled presses below sill level. Split the upper shelves at
      // each window, leaving the reveal and architraves in full view.
      const bays=Math.ceil(len/.712),bw=(len-.076)/bays,front=depth/2-.064;
      const paint=along?sage:oak;
      plank(0,0,0,len-.082,depth-.145,.113,dark);
      plank(0,0,.109,len-.029,depth-.126,.622,along?0x415a52:dark);
      for(let j=0;j<bays;j++) {
        const u=(j-(bays-1)/2)*bw;
        plank(u,front,.125,bw-.022,.045,.422,paint);
        plank(u,front+.026,.167,bw-.122,.021,.342,along?0x7d9586:0x9c6740);
        plank(u,front,.566,bw-.024,.051,.151,paint);
        for(const h of [.456,.626]) plank(u,front+.054,h,.06,.046,.038,brass,63);
      }
      plank(0,0,.731,len,depth,.06,along?pine:0xdda876);
      const slots=[];
      let start=-len/2;
      const windows=p.windows.filter(b=>b.vertical!==along && (along?Math.abs(s-b.s):Math.abs(e-b.e))<1.1)
        .sort((a,b)=>along?a.e-b.e:a.s-b.s);
      for(const b of windows) {
        const u=along?b.e-e:b.s-s,r=b.width/2+.17;
        if(u+r<start || u-r>len/2) continue;
        slots.push([start,u-r]);
        start=u+r;
      }
      slots.push([start,len/2]);
      for(const [l,r] of slots) {
        const mid=(l+r)/2,width=r-l;
        if(width<.76) continue;
        const v=-depth/2+.254;
        plank(mid,v-.216,.791,width,.032,1.765,along?0x49675e:0x68442b);
        for(const a of signs) plank(mid+a*(width/2-.033),v,.791,.064,.465,1.765,paint);
        plank(mid,v,2.538,width+.055,.508,.071,paint);
        const count=Math.floor((width-.13)/.469);
        for(let i=0;i<4;i++) {
          const y=.791+i*.442;
          if(i) plank(mid,v,y-.042,width-.121,.459,.042,pine);
          if(along && i===1 && (width>1.5 || e>22)) {
            dishStand(e+mid,y,s+k*v,Math.min(14,Math.floor((width-.24)/.095)));
            continue;
          }
          for(let j=0;j<count;j++) {
            const [x,z]=at(mid+(j-(count-1)/2)*(width-.15)/count,v+.015);
            if(along) {
              const sample=(i+j+Math.floor(x))%5;
              if(sample===0) plate(x,y,z,3+j%3);
              else if(sample===1) linen(x,y,z,4);
              else if(sample===2) crock(x,y,z,.125,blue);
              else jug(x,y,z,j%2?.11:.14,sample===3?china:0x82a3a3);
            } else if(kind==='rack' && e>6) {
              if(i===2 || (i===1 && j%2)) {
                const r=j%2?.166:.128;
                round(x,y,z,r*.63,.093,r,copper,63);
                round(x,y+.093,z,r,.019,r+.009,brass,63);
                round(x,y+.112,z,r-.012,.003,r-.012,0x73412e,63);
              } else if(i===3 && j%3===1) jug(x,y,z,.131,copper);
              else stockpot(x,y,z,.128+(i+j)%3*.021);
            } else if(e>22) {
              if(i%2) linen(x,y,z);
              else jug(x,y,z,.118,0xabc4c3);
            } else if((s>6 && i===2) || (s<6 && i===0 && j%2===1)) {
              jug(x,y,z,.125,cream);
            } else if(s<6 && i===3 && j%2===0) {
              for(let a=0;a<2;a++) round(x,y+a*.093,z,.181,.093,.181,0xbe8539);
            } else {
              const col=[0x976137,0x747e4c,0x8e413a,0xdec396];
              crock(x,y,z,.113+(j+i)%3*.023,s>6?china:col[(j+2*i)%4],k);
            }
          }
        }
      }
      if(along && windows.length) {
        const opening=windows.find(b=>Math.abs(b.e-e)<1.2);
        if(opening) {
          linen(opening.e-.423,.791,s+.09*k);
          plate(opening.e,.791,s+.091*k,5);
          if(e>22) cover(opening.e+.511,.791,s+.09*k);
        }
      }
      if(!along && e<1) {
        round(e,.791,s,.218,.12,.218,0xd69a46);
        crock(e,.791,s+.536,.129,0x8e413a);
      }
    } else if(kind==='work'||kind==='dough') {
      bench();
      if(kind==='work') {
        // Drawers on both sides of the six-legged table and a low slatted shelf.
        for(const i of signs) {
          const x=e+i*(w/2-.09);
          block(x,.22,s,.06,.1,d-.15,oak);
          block(x,0,s,.09,.71,.09,oak);
          for(const j of [-1.5,-.5,.5,1.5]) {
            const z=s+j*1.115;
            block(x+i*.062,.677,z,.049,.116,1.019,0xa97545);
            block(x+i*.094,.701,z,.021,.065,.094,dark);
            block(x+i*.12,.712,z,.057,.047,.056,brass,63);
          }
          block(e,.239,s+i*2.27,w-.19,.075,.07,oak);
        }
        for(let j=-4;j<=4;j++) block(e+j*.216,.314,s,.202,.032,d-.24,0xad804c);
        for(let j=-1;j<=1;j++) {
          const x=e+j*.58;
          round(x,.346,s-1.88,.154,.18,.24,0xaa673a);
          round(x,.526,s-1.88,.24,.016,.24,cream);
          round(x,.542,s-1.88,.216,.002,.216,0x805237);
        }
        for(let j=0;j<3;j++) block(e-.56,.346+j*.065,s+1.39,.73,.06,.86,oak);
        board(e-.39,.86,s-.21,.96,.61,oak);
        loaves(e-.71,.915,s-.21);
        jug(e-.54,.86,s+1.62,.13);
        round(e+.6,.86,s+1.56,.138,.18,.26,cream);
        round(e+.6,1.04,s+1.56,.261,.014,.261,blue);
        round(e+.6,1.054,s+1.56,.245,.004,.245,0xdbcea0);
        // Fruit and a small chopping knife on the scrubbed board.
        for(let j=0;j<9;j++) {
          const a=j*2.4,r=.047*Math.sqrt(j),x=e+.6+Math.cos(a)*r;
          const z=s+1.56+Math.sin(a)*r,y=1.053-.003*j;
          const c=[0xb34c2d,0xd19142,0x869236][j%3];
          round(x,y,z,.044,.051,.059,c,0,9);
          round(x,y+.051,z,.059,.042,.025,c,0,9);
          round(x,y+.093,z,.006,.021,.004,oak,61,5);
        }
        block(e-.35,.86,s+.56,.31,.019,.06,0xb2b7b4,63);
        block(e-.1,.86,s+.56,.19,.037,.053,dark);
        // Small hand mill on a stepped walnut base, with a pull-out drawer,
        // brass hopper and a wooden crank handle. Salt and pepper beside it.
        const x=e-.38,z=s-1.53;
        block(x,.86,z,.364,.033,.364,dark);
        block(x,.893,z,.323,.239,.323,oak);
        block(x,1.132,z,.363,.029,.363,dark);
        block(x-.17,.911,z,.03,.143,.245,dark);
        block(x-.192,.92,z,.028,.124,.218,pine);
        block(x-.221,.958,z,.042,.043,.047,brass,63);
        round(x,1.161,z,.148,.02,.135,brass,63,16);
        round(x,1.181,z,.135,.091,.074,copper,63,16);
        round(x,1.272,z,.074,.025,.076,brass,63);
        round(x,1.297,z,.021,.078,.021,iron,63,8);
        block(x+.135,1.374,z,.311,.023,.033,iron,63);
        round(x+.27,1.397,z,.029,.074,.046,dark,61,10);
        round(x+.27,1.471,z,.046,.031,.023,dark,61,10);
        for(const a of signs) {
          round(x+.63,.86,z+a*.144,.078,.111,.121,china);
          round(x+.63,.971,z+a*.144,.122,.014,.122,blue);
          round(x+.63,.985,z+a*.144,.107,.019,.065,a===1?cream:0x46342b);
        }
        block(e,2.41,s,.058,.057,d-.38,iron,63);
        for(const i of signs) block(e,2.46,s+i*2,.035,1.48,.035,iron,0);
        for(const i of [-3,-2,-1,1,2,3])
          hangingPan(e,2.428,s+i*.579,.131+.027*Math.abs(i),.099,i%2?copper:0xb3804b,i%2?1:-1);
      } else {
        // Lipped kneading board, dough portions and turned rolling pin.
        board(e-.44,.86,s,1.74,.85,0xd6ac76);
        block(e-.44,.915,s-.402,1.74,.077,.048,oak);
        for(const i of signs) block(e-.44+i*.846,.915,s,.048,.077,.838,oak);
        for(let j=0;j<4;j++) {
          const x=e-1.08+j*.286;
          round(x,.915,s-.128,.115,.067,.115,0xf5deaa);
          round(x,.982,s-.128,.115,.043,.043,0xffedc5);
        }
        const pin=(i,x,r)=>point(e-.48+x,.976+r*Math.cos(i*Math.PI/6),s+.19+r*Math.sin(i*Math.PI/6));
        surface(61);
        for(let j=0;j<12;j++) for(const [a,b,r,t,col] of [
          [-.29,.29,.061,.061,pine],[-.29,-.29,.061,0,oak],[.29,.29,.061,0,oak],[-.44,.44,.022,.022,oak]])
          quad(pin(j,a,r),pin(j+1,a,r),pin(j+1,b,t),pin(j,b,t),col);
        round(e+.82,.86,s,.165,.228,.26,0xb16839);
        round(e+.82,1.088,s,.27,.038,.27,0x854525);
        round(e+.82,1.126,s,.25,.045,.1,cream);
        jug(e+1.26,.86,s-.14,.111);
      }
    }
  }
  return {point,block,round,fit};
}

function furnishing(p) {
  const {block,round,fit}=workshop(p);
  const cook=p===kitchen, h=p.height;
  const dado=cook?0xa6b7a7:p.upper?0xb3b7a3:0x95a79e;
  // Leave the collision wall intact. Split its visible masonry at each
  // casement so the same reveal admits daylight and shades the sill.
  function masonry(e,s,w,d) {
    block(e,0,s,w,h,d,0xf2e6cf,0);
    block(e,.01,s,w+.018,1.04,d+.018,dado,cook?68:0);
    block(e,1.04,s,w+.041,.059,d+.041,sage);
    block(e,.01,s,w+.056,.128,d+.056,dark);
    block(e,h-.136,s,w+.061,.132,d+.061,cream,0);
  }
  for(const {e,s,w,d} of p.walls) {
    if(!cook || (w!==.45 && d!==.45)) {
      masonry(e,s,w,d);
      continue;
    }
    const vertical=w===.45, mid=vertical?s:e, len=vertical?d:w;
    let start=mid-len/2;
    const outer=vertical?(e<1?'W':'E'):(s<1?'N':'S');
    function segment(end) {
      const c=(start+end)/2,l=end-start;
      if(l>0) masonry(vertical?e:c,vertical?c:s,vertical?w:l,vertical?l:d);
    }
    for(const bay of p.windows.filter(b=>b.side===outer).sort((a,b)=>vertical?a.s-b.s:a.e-b.e)) {
      const centre=vertical?bay.s:bay.e;
      segment(centre-bay.width/2);
      start=centre+bay.width/2;
      trim(bay,0,.225,0,bay.width,.45,.86,dado,68);
      trim(bay,0,.225,3.28,bay.width,.45,h-3.28,0xf2e6cf,0);
      trim(bay,0,.225,.01,bay.width,.506,.128,dark);
      trim(bay,0,.225,h-.136,bay.width,.511,.132,cream,0);
    }
    segment(mid+len/2);
  }
  function trim(b,u,v,y,w,t,height,c,type=61) {
    const {e,s,vertical}=b;
    const x=vertical?e+v*(b.dz||1):e+u;
    const z=vertical?s+u:s-v*(b.dx||-1);
    block(x,y,z,vertical?t:w,height,vertical?w:t,c,type);
  }
  for(const b of p.doors) {
    const mid=b.side?.47:0,t=b.side?.092:b.thickness+.065,w=b.width;
    if(!b.side) trim(b,0,0,2.205,w,b.thickness,h-2.205,0xf2e6cf,0);
    else {
      trim(b,0,mid,0,w,.067,2.21,oak);
      for(const a of signs) for(const y of [.17,1.035]) {
        trim(b,a*w*.23,mid+.038,y,w*.39,.026,y<1?.68:1.03,dark);
        trim(b,a*w*.23,mid+.055,y+.038,w*.39-.074,.021,y<1?.6:.95,oak);
      }
      trim(b,w*.35,mid+.097,.99,.15,.054,.047,brass,63);
    }
    if(cook) {
      trim(b,0,mid,.002,w,b.side?.25:t+.067,.013,0xab9374,0);
      if(b.side) {
        trim(b,0,mid+.051,.025,.047,.037,2.12,dark);
        trim(b,w*.35,mid+.078,.91,.074,.025,.18,iron,63);
        for(const i of signs) for(const y of [.29,1.87]) {
          trim(b,i*(w/2-.147),mid+.082,y,.226,.025,.052,iron,63);
          trim(b,i*(w/2-.053),mid+.091,y-.033,.034,.036,.121,iron,63);
        }
      }
    }
    for(const a of signs) {
      trim(b,a*w/2,mid,0,.092,t,2.23,oak);
      trim(b,a*(w/2+.055),mid,0,.041,t+.026,2.235,dark);
    }
    trim(b,0,mid,2.164,w+.22,t+.021,.105,oak);
    trim(b,0,mid,2.267,w+.27,t+.055,.057,pine);
  }
  for(const b of p.windows) {
    const w=b.width,y=cook?.86:.79,a=cook?2.42:p.attic?1.5:1.76;
    if(cook) {
      // Recessed paired leaves. The lower catch, espagnolette and hinge
      // straps sit on the room side of the glazing.
      // Repeat the exterior guards against the glass in the interior pass.
      if(b.guarded) {
        for(let i=-3;i<=3;i++) trim(b,i*w/8,.159,y,.021,.009,a,iron,0);
        for(const v of [1.15,2.97]) trim(b,0,.163,v,w,.012,.037,iron,0);
      }
      if(b.vent) {
        trim(b,0,.461,3.57,.82,.036,.24,iron,0);
        for(let i=0;i<4;i++) trim(b,0,.493,3.585+i*.06,.79,.049,.035,sage);
      }
      trim(b,0,.142,y,w,.021,a,china,66);
      for(const i of signs) {
        trim(b,i*(w/2-.035),.2,y,.07,.138,a,sage);
        trim(b,i*.025,.18,y,.047,.073,a,cream);
        trim(b,i*(w/2+.021),.457,y,.075,.051,a+.044,sage);
        for(const r of [.25,1.98]) trim(b,i*(w/2-.066),.276,y+r,.027,.038,.145,iron,63);
      }
      for(let i=0;i<4;i++) trim(b,0,.182,y+a*i/3-.021,w,.084,.049,cream);
      trim(b,.023,.23,y+.04,.015,.018,a-.08,0x90734d,63);
      trim(b,.023,.253,1.52,.056,.035,.133,brass,63);
      trim(b,-.025,.286,1.59,.129,.04,.024,brass,63);
      trim(b,0,.456,y+a,w+.14,.065,.08,sage);
      trim(b,0,.34,y-.068,w+.21,.51,.075,0xe3d8bd,0);
      trim(b,0,.559,y-.105,w+.17,.048,.043,0xbba98d,0);
      continue;
    }
    // Dormer linings are lighter than the masonry two floors below.
    if(p.attic) {
      trim(b,0,.103,y,w,.036,a,china,66);
      for(const u of [-.5,0,.5]) trim(b,u*w,.14,y,.046,.064,a,cream);
      for(const v of [0,.5,1]) trim(b,0,.14,y+v*a,w,.064,.05,cream);
      trim(b,0,.167,y-.061,w+.18,.213,.066,pine);
      continue;
    }
    trim(b,0,.47,y,w,.036,a,china,66);
    for(const u of [-.5,0,.5]) trim(b,u*w,.506,y,.057,.07,a,cream);
    for(const v of [0,1/3,2/3,1]) trim(b,0,.51,y+v*a,w,.078,.047,cream);
    for(const u of signs) trim(b,u*(w/2+.042),.502,y,.08,.122,a+.11,sage);
    trim(b,0,.519,y+a+.04,w+.22,.17,.1,sage);
    trim(b,0,.56,y-.064,w+.29,.27,.081,pine);
  }
  // Leave the entire return stair open through the 29 cm floor.
  if(!p.upper) block(p.w/2,-.14,p.d/2,p.w,.14,p.d,0xc1916a,cook?14:60);
  if(!cook && !p.attic) {
    // Cut both openings out of the deck. Only the southern stair
    // continues through the ceiling of the women's floor.
    const slab=(l,t,r,b)=>{
      if(r<=l||b<=t)return;
      block((l+r)/2,h,(t+b)/2,r-l,.28,b-t,cream,0);
      block((l+r)/2,h+.28,(t+b)/2,r-l,.01,b-t,0xbb8960,60);
    };
    let edge=0;
    for(const {base,e,s} of annexeStairs) {
      if(base!==floorIndex(p)*flight)continue;
      slab(0,edge,p.w,s+1.99);
      slab(0,s+1.99,e+6.06,s+5.65);
      slab(e+9.6,s+1.99,p.w,s+5.65);
      edge=s+5.65;
    }
    slab(0,edge,p.w,p.d);
  } else if(p.attic) {
    block(6.25,h,15,8.65,.12,24.15,cream,0);
    for(const s of [5.9,11.3,16.7,22.1,26.6])
      block(6.25,h-.134,s,8.5,.134,.144,oak);
  } else block(p.w/2,h,p.d/2,p.w,.15,p.d,cream,0);
  if(cook) {
    // The joists bear on the long walls. Iron dogs bind the timber ends.
    for(let i=0;i<9;i++) {
      const e=1.6+i*3.1;
      block(e,h-.2,6.5,.19,.2,12.28,oak);
      block(e,h-.218,6.5,.151,.019,12.24,0x69432c);
      for(const a of signs) {
        block(e,h-.22,6.5+a*5.63,.2,.22,.062,iron,63);
        block(e,h-.303,6.5+a*5.903,.256,.084,.354,0x9a6c46);
        block(e,h-.395,6.5+a*5.956,.19,.095,.215,oak);
      }
    }
    // Wire-operated call bells on the serving side of the east partition.
    block(21.58,2.61,5.86,.081,.46,1.94,dark);
    block(21.53,2.637,5.86,.031,.407,1.88,oak);
    for(let j=0;j<4;j++) {
      const s=5.23+j*.42, r=.084+j*.008;
      block(21.495,2.9,s,.028,.75,.012,iron,63);
      block(21.41,2.926,s,.2,.029,.033,iron,63);
      block(21.326,2.867,s,.025,.082,.026,brass,63);
      round(21.326,2.742,s,r*.8,.131,r*.37,0xbb843a,63);
      round(21.326,2.686,s,r*1.18,.058,r*.8,brass,63);
      round(21.326,2.674,s,r*1.2,.013,r*1.18,0x925725,63);
      round(21.326,2.652,s,.021,.031,.027,iron,63);
      block(21.48,3.64,s,.28,.023,.016,iron,63);
    }
    // Trapped iron gully in the scullery, and two coarse towels on pegs
    // beside the drying table, clear of the opening into the pantry.
    block(24.31,.001,2.047,.38,.006,.38,0x6c6556,63);
    block(24.31,.007,2.047,.32,.003,.32,0x322e26,0);
    for(let j=-3;j<=3;j++) block(24.31+.043*j,.01,2.047,.02,.003,.323,iron,63);
    block(23.35,1.68,6.251,1.62,.116,.084,oak);
    for(const a of signs) {
      const e=23.35+a*.353;
      block(e,1.737,6.147,.042,.04,.243,oak);
      for(let i=-3;i<=3;i++) {
        const y=.93+.033*Math.abs(i)+(a>0?.096:0);
        const s=6.099-.009*(i%2);
        block(e+i*.044,y,s,.046,1.76-y,.021,i%2?0xdaccad:cream,67);
        block(e+i*.044,y+.057,s-.011,.046,.021,.004,a>0?blue:0xa95338,67);
      }
      block(e,1.761,6.159,.31,.022,.136,cream,67);
      block(e,1.282,6.218,.31,.48,.022,0xdfd4bc,67);
    }
  }
  for(const [e,s] of p.lamps) {
    if(cook) {
      const y=2.62;
      round(e,h-.072,s,.061,.072,.129,iron,63);
      round(e,y+.32,s,.012,h-y-.38,.012,iron,63,6);
      round(e,y+.295,s,.067,.085,.026,brass,63);
      for(const a of signs) {
        block(e+a*.163,y-.043,s,.015,.34,.016,iron,63);
        block(e+a*.092,y-.05,s,.148,.019,.016,iron,63);
      }
      round(e,y-.143,s,.045,.087,.12,0x926235,63);
      round(e,y-.056,s,.12,.057,.068,brass,63);
      round(e,y,s,.065,.09,.092,cream,62);
      round(e,y+.09,s,.092,.102,.048,china,62);
      round(e,y+.192,s,.048,.132,.044,cream,62);
      round(e,y+.19,s,.271,.021,.272,cream,0,18);
      round(e,y+.211,s,.274,.095,.082,0x38584d,63,18);
      round(e,y+.207,s,.278,.013,.271,brass,63,18);
      continue;
    }
    const y=2.29;
    round(e,y+.21,s,.017,h-y-.21,.017,iron);
    round(e,y+.19,s,.112,.083,.056,brass,63);
    round(e,y,s,.107,.2,.077,cream,62);
    round(e,y-.055,s,.104,.053,.139,brass,63);
    round(e,y+.14,s,.251,.072,.11,sage);
  }
  for(const item of p.items) fit(item);
}
function stairs({e:offset,s:origin,base}) {
  const deck=workshop(base?upper:lower);
  const block=(e,y,s,...args)=>deck.block(e+offset,y,s+origin,...args);
  const point=(e,y,s)=>deck.point(e+offset,y,s+origin);
  // Leave the lower run clear beneath the second attic flight.
  const bottom=base?flight/2-.17:0;
  block(7.77,bottom,5.12,3.59,flight/2-bottom,1.08,oak);
  for(let j=0;j<10;j++) {
    const s=2.01+(j+.5)*.257;
    for(const [e,rise] of [[6.92,(j+1)*.166],[8.47,flight-j*.166]]) {
      const soffit=base?rise-.213:0;
      block(e,soffit,s,1.44,rise-.039-soffit,.257,oak);
      block(e,rise-.039,s,1.46,.039,.277,pine);
    }
    const a=(j+1)*.166;
    for(const y of [a,flight-j*.166]) block(7.695,y,s,.046,.87,.047,dark);
  }
  for(const [start,end] of [[.96,2.57],[flight+.88,2.57]]) {
    for(const i of signs) {
      const a=7.695+i*.043;
      quad(point(a,start,2.01),point(a,end,4.58),point(a,end-.086,4.58),point(a,start-.086,2.01),oak);
      quad(point(a,start,2.01),point(a,end,4.58),point(7.695,end,4.58),point(7.695,start,2.01),pine);
    }
  }
  block(7.695,0,2.01,.125,flight+.97,.13,dark);
  block(7.695,0,4.58,.11,2.65,.11,dark);
  if(annexeStairs.some(t=>t.s===origin && t.base===base+flight))return;
  block(6.9,flight+.85,2.01,1.61,.085,.089,oak);
  for(let j=0;j<9;j++) block(6.16+.17*j,flight,2.01,.046,.85,.045,dark);
}
export function buildService(id) {
  openShell(id,null,()=>furnishing(id==='kitchen'?kitchen:lower),true);
  if(id!=='kitchen') {furnishing(upper); furnishing(attic); annexeStairs.forEach(stairs);}
  surface(0);
}

// A single small texture holds the wall shade, window wash, lamp pools
// and furniture footprints for the kitchen and all three lodging floors.
// Rotate the kitchen in its slot. At 9 by 12 samples per metre, all
// four plans fit the existing texture, with a gap between storeys.
export function serviceLight() {
  const data=new Uint8Array(480*384*4);
  for(const p of [kitchen,lower,upper,attic]) {
    const cook=p===kitchen,ox=cook?0:14+13*floorIndex(p);
    function paint({e,s,w=0,d=0},channel,radius,intensity) {
      const a=(cook?s:e)+ox,b=cook?e:s;
      if(cook)[w,d]=[d,w];
      for(let j=Math.max(0,Math.floor((b-d/2-radius)*12));j<Math.min(384,(b+d/2+radius)*12);j++)
        for(let i=Math.max(ox*9,Math.floor((a-w/2-radius)*9));i<Math.min((ox+(cook?13:12))*9,(a+w/2+radius)*9);i++) {
          const x=Math.max(0,Math.abs((i+.5)/9-a)-w/2),y=Math.max(0,Math.abs((j+.5)/12-b)-d/2);
          const k=(j*480+i)*4+channel;
          data[k]=Math.max(data[k],255*(cook?intensity(y,x):intensity(x,y)));
        }
    }
    for(const b of p.walls) paint(b,0,1.5,(x,y)=>Math.exp(-3*Math.hypot(x,y)));
    for(const b of p.items) paint(b,3,.9,(x,y)=>Math.exp(-4*Math.hypot(x,y)));
    for(const b of p.windows) {
      const {e,s,dx,dz}=b;
      paint({e:e+dz*1.4,s:s-dx*1.4},1,6,(x,y)=>Math.exp(-.43*(x*dx+y*dz)**2-.096*(x*dz+y*dx)**2));
    }
    for(const [e,s] of p.lamps) paint({e,s},2,4,(x,y)=>Math.exp(-.31*(x*x+y*y)));
  }
  return data;
}
// Project the cookhouse alone into the estate depth buffer. The visitor
// can walk round a stationary table without invalidating this projection.
const kitchenSpace=`
uniform vec3 kitchenSun;
vec3 kitchenClip(vec3 p) {
  vec3 side=normalize(vec3(kitchenSun.z,0.,-kitchenSun.x));
  vec3 d=p-vec3(${kitchen.north+kitchen.d/2},${serviceFloor+1.97},-33.);
  return vec3(dot(d,side),dot(d,cross(kitchenSun,side)),-dot(d,kitchenSun))/16.;
}
`;
export const kitchenDepth=kitchenSpace+`
layout(location=0) in vec3 vertex;
layout(location=2) in vec4 paint;
void main(){
  // Only the panes transmit direct sunlight.
  gl_Position=paint.a==66. ? vec4(2.,2.,2.,1.) : vec4(kitchenClip(vertex),1.);
}`;
export const serviceFragment=kitchenSpace+`
uniform highp sampler2DShadow shade;
uniform vec3 beam,sun;
uniform vec4 sunBand;
${roomSunGLSL}
uniform vec4 cycle;
uniform float kitchenScale;
in vec3 pos,n;
in vec4 pigment;
out vec4 color;
uniform vec3 eye,ambientTint,solar;
uniform float dusk,hour;
uniform sampler2D grain,reflected;
float noise(vec2 p){return texture(grain,p/256.).r;}
void main() {
  vec3 view=eye-pos;
  vec3 N=dot(n,view)>0.?n:-n;
  bool cook=pos.z> -51.;
  float type=round(pigment.a),h=pos.y-${serviceFloor};
  float floorNo=cook?0.:clamp(floor((h+.001)/3.32),0.,2.);
  vec2 uv=cook?vec2(-19.-pos.z,pos.x-${kitchen.north}.):vec2(${lower.west}.-pos.z,pos.x-${lower.north}.);
  h-=floorNo*3.32;
  vec2 q=abs(N.y)>.5?pos.xz:vec2(abs(N.x)>.5?pos.z:pos.x,pos.y);
  vec3 base=pigment.rgb;
  float tex=noise(q*30.)-.5;
  if(type==69.) {
    // Read estate time on the clock above the common table.
    vec2 dial=vec2(pos.z+${(diningClock.e-lower.west).toFixed(4)},h-2.15);
    for(int i=0;i<2;i++) {
      float angle=hour*(i==0?.5235987756:6.283185307);
      vec2 hand=vec2(sin(angle),cos(angle));
      if(length(dial-hand*clamp(dot(hand,dial),0.,i==0?.11:.16))<.009) base=vec3(.16,.14,.12);
    }
  }
  if(type==66.) {
    vec3 glass=mix(vec3(.84,.87,.76),vec3(1.17,1.2,1.27),smoothstep(.9,2.3,h));
    if(cook) {
      // Uneven drawn glass, cool sky over a softened band of tree colour.
      vec3 ray=normalize(-view);
      float level=h+ray.y*2.8+.19*noise(q*1.8)+.028*tex;
      vec3 leaves=mix(vec3(.64,.61,.52),vec3(.55,.68,.43),cycle.x);
      leaves=mix(leaves,vec3(.94,.94,.91),cycle.w);
      glass=mix(leaves,vec3(.95,1.04,1.14),smoothstep(.54,2.08,level));
      glass+=.08*(noise(q*3.+ray.xz*4.)-.5)+.035*tex;
      glass+=vec3(.99,.66,.37)*dusk*(.21+.07*noise(q*2.));
    }
    color=vec4(glass*ambientTint*(1.-.69*dusk)+.028*tex,1.);
    return;
  }
  if(type==60.||type==61.) {
    base+=vec3(1.,.76,.51)*(.14*(noise(q*vec2(88.,2.1)+.14*tex)-.5)+.08*(noise(q*vec2(12.,1.3))-.5));
    if(type==60.) {
      float row=q.x*5.;
      base+=.09*(noise(vec2(floor(row),1.))-.5)-.16*smoothstep(.45,.5,abs(fract(row)-.5));
    }
  } else if(type==14.||type==68.) {
    vec2 tile=type==14.?vec2(q.x+q.y,q.x-q.y)/.61:q/.165;
    vec2 edge=abs(fract(tile)-.5);
    if(type==14.) {
      base=mix(vec3(.73,.43,.28),vec3(.85,.61,.43),mod(floor(tile.x)+floor(tile.y),2.));
      float rim=min(min(uv.x,28.-uv.x),min(uv.y,13.-uv.y));
      if(rim<.85) base*=.63;
    }
    if(cook) {
      float joint=smoothstep(.459,.499,max(edge.x,edge.y));
      base+=.05*tex+.108*(noise(floor(tile)+.5)-.5)-.146*joint;
      if(type==14.) {
        // Dark quarry-tile edging and two narrow rows of pale slips.
        float border=min(min(uv.x,28.-uv.x),min(uv.y,13.-uv.y));
        base*=vec3(.89,.92,.89);
        if(border<.89 || (border>.94 && border<.986)) {
          base=mix(vec3(.37,.23,.16),vec3(.79,.62,.42),step(.845,border));
          base+=.038*tex-.09*joint;
        }
      } else {
        float glaze=pow(1.-clamp(dot(N,normalize(view)),0.,1.),3.);
        base+=.09*glaze*(1.-joint);
      }
    } else base+=.07*tex+.085*(noise(floor(tile)+.5)-.5)-.16*smoothstep(.46,.5,max(edge.x,edge.y));
  } else if(type==67.) base+=.06*tex;
  else base+=.029*tex;
  vec2 shadeUV=uv+vec2(-N.z,N.x)*.14;
  shadeUV=cook?shadeUV.yx:shadeUV+vec2(14.+floorNo*13.,0.);
  vec4 m=texture(reflected,shadeUV*vec2(9./480.,12./384.));
  float edge=min(abs(h),abs((cook?3.94:floorNo>1.?2.7:3.03)-h));
  float relief=dot(N,vec3(.118,.092,-.081));
  float occlusion=(1.-.22*m.r-.13*exp(-edge*4.))*(1.-.49*m.a*exp(-abs(h)*9.));
  float skyWash=.17+.29*smoothstep(.03,.65,solar.y);
  vec3 light=ambientTint*(vec3(1.,.981,.935)*(.78+relief)+skyWash*m.g);
  light+=vec3(1.,.671,.386)*dusk*(.39+.61*m.b+relief);
  if(cook) {
    float facing=max(0.,dot(N,solar));
    light*=vec3(.88,.90,.92);
    if(solar.y>.01 && facing>0.) {
      vec3 coord=kitchenClip(pos+N*.018)*.5+.5;
      coord.xy*=kitchenScale;
      coord.z-=.00035;
      float direct=texture(shade,coord);
      light+=beam*sunBand.w*(direct*facing*1.12);
    }
    float fire=exp(-.69*abs(uv.x-7.7)-.43*abs(uv.y-6.25)-.42*h);
    float oven=exp(-1.07*abs(uv.x-1.65)-1.19*abs(uv.y-10.13)-.55*h);
    light+=vec3(.43,.18,.041)*(fire+oven);
  }
  else light+=beam*transmitted(pos-vec3(${lower.north}.,${serviceFloor},${lower.west}.),N,12.);
  vec3 lit=base*light*occlusion;
  if(type==62.) lit+=vec3(1.,.61,.19)*(.41+dusk);
  if(type==63.) lit+=vec3(1.,.81,.59)*(.36-.2*dusk)*pow(max(0.,dot(reflect(-normalize(view),N),normalize(vec3(.3,.76,.4)))),12.);
  if(cook && type==63.) {
    // Broad, cool stripes of reflected window light on turned copper.
    vec3 r=reflect(-normalize(view),N);
    float glint=pow(max(0.,1.-abs(r.y-.17)),6.)*(.5+.5*abs(r.x));
    lit+=glint*ambientTint*mix(vec3(.12),base,.28);
  }
  color=vec4(lit,1.);
}`;
