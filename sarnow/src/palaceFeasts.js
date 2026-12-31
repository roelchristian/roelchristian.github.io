// Furnish the existing tables, retaining the axial doorways and both lustres.
import {box,ring,tri,quad,surface,TAU,tint,randomStream} from './mesh.js';
import {palaceFloor as ground} from './palaceThresholds.js';
import {storey} from './palaceStairs.js';

const upper=ground+storey, gilt=0xe7b251, silver=0xcbd4da, linen=0xfff2d7;
const red=0xb13924, green=0x396641, brown=0x924d2d;
const {sin,cos}=Math;
const at=(x,y,z,a,r,w=0)=>[x+r*cos(a)-w*sin(a),y,z+r*sin(a)+w*cos(a)];
function gem(x,y,z,r,c,h=r,n=5) {
  const edge=i=>at(x,y,z,TAU*i/n,r);
  for(let j=0;j<n;j++) {
    tri(edge(j),edge(j+1),[x,y+h,z],c);
    tri(edge(j+1),edge(j),[x,y-h,z],tint(c,.82));
  }
}
function candle(x,y,z,lit,fine) {
  const n=fine?6:3;
  if(fine) ring(x,y-.025,z,.016,.025,.037,gilt,n);
  ring(x,y,z,.013,.125,.011,linen,n);
  if(lit) {
    surface(254);
    gem(x,y+.14,z,.016,0xffce63,.029,4);
    surface(0);
  }
}
function parcel(x,y,z,w,c) {
  box(x,y,z,w,w*.57,w*.74,c);
  box(x,y,z,.024,w*.58,w*.75,gilt);
  box(x,y,z,w*1.01,w*.58,.024,gilt);
  for(const s of [-1,1]) gem(x+s*.034,y+w*.61,z,.038,red,.018,4);
}
function fir(f) {
  const x=1.84,y=upper,z=-2.12, fine=f.detailed,rand=randomStream(18851224);
  box(x,y,z,.84,.103,.127,brown);
  box(x,y,z,.133,.109,.84,brown);
  ring(x,y+.09,z,.47,.27,.19,0x8d2c27,14);
  ring(x,y+.35,z,.19,.026,.19,gilt);
  ring(x,y+.37,z,.083,3.75,.014,0x563a25,7);
  for(let j=0;j<8;j++){
    const a=j*2.4;
    parcel(...at(x,y+.01,z,a,.69+.15*rand()),.17+.18*rand(),[linen,green,0x965432,0x7f95a8][j%4]);
  }
  // Separate, drooping whorls with upturned terminal shoots. Candle cups
  // sit near the free tips, well beyond the hanging fruit.
  for(let i=0;i<14;i++) {
    const count=12-Math.floor(i*.61),h=y+.75+i*.248;
    const scale=1.27-i*.085, points=[];
    for(let k=0;k<count;k++) {
      const a=i*1.37+(k+.26*rand())*TAU/count,r=scale*(.86+.2*rand());
      const p=(t,w=0,v=0)=>at(x,h-r*.19*sin(t*2.72)+v,z,a,t*r,w);
      const col=tint(0x316044,.68+.48*rand());
      tri(p(0,-.026),p(1),p(0,.026),0x65452b);
      // Lower, shaded branchlets break up the horizontal gaps when
      // the whorls are viewed edge-on from the saloon entrance.
      for(const side of [-1,1]) {
        const dip=.091+.051*sin(3*i+k);
        const w=side*Math.min(.25,r*.42);
        tri(p(.02),p(.64,w,-dip),p(.84,0,.065),tint(col,.84));
        tri(p(.14,0,-dip),p(.58,w,.067),p(.91,w*.37,-dip*.53),col);
        tri(p(.19,-w*.42,.08),p(.41,w*.84,-dip),p(.72,0,-dip),tint(col,.7));
      }
      const sprays=fine?7:4;
      for(let j=0;j<sprays;j++) {
        const t=j/sprays,b=(1-t*.71)*Math.min(.26,r*.54);
        for(const side of [-1,1]) {
          const u=Math.min(1,t+.31);
          tri(p(t),p(u,b*side,.018),p(u,0,.058),tint(col,.72+.32*rand()));
          if(fine) tri(p(t),p(u,b*side*.62,.077),p(u-.08,b*side,-.047),col);
        }
      }
      if(i<12 && (k+i)%6!==0) candle(...p(.95,0,.034),f.treeLit,fine);
      if(i<12 && (fine || k%2===0)) {
        const c=[red,gilt,brown,silver,0x99221e,0xd58e44,linen][(k+i*3)%7];
        const [a1,h1,b1]=p(.77);
        if(fine) box(a1,h1-.082,b1,.006,.086,.006,gilt);
        gem(a1,h1-.107,b1,.043,c,.051,fine?7:4);
      }
      points.push(p(.84));
    }
    if(i%3===1 && i<12) points.forEach(([a,h,b],j)=>{
      const [u,v,w]=points[(j+1)%count];
      const path=(t,d)=>[a+t*(u-a),h+t*(v-h)-.125*sin(t*Math.PI)+d,b+t*(w-b)];
      for(let k=0;k<6;k++) {
        const t=k/6,r=(k+1)/6;
        quad(path(t,0),path(t,.017),path(r,.017),path(r,0),k%2?gilt:linen);
      }
    });
  }
  // Gilt angel and folded wings.
  ring(x,y+4.04,z,.12,.22,.032,gilt,8);
  gem(x,y+4.31,z,.067,linen,.077,8);
  for(const s of [-1,1]) {
    tri([x,y+4.21,z],[x+.23*s,y+4.39,z],[x+.12*s,y+4.12,z],linen);
    tri([x,y+4.21,z],[x,y+4.39,z+.23*s],[x,y+4.12,z+.12*s],gilt);
  }
  ring(x,y+4.398,z,.085,.014,.085,gilt);
}

function vase(x,y,z,f) {
  ring(x,y,z,.118,.18,.104,0x71949d);
  ring(x,y+.18,z,.104,.08,.061,linen);
  ring(x,y+.26,z,.061,.022,.079,gilt);
  for(let i=0;i<13;i++){
    const a=i*2.4,h=y+.8-i*.031,r=.07+i*.015;
    const p=at(x,h,z,a,r);
    tri([x,y+.25,z],p,at(x,y+.26,z,a,.04,.024),green);
    tri(at(x,y+.29,z,a,.023),at(x,h-.025,z,a,r+.094),at(x,h-.084,z,a,r,.054),0x58743d);
    if(f.tree) gem(...p,.031,i%3?red:gilt,.038);
    else if(f.harvest) gem(...p,.025,0xd09c44,.095);
    else if(!f.pentecost) gem(...p,.056,[0xd27b72,linen,0xcab1de][i%3],.054);
  }
}
function dish(x,y,z,r=.195) {
  ring(x,y,z,r*.76,.026,r,silver,14);
  ring(x,y+.026,z,r,.006,r*.97,linen,14);
}
function lamb(x,y,z) {
  ring(x,y,z,.167,.079,.157,green,14,.7);
  ring(x,y+.079,z,.157,.012,.17,gilt,14,.7);
  ring(x,y+.09,z,.125,.082,.139,linen,12,.67);
  ring(x,y+.172,z,.139,.053,.077,linen,12,.67);
  gem(x+.101,y+.253,z,.068,linen,.09,8);
  for(const s of [-1,1]){
    gem(x+.129,y+.277,z+.047*s,.009,0x291918);
    gem(x+.079,y+.282,z+.058*s,.017,linen,.027);
    box(x+.106,y+.094,z+.04*s,.091,.023,.019,linen);
  }
  box(x-.038,y+.203,z,.009,.31,.009,gilt);
  box(x-.038,y+.481,z,.055,.008,.01,gilt);
  for(const a of [0,Math.PI/2]){
    const flag=(r,h,w,d,c)=>box(...at(x-.038,y+h,z,a,-r),w,d,.005,c,a);
    flag(.082,.335,.164,.111,linen);
    flag(.082,.384,.164,.013,red);
    flag(.061,.335,.014,.111,red);
  }
}
function feast(f) {
  // Leave both candelabra, the posy and twenty existing covers clear.
  const center=15.675,z=-16.31,h=upper+.833,y=h+.032;
  for(const side of [-1,1]){
    for(const [i,d] of [.56,1.18,2.56,3.14,3.57].entries()){
      const x=center+side*d;
      if((f.easterTable && f.day>=96 || f.tree && f.day<=6) && i>2) continue;
      dish(x,h,z);
      if(f.easterTable && side===1 && i===0) lamb(x,y,z);
      else if(f.wigilia && side===-1 && i===0){
        for(let j=0;j<3;j++) box(x,y+.004*j,z,.187,.004,.107,linen,.09*j);
        box(x,y+.012,z,.014,.002,.075,0xe6d3b6,.18);
        box(x,y+.012,z,.074,.002,.013,0xe6d3b6,.18);
      } else if(f.wigilia && i===1){
        ring(x,y,z,.097,.04,.146,0xb5bdab,12,.52);
        ring(x,y+.04,z,.146,.028,.086,0x788d89,12,.52);
        tri([x-.108,y+.038,z],[x-.183,y+.054,z-.064],[x-.183,y+.054,z+.064],0x738074);
        gem(x+.105,y+.063,z,.009,0x252421);
      } else if(i===1 || (i===2 && side===1 && !f.wigilia)){
        // A fluted baba with a sugar glaze, or a bowl of dried fruit.
        ring(x,y,z,.093,.167,.132,0xbc7135,16);
        for(let j=0;j<12;j++) ring(...at(x,y+.032,z,TAU*j/12,.097),.013,.135,.039,0xb56a32,5);
        ring(x,y+.166,z,.141,.025,.106,linen,16);
        ring(x,y+.191,z,.037,.002,.035,brown);
      } else if(i===2 && f.easterTable){
        box(x,y,z,.22,.051,.213,0x814123);
        box(x,y+.051,z,.215,.007,.21,0xe6af79);
        for(let j=0;j<12;j++) gem(...at(x,y+.064,z,j*TAU/12,.087),.013,j%2?linen:red);
      } else {
        ring(x,y,z,.091,.05,.158,0x889897);
        for(let j=0;j<9;j++){
          const c=[red,0x576334,0xb2783a,0x5e2a23,0xecc37e][j%5];
          const p=at(x,y+.079+(j===8?.042:0),z,j*TAU/8,j===8?0:.104);
          gem(...p,.036,c,f.easterTable?.049:.035,7);
          if(f.easterTable) ring(...p,.037,.006,.034,linen,7);
        }
      }
      if(f.easterTable || f.wigilia) for(let j=0;j<9;j++){
        const a=j*2.4;
        tri(at(x,h,z,a,.17),at(x,h+.036,z,a,.29),at(x,h+.018,z,a,.21,.034),f.wigilia?0xd4b56e:green);
      }
    }
    if(f.treeLit || f.carnival || f.easterTable){
      surface(254);
      for(const t of [-.209,0,.209]) gem(center+side*1.93+t,upper+(t?1.553:1.665),z,.019,0xffce63,.037);
      surface(0);
    }
  }
}
export function palaceFeasts(f) {
  surface(0);
  if(f.tree) fir(f);
  if(f.tree || f.prep){
    // A suspended green bough above the servants' table with paper stars.
    const x=38.29,z=-40.04,y=ground+3;
    box(x,y,z,.009,1.95,.009,brown);
    for(let i=0;i<10;i++){
      const a=i*2.4;
      const p=at(x,y-.38,z,a,.41);
      tri([x,y,z],p,at(x,y-.32,z,a,.28,.136),i%2?green:0x2b512e);
      gem(...p,.044,[red,linen,gilt][i%3],.072);
    }
    for(let j=0;j<2;j++) parcel(x+1.13+j*.27,ground+.79,z,.212,j?green:brown);
  }
  if(f.easterTable || f.christmas || f.wigilia || f.carnival) feast(f);
  if(f.tree || f.may || f.pentecost || f.corpus || f.assumption || f.harvest || f.carnival || f.easterTable){
    for(const s of [-1,1]) vase(3.29*s,ground+.957,-13.01,f);
  }
  if(f.carnival) for(const s of [-1,1]){
    dish(5.43*s+.276,upper+.79,-1.81,.128);
    for(let j=0;j<6;j++) gem(...at(5.43*s+.276,upper+.853,-1.81,j*TAU/6,.074),.032,j%2?red:brown);
  }
  surface(0);
}
