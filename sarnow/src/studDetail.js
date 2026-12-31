import {localMesh,quad,tri,surface,randomStream,tint,TAU} from './mesh.js';
import {firstJoint,joints,bindStud} from './studMotion.js';
import {COATS} from './coats.js';

// The baked stall mesh and the live builder both expose these landmarks.
// Reconstruct the horse's local axes, individual head carriage and girth
// from them, so small attachments share the original bone palette.
export function studDetail(rigs,index,coat) {
  const r=rigs[index],{dx,dz,base,height,shoulder,poll,ears,ribs}=r;
  const {body,face,mane,muzzle,tip}=COATS[coat],rnd=randomStream(r.seed);
  const acrossX=Math.abs(dz),acrossZ=Math.abs(dx);
  const girth=Math.hypot(ears[0][0]-ears[1][0],ears[0][2]-ears[1][2])/.18;
  const turn=((shoulder[0]-ribs[0])*acrossX+(shoulder[2]-ribs[2])*acrossZ)/.20;
  const nod=(1.965-(poll[1]-base)/height)/.21;
  function P(u,y,v){
    const x=u*girth+turn*Math.max(0,v-.91);
    return [ribs[0]+dx*(v-.62)+acrossX*x,base+height*(y-nod*Math.max(0,v-1.5)),ribs[2]+dz*(v-.62)+acrossZ*x];
  }
  const part=j=>surface(firstJoint+index*joints+j);
  function lock(a,b,c,w,col){
    const left=(p,t)=>P(p[0]-t,p[1],p[2]),right=(p,t)=>P(p[0]+t,p[1],p[2]);
    quad(left(a,w),right(a,w),right(b,w*.72),left(b,w*.72),col);
    tri(left(b,w*.72),right(b,w*.72),P(...c),tint(col,1.13));
  }
  // Transverse profiles from the poll down to the soft lips.
  function profile(rows,sides){
    let prev;
    for(const [y,z,w,d,col] of rows) {
      const ring=Array.from({length:sides},(_,j)=>{
        const a=TAU*j/sides;
        return P(w*Math.sin(a),y,z+d*Math.cos(a));
      });
      if(prev) for(let i=0;i<sides;i++) {
        const j=(i+1)%sides;
        quad(prev[i],prev[j],ring[j],ring[i],col);
      }
      prev=ring;
    }
  }
  return localMesh(()=>{
    // The shoulder tapers into the standing foreleg. Its top follows
    // the barrel, leaving the lower limb and hoof fixed in the bedding.
    part(0);
    for(const s of [-1,1]) {
      let prev;
      for(const [y,z,x,w,d] of [[1.51,1,.1,.035,.07],[1.404,1.024,.162,.142,.212],
        [1.26,1.06,.186,.172,.283],[1.11,1.081,.196,.159,.256],
        [.951,1.093,.201,.14,.209],[.831,1.076,.20,.109,.129],[.78,1.059,.2,.08,.088]]) {
        const ring=Array.from({length:10},(_,j)=>{
          const a=TAU*j/10;
          return P(s*(x+w*Math.cos(a)),y,z+d*Math.sin(a));
        });
        if(prev) for(let i=0;i<10;i++){
          const j=(i+1)%10;
          quad(prev[i],prev[j],ring[j],ring[i],tint(body,y<1?.94:1));
        }
        prev=ring;
      }
    }
    part(2);
    profile([[1.935,1.78,.133,.155],[1.849,1.794,.156,.19,face],
      [1.806,1.809,.161,.199,face],[1.737,1.831,.159,.197,tint(face,.97)],
      [1.687,1.868,.14,.159,tint(face,.93)],[1.66,1.919,.112,.102,tint(face,.91)]],18);
    profile([[1.58,2,.094,.122],[1.538,2.02,.113,.144,muzzle],
      [1.5,2.036,.126,.148,tint(muzzle,1.08)],[1.461,2.051,.119,.145,muzzle],
      [1.44,2.066,.107,.128,tint(muzzle,.86)],[1.433,2.067,.102,.121,0x241918],
      [1.422,2.065,.104,.125,tint(muzzle,.86)],[1.404,2.055,.094,.112,muzzle],
      [1.385,2.044,.074,.082,tint(muzzle,.86)],[1.381,2.04,.002,.002,tip]],20);
    for(const s of [-1,1]){
      // A raised, almond-shaped lid around the blinking eye.
      part(5);
      const lid=(t,k)=>P(s*(.153+.004*Math.sin(t)-.012*k),1.86+(.019+.008*k)*Math.sin(t),
        1.916+(.032+.008*k)*Math.cos(t));
      for(let i=0;i<12;i++){
        const a=i*TAU/12,b=(i+1)*TAU/12;
        quad(lid(a,0),lid(a,1),lid(b,1),lid(b,0),i<6?tip:tint(face,.76));
      }
      // Nostrils taper inwards below the rolled upper edge of the muzzle.
      part(2);
      const nostril=(t,k)=>P(s*(.084+(.022+.009*k)*Math.cos(t)+.008*Math.sin(t)),
        1.505+(.028+.009*k)*Math.sin(t),2.161-.024*Math.cos(t)-.016*k-.013*Math.sin(t));
      for(let i=0;i<12;i++){
        const a=i*TAU/12,b=(i+1)*TAU/12;
        quad(nostril(a,0),nostril(a,1),nostril(b,1),nostril(b,0),tint(muzzle,i<6?1.24:.78));
        tri(P(s*.084,1.505,2.156),nostril(a,0),nostril(b,0),0x211a18);
      }
      for(let i=0;i<6;i++){
        const t=i/6,x=s*(.026+.066*t),y=1.447+.021*t,z=2.192-.051*t*t;
        tri(P(x,y,z),P(x,y+.002,z),P(x+s*.022,y-.028-rnd()*.02,z+.024),tint(muzzle,1.38));
      }
      // Ear rims and the lighter hair just inside each pinna.
      part(s<0?3:4);
      for(let j=0;j<2;j++){
        const side=j?1:-1;
        lock([s*.106+side*.024,2.072,1.768],[s*.13+side*.026,2.14,1.784],
          [s*.148,2.22,1.766],.005,tint(body,1.29));
      }
      for(let j=0;j<7;j++){
        const u=s*.106+(rnd()-.5)*.05;
        lock([u,2.071,1.773],[u+s*.009,2.103,1.783],
          [u+s*.017,2.131+.04*rnd(),1.778],.0025,mane[j%5]);
      }
    }
    part(2);
    // Uneven strands over the forehead, falling to either side of the blaze.
    for(let j=0;j<26;j++){
      const u=(rnd()-.5)*.146,fall=.13+.14*rnd();
      const x=u+.026;
      const root=P(u*.65,2.059,1.742),a=P(u-.008,2.016,1.925),b=P(u+.008,2.016,1.925);
      const z=2.024-.03*Math.abs(u)/.073;
      const c=P(x-.006,1.906,z),d=P(x+.006,1.906,z);
      tri(root,a,b,mane[j%5]);
      quad(a,b,d,c,mane[j%5]);
      tri(c,d,P(x+.019,2.016-fall,z+.38*(fall-.11)),mane[j%5]);
    }
    part(1);
    for(let j=0;j<32;j++){
      const t=j/32,y=1.5+.545*t+.015*rnd(),v=.863+.69*t;
      const side=j%5===0?-1:1;
      const root=P(0,y+.066,v+.03),mid=P(.126*side,y+.056,v+.019);
      const end=P(side*(.263+.05*rnd()-.079*t),y-.18-.09*rnd(),v-.015);
      const edge=P(.126*side,y+.071,v+.049);
      quad(root,mid,end,edge,mane[j%5]);
    }
    part(7);
    for(let j=0;j<24;j++){
      const u=(rnd()-.5)*.15;
      lock([u*.72,1.37,-.325],[u+.034,.76,-.45+rnd()*.09],
        [.104+u,.146+.17*rnd(),-.52+.09*rnd()],.008,mane[j%5]);
    }
  },data=>bindStud(data,rigs));
}

export function drawStudDetail(upload,draw) {
  const cache=new Map();
  return (yard,rigs,seen,x,z)=>{
    let blocks=cache.get(yard.id);
    if(!blocks) {
      blocks=yard.items.filter(item=>item[0]==='stall' && item[5]>=0).map(item=>({coat:item[5]}));
      cache.set(yard.id,blocks);
    }
    let built=false,pending=false;
    for(let i=0;i<rigs.length;i++) {
      const r=rigs[i],entry=blocks[i];
      if(!entry || (r.eye[0]-x)**2+(r.eye[2]-z)**2>100 || !seen(r.bounds)) continue;
      if(!entry.mesh){
        if(built) {pending=true;continue;}
        entry.mesh=studDetail(rigs,i,entry.coat);
        upload(entry.mesh);
        built=true;
      }
      draw(entry.mesh);
    }
    return pending;
  };
}
