// Westings from the pavilion stair, southings from the palace axis.
// The service walk turns into the chapel vestibule before the tea room.
const sage=0x688473,straw=0xc1995f,rose=0xa75a56,ink=0x39546b,
  porcelain=0xfff2dc,brass=0xc49856,walnut=0x624130,black=0x312721;
export function southSuite({upper,wall,door,add,room,lights,fit,desks,rails,pewX,pewB}){
  function partition(across,k,l,r,openings){
    const part=(draw,a,b)=>across?draw(-k-.14,a,-k+.14,b):draw(-b,k-.14,-a,k+.14);
    for(const [at,width=1.6] of openings){
      part(wall,l,at-width/2);
      part(door,at-width/2,at+width/2);
      l=at+width/2;
    }
    part(wall,l,r);
  }
  const cross=(k,l,r,...doors)=>partition(true,k,l,r,doors);
  const along=(k,l,r,...doors)=>partition(false,k,l,r,doors);
  const name=(id,label,w,s,l,t,r,b)=>room(String(id),label,-w,s,-r,t,-l,b);
  const put=(w,s,face,width,depth,kind,c)=>add(-w,s,face,width,depth,kind,c);
  const lamp=(w,s)=>put(w,s,'S',0,0,'lamp');
  const carpet=(w,s,width,depth,c)=>put(w,s,'S',width,depth,'Scarpet',c);
  const stove=(w,s,face)=>put(w,s,face,.89,.86,'stove',0xd5cbaa);
  const chair=(w,s,face,c=sage)=>put(w,s,face,.63,.63,'chair',c);
  const sofa=(w,s,face,c)=>put(w,s,face,2.48,.92,'sofa',c);
  const side=(w,s,face,kind,c)=>put(w,s,face,1.92,.68,kind,c);
  function group(w,s,c){
    sofa(w,s-1.58,'S',c);
    put(w,s,'S',1.52,.84,'tea');
    for(const dx of [-1,1])chair(w+dx,s+1.25,'N',c);
  }
  function bedroom(w,s,c,wide){
    put(w,s,'W',wide?1.9:1.32,2.23,'bed',c);
    for(const dy of [-1,1])put(w-.73,s+dy*(wide?1.47:1.15),'W',.68,.61,'Snight',dy<0?ink:c);
    put(w+1.77,s,'E',1.23,.58,'bench',c);
  }
  for(const w of [0,10,20]){
    if(upper || w!==10)cross(w,90.55,!upper && w===20?97.66:95.46);
    cross(w,97.94,w?105.36:107.61,[101,2.4]);
  }
  if(upper){
    for(const w of [6.4,16.4])cross(w,90.55,95.46);
    along(95.6,0,29.86,[4.8],[8.2,1.4],[14],[18.2,1.4],[25]);
  }else along(95.6,0,19.86,[5],[15]);
  along(97.8,0,upper?27.14:29.86,[3.3],[16.5],...(upper?[]:[[28.5,1.5]]));
  cross(27,97.94,105.36,[101,2.4]);
  along(105.5,8,29.86,[12.5],[24.5],[28.5,1.4]);
  along(107.75,0,29.86,[6.95,1.42],...(upper?[[11],[17],[23],[28]]:[[14],[22],[27]]));
  cross(20,107.89,111.45);
  if(upper)for(const w of [8.9,14,26])cross(w,107.89,111.45);
  else cross(24,107.89,111.45);
  cross(30,90.55,99.14,...(upper?[]:[[96.95,1.26]]));
  cross(30,102.86,111.45);
  name(84,'Pavilion stair hall',-2.79,101,-5.45,90.55,0,111.45);
  name(84,'Pavilion stair hall',-2.79,101,0,107.75,upper?8.9:8,111.45);
  name('S108','Service landing',14,106.6,0,105.5,8,107.75);
  name(85,upper?'Porcelain anteroom':'Summer anteroom',4.7,101,0,97.8,10,105.5);
  name(86,upper?'Porcelain cabinet':'Summer drawing room',15,101,10,97.8,20,105.5);
  name(upper?'S101':87,upper?'Lake drawing room':'Lake tea salon',23.7,101,20,97.8,27,105.5);
  name('S102','Household passage',15,96.7,0,95.6,upper?30:20,97.8);
  name('S103',upper?'Private writing room':'Flower pantry',5,93.8,0,90.55,upper?6.4:20,95.6);
  if(upper)name('S104','Embroidery room',8.2,94.3,6.4,90.55,10,95.6);
  if(upper)name('S105','Oriental cabinet',18.2,94.6,16.4,90.55,20,95.6);
  name('S106',upper?'Apartment closet':'Garden closet',upper?28:22,109,upper?26:20,107.75,upper?30:24,111.45);
  name('S107',upper?'Bathing room':'Cloakroom',upper?23:27,109,upper?20:24,107.75,upper?26:30,111.45);
  name('S108','Service landing',14,106.6,8,105.5,30,107.75);
  name('S109',upper?'Lake passage':'Chapel vestibule',28.5,101,27,97.8,30,105.5);
  name('88a','Loggia passage',39,101,30,99,49.45,103);
  for(const w of [5,15,24])lamp(w,101);
  for(const w of upper?[3,8.2,13.2,18.2,25]:[5,15,24])lamp(w,93.1);
  // Both lighting surveys see the same pair of suspended nave lustres.
  lights.push([-36,94.705],[-43,94.705]);
  for(const w of [32,45])lamp(w,101);
  lamp(-2.79,101);
  for(const s of [95,104.3])put(-4.93,s,'W',1.35,.59,'bench',sage);
  put(-.63,103.6,'E',1.62,.8,'console',ink);
  put(-.2,103.6,'E',1.41,.08,'mirror');
  put(-.72,93.2,'E',.86,.82,'Sclock');
  for(const [w,width,c] of [[5,7.8,sage],[15,8.1,upper?ink:straw],[23.5,5.6,rose]])carpet(w,101.65,width,6.4,c);
  stove(.75,104.4,'W');
  stove(10.75,103.95,'W');
  stove(20.75,99,'W');
  put(1,99.05,'W',1.28,.59,'bench',straw);
  side(5.6,98.34,'S',upper?'china':'chest');
  if(!upper)put(5.6,98,'S',1.52,.08,'mirror');
  sofa(4.5,104.44,'N',upper?ink:sage);
  put(8.88,99,'E',.8,.8,'flowers');
  for(const w of [9.8,19.8,26.8])put(w,103.8,'E',1.44,.08,'picture');
  put(29.42,104.1,'E',1.21,.69,upper?'console':'Sstoup',ink);
  side(1,93.08,'W',upper?'books':'china');
  if(!upper)side(19.35,93,'E','press');
  put(upper?29.22:23.12,110,'E',.74,1.1,'waterCloset');
  put(upper?26.65:20.65,110,'W',1,.64,'wash');
  if(!upper){
    along(99,30.14,49.45,[45,1.8]);
    along(103,30.14,49.45,[41,1.8]);
    cross(42.8,103.14,111.45,[107.3]);
    name(88,'House chapel',44.8,94.705,30,90.55,49.45,99);
    name(89,'Sacristy',25,94.705,20,90.55,30,97.8);
    name(90,'Chaplain’s sitting room',39,107,30,103,42.8,111.45);
    name('S110','Chaplain’s bedroom',46.4,107.35,42.8,103,49.45,111.45);
    fit(92.845,30.14,96.565,30.5);
    fit(93.085,30.455,96.325,31.505);
    fit(98.19,32.51,98.73,33.63);
    for(const [l,r] of rails)fit(l-.085,33.76,r+.085,33.94);
    for(const x of desks)fit(x-.395,35.105,x+.395,35.79);
    for(const x of pewX)for(const v of pewB)fit(x-1.125,v-.63,x+1.125,v+.29);
    fit(91.55,20.22,94.65,21.02);
    fit(94.7,20.29,97.5,20.95);
    fit(90.88,29.25,91.42,29.79);
    put(3.37,93,'S',2.38,.96,'Sservice');
    side(7.39,94.99,'N','press');
    put(14.5,91.54,'S',3.1,1.08,'Sflorist');
    put(14.5,92.73,'N',.55,.49,'stool',sage);
    for(const w of [11,17.6])put(w,93.7,'N',.91,.89,'flowers');
    side(29.33,93.15,'E','press');
    put(22.65,97.24,'N',2.4,.6,'bench',sage);
    sofa(14,104.53,'N',sage);
    put(14,103.17,'N',1.67,.87,'tea');
    for(const w of [12.1,15.9])chair(w,103.1,w<14?'W':'E');
    side(13.12,98.32,'S','china');
    put(18.77,99,'E',.8,.8,'flowers');
    sofa(23.25,98.7,'S',rose);
    put(23.25,99.65,'S',1.54,.78,'tea');
    for(const w of [21.64,24.86])chair(w,99.65,w<23?'W':'E',rose);
    side(22,104.89,'N','console',ink);
    for(const w of [10,18,25.13])side(w,109.68,w<14||w>20?'W':'E','press');
    put(29.33,109.68,'E',1.61,.6,'bench',sage);
    name('S111','Household lobby',14,109.6,8,107.75,20,111.45);
    lamp(36.5,107.3);lamp(46,107.3);
    carpet(36.6,107.24,8.4,6,0x785349);
    side(30.72,105,'W','books');
    side(30.72,108.86,'W','books');
    put(33.58,110.58,'N',2.4,1.01,'study');
    chair(33.58,109.48,'S');
    group(36.5,105.9,sage);
    stove(42.05,110.38,'E');
    put(42.61,105,'E',1.42,.08,'picture');
    bedroom(46,104.73,sage,false);
    side(43.47,109.65,'W','press');
    side(48.74,109.8,'E','wash');
    put(46,110.87,'N',1.12,.76,'Skneeler');
  } else {
    along(99,30.14,49.45,[47.7,1.6]);
    along(103,30.14,49.45,[33.6],[41.5]);
    cross(38,103.14,111.45);
    name('S112','Boudoir',14,94.4,10,90.55,16.4,95.6);
    name(91,'Oratory',25,93,20,90.55,30,95.6);
    name('S116','Chapel tribune',47.7,94.705,46,90.55,49.45,99);
    fit(90.55,46,98.86,46.16);
    for(const s of [92.55,96.86])put(46.98,s,'W',1.25,.92,'Skneeler');
    carpet(47.84,94.705,2.94,7.34,0x742932);
    name(87,'South lake bedroom',43.25,107.35,38,103,49.45,111.45);
    name('S113','Companion’s bedroom',34.4,107.3,30,103,38,111.45);
    name('S114','Lady’s maid’s room',11,109,8.9,107.75,14,111.45);
    name('S115','Linen and luggage room',17,109.6,14,107.75,20,111.45);
    put(3.5,91.72,'S',2.74,1.22,'study');
    chair(3.5,92.86,'N');
    put(8.2,91.7,'S',1.85,.77,'Sloom');
    chair(8.2,92.71,'N',rose);
    side(9.35,93.4,'E','press');
    carpet(13.2,93,5.7,4.1,rose);
    sofa(13,91.35,'S',rose);
    put(13,92.67,'S',1.52,.84,'tea');
    chair(12,93.89,'N',rose);
    side(10.7,92.85,'W','chest');
    put(10.19,92.85,'W',1.26,.08,'mirror');
    stove(15.65,91.7,'E');
    for(const w of [17.03,19.36])side(w,93,w<18?'W':'E','Slacquer');
    put(18.2,91.23,'S',1.36,.75,'case');
    put(21,93.05,'W',3.32,1.21,'Saltar');
    for(const s of [91.95,94.12])put(23.65,s,'W',1.25,.92,'Skneeler');
    side(29.31,93,'E','books');
    carpet(24.9,93,6.3,3.89,ink);
    for(const w of [10.69,19.31])side(w,99.07,w<15?'W':'E','china');
    put(14.12,99.14,'S',3.08,1.04,'Svitrine');
    put(15.46,104.74,'N',3.08,1.04,'Svitrine',sage);
    sofa(23.37,98.69,'S',ink);
    put(23.37,99.7,'S',1.63,.8,'tea');
    for(const w of [21.7,25.05])chair(w,99.65,w<23?'W':'E',ink);
    side(22.22,104.85,'N','books');
    lamp(11.5,109.5);lamp(22.7,109.5);
    put(10.44,110.58,'W',1.05,2.15,'bed',sage);
    put(13.32,110.4,'E',1.22,.68,'wash');
    side(14.71,109.58,'W','press');
    side(19.28,109.58,'E','Schest');
    put(21.29,109.6,'W',2.22,1.03,'Sbath');
    side(25.28,109.7,'E','wash');
    for(const w of [34,44])lamp(w,107);
    carpet(43.74,107.3,9.47,6.85,ink);
    bedroom(39.52,107.36,rose,true);
    put(45.24,110.55,'N',2.41,1.08,'study');
    chair(45.24,109.41,'S',ink);
    stove(38.76,104.26,'W');
    put(47.02,103.88,'S',3.13,.98,'Sfire');
    for(const s of [106.51,108.81])chair(47.6,s,s<107?'S':'N',ink);
    put(47.6,107.65,'E',.91,.86,'tea');
    bedroom(31.47,107.25,straw,false);
    side(37.28,105.2,'E','wash');
    side(37.28,109.56,'E','press');
    stove(30.76,104.26,'W');
  }
}

// All fittings use the pavilion's bounded radial detail and existing materials.
// The frame's positive z points towards the occupant.
export function southDetail(f,w,d,c,kind,pieces,quad){
  const {B,R,use,p}=f, pair=[-1,1],gilt=()=>use(69);
  const leaf=(x,z,y,a,b,dye)=>quad(p(x-a/2,z-b/2,y),p(x+a/2,z-b/2,y),
    p(x+a/2,z+b/2,y),p(x-a/2,z+b/2,y),dye);
  const strip=(x,z,y,a,h,dye)=>quad(p(x-a/2,z,y),p(x+a/2,z,y),p(x+a/2,z,y+h),p(x-a/2,z,y+h),dye);
  function cross(x,z,y,h){
    gilt();B(x,z,y,.055,.05,h,brass);B(x,z,y+h*.64,h*.57,.05,.057,brass);
  }
  function jar(x,z,y,h,dye){
    use(0);
    R(x,z,y,h*.14,.47*h,h*.35,dye);
    R(x,z,y+.47*h,h*.35,.43*h,h*.12,dye);
    gilt();R(x,z,y+.9*h,h*.12,.1*h,h*.17,brass);
  }
  switch(kind){
    case 'Snight': {
      pieces.table(f,w,d,walnut);
      // A folded linen square, a ribbon in a leather-bound prayer book
      // and a low brass chamberstick, all seated on the same table top.
      use(0);
      leaf(0,0,.791,.58,.53,porcelain);
      for(const i of pair)leaf(0,i*.235,.792,.58,.006,c);
      B(-.12,.045,.792,.19,.244,.041,c);
      strip(-.116,.168,.797,.168,.03,0xe0ca93);
      leaf(-.086,.205,.819,.014,.079,rose);
      gilt();
      leaf(-.12,.04,.834,.011,.128,brass);
      leaf(-.12,.017,.835,.068,.01,brass);
      R(.13,-.066,.792,.099,.019,.117,brass);
      R(.13,-.066,.811,.041,.056,.033,brass);
      use(0);R(.13,-.066,.867,.021,.159,.022,porcelain);
      strip(.13,-.066,1.026,.004,.012,black);
      return;
    }
    case 'Scarpet':
      use(164);
      for(const [i,colour] of [black,brass,c,porcelain,c].entries()){
        const border=[0,.08,.14,.46,.51][i];
        leaf(0,0,.006+i*.002,w-border,d-border,colour);
      }
      for(const j of pair)for(let i=-4;i<=4;i++){
        const x=i*(w-.94)/9,z=j*(d/2-.151);
        quad(p(x-.127,z,.016),p(x,z+.06,.016),p(x+.127,z,.016),p(x,z-.06,.016),i%2?c:rose);
      }
      R(0,0,.014,1.09,.003,1.09,brass);
      R(0,0,.017,.99,.002,.99,c);
      for(const i of pair)for(const j of pair)R(i*(w/2-.64),j*(d/2-.64),.014,.27,.004,.27,brass);
      return;
    case 'Sclock':
      B(0,0,0,.82,.72,.17,black);
      B(0,0,.17,.63,.57,1.7,walnut);
      B(0,.29,.32,.39,.02,1.37,black);
      B(0,0,1.87,.78,.69,.79,walnut);
      B(0,0,2.66,.86,.76,.09,black);
      gilt();B(0,.309,.63,.026,.024,1.12,brass);
      B(0,.315,.51,.21,.028,.21,brass);
      B(0,.35,1.96,.62,.025,.62,porcelain);
      use(0);
      for(let i=0;i<60;i++){
        const a=i*Math.PI/30,point=(r,v)=>p(r*Math.sin(a)+v*Math.cos(a),.367,2.27+r*Math.cos(a)-v*Math.sin(a));
        const r=i%5?.276:.236,b=i%5?.003:.011;
        quad(point(r,-b),point(r,b),point(.291,b),point(.291,-b),black);
      }
      B(0,.38,2.27,.021,.012,.19,black);B(.07,.38,2.27,.16,.012,.026,black);
      return;
    case 'Sservice':
      pieces.table(f,w,d,walnut);use(0);
      B(0,0,.79,w+.014,d+.014,.017,porcelain);
      jar(0,0,.807,.32,ink);
      for(const i of pair)for(const j of pair){
        const x=i*w*.26,z=j*d*.27;
        R(x,z,.807,.133,.024,.161,porcelain);
        R(x,z,.831,.046,.077,.071,ink);
        B(x+.211,z,.807,.022,.28,.015,brass);
        leaf(x-.2,z,.808,.069,.243,0xdfd2af);
        for(const k of pair)leaf(x-.2,z+k*.09,.809,.069,.008,ink);
        // A narrow band of glaze shows around the tea.
        R(x,z,.908,.055,.002,.055,walnut);
      }
      return;
    case 'Sflorist':
      pieces.table(f,w,d,walnut);
      for(let i=-1;i<=1;i++){
        const h=.31+.07*i,x=i*.87;
        jar(x,0,.79,h,i?porcelain:ink);
        use(0);
        for(let j=-1;j<=1;j++){
          const tip=.79+h+.19+(j?0:.1);
          B(x+j*.041,0,.79+h,.016,.019,tip-.79-h,sage);
          R(x+j*.094,0,tip,.076,.097,.058,i===j?rose:straw);
        }
      }
      B(1.21,.25,.79,.34,.071,.023,sage);
      return;
    case 'Sloom':
      for(const i of pair){
        B(i*.78,0,0,.083,.68,.074,walnut);
        B(i*.78,0,.074,.058,.082,.9,walnut);
        B(0,i*.27,.9,1.79,.091,.086,walnut);
      }
      use(0);B(0,0,.91,1.49,.53,.023,porcelain);
      for(let i=-4;i<=4;i++){
        B(i*.14,0,.933,.031,.28,.005,sage);
        R(i*.14,.097*(i%2),.938,.064,.005,.057,i%2?rose:ink);
      }
      return;
    case 'Slacquer':
      pieces.chest(f,w,d,black,'chest');
      for(const i of pair)jar(i*.48,0,.95,.74,rose);
      gilt();B(0,0,.95,.12,.13,.62,brass);
      for(let i=0;i<3;i++)B(0,0,1.14+i*.17,.63-.132*i,.35-i*.06,.036,brass);
      return;
    case 'Sscreen':
      B(0,0,0,.93,.86,.097,black);
      B(0,0,.097,.87,.12,1.78,black);
      gilt();B(0,.067,.27,.74,.019,1.45,brass);
      for(let i=-2;i<=2;i++)B(i*.118,.082,.32,.074,.016,.74+(i+2)*.12,ink);
      return;
    case 'Svitrine':
      pieces.table(f,w,d,black);
      B(0,0,.79,w,d,.079,c||ink);
      for(const a of pair)for(const b of pair)B(a*(w/2-.04),b*(d/2-.04),.869,.042,.042,.62,brass);
      for(const i of pair){
        B(0,i*(d/2-.04),1.47,w,.05,.053,brass);
        B(i*(w/2-.04),0,1.47,.05,d,.053,brass);
      }
      for(let i=-3;i<=3;i++){
        const x=i*.39,h=.51-Math.abs(i)*.07,dye=i%2?porcelain:(c===sage?sage:ink);
        jar(x,0,.869,h,dye);
        // Enamelled shoulder bands follow both slopes of the vessel.
        for(let j=0;j<5;j++){
          const at=(k,r,y)=>p(x+h*r*Math.cos(k*Math.PI*.4),h*r*Math.sin(k*Math.PI*.4),.869+h*y);
          quad(at(j,.333,.423),at(j+1,.333,.423),at(j+1,.354,.47),at(j,.354,.47),i%2?ink:brass);
          quad(at(j,.354,.47),at(j+1,.354,.47),at(j+1,.322,.53),at(j,.322,.53),i%2?rose:porcelain);
        }
        use(0);
        leaf(x,.314,.871,.18,.087,porcelain);
        for(const a of pair)leaf(x,.314+a*.014,.872,a>0?.12:.077,.006,black);
      }
      return;
    case 'Schest':
      for(let i=0;i<2;i++){
        const width=w-.3*i;
        B(0,0,i*.51,width,d,.51,i?sage:walnut);
        for(const a of pair)B(a*.3*width,0,i*.51,.058,d+.03,.52,black);
        gilt();B(0,d/2+.01,i*.51+.24,.21,.04,.09,brass);
      }
      return;
    case 'Sbath':
      for(const i of pair)for(const j of pair)B(i*.76,j*.33,0,.085,.092,.19,brass);
      use(0);B(0,0,.18,2.04,.92,.12,0xada9a3);
      for(const i of pair){
        B(i*.981,0,.3,.078,.92,.39,porcelain);
        B(0,i*.426,.3,1.9,.068,.39,porcelain);
        B(0,i*.426,.69,2.1,.11,.064,brass);
        B(i*.993,0,.69,.114,.92,.064,brass);
      }
      return;
    case 'Sstoup':
      use(0);
      R(0,0,0,.33,.18,.24,porcelain);R(0,0,.18,.18,.62,.12,porcelain);
      R(0,0,.8,.12,.19,.34,porcelain);R(0,0,.99,.29,.019,.29,ink);
      cross(0,-.28,.984,.43);
      return;
    case 'Skneeler':
      for(const i of pair)B(i*.49,-.25,0,.067,.17,.91,walnut);
      B(0,-.25,.91,w,.24,.068,walnut);
      B(0,.13,0,w,.35,.147,walnut);use(0);
      B(0,.13,.147,w,.35,.051,rose);
      B(0,-.25,.978,.42,.22,.04,porcelain);
      return;
    case 'Saltar':
      B(0,-.38,0,w,.41,2.92,walnut);
      B(0,-.31,2.92,w,.59,.16,brass);
      B(0,0,0,w-.45,d-.27,1,walnut);
      use(0);B(0,0,1,w-.29,d-.08,.078,porcelain);
      cross(0,-.066,1.078,1.46);
      for(const i of pair){
        R(i,0,1.078,.16,.38,.046,brass);
        R(i,0,1.458,.048,.46,.048,porcelain);
        B(i*1.48,-.18,1.078,.17,.21,1.842,brass);
      }
      return;
    case 'Sfire':
      use(0);
      B(0,0,0,w,d,.095,0x8f887c);
      B(0,-.3,.095,2.42,.31,1.21,black);
      for(const i of pair){
        B(i*1.04,.05,.095,.39,.7,1.21,porcelain);
        B(i*1.04,.41,.14,.24,.042,1.11,brass);
      }
      B(0,0,1.305,2.72,.91,.16,porcelain);
      B(0,0,1.465,2.87,.96,.072,brass);
      for(const i of pair)jar(i*.99,0,1.537,.52,ink);
      B(0,.11,.095,1.36,.39,.14,black);
      for(let i=-3;i<=3;i++)B(i*.19,.31,.095,.038,.045,.4,brass);
      return;
  }
}
