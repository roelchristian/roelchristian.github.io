import {furMap} from './animalTextures.js';

// Metres, +Z towards the nose. Each row gives the centre height, body
// length, half depth and breadth, neck rise and reach, head radius,
// muzzle length in radii, ear and tail lengths, then the coat palettes
// (flank, dorsal stripe, belly, stockings).
const builds={
  rabbit:[.148,.334,.106,.091,.089,.073,.063,.69,.084,.055,
    [0x98806a,0x715d49,0xeee2ce,0x97775a]],
  squirrel:[.104,.212,.056,.044,.067,.056,.045,.88,.038,.206,
    [0xb45424,0x893715,0xf1dfc3,0x8a3f21]],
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
function model(kind,lod,variant,fine,buck){
  const [h,l,d,w,rise,reach,r,snout,ear,length,...coats]=builds[kind];
  const [fur,back,bib,sock]=coats[variant];
  const roe=kind==='roe',boar=kind==='boar',hare=kind==='hare'||kind==='rabbit'||kind==='squirrel',cat=kind==='cat',fox=kind==='fox';
  const near=lod===0,far=lod===2,n=fine?(near?14:9):near?10:far?4:6,k=fine?(near?8:5):near?6:4;
  const points=[],faces=[],ends=[],pin=[],eyes=[];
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
    ...(fine?[[ -l*.16,h+d*.05,w*.97,d*(roe?.88:1)]]:[]),
    [0,h+d*.04,w*.92,d*(boar?1:.85)],
    ...(fine?[[l*.145,h+d*.02,w*1.02,d*(boar?1.1:1)]]:[]),
    ...(near?[[l*.23,h,w,d*(boar?1.14:1.03)]]:[]),
    [l*.36,h,w*.88,d],[l*.49,h,0,0]],n,coat);
  ends[body]=points.length;
  const pivot=l*.32;
  // The neck is aligned with the reach axis until posed.
  const span=Math.hypot(rise,reach);
  skin([[-.06*span,0,0,0],[0,0,w*.92,d*.88],
    ...(fine?[[span*.22,0,w*.8,d*.73]]:[]),
    ...(near||fine?[[span*.52,0,r*.89,r*1.08]]:[]),
    [span,0,r*.75,r*.8],[span+r*.4,0,0,0]],k,t=>t<-.4?bib:fur);
  ends[neck]=points.length;
  const nose=r*(.55+snout);
  skin([[-r,0,0,0],[-r*.43,0,r*.9,r*.98],
    ...(!far?[[r*.19,0,r*.97,r]]:[]),
    [r*.58,-r*.1,r*.73,r*.72],
    ...(near||fine?[[nose*.73,-r*.29,r*.49,r*.46]]:[]),
    [nose,-r*.34,r*(boar?.45:.3),r*.3],[nose+r*.095,-r*.32,0,0,ink]],n,
    t=>t<-.5?bib:fur);
  for(const sign of [-1,1]){
    const flop=kind==='dog'&&variant===1;
    const x=sign*r*.54;
    const tip=flop?-ear*.42:ear;
    const lean=hare?-.39:-.22;
    pin.push(points.length);
    skin([[-r*.24,r*.33,0,0],[-r*.28,r*.69,r*.39,r*.23,fur,x*.19],
      ...(near||fine?[[-r*.28+ear*lean*.62,r*.69+tip*.62,r*(hare?.33:.24),r*.124,undefined,x*(flop?1.08:.47)]]:[]),
      [-r*.27+ear*lean,r*.69+tip,0,0,hare||fox?ink:back,x*(flop?1.3:.66)]],
      fine?7:near?6:3,t=>t>0?0xac7660:back,true,x);
    pin.push(points.length);
    eyes.push(points.length);
    if(near||fine){
      const ex=sign*r*.865;
      skin([[r*.31,r*.156,0,0],[r*.41,r*.155,r*.108,r*.115,ink],
        [r*.54,r*.158,0,0,ink]],6,null,false,ex);
      tri(point(ex*1.122,r*.18,r*.38),point(ex*1.118,r*.22,r*.412),point(ex*1.122,r*.18,r*.45),cream);
    }
    eyes.push(points.length);
    if(fine) {
      // A soft lower jaw, nostril and the crease behind the nose.
      skin([[nose*.48,-r*.51,0,0],[nose*.73,-r*.62,r*.27,r*.18,bib],
        [nose*.96,-r*.55,0,0,fur]],5,null,false,sign*r*.13);
      tri(point(sign*r*.32,-r*.29,nose),point(sign*r*.39,-r*.25,nose*.94),
        point(sign*r*.4,-r*.37,nose*.93),ink);
    }
    if(buck) {
      // Short paired beams, brow tine and terminal fork. All branches
      // are skull vertices and share the head turn, clear of the ears.
      const beam=(rows)=>skin(rows.map(([x,y,z,w],i)=>[z,y,w,w,
        i===rows.length-1?0xc2a581:0x715138,sign*x]),fine?5:3,null,true);
      beam([[.034,.057,.012,.015],[.048,.098,.02,.014],[.071,.172,.006,.011],
        [.086,.222,-.013,.009],[.099,.29,.009,0]]);
      beam([[.067,.163,.006,.009],[.074,.195,.044,.006],[.078,.227,.067,0]]);
      beam([[.085,.218,-.011,.008],[.101,.264,-.07,0]]);
    }
  }
  ends[head]=points.length;
  if(length){
    const squirrel=kind==='squirrel';
    const thick=length*(squirrel?.21:fox?.16:hare?.46:boar?.037:cat?.055:.085);
    const upright=cat||boar||squirrel;
    const path=squirrel?[[0,0],[-.32,.24],[-.38,.66],[-.1,.91],[.22,.96]]:cat?[[0,0],[-.2,.33],[-.3,.78],[-.26,.96],[-.19,1]]:
      boar?[[0,0],[-.16,-.22],[-.21,-.72],[-.29,-.91],[-.33,-1]]:
      hare?[[0,0],[-.34,.14],[-.69,.25],[-.88,.43],[-1,.59]]:
      fox?[[0,0],[-.28,-.22],[-.63,-.41],[-.84,-.44],[-.93,-.42]]:
      [[0,0],[-.27,-.01],[-.62,.1],[-.81,.3],[-.9,.46]];
    const rows=path.map(([z,y],j)=>{
      const t=thick*[0,.77,1,.57,0][j];
      return [-l*.413+z*length,h+d*.43+y*length,t,t,j>=3&&!squirrel&&(hare||fox)?cream:j===4?back:fur];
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
      ...(fine?[[z+l*(front?-.035:.048),h*.78,w*.298,d*.42,fur]]:[]),
      ...(!far?[[knee,h*.61,width*1.42,width*1.93,fur]]:[]),
      ...(near||fine?[[heel,h*.29,width,width*1.18,sock]]:[]),
      ...(fine?[[z-l*.02,h*.147,width*1.23,width*1.3,sock]]:[]),
      [z,h*.09,width,width*1.19,sock],
      ...(near||fine?[[z+t*l*.35,h*.041,width*1.27,t*l*.54,foot]]:[]),
      [z+t*l*.44,0,0,0,foot]],k,null,true,x);
    ends[legs+i]=points.length;
  }
  return {p:new Float32Array(points),v:new Float64Array(points.length),faces:new Uint32Array(faces),
    pin,eyes,r,map:far?null:furMap(points,ends,kind,l,h,variant,r),ends,span,pivot,angle:Math.atan2(rise,reach),h,l,d};
}

export function drawMammal(tri,a,lod){
  const {kind,x,y,z,yaw,phase,speed,alert,seed,time,scale=1}=a;
  const variant=Math.abs(seed)%(builds[kind].length-10);
  let levels=cache.get(kind);
  if(!levels)cache.set(kind,levels=[]);
  const fine=!!a.detailed && lod<2,buck=!!a.antlers && lod<2;
  const index=variant*12+lod+(fine?3:0)+(buck?6:0);
  const {p,v,faces,map,pin,eyes,r,ends,span,pivot,angle,h,l,d}=levels[index]??=model(kind,lod,variant,fine,buck);
  const co=scale*Math.cos(yaw),si=scale*Math.sin(yaw);
  const moving=Math.min(1,speed*2.8),hare=kind==='hare'||kind==='rabbit'||kind==='squirrel';
  const idle=time+(seed%8191)*1.671;
  const breath=fine?.014*Math.sin(2.04*idle+.19*Math.sin(idle*.63))*(1-moving):0;
  const blink=fine?Math.max(0,1-Math.abs((idle%4.87)-2.2)*7):0;
  const left=fine?.31*Math.max(0,Math.sin(1.8*idle))**10:0;
  const right=fine?.34*Math.max(0,Math.sin(1.38*idle+1.5))**12:0;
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
      if(part===body && fine){
        u*=1+breath;
        b+=(b-h)*breath;
      }else if(part===neck){
        b=h+p[i+1]*ct+q*st;
        q=pivot+q*ct-p[i+1]*st;
      }else if(part===head){
        if(fine) {
          const side=i>=pin[2]?1:0;
          if(i>=pin[side*2] && i<pin[side*2+1]){
            const tip=Math.max(0,b-.62*r);
            const twitch=side?right:left;
            u+=(side?1:-1)*tip*(twitch+.16*alert);
            q-=tip*(.62*twitch+.24*bound);
            b-=tip*twitch*.24;
          }else if(i>=eyes[side*2] && i<eyes[side*2+1]) b+=(.155*r-b)*blink;
        }
        const f=q*cn-b*sn;
        b=h+span*st+b*cn+q*sn;
        q=pivot+span*ct+f*ch-u*sh;
        u=u*ch+f*sh;
      }else if(part===tail){
        u+=wag*(Math.abs(q+l*.413)+Math.abs(b-h-d*.43));
      }else if(part>=legs){
        const weight=Math.max(0,1-b/h);
        q+=weight*swing;
        if(kind==='roe' && lod<2){
          // Fold the foreleg at the carpus and draw the hind hock
          // forward on recovery. The stance foot travels backwards.
          const fold=Math.max(0,1-Math.abs(weight-.48)*2);
          q+=fold*lift*(front?.95:-.64);
          b+=fold*lift*.48;
          q-=weight*lift*(front?.5:-.22);
        }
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
