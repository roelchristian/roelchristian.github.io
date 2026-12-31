import {furMap} from './animalTextures.js';

// Metres, +Z towards the nose. Each row gives the centre height, body
// length, half depth and breadth, neck rise and reach, head radius,
// muzzle length in radii, ear and tail lengths, then the coat palettes
// (flank, dorsal stripe, belly, stockings).
const builds={
  roe: [.55,.89,.165,.128,.31,.195,.092,1.49,.15,0,
    [0xac693c,0x865338,0xe3c6a0,0x71462e],[0x946343,0x76523d,0xdac29f,0x654635]],
  boar:[.49,1.05,.264,.205,.013,.232,.164,1.55,.102,.243,
    [0x55473d,0x392f2b,0x665443,0x322924],[0x6a5642,0x46362a,0x77604c,0x40332c]],
  hare:[.186,.403,.113,.095,.104,.092,.067,.79,.124,.07,
    [0xa17a50,0x745639,0xe9d8bc,0xa37e56],[0x927253,0x63523b,0xeddaba,0x977657]],
  fox:[.286,.567,.106,.085,.09,.149,.078,1.44,.087,.412,
    [0xba5923,0x93461e,0xefe1c4,0x342522],[0xae5026,0x8d4025,0xe2ccab,0x29221e]],
  cat:[.174,.354,.068,.059,.063,.083,.054,.61,.048,.286,
    [0x806d5b,0x4a3e35,0xe1d6c1,0xd0c5af],[0x393535,0x282525,0xece3ce,0xf7f0df],
    [0xcd833d,0xa75b2a,0xf4ddbf,0xf3ddc5]],
  dog:[.36,.653,.14,.111,.142,.153,.099,1.18,.093,.346,
    [0x986339,0x45362b,0xd4ab7e,0xb58355],[0x453b34,0x292624,0xeee2cd,0xe5d6bc],
    [0xc49961,0xad794c,0xe8d5ac,0xc79865]]
};
const cache=new Map(), ink=0x241e1a, cream=0xf5ead5;
const body=0,neck=1,head=2,tail=3,legs=4;
function model(kind,lod,variant){
  const [h,l,d,w,rise,reach,r,snout,ear,length,...coats]=builds[kind];
  const [fur,back,bib,sock]=coats[variant];
  const roe=kind==='roe',boar=kind==='boar',hare=kind==='hare',cat=kind==='cat',fox=kind==='fox';
  const near=lod===0,far=lod===2,n=near?10:far?4:6,k=near?6:4;
  const points=[],faces=[],ends=[];
  function point(x,y,z){points.push(x,y,z);return points.length-3;}
  function tri(a,b,c,color){faces.push(a,b,c,color);}
  // Join transverse sections, with a single vertex at each closed tip.
  // Vertical sections are used for the legs, neck, ears and upright tails.
  function skin(rows,sides,shade,vertical=false,x=0){
    let prev;
    for(const [z,y,width,depth,tint,dx=0] of rows){
      const ring=[];
      for(let j=0;j<sides;j++){
        const angle=j*2*Math.PI/sides;
        const t=depth*Math.cos(angle);
        ring.push(!width&&j?ring[0]:point(x+dx+width*Math.sin(angle),vertical?y:y+t,vertical?z+t:z));
      }
      if(prev)for(let j=0;j<sides;j++){
        const a=(j+1)%sides,c=tint??shade(Math.cos((j+.5)*2*Math.PI/sides));
        if(prev[j]!==prev[a])tri(prev[j],prev[a],ring[j],c);
        if(ring[j]!==ring[a])tri(prev[a],ring[a],ring[j],c);
      }
      prev=ring;
    }
  }
  const coat=t=>t<-.69?bib:t>.68?back:fur;
  const haunch=hare?1.2:boar?.84:1;
  skin([[-l*.51,h,0,0],[-l*.405,h,w*.84,d*.83*haunch,roe?cream:undefined],
    ...(!far?[[-l*.27,h+d*.04,w,d*haunch]]:[]),
    [0,h+d*.04,w*.92,d*(boar?1:.85)],
    ...(near?[[l*.23,h,w,d*(boar?1.14:1.03)]]:[]),
    [l*.36,h,w*.88,d],[l*.49,h,0,0]],n,coat);
  ends[body]=points.length;
  const pivot=l*.32;
  // The neck is aligned with the reach axis until posed.
  const span=Math.hypot(rise,reach);
  skin([[-.06*span,0,0,0],[0,0,w*.92,d*.88],
    ...(near?[[span*.52,0,r*.89,r*1.08]]:[]),
    [span,0,r*.75,r*.8],[span+r*.4,0,0,0]],k,t=>t<-.4?bib:fur);
  ends[neck]=points.length;
  const nose=r*(.55+snout);
  skin([[-r,0,0,0],[-r*.43,0,r*.9,r*.98],
    ...(!far?[[r*.19,0,r*.97,r]]:[]),
    [r*.58,-r*.1,r*.73,r*.72],
    ...(near?[[nose*.73,-r*.29,r*.49,r*.46]]:[]),
    [nose,-r*.34,r*(boar?.45:.3),r*.3],[nose+r*.095,-r*.32,0,0,ink]],n,
    t=>t<-.5?bib:fur);
  for(const sign of [-1,1]){
    const flop=kind==='dog'&&variant===1;
    const x=sign*r*.54;
    const tip=flop?-ear*.42:ear;
    const lean=hare?-.39:-.22;
    skin([[-r*.24,r*.33,0,0],[-r*.28,r*.69,r*.39,r*.23,fur,x*.19],
      ...(near?[[-r*.28+ear*lean*.62,r*.69+tip*.62,r*(hare?.33:.24),r*.124,undefined,x*(flop?1.08:.47)]]:[]),
      [-r*.27+ear*lean,r*.69+tip,0,0,hare||fox?ink:back,x*(flop?1.3:.66)]],
      near?6:3,t=>t>0?0xac7660:back,true,x);
    if(near){
      const ex=sign*r*.865;
      skin([[r*.31,r*.156,0,0],[r*.41,r*.155,r*.108,r*.115,ink],
        [r*.54,r*.158,0,0,ink]],6,null,false,ex);
      tri(point(ex*1.122,r*.18,r*.38),point(ex*1.118,r*.22,r*.412),point(ex*1.122,r*.18,r*.45),cream);
    }
  }
  ends[head]=points.length;
  if(length){
    const thick=length*(fox?.16:hare?.46:boar?.037:cat?.055:.085);
    const upright=cat||boar;
    const path=cat?[[0,0],[-.2,.33],[-.3,.78],[-.26,.96],[-.19,1]]:
      boar?[[0,0],[-.16,-.22],[-.21,-.72],[-.29,-.91],[-.33,-1]]:
      hare?[[0,0],[-.34,.14],[-.69,.25],[-.88,.43],[-1,.59]]:
      fox?[[0,0],[-.28,-.22],[-.63,-.41],[-.84,-.44],[-.93,-.42]]:
      [[0,0],[-.27,-.01],[-.62,.1],[-.81,.3],[-.9,.46]];
    const rows=path.map(([z,y],j)=>{
      const t=thick*[0,.77,1,.57,0][j];
      return [-l*.413+z*length,h+d*.43+y*length,t,t,j>=3&&(hare||fox)?cream:j===4?back:fur];
    });
    if(far)rows.splice(3,1);
    skin(rows,k,null,upright);
  }
  ends[tail]=points.length;
  for(let i=0;i<4;i++){
    const front=i>=2,z=l*(front?.29:-.31),x=w*(i%2?.58:-.58);
    const foot=roe||boar?ink:sock;
    const width=w*(roe?.145:boar?.234:.264);
    const knee=z+l*(front?-.044:hare?.163:.091),heel=z-l*(front?.023:.072);
    const t=hare&&!front?.148:.08;
    skin([[z,h+d*.48,0,0],[z,h-d*.08,w*.437,d*.657,fur],
      ...(!far?[[knee,h*.61,width*1.42,width*1.93,fur]]:[]),
      ...(near?[[heel,h*.29,width,width*1.18,sock]]:[]),
      [z,h*.09,width,width*1.19,sock],
      ...(near?[[z+t*l*.35,h*.041,width*1.27,t*l*.54,foot]]:[]),
      [z+t*l*.44,0,0,0,foot]],k,null,true,x);
    ends[legs+i]=points.length;
  }
  return {p:new Float32Array(points),v:new Float64Array(points.length),faces:new Uint32Array(faces),
    map:far?null:furMap(points,ends,kind,l,h,variant,r),ends,span,pivot,angle:Math.atan2(rise,reach),h,l,d};
}

export function drawMammal(tri,a,lod){
  const {kind,x,y,z,yaw,phase,speed,alert,seed,time,scale=1}=a;
  const variant=Math.abs(seed)%(builds[kind].length-10);
  let levels=cache.get(kind);
  if(!levels)cache.set(kind,levels=[]);
  const index=variant*3+lod;
  const {p,v,faces,map,ends,span,pivot,angle,h,l,d}=levels[index]??=model(kind,lod,variant);
  const co=scale*Math.cos(yaw),si=scale*Math.sin(yaw);
  const moving=Math.min(1,speed*2.8),hare=kind==='hare';
  const idle=time+seed*1.671;
  const lower=(1-alert)*(1-moving)*Math.max(0,Math.sin(idle*.81));
  const graze=kind==='roe'?2.24:kind==='boar'?.68:hare?.86:.94;
  // The neck extends forward in flight. A small pitch through the stride
  // lifts the shoulders at take-off and lowers them on landing.
  const bound=kind==='roe'?Math.max(0,Math.min(1,(speed-2)/5)):0;
  const pitch=.105*bound*Math.cos(phase);
  const tilt=angle-.49*bound+.127*alert+.042*Math.sin(idle*2.77)-lower*graze;
  const ct=Math.cos(tilt),st=Math.sin(tilt);
  const nod=.095*alert+.057*Math.cos(idle*2.1)-lower*.91;
  const cn=Math.cos(nod),sn=Math.sin(nod);
  const turn=((a.watchTurn??0)*alert+.29*Math.sin(idle*1.41)*(1-.8*alert))*(1-moving);
  const ch=Math.cos(turn),sh=Math.sin(turn);
  const wag=(kind==='dog'?.45:.18)*Math.sin(idle*(kind==='dog'?7:3.4));
  const bounce=hare?.48*Math.max(0,Math.sin(phase)):.062*Math.cos(2*phase);
  const leap=.15*bound*Math.max(0,Math.sin(phase))**2;
  const bob=d*(bounce*moving+.014*Math.sin(idle*3.17));
  let i=0;
  for(let part=0;part<ends.length;part++){
    const front=part>=legs+2;
    const gather=hare?1:Math.min(1,Math.max(0,(speed-1.3)*.58));
    const step=phase+(front?Math.PI:0)+(part%2?Math.PI*(1-.87*gather):0);
    const swing=Math.sin(step)*moving*l*Math.min(.28,.12+speed*.035);
    const lift=Math.max(0,Math.cos(step))*moving*h*.22;
    for(;i<ends[part];i+=3){
      let u=p[i],b=p[i+1],q=p[i+2];
      if(part===neck){
        b=h+p[i+1]*ct+q*st;
        q=pivot+q*ct-p[i+1]*st;
      }else if(part===head){
        const f=q*cn-b*sn;
        b=h+span*st+b*cn+q*sn;
        q=pivot+span*ct+f*ch-u*sh;
        u=u*ch+f*sh;
      }else if(part===tail){
        u+=wag*(Math.abs(q+l*.413)+Math.abs(b-h-d*.43));
      }else if(part>=legs){
        const weight=Math.max(0,1-b/h);
        q+=weight*swing;
        b+=weight*(lift-(hare?Math.min(0,bob):bob));
      }
      if(bound) {
        const lean=(b-h)*pitch;
        b+=leap+q*pitch;
        q-=lean;
        if(part>=legs) b=Math.max(0,b+bob)-bob;
      }
      v[i]=x+u*co+q*si;
      v[i+1]=y+(b+bob)*scale;
      v[i+2]=z+q*co-u*si;
    }
  }
  if(tri.indexed && map) return tri.indexed(v,faces,faces.length,map);
  for(let j=0;j<faces.length;j+=4){
    const a=faces[j],b=faces[j+1],c=faces[j+2];
    tri(v[a],v[a+1],v[a+2],v[b],v[b+1],v[b+2],v[c],v[c+1],v[c+2],faces[j+3]);
  }
}
