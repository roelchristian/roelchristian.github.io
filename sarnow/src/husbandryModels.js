// Animated rural figures for the existing wildlife stream. Local +z is forward.
// One reusable pair of rings, no cached meshes, textures or additional draws.
const ring=new Float64Array(72),sides=[-1,1];
const bone=0xe1cd9d,ink=0x352923,oak=0x784c31,iron=0x443b34,linen=0xded0af,shoe=0x44352b;
const coats=[0x995837,0x6e4834,0xbb8352,0x65544a,0xb79a79,0x713b26];
const fleece=[0xdac9a9,0xece1cc,0xb8aa91,0xd8c6a4,0x574841];
const garb=[0x7d3f32,0x394555,0x665341,0x5a543f,0x633636];
const skin=0xb87c55;
export function drawHusbandry(tri,a,lod) {
  const {x,y,z,yaw,scale,id,phase,kind,walk}=a;
  const near=lod===0,far=lod===2,n=far?3:near?(a.fine?8:6):4;
  const c=Math.cos(yaw)*scale,s=Math.sin(yaw)*scale;
  const wave=Math.sin(phase),stride=wave*walk;
  function face(i,j,k,col){
    tri(ring[i],ring[i+1],ring[i+2],ring[j],ring[j+1],ring[j+2],ring[k],ring[k+1],ring[k+2],col);
  }
  // Taper a limb along an arbitrary axis. A flattened transverse section
  // gives the broad ribs of a cow, the narrower breast of a bird, &c.
  function limb(X,Y,Z,U,V,W,r,t,col,count=3,depth=1,closed=false){
    const dx=U-X,dy=V-Y,dz=W-Z,h=Math.hypot(dy,dz),l=Math.hypot(dx,h)||1;
    const by=h?dz/h:1,bz=h?-dy/h:0,ax=h/l,ay=dx*bz/l,az=-dx*by/l;
    for(let j=0;j<count;j++){
      const theta=2*Math.PI*j/count,co=Math.cos(theta),si=depth*Math.sin(theta);
      const u=co*ax,v=co*ay+si*by,w=co*az+si*bz;
      for(let b=0;b<2;b++){
        const d=b?t:r,p=(b?U:X)+u*d,q=(b?W:Z)+w*d,i=(j+b*count)*3;
        ring[i]=x+c*p+s*q;ring[i+1]=y+scale*((b?V:Y)+v*d);ring[i+2]=z+c*q-s*p;
      }
    }
    const m=count*3;
    for(let i=0;i<m;i+=3) {
      const j=(i+3)%m;
      if(r)face(i,j,m+i,col);
      if(t)face(j,m+j,m+i,col);
      if(closed&&i&&j){if(r)face(0,j,i,col);if(t)face(m,m+i,m+j,col);}
    }
  }
  function head(X,Y,Z,r,col){
    limb(X,Y-r,Z,X,Y+r,Z,r*.86,r*.69,col,n,1.1,true);
  }
  if(kind==='worker'){
    const kneel=a.tool==='sickle'||a.tool==='hoe',skirt=id%3===1;
    const bend=kneel?.26+.14*wave:walk?.04:.08+.045*wave;
    const dress=garb[id%garb.length],wool=a.winter?dress:linen;
    for(const side of sides){
      const foot=side*stride*.25;
      limb(side*.1,.85,0,side*.11,.09,foot,.108,.061,garb[1],n);
      limb(side*.11,.065,foot-.055,side*.11,.063,foot+.145,.08,.066,shoe,4,1,true);
    }
    if(skirt)limb(0,.23,0,0,.97,0,.36,.17,dress,n,1,true);
    limb(0,skirt?.78:.71,0,0,1.389-bend*.65,bend,.223,.25,wool,n,.72,true);
    limb(0,.89,0,0,.98,0,.226,.226,oak,n,.76);
    head(0,1.53-bend*.65,bend+.065,.15,skin);
    const hat=skirt?dress:a.winter?shoe:0xb49053;
    const top=1.63-bend*.65;
    limb(0,top-.055,bend+.044,0,top+.091,bend+.032,.17,.11,hat,n,1,true);
    if(!skirt&&!a.winter)limb(0,top-.067,bend+.05,0,top-.033,bend+.05,.29,.27,hat,n,1,true);
    if(skirt)limb(0,top,bend-.043,0,top-.35,bend-.12,.135,.07,dress,n);
    const load=a.tool==='bundle',pole=a.tool==='staff',sickle=a.tool==='sickle';
    const grip=pole?.37:sickle?.66+.15*wave:.45+.08*wave;
    const height=pole?1.04:.84-bend*.62;
    for(const side of sides){
      const zz=side>0||['book','barrel','ice'].includes(a.tool)?grip:load?-.25:walk?-.29*stride:.14;
      limb(side*.19,1.31-bend*.65,bend,side*.278,1.04-bend*.58,zz*.37,.092,.068,wool,n);
      limb(side*.278,1.04-bend*.58,zz*.37,side*.25,height,zz,.07,.051,wool,n);
      if(!far)head(side*.25,height,zz,.057,skin);
    }
    if(a.tool==='book'||a.tool==='ice'){
      const ice=a.tool==='ice';
      limb(0,height-.12,grip,0,height+(ice?.14:-.05),grip,.31,.31,ice?0xb3cdd1:oak,4,.72,true);
      if(!ice)limb(0,height-.045,grip,0,height-.027,grip,.28,.28,linen,4,.7,true);
    } else if(a.tool==='milk'){
      limb(.25,height-.45,grip,.25,height-.14,grip,.124,.16,0x9c9a8a,n,1,true);
      for(const k of sides)limb(.25+k*.15,height-.14,grip,.25,height,grip,.009,.009,iron);
    } else if(a.tool==='barrel'){
      limb(0,height-.22,grip,0,height+.22,grip,.23,.23,oak,n,1,true);
      for(const k of sides)limb(0,height+k*.14,grip,0,height+k*.17,grip,.236,.236,iron,n);
    } else if(load) {
      for(let i=-1;i<=1;i++)limb(-.23+i*.09,.71,-.31,-.23+i*.12,1.67,-.46,.076,.115,oak,4);
      limb(-.22,1.06,-.36,-.22,1.14,-.37,.24,.24,bone,5);
    } else if(sickle) {
      limb(.25,height,grip,.22,height-.09,grip+.24,.025,.027,oak);
      limb(.22,height-.09,grip+.24,.05,height-.19,grip+.33,.03,.026,iron);
      limb(.05,height-.19,grip+.33,-.1,height-.16,grip+.19,.026,0,iron);
    } else {
      const foot=pole?.41+stride*.19:grip+.44;
      limb(.25,.025,foot,.25,1.58,foot+(grip-foot)*1.58/height,.028,.023,oak);
      if(a.tool==='hoe')limb(.25,.045,foot,.25,.12,foot+.17,.105,.09,iron,4,.18,true);
      if(a.tool==='rake'){
        limb(-.18,.09,foot,.65,.09,foot,.037,.037,oak);
        for(let i=-1;i<=5;i++)limb(.12*i,.09,foot,.12*i,0,foot+.02,.014,.011,oak);
      }
    }
    return;
  }
  if(kind==='cart') {
    const wood=0x815738;
    for(const side of sides){
      const u=side*.75;
      limb(u*.2,.61,-.25,u*.35,.91,2.84,.058,.047,wood,4);
      for(let i=0;i<3;i++)limb(u*.84,.73+i*.14,-1.24,u*.84,.73+i*.14,1.19,.074,.074,wood,4);
      if(a.sledge) {
        limb(u*.73,.06,-1.45,u*.73,.06,1.4,.075,.075,wood,4);
        for(const j of sides)limb(u*.73,.06,j*.92,u*.73,.72,j*.92,.07,.07,wood,4);
      } else {
        const m=near?14:8;
        for(let j=0;j<m;j++){
          const theta=j*2*Math.PI/m,next=(j+1)*2*Math.PI/m;
          const v=.59+.575*Math.cos(theta),w=.575*Math.sin(theta);
          limb(u,v,w,u,.59+.575*Math.cos(next),.575*Math.sin(next),.051,.051,iron);
          if(!far)limb(u,.59,0,u,.59+.57*Math.cos(theta+phase),.57*Math.sin(theta+phase),.031,.021,wood);
        }
        limb(0,.59,0,u*1.14,.59,0,.095,.086,wood,4,1,true);
      }
    }
    // The deck runs fore and aft, with the thin axis vertical.
    limb(0,.7,-1.23,0,.7,1.19,.66,.66,wood,4,.092,true);
    if(a.cargo==='logs') {
      for(let j=-2;j<=2;j++)limb(.23*j,.96+(j%2)*.13,-1.82,.23*j,.96+(j%2)*.13,1.62,.135,.111,oak,n,1,true);
    } else {
      const col=a.cargo==='hay'?0xb39b59:a.cargo==='grain'?0xbc9f75:0x785135;
      for(let j=-1;j<=1;j++)limb(.38*j,.94,-1.07,.38*j,1.07,.98,.24,.24,col,n,a.cargo==='hay'?2:1,true);
    }
    return;
  }
  if(kind==='hen'||kind==='goose'){
    const big=kind==='goose',h=big?.335:.205,col=big?(id%3?0xe2dccb:0x897f72):coats[id%6];
    const peck=(1+Math.sin(phase*1.7))*.5;
    for(const side of sides)limb(side*h*.22,h*.8,0,side*h*.21,0,stride*side*.072,.018,.011,0xbb722d);
    limb(0,h*1.1,-h*.85,0,h,h*.54,h*.4,h*.5,col,n,1.13,true);
    limb(0,h,-h*.52,0,h*1.53,-h*1.43,.46*h,0,big?col:ink,n);
    const Y=h*(2.25-1.72*peck),Z=h*(.76+.88*peck);
    limb(0,h,h*.41,0,Y,Z,h*.28,h*.145,col,n);
    head(0,Y,Z,.23*h,col);
    limb(0,Y,Z+.12*h,0,Y-.05*h,Z+.59*h,.135*h,0,0xde8532);
    if(!big)limb(0,Y+.12*h,Z,0,Y+.36*h,Z,.046,.022,0xb63221);
    if(near)for(const side of sides)head(side*h*.17,Y+.04*h,Z+.054*h,.012,ink);
    return;
  }
  if(kind==='horse'){
    // Compact, heavy farm team. The broad quarters stand steady while
    // the neck, muzzle and tail move slowly at the manger.
    const col=coats[id%6],mane=id%3?ink:0xc19e70,mask=id%4?col:linen;
    const h=1.68+.095*wave,z=1.03-.044*wave;
    limb(0,1.13,-.81,0,1.13,.71,.393,.375,col,n,1.13,true);
    limb(0,1.23,.42,0,h,z-.13,.32,.199,col,n,1.17,true);
    limb(0,h,z-.16,0,h-.35,z+.39,.189,.136,mask,n,1.03,true);
    limb(0,1.39,-.79,.1*wave,.35,-1.05,.089,.13,mane,n);
    for(const side of sides){
      limb(.11*side,h+.07,z-.1,.135*side,h+.33,z-.046,.067,.006,col);
      for(const t of sides){
        const u=.222*side,v=.61*t+.048*side;
        if(far)limb(u,1.19,v,u,0,v,.153,.067,col);
        else {
          limb(u,1.24,v,u,.588,v-.115,.193,.084,col,n);
          limb(u,.61,v-.115,u,.074,v,.087,.059,side===t?col:mask);
          limb(u,0,v+.018,u,.117,v,.096,.077,ink,4,1.2,true);
        }
      }
      if(near)head(side*.17,h-.031,z+.019,.024,ink);
    }
    if(!far){
      limb(0,1.54,.32,0,h+.181,z-.17,.074,.059,mane,n,1.27);
      limb(0,h-.31,z+.33,0,h-.379,z+.43,.146,.124,shoe,n,1,true);
    }
    return;
  }
  // Withers, half body length, breadth and neck dimensions in metres.
  const sheep=kind==='sheep',pig=kind==='pig',ox=kind==='ox',cow=!sheep&&!pig;
  const H=cow?.93:sheep?.54:.42,L=cow?.865:sheep?.53:.603,W=cow?.358:sheep?.242:.238;
  const coat=sheep?fleece[id%5]:pig?(id%3?0xb48172:0x745749):coats[id%6];
  const mask=sheep?(id%2?shoe:bone):pig?coat:id%4?coat:linen;
  const feed=walk?0:(.5+.5*Math.sin(phase*.51))**.55;
  const Y=H*(pig?.99:1.35)-feed*H*(pig?.45:.99),Z=L*(1.28+.11*Math.sin(feed*Math.PI));
  limb(0,H,-L*.84,0,H,L*.77,W*.96,W*.92,coat,n,1.17,true);
  if(!far) {
    limb(0,H,-L,0,H,-L*.46,W*.41,W*1.065,coat,n,1.1,true);
    limb(0,H,L*.48,0,H,L,W,W*.43,coat,n,1.14,true);
    if(cow&&!ox&&scale>.8)head(0,.547,-.45,.153,0xbb8a73);
  }
  limb(0,H,L*.59,0,Y,Z,W*.84,W*.42,sheep?mask:coat,n,1.23);
  const nose=Z+W*(1.1-.43*feed),chin=Y-W*(.51+.14*feed);
  limb(0,Y,Z-W*.27,0,chin,nose,W*.59,W*.324,mask,n,1.09,true);
  if(!far) {
    limb(0,chin,nose-W*.15,0,chin-.019,nose+W*.15,W*.34,W*.33,pig?0xac6359:ink,n,.87,true);
    const tail=Math.sin(phase*.82)*W*.6;
    limb(0,H+W*.68,-L*.84,tail,H-W*.75,-L*1.08,.033,.019,coat);
    if(cow)limb(tail,H-W*.75,-L*1.08,tail+.036,H-W*1.56,-L*1.05,.043,.014,shoe);
  }
  for(const side of sides){
    limb(W*.29*side,Y+.16*W,Z,side*W*.91,Y+(pig?.87:.39)*W,Z-.06,.092,.009,mask);
    if(cow&&!far) {
      const u=side*(ox?.42:.32);
      limb(.108*side,Y+.116,Z,u,Y+.178,Z-.016,.049,.029,bone);
      limb(u,Y+.178,Z-.016,u*1.13,Y+.316,Z+.07,.029,0,bone);
      if(ox&&walk)limb(0,H+.305,L*.59,side*.65,H+.305,L*.59,.081,.08,oak,4,1,true);
    }
    if(near)head(side*W*.522,Y+.01,Z+W*.145,.023,ink);
    for(const end of sides){
      const u=side*W*.594,v=end*L*.639;
      const step=side*end*stride*L*.24,up=Math.max(0,side*end*Math.cos(phase))*walk*.087;
      const knee=v+.44*step-end*W*.21;
      if(far)limb(u,H*.84,v,u,up,v+step,W*.287,W*.142,mask);
      else {
        limb(u,H,v,u,H*.43,knee,W*.423,W*.186,coat,n);
        limb(u,H*.43,knee,u,.05+up,v+step,W*.184,W*.129,mask,n);
        limb(u,.104+up,v+step,u,up,v+step+.028,W*.169,W*.205,ink,4,1.22,true);
      }
    }
  }
}
