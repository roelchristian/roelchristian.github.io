import {surface,ring,quad} from './mesh.js';
import {roomCell} from './exteriorDetail.js';

const oak=0x62422e,deal=0xad8153,iron=0x393735,linen=0xede0c3,brass=0xbe9253,
  fired=0xa45e40,pitch=0x372b24,copper=0xb46539,leaf=0x475d4b;
export function furnish(room,p,block,H){
  const {centre,W,D}=room;
  roomCell(p(centre,1,0),Math.hypot(W,D,H),close=>contents(room,p,block,H,close));
}
function contents(room,p,block,H,close){
  const {W,D,centre,seed,fit,kind}=room;
  const cloth=[0x994f3e,0x536a69,0x756351,0x566178,0x7c774d][seed%5];
  const at=(u,h,v)=>p(centre+u,h+.14,v);
  const B=(u,h,v,w,t,d,c)=>block(centre+u,h+.14,v,w,t,d,c);
  const near=fn=>{if(close)fn()};
  surface(0);
  const industrial=['boiler','spirit','butter'].includes(kind);
  if(!room.upperDeck)B(0,-.01,0,2*W-.32,.019,2*D-.39,industrial?0x918575:0x98734e);
  near(()=>{
    const spacing=industrial?.64:.28;
    if(!room.upperDeck)for(let i=-D+.49;i<D-.31;i+=spacing)B(0,.01,i,2*W-.49,.003,.012,industrial?0x776b60:oak);
    if(kind!=='rent'&&kind!=='clerks')for(let i=-W+1.17;i<W-.6;i+=2.22)B(i,H-.57,0,.17,.21,2*D-.46,oak);
    for(const side of [-1,1]){
      // Dividing walls are 16 cm thick. The end walls sit on the lot line.
      const outside=room.family?room.lot[2]/2-side*centre:W;
      const face=outside<=W+.11?outside-.28:W-.08;
      B(side*(face-.035),0,0,.075,.19,2*D-.54,oak);
    }
  });
  for(const {type,u,v,b,t} of fit){
    const facing=type==='deeds'&&kind==='rent'?-1:1;
    const box=(x,h,z,w,y,d,col)=>B(u+x*facing,h,v+z*facing,w,y,d,col);
    const drum=(x,h,z,r,y,rt,col,n=8)=>ring(...at(u+x,h,v+z),r,y,rt,col,n);
    const detail=near;
    const face=(x,y,z,w,h,col)=>quad(...[[-1,0],[1,0],[1,1],[-1,1]].map(([i,j])=>at(u+x+i*w/2,y+j*h,v+z)),col);
    const table=(h=.77)=>{
      for(const side of [-1,1])box(side*(b/2-.17),0,0,.11,h,t*.84,oak);
      box(0,h-.08,0,b,.08,t,deal);
      detail(()=>box(0,h*.32,0,b-.24,.08,.08,oak));
    };
    const barrel=(x,z,h,r)=>{
      drum(x,0,z,r*.85,h*.52,r,deal);
      drum(x,h*.52,z,r,h*.48,r*.85,oak);
      detail(()=>{for(const y of [.13,.49,.84]){
        const radius=r*(1.03-.29*Math.abs(.5-y));
        drum(x,y*h,z,radius,.047,radius,iron,12);
      }});
    };
    switch(type){
    case 'partition':{
      const long=t>b;
      // A barred opening gives the inspector a clear view of the stills.
      if(long){
        box(0,0,0,b,1.08,t,0xb18a60);
        box(0,2.12,0,b,.8,t,0xb18a60);
        for(const s of [-1,1])box(0,1.08,s*(t/4+.5),b,1.04,t/2-1,0xb18a60);
        for(const h of [1.08,2.12])box(0,h-.036,0,.24,.072,2.18,oak);
        for(const z of [-1,1])box(0,1.08,z,.205,1.04,.08,oak);
        for(let j=-4;j<=4;j++)box(0,1.08,j*.212,.036,1.04,.036,iron);
      }else box(0,0,0,b,2.92,t,0xb18a60);
      for(const h of [.12,2.72])box(0,h,0,b+.05,.09,t+.05,oak);
      detail(()=>{
        for(let q=.11;q<Math.max(b,t);q+=.235){
          if(long&&Math.abs(q-t/2)<1)continue;
          box(long?0:q-b/2,0,long?q-t/2:0,long?b+.01:.013,2.91,long?.013:t+.01,oak);
        }
      });
      break;
    }
    case 'deeds':
      box(0,0,0,b,1.34,t,oak);
      for(const s of [-1,1]){
        box(s*b*.233,.12,t/2,b*.44,1.12,.048,leaf);
        box(s*b*.233,.18,t/2+.026,b*.36,1,.024,0x374d3e);
      }
      box(0,.54,t/2+.055,.21,.13,.047,iron);
      box(.03,.47,t/2+.087,.072,.12,.041,brass);
      detail(()=>{
        for(const s of [-1,1])for(const y of [.26,1.07])
          box(s*b*.382,y,t/2+.047,.22,.038,.026,iron);
        for(let i=0;i<3;i++){
          const h=1.34+i*.067;
          box(-.13,h,0,.62,.067,.39,i===1?linen:cloth);
          box(-.22,h,.2,.022,.067,.02,oak);
        }
      });
      break;
    case 'petitions':
      table(.88);
      for(let i=0;i<2;i++){
        const x=-.41+.61*i;
        box(x,.88,0,.56,.08,.46,oak);
        box(x,.96,0,.42,.026,.34,linen);
        for(const s of [-1,1])box(x+s*.26,.96,0,.04,.069,.46,deal);
      }
      drum(.64,.88,0,.064,.14,.038,iron);
      break;
    case 'gauge':
      // Brass measuring vessels, a graduated glass trial cylinder
      // and the wooden case for the inspector's instruments.
      table(.84);
      box(-.39,.84,0,.61,.16,.45,oak);
      box(-.39,1,-.19,.61,.38,.069,deal);
      for(let i=0;i<3;i++){
        const x=.09+i*.25,h=.59-.13*i;
        drum(x,.84,0,.102,.04,.102,brass);
        drum(x,.88,0,.08,h,.08,i?copper:0xaebfbc);
        drum(x,.88+h,0,.092,.025,.092,brass);
        detail(()=>{for(let j=1;j<7;j++)box(x-.022,.88+j*h/7,.081,.06,.009,.01,iron)});
      }
      detail(()=>{for(const z of [-.09,.052])box(-.39,1,z,.44,.034,.038,brass)});
      break;
    case 'waterButt':
      barrel(0,0,1.44,.63);
      drum(0,1.44,0,.46,.008,.46,0x465b5e);
      break;
    case 'hoseStand':
      table(.67);
      for(const x of [-.62,.62]){
        for(let i=0;i<3;i++){
          const h=.67+i*.132;
          drum(x,h,0,.45,.13,.45,cloth,12);
          drum(x,h+.13,0,.12,.002,.12,pitch);
          if(i===2)detail(()=>{
            const pt=(a,r)=>at(u+x+r*Math.cos(a),h+.134,v+r*Math.sin(a));
            for(const r of [.23,.32,.41])for(let j=0;j<12;j++){
              const a=j*Math.PI/6,c=a+Math.PI/6;
              quad(pt(a,r),pt(c,r),pt(c,r-.015),pt(a,r-.015),oak);
            }
          });
        }
        box(x,.67,.446,.094,.395,.034,brass);
        box(x,1.065,0,.094,.018,.919,oak);
      }
      break;
    case 'fireRack':
      // Double ladder rails, hook poles and leather buckets.
      for(const x of [-3.94,-1.38,1.38,3.94]){
        box(x,0,-.14,.11,2.74,.12,oak);
        for(const h of [1.28,2.18])box(x,h,0,.09,.082,.57,iron);
      }
      for(const h of [1.38,1.96])box(0,h,.1,b,.09,.105,deal);
      box(0,1.12,-.14,b,.13,.11,oak);
      for(let x=-3.9;x<=3.91;x+=.78){
        drum(x,.52,.075,.107,.34,.176,0x7c392b);
        drum(x,.86,.075,.178,.024,.178,iron);
        drum(x,.884,.075,.15,.008,.15,pitch);
        for(const s of [-1,1])box(x+s*.136,.88,.075,.018,.19,.022,iron);
        box(x,1.07,-.02,.29,.026,.24,iron);
      }
      detail(()=>{
        for(let i=-10;i<=10;i++)box(0.419*i,1.47,.1,.059,.49,.076,deal);
        for(const z of [-.035,.095,.219]){
          box(0,2.262,z,7.66,.062,.062,deal);
          box(3.75,2.25,z,.19,.29,.063,iron);
        }
      });
      break;
    case 'fireEngine':{
      const red=0x873124;
      for(const z of [-1.08,.62]){
        const r=z<0?.58:.46;
        box(0,r-.062,z,1.91,.124,.124,iron);
        for(const s of [-1,1]){
          const pt=(a,d)=>at(u+s*.9,r+d*Math.cos(a),v+z+d*Math.sin(a));
          for(let i=0;i<16;i++){
            const a=i*Math.PI/8,m=a+Math.PI/8;
            quad(pt(a,r),pt(m,r),pt(m,r-.069),pt(a,r-.069),iron);
            if(i%2===0)quad(pt(a,.06),pt(a,r-.063),pt(a+.1,r-.063),pt(m,.06),red);
          }
          box(.905*s,r-.085,z,.21,.17,.17,red);
        }
      }
      box(0,.505,.62,.53,.18,.29,oak);
      box(0,.63,-.22,1.36,.13,2.34,red);
      box(0,.76,-.22,1.21,.48,1.68,red);
      box(0,1.24,-.22,1.25,.048,1.71,brass);
      for(const s of [-1,1]){
        box(s*.45,.63,1.51,.07,.082,1.28,deal);
        drum(0,1.288,-.22+s*.39,.11,.36,.11,copper);
        drum(0,1.648,-.22+s*.39,.043,.16,.044,iron);
        box(0,1.73,-.22+s*1.38,1.94,.074,.087,oak);
      }
      box(0,1.73,-.22,.102,.082,2.79,red);
      drum(0,1.288,-.22,.078,.442,.078,iron);
      drum(.37,1.288,-.22,.171,.48,.171,copper);
      drum(.37,1.768,-.22,.171,.14,.058,brass);
      detail(()=>{
        for(const h of [.82,1.14])box(0,h,-.22,1.225,.031,1.69,brass);
        box(0,.65,2.1,.98,.071,.082,iron);
        drum(-.36,1.288,-.22,.082,.26,.082,brass);
        box(-.36,1.49,.02,.12,.082,.53,brass);
      });
      break;
    }
    case 'wall':{
      const stair=kind==='clerks'&&b<1.3||kind==='rent'&&(Math.abs(u)===1.28||u===0);
      const height=stair&&room.upperDeck?1.01:H-.14;
      box(0,0,0,b,height,t,stair?oak:0xe7d9ba);
      box(0,height-.08,0,b+.075,.08,t+.075,oak);
      detail(()=>box(0,0,0,b+.055,.17,t+.055,oak));
      break;
    }
    case 'safe':
      box(0,0,0,b,1.8,t,iron);
      box(0,.13,t/2,b-.24,1.55,.06,leaf);
      box(-.37,.82,t/2+.04,.12,.34,.08,brass);
      for(const y of [.34,1.47])box(.55,y,t/2,.22,.13,.11,iron);
      break;
    case 'cradle':
      for(const s of [-1,1]){
        box(0,0,s*.43,b,.078,.094,oak);
        box(0,.078,s*.43,.39,.16,.074,deal);
        box(0,.238,s*(t/2-.03),b,.48,.06,oak);
        box(s*(b/2-.027),.238,0,.054,.34,t-.1,deal);
      }
      box(0,.238,0,b,.07,t,oak);
      box(0,.308,0,b-.11,.1,t-.12,linen);
      box(0,.408,.11,b-.13,.072,t-.36,cloth);
      break;
    case 'bed':case 'bunk':
      for(const h of type==='bed'?[.43]:[.38,1.52]){
        box(0,h-.18,0,b,.18,t,oak);box(0,h,0,b-.04,.14,t-.06,linen);
        box(0,h+.14,.29,b-.03,.075,t-.65,cloth);
        const pillows=b>1.4?[-.235,.235]:[0];
        for(const shift of pillows)box(shift*b,h+.14,-.77,b*(shift?.4:.76),.14,.39,0xf3e8cd);
        detail(()=>{for(const z of [.63,.74,.78])box(0,h+.215,z,b-.02,.007,.028,linen)});
      }
      for(const s of [-1,1])if(type==='bed'||s<0)box(0,0,s*(t/2-.036),b,type==='bed'?(s<0?1.06:.69):1.98,.078,oak);
      if(type==='bunk'){
        // Foot ladder and a low retaining rail on the upper tier.
        for(const s of [-1,1]){
          box(s*(b/2-.034),0,t/2-.036,.068,1.98,.072,oak);
          box(s*.21,0,t/2-.036,.055,1.94,.072,deal);
        }
        for(const y of [.48,.76,1.04,1.32])box(0,y,t/2-.035,.45,.055,.07,deal);
        for(const s of [-1,1])box(s*(b/2-.034),1.81,0,.068,.12,t-.1,oak);
      }
      break;
    case 'stove':
      box(0,0,0,b,.19,t,0x756554);
      box(0,.19,0,.86,1.53,.86,leaf);
      box(0,1.72,0,.98,.11,.98,0x374738);
      box(0,1.83,0,.24,H-2.17,.24,iron);
      for(const s of [-1,1])box(0,.31,.442*s,.45,.47,.047,iron);
      detail(()=>{
        for(let j=1;j<=6;j++)box(0,.19+.21*j,0,.88,.018,.88,0x768268);
        for(const s of [-1,1])box(.14,.56,s*.48,.12,.036,.065,brass);
      });break;
    case 'chest':
      box(0,0,0,b-.14,.04,t-.11,oak);box(0,.04,0,b,.49,t,cloth);box(0,.53,0,b+.04,.067,t+.04,oak);
      if(kind==='quarters'||kind==='tenement'){
        const side=seed%2?1:-1;
        box(side*.34,.597,0,.65,.11,.49,linen);
        box(side*.34,.707,0,.6,.077,.44,cloth);
        detail(()=>{
          drum(-side*.34,.597,0,.122,.034,.122,deal);
          drum(-side*.34,.631,0,.083,.105,.083,linen);
          drum(-side*.34,.736,0,.122,.025,.122,deal);
        });
      }
      detail(()=>{for(const s of [-1,1])box(s*b*.34,.05,0,.048,.56,t+.03,iron);
        box(0,.36,0,.12,.23,t+.06,brass)});break;
    case 'seat':table(.45);break;
    case 'supper':case 'ledger':case 'survey':case 'tools':case 'nets':
      table();
      if(type==='supper'){
        const jug=.18-b/2;
        drum(jug,.77,0,.089,.24,.134,fired);
        drum(jug,1.01,0,.134,.11,.063,fired);
        detail(()=>{for(let i=0;i<(b>2?5:2);i++){
          const x=jug+.35+i*(b-.76)/(b>2?4:1);
          drum(x,.77,.14,.095,.086,.16,linen);
          drum(x,.856,.14,.124,.004,.124,0xab7847);
        }});
      }else if(type==='ledger'||type==='survey'){
        box(0,.77,0,1.08,.046,.61,type==='ledger'?cloth:linen);
        for(const s of [-1,1])box(.25*s,.816,0,.48,.024,.54,linen);
        drum(.69,.77,.15,.063,.119,.047,iron);
        if(!room.upperDeck&&(kind==='rent'&&u<0||kind==='spirit'))detail(()=>{
          // The desk seal, wax, folded circulars and a stamped return.
          drum(-.696,.77,.12,.058,.033,.058,brass);
          drum(-.696,.803,.12,.023,.093,.037,oak);
          drum(-.696,.896,.12,.048,.036,.036,oak);
          box(-.70,.77,-.11,.045,.03,.197,0x963128);
          drum(.33,.841,.142,.042,.009,.042,0x9e382d);
          box(.74,.77,-.19,.33,.057,.18,linen);
          box(.74,.827,-.19,.022,.005,.18,0x83372e);
        });
        detail(()=>{for(let i=0;i<9;i++)box(-.24,.841,-.2+i*.045,.36,.004,.008,oak);
          if(type==='survey')for(let j=0;j<3;j++)box(.21+j*.065,.841,0,.012,.006,.48,leaf)});
      }else if(type==='nets'){
        for(const s of [-1,1])box(.92*s,.77,0,.063,1.34,.063,oak);
        box(0,2,0,1.94,.056,.06,deal);
        detail(()=>{
          for(let i=-12;i<=12;i++)face(i*.074,1,.01,.012,1,leaf);
          for(let i=0;i<=14;i++)face(0,1+i*.07,.02,1.8,.012,leaf);
          for(let i=-4;i<=4;i++)drum(.21*i,1.92,0,.056,.14,.055,deal);
        });
      }else for(let i=-1;i<=1;i++){
        box(i*.46,.77,0,.048,.84,.05,deal);box(i*.46+.085,1.47,0,.24,.15,.09,iron);
      }
      break;
    case 'files':case 'cheese':case 'cupboard':
      box(0,0,-t*.46,b,2.15,.067,oak);
      for(const s of [-1,1])box(s*(b/2-.04),0,0,.08,2.15,t,oak);
      for(let i=0;i<5;i++){
        const h=.12+.493*i;box(0,h,0,b,.061,t,deal);
        if(i===4)continue;
        if(type==='cheese')for(let j=-2;j<=2;j++)drum(.62*j,h+.061,0,.259,.19,.25,0xdabe76);
        else if(type==='files'){
          for(let j=-1;j<=1;j++)box(j*.73,h+.061,0,.69,.32,.51,[cloth,leaf,oak][(j+1+i)%3]);
          detail(()=>{for(let j=-4;j<=4;j++){
            face(.241*j,h+.061,.26,.012,.32,pitch);
            face(.241*j+.105,h+.24,.263,.14,.064,linen);
          }});
        }else if(i<2)box(0,h+.061,0,b-.16,.434,t-.04,cloth);
        else for(const x of [-.4,0,.4])drum(x,h+.061,0,.12,.23,.093,i===2?linen:fired);
      }break;
    case 'wash':{
      table(.82);
      const china=0xf2eedb,blue=0x435971;
      drum(-.17,.82,0,.15,.18,.29,china,12);
      drum(-.17,1,0,.29,.021,.29,blue,12);
      drum(-.17,1.021,0,.26,.003,.26,0xbecacd,12);
      drum(.41,.82,0,.085,.16,.15,china,10);
      drum(.41,.98,0,.15,.13,.075,china,10);
      drum(.41,1.11,0,.075,.07,.094,blue,10);
      detail(()=>{
        const edge=(v>0?-1:1)*(t/2+.012);
        box(-.55,.82,edge/2,.21,.018,Math.abs(edge)+.02,linen);
        box(-.55,.49,edge,.21,.35,.025,linen);
        box(-.55,.53,edge+Math.sign(edge)*.018,.21,.018,.012,blue);
        box(.56,.974,0,.045,.17,.04,china);
        for(const h of [.974,1.12])box(.49,h,0,.155,.024,.04,china);
      });
      break;
    }
    case 'pans':
      table(.85);
      for(const x of [-.89,0,.89]){
        drum(x,.85,0,.27,.136,.36,0x868982,12);drum(x,.986,0,.33,.01,.33,linen,12);
      }break;
    case 'churn':
      drum(0,0,0,.39,.95,.26,deal);drum(0,.95,0,.29,.061,.29,oak);
      drum(0,1.011,0,.037,.67,.037,deal);
      for(const h of [.12,.76])drum(0,h,0,.41-h*.14,.042,.4-h*.14,iron);break;
    case 'casks':for(const x of [-1.13,0,1.13])barrel(x,0,1.32,.53);break;
    case 'vat':
      drum(0,0,0,1.36,2,1.49,deal,16);drum(0,2,0,1.38,.01,1.38,0x63503b,16);
      for(const h of [.15,.95,1.83])drum(0,h,0,1.39+.065*h,.083,1.39+.065*h,iron,16);
      break;
    case 'still':
      drum(0,0,0,1.52,1.13,1.52,fired,16);
      drum(0,1.13,0,1.39,.87,.99,copper,16);drum(0,2,0,.99,.48,.31,copper,16);
      drum(0,2.48,0,.31,1.46,.23,copper,12);
      box(.74,3.8,0,1.58,.18,.18,copper);drum(1.48,.28,0,.13,3.52,.13,copper);
      detail(()=>{box(0,.29,1.48,.63,.62,.13,iron);drum(0,1.11,0,1.47,.084,1.47,brass,20)});
      break;
    case 'furnace':
      box(0,0,0,b,1.42,t,fired);drum(0,1.42,0,1.54,1.48,1.54,iron,16);
      drum(0,2.9,0,1.54,.41,.83,iron,16);drum(0,3.31,0,.32,.94,.32,iron);
      for(const s of [-1,1]){
        box(s*.72,.24,t/2,.91,.88,.13,iron);
        detail(()=>{for(let j=0;j<5;j++)face(s*.72,.31+j*.09,t/2+.07,.72,.042,pitch);
          box(s*.72,.94,t/2+.13,.45,.057,.16,brass)});
      }break;
    case 'cart':
      box(0,.68,-.52,1.51,.16,1.94,oak);
      if(kind==='fireDepot')for(const z of [-.99,-.06]){
        drum(0,.84,z,.387,.52,.445,deal);
        drum(0,1.36,z,.445,.52,.387,deal);
        for(const h of [1.09,1.56])drum(0,h,z,.433,.042,.433,iron);
      }
      for(const s of [-1,1]){
        box(s*.72,.84,-.52,.09,.54,1.94,deal);
        box(s*.57,.71,.96,.09,.09,1.36,oak);
        const pt=(a,r)=>at(u+s*.91,.65+r*Math.cos(a),v-.3+r*Math.sin(a));
        for(let i=0;i<16;i++){
          const a=i*Math.PI/8,m=a+Math.PI/8;
          quad(pt(a,.64),pt(m,.64),pt(m,.56),pt(a,.56),iron);
          if(i%2===0)quad(pt(a,.07),pt(a,.57),pt(a+.096,.57),pt(m,.07),deal);
        }
      }
      box(0,.57,-.3,2,.16,.16,oak);break;
    case 'bricks':
      table(.69);
      for(let i=0;i<Math.floor(b/.37);i++)box(-b/2+.24+i*.37,.69,0,.31,.12,.68,0xb68460);
      detail(()=>{for(let j=0;j<4;j++)box(0,.81,-.3+.2*j,b,.013,.018,oak)});break;
    case 'coal':case 'fodder':
      box(0,0,0,b,.72,t,oak);box(0,.72,0,b-.17,.22,t-.12,type==='coal'?iron:0xc19e53);
      detail(()=>{for(let i=-3;i<=3;i++)box(i*b/8,.01,0,.068,.77,t+.08,deal)});break;
    default:throw new Error('Unknown furnishing '+type);
    }
  }
}
