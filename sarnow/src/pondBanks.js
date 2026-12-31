import {box,quad,tri,surface,randomStream,tint} from './mesh.js';
import {reedWind,sedgeWind} from './herbs.js';
import {ponds,pondOutline} from './ponds.js';

// Along the contour, with the long side of each fitting facing the pond.
function fitting(ring,index,terrain) {
  const [x,z]=ring[index],n=ring.length;
  const [a,b]=ring[(index+n-1)%n],[c,d]=ring[(index+1)%n];
  const angle=Math.atan2(d-b,c-a),u=Math.cos(angle),v=Math.sin(angle);
  const y=terrain(x,z);
  function point(s,h,t=0) {return [x+s*u-t*v,y+h,z+s*v+t*u];}
  function timber(s,h,t,w,H,D,colour) {
    box(...point(s,h,t),w,H,D,colour,angle);
  }
  surface(61);
  return {point,timber};
}
function sluice({timber}) {
  for(const k of [-1,1]) {
    timber(k*.82,-.92,0,.2,2.14,.24,0x5c4630);
    timber(k*.82,.97,0,.22,.085,.26,0x3d3d36);
    timber(k*1.42,-.72,0,1.04,1.11,.26,0x68523d);
    timber(k*1.88,-.83,.08,.18,1.54,.23,0x54402c);
  }
  for(let n=0;n<5;n++) timber(0,-.69+.19*n,0,1.52,.18,.15,tint(0x73563b,.79+.063*n));
  timber(0,1.06,0,2.08,.11,.18,0x846f52);
  timber(0,.11,.1,.07,1.29,.065,0x403d32);
  timber(0,1.35,.1,.49,.065,.075,0x403d32);
}
function dryingRack({point,timber}) {
  for(const k of [-1,1]) timber(k*1.7,-.56,0,.096,2.53,.11,0x756046);
  timber(0,1.75,0,3.89,.095,.11,0x907857);
  // The head line runs over the rail. The weighted edge hangs slack.
  const net=(j,k,offset)=>point(-1.58+.198*j+offset,
    1.77-.18*k-.00085*k*j*(16-j),.066+.017*k);
  for(let k=0;k<6;k++) {
    for(let j=k%2;j<=16;j+=2) {
      for(const end of [j-1,j+1]) {
        if(end<0 || end>16) continue;
        quad(net(j,k,-.01),net(j,k,.01),net(end,k+1,.01),net(end,k+1,-.01),0x62533a);
      }
    }
  }
}
function trough({timber}) {
  for(const k of [-1,1]) {
    timber(k*.9,-.44,0,.22,.64,.81,0x51412f);
    timber(0,.17,k*.31,2.79,.46,.082,0x82694e);
    timber(k*1.33,.17,0,.07,.46,.55,0x6f583f);
  }
  timber(0,.16,0,2.78,.08,.62,0x4e3c2a);
  surface(0);
  timber(0,.46,0,2.61,.015,.55,0x435950);
}

function clump(x,y,z,tall,rng) {
  const h=tall?.87+.93*rng():.32+.43*rng(),colour=tint(tall?0x8b904f:0x75843f,.78+.34*rng());
  const base=[x,y-.14,z],phase=rng()*6.28;
  if(tall) reedWind(3,y); else sedgeWind(3,y);
  for(let j=0;j<5;j++) {
    const a=phase+2.4*j,u=Math.cos(a),v=Math.sin(a),r=.26+.31*rng();
    const tip=[x+r*u,y+h*(.52+.48*rng()),z+r*v];
    tri([x-.068*v,y-.12,z+.068*u],[x+.068*v,y-.12,z-.068*u],tip,
      tint(colour,.65),colour,tint(colour,1.22));
  }
  if(!tall) return;
  const tip=[x+.11,y+h,z+.08];
  tri([x-.021,y-.13,z],[x+.021,y-.13,z],tip,colour);
  tri(base,[x,y-.13,z+.045],tip,colour);
  tri([x+.05,y+.82*h,z+.08],[x+.144,y+.85*h,z+.08],tip,0x795033,0x94653a,0xbf965c);
}

// Select the dam end nearest the lower valley, and the two working banks
// facing their respective farmyards. Leave a break in the rushes there.
const workingBanks=[
  [609,700,sluice],[910,767,dryingRack],null,[-1352,-765,trough]
];
export function buildPondBanks(terrain) {
  ponds.forEach(({level},i)=>{
    const rng=randomStream(18851213+137*i);
    const edge=pondOutline(i,0,1.01);
    let access;
    if(workingBanks[i]) {
      const [a,b,build]=workingBanks[i];
      const bank=pondOutline(i,0,i===0?1:1.06);
      let dist=Infinity,index=0;
      for(let k=0;k<bank.length;k++) {
        const [x,z]=bank[k],d=Math.hypot(x-a,z-b);
        if(d<dist) {dist=d;index=k;}
      }
      access=bank[index];
      build(fitting(bank,index,terrain));
    }
    const groups=[12,9,14,8,8,10,7][i];
    for(let j=0;j<groups;j++) {
      const [a,b]=edge[Math.floor((j+rng())*edge.length/groups)];
      if(access && Math.hypot(a-access[0],b-access[1])<5) continue;
      const reeds=i!==6 && rng()<(i===2?.8:.46);
      for(let k=0;k<6;k++) {
        const x=a+3.8*(rng()-.5),z=b+3.8*(rng()-.5);
        const y=terrain(x,z);
        if(y>level+.52 || y<level-.4) continue;
        clump(x,y,z,reeds && y<level+.17,rng);
      }
    }
  });
  surface(0);
}
