import {section,longIndex,keeper,skiff,stageY,spill,northOverflow} from './longPond.js';
import {box,quad,tri,hip,ring,surface,randomStream,tint} from './mesh.js';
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
  fishery(terrain);
  northernSluice();
  longShore(terrain);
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
    const groups=[12,9,14,8,8,10,7,37][i];
    for(let j=0;j<groups;j++) {
      const [a,b]=edge[Math.floor((j+rng())*edge.length/groups)];
      if(i===longIndex && (a>1840 && a<1866 && b> -400 || a<1766 && Math.abs(b+388)<5)) continue;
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

// The sill is exposed in summer. A pair of stop logs and iron dogs
// regulate the first flush into a short stone-lined throat.
function northernSluice() {
  const [x,z,y]=northOverflow[0],oak=0x6e5031,iron=0x343a35;
  surface(52);
  for(const side of [-1,1]) {
    for(let i=0;i<10;i++) {
      const d=i+.5,k=y-.64-.033*d;
      box(x-d,k,z+side*(.89+.022*d),.989,.83,.34,tint(0x978977,.86+.06*(i%4)),side*-.022);
      box(x-d,k+.83,z+side*(.89+.022*d),.995,.103,.39,0xb1a38c,side*-.022);
    }
    box(x-1.35,y-.63,z+side*.76,.29,1.39,.25,oak);
    box(x-1.35,y+.72,z+side*.76,.30,.073,.26,iron);
    box(x-1.53,y-.39,z+side*.61,.055,.68,.046,iron);
  }
  for(let i=0;i<3;i++) box(x-1.37,y-.52+.17*i,z,.2,.163,1.41,tint(oak,.81+.11*i));
  box(x-1.35,y+.54,z,.26,.128,1.87,oak);
  ring(x-1.35,y-.08,z,.038,1.05,.038,iron,6);
  box(x-1.35,y+.94,z,.067,.067,.55,iron);
  surface(0);
}

// An abandoned landing with two missing boards near the outer edge.
// The boat rests above the spring waterline on two rough sleepers.
function fishery(terrain) {
  const rand=randomStream(41885),pine=0x79624a,oak=0x584533,roof=0x544d44;
  surface(61);
  for(const x of [1859.22,1860.78]) {
    box(x,stageY-.24,-374.5,.16,.16,13,oak);
    for(let i=0;i<6;i++) {
      const z=-368.5-2.42*i,y=terrain(x,z)-.36;
      ring(x,y,z,.109,stageY-y+.13+rand()*.24,.092,oak,6);
    }
  }
  for(let i=0;i<52;i++) {
    const broken=i===34 || i===46;
    box(1860+(broken?.38:0),stageY-.08,-368.125-.25*i,
      broken?1.16:1.94,.08,.234,tint(pine,.74+.42*rand()),(rand()-.5)*.018);
  }
  const [a,b]=skiff,y=terrain(a,b)+.03;
  for(const s of [-1,1]) box(a+s*1.1,y-.31,b,.19,.36,1.64,oak);
  const hull=(i,s,k)=>{
    const u=i/5-1;
    return [a+2.15*u,y+.05+.14*k+.18*u*u,b+s*(.46+k*.079)*(1-.91*u*u)];
  };
  for(let i=0;i<10;i++) {
    quad(hull(i,-1,0),hull(i+1,-1,0),hull(i+1,1,0),hull(i,1,0),oak);
    for(const s of [-1,1]) for(let k=0;k<3;k++)
      quad(hull(i,s,k),hull(i+1,s,k),hull(i+1,s,k+1),hull(i,s,k+1),[0x493c32,0x566258,0x6a7161][k]);
  }
  for(const u of [-1,0,.98]) box(a+u,y+.39,b,.22,.053,1.29-.3*Math.abs(u),pine);
  box(a,y+.5,b-.14,3.3,.055,.06,oak,.14);
  box(a-1.52,y+.5,b-.35,.62,.046,.16,pine,.14);
  // Low log hut, fieldstone footing, split shingle roof and a single light.
  const [x,z,w,d]=keeper,h=terrain(x,z);
  box(x,h-.68,z,w,1,d,0x79736a);
  for(let i=0;i<13;i++) box(x,h+.29+.177*i,z,w+(i%2)*.21,.169,d+((i+1)%2)*.21,tint(pine,.74+.23*rand()));
  box(x,h+.25,z-1.91,1.13,2.04,.08,oak);
  for(let j=-2;j<=2;j++) box(x+.206*j,h+.29,z-1.96,.197,1.91,.052,tint(pine,.8+.19*rand()));
  for(const v of [.53,1.94]) box(x,h+v,z-2,.99,.092,.06,oak);
  box(x+.36,h+1.17,z-2.05,.16,.06,.05,0x332e25);
  box(x,h-.15,z-2.21,1.4,.33,.49,0x928a78);
  box(x+1.52,h+1.14,z-1.94,.87,.94,.07,0x2c3434);
  for(const s of [-1,0,1]) {
    box(x+1.52+.44*s,h+1.11,z-2,.055,1,.08,pine);
    box(x+1.52,h+1.58+s*.47,z-2,.99,.058,.08,pine);
  }
  for(let i=0;i<8;i++) hip(x,h+2.53+i*.17,z,6.38-i*.35,4.76-i*.58,.205,5.98-i*.35,4.15-i*.58,tint(roof,.86+.21*rand()));
  box(x,h+3.9,z,3.83,.12,.19,oak);
  box(x-1.72,h+2.76,z+.47,.43,1.78,.43,0x886151);
  box(x-1.72,h+4.53,z+.47,.55,.085,.55,0x725142);
  // Recessed masonry wing walls and a lintel upstream of the road.
  surface(52);
  for(const s of [-1,1]) for(let j=0;j<7;j++) {
    const u=2060.6+j*.97,v=-354+s*(1.8-.15*j);
    box(u,spill-.48,v,.99,.74+.065*j,.44,tint(0x888177,.85+rand()*.25),-s*.15);
  }
  box(2065.8,spill-.14,-354,.21,.65,1.8,0x36342d);
  box(2065.8,spill+.51,-354,.85,.24,2.65,0x9e9788);
  surface(0);
}

// Small fans of washed stone on exposed points. Rushes grow in the
// hollows between them, tracking the bank even around the narrow reach.
function longShore(terrain) {
  const rng=randomStream(18640419);
  surface(16);
  for(const [centre,side] of [[1784,-1],[1822,-1],[1898,-1],[1983,1],[2034,-1]]) {
    for(let i=0;i<9;i++) {
      const x=centre+(rng()-rng())*6,[mid,width]=section(x);
      const z=mid+side*(width+2.2*rng()-.8),y=terrain(x,z);
      const r=.09+.42*rng()**2;
      if(y<spill-.34 || y>spill+.53) continue;
      ring(x,y-.52*r,z,r,.98*r,.39*r,tint(i%3?0x877f70:0x756c59,.78+.33*rng()),5,.51+.38*rng());
    }
  }
  // Follow individual soundings below the spring line. Buried groups
  // appear gradually as the water recedes, down to the late summer mark.
  const gravel=randomStream(18850824);
  for(const [centre,side] of [[1822,-1],[1898,-1],[1986,1],[2034,-1]]) {
    for(let i=0;i<10;i++) {
      const x=centre+8*(gravel()-gravel()),drop=.24+1.18*gravel();
      const [mid,width]=section(x,1-drop/ponds[longIndex].depth);
      if(width<2) continue;
      const z=mid+side*width,y=terrain(x,z),r=.12+.31*gravel();
      if(Math.abs(y-spill+drop)>.08) continue;
      ring(x,y-.59*r,z,r,r,.31*r,tint(0x746959,.74+.38*gravel()),5,.47+.56*gravel());
    }
  }
  for(const [centre,side,span] of [[1774,1,9],[1797,-1,7],[1836,-1,8],
      [1875,1,6],[1926,-1,5],[1956,-1,8],[2010,1,10],[2046,-1,5]]) {
    for(let i=0;i<19;i++) {
      const t=2*rng()-1,x=centre+span*t,[mid,width]=section(x);
      const d=(rng()-.42)*(1-t*t)*3.8,z=mid+side*(width+d),y=terrain(x,z);
      if(y>spill+.48 || y<spill-.52) continue;
      clump(x,y,z,d<.35 && rng()>.13,rng);
    }
  }
  surface(0);
}
