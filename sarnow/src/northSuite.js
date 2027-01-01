// Northern pavilion. b runs west towards the lake, s outwards from the palace.
// Keep the 2.4 m enfilade clear even when all sixty concert chairs are set.
const walnut=0x684131,ebony=0x302221,brass=0xb99251,linen=0xf6eacd,
  sea=0x426961,velvet=0x873c3a,slate=0x41546b,celadon=0xb6cabe;
export function northSuite({upper,wall,door,add,room}) {
  const put=(kind,b,s,face,w,d,c)=>add(-b,s,face,w,d,kind,c);
  const zone=(id,name,b,s,i,t,j,u)=>room(id,name,-b,s,-j,t,-i,u);
  const lamp=(b,s)=>put('lamp',b,s,'N',0,0);
  function partition(c,l,r,vertical,gaps){
    const draw=(fn,i,j)=>vertical?fn(-c-.14,i,-c+.14,j):fn(-j,c-.14,-i,c+.14);
    for(const [a,w=1.54] of gaps){
      draw(wall,l,a-w/2); draw(door,a-w/2,a+w/2); l=a+w/2;
    }
    draw(wall,l,r);
  }
  const cross=(b,t,u,...g)=>partition(b,t,u,true,g);
  const along=(s,i,j,...g)=>partition(s,i,j,false,g);
  const axis=[101,2.4],end=upper?30:38;
  for(const b of [0,10,20])cross(b,90.55,105.2,axis);
  along(96.4,0,10,[5]); along(96.4,10,20,[15]);
  along(105.2,0,upper?26:38,[7],[17],[23]);
  along(107.75,8.98,end,...(upper?[[11],[16],[21],[25]]:[[11],[17],[25],[35]]));
  for(const b of upper?[8.98,14,18.98,23.6]:[8.98,14,20,30])cross(b,107.75,111.45);
  zone('79','Pavilion stair hall',-2.79,99,-5.45,90.55,0,107.75);
  zone('79','Pavilion stair hall',-2.79,99,-5.45,107.75,8.98,111.45);
  zone('80',upper?'Collector’s anteroom':'Music anteroom',4,101,0,96.4,10,105.2);
  zone('81',upper?'Cabinet of antiquities':'Small music salon',14,101,10,96.4,20,105.2);
  zone('N100',upper?'Portfolio room':'Music library',5,94.8,0,90.55,10,96.4);
  zone('N101',upper?'Medal cabinet':'Musical instrument room',15,94.8,10,90.55,20,96.4);
  zone('N102','Service passage',12,106.45,0,105.2,end,107.75);
  zone('N103',upper?'Valet’s room':'Cloakroom',10.8,109.5,8.98,107.75,14,111.45);
  lamp(-2.79,101); lamp(5,101); lamp(15,101); lamp(5,93); lamp(15,93);
  for(const b of [11,16,22,26])lamp(b,109.5);
  for(const b of [7,19])lamp(b,106.45);
  put('Nclock',-.61,93,'E',.83,.64);
  put('sofa',-.78,96.7,'E',2.6,.94,sea);
  put('picture',-.2,96.7,'E',2.2,.08,'palace');
  put('desk',-4.78,103.6,'W',2.1,.85);
  put('chair',-3.78,103.6,'E',.62,.64,sea);
  put('rug',5,101,'N',8.3,7.5,sea);
  put('sofa',5,104.35,'S',2.95,.92,sea);
  put('tea',5,102.95,'N',1.58,.82);
  put('mirror',5,105,'S',2,.08);
  put('stove',.78,104.35,'W',.89,.86,celadon);
  put('study',4.95,98,'N',2.48,.93);
  put('chair',4.95,98.98,'S',.61,.6,sea);
  put('bust',8.92,97.6,'E',.76,.76);
  put('picture',9.81,98.1,'E',1.98,.08,'estate');
  put('stove',19.22,104.32,'E',.89,.86,celadon);
  put('rug',15,101,'S',8.4,7.3,upper?slate:velvet);
  for(const b of [.65,9.35])for(const s of [92,94.85])
    put(upper?'Nfolios':'books',b,s,b<5?'W':'E',2.42,.68);
  put('study',5,92.65,'N',2.88,1.2);
  put('chair',5,93.8,'S',.67,.65,sea);
  put('Nsheet',7.2,92.65,'N',1.08,.7);
  put('press',12.77,109.65,'E',2.48,.72);
  if(!upper){
    cross(38,90.55,111.45,axis,[106.45]);
    zone('82','Concert salon',29,101,20,90.55,38,105.2);
    zone('N104','Washroom',17,109.45,14,107.75,20,111.45);
    zone('N105','Refreshment pantry',25,109.5,20,107.75,30,111.45);
    zone('N106','Artists’ retiring room',34.5,109.5,30,107.75,38,111.45);
    zone('N107','Lake salon',44,101,38,90.55,49.45,111.45);
    put('Nstrings',10.68,93.52,'W',3.96,.76);
    put('press',19.36,93.52,'E',3.65,.77);
    put('Nviolin',15,92.66,'N',2.4,1.03);
    put('musicstand',12.7,94.5,'N',.76,.48);
    put('Nupright',12.8,97.15,'N',1.82,.84);
    put('stool',12.8,98,'S',.77,.41,velvet);
    put('Nharp',17.8,97.56,'S',1.26,.75);
    put('musicstand',16.47,98.8,'N',.75,.42);
    put('sofa',13.54,104.4,'S',2.57,.91,velvet);
    put('tea',13.54,103.04,'N',1.45,.74);
    put('chair',15.46,103.2,'E',.72,.72,sea);
    put('Nwc',19.18,109.45,'E',1,1.05);
    put('wash',14.71,109.6,'W',1.44,.82);
    put('mirror',14.2,109.6,'W',1.36,.08);
    put('press',9.62,109.65,'W',2.43,.81);
    put('bench',11.24,110.94,'S',1.95,.58,sea);
    put('china',20.69,109.62,'W',2.61,.69);
    put('wash',29.29,109.56,'E',1.7,.81);
    put('tea',26,110.77,'S',2.7,.86);
    put('chest',22.63,108.32,'N',2.47,.66);
    put('sofa',30.82,109.62,'W',2.32,.91,sea);
    put('wash',37.33,109.62,'E',1.73,.8);
    put('mirror',37.8,109.62,'E',1.55,.08);
    put('console',33.82,110.88,'S',1.58,.69,walnut);
    lamp(34.2,109.6); lamp(32,106.4);
    // The raised dais is fully occupied by piano, stool and ensemble desks.
    put('Ndais',29,92.56,'N',11.86,3.55);
    for(const b of [24.95,33.05]){
      lamp(b,97);lamp(b,102.68);
      put('bench',b,104.57,'S',2.51,.62,sea);
      put('picture',b+1.43,105,'S',2.73,.08,Math.round(b*3095));
    }
    for(const side of [-1,1]){
      for(let i=0;i<6;i++)for(let j=0;j<5;j++)
        put('Nseat',29+side*(1.35+.91*i),95.34+j*1.01,'S',.56,.55,sea);
      const b=29+side*8.19;
      put('stove',b,92,side>0?'E':'W',.89,.86,celadon);
      put('bust',b,98.52,'S',.72,.72);
      put('picture',29+side*8.8,95.3,side>0?'E':'W',3.2,.08,side>0?0x685346:0x526345);
    }
    for(const s of [95,107]){
      lamp(43.6,s);
      put('rug',43.65,s,'N',8.65,7.56,s<100?sea:slate);
      put('sofa',40.58,s,'W',2.93,.94,sea);
      put('tea',42.37,s,'E',1.59,.87);
      for(const k of [-1,1])put('chair',44.12,s+1.13*k,'E',.77,.79,velvet);
      put('console',48.78,s,'E',1.74,.71,walnut);
      put('flowers',46.73,s+2.4,'E',.76,.76);
    }
    put('Nfire',38.51,95,'W',2.87,.72);
    put('stove',38.82,109.77,'W',.89,.86,celadon);
    return;
  }
  // A private cross passage takes the back route round the collections.
  cross(26,102.98,105.34); along(102.98,26,30,[28,1.82]);
  cross(30,90.55,111.45,axis,[105.05,1.63]);
  along(99,30,49.45,[34.7],[44.6]);
  along(103,30,49.45,[34.7],[44.6]);
  cross(38,90.55,99,[96.4]); cross(38,103,111.45);
  zone('82','North lake bedroom',44.5,96.7,38,90.55,49.45,99);
  zone('N104','Bathing room',16,109.6,14,107.75,18.98,111.45);
  zone('N105','Water closet',21,109.6,18.98,107.75,23.6,111.45);
  zone('N106','Guest linen room',26,109.6,23.6,107.75,30,111.45);
  zone('N107','Cabinet of natural history',25,101,20,90.55,30,105.2);
  zone('N108','Guest dressing room',34.7,96.8,30,90.55,38,99);
  zone('N109','Lake passage',41,101,30,99,49.45,103);
  zone('N110','Second guest bedroom',34.7,106.1,30,103,38,111.45);
  zone('N111','Lake drawing room',44.6,105,38,103,49.45,111.45);
  // By-pass the second bedroom via the lake passage.
  put('bed',10.32,110.59,'W',1.11,2.16,slate);
  put('wash',9.59,108.97,'W',1.14,.71);
  put('Nbath',17.64,109.56,'E',2.08,.97);
  put('wash',14.69,109.56,'W',1.48,.76);
  put('Nwc',22.71,109.56,'E',1,1.05);
  put('wash',19.65,109.56,'W',1.17,.71);
  put('press',29.32,109.65,'E',2.65,.79);
  put('chest',26.48,110.89,'S',2.42,.7);
  for(const b of [10.72,19.28]){
    put('Nfolios',b,93.54,b<15?'W':'E',3.91,.72);
    put('bust',b,97.87,'E',.81,.81);
  }
  put('Nmedals',15,92.81,'N',3.4,1.27);
  put('Nantique',15,98.22,'N',4.23,1.06);
  put('bench',15,104.61,'S',2.83,.61,sea);
  for(const b of [12,18])put('bust',b,103.79,'S',.81,.81);
  put('rug',25,95,'S',8.39,7.84,sea);
  put('Nminerals',25,95,'S',4.39,1.36);
  put('Nspecimen',20.68,95,'W',5.87,.74);
  put('Nspecimen',29.32,95,'E',5.87,.74);
  put('desk',24.54,104.46,'S',1.75,.76);
  put('chair',24.54,103.56,'N',.61,.61,sea);
  lamp(25,95); lamp(25,101);lamp(28,106);lamp(34,95);lamp(34,107);
  lamp(34,101);lamp(44.5,101);lamp(44.5,95);lamp(44.5,107);
  put('press',30.7,93.2,'W',4.4,.82);
  put('press',37.32,93.2,'E',4.4,.82);
  put('wash',32.38,98.4,'S',1.79,.74);
  put('mirror',32.38,98.81,'S',1.68,.08);
  put('bench',34.45,93.6,'N',1.73,.61,sea);
  put('rug',44,95,'N',8.6,7.44,slate);
  put('bed',39.54,93.43,'W',2.18,2.53,sea);
  for(const s of [91.68,95.18])put('table',38.77,s,'W',.76,.74,walnut);
  put('Nfire',41.08,98.49,'S',3.03,.74);
  put('study',47.58,94.23,'E',2.3,.96);
  put('chair',46.52,94.23,'W',.72,.73,slate);
  put('sofa',47.49,98.13,'S',2.62,.88,sea);
  put('rug',34,107,'S',6.84,6.92,sea);
  put('bed',31.53,108.83,'W',1.68,2.29,slate);
  put('table',30.87,110.38,'W',.68,.64,walnut);
  put('press',37.38,109.65,'E',2.41,.76);
  put('wash',37.38,106.72,'E',1.32,.71);
  put('stove',37.18,103.89,'E',.89,.86,celadon);
  put('rug',44,107,'N',8.66,7.31,velvet);
  put('Nfire',38.51,107,'W',2.72,.74);
  put('sofa',43.8,109.8,'S',3.14,.97,sea);
  put('tea',43.8,108.1,'N',1.68,.84);
  for(const b of [42,45.6])put('chair',b,107,'N',.76,.78,sea);
  put('desk',48.11,106,'E',2.3,.87);
  put('chair',47.06,106,'W',.69,.69,sea);
  put('flowers',47.86,110,'S',.81,.81);
}

// Draw in the furniture's own axes. Plan loading remains independent of the
// mesh builder, so route workers never import render code via this module.
export function northDetail(f,w,d,c,kind,pieces,quad=f.quad) {
  const {B,R,p,use}=f;
  const sides=[-1,1];
  function top(x,z,y,a,b,dye){
    if(!quad)return B(x,z,y,a,b,.006,dye);
    quad(p(x-a/2,z-b/2,y),p(x+a/2,z-b/2,y),p(x+a/2,z+b/2,y),p(x-a/2,z+b/2,y),dye);
  }
  function panel(x,z,y,a,h,dye){
    if(!quad)return B(x,z,y,a,.006,h,dye);
    quad(p(x-a/2,z,y),p(x+a/2,z,y),p(x+a/2,z,y+h),p(x-a/2,z,y+h),dye);
  }
  function score(x,z,y){
    for(const k of sides){
      top(x+.124*k,z,y,.242,.33,linen);
      for(let i=-2;i<=2;i++)top(x+.124*k,z+.055*i,y+.002,.194,.007,ebony);
    }
  }
  function keys(z,y){
    B(0,z,y,1.26,.23,.047,linen);
    use(0);
    for(let i=0;i<51;i++){
      const x=(i-25)*.024;
      top(x,z,y+.048,.002,.226,ebony);
      if(i%7!==1&&i%7!==5)top(x,z-.038,y+.05,.015,.145,ebony);
    }
    // Raised music desk hinged immediately behind the keyboard.
    B(0,z-.163,y+.046,.61,.044,.13,walnut);
    B(0,z-.163,y+.16,.58,.044,.31,linen);
    for(let i=0;i<5;i++)panel(0,z-.139,y+.2+.052*i,.48,.009,ebony);
    panel(0,z-.138,y+.16,.014,.31,walnut);
  }
  function fiddle(x,y,z,k){
    for(const [h,a] of [[0,.161],[.17,.094],[.245,.128]])R(x,z,y+h*k,a*k,.115*k,a*k,0xa05126,7);
    B(x,z,y+.31*k,.066*k,.063*k,.41*k,ebony);
    B(x,z+.084*k,y+.174*k,.082*k,.128*k,.029*k,ebony);
    for(const a of sides){
      const x1=x+a*.011*k;
      quad(p(x1,z+.141*k,y+.043*k),p(x1+.004*k,z+.141*k,y+.043*k),
        p(x1+.004*k,z+.031*k,y+.706*k),p(x1,z+.031*k,y+.706*k),brass);
    }
    B(x,z,y+.698*k,.127*k,.076*k,.058*k,walnut);
  }
  switch(kind){
    case 'Nseat':
      // Two bentwood side rails each stand for both legs at distance.
      for(const k of sides){
        for(const j of sides){
          const x=k*.23,z=j*.221,h=j<0?.93:.43;
          if(quad){
            panel(x,z,0,.046,h,walnut);
            quad(p(x,z-.024,0),p(x,z+.024,0),p(x,z+.024,h),p(x,z-.024,h),walnut);
          }else B(x,z,0,.046,.046,h,walnut);
        }
      }
      use(0);
      B(0,0,.417,w,d,.086,c);
      B(0,-.22,.69,w,.067,.237,walnut);
      panel(0,-.184,.716,.432,.173,c);panel(0,-.256,.716,.432,.173,c);
      return;
    case 'Ndais':
      B(0,0,0,w,d,.179,walnut);B(0,0,.179,w,d,.04,brass);
      B(0,0,.219,w,d,.061,0x91664a);
      for(const k of sides)B(0,k*(d/2-.18),.28,2.4,.33,.015,velvet);
      for(const x of [-.71,.71])B(x,.384,.28,.103,.103,.727,ebony);
      B(-.38,-1.36,.28,.1,.1,.727,ebony);
      B(0,-.127,.975,1.67,1.18,.348,ebony);
      B(-.32,-1.146,.975,1.03,.857,.348,ebony);
      B(0,-.127,1.323,1.69,1.2,.048,walnut);
      B(-.32,-1.146,1.323,1.049,.854,.048,walnut);
      // Brass pedal lyre and fallboard mouldings.
      B(0,.32,.405,.055,.072,.57,walnut);
      B(0,.32,.385,.32,.08,.055,ebony);
      for(const k of sides)B(.085*k,.411,.397,.047,.23,.024,brass);
      panel(0,.469,1.295,1.6,.014,brass);
      panel(0,.469,1.258,.224,.031,brass);
      keys(.58,1.058);
      for(const k of sides){
        B(k*.34,1.225,.28,.073,.403,.421,ebony);
        for(let j=0;j<2;j++){
          const x=k*(2.55+j*1.59);
          B(x,-.83,.28,.51,.51,.435,sea);
          B(x,-1.05,.715,.48,.056,.425,walnut);
          panel(x,-1.018,.84,.411,.252,sea);
          R(x,.16,.28,.236,.079,.093,ebony);
          B(x,.16,.359,.042,.042,.96,walnut);
          B(x,.16,1.319,.69,.35,.047,walnut);
          score(x,.16,1.368);
        }
      }
      B(0,1.225,.701,.87,.48,.124,velvet);
      return;
    case 'Nupright':
      B(0,-.16,0,w,.49,1.37,walnut);
      B(0,-.16,1.37,w,.52,.058,ebony);
      B(0,.12,.695,w,.58,.101,ebony);
      for(const k of sides)B(.815*k,.31,0,.074,.074,.7,walnut);
      for(const k of sides){
        B(.071*k,.187,.043,.054,.226,.026,brass);
        panel(.462*k,.087,.91,.543,.364,ebony);
        panel(.462*k,.09,.931,.501,.322,walnut);
      }
      keys(.277,.796); return;
    case 'Nharp':
      B(0,0,0,1.21,.57,.108,walnut);
      R(-.47,0,.108,.083,1.62,.055,brass);
      for(let j=0;j<12;j++){
        const x=-.408+.08*j,h=1.67-.29*Math.sin(j*.31);
        B(x,0,h,.09,.13,.129,walnut);
        B(x,0,.108,.009,.009,h-.108,brass);
      }
      R(.46,0,.108,.206,1.705,.079,walnut);return;
    case 'Nstrings':
      B(0,-.33,0,w,.07,2.51,walnut);
      for(const y of [0,2.42])B(0,0,y,w,d,.09,walnut);
      for(const k of sides)B(k*(w/2-.06),0,0,.12,d,2.47,ebony);
      for(const k of [-1,0,1])fiddle(k*1.14,.09,-.081,k?1.9:2.6);
      return;
    case 'Nviolin':
      pieces.table(f,w,d,walnut);
      B(0,0,.79,1.96,.74,.122,ebony);
      B(0,0,.912,1.89,.68,.021,velvet);
      for(const x of [-.51,-.198])R(x,0,.933,.208,.095,.197,0xa75929,8);
      B(.19,0,.986,.96,.079,.053,walnut);
      B(-.04,0,1.04,1.39,.031,.011,brass);
      B(0,.273,.933,1.57,.022,.026,linen);return;
    case 'Nclock':
      B(0,0,0,w,d,.236,walnut);B(0,0,.236,.63,.43,2.27,walnut);
      panel(0,.217,.43,.382,1.22,ebony);
      B(0,.236,.677,.017,.03,.961,brass);
      B(0,.238,.554,.19,.046,.159,brass);
      B(0,0,1.73,w,d,.821,walnut);
      panel(0,.325,1.867,.57,.57,linen);
      for(let i=0;i<12;i++){
        const a=Math.PI*i/6;
        panel(.232*Math.sin(a),.327,2.14+.232*Math.cos(a),.016,.026,ebony);
      }
      panel(0,.328,2.142,.022,.224,ebony);panel(.061,.329,2.142,.142,.024,ebony);
      B(0,0,2.551,w,d,.054,brass);return;
    case 'Nfire':
      use(0);
      B(0,-.25,0,w,.24,1.32,0xe8dbc0);
      panel(0,-.126,0,w*.64,1.068,ebony);
      for(const k of sides)B(k*w*.414,0,0,w*.134,.55,1.25,0xdbd0bf);
      B(0,0,1.24,w,d,.12,linen);
      // A stone hearth beneath the iron grate and a framed pier glass.
      B(0,0,0,w,d,.06,0x857262);
      for(const k of sides){
        panel(k*w*.414,.279,.158,w*.095,.965,0xc2b090);
        panel(k*w*.414,.282,.213,w*.07,.859,linen);
      }
      B(0,-.309,1.36,w*.69,.085,1.713,walnut);
      panel(0,-.263,1.403,w*.66,1.621,brass);
      panel(0,-.26,1.451,w*.63,1.525,0x899e9d);
      quad(p(-.28*w,-.257,2.1),p(.28*w,-.257,2.78),p(.28*w,-.257,2.862),p(-.28*w,-.257,2.182),0x9caeac);
      panel(0,.183,.096,1.31,.033,ebony);
      panel(0,.183,.258,1.31,.028,ebony);
      for(let i=-4;i<=4;i++)panel(.151*i,.185,.06,.03,.271,ebony);
      for(let j=-2;j<=2;j++){
        B(.23*j,.035,.06,.188,.236,.14,0x472e24);
        R(.23*j,.035,.2,.086,.207+.068*(j%2),.016,0xe39745);
      }
      for(const k of sides)R(k*w*.35,0,1.36,.098,.345,.142,brass);
      return;
    case 'Nfolios':
      B(0,0,0,w,d,1.24,walnut);
      for(let j=0;j<7;j++){
        panel(0,d/2+.004,.11+j*.15,w-.13,.133,0x805538);
        panel(0,d/2+.008,.135+j*.15,.221,.069,linen);
        panel(0,d/2+.011,.167+j*.15,.137+(j%3)*.019,.009,ebony);
        for(const k of sides)panel(k*w*.33,d/2+.008,.144+j*.15,.104,.045,brass);
      }
      B(0,0,1.24,w,d,.066,ebony);
      for(let j=0;j<3;j++)B(-.44+.026*j,0,1.306+j*.06,1.12,.54,.06,j===1?linen:sea);
      return;
    case 'Nspecimen':
      B(0,0,0,w,d,.84,walnut);
      B(0,-.32,.84,w,.075,1.91,slate);
      for(const k of [-1,0,1])B(k*(w/2-.06),0,.84,.113,d,1.91,walnut);
      for(const y of [.84,1.47,2.1,2.73])B(0,0,y,w,d,.069,walnut);
      for(let j=0;j<3;j++)for(let i=-3;i<=3;i++){
        if(!i)continue;
        const x=i*.788,y=.909+.63*j;
        R(x,0,y,.147,.22,.187,(i+j)%2?celadon:linen,6);
        R(x,0,y+.22,.187,.17,.082,0x95aa9e,6);
        R(x,0,y+.39,.095,.052,.095,walnut,6);
        panel(x,.187,y+.113,.16,.074,linen);
        panel(x,.19,y+.146,.082+(i+3)*.006,.009,ebony);
      }
      return;
    case 'Nbath':
      for(const k of sides)for(const j of sides)B(k*.72,j*.28,0,.08,.08,.18,brass);
      B(0,0,.18,w,d,.46,0x9c633e);
      top(0,0,.642,w-.084,d-.083,linen);
      top(0,0,.645,w-.164,d-.163,0x8eaaa6);return;
    case 'Nwc':
      B(0,-.36,0,w,.24,1.01,walnut);
      B(0,.076,0,w,.786,.445,walnut);
      R(0,.084,.445,.21,.016,.205,ebony);
      B(0,-.38,1.71,.81,.27,.47,sea);
      B(0,-.46,1.01,.069,.071,.7,brass);
      B(.36,-.219,1.04,.019,.019,.77,brass);return;
    case 'Nsheet': case 'Nmedals': case 'Nantique': case 'Nminerals':
      pieces.table(f,w,d,walnut);
      if(kind==='Nsheet'){score(0,0,.793);return;}
      B(0,0,.79,w,d,.072,ebony);
      top(0,0,.865,w-.105,d-.105,kind==='Nantique'?slate:velvet);
      use(0);
      if(kind==='Nmedals'){
        for(let i=-5;i<=5;i++)for(let j=-1;j<=1;j++){
          top(i*.273,j*.321+.116,.868,.147,.044,linen);
          R(i*.273,j*.321,.865,.082,.018,.082,[brass,0xc5bfac,0x916039][(i+j+6)%3],7);
        }
      }else for(let i=-2;i<=2;i++){
        const x=i*.787;
        if(kind==='Nminerals'){
          for(let k=-1;k<=1;k++)R(x+k*.18,k*.093,.865,.154,.44+.103*((i+k)%3),.02,
            [0x8d849e,0x71987d,0xddbc84,0x8f9898,linen][i+2],5);
        }else{
          R(x,0,.865,.127,.37,.246,i%2?0x904f2e:brass);
          R(x,0,1.235,.246,.22,.097,i%2?ebony:sea);
          R(x,0,1.455,.097,.113,.149,brass);
          for(const k of sides){
            quad(p(x+.114*k,0,1.484),p(x+.125*k,0,1.499),p(x+.288*k,0,1.42),p(x+.27*k,0,1.404),brass);
            quad(p(x+.27*k,0,1.404),p(x+.288*k,0,1.42),p(x+.245*k,0,1.226),p(x+.225*k,0,1.232),brass);
          }
        }
        top(x,d/2-.146,.867,.248,.096,linen);
      }
  }
}
