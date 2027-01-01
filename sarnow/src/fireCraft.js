// A fixture is measured from the inner face of the flue wall. The same
// coordinates place the animated fuel bed, the summer screen and the jambs.
const brass=0xb99455, gilt=0xd9b774, iron=0x383533, coal=0x211d1a;
const stone={saloon:0xe5d7bd,study:0x9d917d,library:0x414746,family:0xe4dbcb,
  dining:0x88463b,billiard:0x514641,smoking:0x42403b,jozef:0xcabab0,bedroom:0xd5ccbb};
const sides=[-1,1];

export function furnishFire(mesh,f,detail) {
  const {x,y,z,dx,dz,kind,use,width:w}=f;
  if(kind==='insert'||kind==='grate') return;
  const a=Math.atan2(-dx,dz);
  const p=(u,h,v)=>[x+u*dz+v*dx,y+h,z-u*dx+v*dz];
  const b=(u,h,v,l,t,d,c,turn=0)=>mesh.box(...p(u,h,v),l,t,d,c,a+turn);
  // Relief, fillets, fire doors and the grout joints need a front face only.
  const panel=(u,h,v,l,t,c)=>mesh.quad(p(u-l/2,h,v),p(u+l/2,h,v),
    p(u+l/2,h+t,v),p(u-l/2,h+t,v),c);
  const lozenge=(u,h,v,r,c)=>mesh.quad(p(u-r,h,v),p(u,h-r,v),p(u+r,h,v),p(u,h+r,v),c);
  const {tint}=mesh;
  if(kind!=='open') {
    const tile=kind==='tile',range=kind==='range',d=tile?.70:range?.72:.52;
    const c=f.tone??(tile?(use==='guest'?0xe2dcbd:0x8fa08b):range?0xb9a98e:0x424343);
    const top=tile?2.19:range?.86:1.05,sill=tile?.41:range?.39:.36;
    const trim=tile?tint(c,.72):iron;
    b(0,0,d/2,w,.11,d,trim);
    b(0,.11,d/2,w*.92,tile?.81:top-.11,d-.06,c);
    b(0,top,d/2,w,.075,d,trim);
    if(tile) {
      b(0,.92,d/2,w,.078,d,trim);
      b(0,.998,d/2,w*.84,top-.998,d-.136,c);
      b(0,top+.075,d/2,w*.9,.052,d-.05,c);
    } else {
      // A short return into the chimney breast, clear of the hotplate.
      b(0,top+.075,.104,.137,.82,.137,iron);
      b(0,top+.766,.055,.147,.145,.11,iron);
      if(range) for(const i of sides) mesh.ring(...p(i*w*.225,top+.075,.408),.13,.017,.135,coal,8);
    }
    const door=Math.min(.42,w*.64);
    b(0,sill-.16,d-.025,door,.332,.05,iron);
    panel(0,sill-.123,d+.002,door*.84,.246,coal);
    panel(0,sill-.264,d-.027,door*.85,.082,iron);
    if(!detail)return;
    for(let j=-2;j<=2;j++)panel(j*door*.124,sill-.045,d+.004,.018,.087,0x110f0e);
    b(door*.44,sill+.074,d+.023,.087,.022,.046,brass);
    for(const h of [sill-.09,sill+.10])panel(-door*.43,h,d+.005,.077,.025,0x716455);
    if(tile) {
      for(const [base,n,width,v] of [[.11,3,.92*w,d-.029],[.998,5,.84*w,d-.067]]) {
        const pitch=base<.2?.27:(top-base)/5;
        for(const i of sides)panel(i*width/6,base,v,.009,pitch*n,trim);
        for(let i=0;i<n;i++) {
          panel(0,base+i*pitch,v+.001,width,.008,trim);
          if(n===5) for(let j=-1;j<=1;j++) {
            const u=j*width/3,h=base+(i+.5)*pitch;
            lozenge(u,h,v+.002,.074,tint(c,.87));
            lozenge(u,h,v+.003,.055,tint(c,1.09));
          }
        }
      }
      panel(0,top+.047,d+.002,w,.012,use==='guest'?brass:c);
    } else {
      b(0,top-.085,d-.003,w*.86,.021,.042,0x817662);
      for(const i of sides)panel(i*w*.405,.15,d-.028,.019,top-.35,0x726e62);
    }
    return;
  }

  const c=f.tone??stone[use]??0xa69882;
  const tall=use==='saloon',privateRoom=use==='bedroom'||use==='jozef';
  const h=Math.min(1.4,.72*w), trim=tint(c,.74);
  const mirror=tall||use==='family'||use==='dining'||privateRoom;
  b(0,0,.30,w,.054,.60,trim);
  b(0,.054,.061,w*.65,h-.23,.122,coal);
  b(0,.054,.305,w*.625,.03,.336,0x746960);
  for(const i of sides) {
    const u=i*w*.39;
    b(u,.054,.21,w*.16,h-.234,.42,c);
    b(u,.054,.223,w*.185,.112,.446,trim);
    b(u,h-.275,.218,w*.185,.095,.436,trim);
  }
  b(0,h-.18,.208,w*.94,.11,.416,c);
  b(0,h-.07,.23,w,.07,.46,tint(c,1.08));
  if(mirror) {
    const rise=tall?2.35:privateRoom?1.21:1.52;
    b(0,h,.055,w*.754,rise,.11,brass);
    panel(0,h+.082,.112,w*.69,rise-.164,0x83918c);
    if(detail) {
      const r=w*.345;
      mesh.quad(p(-r,h+.082,.114),p(r,h+rise*.54,.114),
        p(r,h+rise*.65,.114),p(-r,h+rise*.192,.114),0x9da7a1);
      for(const i of sides)b(i*w*.36,h,.119,.022,rise,.018,gilt);
      b(0,h+rise,.068,w*.80,.067,.136,gilt);
    }
  }
  // Two scorched billets upon a pair of andirons, behind the fender.
  for(const i of sides) {
    b(i*w*.19,.086,.305,.047,.053,.316,iron);
    b(i*w*.19,.086,.453,.04,.192,.04,iron);
    b(0,.139,.295+i*.069,w*.456,.081,.094,i<0?0x493125:0x694634,i*.066);
  }
  b(0,.055,.523,w*.60,.048,.028,brass);
  if(!detail)return;
  for(let i=-3;i<=3;i++)b(i*w*.057,.10,.303,.019,.035,.298,iron);
  for(let i=-4;i<=4;i++) {
    const u=i*w*.058;
    mesh.tri(p(u-.043,h-.18,.124),p(u,h*(.6+.14*Math.cos(i*4)),.124),
      p(u+.043,h-.18,.124),0x120f0d);
    panel(u,.135,.425,.038,.021,i%2?0x9e9284:0x534a44);
  }
  for(const i of sides) {
    mesh.ring(...p(i*w*.19,.277,.453),.039,.064,.018,brass,6);
    b(i*w*.30,.054,.46,.024,.049,.157,brass);
    for(let j=-2;j<=2;j++) panel(i*w*.39+j*.021,.176,.422,.01,h-.47,trim);
    panel(i*w*.39,h-.21,.437,.18*w,.022,gilt);
    lozenge(i*w*.39,h-.125,.418,.044,brass);
  }
  // Tongs, poker and shovel against the jamb. Keep the centre free for
  // the screen, and the fuel basket inside the line of the hearthstone.
  b(-w*.404,.054,.515,.21,.033,.147,iron);
  for(let j=-1;j<=1;j++) {
    const u=-w*.404+j*.055;
    b(u,.085,.516,.014,.585+j*.046,.016,iron);
    b(u,.67+j*.046,.516,.025,.079,.025,brass);
    b(w*.408,.079,.51+j*.044,w*.148,.258+j*.041,.038,j===0?0xbf9063:0x835a38,j*.08);
  }
  panel(-w*.459,.093,.527,.07,.103,iron);
  for(let j=0;j<4;j++)b(.408*w,.06+j*.04,.512,w*.17,.029,.161,j%2?0x91683e:0x735333);
  if(use==='study') {
    // Small gilt cross and stag's mask on the red escutcheon of Herb Sarn.
    const m=h-.125;
    panel(0,m-.047,.465,.15,.11,0x942936);
    mesh.tri(p(-.075,m-.047,.465),p(0,m-.10,.465),p(.075,m-.047,.465),0x942936);
    panel(0,m+.008,.468,.009,.048,gilt);
    panel(0,m+.032,.468,.042,.009,gilt);
    lozenge(0,m-.03,.469,.036,0xeddfbd);
    for(const i of sides)mesh.tri(p(.012*i,m-.02,.468),p(.061*i,m+.054,.468),p(.05*i,m,.468),0xeddfbd);
  }
  if(use==='family') {
    // A small porcelain mantel clock between the two urns.
    b(0,h,.257,.44,.048,.234,brass);
    b(0,h+.048,.256,.372,.057,.212,0x47637a);
    b(0,h+.105,.247,.307,.274,.212,0xd8dbcd);
    b(0,h+.379,.247,.35,.028,.225,brass);
    const dial=(i,r,v)=>p(Math.sin(i*Math.PI/6)*r,h+.24+Math.cos(i*Math.PI/6)*r,v);
    for(let j=0;j<12;j++) {
      mesh.tri(dial(j,.13,.356),dial(j+1,.13,.356),dial(0,0,.356),brass);
      mesh.tri(dial(j,.114,.36),dial(j+1,.114,.36),dial(0,0,.36),0xfff3dc);
      mesh.tri(dial(j-.08,.103,.363),dial(j+.08,.103,.363),dial(j,.083,.363),iron);
    }
    lozenge(0,h+.24,.366,.012,brass);
  }
  if(tall||use==='family') for(const i of sides) {
    const u=i*w*.34;
    for(const [v,r,t,s,col] of [[0,.078,.036,.055,brass],[.036,.045,.153,.097,0x45677d],
      [.189,.097,.067,.051,0xdce3dc],[.256,.051,.029,.055,gilt]])
      mesh.ring(...p(u,h+v,.279),r,t,s,col,8);
  }
}
