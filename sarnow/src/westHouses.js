import {box,ring,quad,tri,surface,tint} from './mesh.js';
import {register} from './exteriorDetail.js';
import {chalet,lodge,sheds,rise,run,start,finish,rooms,sitting,bedchambers,forester} from './westHousePlan.js';

const oak=0x65422b,pine=0xab7949,cream=0xe8d5b1,shutter=0x345548,
  brass=0xc79950,stone=0xb2a58c,iron=0x363532,slate=0x5e554b,linen=0xf5eedc;
const signs=[-1,1];

function furnish(p,layout,y){
  for(const [kind,x,z,w,d] of layout){
    const pt=(u,v,t)=>p(x+u,y+v,z+t);
    const b=(u,v,t,W,H,D,c)=>box(...pt(u,v,t),W,H,D,c);
    const slab=(v,h,c)=>b(0,v,0,w,h,d,c);
    const facing=x<0?1:-1;
    const along=w>d;
    const face=(u,v,t,W,H,D,c)=>along?b(u,v,t,W,H,D,c):b(facing*t,v,u,D,H,W,c);
    const span=Math.max(w,d),depth=Math.min(w,d);
    if(kind==='bed'||kind==='settee'){
      const bed=kind==='bed',s=bed?1:facing;
      slab(.09,.31,oak);slab(.4,.16,bed?linen:shutter);
      if(bed){
        b(0,.55,.71,w-.19,.14,.49,linen);b(0,.57,-.4,w+.03,.07,1.5,0x903c35);
        b(0,0,d/2-.07,w,.99,.12,pine);
      }else{
        b(-s*.37,.38,0,.18,.69,d,shutter);
        for(const k of signs)b(0,.49,k*1.14,w,.29,.16,oak);
      }
    }else if(kind==='range'||kind==='stove'){
      const fire=kind==='range',height=fire?.95:2.12;
      slab(0,height,fire?stone:0x70917c);slab(height,.11,fire?iron:cream);
      b(0,height+.11,0,.4,2.86-height,.44,cream);
      b(0,.19,fire?-d/2:d/2,.51,.46,.07,iron);
      if(fire)for(const s of signs)ring(...pt(.51*s,1.06,0),.19,.14,.18,s===1?iron:0x965c36,8);
      else register(pt(0,1,0),1.5,()=>{for(let j=1;j<10;j++)slab(j*.21,.012,cream);});
    }else if(['dresser','case','wardrobe','trunk','night'].includes(kind)){
      const tall=kind==='wardrobe',low=kind==='trunk'||kind==='night';
      const H=low?.62:tall?2.22:1.86;
      slab(0,low||tall?H:.76,oak);
      if(!low&&!tall){
        face(0,.76,-depth*.42,span,H-.76,.1,pine);
        for(const s of signs)face(s*(span-.07)/2,.76,0,.07,H-.76,depth,oak);
        for(const v of [.76,1.13,1.51])slab(v,.045,pine);
      }
      slab(H,.07,pine);
      for(const s of signs){
        face(s*span*.24,.08,depth/2,span*.44,tall?1.96:low?.42:.58,.026,pine);
        face(s*span*.11,tall?1:.36,depth/2+.03,.06,.06,.04,brass);
      }
      if(!low&&!tall)register(pt(0,1,0),2,()=>{
        for(let i=0;i<8;i++){
          const u=(i-3.5)*span/10;
          face(u,.81,.03,.085,.23+.03*(i%3),.27,[shutter,0x913f29,oak,cream][i%4]);
          if(i%2)ring(...pt(facing*.04,1.18,u),.078,.16,.109,linen,8);
        }
      });
    }else{
      const chair=kind==='chair',h=chair?.44:kind==='tea'?.58:.79;
      for(const i of signs)for(const k of signs)b(i*w*.4,0,k*d*.4,.073,h,.073,oak);
      slab(h,.075,chair?shutter:pine);
      if(chair)b(0,h,.23,w,.51,.069,oak);
      else if(kind==='sink')ring(...pt(0,h+.08,0),.17,.16,.29,linen,10);
      else if(kind==='desk'){
        b(0,h+.08,0,.54,.014,.42,cream);
        ring(...pt(.23,h+.08,.28),.08,.11,.064,iron,8);
      }else if(kind==='table'||kind==='tea'){
        b(0,h+.08,0,w*.36,.014,d,linen);
        register(pt(0,h,0),2,()=>{
          for(const s of signs){
            ring(...pt(.28*s,h+.08,0),.118,.026,.14,linen,10);
            ring(...pt(.18*s,h+.08,.26),.052,.095,.068,cream,8);
          }
          ring(...pt(0,h+.1,0),.089,.26,.05,brass,8);
        });
      }
    }
  }
}
function build(h){
  const c=h===chalet,W=h.w/2,D=h.d/2,H=c?5.76:3.38,peak=c?9.08:7.22;
  const p=(x,y,z)=>[h.x+x,h.y+h.sill+y,h.z+z];
  const b=(x,y,z,w,t,d,col)=>box(...p(x,y,z),w,t,d,col);
  const [wall,door,cross,gap]=rooms(h);
  surface(16);
  b(0,-h.sill-.6,0,h.w,h.sill+.5,h.d,stone);
  surface(0);
  b(0,-.1,0,h.w,.1,h.d,pine);
  for(const y of c?[0,rise]:[0]){
    const height=y?H-rise:c?rise:H;
    for(const s of signs){
      for(const side of [false,true]){
        const half=side?D:W,count=side?(c?3:2):5,pitch=2*half/count;
        const at=(u,v,t,w,a,d,col)=>side?b(s*(W+t),y+v,u,d,a,w,col):b(u,y+v,s*(D+t),w,a,d,col);
        for(let i=0;i<count;i++){
          const u=(i+.5)*pitch-half,entry=!side&&s<0&&i===2&&!y;
          const r=entry?.95:.54,span=pitch/2-r;
          for(const k of signs){
            at(u+k*(r+span/2),0,-.1,span,height,.2,pine);
            at(u+k*(r+.04),entry?0:.72,0,.09,entry?2.35:1.65,.27,cream);
            if(!entry)at(u+k*(r+.33),.77,.07,.44,1.54,.084,shutter);
          }
          at(u,2.3,-.1,r*2,height-2.3,.2,pine);
          at(u,2.3,.02,2*r+.25,.12,.35,oak);
          if(!entry){
            at(u,0,-.1,2*r,.77,.2,pine);
            at(u,.68,0,1.31,.11,.39,cream);
            at(u,.77,-.06,.047,1.53,.06,cream);
            at(u,1.54,-.06,1.09,.046,.06,cream);
          }
        }
        at(0,height-.16,0,2*half+.13,.16,.31,oak);
      }
      const X=s*wall;
      for(const [a,e] of [[-D,door-.8],[door+.8,D]])b(X,y,(a+e)/2,.14,height,e-a,cream);
      b(X,y+2.16,door,.18,height-2.16,1.6,oak);
      for(const [a,e] of [[wall,gap-.8],[gap+.8,W]])b(s*(a+e)/2,y,cross,e-a,height,.15,cream);
      b(s*gap,y+2.16,cross,1.6,height-2.16,.18,oak);
      for(const k of signs){
        b(X,y,door+k*.8,.21,2.16,.085,oak);
        b(s*gap+k*.8,y,cross,.085,2.16,.21,oak);
      }
    }
    b(0,y+.005,-2.65,1.66,.016,2.4,0x853b30);
    for(const k of signs)b(k*.745,y+.021,-2.65,.048,.008,2.35,brass);
    furnish(p,y?bedchambers:c?sitting:forester,y);
  }
  const front=c?-8:-D,n=c?6:3;
  for(let i=1;i<=n;i++)b(0,-h.sill-.1,front-.32*(n-i+.5),3,i*h.sill/n+.1,.32,stone);
  if(c){
    b(0,-.2,-6.5,15,.2,3,pine);
    for(let i=0;i<=5;i++){
      const x=-7.4+i*2.96;
      b(x,-1.46,-7.76,.29,1.46,.31,stone);b(x,0,-7.76,.18,2.51,.18,oak);
      b(x,.1,-7.76,.23,.2,.23,cream);
    }
    quad(p(-8,2.43,-8.4),p(8,2.43,-8.4),p(8,3.13,-4.97),p(-8,3.13,-4.97),slate);
    b(0,2.33,-8.38,16,.13,.14,oak);
    for(const s of signs){
      b(s*4.46,.94,-7.77,5.93,.11,.14,oak);
      b(s*7.38,.94,-6.4,.14,.11,2.8,oak);
      for(let j=0;j<18;j++)b(s*(1.6+.33*j),0,-7.77,.073,.94,.073,pine);
      for(let j=0;j<8;j++)b(s*7.38,0,-5.2-j*.33,.073,.94,.073,pine);
      b(s*(W+.86)/2,rise-.18,0,W-.86,.18,h.d,pine);
      for(let j=0;j<=15;j++){
        const y=rise*j/15,z=start+j*run/15;
        b(s*.86,0,z,.077,y+.94,.077,oak);
        b(s*.86,y+.89,z,.108,.15,.31,pine);
      }
    }
    for(const [a,e] of [[-D,start],[finish,D]])b(0,rise-.18,(a+e)/2,1.72,.18,e-a,pine);
    b(0,rise+.94,start,1.74,.09,.11,oak);
    for(const s of signs)b(s*.86,rise,start,.11,.94,.11,oak);
    for(let j=1;j<=15;j++)b(0,0,start+(j-.5)*.3,1.65,j*.2,.3,oak);
  }else{
    for(const s of signs)b(s*1.26,-.68,-5.43,.16,3.02,.16,oak);
    b(0,2.31,-5.05,3.05,.15,1.38,slate);
  }
  b(0,H,0,h.w,.11,h.d,oak);
  for(const s of signs){
    tri(p(s*W,H,-D),p(s*W,peak,0),p(s*W,H,D),pine);
    const g=W+.89,t=s*(D+.87);
    quad(p(-g,peak,0),p(g,peak,0),p(g,H-.55,t),p(-g,H-.55,t),slate);
    b(0,H-.66,t,2*g,.15,.17,oak);
    if(c||s>0){
      b(s*4,H+.16,.33,.65,peak-H+.67,.65,0xa26147);
      b(s*4,peak+.79,.33,.81,.14,.81,stone);
    }
  }
  register(p(0,3,0),12,()=>{
    for(const s of signs){
      for(let j=1;j<25;j++)b(0,peak-j*(peak-H+.55)/25,s*j*(D+.87)/25,h.w+1.78,.029,.043,0x766452);
      for(let i=0;i<24;i++)b(-W+i*h.w/23,H-.77,s*(D+.71),.125,.24,.43,oak);
      for(let j=0;j<9;j++)b(s*(W-.2),.024,-D+.43+j*.94,.07,.09,.91,oak);
    }
  },()=>{
    for(let i=1;i<48;i++)b(0,.002,-D+i*h.d/48,h.w,.003,.013,tint(pine,.65));
    if(c)for(let j=0;j<36;j++)b((j-17.5)*.4,-.04,-7.86,.13,.06,.12,cream);
  });
}
export function buildWestHouses(){
  surface(0);
  build(chalet);build(lodge);
  for(const [x,z,w,d,kind] of sheds){
    const y=54.86;
    box(x,y-.48,z,w,3.48,d,kind==='hay'?0xaa854c:pine);
    for(const s of signs){
      const g=w/2+.44,t=z+s*(d/2+.61);
      quad([x-g,y+4.55,z],[x+g,y+4.55,z],[x+g,y+3,t],[x-g,y+3,t],slate);
      tri([x+s*w/2,y+3,z-d/2],[x+s*w/2,y+3,z+d/2],[x+s*w/2,y+4.55,z],oak);
      box(x+s*.79,y,z-d/2,1.56,2.44,.15,oak);
    }
    for(let i=0;i<=7;i++)box(x+w*(i/7-.5),y,z-d/2,.12,3,.21,oak);
    if(kind==='logs')for(let i=0;i<12;i++)ring(x-4+i*.23,y,z-d/2-.22,.103,1+i%4*.07,.095,oak,6);
  }
  surface(0);
}
